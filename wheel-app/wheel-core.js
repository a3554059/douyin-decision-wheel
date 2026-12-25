// 霓虹决策转盘核心数据（6 大高频场景、零自由文本输入）、物理旋转与 Canvas 2D 绘制
import { drawFittedText } from './safe-layout.js';

export const SLICE_COLORS = [
  '#fe2c55', '#8b5cf6', '#06b6d4', '#10b981',
  '#f59e0b', '#ec4899', '#3b82f6', '#ef4444',
];

export const SCENARIOS = [
  {
    id: 'eat',
    name: '今天吃啥',
    subtitle: '专治选择困难，转到就去吃',
    accent: '#ff5c8a',
    items: [
      { label: '热辣火锅', verdict: '没有什么烦恼是一顿火锅解决不了的！' },
      { label: '炭火烤肉', verdict: '滋滋冒油的声音就是今天最好的回血剂。' },
      { label: '麻辣烫', verdict: '自由选菜不踩雷，省心又解压。' },
      { label: '日式拉面', verdict: '浓汤配溏心蛋，碳水幸福感拉满。' },
      { label: '炸鸡汉堡', verdict: '偶尔放纵一次，热量今天不算数！' },
      { label: '川湘小炒', verdict: '下饭王者，直接干完两碗米饭。' },
      { label: '轻食沙拉', verdict: '自律一天，明天吃大餐更有底气。' },
      { label: '夜市烧烤', verdict: '人间烟火气，撸串配冰饮直接起飞。' },
    ],
  },
  {
    id: 'pay',
    name: '今天谁买单',
    subtitle: '朋友聚餐奶茶局，天命裁决绝不赖账',
    accent: '#ffb74d',
    items: [
      { label: '电量最低', verdict: '现在亮屏验电！电量最低的老板请客。' },
      { label: '步数最少', verdict: '打开步数榜，今天最宅那位大方掏钱。' },
      { label: '最晚到场', verdict: '迟到规则永不过时，下次记得准点！' },
      { label: '猜拳决胜', verdict: '全员三二一剪刀石头布，输家买单。' },
      { label: '穿搭最亮', verdict: '今天全场最靓的仔，顺手请个客很合理。' },
      { label: '群红包最小', verdict: '发个小额拼手气红包，手气最差买单。' },
      { label: '名字笔画多', verdict: '数姓名总笔画，最多的那位喜提老板位。' },
      { label: '全场 AA', verdict: '天命和平日！各自买单谁也不心疼。' },
    ],
  },
  {
    id: 'weekend',
    name: '周末去哪玩',
    subtitle: '别躺着刷手机纠结到天黑了',
    accent: '#3be8b0',
    items: [
      { label: '窝家追剧', verdict: '合法充电日，把攒了一周的剧一口气刷爽。' },
      { label: '咖啡馆发呆', verdict: '找个靠窗位点杯冰美式，偷得半日闲。' },
      { label: '城市漫步', verdict: '随便坐两站地铁下来乱逛，总有惊喜。' },
      { label: '看场电影', verdict: '挑一部最新上映的，买桶爆米花直接冲。' },
      { label: '户外徒步', verdict: '去公园或近郊吸口新鲜空气，瞬间醒脑。' },
      { label: '逛展拍照', verdict: '换身好看衣服去打卡，顺手攒几张大片。' },
      { label: '按摩回血', verdict: '给辛苦一周的肩颈放个假，爽到起飞。' },
      { label: '约饭桌游', verdict: '摇上三五好友，热闹玩一下午。' },
    ],
  },
  {
    id: 'work',
    name: '摸鱼还是干活',
    subtitle: '打工人灵魂拷问，听转盘的',
    accent: '#60a5fa',
    items: [
      { label: '立刻冲1小时', verdict: '手机扣桌！专注干完这波直接封神。' },
      { label: '合法摸鱼10分', verdict: '天命批假 10 分钟，歇完效率翻倍。' },
      { label: '先买杯咖啡', verdict: '先续命再干活，咖啡因到位思路自来。' },
      { label: '先拆小清单', verdict: '把最烦的那件事拆成三步，先做第一步。' },
      { label: '茶水间散步', verdict: '站起来走两圈接杯水，别把颈椎坐废。' },
      { label: '解决最难的', verdict: '先啃掉今天最硬的骨头，后面全轻松。' },
      { label: '整理桌面', verdict: '花 3 分钟清一下桌面和窗口，心情立刻顺。' },
      { label: '准点收尾', verdict: '定好下班倒计时，今天绝不无效加班！' },
    ],
  },
  {
    id: 'date',
    name: '情侣约会盲盒',
    subtitle: '打破每周只会吃饭看电影的循环',
    accent: '#f472b6',
    items: [
      { label: '看一场日落', verdict: '找个开阔地或江边，慢悠悠看天黑。' },
      { label: '盲选一家新店', verdict: '随机挑没去过的街区，推门吃第一家。' },
      { label: '逛超市做晚饭', verdict: '各自挑一道想吃的菜，一起下厨超治愈。' },
      { label: '电玩城抓娃娃', verdict: '今天必须赢一只战利品带回家！' },
      { label: '深夜电影场', verdict: '挑一部刺激或浪漫的片子，氛围拉满。' },
      { label: '互挑小礼物', verdict: '限额 50 元给对方盲挑一样惊喜小物。' },
      { label: '双人联机打机', verdict: '窝在沙发并肩通关，顺便考验默契度。' },
      { label: '公园夜跑散步', verdict: '吹吹晚风聊聊最近的小事，舒服又自在。' },
    ],
  },
  {
    id: 'party',
    name: '聚会轻松惩罚',
    subtitle: '不尴尬、够好玩的社牛破冰局',
    accent: '#c084fc',
    items: [
      { label: '真心话一题', verdict: '右边第一位出题，必须说实话不许糊弄！' },
      { label: '模仿表情包', verdict: '现场还原一个常用表情包，保持 5 秒拍照。' },
      { label: '夸夸左边人', verdict: '认真夸左边朋友 3 个优点，不许敷衍。' },
      { label: '讲社死往事', verdict: '分享一件你现在想起来还脚趾抠地的事。' },
      { label: '唱副歌10秒', verdict: '清唱最近单曲循环的一句副歌，全桌打分。' },
      { label: '请喝下一轮', verdict: '大方请全桌每人一杯饮料，大气！' },
      { label: '单脚闭眼15秒', verdict: '原地单脚闭眼坚持 15 秒，摇晃重来。' },
      { label: '免罚幸运卡', verdict: '欧皇附体！本轮直接豁免，顺带指定下一人。' },
    ],
  },
];

