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
    needleAngle: 66,
    targetNeedleAngle: 66,
    quoteIndex: -1,
    postcardDataUrl: '',
    dateInfo: getTodayInfo()
  };

  // 预加载本地内联 Base64 罗盘画芯（彻底规避 file:// 协议 Canvas 跨域污染）
  const DIAL_SRC = window.WEATHER_DIAL_DATA_URL || 'assets/weather-dial-bg.png';
  const dialAsset = {
    img: new Image(),
    loaded: false
  };
  dialAsset.img.onload = () => {
    dialAsset.loaded = true;
    if (state.step === 4) {
      renderPostcard();
    }
  };
  dialAsset.img.src = DIAL_SRC;

  const el = {
    panels: document.querySelectorAll('.step-panel'),
    serialCode: document.getElementById('serialCode'),
    todayDateDisplay: document.getElementById('todayDateDisplay'),
    btnDateDisplay: document.getElementById('btnDateDisplay'),
    coverDialImg: document.getElementById('coverDialImg'),
    startObserveBtn: document.getElementById('startObserveBtn'),
    coverNeedleLayer: document.getElementById('coverNeedleLayer'),
    arcNeedleGroup: document.getElementById('arcNeedleGroup'),
    weatherHeadline: document.getElementById('weatherHeadline'),
    weatherEnSub: document.getElementById('weatherEnSub'),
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
      serial: `NO. ${y}-${m}${d}`,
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

  // 计算罗盘指针角度（0° 到 120° 扇区，叠加场景微偏置后钳位）
  const SCENARIO_ANGLE_OFFSET = { ddl: -6, study: -2, dopamine: 6, breeze: 2 };
  function computeNeedleDeg(scenarioId, val) {
    const base = (Math.max(0, Math.min(100, val)) / 100) * 120;
    const offset = SCENARIO_ANGLE_OFFSET[scenarioId] || 0;
    return Math.max(0, Math.min(120, base + offset));
  }

  // 更新 Step 1 罗盘叠加指针（0°~120°）与 Step 2 半圆弧气象表指针（-80°~+80°）
  function updateCompassNeedles(deg, val) {
    if (el.coverNeedleLayer) {
      el.coverNeedleLayer.style.setProperty('--needle-deg', `${deg.toFixed(2)}deg`);
    }
    if (el.arcNeedleGroup) {
      const clampedVal = Math.max(0, Math.min(100, val));
      const arcDeg = -80 + (clampedVal / 100) * 160;
      el.arcNeedleGroup.setAttribute('transform', `rotate(${arcDeg.toFixed(2)} 72 70)`);
    }
  }

  // 应用当前平滑插值后的杂志色温与观测指标
  function applyVisualState(val, needleDeg) {
    const palette = getInterpolatedPalette(state.scenario, val);
    const metrics = getWeatherMetrics(state.scenario, val);
    const norm = val / 100;
    const root = document.documentElement.style;

    root.setProperty('--paper', rgbStr(palette.paper));
    root.setProperty('--accent', rgbStr(palette.accent));
    root.setProperty('--accent-soft', rgbStr(palette.accent, 0.09));
    root.setProperty('--wash-primary', rgbStr(palette.wash1, lerp(0.16, 0.26, norm).toFixed(2)));
    root.setProperty('--wash-secondary', rgbStr(palette.wash2, lerp(0.14, 0.24, norm).toFixed(2)));
    root.setProperty('--band-top', rgbStr(palette.wash1, lerp(0.14, 0.22, norm).toFixed(2)));
    root.setProperty('--band-mid', rgbStr(palette.wash2, lerp(0.05, 0.1, norm).toFixed(2)));

    el.weatherHeadline.textContent = metrics.headline;
    if (el.weatherEnSub) {
      el.weatherEnSub.textContent = metrics.enSub;
    }
    el.metricPressure.innerHTML = `${metrics.pressure} <small>hPa</small>`;
    el.metricVisibility.innerHTML = `${metrics.visibility} <small>km</small>`;
    el.metricClarity.innerHTML = `${metrics.clarity} <small>%</small>`;
    el.scenarioHint.textContent = metrics.scenarioHint;
    el.sliderFill.style.width = `${val}%`;
    el.sliderValueText.textContent = `${Math.round(val)}%`;
    el.step3SummaryText.textContent = `${metrics.scenarioLabel} · ${metrics.headline} · 晴空 ${metrics.clarity}%`;

    updateCompassNeedles(needleDeg !== undefined ? needleDeg : computeNeedleDeg(state.scenario, val), val);
  }

  // 高阻尼平滑插值循环（滑块数值与罗盘指针同步微阻尼缓动）
  let animRafId = null;
  function stepSmoothTransition() {
    const valDiff = state.targetValue - state.currentValue;
    const angDiff = state.targetNeedleAngle - state.needleAngle;
    if (Math.abs(valDiff) > 0.08 || Math.abs(angDiff) > 0.08) {
      state.currentValue += valDiff * 0.16;
      state.needleAngle += angDiff * 0.13;
      applyVisualState(state.currentValue, state.needleAngle);
      animRafId = window.requestAnimationFrame(stepSmoothTransition);
    } else {
      state.currentValue = state.targetValue;
      state.needleAngle = state.targetNeedleAngle;
      applyVisualState(state.currentValue, state.needleAngle);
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

    // 4. 顶部核心画芯区：居中嵌入等高线气象罗盘原图 + 同步动态指针
    const artX = 100;
    const artY = 198;
    const artW = W - 200;
    const artH = 620;
    const plateSize = 576;
    const plateX = artX + (artW - plateSize) / 2;
    const plateY = artY + (artH - plateSize) / 2;

    // 淡纸衬托底与细线外框
    ctx.fillStyle = '#eae6dd';
    ctx.fillRect(artX, artY, artW, artH);

    // 居中嵌入 weather-dial-bg.png 罗盘画芯
    ctx.save();
    ctx.beginPath();
    ctx.rect(plateX, plateY, plateSize, plateSize);
    ctx.clip();

    if (dialAsset.loaded && dialAsset.img.naturalWidth > 0) {
      ctx.drawImage(dialAsset.img, plateX, plateY, plateSize, plateSize);
    } else {
      ctx.fillStyle = '#f3f1eb';
      ctx.fillRect(plateX, plateY, plateSize, plateSize);
    }

    // 叠加与当前状态一致的暗墨/青铜气象指针（0°~120°）
    const needleDeg = computeNeedleDeg(state.scenario, val);
    const dialCx = plateX + plateSize / 2;
    const dialCy = plateY + plateSize / 2;
    ctx.save();
    ctx.translate(dialCx, dialCy);
    ctx.rotate((needleDeg * Math.PI) / 180);

    // 指针主杆
    ctx.beginPath();
    ctx.moveTo(0, 62);
    ctx.lineTo(0, -196);
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#241e18';
    ctx.stroke();

    // 青铜箭头针尖
    ctx.beginPath();
    ctx.moveTo(0, -214);
    ctx.lineTo(-7, -184);
    ctx.lineTo(0, -191);
    ctx.lineTo(7, -184);
    ctx.closePath();
    ctx.fillStyle = '#7a5333';
    ctx.fill();

    // 尾部平衡环
    ctx.beginPath();
    ctx.arc(0, 62, 6.5, 0, Math.PI * 2);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#241e18';
    ctx.stroke();

    // 中心轴帽
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
    ctx.fillStyle = '#f1efea';
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#241e18';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#7a5333';
    ctx.fill();
    ctx.restore();

    ctx.restore();

    // 罗盘画芯细线框与外框
    ctx.strokeStyle = 'rgba(24, 24, 23, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(plateX, plateY, plateSize, plateSize);

    ctx.strokeStyle = lineStrong;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(artX, artY, artW, artH);

    // 画框底部场景标签与坐标刻度
    ctx.fillStyle = rgbStr(palette.paper, 0.94);
    ctx.fillRect(artX + 22, artY + artH - 60, 166, 38);
    ctx.strokeStyle = lineStrong;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(artX + 22, artY + artH - 60, 166, 38);

    ctx.textAlign = 'center';
    ctx.font = `600 20px ${serifStack}`;
    ctx.fillStyle = inkColor;
    ctx.fillText(metrics.scenarioLabel, artX + 22 + 83, artY + artH - 40);

    ctx.textAlign = 'right';
    ctx.font = `400 18px ${monoStack}`;
    ctx.fillStyle = inkMuted;
    ctx.fillText(`${metrics.coord}  ·  ${Math.round(needleDeg)}°`, artX + artW - 22, artY + artH - 40);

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

    // 右下角传统朱砂红（#C1493B）篆刻印章「人文气象」（带微弱斑驳盖印肌理）
    const stampSize = 104;
    const stampX = W - 100 - stampSize;
    const stampY = 1564;
    const vermilion = '#C1493B';
    ctx.save();
    ctx.translate(stampX + stampSize / 2, stampY + stampSize / 2);
    ctx.rotate(-0.045);

    const half = stampSize / 2;
    ctx.strokeStyle = vermilion;
    ctx.lineWidth = 4.2;
    ctx.strokeRect(-half, -half, stampSize, stampSize);

    ctx.strokeStyle = 'rgba(193, 73, 59, 0.52)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-half + 7, -half + 7, stampSize - 14, stampSize - 14);

    // 竖向中缝细线
    ctx.beginPath();
    ctx.moveTo(0, -half + 10);
    ctx.lineTo(0, half - 10);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(193, 73, 59, 0.35)';
    ctx.stroke();

    // 传统右起竖排 2×2：人文 / 气象
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 30px ${serifStack}`;
    ctx.fillStyle = vermilion;
    ctx.fillText('人', 22, -19);
    ctx.fillText('文', 22, 21);
    ctx.fillText('气', -22, -19);
    ctx.fillText('象', -22, 21);

    // 确定性纸面斑驳留白颗粒，模拟实体朱砂印泥肌理
    ctx.fillStyle = rgbStr(palette.paper, 0.65);
    for (let s = 0; s < 95; s++) {
      const sx = ((s * 37 + 11) % (stampSize - 4)) - half + 2;
      const sy = ((s * 59 + 23) % (stampSize - 4)) - half + 2;
      const sw = (s % 4 === 0) ? 2.6 : 1.5;
      const sh = (s % 3 === 0) ? 2.2 : 1.4;
      ctx.fillRect(sx, sy, sw, sh);
    }
    ctx.restore();

    // 导出真实 <img> DataURL（支持微信长按保存，容错本地 file:// 安全限制）
    try {
      state.postcardDataUrl = canvas.toDataURL('image/png');
      el.postcardImage.src = state.postcardDataUrl;
    } catch (err) {
      state.postcardDataUrl = '';
      showToast('请通过本地服务打开以导出明信片');
    }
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
        state.targetNeedleAngle = computeNeedleDeg(state.scenario, state.targetValue);
        applyVisualState(state.currentValue, state.needleAngle);
        scheduleSmoothTransition();
      });
    });

    el.weatherSlider.addEventListener('input', (e) => {
      state.targetValue = Number(e.target.value);
      state.targetNeedleAngle = computeNeedleDeg(state.scenario, state.targetValue);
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
      state.needleAngle = computeNeedleDeg('ddl', 55);
      state.targetNeedleAngle = state.needleAngle;
      el.weatherSlider.value = '55';
      el.scenarioBtns.forEach((b) => {
        const active = b.dataset.scenario === 'ddl';
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-checked', String(active));
      });
      el.nicknameInput.value = '';
      pickRandomQuote();
      applyVisualState(55, state.needleAngle);
      goToStep(1);
    });
  }

  // 初始化入口
  function init() {
    if (el.coverDialImg) {
      el.coverDialImg.src = DIAL_SRC;
    }
    el.serialCode.textContent = state.dateInfo.serial;
    el.todayDateDisplay.textContent = state.dateInfo.displayZh;
    if (el.btnDateDisplay) {
      el.btnDateDisplay.textContent = state.dateInfo.displayZh;
    }
    state.needleAngle = computeNeedleDeg(state.scenario, state.currentValue);
    state.targetNeedleAngle = state.needleAngle;
    pickRandomQuote();
    applyVisualState(state.currentValue, state.needleAngle);
    bindEvents();
  }

  init();
})();
