(() => {
  'use strict';

  // 4 个校园生活场景的低饱和自然印刷色配置（保持温润暖米白棉纸感统一，仅调色温与单一强调色）
  const SCENARIOS = {
    ddl: {
      id: 'ddl',
      label: '赶工冲刺',
      hint: '截止前 · 埋头推进',
      coord: '31.14°N · 121.43°E',
      ribbon: '#8da4ba',
      headlines: ['低云压顶', '云缝透亮', '清透收尾'],
      enSub: ['LOW OVERCAST', 'PARTING CLOUDS', 'CLEAR FINISH'],
      stops: [
        { paper: [243, 238, 229], wash1: [118, 136, 154], wash2: [168, 166, 160], accent: [52, 78, 104] },
        { paper: [246, 242, 234], wash1: [112, 146, 174], wash2: [198, 184, 162], accent: [48, 86, 124] },
        { paper: [248, 244, 236], wash1: [108, 152, 188], wash2: [222, 196, 158], accent: [43, 94, 138] }
      ]
    },
    study: {
      id: 'study',
      label: '深夜自习',
      hint: '台灯下 · 慢慢理顺',
      coord: '31.15°N · 121.51°E',
      ribbon: '#96a89c',
      headlines: ['夜雾偏浓', '灯下微暖', '夜色澄明'],
      enSub: ['NIGHT MIST', 'DESK LAMP WARMTH', 'CLEAR MIDNIGHT'],
      stops: [
        { paper: [243, 238, 228], wash1: [116, 136, 128], wash2: [174, 160, 138], accent: [46, 82, 72] },
        { paper: [246, 241, 232], wash1: [122, 148, 138], wash2: [204, 178, 138], accent: [48, 94, 78] },
        { paper: [248, 244, 235], wash1: [132, 160, 146], wash2: [222, 192, 144], accent: [54, 104, 84] }
      ]
    },
    dopamine: {
      id: 'dopamine',
      label: '状态在线',
      hint: '节奏顺手 · 精力回升',
      coord: '30.84°N · 121.50°E',
      ribbon: '#c99b7c',
      headlines: ['微阴待晴', '午后暖阳', '晴朗干爽'],
      enSub: ['LIGHT HAZE', 'WARM AFTERNOON', 'CRISP SUNLIGHT'],
      stops: [
        { paper: [245, 239, 230], wash1: [170, 132, 114], wash2: [196, 172, 148], accent: [134, 76, 56] },
        { paper: [247, 242, 233], wash1: [190, 142, 112], wash2: [222, 188, 148], accent: [152, 82, 54] },
        { paper: [249, 244, 235], wash1: [206, 148, 108], wash2: [232, 200, 150], accent: [164, 88, 52] }
      ]
    },
    breeze: {
      id: 'breeze',
      label: '出门透气',
      hint: '走走停停 · 暂离屏幕',
      coord: '30.85°N · 121.52°E',
      ribbon: '#8eab9f',
      headlines: ['微风起岚', '和风少云', '开阔晴空'],
      enSub: ['LIGHT BREEZE', 'SCATTERED CLOUDS', 'OPEN SKY'],
      stops: [
        { paper: [243, 239, 230], wash1: [118, 146, 138], wash2: [170, 178, 166], accent: [52, 92, 84] },
        { paper: [246, 242, 233], wash1: [124, 158, 148], wash2: [192, 198, 178], accent: [54, 104, 94] },
        { paper: [248, 244, 236], wash1: [130, 170, 158], wash2: [210, 212, 184], accent: [56, 112, 100] }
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
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 各场景实时气压波形特征（基础波数、振幅比例、二次谐波权重）
  const WAVE_PROFILES = {
    ddl: { cycles: 3.6, amp: 0.78, harmonic: 0.34, speed: 0.036 },
    study: { cycles: 2.1, amp: 0.44, harmonic: 0.16, speed: 0.022 },
    dopamine: { cycles: 3.0, amp: 0.68, harmonic: 0.24, speed: 0.032 },
    breeze: { cycles: 1.7, amp: 0.52, harmonic: 0.12, speed: 0.025 }
  };

  const state = {
    step: 1,
    scenario: 'ddl',
    targetValue: 55,
    currentValue: 55,
    needleAngle: 66,
    targetNeedleAngle: 66,
    arcAngle: 2,
    arcVelocity: 0,
    targetArcAngle: 2,
    wavePhase: 0,
    waveCycles: 3.2,
    waveAmp: 0.65,
    waveHarmonic: 0.28,
    waveSpeed: 0.03,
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
    pressureWaveCanvas: document.getElementById('pressureWaveCanvas'),
    waveFreqText: document.getElementById('waveFreqText'),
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
    postcardSlotWrap: document.getElementById('postcardSlotWrap'),
    postcardFrame: document.getElementById('postcardFrame'),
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

  // 计算 Step 2 半圆弧气象表指针目标角度（-80°~+80°，叠加场景微偏置让切换场景具机械惯性回弹）
  function computeArcDeg(scenarioId, val) {
    const clampedVal = Math.max(0, Math.min(100, val));
    const offset = (SCENARIO_ANGLE_OFFSET[scenarioId] || 0) * 1.4;
    return Math.max(-80, Math.min(80, -80 + (clampedVal / 100) * 160 + offset));
  }

  // 更新 Step 1 罗盘叠加指针（0°~120°）与 Step 2 半圆弧气象表指针（-80°~+80°）
  function updateCompassNeedles(deg, arcDeg) {
    if (el.coverNeedleLayer) {
      el.coverNeedleLayer.style.setProperty('--needle-deg', `${deg.toFixed(2)}deg`);
    }
    if (el.arcNeedleGroup) {
      const target = arcDeg !== undefined ? arcDeg : computeArcDeg(state.scenario, state.currentValue);
      el.arcNeedleGroup.setAttribute('transform', `rotate(${target.toFixed(2)} 72 70)`);
    }
  }

  // 应用当前平滑插值后的杂志色温与观测指标
  function applyVisualState(val, needleDeg, arcDeg) {
    const palette = getInterpolatedPalette(state.scenario, val);
    const metrics = getWeatherMetrics(state.scenario, val);
    const norm = val / 100;
    const root = document.documentElement.style;

    const sc = SCENARIOS[state.scenario] || SCENARIOS.ddl;
    root.setProperty('--paper', rgbStr(palette.paper));
    root.setProperty('--accent', rgbStr(palette.accent));
    root.setProperty('--accent-soft', rgbStr(palette.accent, 0.09));
    root.setProperty('--ribbon-color', sc.ribbon || '#8da4ba');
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
    if (el.waveFreqText) {
      el.waveFreqText.textContent = `${metrics.freq} Hz`;
    }
    el.scenarioHint.textContent = metrics.scenarioHint;
    el.sliderFill.style.width = `${val}%`;
    el.sliderValueText.textContent = `${Math.round(val)}%`;
    el.step3SummaryText.textContent = `${metrics.scenarioLabel} · ${metrics.headline} · 晴空 ${metrics.clarity}%`;

    updateCompassNeedles(
      needleDeg !== undefined ? needleDeg : computeNeedleDeg(state.scenario, val),
      arcDeg !== undefined ? arcDeg : state.arcAngle
    );
  }

  // 高阻尼数值滚跳 + 二阶弹簧机械仪表微回弹循环
  let animRafId = null;
  function stepSmoothTransition() {
    if (prefersReducedMotion) {
      state.currentValue = state.targetValue;
      state.needleAngle = state.targetNeedleAngle;
      state.arcAngle = state.targetArcAngle;
      state.arcVelocity = 0;
      applyVisualState(state.currentValue, state.needleAngle, state.arcAngle);
      drawPressureWaveFrame(true);
      animRafId = null;
      return;
    }

    const valDiff = state.targetValue - state.currentValue;
    const angDiff = state.targetNeedleAngle - state.needleAngle;
    const arcDiff = state.targetArcAngle - state.arcAngle;

    // 半圆弧仪表指针：二阶欠阻尼弹簧（真实机械惯性与克制微回弹）
    state.arcVelocity = (state.arcVelocity + arcDiff * 0.15) * 0.72;
    state.arcAngle += state.arcVelocity;

    const moving =
      Math.abs(valDiff) > 0.06 ||
      Math.abs(angDiff) > 0.06 ||
      Math.abs(arcDiff) > 0.08 ||
      Math.abs(state.arcVelocity) > 0.08;

    if (moving) {
      state.currentValue += valDiff * 0.16;
      state.needleAngle += angDiff * 0.13;
      applyVisualState(state.currentValue, state.needleAngle, state.arcAngle);
      animRafId = window.requestAnimationFrame(stepSmoothTransition);
    } else {
      state.currentValue = state.targetValue;
      state.needleAngle = state.targetNeedleAngle;
      state.arcAngle = state.targetArcAngle;
      state.arcVelocity = 0;
      applyVisualState(state.currentValue, state.needleAngle, state.arcAngle);
      animRafId = null;
    }
  }

  function scheduleSmoothTransition() {
    if (!animRafId) {
      animRafId = window.requestAnimationFrame(stepSmoothTransition);
    }
  }

  // Step 2 实时 1px 墨线气压记录波形（非当前屏自动暂停防耗电）
  let waveRafId = null;
  let waveCtx = null;
  let waveW = 0;
  let waveH = 0;

  function resizeWaveCanvas() {
    const canvas = el.pressureWaveCanvas;
    if (!canvas) return false;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 6) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const nextW = Math.round(rect.width * dpr);
    const nextH = Math.round(rect.height * dpr);
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
    }
    waveW = rect.width;
    waveH = rect.height;
    waveCtx = canvas.getContext('2d');
    waveCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return true;
  }

  function drawPressureWaveFrame(isStatic) {
    if (!resizeWaveCanvas() || !waveCtx) return;
    const profile = WAVE_PROFILES[state.scenario] || WAVE_PROFILES.ddl;
    const norm = state.currentValue / 100;
    const targetCycles = profile.cycles * lerp(1.35, 0.72, norm);
    const targetAmp = profile.amp * lerp(1.18, 0.58, norm);
    const targetHarmonic = profile.harmonic * lerp(1.25, 0.55, norm);
    const targetSpeed = profile.speed * lerp(1.28, 0.72, norm);

    if (isStatic) {
      state.waveCycles = targetCycles;
      state.waveAmp = targetAmp;
      state.waveHarmonic = targetHarmonic;
      state.waveSpeed = targetSpeed;
    } else {
      state.waveCycles += (targetCycles - state.waveCycles) * 0.08;
      state.waveAmp += (targetAmp - state.waveAmp) * 0.08;
      state.waveHarmonic += (targetHarmonic - state.waveHarmonic) * 0.08;
      state.waveSpeed += (targetSpeed - state.waveSpeed) * 0.08;
      state.wavePhase += state.waveSpeed;
    }

    const ctx = waveCtx;
    const midY = waveH / 2;
    const maxAmp = waveH * 0.4;

    ctx.clearRect(0, 0, waveW, waveH);

    // 极淡中轴基准虚线
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([2, 3]);
    ctx.moveTo(0, midY);
    ctx.lineTo(waveW, midY);
    ctx.strokeStyle = 'rgba(36, 32, 27, 0.14)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();

    // 1px 墨线气压波形（左端柔化、右端衔接近实时记录仪针尖）
    const palette = getInterpolatedPalette(state.scenario, state.currentValue);
    const penX = Math.max(12, waveW - 6);
    const stepPx = 2;
    let penY = midY;

    ctx.beginPath();
    for (let x = 0; x <= penX; x += stepPx) {
      const u = x / penX;
      const env = Math.sin(u * Math.PI * 0.82);
      const theta = u * Math.PI * 2 * state.waveCycles + state.wavePhase;
      const yOffset =
        (Math.sin(theta) + state.waveHarmonic * Math.sin(theta * 2.15 - state.wavePhase * 0.6)) *
        (maxAmp * state.waveAmp * (0.28 + 0.72 * env));
      const y = midY + yOffset;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      penY = y;
    }
    ctx.strokeStyle = rgbStr(palette.accent, 0.78);
    ctx.lineWidth = 1;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    // 最右端记录仪朱砂笔尖 + 微弱呼吸光晕
    const pulse = isStatic ? 0.5 : 0.5 + 0.5 * Math.sin(state.wavePhase * 1.9);
    const haloR = 4.2 + pulse * 2.4;
    const haloGrad = ctx.createRadialGradient(penX, penY, 0.6, penX, penY, haloR);
    haloGrad.addColorStop(0, `rgba(193, 73, 59, ${(0.24 + pulse * 0.16).toFixed(3)})`);
    haloGrad.addColorStop(1, 'rgba(193, 73, 59, 0)');
    ctx.beginPath();
    ctx.arc(penX, penY, haloR, 0, Math.PI * 2);
    ctx.fillStyle = haloGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(penX, penY, 2.1, 0, Math.PI * 2);
    ctx.fillStyle = '#C1493B';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(penX, penY, 0.85, 0, Math.PI * 2);
    ctx.fillStyle = '#181817';
    ctx.fill();
  }

  function startWaveLoop() {
    if (prefersReducedMotion) {
      drawPressureWaveFrame(true);
      return;
    }
    if (waveRafId) return;
    const tick = () => {
      if (state.step !== 2) {
        waveRafId = null;
        return;
      }
      drawPressureWaveFrame(false);
      waveRafId = window.requestAnimationFrame(tick);
    };
    waveRafId = window.requestAnimationFrame(tick);
  }

  function stopWaveLoop() {
    if (waveRafId) {
      window.cancelAnimationFrame(waveRafId);
      waveRafId = null;
    }
  }

  // 步骤切换（带方向纸页转场 + Step 2 波形自动启停 + Step 4 出纸显影）
  let printEndTimer = null;
  function resetPostcardTilt() {
    if (!el.postcardFrame) return;
    el.postcardFrame.classList.remove('is-tilting');
    el.postcardFrame.style.setProperty('--tilt-rx', '0deg');
    el.postcardFrame.style.setProperty('--tilt-ry', '0deg');
    el.postcardFrame.style.setProperty('--sheen-x', '0%');
    el.postcardFrame.style.setProperty('--sheen-y', '0%');
    el.postcardFrame.style.setProperty('--sheen-opacity', '0');
  }

  function goToStep(stepNum) {
    const prevStep = state.step;
    const isForward = stepNum >= prevStep;
    state.step = stepNum;

    el.panels.forEach((panel) => {
      const panelStep = Number(panel.dataset.step);
      const isTarget = panelStep === stepNum;
      if (!isTarget) {
        panel.dataset.exit = isForward ? 'left' : 'right';
      } else {
        delete panel.dataset.exit;
      }
      panel.classList.toggle('is-active', isTarget);
      if (isTarget) {
        panel.scrollTop = 0;
      }
    });

    if (stepNum === 2) {
      startWaveLoop();
    } else {
      stopWaveLoop();
    }

    if (printEndTimer) {
      clearTimeout(printEndTimer);
      printEndTimer = null;
    }
    if (stepNum === 4 && el.postcardSlotWrap) {
      resetPostcardTilt();
      el.postcardSlotWrap.classList.remove('is-printing');
      if (!prefersReducedMotion) {
        void el.postcardSlotWrap.offsetWidth;
        el.postcardSlotWrap.classList.add('is-printing');
        // 出纸动画落定后移除 is-printing，释放 .postcard-frame 的 3D 视差微倾变换
        printEndTimer = setTimeout(() => {
          el.postcardSlotWrap.classList.remove('is-printing');
          printEndTimer = null;
        }, 850);
      }
    } else {
      resetPostcardTilt();
    }
  }

  // 短句随机切换（避免连续重复，点击时柔和墨迹淡入切换）
  let quoteFadeTimer = null;
  function pickRandomQuote(animate) {
    let nextIdx = Math.floor(Math.random() * QUOTES.length);
    if (nextIdx === state.quoteIndex) {
      nextIdx = (nextIdx + 1) % QUOTES.length;
    }
    state.quoteIndex = nextIdx;

    if (!animate || prefersReducedMotion) {
      if (quoteFadeTimer) {
        clearTimeout(quoteFadeTimer);
        quoteFadeTimer = null;
      }
      el.messageInput.classList.remove('is-ink-fading');
      el.messageInput.value = QUOTES[nextIdx];
      updateCharCounter();
      return;
    }

    if (quoteFadeTimer) clearTimeout(quoteFadeTimer);
    el.messageInput.classList.add('is-ink-fading');
    quoteFadeTimer = setTimeout(() => {
      el.messageInput.value = QUOTES[nextIdx];
      updateCharCounter();
      el.messageInput.classList.remove('is-ink-fading');
      quoteFadeTimer = null;
    }, 130);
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

    // 3. 上部杂志刊头（内容区统一对齐 marginX = 110，宽 860）
    const marginX = 110;
    const contentW = W - marginX * 2;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = `500 24px ${monoStack}`;
    ctx.fillStyle = inkColor;
    ctx.fillText('SIT · 青年情绪气象台', marginX, 118);

    ctx.textAlign = 'right';
    ctx.font = `400 21px ${monoStack}`;
    ctx.fillStyle = inkMuted;
    ctx.fillText(state.dateInfo.serial, W - marginX, 118);

    // 刊头双线（上细下更细，书刊感）
    ctx.beginPath();
    ctx.moveTo(marginX, 150);
    ctx.lineTo(W - marginX, 150);
    ctx.lineWidth = 2;
    ctx.strokeStyle = inkColor;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(marginX, 157);
    ctx.lineTo(W - marginX, 157);
    ctx.lineWidth = 1;
    ctx.strokeStyle = lineLight;
    ctx.stroke();

    // 4. 顶部核心画芯区：860×860 全宽 1:1 铺满（零左右白边，无叠字，居中叠加动态指针）
    const artX = marginX;
    const artY = 176;
    const artW = contentW;
    const artH = contentW;

    ctx.save();
    ctx.beginPath();
    ctx.rect(artX, artY, artW, artH);
    ctx.clip();

    if (dialAsset.loaded && dialAsset.img.naturalWidth > 0) {
      ctx.drawImage(dialAsset.img, artX, artY, artW, artH);
    } else {
      ctx.fillStyle = '#efe9dc';
      ctx.fillRect(artX, artY, artW, artH);
    }

    // 叠加与当前状态一致的暗墨/青铜气象指针（0°~120°）
    const needleDeg = computeNeedleDeg(state.scenario, val);
    const dialCx = artX + artW / 2;
    const dialCy = artY + artH / 2;
    ctx.save();
    ctx.translate(dialCx, dialCy);
    ctx.rotate((needleDeg * Math.PI) / 180);

    // 指针主杆
    ctx.beginPath();
    ctx.moveTo(0, 92);
    ctx.lineTo(0, -292);
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#241e18';
    ctx.stroke();

    // 青铜箭头针尖
    ctx.beginPath();
    ctx.moveTo(0, -318);
    ctx.lineTo(-10, -274);
    ctx.lineTo(0, -284);
    ctx.lineTo(10, -274);
    ctx.closePath();
    ctx.fillStyle = '#7a5333';
    ctx.fill();

    // 尾部平衡环
    ctx.beginPath();
    ctx.arc(0, 92, 9, 0, Math.PI * 2);
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#241e18';
    ctx.stroke();

    // 中心轴帽
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fillStyle = '#f6f2ea';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#241e18';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#7a5333';
    ctx.fill();
    ctx.restore();

    ctx.restore();

    // 罗盘画芯 1.5px 精致外框（不叠任何文字）
    ctx.strokeStyle = 'rgba(36, 32, 27, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(artX, artY, artW, artH);

    // 5. 气象大标题 + 下方干净场景微标与右侧气象态细线标签
    ctx.textAlign = 'left';
    ctx.font = `600 54px ${serifStack}`;
    ctx.fillStyle = inkColor;
    ctx.fillText(metrics.headline, marginX, 1088);

    // 场景微标移至插图下方副标行，与英文副标/频率自然并排
    ctx.font = `500 20px ${sansStack}`;
    ctx.fillStyle = rgbStr(palette.accent);
    ctx.fillText(`${metrics.scenarioLabel}  ·  ${metrics.enSub}  ·  ${metrics.freq} Hz`, marginX, 1138);

    // 右侧气象态直角框
    const tagW = 160;
    const tagH = 42;
    const tagX = W - marginX - tagW;
    const tagY = 1068;
    ctx.fillStyle = rgbStr(palette.accent, 0.08);
    ctx.fillRect(tagX, tagY, tagW, tagH);
    ctx.strokeStyle = rgbStr(palette.accent);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(tagX, tagY, tagW, tagH);

    ctx.textAlign = 'center';
    ctx.font = `500 21px ${sansStack}`;
    ctx.fillStyle = rgbStr(palette.accent);
    ctx.fillText(metrics.regime, tagX + tagW / 2, tagY + tagH / 2 + 1);

    // 6. 书籍三线表气象指标区
    const tableY = 1176;
    const tableH = 96;
    ctx.beginPath();
    ctx.moveTo(marginX, tableY);
    ctx.lineTo(W - marginX, tableY);
    ctx.lineWidth = 2;
    ctx.strokeStyle = inkColor;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(marginX, tableY + tableH);
    ctx.lineTo(W - marginX, tableY + tableH);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = lineStrong;
    ctx.stroke();

    const cols = [
      { label: '气 压', value: `${metrics.pressure} hPa` },
      { label: '能见度', value: `${metrics.visibility} km` },
      { label: '晴空指数', value: `${metrics.clarity}%` }
    ];
    const colW = contentW / 3;
    cols.forEach((col, idx) => {
      const colCx = marginX + colW * idx + colW / 2;
      if (idx > 0) {
        ctx.beginPath();
        ctx.moveTo(marginX + colW * idx, tableY + 18);
        ctx.lineTo(marginX + colW * idx, tableY + tableH - 18);
        ctx.lineWidth = 1;
        ctx.strokeStyle = lineLight;
        ctx.stroke();
      }
      ctx.textAlign = 'center';
      ctx.font = `400 19px ${sansStack}`;
      ctx.fillStyle = inkMuted;
      ctx.fillText(col.label, colCx, tableY + 30);

      ctx.font = `600 27px ${monoStack}`;
      ctx.fillStyle = inkColor;
      ctx.fillText(col.value, colCx, tableY + 67);
    });

    // 7. 下部衬线寄语引用区（左 4px 强调色竖线 + 3行防溢出）
    ctx.font = `400 34px ${serifStack}`;
    const wrappedLines = wrapCanvasText(ctx, rawMessage, contentW - 36, 3);
    const quoteTopY = 1330;
    const lineH = 52;
    const blockH = Math.max(1, wrappedLines.length) * lineH;

    ctx.fillStyle = rgbStr(palette.accent);
    ctx.fillRect(marginX, quoteTopY - 20, 4, blockH + 6);

    ctx.textAlign = 'left';
    ctx.fillStyle = inkColor;
    wrappedLines.forEach((line, i) => {
      ctx.fillText(line, marginX + 26, quoteTopY + i * lineH);
    });

    // 8. 观测员署名与日期（长昵称防溢出）
    ctx.textAlign = 'right';
    ctx.font = `500 25px ${serifStack}`;
    ctx.fillStyle = inkColor;
    const safeNick = truncateSingleLine(ctx, `—— ${rawNickname}`, 520);
    ctx.fillText(safeNick, W - marginX, 1506);

    ctx.font = `400 19px ${monoStack}`;
    ctx.fillStyle = inkMuted;
    ctx.fillText(state.dateInfo.displayDot, W - marginX, 1542);

    // 9. 底部印刷落款与饱满实色朱砂红印章
    ctx.beginPath();
    ctx.moveTo(marginX, 1574);
    ctx.lineTo(W - marginX, 1574);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = lineStrong;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = `500 27px ${serifStack}`;
    ctx.fillStyle = inkColor;
    ctx.fillText('上海应用技术大学 · 人文学院', marginX, 1628);

    ctx.font = `500 20px ${monoStack}`;
    ctx.fillStyle = rgbStr(palette.accent);
    ctx.fillText('SIT · 青年情绪气象台', marginX, 1670);

    // 右下角饱满实色朱砂红（#C1493B）印泥质感印章「人文气象」
    const stampSize = 104;
    const stampX = W - marginX - stampSize;
    const stampY = 1598;
    const vermilion = '#C1493B';
    const sealInkPaper = '#F6F2EA';
    ctx.save();
    ctx.translate(stampX + stampSize / 2, stampY + stampSize / 2);
    ctx.rotate(-0.04);

    const half = stampSize / 2;
    // 饱满实色朱砂印底
    ctx.fillStyle = vermilion;
    ctx.beginPath();
    ctx.roundRect(-half, -half, stampSize, stampSize, 6);
    ctx.fill();

    // 清晰暖米白内框
    ctx.strokeStyle = sealInkPaper;
    ctx.lineWidth = 2.6;
    ctx.strokeRect(-half + 8, -half + 8, stampSize - 16, stampSize - 16);

    // 竖向中缝细线
    ctx.beginPath();
    ctx.moveTo(0, -half + 12);
    ctx.lineTo(0, half - 12);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(246, 242, 234, 0.62)';
    ctx.stroke();

    // 传统右起竖排 2×2 清晰篆刻字：人文 / 气象
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 31px ${serifStack}`;
    ctx.fillStyle = sealInkPaper;
    ctx.fillText('人', 21, -18);
    ctx.fillText('文', 21, 20);
    ctx.fillText('气', -21, -18);
    ctx.fillText('象', -21, 20);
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

  let saveHintTimer = null;
  function downloadPostcard() {
    if (!state.postcardDataUrl) return;
    const isWeChat = /MicroMessenger/i.test(navigator.userAgent);
    if (isWeChat) {
      showToast('请直接长按上方明信片，选择「保存图片」');
      if (el.postcardFrame) {
        el.postcardFrame.classList.remove('is-save-hint');
        void el.postcardFrame.offsetWidth;
        el.postcardFrame.classList.add('is-save-hint');
        clearTimeout(saveHintTimer);
        saveHintTimer = setTimeout(() => {
          el.postcardFrame.classList.remove('is-save-hint');
        }, 1400);
      }
      return;
    }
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
        state.targetArcAngle = computeArcDeg(state.scenario, state.targetValue);
        applyVisualState(state.currentValue, state.needleAngle, state.arcAngle);
        scheduleSmoothTransition();
      });
    });

    el.weatherSlider.addEventListener('input', (e) => {
      state.targetValue = Number(e.target.value);
      state.targetNeedleAngle = computeNeedleDeg(state.scenario, state.targetValue);
      state.targetArcAngle = computeArcDeg(state.scenario, state.targetValue);
      scheduleSmoothTransition();
    });

    el.messageInput.addEventListener('input', updateCharCounter);
    el.shuffleQuoteBtn.addEventListener('click', () => pickRandomQuote(true));

    el.generatePostcardBtn.addEventListener('click', () => {
      renderPostcard();
      goToStep(4);
    });

    el.downloadBtn.addEventListener('click', downloadPostcard);

    // Step 4 实体纸卡 3D 微倾 + 特种纸扫光（触摸全 passive，不拦截微信长按保存）
    if (el.postcardFrame && !prefersReducedMotion) {
      const applyPostcardTilt = (clientX, clientY, maxTiltX, maxTiltY) => {
        if (state.step !== 4) return;
        if (el.postcardSlotWrap && el.postcardSlotWrap.classList.contains('is-printing')) return;
        const rect = el.postcardFrame.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return;
        const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));
        el.postcardFrame.classList.add('is-tilting');
        el.postcardFrame.style.setProperty('--tilt-rx', `${(-ny * maxTiltX).toFixed(2)}deg`);
        el.postcardFrame.style.setProperty('--tilt-ry', `${(nx * maxTiltY).toFixed(2)}deg`);
        el.postcardFrame.style.setProperty('--sheen-x', `${(nx * 24).toFixed(1)}%`);
        el.postcardFrame.style.setProperty('--sheen-y', `${(ny * 16).toFixed(1)}%`);
        el.postcardFrame.style.setProperty('--sheen-opacity', '1');
      };

      el.postcardFrame.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        applyPostcardTilt(e.clientX, e.clientY, 4.8, 5.2);
      });

      el.postcardFrame.addEventListener('pointerleave', resetPostcardTilt);
      el.postcardFrame.addEventListener('pointercancel', resetPostcardTilt);

      const handleTouchTilt = (e) => {
        if (e.touches.length !== 1) return;
        applyPostcardTilt(e.touches[0].clientX, e.touches[0].clientY, 6, 6);
      };
      el.postcardFrame.addEventListener('touchstart', handleTouchTilt, { passive: true });
      el.postcardFrame.addEventListener('touchmove', handleTouchTilt, { passive: true });
      el.postcardFrame.addEventListener('touchend', resetPostcardTilt, { passive: true });
      el.postcardFrame.addEventListener('touchcancel', resetPostcardTilt, { passive: true });
    }

    el.restartBtn.addEventListener('click', () => {
      state.scenario = 'ddl';
      state.targetValue = 55;
      state.currentValue = 55;
      state.needleAngle = computeNeedleDeg('ddl', 55);
      state.targetNeedleAngle = state.needleAngle;
      state.arcAngle = computeArcDeg('ddl', 55);
      state.targetArcAngle = state.arcAngle;
      state.arcVelocity = 0;
      el.weatherSlider.value = '55';
      el.scenarioBtns.forEach((b) => {
        const active = b.dataset.scenario === 'ddl';
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-checked', String(active));
      });
      el.nicknameInput.value = '';
      pickRandomQuote(false);
      applyVisualState(55, state.needleAngle, state.arcAngle);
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
    state.arcAngle = computeArcDeg(state.scenario, state.currentValue);
    state.targetArcAngle = state.arcAngle;
    pickRandomQuote(false);
    applyVisualState(state.currentValue, state.needleAngle, state.arcAngle);
    bindEvents();
  }

  init();
})();