export const FEED_SCENARIO_COUNT = 4;

export const wheel = {
  scenarioIdx: 0,
  angle: 0, // 当前转盘弧度
  velocity: 0, // 角速度 rad/s
  spinning: false,
  lastSliceIndex: -1,
  result: null, // { label, verdict, color, scenarioName }
  detailTab: 'wheel', // 'wheel' | 'filter'
  // 每个场景被关闭的索引列表（至少保留 2 项开启）
  disabledMap: {},
  // 粒子与时间
  time: 0,
  confetti: [],
  // 云存档
  archive: {
    totalSpins: 0,
    lastLabel: null,
    disabledMap: {},
  },
};

export function currentScenario(limit = SCENARIOS.length) {
  const safe = ((wheel.scenarioIdx % limit) + limit) % limit;
  return SCENARIOS[safe];
}

export function getActiveItems(scenario) {
  const dis = wheel.disabledMap[scenario.id] || [];
  const active = scenario.items.filter((_, idx) => !dis.includes(idx));
  return active.length >= 2 ? active : scenario.items.slice(0, 2);
}

export function isItemEnabled(scenarioId, idx) {
  const dis = wheel.disabledMap[scenarioId] || [];
  return !dis.includes(idx);
}

export function toggleItem(scenario, idx, cloud) {
  const dis = (wheel.disabledMap[scenario.id] || []).slice();
  const pos = dis.indexOf(idx);
  if (pos !== -1) {
    dis.splice(pos, 1);
  } else {
    // 至少保留 2 个可转选项
    if (scenario.items.length - dis.length <= 2) return false;
    dis.push(idx);
  }
  wheel.disabledMap[scenario.id] = dis;
  wheel.archive.disabledMap = { ...wheel.disabledMap };
  wheel.result = null;
  if (cloud) cloud.changed();
  return true;
}

export function switchScenario(delta, limit = SCENARIOS.length) {
  if (wheel.spinning) return;
  wheel.scenarioIdx = ((wheel.scenarioIdx + delta) % limit + limit) % limit;
  wheel.result = null;
}

