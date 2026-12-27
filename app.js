(() => {
  'use strict';

  // 4 个校园生活场景的低饱和自然印刷色配置（保持米白纸感统一，仅调色温与单一强调色）
  const SCENARIOS = {
    ddl: {
      id: 'ddl',
      label: '赶工冲刺',
      hint: '截止前 · 埋头推进',
      coord: '31.14°N · 121.43°E',
      headlines: ['低云压顶', '云缝透亮', '清透收尾'],
      enSub: ['LOW OVERCAST', 'PARTING CLOUDS', 'CLEAR FINISH'],
      stops: [
        { paper: [238, 237, 233], wash1: [118, 134, 152], wash2: [158, 162, 166], accent: [52, 76, 102] },
        { paper: [241, 239, 234], wash1: [110, 144, 174], wash2: [190, 178, 158], accent: [48, 86, 124] },
        { paper: [243, 241, 236], wash1: [104, 152, 190], wash2: [216, 192, 156], accent: [43, 94, 138] }
      ]
    },
    study: {
      id: 'study',
      label: '深夜自习',
      hint: '台灯下 · 慢慢理顺',
      coord: '31.15°N · 121.51°E',
      headlines: ['夜雾偏浓', '灯下微暖', '夜色澄明'],
      enSub: ['NIGHT MIST', 'DESK LAMP WARMTH', 'CLEAR MIDNIGHT'],
      stops: [
        { paper: [238, 236, 230], wash1: [112, 132, 126], wash2: [164, 152, 134], accent: [46, 82, 72] },
        { paper: [241, 238, 231], wash1: [118, 146, 136], wash2: [198, 174, 136], accent: [48, 94, 78] },
        { paper: [244, 240, 232], wash1: [130, 158, 144], wash2: [218, 188, 142], accent: [54, 104, 84] }
      ]
    },
    dopamine: {
      id: 'dopamine',
      label: '状态在线',
      hint: '节奏顺手 · 精力回升',
      coord: '30.84°N · 121.50°E',
      headlines: ['微阴待晴', '午后暖阳', '晴朗干爽'],
      enSub: ['LIGHT HAZE', 'WARM AFTERNOON', 'CRISP SUNLIGHT'],
      stops: [
        { paper: [241, 236, 231], wash1: [166, 128, 114], wash2: [188, 166, 148], accent: [134, 76, 56] },
        { paper: [243, 238, 232], wash1: [188, 138, 112], wash2: [218, 186, 146], accent: [152, 82, 54] },
        { paper: [245, 240, 233], wash1: [204, 146, 108], wash2: [228, 198, 148], accent: [164, 88, 52] }
      ]
    },
    breeze: {
      id: 'breeze',
      label: '出门透气',
      hint: '走走停停 · 暂离屏幕',
      coord: '30.85°N · 121.52°E',
      headlines: ['微风起岚', '和风少云', '开阔晴空'],
      enSub: ['LIGHT BREEZE', 'SCATTERED CLOUDS', 'OPEN SKY'],
      stops: [
        { paper: [238, 239, 234], wash1: [116, 144, 138], wash2: [160, 174, 168], accent: [52, 92, 84] },
        { paper: [241, 241, 235], wash1: [122, 158, 148], wash2: [184, 196, 180], accent: [54, 104, 94] },
        { paper: [243, 243, 237], wash1: [128, 170, 158], wash2: [204, 212, 186], accent: [56, 112, 100] }
      ]
    }
  };

  // 15 条去 AI 味、带大学生日常观察感的真实短句
  const QUOTES = [
    '今天效率一般，但把最拖延的那件事开了个头。',
    '图书馆闭馆音乐响起来的时候，反倒最容易写完最后两段。',
    '午饭后在校园里绕了一圈，吹了十分钟风，脑子清醒不少。',
    '待办清单划掉一半，剩下的留给明天上午，今天先到这里。',
    '窗外天色暗得比昨天早，好在桌上的热美式还没凉透。',
    '刚才卡住的那道题终于顺通了，合上本子的时候长舒一口气。',
    '今天没安排太多事，在宿舍听完一张专辑，难得松快。',
    '傍晚去食堂的路上看到一点晚霞，顺手拍了张没构图的照片。',
    '进度比计划慢了半拍，不过一步步往前挪，总归在靠近终点。',
    '耳机戴久了有点闷，摘下来听会儿楼下打球的声音也挺好。',
    '这周课排得满，趁晚自习前去买杯热的，给自己缓二十分钟。',
    '有些事一时想不明白，睡一觉起来再看，通常没那么棘手。',
    '刚交完一份作业，虽然还有下一份，但此刻先安心歇会儿。',
    '天有点阴，不太想说话，安安静静看几页书也很舒服。',
    '记录一下今天的天气和状态，过阵子翻出来看应该挺有意思。'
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
    dialArcFill: document.getElementById('dialArcFill'),
    dialNeedle: document.getElementById('dialNeedle'),
    dialSunDot: document.getElementById('dialSunDot'),
    baroTick: document.getElementById('baroTick'),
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
    toast: document.getElementById('toast')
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
      paper: lerpRGB(sA.paper, sB.paper, localT),
      wash1: lerpRGB(sA.wash1, sB.wash1, localT),
      wash2: lerpRGB(sA.wash2, sB.wash2, localT),
      accent: lerpRGB(sA.accent, sB.accent, localT)
    };
  }

  function getWeatherMetrics(scenarioId, val) {
    const sc = SCENARIOS[scenarioId] || SCENARIOS.ddl;
    const norm = Math.max(0, Math.min(100, val)) / 100;
    const regimeIdx = val < 34 ? 0 : val < 67 ? 1 : 2;
    const regimeLabels = ['低气压', '渐转多云', '晴朗'];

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

  // 更新 Step 2 实时几何日晷与气压标尺 SVG
  function updateDialSvg(val) {
    const norm = Math.max(0, Math.min(100, val)) / 100;
    const cx = 54;
    const cy = 64;
    const rArc = 40;
    const rNeedle = 36;
    // 角度从 180°（左侧地平线）转到 0°（右侧地平线）
    const rad = Math.PI * (1 - norm);
    const endX = cx + rArc * Math.cos(rad);
    const endY = cy - rArc * Math.sin(rad);
    const needleX = cx + rNeedle * Math.cos(rad);
    const needleY = cy - rNeedle * Math.sin(rad);

    if (el.dialArcFill) {
      el.dialArcFill.setAttribute('d', `M 14 64 A 40 40 0 0 1 ${endX.toFixed(1)} ${endY.toFixed(1)}`);
    }
    if (el.dialNeedle) {
      el.dialNeedle.setAttribute('x2', needleX.toFixed(1));
      el.dialNeedle.setAttribute('y2', needleY.toFixed(1));
    }
    if (el.dialSunDot) {
      el.dialSunDot.setAttribute('cx', needleX.toFixed(1));
      el.dialSunDot.setAttribute('cy', needleY.toFixed(1));
    }
    if (el.baroTick) {
      const tickX = lerp(16, 92, norm).toFixed(1);
      el.baroTick.setAttribute('x1', tickX);
      el.baroTick.setAttribute('x2', tickX);
    }
  }

  // 应用当前平滑插值后的杂志色温与观测指标
  function applyVisualState(val) {
    const palette = getInterpolatedPalette(state.scenario, val);
    const metrics = getWeatherMetrics(state.scenario, val);
    const norm = val / 100;
    const root = document.documentElement.style;

    root.setProperty('--paper', rgbStr(palette.paper));
    root.setProperty('--accent', rgbStr(palette.accent));
    root.setProperty('--accent-soft', rgbStr(palette.accent, 0.09));
    root.setProperty('--wash-primary', rgbStr(palette.wash1, lerp(0.18, 0.3, norm).toFixed(2)));
    root.setProperty('--wash-secondary', rgbStr(palette.wash2, lerp(0.16, 0.28, norm).toFixed(2)));
    root.setProperty('--band-top', rgbStr(palette.wash1, lerp(0.16, 0.26, norm).toFixed(2)));
    root.setProperty('--band-mid', rgbStr(palette.wash2, lerp(0.06, 0.12, norm).toFixed(2)));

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

    updateDialSvg(val);
  }

  // 高阻尼平滑插值循环（仅在拖拽变化时驱动，零粒子耗电）
  let animRafId = null;
  function stepSmoothTransition() {
    const diff = state.targetValue - state.currentValue;
    if (Math.abs(diff) > 0.08) {
      state.currentValue += diff * 0.16;
      applyVisualState(state.currentValue);
      animRafId = window.requestAnimationFrame(stepSmoothTransition);
    } else {
      state.currentValue = state.targetValue;
      applyVisualState(state.currentValue);
      animRafId = null;
    }
  }

  function scheduleSmoothTransition() {
    if (!animRafId) {
      animRafId = window.requestAnimationFrame(stepSmoothTransition);
    }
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

  // 生成 1080×1800 实体印刷质感竖版明信片（独立书店特刊插页风）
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

    const serifStack = '"Songti SC", "STSong", "Noto Serif SC", "Source Han Serif SC", "SimSun", Georgia, serif';
    const sansStack = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
    const monoStack = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

    const inkColor = '#181817';
    const inkMuted = '#6d675e';
    const lineStrong = 'rgba(24, 24, 23, 0.34)';
    const lineLight = 'rgba(24, 24, 23, 0.14)';

    ctx.clearRect(0, 0, W, H);

    // 1. 温润纸感底色 + 顶部极淡印刷色温带
    ctx.fillStyle = rgbStr(palette.paper);
    ctx.fillRect(0, 0, W, H);

    const topWash = ctx.createLinearGradient(0, 0, 0, 360);
    topWash.addColorStop(0, rgbStr(palette.wash1, 0.16));
    topWash.addColorStop(1, rgbStr(palette.paper, 0));
    ctx.fillStyle = topWash;
    ctx.fillRect(0, 0, W, 360);

    // 轻量纸张纤维颗粒（确定性伪随机点，零卡顿）
    ctx.fillStyle = 'rgba(24, 24, 23, 0.028)';
    for (let i = 0; i < 1200; i++) {
      const gx = (i * 223 + 17) % W;
      const gy = (i * 389 + 53) % H;
      const gw = (i % 3) === 0 ? 2 : 1;
      ctx.fillRect(gx, gy, gw, 1);
    }

    // 2. 实体明信片双层细线印刷外框
    ctx.strokeStyle = 'rgba(24, 24, 23, 0.72)';
    ctx.lineWidth = 2;
    ctx.strokeRect(52, 52, W - 104, H - 104);

    ctx.strokeStyle = lineLight;
    ctx.lineWidth = 1;
    ctx.strokeRect(64, 64, W - 128, H - 128);

    // 3. 上部杂志刊头
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = `500 24px ${monoStack}`;
    ctx.fillStyle = inkColor;
    ctx.fillText('SIT · 青年情绪气象台', 100, 126);

    ctx.textAlign = 'right';
    ctx.font = `400 21px ${monoStack}`;
    ctx.fillStyle = inkMuted;
    ctx.fillText(state.dateInfo.serial, W - 100, 126);

    // 刊头双线（上细下更细，书刊感）
    ctx.beginPath();
    ctx.moveTo(100, 162);
    ctx.lineTo(W - 100, 162);
    ctx.lineWidth = 2;
    ctx.strokeStyle = inkColor;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(100, 169);
    ctx.lineTo(W - 100, 169);
    ctx.lineWidth = 1;
    ctx.strokeStyle = lineLight;
    ctx.stroke();

    // 4. 中部抽象气象版画 / 光影色块区
    const artX = 100;
    const artY = 204;
    const artW = W - 200;
    const artH = 610;

    ctx.save();
    ctx.beginPath();
    ctx.rect(artX, artY, artW, artH);
    ctx.clip();

    // 版画纸色底
    ctx.fillStyle = '#eae6dd';
    ctx.fillRect(artX, artY, artW, artH);

    // 低饱和自然印刷光影层（随场景与滑块位置缓慢移动）
    const sunCx = artX + artW * lerp(0.32, 0.68, norm);
    const sunCy = artY + artH * lerp(0.66, 0.34, norm);
    const washGrad1 = ctx.createRadialGradient(sunCx, sunCy, 20, sunCx, sunCy, 380);
    washGrad1.addColorStop(0, rgbStr(palette.wash1, 0.56));
    washGrad1.addColorStop(0.55, rgbStr(palette.wash1, 0.22));
    washGrad1.addColorStop(1, rgbStr(palette.wash1, 0));
    ctx.fillStyle = washGrad1;
    ctx.fillRect(artX, artY, artW, artH);

    const washGrad2 = ctx.createRadialGradient(
      artX + artW * lerp(0.72, 0.36, norm),
      artY + artH * lerp(0.34, 0.58, norm),
      10,
      artX + artW * 0.5,
      artY + artH * 0.5,
      360
    );
    washGrad2.addColorStop(0, rgbStr(palette.wash2, 0.48));
    washGrad2.addColorStop(1, rgbStr(palette.wash2, 0));
    ctx.fillStyle = washGrad2;
    ctx.fillRect(artX, artY, artW, artH);

    // 印刷细斜纹肌理（极淡）
    ctx.strokeStyle = 'rgba(24, 24, 23, 0.035)';
    ctx.lineWidth = 1;
    for (let sx = -artH; sx < artW + artH; sx += 18) {
      ctx.beginPath();
      ctx.moveTo(artX + sx, artY);
      ctx.lineTo(artX + sx - artH * 0.45, artY + artH);
      ctx.stroke();
    }

    // 版画内抽象日晷与地平线构图
    const dialCx = artX + artW / 2;
    const dialCy = artY + artH * 0.68;
    const dialR = 220;

    // 水平地平线与中轴虚线
    ctx.beginPath();
    ctx.moveTo(artX + 48, dialCy);
    ctx.lineTo(artX + artW - 48, dialCy);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(24, 24, 23, 0.36)';
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([5, 9]);
    ctx.beginPath();
    ctx.moveTo(dialCx, artY + 54);
    ctx.lineTo(dialCx, artY + artH - 84);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(24, 24, 23, 0.2)';
    ctx.stroke();
    ctx.restore();

    // 外日晷半圆弧 + 内虚线弧
    ctx.beginPath();
    ctx.arc(dialCx, dialCy, dialR, Math.PI, 0, false);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(24, 24, 23, 0.45)';
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([6, 10]);
    ctx.beginPath();
    ctx.arc(dialCx, dialCy, dialR - 64, Math.PI, 0, false);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(24, 24, 23, 0.24)';
    ctx.stroke();
    ctx.restore();

    // 强调色进度弧与指针
    const dialRad = Math.PI * (1 - norm);
    ctx.beginPath();
    ctx.arc(dialCx, dialCy, dialR, Math.PI, -dialRad, false);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = rgbStr(palette.accent, 0.92);
    ctx.stroke();

    const tipX = dialCx + dialR * Math.cos(dialRad);
    const tipY = dialCy - dialR * Math.sin(dialRad);

    ctx.beginPath();
    ctx.moveTo(dialCx, dialCy);
    ctx.lineTo(tipX, tipY);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = inkColor;
    ctx.stroke();

    // 日晷刻度点
    for (let k = 0; k <= 6; k++) {
      const a = Math.PI * (1 - k / 6);
      const x1 = dialCx + (dialR - 10) * Math.cos(a);
      const y1 = dialCy - (dialR - 10) * Math.sin(a);
      const x2 = dialCx + (dialR + 10) * Math.cos(a);
      const y2 = dialCy - (dialR + 10) * Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineWidth = k % 3 === 0 ? 2 : 1.2;
      ctx.strokeStyle = 'rgba(24, 24, 23, 0.5)';
      ctx.stroke();
    }

    // 指针端点实色圆与中心锚点
    ctx.beginPath();
    ctx.arc(tipX, tipY, 11, 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(palette.accent);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(dialCx, dialCy, 6, 0, Math.PI * 2);
    ctx.fillStyle = inkColor;
    ctx.fill();

    // 版画左上角编号与底部场景/坐标条
    ctx.textAlign = 'left';
    ctx.font = `500 18px ${monoStack}`;
    ctx.fillStyle = inkMuted;
    ctx.fillText(`FIG. 01 — ${metrics.enSub}`, artX + 28, artY + 38);

    // 左下角直角场景标签
    ctx.fillStyle = rgbStr(palette.paper, 0.92);
    ctx.fillRect(artX + 28, artY + artH - 68, 176, 42);
    ctx.strokeStyle = lineStrong;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(artX + 28, artY + artH - 68, 176, 42);

    ctx.textAlign = 'center';
    ctx.font = `500 22px ${serifStack}`;
    ctx.fillStyle = inkColor;
    ctx.fillText(metrics.scenarioLabel, artX + 28 + 88, artY + artH - 46);

    ctx.textAlign = 'right';
    ctx.font = `400 19px ${monoStack}`;
    ctx.fillStyle = inkMuted;
    ctx.fillText(metrics.coord, artX + artW - 28, artY + artH - 46);

    ctx.restore();

    // 版画直角墨线边框
    ctx.strokeStyle = lineStrong;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(artX, artY, artW, artH);

    // 5. 气象大标题 + 右侧气象态细线印章
    ctx.textAlign = 'left';
    ctx.font = `500 58px ${serifStack}`;
    ctx.fillStyle = inkColor;
    ctx.fillText(metrics.headline, 100, 888);

    ctx.font = `400 20px ${monoStack}`;
    ctx.fillStyle = rgbStr(palette.accent);
    ctx.fillText(`${metrics.enSub}  ·  ${metrics.freq} Hz`, 100, 944);

    // 右侧气象态直角框
    const tagW = 166;
    const tagH = 44;
    const tagX = W - 100 - tagW;
    const tagY = 866;
    ctx.fillStyle = rgbStr(palette.accent, 0.08);
    ctx.fillRect(tagX, tagY, tagW, tagH);
    ctx.strokeStyle = rgbStr(palette.accent);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(tagX, tagY, tagW, tagH);

    ctx.textAlign = 'center';
    ctx.font = `500 22px ${sansStack}`;
    ctx.fillStyle = rgbStr(palette.accent);
    ctx.fillText(metrics.regime, tagX + tagW / 2, tagY + tagH / 2 + 1);

    // 6. 书籍三线表气象指标区
    const tableY = 992;
    const tableH = 108;
    ctx.beginPath();
    ctx.moveTo(100, tableY);
    ctx.lineTo(W - 100, tableY);
    ctx.lineWidth = 2;
    ctx.strokeStyle = inkColor;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(100, tableY + tableH);
    ctx.lineTo(W - 100, tableY + tableH);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = lineStrong;
    ctx.stroke();

    const cols = [
      { label: '气 压', value: `${metrics.pressure} hPa` },
      { label: '能见度', value: `${metrics.visibility} km` },
      { label: '晴空指数', value: `${metrics.clarity}%` }
    ];
    const colW = (W - 200) / 3;
    cols.forEach((col, idx) => {
      const colCx = 100 + colW * idx + colW / 2;
      if (idx > 0) {
        ctx.beginPath();
        ctx.moveTo(100 + colW * idx, tableY + 20);
        ctx.lineTo(100 + colW * idx, tableY + tableH - 20);
        ctx.lineWidth = 1;
        ctx.strokeStyle = lineLight;
        ctx.stroke();
      }
      ctx.textAlign = 'center';
      ctx.font = `400 20px ${sansStack}`;
      ctx.fillStyle = inkMuted;
      ctx.fillText(col.label, colCx, tableY + 34);

      ctx.font = `500 28px ${monoStack}`;
      ctx.fillStyle = inkColor;
      ctx.fillText(col.value, colCx, tableY + 74);
    });

    // 7. 下部衬线寄语引用区（左 3px 强调色竖线 + 3行防溢出）
    ctx.font = `400 35px ${serifStack}`;
    const wrappedLines = wrapCanvasText(ctx, rawMessage, W - 244, 3);
    const quoteTopY = 1184;
    const lineH = 58;
    const blockH = Math.max(1, wrappedLines.length) * lineH;

    ctx.fillStyle = rgbStr(palette.accent);
    ctx.fillRect(100, quoteTopY - 22, 4, blockH + 8);

    ctx.textAlign = 'left';
    ctx.fillStyle = inkColor;
    wrappedLines.forEach((line, i) => {
      ctx.fillText(line, 128, quoteTopY + i * lineH);
    });

    // 8. 观测员署名与日期（长昵称防溢出）
    ctx.textAlign = 'right';
    ctx.font = `500 26px ${serifStack}`;
    ctx.fillStyle = inkColor;
    const safeNick = truncateSingleLine(ctx, `—— ${rawNickname}`, 540);
    ctx.fillText(safeNick, W - 104, 1424);

    ctx.font = `400 20px ${monoStack}`;
    ctx.fillStyle = inkMuted;
    ctx.fillText(state.dateInfo.displayDot, W - 104, 1466);

    // 9. 底部印刷落款与极简几何印章
    ctx.beginPath();
    ctx.moveTo(100, 1528);
    ctx.lineTo(W - 100, 1528);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = lineStrong;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = `500 28px ${serifStack}`;
    ctx.fillStyle = inkColor;
    ctx.fillText('上海应用技术大学 · 人文学院', 100, 1594);

    ctx.font = `500 21px ${monoStack}`;
    ctx.fillStyle = rgbStr(palette.accent);
    ctx.fillText('SIT · 青年情绪气象台', 100, 1640);

    // 右下角极简几何印刷印章（方形朱/强调色双框）
    const stampSize = 96;
    const stampX = W - 100 - stampSize;
    const stampY = 1568;
    ctx.save();
    ctx.strokeStyle = rgbStr(palette.accent, 0.85);
    ctx.lineWidth = 2.4;
    ctx.strokeRect(stampX, stampY, stampSize, stampSize);

    ctx.strokeStyle = rgbStr(palette.accent, 0.42);
    ctx.lineWidth = 1;
    ctx.strokeRect(stampX + 6, stampY + 6, stampSize - 12, stampSize - 12);

    ctx.textAlign = 'center';
    ctx.font = `600 22px ${monoStack}`;
    ctx.fillStyle = rgbStr(palette.accent);
    ctx.fillText('SIT', stampX + stampSize / 2, stampY + 36);

    ctx.beginPath();
    ctx.moveTo(stampX + 18, stampY + 52);
    ctx.lineTo(stampX + stampSize - 18, stampY + 52);
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgbStr(palette.accent, 0.55);
    ctx.stroke();

    ctx.font = `500 16px ${serifStack}`;
    ctx.fillStyle = rgbStr(palette.accent);
    ctx.fillText('气象留影', stampX + stampSize / 2, stampY + 72);
    ctx.restore();

    // 导出真实 <img> DataURL（支持微信长按保存）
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
      scheduleSmoothTransition();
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
      state.currentValue = 55;
      el.weatherSlider.value = '55';
      el.scenarioBtns.forEach((b) => {
        const active = b.dataset.scenario === 'ddl';
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-checked', String(active));
      });
      el.nicknameInput.value = '';
      pickRandomQuote();
      applyVisualState(55);
      goToStep(1);
    });
  }

  // 初始化入口
  function init() {
    el.serialCode.textContent = state.dateInfo.serial;
    el.todayDateDisplay.textContent = state.dateInfo.displayZh;
    pickRandomQuote();
    applyVisualState(state.currentValue);
    bindEvents();
  }

  init();
})();
