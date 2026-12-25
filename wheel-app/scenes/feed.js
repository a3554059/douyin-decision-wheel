// Feed 推荐流场景：纯单击转盘 + 4 套热门决策场景一键切换 + 零输入 + 自绘按钮进详情页
import {
  FEED_SCENARIO_COUNT,
  wheel,
  currentScenario,
  getActiveItems,
  switchScenario,
  startSpin,
  drawNeonBackdrop,
  drawNeonWheel,
  drawButton,
  roundedRect,
  hitRect,
  hexToRgba,
} from '../wheel-core.js';

const TAP_SLOP = 22;
const TAP_TIME = 750;

export function createScene() {
  let app = null;
  let press = null;
  let pressedKey = null;
  let layout = null;

  function computeLayout() {
    if (!app || !app.box || !app.regions) return null;
    const top = app.box.top;
    const bottom = app.box.bottom;
    const availH = Math.max(660, bottom - top);

    // 顶部场景切换条（左右箭头按钮均为 96x88 严格达标）
    const switchY = top + 10;
    const switchBand = app.centeredBand(switchY, switchY + 88, 16);
    const barW = Math.min(540, Math.max(360, switchBand.width));
    const barX = switchBand.cx - barW / 2;
    const btnPrev = { x: barX, y: switchY, w: 96, h: 88 };
    const btnNext = { x: barX + barW - 96, y: switchY, w: 96, h: 88 };
    const titleBox = { x: barX + 102, y: switchY, w: barW - 204, h: 88 };

    // 中央霓虹转盘
    const wheelR = Math.min(205, Math.max(155, Math.round(availH * 0.21)));
    const wheelCx = app.regions.cx;
    const wheelCy = switchY + 88 + 44 + wheelR;

    // 结果提示条
    const resY = wheelCy + wheelR + 28;
    const resH = 112;
    const resBand = app.centeredBand(resY, resY + resH, 16);
    const resW = Math.min(540, Math.max(320, resBand.width));
    const resRect = { x: resBand.cx - resW / 2, y: resY, w: resW, h: resH };

    const btnSpin = app.placeCenteredHitbox({
      width: 480,
      height: 100,
      hardMinWidth: 260,
      preferredY: resY + resH + 18,
      avoidGap: 16,
    });
    const btnDetail = app.placeCenteredHitbox({
      width: 480,
      height: 88,
      hardMinWidth: 260,
      preferredY: Math.min(bottom - 90, btnSpin.y + btnSpin.h + 14),
      avoidGap: 16,
    });

    return { btnPrev, btnNext, titleBox, wheelCx, wheelCy, wheelR, resRect, btnSpin, btnDetail };
  }

  function resolveTarget(p) {
    if (!layout) return null;
    if (hitRect(p, layout.btnPrev)) return 'prev';
    if (hitRect(p, layout.btnNext)) return 'next';
    if (hitRect(p, layout.btnSpin)) return 'spin';
    if (hitRect(p, layout.btnDetail)) return 'detail';
    const dist = Math.hypot(p.x - layout.wheelCx, p.y - layout.wheelCy);
    if (dist <= layout.wheelR + 12) return 'spin';
    return null;
  }

  function trigger(target) {
    if (target === 'prev') {
      app.vibrate();
      switchScenario(-1, FEED_SCENARIO_COUNT);
      app.invalidate();
      return;
    }
    if (target === 'next') {
      app.vibrate();
      switchScenario(1, FEED_SCENARIO_COUNT);
      app.invalidate();
      return;
    }
    if (target === 'spin') {
      if (startSpin()) app.vibrate();
      app.invalidate();
      return;
    }
    if (target === 'detail') {
      app.vibrate();
      app.enterDetail();
      app.invalidate();
    }
  }

  return {
    mount(hostApp) {
      app = hostApp;
      press = null;
      pressedKey = null;
      if (wheel.scenarioIdx >= FEED_SCENARIO_COUNT) wheel.scenarioIdx = 0;
      layout = computeLayout();
    },
    unmount() {
      app = null;
      press = null;
      pressedKey = null;
      layout = null;
    },
    onLayout() {
      press = null;
      pressedKey = null;
      layout = computeLayout();
    },
    update() {},
    onPointer(type, p, e) {
      if (!app || !layout) return;
      if (type === 'pointerdown') {
        if (!press || e.timeStamp - press.time > TAP_TIME) {
          const target = resolveTarget(p);
          press = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, target };
          pressedKey = target;
          if (pressedKey) app.invalidate();
        }
        return;
      }
      if (!press || e.pointerId !== press.id) return;
      const moved = Math.hypot(e.clientX - press.x, e.clientY - press.y) > TAP_SLOP;
      if (type === 'pointerup' && !moved && e.timeStamp - press.time <= TAP_TIME) {
        if (press.target) trigger(press.target);
      }
      if (type === 'pointerup' || type === 'pointercancel' || moved) {
        const had = pressedKey !== null;
        press = null;
        pressedKey = null;
        if (had) app.invalidate();
      }
    },
    render(ctx) {
      if (!app) return;
      if (!layout) layout = computeLayout();
      const sc = currentScenario(FEED_SCENARIO_COUNT);
      const items = getActiveItems(sc);

      drawNeonBackdrop(ctx, app.canvas, sc.accent);
      app.applyDesignTransform(ctx);
      if (!layout) return;

      const font = app.font;

      // 顶部场景切换栏
      drawButton(ctx, font, '←', layout.btnPrev, sc.accent, pressedKey === 'prev', true);
      drawButton(ctx, font, '→', layout.btnNext, sc.accent, pressedKey === 'next', true);

      const tb = layout.titleBox;
      roundedRect(ctx, tb.x, tb.y, tb.w, tb.h, 24);
      ctx.fillStyle = hexToRgba(sc.accent, 0.18);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = hexToRgba(sc.accent, 0.55);
      ctx.stroke();

      app.drawFittedText(ctx, sc.name, tb.x + tb.w / 2, tb.y + 32, tb.w - 18, 40, {
        maxSize: 34,
        minSize: 24,
        weight: '800',
        color: '#ffffff',
      });
      app.drawFittedText(ctx, `场景 ${(wheel.scenarioIdx % FEED_SCENARIO_COUNT) + 1} / ${FEED_SCENARIO_COUNT} · 左右切换`, tb.x + tb.w / 2, tb.y + 66, tb.w - 16, 26, {
        maxSize: 20,
        minSize: 17,
        weight: '600',
        color: 'rgba(255,255,255,0.78)',
      });

      // 中央转盘
      drawNeonWheel(ctx, font, layout.wheelCx, layout.wheelCy, layout.wheelR, items, sc.accent);

      // 结果或引导卡片
      const rc = layout.resRect;
      roundedRect(ctx, rc.x, rc.y, rc.w, rc.h, 24);
      ctx.fillStyle = 'rgba(255,255,255,0.085)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = wheel.result ? hexToRgba(wheel.result.color, 0.75) : 'rgba(255,255,255,0.18)';
      ctx.stroke();

      if (wheel.spinning) {
        app.drawFittedText(ctx, '命运加速旋转中...', rc.x + rc.w / 2, rc.y + rc.h / 2, rc.w - 36, 48, {
          maxSize: 32,
          minSize: 24,
          weight: '700',
          color: '#ffe066',
        });
      } else if (wheel.result) {
        app.drawFittedText(ctx, `天命已定：${wheel.result.label}`, rc.x + rc.w / 2, rc.y + 36, rc.w - 36, 42, {
          maxSize: 34,
          minSize: 24,
          weight: '900',
          color: wheel.result.color,
        });
        app.drawFittedText(ctx, wheel.result.verdict, rc.x + rc.w / 2, rc.y + 80, rc.w - 36, 40, {
          maxSize: 23,
          minSize: 19,
          weight: '500',
          color: 'rgba(255,255,255,0.88)',
        });
      } else {
        app.drawFittedText(ctx, sc.subtitle, rc.x + rc.w / 2, rc.y + rc.h / 2, rc.w - 36, 56, {
          maxSize: 28,
          minSize: 22,
          weight: '600',
          color: 'rgba(255,255,255,0.9)',
        });
      }

      drawButton(ctx, font, wheel.spinning ? '转盘旋转中...' : '点一下立刻转！', layout.btnSpin, sc.accent, pressedKey === 'spin', false);
      drawButton(ctx, font, '完整 6 场景 · 筛除不想要的 →', layout.btnDetail, sc.accent, pressedKey === 'detail', true);
    },
  };
}