export function startSpin() {
  if (wheel.spinning) return false;
  wheel.spinning = true;
  wheel.result = null;
  wheel.velocity = 15 + Math.random() * 7.5;
  wheel.lastSliceIndex = -1;
  return true;
}

// 顶部 12 点钟方向指针（-PI/2）对应的扇区索引
export function pointerSliceIndex(angle, count) {
  const sliceAngle = (Math.PI * 2) / count;
  const norm = (((-Math.PI / 2 - angle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  return Math.floor(norm / sliceAngle) % count;
}

export function stepWheel(dt, app) {
  wheel.time += dt;

  for (let i = wheel.confetti.length - 1; i >= 0; i--) {
    const c = wheel.confetti[i];
    c.life += dt;
    c.vy += 380 * dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.rot += c.vrot * dt;
    if (c.life >= c.maxLife) wheel.confetti.splice(i, 1);
  }

  if (!wheel.spinning) return;
  const sc = currentScenario();
  const items = getActiveItems(sc);

  wheel.angle = (wheel.angle + wheel.velocity * dt) % (Math.PI * 2);
  wheel.velocity *= Math.pow(0.24, dt);

  const curIdx = pointerSliceIndex(wheel.angle, items.length);
  if (curIdx !== wheel.lastSliceIndex && wheel.velocity > 1.2) {
    wheel.lastSliceIndex = curIdx;
    if (app) app.vibrate();
  }

  if (wheel.velocity < 0.16) {
    wheel.velocity = 0;
    wheel.spinning = false;
    const winIdx = pointerSliceIndex(wheel.angle, items.length);
    const chosen = items[winIdx];
    wheel.result = {
      label: chosen.label,
      verdict: chosen.verdict,
      color: SLICE_COLORS[winIdx % SLICE_COLORS.length],
      scenarioName: sc.name,
    };
    wheel.archive.totalSpins = (wheel.archive.totalSpins || 0) + 1;
    wheel.archive.lastLabel = `${sc.name}·${chosen.label}`;
    if (app) {
      app.vibrate();
      if (app.cloud) app.cloud.changed();
      spawnConfetti(360, 560);
    }
  }
}

const MAX_CONFETTI = 40;
export function spawnConfetti(x, y) {
  for (let i = 0; i < 20; i++) {
    if (wheel.confetti.length >= MAX_CONFETTI) wheel.confetti.shift();
    const ang = Math.random() * Math.PI * 2;
    const spd = 120 + Math.random() * 260;
    wheel.confetti.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 120,
      w: 8 + Math.random() * 6,
      h: 12 + Math.random() * 8,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 12,
      color: SLICE_COLORS[i % SLICE_COLORS.length],
      life: 0,
      maxLife: 0.9 + Math.random() * 0.45,
    });
  }
}

export function getArchiveSnapshot() {
  return {
    v: 1,
    totalSpins: wheel.archive.totalSpins,
    lastLabel: wheel.archive.lastLabel,
    disabledMap: wheel.disabledMap,
  };
}

export function mergeArchiveRestore(parsed) {
  if (!parsed || typeof parsed !== 'object') return;
  if (Number.isFinite(parsed.totalSpins)) {
    wheel.archive.totalSpins = Math.max(wheel.archive.totalSpins || 0, Math.floor(parsed.totalSpins));
  }
  if (typeof parsed.lastLabel === 'string' && !wheel.archive.lastLabel) {
    wheel.archive.lastLabel = parsed.lastLabel;
  }
  if (parsed.disabledMap && typeof parsed.disabledMap === 'object') {
    for (const sc of SCENARIOS) {
      if (Array.isArray(parsed.disabledMap[sc.id]) && !wheel.disabledMap[sc.id]) {
        const clean = parsed.disabledMap[sc.id].filter((n) => Number.isInteger(n) && n >= 0 && n < sc.items.length);
        if (sc.items.length - clean.length >= 2) {
          wheel.disabledMap[sc.id] = clean;
        }
      }
    }
  }
}

// ---------- 绘制函数 ----------

export function roundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function hitRect(p, r) {
  return Boolean(p && r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
}

export function hexToRgba(hex, alpha) {
  const clean = String(hex || '#ff5c8a').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0');
  const n = parseInt(full, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha.toFixed(3)})`;
}

export function drawNeonBackdrop(ctx, canvas, accent) {
  const cw = canvas.width;
  const ch = canvas.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  const g = ctx.createLinearGradient(0, 0, cw * 0.3, ch);
  g.addColorStop(0, '#0c091f');
  g.addColorStop(0.5, '#171133');
  g.addColorStop(1, '#090b18');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cw, ch);

  const g1 = ctx.createRadialGradient(cw * 0.5, ch * 0.44, 0, cw * 0.5, ch * 0.44, Math.max(cw, ch) * 0.48);
  g1.addColorStop(0, hexToRgba(accent, 0.25));
  g1.addColorStop(0.6, hexToRgba(accent, 0.06));
  g1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, cw, ch);
}

export function drawButton(ctx, font, label, rect, accent, pressed, ghost = false) {
  const pad = pressed ? 4 : 0;
  const x = rect.x + pad;
  const y = rect.y + pad;
  const w = rect.w - pad * 2;
  const h = rect.h - pad * 2;

  ctx.save();
  roundedRect(ctx, x, y, w, h, h / 2);
  if (ghost) {
    ctx.fillStyle = pressed ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.09)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.stroke();
  } else {
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, accent || '#fe2c55');
    grad.addColorStop(1, '#ff5c8a');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.stroke();
  }

  drawFittedText(ctx, font, label, x + w / 2, y + h / 2 + 1, w - 30, h - 16, {
    maxSize: ghost ? 28 : 34,
    minSize: 21,
    weight: ghost ? '600' : '800',
    color: '#ffffff',
  });
  ctx.restore();
}

export function drawNeonWheel(ctx, font, cx, cy, radius, items, accent) {
  const count = items.length;
  const slice = (Math.PI * 2) / count;

  ctx.save();
  // 外发光金属灯圈
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 16, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = hexToRgba(accent, 0.72);
  ctx.stroke();

  // 跑马灯珠
  const bulbCount = 16;
  for (let i = 0; i < bulbCount; i++) {
    const a = (Math.PI * 2 * i) / bulbCount;
    const bx = cx + Math.cos(a) * (radius + 8);
    const by = cy + Math.sin(a) * (radius + 8);
    const lit = Math.floor(wheel.time * (wheel.spinning ? 12 : 3) + i) % 2 === 0;
    ctx.beginPath();
    ctx.arc(bx, by, lit ? 4.8 : 3.4, 0, Math.PI * 2);
    ctx.fillStyle = lit ? '#fff2b2' : 'rgba(255,255,255,0.28)';
    ctx.fill();
  }

  // 扇区绘制
  for (let i = 0; i < count; i++) {
    const startA = wheel.angle + i * slice;
    const endA = startA + slice;
    const col = SLICE_COLORS[i % SLICE_COLORS.length];

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, startA, endA);
    ctx.closePath();
    ctx.fillStyle = hexToRgba(col, 0.88);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(15, 12, 32, 0.65)';
    ctx.stroke();

    // 扇区文字（沿半径居中绘制）
    const midA = startA + slice / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(midA);
    ctx.fillStyle = '#ffffff';
    const fsize = count <= 6 ? 25 : 22;
    ctx.font = `700 ${fsize}px ${font}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const text = items[i].label.length > 5 ? items[i].label.slice(0, 5) : items[i].label;
    ctx.fillText(text, radius - 22, 1);
    ctx.restore();
  }

  // 中心 GO 按钮圆盘
  ctx.beginPath();
  ctx.arc(cx, cy, 48, 0, Math.PI * 2);
  ctx.fillStyle = '#130f2b';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 30px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(wheel.spinning ? '...' : 'GO', cx, cy + 1);

  // 顶部 12 点钟方向发光指针
  const py = cy - radius - 22;
  ctx.beginPath();
  ctx.moveTo(cx, py + 44);
  ctx.lineTo(cx - 20, py - 2);
  ctx.lineTo(cx + 20, py - 2);
  ctx.closePath();
  ctx.fillStyle = '#ffe066';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#130f2b';
  ctx.stroke();

  // 彩纸粒子
  for (const c of wheel.confetti) {
    const a = Math.max(0, 1 - c.life / c.maxLife);
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = hexToRgba(c.color, a);
    ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx.restore();
  }
  ctx.restore();
}
