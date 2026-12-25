// 详情页场景：完整 6 大场景 + 选项预设勾选剔除（纯点选零文本输入）+ 云存档累计次数与偏好
import {
  SCENARIOS,
  SLICE_COLORS,
  wheel,
  currentScenario,
  getActiveItems,
  isItemEnabled,
  toggleItem,
  switchScenario,
  startSpin,
  drawNeonBackdrop,
  drawNeonWheel,
  drawButton,
  roundedRect,
  hitRect,
  hexToRgba,
} from '../wheel-core.js';

export function createScene() {
  let app = null;
  let pressedKey = null;
  let layout = null;

  function computeLayout() {
    if (!app || !app.box || !app.regions) return null;
    const top = app.box.top;
    const bottom = app.box.bottom;
    const availH = Math.max(740, bottom - top);

    const switchY = top + 12;
    const switchBand = app.centeredBand(switchY, switchY + 88, 16);
    const barW = Math.min(580, Math.max(360, switchBand.width));
    const barX = switchBand.cx - barW / 2;
    const btnPrev = { x: barX, y: switchY, w: 96, h: 88 };
    const btnNext = { x: barX + barW - 96, y: switchY, w: 96, h: 88 };
    const titleBox = { x: barX + 104, y: switchY, w: barW - 208, h: 88 };

    // 模式切换双 Tab（转盘模式 / 筛除选项）
    const tabY = switchY + 102;
    const tabBand = app.centeredBand(tabY, tabY + 88, 16);
    const tabAreaW = Math.min(580, Math.max(360, tabBand.width));
    const tabW = Math.floor((tabAreaW - 16) / 2);
    const tabX = tabBand.cx - (tabW * 2 + 16) / 2;
    const tabWheel = { x: tabX, y: tabY, w: tabW, h: 88 };
    const tabFilter = { x: tabX + tabW + 16, y: tabY, w: tabW, h: 88 };

    // 转盘模式
    const wheelR = Math.min(215, Math.max(160, Math.round(availH * 0.2)));
    const wheelCx = app.regions.cx;
    const wheelCy = tabY + 88 + 42 + wheelR;

    const resY = wheelCy + wheelR + 28;
    const resH = 128;
    const resBand = app.centeredBand(resY, resY + resH, 16);
    const resW = Math.min(580, Math.max(340, resBand.width));
    const resRect = { x: resBand.cx - resW / 2, y: resY, w: resW, h: resH };

    const btnSpin = app.placeCenteredHitbox({
      width: 500,
      height: 102,
      hardMinWidth: 260,
      preferredY: Math.min(bottom - 106, resY + resH + 22),
      avoidGap: 16,
    });

    // 筛除模式（2列 x 4行 预设点选芯片，每枚高度 94px >= 88px）
    const gridTop = tabY + 136;
    const gridBand = app.centeredBand(gridTop, gridTop + 440, 16);
    const gridW = Math.min(580, Math.max(360, gridBand.width));
    const chipGapX = 16;
    const chipGapY = 16;
    const chipW = Math.floor((gridW - chipGapX) / 2);
    const chipH = 94;
    const gridX = gridBand.cx - (chipW * 2 + chipGapX) / 2;
    const chipRects = Array.from({ length: 8 }, (_, i) => ({
      x: gridX + (i % 2) * (chipW + chipGapX),
      y: gridTop + Math.floor(i / 2) * (chipH + chipGapY),
      w: chipW,
      h: chipH,
    }));

    const btnBackWheel = app.placeCenteredHitbox({
      width: 500,
      height: 100,
      hardMinWidth: 260,
      preferredY: Math.min(bottom - 104, gridTop + 4 * chipH + 3 * chipGapY + 24),
      avoidGap: 16,
    });

    return {
      btnPrev,
      btnNext,
      titleBox,
      tabWheel,
      tabFilter,
      wheelCx,
      wheelCy,
      wheelR,
      resRect,
      btnSpin,
      chipRects,
      btnBackWheel,
    };
  }

  return {
    prepareScene() { return Promise.resolve(); },
    mount(hostApp) {
      app = hostApp;
      pressedKey = null;
      layout = computeLayout();
    },
    unmount() {
      app = null;
      pressedKey = null;
      layout = null;
    },
    onLayout() {
      pressedKey = null;
      layout = computeLayout();
    },
    update() {},
    onPointer(type, p) {
      if (!app || !layout) return;
      if (type === 'pointerdown') {
        if (hitRect(p, layout.btnPrev)) {
          pressedKey = 'prev';
          app.vibrate();
          switchScenario(-1, SCENARIOS.length);
          app.invalidate();
          return;
        }
        if (hitRect(p, layout.btnNext)) {
          pressedKey = 'next';
          app.vibrate();
          switchScenario(1, SCENARIOS.length);
          app.invalidate();
          return;
        }
        if (hitRect(p, layout.tabWheel)) {
          pressedKey = 'tabW';
          if (wheel.detailTab !== 'wheel') {
            wheel.detailTab = 'wheel';
            app.vibrate();
            app.invalidate();
          }
          return;
        }
        if (hitRect(p, layout.tabFilter)) {
          pressedKey = 'tabF';
          if (!wheel.spinning && wheel.detailTab !== 'filter') {
            wheel.detailTab = 'filter';
            app.vibrate();
            app.invalidate();
          }
          return;
        }

        const sc = currentScenario(SCENARIOS.length);
        if (wheel.detailTab === 'wheel') {
          const dist = Math.hypot(p.x - layout.wheelCx, p.y - layout.wheelCy);
          if (hitRect(p, layout.btnSpin) || dist <= layout.wheelR + 12) {
            pressedKey = 'spin';
            if (startSpin()) app.vibrate();
            app.invalidate();
          }
          return;
        }

        // 选项筛除页
        for (let i = 0; i < sc.items.length && i < layout.chipRects.length; i++) {
          if (hitRect(p, layout.chipRects[i])) {
            pressedKey = 'chip' + i;
            if (toggleItem(sc, i, app.cloud)) app.vibrate();
            app.invalidate();
            return;
          }
        }
        if (hitRect(p, layout.btnBackWheel)) {
          pressedKey = 'back';
          app.vibrate();
          wheel.detailTab = 'wheel';
          app.invalidate();
        }
      } else if (type === 'pointerup' || type === 'pointercancel') {
        if (pressedKey !== null) {
          pressedKey = null;
          app.invalidate();
        }
      }
    },
    render(ctx) {
      if (!app) return;
      if (!layout) layout = computeLayout();
      const sc = currentScenario(SCENARIOS.length);
      const items = getActiveItems(sc);

      drawNeonBackdrop(ctx, app.canvas, sc.accent);
      app.applyDesignTransform(ctx);
      if (!layout) return;

      const font = app.font;

      // 顶部 6 大场景切换栏
      drawButton(ctx, font, '←', layout.btnPrev, sc.accent, pressedKey === 'prev', true);
      drawButton(ctx, font, '→', layout.btnNext, sc.accent, pressedKey === 'next', true);

      const tb = layout.titleBox;
      roundedRect(ctx, tb.x, tb.y, tb.w, tb.h, 24);
      ctx.fillStyle = hexToRgba(sc.accent, 0.2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = hexToRgba(sc.accent, 0.58);
      ctx.stroke();

      app.drawFittedText(ctx, sc.name, tb.x + tb.w / 2, tb.y + 32, tb.w - 18, 40, {
        maxSize: 34,
        minSize: 24,
        weight: '800',
        color: '#ffffff',
      });
      app.drawFittedText(ctx, `场景 ${wheel.scenarioIdx + 1} / ${SCENARIOS.length} · 累计转 ${wheel.archive.totalSpins} 次`, tb.x + tb.w / 2, tb.y + 66, tb.w - 14, 26, {
        maxSize: 20,
        minSize: 17,
        weight: '600',
        color: 'rgba(255,255,255,0.8)',
      });

      // 模式切换双 Tab
      drawTab(ctx, font, '霓虹转盘', layout.tabWheel, sc.accent, wheel.detailTab === 'wheel');
      drawTab(ctx, font, `筛除选项 (${items.length}/${sc.items.length})`, layout.tabFilter, sc.accent, wheel.detailTab === 'filter');

      if (wheel.detailTab === 'wheel') {
        drawNeonWheel(ctx, font, layout.wheelCx, layout.wheelCy, layout.wheelR, items, sc.accent);

        const rc = layout.resRect;
        roundedRect(ctx, rc.x, rc.y, rc.w, rc.h, 26);
        ctx.fillStyle = 'rgba(255,255,255,0.085)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = wheel.result ? hexToRgba(wheel.result.color, 0.78) : 'rgba(255,255,255,0.18)';
        ctx.stroke();

        if (wheel.spinning) {
          app.drawFittedText(ctx, '天命正在揭晓...', rc.x + rc.w / 2, rc.y + rc.h / 2, rc.w - 36, 48, {
            maxSize: 32,
            minSize: 24,
            weight: '700',
            color: '#ffe066',
          });
        } else if (wheel.result) {
          app.drawFittedText(ctx, `结果：${wheel.result.label}`, rc.x + rc.w / 2, rc.y + 42, rc.w - 36, 44, {
            maxSize: 36,
            minSize: 24,
            weight: '900',
            color: wheel.result.color,
          });
          app.drawFittedText(ctx, wheel.result.verdict, rc.x + rc.w / 2, rc.y + 90, rc.w - 38, 44, {
            maxSize: 24,
            minSize: 19,
            weight: '500',
            color: 'rgba(255,255,255,0.9)',
          });
        } else {
          const hint = wheel.archive.lastLabel ? `上次抽中：${wheel.archive.lastLabel}` : sc.subtitle;
          app.drawFittedText(ctx, hint, rc.x + rc.w / 2, rc.y + rc.h / 2, rc.w - 36, 56, {
            maxSize: 28,
            minSize: 21,
            weight: '600',
            color: 'rgba(255,255,255,0.88)',
          });
        }

        drawButton(ctx, font, wheel.spinning ? '转盘旋转中...' : '立刻开转！', layout.btnSpin, sc.accent, pressedKey === 'spin', false);
      } else {
        // 筛除选项页（纯点选开关）
        const tipBand = app.centeredBand(layout.tabWheel.y + 96, layout.tabWheel.y + 128, 16);
        app.drawFittedText(ctx, '点选项可剔除或恢复（至少保留 2 项，自动存档）', tipBand.cx, layout.tabWheel.y + 112, tipBand.width, 28, {
          maxSize: 21,
          minSize: 17,
          weight: '600',
          color: 'rgba(255,255,255,0.76)',
        });

        for (let i = 0; i < sc.items.length && i < layout.chipRects.length; i++) {
          const r = layout.chipRects[i];
          const enabled = isItemEnabled(sc.id, i);
          const col = SLICE_COLORS[i % SLICE_COLORS.length];
          roundedRect(ctx, r.x, r.y, r.w, r.h, 24);
          ctx.fillStyle = enabled ? hexToRgba(col, 0.25) : 'rgba(255,255,255,0.04)';
          ctx.fill();
          ctx.lineWidth = enabled ? 2.5 : 1.5;
          ctx.strokeStyle = enabled ? col : 'rgba(255,255,255,0.16)';
          ctx.stroke();

          const prefix = enabled ? '✓ ' : '× ';
          app.drawFittedText(ctx, prefix + sc.items[i].label, r.x + r.w / 2, r.y + r.h / 2 + 1, r.w - 24, r.h - 16, {
            maxSize: 28,
            minSize: 21,
            weight: enabled ? '700' : '500',
            color: enabled ? '#ffffff' : 'rgba(255,255,255,0.42)',
          });
        }

        drawButton(ctx, font, '选好了，回去开转！', layout.btnBackWheel, sc.accent, pressedKey === 'back', false);
      }
    },
  };

  function drawTab(ctx, font, label, rect, accent, active) {
    roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 24);
    ctx.fillStyle = active ? hexToRgba(accent, 0.34) : 'rgba(255,255,255,0.075)';
    ctx.fill();
    ctx.lineWidth = active ? 2.5 : 1.5;
    ctx.strokeStyle = active ? accent : 'rgba(255,255,255,0.2)';
    ctx.stroke();

    app.drawFittedText(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, rect.w - 20, rect.h - 14, {
      maxSize: 25,
      minSize: 19,
      weight: active ? '800' : '600',
      color: active ? '#ffffff' : 'rgba(255,255,255,0.72)',
    });
  }
}
