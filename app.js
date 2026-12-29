/* 青年情绪气象台 · 双层遮罩与 GSAP 编排引擎
 * 核心机制复用自 finesse-ui/examples/studio-quiet-luxury.html：
 * 1) Dual-layer radial CSS mask + requestAnimationFrame lerp 缓动
 * 2) GSAP Timeline 出版物节奏开场演出
 * 并扩展为手机/桌面双端可亲手操控的“雾雨 → 暖晴”全景联动转场
 */
(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const editorialFrame = document.getElementById('editorialFrame');
  const cottonSheet    = document.getElementById('cottonSheet');
  const stage          = document.getElementById('stage');
  const stageWash      = document.getElementById('stagePaperWash');
  const editorialScrim = document.getElementById('editorialScrim');
  const overlay        = document.getElementById('editorialOverlay');
  const layerMist      = document.getElementById('layerMist');
  const layerMid       = document.getElementById('layerMid');
  const layerClear     = document.getElementById('layerClear');
  const sunbeam        = document.getElementById('paperSunbeam');
  const cursorDot      = document.getElementById('cursorDot');
  const cursorRing     = document.getElementById('cursorRing');
  const stageHint      = document.getElementById('stageHint');

  const weatherLabel  = document.getElementById('weatherLabel');
  const poemLine      = document.getElementById('poemLine');
  const valPressure   = document.getElementById('valPressure');
  const valHumidity   = document.getElementById('valHumidity');
  const valVisibility = document.getElementById('valVisibility');
  const valProgress   = document.getElementById('valProgress');

  const dialTrack = document.getElementById('dialTrack');
  const dialFill  = document.getElementById('dialFill');
  const dialThumb = document.getElementById('dialThumb');
  const btnMist   = document.getElementById('btnMist');
  const btnClear  = document.getElementById('btnClear');

  const sceneTabs     = Array.from(document.querySelectorAll('.scene-tab'));
  const btnOpenNote   = document.getElementById('btnOpenNote');

  /* 第二幕：裸棉纸信笺元素 */
  const letterLayer         = document.getElementById('letterLayer');
  const letterTopBar        = document.getElementById('letterTopBar');
  const letterArtWindow     = document.getElementById('letterArtWindow');
  const letterPaperBody     = document.getElementById('letterPaperBody');
  const letterWeatherTitle  = document.getElementById('letterWeatherTitle');
  const letterValPressure   = document.getElementById('letterValPressure');
  const letterValHumidity   = document.getElementById('letterValHumidity');
  const letterValVisibility = document.getElementById('letterValVisibility');
  const letterDateText      = document.getElementById('letterDateText');
  const letterProseTools    = document.getElementById('letterProseTools');
  const letterStampBar      = document.getElementById('letterStampBar');
  const btnCloseNote        = document.getElementById('btnCloseNote');
  const noteSceneTag        = document.getElementById('noteSceneTag');
  const noteClarityTag      = document.getElementById('noteClarityTag');
  const noteInput           = document.getElementById('noteInput');
  const noteCount           = document.getElementById('noteCount');
  const btnShuffleNote      = document.getElementById('btnShuffleNote');
  const authorInput         = document.getElementById('authorInput');
  const btnStamp            = document.getElementById('btnStampPostcard');

  /* 第三幕：落章与暖调展桌元素 */
  const cinnabarStamp      = document.getElementById('cinnabarStamp');
  const postcardPrintLayer = document.getElementById('postcardPrintLayer');
  const postcardBaseImg    = document.getElementById('postcardBaseImg');
  const postcardImg        = document.getElementById('postcardImg');
  const postcardSheen      = document.getElementById('postcardSheen');
  const deskArchiveTop     = document.getElementById('deskArchiveTop');
  const deskArchiveBottom  = document.getElementById('deskArchiveBottom');
  const btnReobserve       = document.getElementById('btnReobserve');
  const btnDownload        = document.getElementById('btnDownloadPostcard');

  /* ── 4 个校园生活场景配置（克制真实的去 AI 味校园实况语料） ── */
  const SCENES = {
    sprint: {
      id: 'sprint',
      label: '赶工冲刺',
      clarity: 0.22,
      poem: 'ddl 逼近前气压总偏低，先把眼前这一页写完再抬头。',
      notes: [
        '离提交还剩三小时，打印店排队时反而彻底静了下来。',
        '改完第七版汇报页，走廊尽头的天色刚好亮了一格。',
        '咖啡已经见底，但这一段论据终于自己接上了。',
        '桌角便利贴撕掉一半，雨声听起来也没那么吵了。'
      ]
    },
    study: {
      id: 'study',
      label: '深夜自习',
      clarity: 0.44,
      poem: '台灯照亮的那一方书桌，是晚风替你留住的安静角落。',
      notes: [
        '图书馆闭馆铃响起前，把最后一章批注补齐了。',
        '十一点的自习室只剩翻页声，心里难得没有杂音。',
        '从教学楼出来撞见一点晚风，脑子里的雾散了大半。',
        '今天没刷完所有题，但弄懂了卡了三天的那一步。'
      ]
    },
    flow: {
      id: 'flow',
      label: '状态在线',
      clarity: 0.78,
      poem: '气压稳稳回升，今天手头的每一件小事都落在了节拍上。',
      notes: [
        '早八没迟到，顺手把拖了一周的课程笔记整理完了。',
        '小组讨论一拍即合，连回寝室的步子都轻快了不少。',
        '午后窗边光线正好，写字时觉得一切都在掌控里。',
        '按清单划掉四件待办，今天值得给自己留一杯热茶。'
      ]
    },
    walk: {
      id: 'walk',
      label: '出门透气',
      clarity: 0.94,
      poem: '合上屏幕走去操场吹会儿风，云层会自己让出晴空。',
      notes: [
        '沿着操场慢走三圈，把积了一周的闷气交给了晚风。',
        '食堂门口的桂花树影很长，突然不急着赶回宿舍了。',
        '抬头看了一眼云，发现今天根本不需要给自己打满分。',
        '和朋友并肩走了半条林荫道，很多事说着说着就轻了。'
      ]
    }
  };

  /* ── 状态机（连续晴度 0 = 雾雨，1 = 暖晴） ── */
  const state = {
    clarity: 0,         // 当前插值晴度
    targetClarity: 0,   // 目标晴度
    cx: 0,              // 遮罩圆心 X（相对 stage）
    cy: 0,              // 遮罩圆心 Y（相对 stage）
    tx: 0,              // 目标圆心 X
    ty: 0,              // 目标圆心 Y
    mx: -400,           // 视口光标 X
    my: -400,           // 视口光标 Y
    tmx: -400,
    tmy: -400,
    peekRadius: 0,      // 局部探照半径（鼠标/指尖轻拭）
    targetPeek: 0,
    isPointerInside: false,
    isDraggingDial: false,
    hasInteracted: false,
    lastPoemBand: -1,
    lastBadgeBand: -1,
    stageW: 414,
    stageH: 844,
    maxDiag: 960,
    activeScene: 'sprint',
    noteIndexByScene: { sprint: 0, study: 0, flow: 0, walk: 0 },
    userEditedNote: false,
    activeOverlay: 'none', // 'none' | 'note' | 'postcard'
    isTransitioning: false,
    entranceScale: 1,
    savedScrollY: 0,
    lastPostcardUrl: ''
  };

  /* ── 预加载三帧同源水彩画芯（用于离屏 Canvas 1080×1800 合成） ── */
  const artFrames = { mist: null, mid: null, clear: null };
  function preloadArtFrame(key, src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => { artFrames[key] = img; resolve(img); };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
  const artFramesReady = Promise.all([
    preloadArtFrame('mist', './assets/frame_01.webp'),
    preloadArtFrame('mid', './assets/frame_14.webp'),
    preloadArtFrame('clear', './assets/frame_28.webp')
  ]);

  const POEMS = [
    '把潮湿的心事交给棉纸，雨声会替你慢慢晾干。',
    '云层松动了一道缝隙，纸面开始渗出温热的底色。',
    '晴朗不是遗忘阴雨，而是终于看清了风来的方向。'
  ];

  const BADGES = [
    '低气压 · 细雨微凉',
    '云隙透光 · 雾散风轻',
    '高气压 · 清透暖晴'
  ];

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function measureStage() {
    const rect = editorialFrame.getBoundingClientRect();
    state.stageW = rect.width || 414;
    state.stageH = rect.height || 844;
    state.maxDiag = Math.hypot(state.stageW, state.stageH) * 1.18;
    if (!state.hasInteracted) {
      state.cx = state.tx = state.stageW * 0.56;
      state.cy = state.ty = state.stageH * 0.44;
    }
    if (!state.isTransitioning && state.activeOverlay === 'postcard') {
      applyPostcardSettledLayout();
    }
  }

  function dismissHint() {
    if (!state.hasInteracted) {
      state.hasInteracted = true;
      stageHint.classList.add('is-hidden');
    }
  }

  function setTargetClarity(next, immediate) {
    const v = clamp(next, 0, 1);
    state.targetClarity = v;
    if (immediate || reducedMotion) {
      state.clarity = v;
      renderVisuals();
    }
    syncControlsUI(v);
  }

  function syncControlsUI(v) {
    const pct = Math.round(v * 100);
    dialFill.style.width = pct + '%';
    dialThumb.style.left = pct + '%';
    dialTrack.setAttribute('aria-valuenow', String(pct));
    dialTrack.setAttribute('aria-valuetext', (pct < 35 ? '雾雨 ' : pct > 65 ? '暖晴 ' : '转晴中 ') + pct + '%');

    const isMist = v < 0.5;
    btnMist.classList.toggle('is-active', isMist);
    btnMist.setAttribute('aria-pressed', String(isMist));
    btnClear.classList.toggle('is-active', !isMist);
    btnClear.setAttribute('aria-pressed', String(!isMist));
  }

  function setPoemText(text) {
    if (poemLine.textContent === text) return;
    if (window.gsap && !reducedMotion) {
      gsap.killTweensOf(poemLine);
      gsap.to(poemLine, {
        opacity: 0,
        duration: 0.16,
        onComplete: () => {
          poemLine.textContent = text;
          gsap.to(poemLine, { opacity: 1, duration: 0.3, ease: 'power2.out' });
        }
      });
    } else {
      poemLine.textContent = text;
    }
  }

  function updateEditorialCopy(c) {
    // 精密气象读数实时插值
    const pressure = lerp(1004.2, 1018.6, c);
    const humidity = Math.round(lerp(88, 52, c));
    const visibility = lerp(1.4, 12.0, c);
    const pct = Math.round(c * 100);

    valPressure.textContent = pressure.toFixed(1);
    valHumidity.textContent = humidity + '%';
    valVisibility.textContent = visibility.toFixed(1) + ' km';
    valProgress.textContent = '晴度 ' + String(pct).padStart(2, '0') + '%';

    // 第二幕裸棉纸信笺同步更新
    letterValPressure.textContent = pressure.toFixed(1);
    letterValHumidity.textContent = humidity + '%';
    letterValVisibility.textContent = visibility.toFixed(1) + ' km';
    noteClarityTag.textContent = '晴度 ' + String(pct).padStart(2, '0') + '%';

    const band = c < 0.34 ? 0 : (c < 0.68 ? 1 : 2);
    if (band !== state.lastBadgeBand) {
      state.lastBadgeBand = band;
      weatherLabel.textContent = BADGES[band];
      letterWeatherTitle.textContent = BADGES[band];
    }
    if (band !== state.lastPoemBand && state.lastPoemBand !== -2) {
      state.lastPoemBand = band;
      setPoemText(POEMS[band]);
    }

    // 主题状态与强调色平滑联动
    document.body.dataset.state = c > 0.52 ? 'clear' : 'mist';
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--clarity', c.toFixed(3));
    const accentR = Math.round(lerp(169, 240, c));
    const accentG = Math.round(lerp(194, 200, c));
    const accentB = Math.round(lerp(214, 140, c));
    rootStyle.setProperty('--accent', `rgb(${accentR}, ${accentG}, ${accentB})`);
  }

  function renderVisuals() {
    const c = state.clarity;

    // 1. 双层径向软羽化遮罩（全景晴度半径 + 局部探照半径融合）
    const macroRadius = c > 0.002 ? Math.pow(c, 1.08) * state.maxDiag : 0;
    const effectiveRadius = Math.max(macroRadius, state.peekRadius);

    // 当完全放晴时把软边平滑推满，避免角落残留雾边
    const innerStop = lerp(40, 86, clamp(c * 1.15, 0, 1));
    const midStop = lerp(66, 96, clamp(c * 1.15, 0, 1));
    const maskStr = `radial-gradient(circle ${effectiveRadius.toFixed(1)}px at ${state.cx.toFixed(1)}px ${state.cy.toFixed(1)}px, #000 ${innerStop.toFixed(1)}%, rgba(0,0,0,0.56) ${midStop.toFixed(1)}%, transparent 100%)`;
    layerClear.style.maskImage = maskStr;
    layerClear.style.webkitMaskImage = maskStr;

    // 2. 水彩过渡层（frame_14）在过渡中段柔化笔触衔接
    const midOpacity = Math.sin(clamp(c, 0, 1) * Math.PI) * 0.62;
    layerMid.style.opacity = midOpacity.toFixed(3);

    // 3. 微妙视差（跟随晴度与探照圆心偏移，形成博物馆画框纵深感）
    const normX = (state.cx / state.stageW - 0.5) * 2; // -1..1
    const normY = (state.cy / state.stageH - 0.5) * 2;
    const px = normX * -7;
    const py = normY * -7;

    layerMist.style.transform = `translate3d(${(px * 0.55).toFixed(2)}px, ${(py * 0.55).toFixed(2)}px, 0) scale(${((1.02 + c * 0.025) * state.entranceScale).toFixed(4)})`;
    layerMid.style.transform = `translate3d(${(px * 0.8).toFixed(2)}px, ${(py * 0.8).toFixed(2)}px, 0) scale(${(1.035 - c * 0.01).toFixed(4)})`;
    layerClear.style.transform = `translate3d(${(px * 1.05).toFixed(2)}px, ${(py * 1.05).toFixed(2)}px, 0) scale(${(1.045 - c * 0.03).toFixed(4)})`;

    // 4. 棉纸暖阳斜照漏影
    sunbeam.style.opacity = (clamp((c - 0.18) / 0.82, 0, 1) * 0.92).toFixed(3);
    sunbeam.style.transform = `translate3d(${lerp(-4, 2, c).toFixed(2)}%, ${lerp(-2, 1, c).toFixed(2)}%, 0)`;

    // 5. 光标随动更新
    cursorDot.style.left = state.mx.toFixed(1) + 'px';
    cursorDot.style.top = state.my.toFixed(1) + 'px';
    cursorRing.style.left = state.mx.toFixed(1) + 'px';
    cursorRing.style.top = state.my.toFixed(1) + 'px';

    updateEditorialCopy(c);
  }

  /* ── 主动画循环（源自 studio-quiet-luxury.html 的 lerp tick） ── */
  function tick() {
    const smooth = reducedMotion ? 1 : 0.095;
    state.clarity = lerp(state.clarity, state.targetClarity, smooth);
    state.cx = lerp(state.cx, state.tx, reducedMotion ? 1 : 0.11);
    state.cy = lerp(state.cy, state.ty, reducedMotion ? 1 : 0.11);
    state.mx = lerp(state.mx, state.tmx, 0.16);
    state.my = lerp(state.my, state.tmy, 0.16);
    state.peekRadius = lerp(state.peekRadius, state.targetPeek, reducedMotion ? 1 : 0.09);

    renderVisuals();
    requestAnimationFrame(tick);
  }

  /* ── 画幅交互：桌面鼠标探照 + 移动端指尖轻拭 + 双击全景切换 ── */
  stage.addEventListener('pointermove', (e) => {
    if (state.activeOverlay !== 'none') return;
    const rect = stage.getBoundingClientRect();
    state.tx = e.clientX - rect.left;
    state.ty = e.clientY - rect.top;
    state.tmx = e.clientX;
    state.tmy = e.clientY;

    if (e.pointerType === 'mouse') {
      state.isPointerInside = true;
      state.targetPeek = Math.min(state.stageW * 0.42, 178);
      cursorDot.style.opacity = '1';
      cursorRing.style.opacity = state.targetClarity > 0.82 ? '0.25' : '0.9';
    } else if (e.buttons > 0 || e.pressure > 0) {
      // 触摸滑动：探照光晕跟随指尖，同时允许水平轻扫微调晴度
      dismissHint();
      state.targetPeek = Math.min(state.stageW * 0.46, 188);
    }
  });

  stage.addEventListener('pointerdown', (e) => {
    if (state.activeOverlay !== 'none') return;
    dismissHint();
    const rect = stage.getBoundingClientRect();
    state.tx = e.clientX - rect.left;
    state.ty = e.clientY - rect.top;
    if (e.pointerType !== 'mouse') {
      state.targetPeek = Math.min(state.stageW * 0.46, 188);
    }
  });

  stage.addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'mouse') {
      state.targetPeek = 0;
    }
  });

  stage.addEventListener('pointercancel', () => {
    state.targetPeek = 0;
  });

  stage.addEventListener('pointerleave', () => {
    state.isPointerInside = false;
    state.targetPeek = 0;
    cursorDot.style.opacity = '0';
    cursorRing.style.opacity = '0';
  });

  // 双击画幅：以点击处为圆心一键展开暖晴或回归雾雨
  stage.addEventListener('dblclick', (e) => {
    if (state.activeOverlay !== 'none') return;
    dismissHint();
    state.lastPoemBand = -1;
    const rect = stage.getBoundingClientRect();
    state.tx = e.clientX - rect.left;
    state.ty = e.clientY - rect.top;
    setTargetClarity(state.targetClarity < 0.5 ? 1 : 0);
  });

  /* ── 4 场景联动切换 ── */
  function syncNoteCounter() {
    noteCount.textContent = String(noteInput.value.length);
  }

  function applyScene(sceneId, shouldMoveClarity) {
    const scene = SCENES[sceneId];
    if (!scene) return;
    state.activeScene = sceneId;

    sceneTabs.forEach((btn) => {
      const active = btn.dataset.scene === sceneId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    noteSceneTag.textContent = scene.label;
    if (!state.userEditedNote) {
      const idx = state.noteIndexByScene[sceneId] || 0;
      noteInput.value = scene.notes[idx];
      syncNoteCounter();
    }

    if (shouldMoveClarity) {
      dismissHint();
      state.lastPoemBand = -2; // 优先保留所选场景诗句，直到用户主动拨动游标
      setPoemText(scene.poem);
      state.tx = lerp(state.stageW * 0.5, state.stageW * 0.62, scene.clarity);
      state.ty = lerp(state.stageH * 0.44, state.stageH * 0.34, scene.clarity);
      setTargetClarity(scene.clarity);
    }
  }

  sceneTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyScene(btn.dataset.scene, true);
    });
  });

  /* ── 底部精密游标滑轨交互（Pointer Capture + 键盘可访问） ── */
  function updateDialFromClientX(clientX) {
    state.lastPoemBand = -1;
    const rect = dialTrack.getBoundingClientRect();
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    // 将遮罩展开圆心优雅锚定在画幅黄金视点偏上，使暖晴自天光处晕染而下
    state.tx = lerp(state.stageW * 0.52, state.stageW * 0.62, ratio);
    state.ty = lerp(state.stageH * 0.42, state.stageH * 0.34, ratio);
    setTargetClarity(ratio);
  }

  dialTrack.addEventListener('pointerdown', (e) => {
    dismissHint();
    state.isDraggingDial = true;
    dialTrack.classList.add('is-dragging');
    dialTrack.setPointerCapture(e.pointerId);
    updateDialFromClientX(e.clientX);
  });

  dialTrack.addEventListener('pointermove', (e) => {
    if (!state.isDraggingDial) return;
    updateDialFromClientX(e.clientX);
  });

  function endDialDrag(e) {
    if (!state.isDraggingDial) return;
    state.isDraggingDial = false;
    dialTrack.classList.remove('is-dragging');
    try {
      dialTrack.releasePointerCapture(e.pointerId);
    } catch (_) {
      // ignore if already released
    }
  }

  dialTrack.addEventListener('pointerup', endDialDrag);
  dialTrack.addEventListener('pointercancel', endDialDrag);

  dialTrack.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      dismissHint();
      state.lastPoemBand = -1;
      setTargetClarity(state.targetClarity + 0.1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      dismissHint();
      state.lastPoemBand = -1;
      setTargetClarity(state.targetClarity - 0.1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      dismissHint();
      state.lastPoemBand = -1;
      setTargetClarity(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      dismissHint();
      state.lastPoemBand = -1;
      setTargetClarity(1);
    }
  });

  btnMist.addEventListener('click', () => {
    dismissHint();
    state.lastPoemBand = -1;
    state.tx = state.stageW * 0.5;
    state.ty = state.stageH * 0.44;
    setTargetClarity(0);
  });

  btnClear.addEventListener('click', () => {
    dismissHint();
    state.lastPoemBand = -1;
    state.tx = state.stageW * 0.62;
    state.ty = state.stageH * 0.34;
    setTargetClarity(1);
  });

  function formatTodayDate() {
    const now = new Date();
    return [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0')
    ].join('.');
  }

  /* ── 移动端滚动锁 + visualViewport 软键盘防遮挡与回正（finesse-term） ── */
  function lockBodyScroll() {
    state.savedScrollY = window.scrollY || 0;
    document.body.classList.add('is-sheet-open');
    cursorDot.style.opacity = '0';
    cursorRing.style.opacity = '0';
    state.targetPeek = 0;
  }

  function unlockBodyScroll() {
    document.body.classList.remove('is-sheet-open');
    editorialFrame.classList.remove('is-kb-open');
    document.documentElement.style.setProperty('--kb-offset', '0px');
    document.documentElement.style.setProperty('--vv-height', '100dvh');
    window.scrollTo(0, state.savedScrollY);
  }

  function syncVisualViewport() {
    const vv = window.visualViewport;
    if (!vv) return;
    const kbHeight = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    const isKeyboardOpen = kbHeight > 80;
    document.documentElement.style.setProperty('--kb-offset', isKeyboardOpen ? Math.round(kbHeight) + 'px' : '0px');
    document.documentElement.style.setProperty('--vv-height', Math.round(vv.height) + 'px');
    editorialFrame.classList.toggle('is-kb-open', isKeyboardOpen && state.activeOverlay === 'note');

    if (state.activeOverlay === 'note') {
      if (isKeyboardOpen) {
        const focused = document.activeElement;
        if (focused === noteInput || focused === authorInput) {
          requestAnimationFrame(() => {
            focused.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          });
        }
      } else {
        window.scrollTo(0, 0);
      }
    }
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncVisualViewport);
    window.visualViewport.addEventListener('scroll', syncVisualViewport);
  }

  [noteInput, authorInput].forEach((el) => {
    el.addEventListener('focus', () => {
      setTimeout(syncVisualViewport, 120);
    });
    el.addEventListener('blur', () => {
      setTimeout(() => {
        if (document.activeElement !== noteInput && document.activeElement !== authorInput) {
          editorialFrame.classList.remove('is-kb-open');
          document.documentElement.style.setProperty('--kb-offset', '0px');
          document.documentElement.style.setProperty('--vv-height', '100dvh');
          window.scrollTo(0, 0);
        }
      }, 120);
    });
  });

  /* ── 计算第三幕成品明信片在暖调展桌上的 3:5 落定坐标（缩放约 78%，自动适配安全区） ── */
  function getPostcardSettledRect() {
    const fw = editorialFrame.clientWidth || 390;
    const fh = editorialFrame.clientHeight || 844;
    const baseTop = fh <= 700 ? 44 : 58;
    const baseBottom = fh <= 700 ? 100 : 118;
    const topPad = Math.max(baseTop, (deskArchiveTop.offsetHeight || 0) + 10);
    const bottomPad = Math.max(baseBottom, (deskArchiveBottom.offsetHeight || 0) + 12);
    const availH = Math.max(260, fh - topPad - bottomPad);
    const maxW = fw * 0.78;
    let w = Math.min(maxW, availH * 0.6);
    let h = w / 0.6;
    if (h > availH) {
      h = availH;
      w = h * 0.6;
    }
    const left = (fw - w) * 0.5;
    const top = topPad + (availH - h) * 0.5;
    return { left, top, width: w, height: h };
  }

  function applyPostcardSettledLayout() {
    const rect = getPostcardSettledRect();
    postcardPrintLayer.style.left = rect.left + 'px';
    postcardPrintLayer.style.top = rect.top + 'px';
    postcardPrintLayer.style.width = rect.width + 'px';
    postcardPrintLayer.style.height = rect.height + 'px';
  }

  function decodeImageElement(imgEl, src) {
    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      const timer = setTimeout(done, 1500);
      const finish = () => {
        clearTimeout(timer);
        done();
      };
      imgEl.onload = () => {
        if (typeof imgEl.decode === 'function') {
          imgEl.decode().then(finish, finish);
        } else {
          finish();
        }
      };
      imgEl.onerror = finish;
      imgEl.src = src;
      if (imgEl.complete && imgEl.naturalWidth > 0) {
        if (typeof imgEl.decode === 'function') {
          imgEl.decode().then(finish, finish);
        } else {
          finish();
        }
      }
    });
  }

  /* ── 三幕统一空间编排：第一幕全屏水彩 → 第二幕全屏洗淡直写 → 第三幕先出图再缩放落桌 ── */
  function enterLetterAct() {
    if (state.isTransitioning || state.activeOverlay !== 'none') return;
    dismissHint();

    const scene = SCENES[state.activeScene];
    noteSceneTag.textContent = scene.label;
    noteClarityTag.textContent = '晴度 ' + String(Math.round(state.clarity * 100)).padStart(2, '0') + '%';
    letterDateText.textContent = formatTodayDate() + ' · ISSUE 018';
    if (!noteInput.value.trim()) {
      const idx = state.noteIndexByScene[state.activeScene] || 0;
      noteInput.value = scene.notes[idx];
      syncNoteCounter();
    }

    state.isTransitioning = true;
    state.activeOverlay = 'note';
    editorialFrame.dataset.act = '2';
    lockBodyScroll();

    letterLayer.classList.add('is-active');
    letterLayer.setAttribute('aria-hidden', 'false');
    overlay.style.pointerEvents = 'none';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.inert = true;

    if (window.gsap && !reducedMotion) {
      gsap.killTweensOf([overlay, editorialScrim, stageWash, letterLayer, letterTopBar, letterPaperBody, letterProseTools, letterStampBar]);
      gsap.set([letterTopBar, letterProseTools, letterStampBar], { opacity: 1, clearProps: 'transform' });

      const tl = gsap.timeline({
        onComplete: () => {
          state.isTransitioning = false;
        }
      });

      tl.to(overlay, { opacity: 0, duration: 0.28, ease: 'power2.out' }, 0)
        .to(editorialScrim, { opacity: 0, duration: 0.42, ease: 'power2.out' }, 0.02)
        .to(stageWash, { opacity: 1, duration: 0.52, ease: 'power2.out' }, 0.04)
        .fromTo(letterLayer, { opacity: 0 }, { opacity: 1, duration: 0.34, ease: 'power2.out' }, 0.1)
        .fromTo(letterPaperBody, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.48, ease: 'power3.out', clearProps: 'transform' }, 0.14)
        .fromTo(letterTopBar, { y: -8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.34, ease: 'power2.out', clearProps: 'transform' }, 0.18);
    } else {
      overlay.style.opacity = '0';
      editorialScrim.style.opacity = '0';
      stageWash.style.opacity = '1';
      letterLayer.style.opacity = '1';
      letterPaperBody.style.opacity = '1';
      letterTopBar.style.opacity = '1';
      state.isTransitioning = false;
    }
  }

  function exitLetterToObserve() {
    if (state.activeOverlay !== 'note' || state.isTransitioning) return;
    state.isTransitioning = true;
    noteInput.blur();
    authorInput.blur();
    editorialFrame.classList.remove('is-kb-open');

    const finish = () => {
      letterLayer.classList.remove('is-active');
      letterLayer.setAttribute('aria-hidden', 'true');
      editorialFrame.dataset.act = '1';
      state.activeOverlay = 'none';
      state.isTransitioning = false;
      overlay.style.pointerEvents = '';
      overlay.removeAttribute('aria-hidden');
      overlay.inert = false;
      unlockBodyScroll();
    };

    if (window.gsap && !reducedMotion) {
      gsap.killTweensOf([overlay, editorialScrim, stageWash, letterLayer, letterPaperBody, letterTopBar]);
      const tl = gsap.timeline({ onComplete: finish });
      tl.to([letterPaperBody, letterTopBar], { opacity: 0, y: 12, duration: 0.24, ease: 'power2.in' }, 0)
        .to(letterLayer, { opacity: 0, duration: 0.24, ease: 'power2.in' }, 0.04)
        .to(stageWash, { opacity: 0, duration: 0.38, ease: 'power2.out' }, 0.06)
        .to(editorialScrim, { opacity: 1, duration: 0.38, ease: 'power2.out', clearProps: 'opacity' }, 0.08)
        .to(overlay, { opacity: 1, duration: 0.34, ease: 'power2.out', clearProps: 'opacity' }, 0.18);
    } else {
      letterLayer.style.opacity = '0';
      stageWash.style.opacity = '0';
      editorialScrim.style.opacity = '1';
      overlay.style.opacity = '1';
      finish();
    }
  }

  function stampToGalleryAct(baseUrl, stampedUrl) {
    state.lastPostcardUrl = stampedUrl;
    state.activeOverlay = 'postcard';
    state.isTransitioning = true;
    noteInput.blur();
    authorInput.blur();
    editorialFrame.classList.remove('is-kb-open');
    editorialFrame.dataset.act = '3';

    const fw = editorialFrame.clientWidth || 390;
    const fh = editorialFrame.clientHeight || 844;
    const target = getPostcardSettledRect();

    // 动态计算 cover 满幅起始 scale 与居中位移，确保 Frame 0 100% 铺满视口、四周零露边
    const startX = (fw * 0.5) - (target.left + target.width * 0.5);
    const startY = (fh * 0.5) - (target.top + target.height * 0.5);
    const startScale = Math.max(fw / target.width, fh / target.height) * 1.005;

    postcardPrintLayer.classList.add('is-active');
    postcardPrintLayer.classList.remove('is-settled');
    postcardPrintLayer.setAttribute('aria-hidden', 'false');
    postcardImg.classList.remove('is-revealed');
    postcardBaseImg.style.opacity = '1';
    deskArchiveTop.setAttribute('aria-hidden', 'false');
    deskArchiveBottom.classList.add('is-active');
    deskArchiveBottom.setAttribute('aria-hidden', 'false');

    if (window.gsap && !reducedMotion) {
      gsap.killTweensOf([
        cottonSheet, letterLayer, postcardPrintLayer, cinnabarStamp,
        postcardSheen, deskArchiveTop, deskArchiveBottom
      ]);

      // 容器直接锚定 3:5 落定盒尺寸，以 transform (x, y, scale) 驱动 GPU 满幅收束
      gsap.set(postcardPrintLayer, {
        left: target.left,
        top: target.top,
        width: target.width,
        height: target.height,
        x: startX,
        y: startY,
        scale: startScale,
        borderRadius: 0,
        opacity: 0,
        boxShadow: '0 0 0 0 rgba(48, 42, 34, 0)'
      });
      gsap.set(cinnabarStamp, { opacity: 0, visibility: 'hidden', scale: 1.48, rotation: -4 });
      gsap.set([deskArchiveTop, deskArchiveBottom], { visibility: 'visible', opacity: 0 });

      const tl = gsap.timeline({
        onComplete: () => {
          postcardPrintLayer.classList.add('is-settled');
          applyPostcardSettledLayout();
          state.isTransitioning = false;
        }
      });

      // 1) 无章底图以 cover 满幅态快速淡入接管整个视口（四周严禁提前露出展桌底色）
      tl.to(postcardPrintLayer, {
        opacity: 1,
        duration: 0.11,
        ease: 'power1.out'
      }, 0)
      .add(() => {
        cottonSheet.style.visibility = 'hidden';
        cottonSheet.style.opacity = '0';
        letterLayer.classList.remove('is-active');
        letterLayer.setAttribute('aria-hidden', 'true');
      }, 0.11)
      // 2) 由 GSAP 从 cover 满幅态平滑阻尼收束至展桌最终陈列态（scale: 1）
      .to(postcardPrintLayer, {
        x: 0,
        y: 0,
        scale: 1,
        borderRadius: 3,
        boxShadow:
          '0 22px 44px -10px rgba(48, 42, 34, 0.24), 0 6px 14px -3px rgba(48, 42, 34, 0.14), 0 0 0 0.5px rgba(48, 42, 34, 0.12)',
        duration: 0.74,
        ease: 'power3.out'
      }, 0.12)
      // 3) 纸页完全落定展桌后（0.86s），于印章坐标触发独立朱砂落章压印微动效（无 3D 陀螺仪）
      .set(cinnabarStamp, { visibility: 'visible' }, 0.88)
      .to(cinnabarStamp, {
        opacity: 1,
        scale: 1,
        rotation: 0,
        duration: 0.26,
        ease: 'power3.out'
      }, 0.88)
      .to(postcardPrintLayer, {
        y: 1.2,
        duration: 0.06,
        ease: 'power2.out'
      }, 1.12)
      .to(postcardPrintLayer, {
        y: 0,
        duration: 0.16,
        ease: 'power2.out'
      }, 1.18)
      // 4) 落章定格瞬间零跳帧切换为像素 100% 对齐的带章终版 <img>，随后隐去临时印章与无章底图
      .add(() => {
        postcardImg.classList.add('is-revealed');
        postcardBaseImg.style.opacity = '0';
      }, 1.15)
      .to(cinnabarStamp, {
        opacity: 0,
        duration: 0.14,
        ease: 'power1.out',
        onComplete: () => { cinnabarStamp.style.visibility = 'hidden'; }
      }, 1.16)
      // 5) 暖灰展桌上下刊号与轻盈操作栏浮现
      .fromTo(
        [deskArchiveTop, deskArchiveBottom],
        { y: 8, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.38, stagger: 0.06, ease: 'power2.out', clearProps: 'transform' },
        0.78
      );

      // 纸面单次暖光轻扫（独立不阻塞用户长按保存与按钮操作）
      gsap.timeline({ delay: 1.24 })
        .fromTo(
          postcardSheen,
          { xPercent: -115, opacity: 0 },
          { xPercent: 135, opacity: 1, duration: 0.9, ease: 'sine.inOut' }
        )
        .to(postcardSheen, { opacity: 0, duration: 0.24, ease: 'power1.out' }, 0.78);
    } else {
      cottonSheet.style.visibility = 'hidden';
      cottonSheet.style.opacity = '0';
      letterLayer.classList.remove('is-active');
      letterLayer.setAttribute('aria-hidden', 'true');
      applyPostcardSettledLayout();
      postcardImg.classList.add('is-revealed');
      postcardBaseImg.style.opacity = '0';
      postcardPrintLayer.classList.add('is-settled');
      postcardPrintLayer.style.opacity = '1';
      deskArchiveTop.style.visibility = 'visible';
      deskArchiveTop.style.opacity = '1';
      deskArchiveBottom.style.visibility = 'visible';
      deskArchiveBottom.style.opacity = '1';
      state.isTransitioning = false;
    }
  }

  function reobserveFromGallery() {
    if (state.isTransitioning || state.activeOverlay !== 'postcard') return;
    state.isTransitioning = true;

    const finish = () => {
      postcardPrintLayer.classList.remove('is-active', 'is-settled');
      postcardPrintLayer.setAttribute('aria-hidden', 'true');
      postcardPrintLayer.style.opacity = '0';
      postcardPrintLayer.style.left = '';
      postcardPrintLayer.style.top = '';
      postcardPrintLayer.style.width = '';
      postcardPrintLayer.style.height = '';
      postcardPrintLayer.style.borderRadius = '';
      postcardPrintLayer.style.boxShadow = '';
      postcardPrintLayer.style.transform = '';
      postcardImg.classList.remove('is-revealed');
      postcardBaseImg.style.opacity = '';

      deskArchiveTop.style.visibility = 'hidden';
      deskArchiveTop.style.opacity = '0';
      deskArchiveTop.setAttribute('aria-hidden', 'true');
      deskArchiveBottom.classList.remove('is-active');
      deskArchiveBottom.style.visibility = 'hidden';
      deskArchiveBottom.style.opacity = '0';
      deskArchiveBottom.setAttribute('aria-hidden', 'true');
      cinnabarStamp.style.visibility = 'hidden';
      cinnabarStamp.style.opacity = '0';

      cottonSheet.style.visibility = '';
      cottonSheet.style.opacity = '';
      stageWash.style.opacity = '0';
      editorialScrim.style.opacity = '';
      editorialFrame.dataset.act = '1';
      overlay.style.pointerEvents = '';
      overlay.removeAttribute('aria-hidden');
      overlay.inert = false;
      state.activeOverlay = 'none';
      state.isTransitioning = false;
      unlockBodyScroll();
    };

    // 提前在底层准备好第一幕全屏画布
    cottonSheet.style.visibility = 'visible';
    cottonSheet.style.opacity = '1';
    stageWash.style.opacity = '0';
    editorialScrim.style.opacity = '1';
    overlay.style.opacity = '1';

    if (window.gsap && !reducedMotion) {
      gsap.killTweensOf([postcardPrintLayer, postcardSheen, deskArchiveTop, deskArchiveBottom, cottonSheet, overlay]);
      const tl = gsap.timeline({ onComplete: finish });
      tl.to([deskArchiveTop, deskArchiveBottom], { opacity: 0, duration: 0.2, ease: 'power2.in' }, 0)
        .to(postcardPrintLayer, {
          scale: 1.06,
          opacity: 0,
          duration: 0.36,
          ease: 'power2.inOut'
        }, 0.04);
    } else {
      finish();
    }
  }

  /* ── 离屏 Canvas 1080×1800 高清典藏明信片渲染引擎 ── */
  const NO_LINE_START_PUNCT = new Set(['，', '。', '！', '？', '、', '；', '：', '）', '》', '」', '』', '”', '’', '.', ',', '!', '?']);

  // 防孤字中文换行：避免行首孤标点与末行仅剩 1~2 字的孤字悬挂
  function wrapTextNoOrphan(ctx, rawText, maxWidth) {
    const paragraphs = String(rawText || '').replace(/\r\n/g, '\n').split('\n');
    const allLines = [];

    paragraphs.forEach((para) => {
      const chars = Array.from(para.trim());
      if (!chars.length) return;
      const lines = [];
      let current = '';

      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        const test = current + ch;
        if (ctx.measureText(test).width <= maxWidth || !current) {
          current = test;
        } else if (NO_LINE_START_PUNCT.has(ch)) {
          current += ch;
          lines.push(current);
          current = '';
        } else {
          lines.push(current);
          current = ch;
        }
      }
      if (current) lines.push(current);

      // 末行防孤字平衡：若末行 <= 2 字符且倒数第二行足够长，借调 1~2 字使版面匀称（且不把禁行首标点借到行首）
      if (lines.length >= 2) {
        const lastChars = Array.from(lines[lines.length - 1]);
        const prevChars = Array.from(lines[lines.length - 2]);
        if (lastChars.length <= 2 && prevChars.length >= 6) {
          let shiftCount = Math.min(2, prevChars.length - 4);
          while (shiftCount > 0 && NO_LINE_START_PUNCT.has(prevChars[prevChars.length - shiftCount])) {
            shiftCount -= 1;
          }
          if (shiftCount > 0) {
            const moved = prevChars.splice(prevChars.length - shiftCount, shiftCount);
            lines[lines.length - 2] = prevChars.join('');
            lines[lines.length - 1] = moved.join('') + lastChars.join('');
          }
        }
      }

      allLines.push(...lines);
    });

    return allLines;
  }

  function drawCoverImage(ctx, img, dx, dy, dw, dh) {
    if (!img || !img.naturalWidth || !img.naturalHeight) return;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(dw / iw, dh / ih);
    const sw = dw / scale;
    const sh = dh / scale;
    const sx = (iw - sw) * 0.5;
    const sy = (ih - sh) * 0.5;
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  }

  // 矢量朱砂「人文气象」方印（传统竖排自右向左：人文 / 气象）
  function drawCinnabarSeal(ctx, x, y, size) {
    ctx.save();
    ctx.translate(x, y);

    const red = '#B43828';
    ctx.fillStyle = 'rgba(180, 56, 40, 0.08)';
    ctx.strokeStyle = red;
    ctx.lineWidth = 4.5;

    const r = 8;
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(size - r, 0);
    ctx.quadraticCurveTo(size, 0, size, r);
    ctx.lineTo(size, size - r);
    ctx.quadraticCurveTo(size, size, size - r, size);
    ctx.lineTo(r, size);
    ctx.quadraticCurveTo(0, size, 0, size - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 内细框
    ctx.lineWidth = 1.4;
    ctx.strokeRect(7, 7, size - 14, size - 14);

    ctx.fillStyle = red;
    ctx.font = '600 32px "Songti SC", "Noto Serif SC", "STSong", "SimSun", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const q1 = size * 0.30;
    const q3 = size * 0.70;
    // 传统印章顺序：右列「人文」、左列「气象」
    ctx.fillText('人', q3, q1 + 1);
    ctx.fillText('文', q3, q3 + 1);
    ctx.fillText('气', q1, q1 + 1);
    ctx.fillText('象', q1, q3 + 1);

    ctx.restore();
  }

  function renderPostcardPair() {
    const W = 1080;
    const H = 1800;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const c = clamp(state.clarity, 0, 1);
    const scene = SCENES[state.activeScene];
    const pressure = lerp(1004.2, 1018.6, c).toFixed(1);
    const humidity = Math.round(lerp(88, 52, c));
    const visibility = lerp(1.4, 12.0, c).toFixed(1);
    const pct = String(Math.round(c * 100)).padStart(2, '0');
    const band = c < 0.34 ? 0 : (c < 0.68 ? 1 : 2);
    const weatherTitle = BADGES[band];

    const now = new Date();
    const dateStr = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0')
    ].join('.');

    // 1. 全幅实时三帧水彩画芯（满幅 1080×1800 不截断，与第二幕全屏洗淡视觉同源）
    const fallbackGrad = ctx.createLinearGradient(0, 0, 0, H);
    fallbackGrad.addColorStop(0, c > 0.5 ? '#C8B99D' : '#3C4E5E');
    fallbackGrad.addColorStop(1, c > 0.5 ? '#E6D4B4' : '#65798A');
    ctx.fillStyle = fallbackGrad;
    ctx.fillRect(0, 0, W, H);

    // 按实时晴度平滑融合 frame_01 / frame_14 / frame_28
    ctx.globalAlpha = 1;
    drawCoverImage(ctx, artFrames.mist, 0, 0, W, H);

    const midAlpha = Math.sin(c * Math.PI) * 0.65;
    if (midAlpha > 0.01) {
      ctx.globalAlpha = midAlpha;
      drawCoverImage(ctx, artFrames.mid, 0, 0, W, H);
    }

    if (c > 0.01) {
      ctx.globalAlpha = c;
      drawCoverImage(ctx, artFrames.clear, 0, 0, W, H);
    }

    // 暖晴斜照微光
    if (c > 0.18) {
      ctx.globalAlpha = clamp((c - 0.18) / 0.82, 0, 1) * 0.34;
      const sunGrad = ctx.createLinearGradient(0, 0, W * 0.85, H * 0.65);
      sunGrad.addColorStop(0, 'rgba(255, 246, 222, 0.72)');
      sunGrad.addColorStop(0.45, 'rgba(255, 232, 185, 0.22)');
      sunGrad.addColorStop(1, 'rgba(255, 232, 185, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, W, H);
    }

    // 2. 全屏纵向平滑半透棉纸洗淡滤幕（顶部轻透 16% → 中下部平滑递增至 86% 暖棉纸）
    ctx.globalAlpha = 1;
    const washGrad = ctx.createLinearGradient(0, 0, 0, H);
    washGrad.addColorStop(0, 'rgba(244, 241, 233, 0.16)');
    washGrad.addColorStop(0.18, 'rgba(244, 241, 233, 0.24)');
    washGrad.addColorStop(0.35, 'rgba(244, 241, 233, 0.48)');
    washGrad.addColorStop(0.49, 'rgba(244, 241, 233, 0.78)');
    washGrad.addColorStop(0.68, 'rgba(244, 241, 233, 0.84)');
    washGrad.addColorStop(1, 'rgba(244, 241, 233, 0.88)');
    ctx.fillStyle = washGrad;
    ctx.fillRect(0, 0, W, H);

    // 细微棉纸纤维点阵（确定性分布，零外部纹理）
    ctx.fillStyle = 'rgba(26, 23, 20, 0.036)';
    for (let i = 0; i < 420; i++) {
      const px = (i * 197 + 53) % W;
      const py = (i * 331 + 97) % H;
      ctx.fillRect(px, py, (i % 2) + 1, 1);
    }

    // 顶部轻微护读渐层 + 刊头信息
    const topGrad = ctx.createLinearGradient(0, 0, 0, 150);
    topGrad.addColorStop(0, 'rgba(22, 24, 26, 0.40)');
    topGrad.addColorStop(1, 'rgba(22, 24, 26, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, 150);

    ctx.fillStyle = 'rgba(250, 246, 238, 0.90)';
    ctx.font = '500 22px "Cascadia Mono", "SFMono-Regular", Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('NO. 018 · YOUTH WEATHER OBSERVATORY', 72, 74);

    ctx.textAlign = 'right';
    ctx.fillText('30.84°N 121.51°E', W - 72, 74);

    // 3. 情绪主标题 + 场景晴度注脚（源自 offscreen-editorial.html 纸媒层级）
    const titleY = 964;
    ctx.fillStyle = '#1A1714';
    ctx.font = '600 52px "Songti SC", "Noto Serif SC", "STSong", "SimSun", serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(weatherTitle, 72, titleY);

    const metaText = scene.label + ' · 晴度 ' + pct + '%';
    ctx.font = '500 24px "Cascadia Mono", "SFMono-Regular", Consolas, monospace';
    ctx.fillStyle = '#524C44';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(metaText, W - 72, titleY - 6);

    const metaW = ctx.measureText(metaText).width;
    ctx.fillStyle = '#A8331F';
    ctx.beginPath();
    ctx.arc(W - 72 - metaW - 18, titleY - 14, 6, 0, Math.PI * 2);
    ctx.fill();

    // 4. 1px 墨色主标尺 + 实时气象读数三联
    const teleY = 1008;
    ctx.strokeStyle = '#1A1714';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(72, teleY);
    ctx.lineTo(W - 72, teleY);
    ctx.stroke();

    const metrics = [
      { label: '气压 hPa', value: pressure },
      { label: '湿度 RH', value: humidity + '%' },
      { label: '能见度 VIS', value: visibility + ' km' }
    ];
    const colW = (W - 144) / 3;
    metrics.forEach((m, idx) => {
      const mx = 72 + idx * colW;
      if (idx > 0) {
        ctx.strokeStyle = 'rgba(26, 23, 20, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(mx - 16, teleY + 22);
        ctx.lineTo(mx - 16, teleY + 96);
        ctx.stroke();
      }
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#524C44';
      ctx.font = '500 20px "Cascadia Mono", "SFMono-Regular", Consolas, monospace';
      ctx.fillText(m.label, mx, teleY + 44);

      ctx.fillStyle = '#1A1714';
      ctx.font = '600 32px "Cascadia Mono", "SFMono-Regular", Consolas, monospace';
      ctx.fillText(m.value, mx, teleY + 86);
    });

    ctx.strokeStyle = 'rgba(26, 23, 20, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(72, teleY + 116);
    ctx.lineTo(W - 72, teleY + 116);
    ctx.stroke();

    // 5. 防孤字排版的裸纸正文附言
    const rawNote = noteInput.value.trim() || scene.notes[0];
    ctx.fillStyle = '#1A1714';
    ctx.font = '400 38px "Songti SC", "Noto Serif SC", "STSong", "SimSun", serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const wrapped = wrapTextNoOrphan(ctx, rawNote, W - 144);
    const maxLines = 4;
    const displayLines = wrapped.slice(0, maxLines);
    displayLines.forEach((line, idx) => {
      ctx.fillText(line, 72, 1188 + idx * 66);
    });

    // 6. 底部署名、日期、学院落款与矢量朱砂方印
    const footY = 1582;
    ctx.strokeStyle = 'rgba(26, 23, 20, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(72, footY - 30);
    ctx.lineTo(W - 72, footY - 30);
    ctx.stroke();

    const author = (authorInput.value || '').trim() || '青年观测员';
    ctx.fillStyle = '#1A1714';
    ctx.font = '500 30px "Songti SC", "Noto Serif SC", "STSong", "SimSun", serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('—— ' + author, 72, footY + 22);

    ctx.fillStyle = '#524C44';
    ctx.font = '500 22px "Cascadia Mono", "SFMono-Regular", Consolas, monospace';
    ctx.fillText(dateStr + '  ·  COTTON PAPER EDITION', 72, footY + 68);

    ctx.fillStyle = '#3D3831';
    ctx.font = '400 24px "Songti SC", "Noto Serif SC", "STSong", "SimSun", serif';
    ctx.fillText('上海应用技术大学 · 人文学院', 72, footY + 112);

    // 先导出无章底图，再在同一坐标落印导出带章终版图，保证两图 100% 像素坐标一致
    const baseUrl = canvas.toDataURL('image/png');

    // 矢量朱砂「人文气象」方印
    drawCinnabarSeal(ctx, W - 72 - 112, footY + 2, 112);

    const stampedUrl = canvas.toDataURL('image/png');
    return { baseUrl, stampedUrl };
  }

  /* ── 三幕事件绑定 ── */
  btnOpenNote.addEventListener('click', enterLetterAct);
  btnCloseNote.addEventListener('click', exitLetterToObserve);

  noteInput.addEventListener('input', () => {
    state.userEditedNote = true;
    syncNoteCounter();
  });

  btnShuffleNote.addEventListener('click', () => {
    const scene = SCENES[state.activeScene];
    const nextIdx = ((state.noteIndexByScene[state.activeScene] || 0) + 1) % scene.notes.length;
    state.noteIndexByScene[state.activeScene] = nextIdx;
    noteInput.value = scene.notes[nextIdx];
    state.userEditedNote = false;
    syncNoteCounter();
  });

  btnStamp.addEventListener('click', async () => {
    if (state.isTransitioning || state.activeOverlay !== 'note') return;
    state.isTransitioning = true;
    try {
      await Promise.race([
        artFramesReady,
        new Promise((resolve) => setTimeout(resolve, 1500))
      ]);
      const { baseUrl, stampedUrl } = renderPostcardPair();
      await Promise.all([
        decodeImageElement(postcardBaseImg, baseUrl),
        decodeImageElement(postcardImg, stampedUrl)
      ]);
      stampToGalleryAct(baseUrl, stampedUrl);
    } catch (_) {
      state.isTransitioning = false;
    }
  });

  btnReobserve.addEventListener('click', reobserveFromGallery);

  btnDownload.addEventListener('click', () => {
    if (!state.lastPostcardUrl) return;
    const now = new Date();
    const ymd = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0')
    ].join('');
    const link = document.createElement('a');
    link.href = state.lastPostcardUrl;
    link.download = `青年情绪气象台-${ymd}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  });

  // 裸棉纸与展桌防滚动穿透守卫（允许 textarea 与 .letter-paper-scroll 自身滚动）
  [letterLayer, postcardPrintLayer].forEach((layer) => {
    layer.addEventListener('touchmove', (e) => {
      const target = e.target;
      if (target && target.tagName === 'TEXTAREA' && target.scrollHeight > target.clientHeight) {
        return;
      }
      const scroller = target && target.closest ? target.closest('.letter-paper-scroll') : null;
      if (!scroller || scroller.scrollHeight <= scroller.clientHeight) {
        e.preventDefault();
      }
    }, { passive: false });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (state.activeOverlay === 'note') exitLetterToObserve();
      else if (state.activeOverlay === 'postcard') reobserveFromGallery();
    }
  });

  /* ── GSAP 出版物节奏开场演出（复刻并升维 studio-quiet-luxury.html） ── */
  function runEntranceChoreography() {
    if (!window.gsap || reducedMotion) return;

    state.entranceScale = 1.07;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.to(state, { entranceScale: 1, duration: 1.35, ease: 'power2.out' }, 0)
      .from('#layerMist', { opacity: 0.72, duration: 1.35, ease: 'power2.out' }, 0)
      .from('#topRule', { scaleX: 0, duration: 0.85 }, 0.15)
      .from('.masthead-row span', { opacity: 0, y: 10, duration: 0.65, stagger: 0.1 }, 0.22)
      .from('#heroKicker', { opacity: 0, y: 14, duration: 0.7 }, 0.36)
      .from('.title-line', { opacity: 0, y: 28, duration: 0.9, stagger: 0.12 }, 0.44)
      .from('#weatherBadge', { opacity: 0, y: 12, duration: 0.65 }, 0.72)
      .from('#editorialFooter', { opacity: 0, y: 22, duration: 0.85 }, 0.68)
      .from('#stageHint', { opacity: 0, scale: 0.92, duration: 0.7 }, 1.05);

    // 开场尾声：克制的“晨光试探”遮罩呼吸，不越权改变终态，提示纸面可交互
    const demo = { r: 0 };
    tl.to(demo, {
      r: 130,
      duration: 0.95,
      ease: 'sine.inOut',
      onUpdate: () => {
        if (!state.isPointerInside && !state.hasInteracted) {
          state.targetPeek = demo.r;
        }
      }
    }, 1.15)
    .to(demo, {
      r: 0,
      duration: 0.9,
      ease: 'sine.inOut',
      onUpdate: () => {
        if (!state.isPointerInside && !state.hasInteracted) {
          state.targetPeek = demo.r;
        }
      }
    }, 2.15);
  }

  /* ── 初始化与窗口尺寸同步 ── */
  measureStage();
  window.addEventListener('resize', measureStage);
  applyScene('sprint', false);
  syncControlsUI(0);
  renderVisuals();
  runEntranceChoreography();
  requestAnimationFrame(tick);
})();
