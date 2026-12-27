(() => {
  'use strict';

  // 4 个校园生活场景的低饱和度大气色温配置（低气压 / 微晴 / 高能晴空三段锚点）
  const SCENARIOS = {
    ddl: {
      id: 'ddl',
      label: 'DDL 冲刺',
      hint: '节奏紧凑 · 专注推进',
      coord: '31.14°N · 121.43°E',
      headlines: ['低气压薄雾', '云隙微光', '破晓晴空'],
      enSub: ['LOW PRESSURE MIST', 'BREAKING CLOUD', 'DAWN CLARITY'],
      stops: [
        { bgTop: [22, 29, 46], bgMid: [34, 46, 70], bgBot: [15, 20, 32], orb1: [104, 132, 178], orb2: [134, 146, 178], orb3: [76, 102, 148], accent: [176, 200, 232] },
        { bgTop: [28, 43, 68], bgMid: [49, 74, 106], bgBot: [19, 29, 48], orb1: [138, 178, 222], orb2: [198, 186, 208], orb3: [106, 148, 194], accent: [204, 224, 246] },
        { bgTop: [46, 74, 108], bgMid: [86, 118, 152], bgBot: [32, 48, 72], orb1: [184, 214, 242], orb2: [236, 206, 176], orb3: [138, 182, 224], accent: [232, 240, 250] }
      ]
    },
    study: {
      id: 'study',
      label: '深夜自习',
      hint: '静谧台灯 · 沉淀思绪',
      coord: '31.15°N · 121.51°E',
      headlines: ['子夜浓雾', '灯下微暖', '星河朗夜'],
      enSub: ['MIDNIGHT HAZE', 'WARM DESK GLOW', 'STARLIT CLARITY'],
      stops: [
        { bgTop: [16, 24, 34], bgMid: [25, 39, 50], bgBot: [11, 16, 24], orb1: [86, 126, 138], orb2: [142, 124, 98], orb3: [64, 96, 112], accent: [176, 206, 212] },
        { bgTop: [24, 38, 50], bgMid: [44, 64, 78], bgBot: [17, 25, 36], orb1: [124, 166, 174], orb2: [212, 182, 138], orb3: [92, 132, 146], accent: [224, 206, 176] },
        { bgTop: [38, 58, 74], bgMid: [76, 98, 112], bgBot: [28, 38, 52], orb1: [166, 202, 206], orb2: [240, 210, 162], orb3: [128, 164, 176], accent: [244, 226, 194] }
      ]
    },
    dopamine: {
      id: 'dopamine',
      label: '多巴胺充能',
      hint: '光感回温 · 轻盈跃动',
      coord: '30.84°N · 121.50°E',
      headlines: ['暮色柔雾', '微醺暖晴', '炽光晴空'],
      enSub: ['SOFT DUSK MIST', 'WARM APRICOT SUN', 'RADIANT SKY'],
      stops: [
        { bgTop: [46, 32, 46], bgMid: [68, 48, 62], bgBot: [28, 20, 32], orb1: [182, 128, 142], orb2: [162, 132, 166], orb3: [132, 96, 118], accent: [232, 194, 202] },
        { bgTop: [68, 48, 62], bgMid: [112, 78, 88], bgBot: [42, 30, 42], orb1: [226, 166, 146], orb2: [218, 184, 152], orb3: [178, 126, 136], accent: [246, 214, 196] },
        { bgTop: [96, 68, 76], bgMid: [154, 108, 104], bgBot: [62, 42, 52], orb1: [246, 198, 164], orb2: [248, 222, 176], orb3: [214, 154, 146], accent: [252, 234, 216] }
      ]
    },
    breeze: {
      id: 'breeze',
      label: '微风放空',
      hint: '松弛留白 · 自由呼吸',
      coord: '30.85°N · 121.52°E',
      headlines: ['林间轻岚', '和风微晴', '碧空澄明'],
      enSub: ['FOREST MIST', 'GENTLE BREEZE', 'CLEAR CELADON'],
      stops: [
        { bgTop: [22, 36, 38], bgMid: [34, 54, 56], bgBot: [15, 25, 28], orb1: [106, 150, 146], orb2: [132, 158, 168], orb3: [84, 122, 118], accent: [182, 216, 210] },
        { bgTop: [34, 56, 60], bgMid: [58, 92, 94], bgBot: [24, 38, 42], orb1: [148, 196, 186], orb2: [182, 212, 214], orb3: [118, 168, 162], accent: [210, 236, 228] },
        { bgTop: [54, 86, 92], bgMid: [96, 136, 138], bgBot: [38, 60, 66], orb1: [188, 228, 218], orb2: [222, 238, 224], orb3: [152, 202, 198], accent: [232, 246, 240] }
      ]
    }
  };

  // 15 条克制、有质感的青年情绪短句库
  const QUOTES = [
    '允许今天只有一点点晴朗，云层背后也在慢慢透光。',
    '不必急着追赶所有风向，先听清自己呼吸的频率。',
    '把未完成的清单折进晚风里，明天依然可以重新起笔。',
    '图书馆闭馆前的最后十分钟，总能照见安静生长的自己。',
    '低气压不是停滞，而是下一次抬升前的短暂蓄力。',
    '在快节奏的学期里，为自己留出一小块不被打扰的晴空。',
    '有些答案不用立刻写完，像晚霞一样等它自然显影。',
    '走慢一点也没关系，风会替你记住沿途的温度。',
    '深夜亮着的那盏灯，已经证明你比想象中更有韧性。',
    '偶尔云层低垂，正好适合把注意力收回到此刻。',
    '把焦虑调低一格，让微风和清醒先住进来。',
    '每一段认真走过的路，都会在某个晴天悄然回响。',
    '不必完美发光，保持自己的色温就足够动人。',
    '此刻的风速刚刚好，适合放下紧绷，轻轻喘一口气。',
    '愿你在奔赴远方的途中，始终保有观测微光的心情。'
  ];

  const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

  const state = {
    step: 1,
    scenario: 'ddl',
    targetValue: 55,
    currentValue: 55,
    quoteIndex: -1,
    postcardDataUrl: '',
    dateInfo: getTodayInfo()
  };

  // DOM 引用
  const el = {
    panels: document.querySelectorAll('.step-panel'),
    serialCode: document.getElementById('serialCode'),
    todayDateDisplay: document.getElementById('todayDateDisplay'),
    startObserveBtn: document.getElementById('startObserveBtn'),
    weatherRegimeBadge: document.getElementById('weatherRegimeBadge'),
    weatherHeadline: document.getElementById('weatherHeadline'),
    coordText: document.getElementById('coordText'),
    freqText: document.getElementById('freqText'),
    metricPressure: document.getElementById('metricPressure'),
    metricVisibility: document.getElementById('metricVisibility'),
    metricClarity: document.getElementById('metricClarity'),
    scenarioHint: document.getElementById('scenarioHint'),
    scenarioBtns: document.querySelectorAll('.scenario-btn'),
    weatherSlider: document.getElementById('weatherSlider'),
    sliderFill: document.getElementById('sliderFill'),
    sliderValueText: document.getElementById('sliderValueText'),
    step3SummaryText: document.getElementById('step3SummaryText'),
    nicknameInput: document.getElementById('nicknameInput'),
    messageInput: document.getElementById('messageInput'),
    charCounter: document.getElementById('charCounter'),
    shuffleQuoteBtn: document.getElementById('shuffleQuoteBtn'),
    generatePostcardBtn: document.getElementById('generatePostcardBtn'),
    postcardCanvas: document.getElementById('postcardCanvas'),
    postcardImage: document.getElementById('postcardImage'),
    downloadBtn: document.getElementById('downloadBtn'),
    restartBtn: document.getElementById('restartBtn'),
    toast: document.getElementById('toast'),
    ambientCanvas: document.getElementById('ambientCanvas')
  };

  function getTodayInfo() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const week = WEEKDAYS[now.getDay()];
    return {
      year: y,
      month: m,
      day: d,
      week,
      displayZh: `${y}年${m}月${d}日 · ${week}`,
      displayDot: `${y}.${m}.${d} · ${week}`,
      serial: `NO. ${y}·${m}${d}`,
      fileStamp: `${y}${m}${d}`
    };
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpRGB(c1, c2, t) {
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t))
    ];
  }

  function rgbStr(rgb, alpha) {
    return alpha === undefined
      ? `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`
      : `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
  }

  function getInterpolatedPalette(scenarioId, val) {
    const sc = SCENARIOS[scenarioId] || SCENARIOS.ddl;
    const norm = Math.max(0, Math.min(100, val)) / 100;
    const seg = norm <= 0.5 ? 0 : 1;
    const localT = seg === 0 ? norm * 2 : (norm - 0.5) * 2;
    const sA = sc.stops[seg];
    const sB = sc.stops[seg + 1];

    return {
      bgTop: lerpRGB(sA.bgTop, sB.bgTop, localT),
      bgMid: lerpRGB(sA.bgMid, sB.bgMid, localT),
      bgBot: lerpRGB(sA.bgBot, sB.bgBot, localT),
      orb1: lerpRGB(sA.orb1, sB.orb1, localT),
      orb2: lerpRGB(sA.orb2, sB.orb2, localT),
      orb3: lerpRGB(sA.orb3, sB.orb3, localT),
      accent: lerpRGB(sA.accent, sB.accent, localT)
    };
  }

  function getWeatherMetrics(scenarioId, val) {
    const sc = SCENARIOS[scenarioId] || SCENARIOS.ddl;
    const norm = Math.max(0, Math.min(100, val)) / 100;
    const regimeIdx = val < 34 ? 0 : val < 67 ? 1 : 2;
    const regimeLabels = ['低气压薄雾', '微晴回暖', '高能晴空'];

    const pressure = Math.round(lerp(996, 1026, norm));
    const visibility = lerp(2.8, 24.5, norm).toFixed(1);
    const clarity = Math.round(lerp(16, 98, norm));
    const freq = Math.round(lerp(396, 528, norm));

    return {
      scenarioLabel: sc.label,
      scenarioHint: sc.hint,
      coord: sc.coord,
      regime: regimeLabels[regimeIdx],
      headline: sc.headlines[regimeIdx],
      enSub: sc.enSub[regimeIdx],
      pressure,
      visibility,
      clarity,
      freq
    };
  }

  // 应用当前平滑插值后的视觉与指标
  function applyVisualState(val) {
    const palette = getInterpolatedPalette(state.scenario, val);
    const metrics = getWeatherMetrics(state.scenario, val);
    const norm = val / 100;
    const root = document.documentElement.style;

    root.setProperty('--bg-top', rgbStr(palette.bgTop));
    root.setProperty('--bg-mid', rgbStr(palette.bgMid));
    root.setProperty('--bg-bot', rgbStr(palette.bgBot));
    root.setProperty('--orb-1', rgbStr(palette.orb1, lerp(0.34, 0.56, norm).toFixed(2)));
    root.setProperty('--orb-2', rgbStr(palette.orb2, lerp(0.24, 0.44, norm).toFixed(2)));
    root.setProperty('--orb-3', rgbStr(palette.orb3, lerp(0.22, 0.38, norm).toFixed(2)));
    root.setProperty('--accent', rgbStr(palette.accent));
    root.setProperty('--orb-scale', lerp(0.88, 1.18, norm).toFixed(3));
    root.setProperty('--orb-shift-y', `${lerp(28, -24, norm).toFixed(1)}px`);
    root.setProperty('--orb-duration', `${lerp(24, 12, norm).toFixed(1)}s`);

    el.weatherRegimeBadge.textContent = metrics.regime;
    el.weatherHeadline.textContent = metrics.headline;
    el.coordText.textContent = metrics.coord;
    el.freqText.textContent = `${metrics.freq} Hz`;
    el.metricPressure.innerHTML = `${metrics.pressure} <small>hPa</small>`;
    el.metricVisibility.innerHTML = `${metrics.visibility} <small>km</small>`;
    el.metricClarity.innerHTML = `${metrics.clarity} <small>%</small>`;
    el.scenarioHint.textContent = metrics.scenarioHint;
    el.sliderFill.style.width = `${val}%`;
    el.sliderValueText.textContent = `${Math.round(val)}%`;
    el.step3SummaryText.textContent = `${metrics.scenarioLabel} · ${metrics.headline} · 晴空 ${metrics.clarity}%`;
  }

  // 轻量微粒氛围画布（随场景色温与滑块晴雨平滑变化）
  const particles = [];
  const PARTICLE_COUNT = 34;
  let ambientCtx = null;
  let ambientW = 0;
  let ambientH = 0;

  function initAmbientCanvas() {
    ambientCtx = el.ambientCanvas.getContext('2d');
    resizeAmbientCanvas();
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.9 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.00022,
        vy: -0.00012 - Math.random() * 0.00032,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function resizeAmbientCanvas() {
    const rect = el.ambientCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ambientW = Math.max(1, Math.floor(rect.width));
    ambientH = Math.max(1, Math.floor(rect.height));
    el.ambientCanvas.width = ambientW * dpr;
    el.ambientCanvas.height = ambientH * dpr;
    if (ambientCtx) {
      ambientCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  let lastFrameTime = 0;
  function tickAnimation(ts) {
    const dt = lastFrameTime ? Math.min(48, ts - lastFrameTime) : 16;
    lastFrameTime = ts;

    // 高阻尼平滑插值
    const diff = state.targetValue - state.currentValue;
    if (Math.abs(diff) > 0.05) {
      state.currentValue += diff * 0.14;
      applyVisualState(state.currentValue);
    } else if (state.currentValue !== state.targetValue) {
      state.currentValue = state.targetValue;
      applyVisualState(state.currentValue);
    }

    // 绘制微粒
    if (ambientCtx && ambientW > 0 && ambientH > 0) {
      ambientCtx.clearRect(0, 0, ambientW, ambientH);
      const norm = state.currentValue / 100;
      const palette = getInterpolatedPalette(state.scenario, state.currentValue);
      const speedMul = lerp(0.55, 1.85, norm) * (dt / 16);
      const baseAlpha = lerp(0.18, 0.52, norm);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx * speedMul;
        p.y += p.vy * speedMul;
        p.phase += 0.015 * speedMul;

        if (p.y < -0.04) { p.y = 1.04; p.x = Math.random(); }
        if (p.x < -0.04) p.x = 1.04;
        if (p.x > 1.04) p.x = -0.04;

        const twinkle = 0.55 + 0.45 * Math.sin(p.phase);
        const alpha = (baseAlpha * twinkle).toFixed(3);
        ambientCtx.beginPath();
        ambientCtx.arc(p.x * ambientW, p.y * ambientH, p.r * lerp(0.9, 1.2, norm), 0, Math.PI * 2);
        ambientCtx.fillStyle = rgbStr(palette.accent, alpha);
        ambientCtx.fill();
      }
    }

    window.requestAnimationFrame(tickAnimation);
  }

  // 步骤切换
  function goToStep(stepNum) {
    state.step = stepNum;
    el.panels.forEach((panel) => {
      const isTarget = Number(panel.dataset.step) === stepNum;
      panel.classList.toggle('is-active', isTarget);
      if (isTarget) {
        panel.scrollTop = 0;
      }
    });
  }

  // 短句随机切换（避免连续重复）
  function pickRandomQuote() {
    let nextIdx = Math.floor(Math.random() * QUOTES.length);
    if (nextIdx === state.quoteIndex) {
      nextIdx = (nextIdx + 1) % QUOTES.length;
    }
    state.quoteIndex = nextIdx;
    el.messageInput.value = QUOTES[nextIdx];
    updateCharCounter();
  }

  function updateCharCounter() {
    el.charCounter.textContent = `${el.messageInput.value.length} / 60`;
  }

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.remove('is-visible');
    }, 2200);
  }

  // Canvas 工具：圆角矩形路径
  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // Canvas 工具：中英文安全换行与最大行数防溢出截断
  function wrapCanvasText(ctx, text, maxWidth, maxLines) {
    const clean = text.replace(/\s+/g, ' ').trim();
    const lines = [];
    let current = '';

    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      const testLine = current + ch;
      if (ctx.measureText(testLine).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
        if (lines.length === maxLines - 1) {
          // 收集剩余字符到最后一行，超出则以省略号截断
          const rest = current + clean.slice(i + 1);
          let finalLine = rest;
          if (ctx.measureText(finalLine).width > maxWidth) {
            while (finalLine.length > 1 && ctx.measureText(finalLine + '…').width > maxWidth) {
              finalLine = finalLine.slice(0, -1);
            }
            finalLine += '…';
          }
          lines.push(finalLine);
          return lines;
        }
      } else {
        current = testLine;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function truncateSingleLine(ctx, text, maxWidth) {
    let out = text.trim();
    if (ctx.measureText(out).width <= maxWidth) return out;
    while (out.length > 1 && ctx.measureText(out + '…').width > maxWidth) {
      out = out.slice(0, -1);
    }
    return out + '…';
  }

  // 生成 1080×1800 高清竖版气象明信片
  function renderPostcard() {
    const canvas = el.postcardCanvas;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    const val = state.targetValue;
    const norm = val / 100;
    const palette = getInterpolatedPalette(state.scenario, val);
    const metrics = getWeatherMetrics(state.scenario, val);
    const rawNickname = el.nicknameInput.value.trim() || '青年观测员';
    const rawMessage = el.messageInput.value.trim() || QUOTES[0];
    const fontStack = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
    const monoStack = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

    ctx.clearRect(0, 0, W, H);

    // 1. 全幅大气渐变背景
    const bgGrad = ctx.createLinearGradient(0, 0, W * 0.25, H);
    bgGrad.addColorStop(0, rgbStr(palette.bgTop));
    bgGrad.addColorStop(0.54, rgbStr(palette.bgMid));
    bgGrad.addColorStop(1, rgbStr(palette.bgBot));
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 背景氛围光晕
    const drawOrb = (cx, cy, radius, rgb, alpha) => {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      g.addColorStop(0, rgbStr(rgb, alpha));
      g.addColorStop(1, rgbStr(rgb, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    };

    drawOrb(220, 260, 460, palette.orb1, 0.45);
    drawOrb(880, 620, 420, palette.orb2, 0.36);
    drawOrb(340, 1480, 480, palette.orb3, 0.32);

    // 2. 内嵌玻璃质感明信片主画框
    drawRoundRect(ctx, 64, 64, W - 128, H - 128, 36);
    ctx.fillStyle = 'rgba(12, 18, 30, 0.32)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.stroke();

    // 3. 顶部观测台抬头与编号
    ctx.textBaseline = 'middle';
    ctx.font = `500 24px ${fontStack}`;
    ctx.fillStyle = 'rgba(248, 250, 252, 0.88)';
    ctx.textAlign = 'left';
    ctx.fillText('SIT · 青年情绪气象台', 112, 134);

    ctx.font = `500 22px ${monoStack}`;
    ctx.fillStyle = rgbStr(palette.accent, 0.88);
    ctx.textAlign = 'right';
    ctx.fillText(state.dateInfo.serial, W - 112, 134);

    // 细分割线
    ctx.beginPath();
    ctx.moveTo(112, 174);
    ctx.lineTo(W - 112, 174);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.stroke();

    // 4. 中央光影气象视窗
    const winX = 112;
    const winY = 212;
    const winW = W - 224;
    const winH = 600;
    ctx.save();
    drawRoundRect(ctx, winX, winY, winW, winH, 26);
    ctx.clip();

    const winGrad = ctx.createLinearGradient(winX, winY, winX + winW, winY + winH);
    winGrad.addColorStop(0, rgbStr(palette.bgTop));
    winGrad.addColorStop(0.55, rgbStr(palette.bgMid));
    winGrad.addColorStop(1, rgbStr(palette.bgBot));
    ctx.fillStyle = winGrad;
    ctx.fillRect(winX, winY, winW, winH);

    // 视窗内部流体光晕
    drawOrb(winX + winW * lerp(0.32, 0.52, norm), winY + winH * lerp(0.56, 0.36, norm), 340, palette.orb1, 0.68);
    drawOrb(winX + winW * lerp(0.72, 0.62, norm), winY + winH * lerp(0.34, 0.54, norm), 280, palette.orb2, 0.52);

    // 视窗内部微粒
    for (let i = 0; i < 28; i++) {
      const px = winX + ((i * 97 + 43) % winW);
      const py = winY + ((i * 67 + 29) % winH);
      const pr = 1.5 + (i % 4) * 0.9;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fillStyle = rgbStr(palette.accent, 0.25 + (i % 5) * 0.1);
      ctx.fill();
    }

    // 极简天文气象同心观测环
    const cx = winX + winW / 2;
    const cy = winY + winH / 2 - 12;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 172, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([6, 10]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.beginPath();
    ctx.arc(cx, cy, 118, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 中心光核
    drawOrb(cx, cy, lerp(58, 92, norm), palette.accent, 0.45);
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.fill();

    // 视窗底部场景标签与坐标
    drawRoundRect(ctx, winX + 28, winY + winH - 72, 206, 44, 22);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.font = `500 22px ${fontStack}`;
    ctx.fillStyle = 'rgba(248, 250, 252, 0.94)';
    ctx.textAlign = 'center';
    ctx.fillText(metrics.scenarioLabel, winX + 28 + 103, winY + winH - 49);

    ctx.font = `400 20px ${monoStack}`;
    ctx.fillStyle = 'rgba(248, 250, 252, 0.78)';
    ctx.textAlign = 'right';
    ctx.fillText(metrics.coord, winX + winW - 28, winY + winH - 49);

    ctx.restore();

    // 视窗外描边
    drawRoundRect(ctx, winX, winY, winW, winH, 26);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.stroke();

    // 5. 气象主标题与频段副标
    ctx.textAlign = 'left';
    ctx.font = `600 54px ${fontStack}`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.97)';
    ctx.fillText(metrics.headline, 112, 884);

    ctx.font = `500 22px ${monoStack}`;
    ctx.fillStyle = rgbStr(palette.accent, 0.9);
    ctx.fillText(`${metrics.enSub} · ${metrics.freq} Hz`, 112, 938);

    // 右侧气象态胶囊
    drawRoundRect(ctx, W - 112 - 178, 862, 178, 48, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fill();
    ctx.font = `500 22px ${fontStack}`;
    ctx.fillStyle = rgbStr(palette.accent, 0.98);
    ctx.textAlign = 'center';
    ctx.fillText(metrics.regime, W - 112 - 89, 886);

    // 6. 三列气象指标条
    drawRoundRect(ctx, 112, 984, W - 224, 112, 20);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.stroke();

    const cols = [
      { label: '气 压', value: `${metrics.pressure} hPa` },
      { label: '能见度', value: `${metrics.visibility} km` },
      { label: '晴空指数', value: `${metrics.clarity}%` }
    ];
    const colW = (W - 224) / 3;
    cols.forEach((col, idx) => {
      const colCx = 112 + colW * idx + colW / 2;
      if (idx > 0) {
        ctx.beginPath();
        ctx.moveTo(112 + colW * idx, 1008);
        ctx.lineTo(112 + colW * idx, 1072);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.stroke();
      }
      ctx.textAlign = 'center';
      ctx.font = `400 20px ${fontStack}`;
      ctx.fillStyle = 'rgba(226, 232, 240, 0.62)';
      ctx.fillText(col.label, colCx, 1020);

      ctx.font = `600 28px ${monoStack}`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.fillText(col.value, colCx, 1062);
    });

    // 7. 心情寄语排版（自动换行 + 3行防溢出截断）
    ctx.textAlign = 'left';
    ctx.font = `400 62px Georgia, serif`;
    ctx.fillStyle = rgbStr(palette.accent, 0.45);
    ctx.fillText('“', 108, 1168);

    ctx.font = `400 34px ${fontStack}`;
    ctx.fillStyle = 'rgba(248, 250, 252, 0.94)';
    const wrappedLines = wrapCanvasText(ctx, rawMessage, W - 240, 3);
    const startQuoteY = 1222;
    const lineH = 56;
    wrappedLines.forEach((line, i) => {
      ctx.fillText(line, 120, startQuoteY + i * lineH);
    });

    // 8. 观测员署名与日期（防长昵称溢出）
    ctx.textAlign = 'right';
    ctx.font = `500 26px ${fontStack}`;
    ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
    const safeNick = truncateSingleLine(ctx, `—— ${rawNickname}`, 540);
    ctx.fillText(safeNick, W - 116, 1446);

    ctx.font = `400 21px ${monoStack}`;
    ctx.fillStyle = 'rgba(226, 232, 240, 0.62)';
    ctx.fillText(state.dateInfo.displayDot, W - 116, 1486);

    // 9. 底部专属落款与印章区
    ctx.beginPath();
    ctx.moveTo(112, 1540);
    ctx.lineTo(W - 112, 1540);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = `600 28px ${fontStack}`;
    ctx.fillStyle = 'rgba(248, 250, 252, 0.95)';
    ctx.fillText('上海应用技术大学 · 人文学院', 112, 1602);

    ctx.font = `400 22px ${fontStack}`;
    ctx.fillStyle = rgbStr(palette.accent, 0.88);
    ctx.fillText('SIT · 青年情绪气象台', 112, 1648);

    // 右下角极简观测印章
    const stampCx = W - 168;
    const stampCy = 1624;
    ctx.save();
    ctx.translate(stampCx, stampCy);
    ctx.rotate(-0.12);
    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = rgbStr(palette.accent, 0.72);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgbStr(palette.accent, 0.42);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = `600 20px ${monoStack}`;
    ctx.fillStyle = rgbStr(palette.accent, 0.95);
    ctx.fillText('SIT', 0, -9);

    ctx.font = `400 14px ${fontStack}`;
    ctx.fillStyle = rgbStr(palette.accent, 0.84);
    ctx.fillText('气象留影', 0, 14);
    ctx.restore();

    // 同步导出为真实 <img> DataURL（支持微信长按保存）
    state.postcardDataUrl = canvas.toDataURL('image/png');
    el.postcardImage.src = state.postcardDataUrl;
  }

  function downloadPostcard() {
    if (!state.postcardDataUrl) return;
    const link = document.createElement('a');
    link.href = state.postcardDataUrl;
    link.download = `青年情绪气象明信片_${state.dateInfo.fileStamp}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('已开始下载，微信内也可长按图片保存');
  }

  // 事件绑定
  function bindEvents() {
    el.startObserveBtn.addEventListener('click', () => goToStep(2));

    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        goToStep(Number(btn.dataset.goto));
      });
    });

    el.scenarioBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.scenario = btn.dataset.scenario;
        el.scenarioBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-checked', String(active));
        });
        applyVisualState(state.currentValue);
      });
    });

    el.weatherSlider.addEventListener('input', (e) => {
      state.targetValue = Number(e.target.value);
    });

    el.messageInput.addEventListener('input', updateCharCounter);
    el.shuffleQuoteBtn.addEventListener('click', pickRandomQuote);

    el.generatePostcardBtn.addEventListener('click', () => {
      renderPostcard();
      goToStep(4);
    });

    el.downloadBtn.addEventListener('click', downloadPostcard);

    el.restartBtn.addEventListener('click', () => {
      state.scenario = 'ddl';
      state.targetValue = 55;
      el.weatherSlider.value = '55';
      el.scenarioBtns.forEach((b) => {
        const active = b.dataset.scenario === 'ddl';
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-checked', String(active));
      });
      el.nicknameInput.value = '';
      pickRandomQuote();
      goToStep(1);
    });

    window.addEventListener('resize', resizeAmbientCanvas);
  }

  // 初始化入口
  function init() {
    el.serialCode.textContent = state.dateInfo.serial;
    el.todayDateDisplay.textContent = state.dateInfo.displayZh;
    pickRandomQuote();
    applyVisualState(state.currentValue);
    initAmbientCanvas();
    bindEvents();
    window.requestAnimationFrame(tickAnimation);
  }

  init();
})();
