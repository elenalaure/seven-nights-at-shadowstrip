// Moteur principal — SEVEN NIGHTS AT SHADOWSTRIP V2
// Vue 1ère personne d'Amaya + Vrais graphismes FNAF + Caméras CCTV + Cachettes + Manette + Sauvegardes
(function () {
  const SAVE_KEY = 'seven_nights_at_shadowstrip_save_v2';

  // === DOM ===
  const container = document.getElementById('game-container');
  const titleScreen = document.getElementById('title-screen');
  const pauseScreen = document.getElementById('pause-screen');
  const gameoverScreen = document.getElementById('gameover-screen');
  const victoryScreen = document.getElementById('victory-screen');
  const hud = document.getElementById('hud');
  const crosshair = document.getElementById('crosshair');
  const interactPrompt = document.getElementById('interact-prompt');
  const interactText = document.getElementById('interact-text');
  const maskOverlay = document.getElementById('mask-overlay');
  const lockerOverlay = document.getElementById('locker-overlay');
  const jumpscareOverlay = document.getElementById('jumpscare-overlay');
  const jumpscareImg = document.getElementById('jumpscare-img');
  const dangerVignette = document.getElementById('danger-vignette');
  const mapOverlay = document.getElementById('map-overlay');
  const cameraMonitor = document.getElementById('camera-monitor');
  const cctvCamName = document.getElementById('cctv-cam-name');
  const cctvDetected = document.getElementById('cctv-detected');
  const cctvButtons = document.querySelectorAll('.cctv-btn');
  const radarCanvas = document.getElementById('radar-canvas');
  const radarCtx = radarCanvas.getContext('2d');
  const toastMsg = document.getElementById('toast-msg');
  const dossierPopup = document.getElementById('dossier-popup');
  const dossierTitle = document.getElementById('dossier-title');
  const dossierBody = document.getElementById('dossier-body');
  const gamepadBadge = document.getElementById('gamepad-badge');
  const titlePadStatus = document.getElementById('title-pad-status');
  const gamepadModal = document.getElementById('gamepad-modal');
  const padNameDisplay = document.getElementById('pad-name-display');
  const padSelect = document.getElementById('pad-select');
  const padProfile = document.getElementById('pad-profile');
  const padSensInput = document.getElementById('pad-sens');
  const padSensVal = document.getElementById('pad-sens-val');
  const padInvertY = document.getElementById('pad-invert-y');
  const dotLeftStick = document.getElementById('dot-left-stick');
  const dotRightStick = document.getElementById('dot-right-stick');
  const padLastBtn = document.getElementById('pad-last-btn');
  const padControlsRecap = document.getElementById('pad-controls-recap');
  const touchControls = document.getElementById('touch-controls');
  const touchJoyZone = document.getElementById('touch-joy-zone');
  const touchJoyKnob = document.getElementById('touch-joy-knob');
  const touchBtnSprint = document.getElementById('touch-btn-sprint');
  const bossHud = document.getElementById('boss-hud');
  const bossHpText = document.getElementById('boss-hp-text');
  const bossHpBar = document.getElementById('boss-hp-bar');
  const weaponBar = document.getElementById('weapon-bar');
  const weaponSlots = document.querySelectorAll('.weapon-slot');
  const btnUseWeapon = document.getElementById('btn-use-weapon');

  const hudNight = document.getElementById('hud-night');
  const hudRoom = document.getElementById('hud-room');
  const hudObjective = document.getElementById('hud-objective');
  const hudClock = document.getElementById('hud-clock');
  const hudSaveStatus = document.getElementById('hud-save-status');
  const batteryBar = document.getElementById('battery-bar');
  const batteryVal = document.getElementById('battery-val');
  const staminaBar = document.getElementById('stamina-bar');
  const maskAirBar = document.getElementById('mask-air-bar');
  const maskStatusText = document.querySelector('.mask-status-text');
  const maskValEl = document.getElementById('mask-val');
  const gameoverReason = document.getElementById('gameover-reason');
  const victoryTitle = document.getElementById('victory-title');
  const victoryDesc = document.getElementById('victory-desc');
  const btnContinue = document.getElementById('btn-continue');
  const btnLoadSave = document.getElementById('btn-load-save');
  const btnNextNight = document.getElementById('btn-next-night');

  // === THREE.JS SCÈNE ===
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030306);
  scene.fog = new THREE.FogExp2(0x040408, 0.068);

  const playerCamera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 65);
  const cctvCamera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.1, 65);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  container.appendChild(renderer.domElement);

  // Lampe torche d'Amaya avec vraies ombres temps réel
  const flashlight = new THREE.SpotLight(0xfff4d6, 3.4, 25, Math.PI / 4.8, 0.45, 1.2);
  flashlight.castShadow = true;
  flashlight.shadow.mapSize.width = 512;
  flashlight.shadow.mapSize.height = 512;
  flashlight.shadow.camera.near = 0.3;
  flashlight.shadow.camera.far = 26;
  const flashlightTarget = new THREE.Object3D();
  flashlightTarget.position.set(0, 0, -1);
  playerCamera.add(flashlight);
  playerCamera.add(flashlightTarget);
  flashlight.target = flashlightTarget;

  const playerAura = new THREE.PointLight(0x283655, 0.55, 5.5);
  playerCamera.add(playerAura);
  const scareLight = new THREE.PointLight(0xff1e38, 0, 6);
  playerCamera.add(scareLight);
  scene.add(playerCamera);

  // Lumière de vision nocturne pour les caméras CCTV
  const cctvLight = new THREE.PointLight(0x70f8ba, 0, 26);
  cctvCamera.add(cctvLight);
  scene.add(cctvCamera);

  const map = PizzeriaMap.build(scene);
  const titleShowcase = AnimatronicManager.createTitleShowcase(scene);

  // === ÉTAT DU JEU ===
  let selectedNight = 1;
  let gameState = 'title'; // title, playing, paused, jumpscare, gameover, victory
  let animManager = null;

  const MASK_MAX_TIME = 30.0;   // 30 secondes d'utilisation max
  const MASK_COOLDOWN_TIME = 5.0; // 5 secondes d'attente après utilisation

  const amaya = {
    pos: new THREE.Vector3(0, 1.7, 12.2),
    yaw: 0,
    pitch: 0,
    battery: 100,
    stamina: 100,
    maskTimeLeft: MASK_MAX_TIME,
    maskCooldown: 0,
    flashlightOn: true,
    wearingMask: false,
    isHiding: false,
    currentLocker: null,
    bobPhase: 0,
    stepTimer: 0
  };

  let mapOpen = false;
  let camsOpen = false;
  let currentCamIdx = 0;
  let nightElapsed = 0;
  let collectedCount = 0;
  let currentMission = null;
  let pendingVictoryTimer = 0;
  let selectedWeapon = 0; // 0: Pistolet à eau, 1: Scie, 2: Pelle (trou)
  let weaponCooldown = 0;
  let toastTimer = 0;
  let dossierPopupTimer = 0;

  let scareAnim = null;
  let scareTimer = 0;

  const keys = {};
  let interactJustPressed = false;

  // === CONTRÔLES TACTILES TÉLÉPHONE / TABLETTE ===
  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.innerWidth <= 920);
  let touchControlsEnabled = isTouchDevice;
  const touchState = { moveX: 0, moveY: 0, sprint: false };
  let joyTouchId = null;
  let joyCenterX = 0;
  let joyCenterY = 0;
  let lookTouchId = null;
  let lastLookX = 0;
  let lastLookY = 0;

  function syncTouchControlsVisibility() {
    const show = touchControlsEnabled && gameState === 'playing';
    touchControls.classList.toggle('hidden', !show);
  }

  document.getElementById('btn-toggle-touch').addEventListener('click', (e) => {
    e.stopPropagation();
    touchControlsEnabled = !touchControlsEnabled;
    syncTouchControlsVisibility();
    SoundEngine.playClick(touchControlsEnabled);
  });

  // Joystick virtuel gauche
  touchJoyZone.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (joyTouchId !== null) return;
    const t = e.changedTouches[0];
    joyTouchId = t.identifier;
    const rect = touchJoyZone.getBoundingClientRect();
    joyCenterX = rect.left + rect.width / 2;
    joyCenterY = rect.top + rect.height / 2;
    updateJoystick(t.clientX, t.clientY);
  }, { passive: false });

  touchJoyZone.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === joyTouchId) {
        updateJoystick(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
        break;
      }
    }
  }, { passive: false });

  function resetJoystick() {
    joyTouchId = null;
    touchState.moveX = 0;
    touchState.moveY = 0;
    touchJoyKnob.style.transform = 'translate(0px, 0px)';
  }

  touchJoyZone.addEventListener('touchend', (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === joyTouchId) { resetJoystick(); break; }
    }
  });
  touchJoyZone.addEventListener('touchcancel', resetJoystick);

  function updateJoystick(cx, cy) {
    const maxR = 44;
    let dx = cx - joyCenterX;
    let dy = cy - joyCenterY;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    touchJoyKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    touchState.moveX = dx / maxR;
    touchState.moveY = -dy / maxR;
  }

  // Glisser le doigt sur l'écran 3D pour regarder autour
  renderer.domElement.addEventListener('touchstart', (e) => {
    if (gameState !== 'playing' || mapOpen || camsOpen) return;
    if (lookTouchId !== null) return;
    const t = e.changedTouches[0];
    lookTouchId = t.identifier;
    lastLookX = t.clientX;
    lastLookY = t.clientY;
  }, { passive: true });

  renderer.domElement.addEventListener('touchmove', (e) => {
    if (gameState !== 'playing' || mapOpen || camsOpen) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === lookTouchId) {
        e.preventDefault();
        const dx = t.clientX - lastLookX;
        const dy = t.clientY - lastLookY;
        lastLookX = t.clientX;
        lastLookY = t.clientY;
        amaya.yaw -= dx * 0.0055;
        amaya.pitch = Math.max(-1.25, Math.min(1.25, amaya.pitch - dy * 0.0045));
        break;
      }
    }
  }, { passive: false });

  renderer.domElement.addEventListener('touchend', (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === lookTouchId) { lookTouchId = null; break; }
    }
  });
  renderer.domElement.addEventListener('touchcancel', () => { lookTouchId = null; });

  // Helper boutons tactiles (supporte tactile + clic souris)
  function bindTouchAction(id, fn) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('touchstart', (e) => {
      e.preventDefault();
      e.stopPropagation();
      fn();
    }, { passive: false });
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      fn();
    });
  }

  bindTouchAction('touch-btn-interact', () => {
    if (gameState === 'playing') interactJustPressed = true;
  });
  bindTouchAction('touch-btn-mask', () => {
    if (gameState === 'playing' && !mapOpen && !camsOpen && !amaya.isHiding) setMask(!amaya.wearingMask);
  });
  bindTouchAction('touch-btn-light', () => {
    if (gameState === 'playing' && !mapOpen && !camsOpen && !amaya.wearingMask && !amaya.isHiding) toggleFlashlight();
  });
  bindTouchAction('touch-btn-cams', () => {
    if (gameState === 'playing') toggleCameras();
  });
  bindTouchAction('touch-btn-map', () => {
    if (gameState === 'playing') toggleMap();
  });
  bindTouchAction('touch-btn-sprint', () => {
    touchState.sprint = !touchState.sprint;
    touchBtnSprint.classList.toggle('active', touchState.sprint);
    SoundEngine.playClick(touchState.sprint);
  });
  bindTouchAction('touch-btn-pause', () => {
    if (gameState === 'playing') {
      gameState = 'paused';
      syncTouchControlsVisibility();
      pauseScreen.classList.remove('hidden');
    }
  });

  // État Manette Universelle (Xbox, PS4/PS5, Switch, USB/Bluetooth générique)
  const prevPadButtons = [];
  let gamepadConnected = false;
  let activePadIndex = 0;
  let padSens = 1.0;
  let invertPadY = false;
  let padModalOpen = false;

  const PROFILE_LABELS = {
    xbox: {
      recap: '<b>Stick G</b> Bouger · <b>Stick D</b> Regarder · <b>A</b> Interagir · <b>B</b> Masque · <b>R2/L1</b> Lampe · <b>Y</b> Caméras · <b>View</b> Carte',
      btns: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3', 'Haut', 'Bas', 'Gauche', 'Droite']
    },
    playstation: {
      recap: '<b>Stick G</b> Bouger · <b>Stick D</b> Regarder · <b>✕</b> Interagir · <b>○</b> Masque · <b>R2/L1</b> Lampe · <b>△</b> Caméras · <b>Share</b> Carte',
      btns: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3', 'Haut', 'Bas', 'Gauche', 'Droite']
    },
    switch: {
      recap: '<b>Stick G</b> Bouger · <b>Stick D</b> Regarder · <b>B</b> Interagir · <b>A</b> Masque · <b>ZR/L</b> Lampe · <b>X</b> Caméras · <b>-</b> Carte',
      btns: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '-', '+', 'L3', 'R3', 'Haut', 'Bas', 'Gauche', 'Droite']
    },
    generic: {
      recap: '<b>Stick G</b> Bouger · <b>Stick D</b> Regarder · <b>Btn 0</b> Interagir · <b>Btn 1</b> Masque · <b>Btn 4/7</b> Lampe · <b>Btn 3</b> Caméras · <b>Btn 8</b> Carte',
      btns: ['Btn 0', 'Btn 1', 'Btn 2', 'Btn 3', 'Btn 4', 'Btn 5', 'Btn 6', 'Btn 7', 'Btn 8', 'Btn 9', 'L3', 'R3', 'Haut', 'Bas', 'Gauche', 'Droite']
    }
  };

  function updatePadProfileUI() {
    const p = PROFILE_LABELS[padProfile.value] || PROFILE_LABELS.xbox;
    padControlsRecap.innerHTML = p.recap;
  }

  function scanGamepads() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const connected = [];
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) connected.push(pads[i]);
    }

    padSelect.innerHTML = '';
    if (connected.length === 0) {
      gamepadConnected = false;
      gamepadBadge.classList.add('hidden');
      padSelect.innerHTML = '<option value="0">Aucune manette détectée</option>';
      padNameDisplay.textContent = "En attente d'une manette (appuie sur un bouton)...";
      titlePadStatus.textContent = "⚪ Aucune manette détectée — Clique sur « Connecter une manette » ou appuie sur un bouton";
      titlePadStatus.classList.remove('connected');
      return null;
    }

    gamepadConnected = true;
    gamepadBadge.classList.remove('hidden');
    connected.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = String(p.index);
      opt.textContent = `#${p.index + 1} — ${p.id}`;
      padSelect.appendChild(opt);
    });

    let chosen = connected.find((p) => p.index === activePadIndex) || connected[0];
    activePadIndex = chosen.index;
    padSelect.value = String(chosen.index);

    // Détection automatique du type de manette (PS / Switch / Xbox / Générique)
    const idLow = chosen.id.toLowerCase();
    if (idLow.includes('dualshock') || idLow.includes('dualsense') || idLow.includes('playstation') || idLow.includes('054c')) {
      padProfile.value = 'playstation';
    } else if (idLow.includes('nintendo') || idLow.includes('switch') || idLow.includes('joy-con') || idLow.includes('057e')) {
      padProfile.value = 'switch';
    } else if (idLow.includes('xbox') || idLow.includes('xinput') || idLow.includes('045e')) {
      padProfile.value = 'xbox';
    } else if (chosen.mapping !== 'standard') {
      padProfile.value = 'generic';
    }
    updatePadProfileUI();

    padNameDisplay.textContent = `🟢 Connectée : ${chosen.id}`;
    titlePadStatus.textContent = `🟢 Manette prête : ${chosen.id}`;
    titlePadStatus.classList.add('connected');
    return chosen;
  }

  window.addEventListener('gamepadconnected', () => {
    const p = scanGamepads();
    if (p) showToast(`🎮 Manette connectée : ${p.id.slice(0, 32)}`, 3.2);
  });
  window.addEventListener('gamepaddisconnected', () => {
    scanGamepads();
    showToast('Manette déconnectée.', 2.4);
  });

  document.getElementById('btn-gamepad-setup').addEventListener('click', () => {
    padModalOpen = true;
    gamepadModal.classList.remove('hidden');
    scanGamepads();
    SoundEngine.playClick(true);
  });
  document.getElementById('btn-pad-scan').addEventListener('click', () => {
    const p = scanGamepads();
    SoundEngine.playClick(true);
    if (!p) showToast("Appuie sur n'importe quel bouton de ta manette pour que le navigateur la voie !", 3.5);
  });
  document.getElementById('btn-pad-done').addEventListener('click', () => {
    padModalOpen = false;
    gamepadModal.classList.add('hidden');
    SoundEngine.playClick(true);
  });
  padSelect.addEventListener('change', () => {
    activePadIndex = parseInt(padSelect.value, 10) || 0;
  });
  padProfile.addEventListener('change', updatePadProfileUI);
  padSensInput.addEventListener('input', () => {
    padSens = parseFloat(padSensInput.value) || 1.0;
    padSensVal.textContent = `${padSens.toFixed(1)}x`;
  });
  padInvertY.addEventListener('change', () => {
    invertPadY = padInvertY.checked;
  });

  function pollGamepad(dt) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let pad = pads[activePadIndex];
    if (!pad || !pad.connected) {
      pad = null;
      for (let i = 0; i < pads.length; i++) {
        if (pads[i] && pads[i].connected) {
          pad = pads[i];
          activePadIndex = i;
          break;
        }
      }
    }
    if (!pad) return { moveX: 0, moveY: 0, sprint: false };

    if (!gamepadConnected) scanGamepads();

    function btnPressed(idx) {
      const b = pad.buttons[idx];
      return !!(b && (b.pressed || b.value > 0.5));
    }
    function btnJustPressed(idx) {
      const cur = btnPressed(idx);
      const prev = !!prevPadButtons[idx];
      return cur && !prev;
    }

    // Sticks analogiques (compatible standard + générique USB axes 2/3 ou 2/5)
    const dead = 0.16;
    const rawLx = pad.axes[0] || 0;
    const rawLy = pad.axes[1] || 0;
    const rawRx = pad.axes[2] || 0;
    const rawRy = (pad.axes.length > 3 ? pad.axes[3] : 0) || (pad.axes.length > 5 ? pad.axes[5] : 0);

    const lx = Math.abs(rawLx) > dead ? rawLx : 0;
    const ly = Math.abs(rawLy) > dead ? rawLy : 0;
    const rx = Math.abs(rawRx) > dead ? rawRx : 0;
    const ry = Math.abs(rawRy) > dead ? rawRy : 0;

    // Mise à jour du testeur en direct dans le panneau manette
    if (padModalOpen) {
      dotLeftStick.style.transform = `translate(${(rawLx * 18).toFixed(1)}px, ${(rawLy * 18).toFixed(1)}px)`;
      dotRightStick.style.transform = `translate(${(rawRx * 18).toFixed(1)}px, ${(rawRy * 18).toFixed(1)}px)`;
      const names = (PROFILE_LABELS[padProfile.value] || PROFILE_LABELS.xbox).btns;
      for (let i = 0; i < pad.buttons.length; i++) {
        if (btnJustPressed(i)) {
          padLastBtn.textContent = names[i] || `Bouton ${i}`;
          SoundEngine.playClick(true);
        }
      }
      for (let i = 0; i < pad.buttons.length; i++) prevPadButtons[i] = btnPressed(i);
      return { moveX: 0, moveY: 0, sprint: false };
    }

    // Boutons menus / jeu
    if (gameState === 'title') {
      if (btnJustPressed(0) || btnJustPressed(9)) {
        startNight(selectedNight, null);
      }
    } else if (gameState === 'paused') {
      if (btnJustPressed(0) || btnJustPressed(9)) {
        pauseScreen.classList.add('hidden');
        gameState = 'playing';
      }
    } else if (gameState === 'playing') {
      if (btnJustPressed(0)) interactJustPressed = true;
      if (btnJustPressed(2)) {
        if (selectedNight === 7) useSelectedWeapon();
        else interactJustPressed = true;
      }
      if (selectedNight === 7 && !camsOpen) {
        if (btnJustPressed(12)) selectWeapon((selectedWeapon + 2) % 3);
        if (btnJustPressed(13)) selectWeapon((selectedWeapon + 1) % 3);
      }
      if ((btnJustPressed(1) || btnJustPressed(6)) && !mapOpen && !camsOpen && !amaya.isHiding) setMask(!amaya.wearingMask);
      if ((btnJustPressed(7) || btnJustPressed(4)) && !mapOpen && !camsOpen && !amaya.wearingMask && !amaya.isHiding) toggleFlashlight();
      if (btnJustPressed(3)) toggleCameras();
      if (btnJustPressed(8)) toggleMap();
      if (btnJustPressed(9)) {
        gameState = 'paused';
        pauseScreen.classList.remove('hidden');
      }
      if (camsOpen) {
        if (btnJustPressed(14)) selectCamera((currentCamIdx + map.securityCameras.length - 1) % map.securityCameras.length);
        if (btnJustPressed(15)) selectCamera((currentCamIdx + 1) % map.securityCameras.length);
      }
    }

    for (let i = 0; i < pad.buttons.length; i++) prevPadButtons[i] = btnPressed(i);

    if (gameState === 'playing' && !mapOpen && !camsOpen) {
      amaya.yaw -= rx * 2.4 * padSens * dt;
      const yDir = invertPadY ? 1 : -1;
      amaya.pitch = Math.max(-1.25, Math.min(1.25, amaya.pitch + ry * 1.8 * padSens * yDir * dt));
    }

    const sprint = btnPressed(10) || btnPressed(5);
    return { moveX: lx, moveY: -ly, sprint };
  }

  // === SYSTÈME DE SAUVEGARDE ===
  function readSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function writeSave(pointName) {
    const data = {
      night: selectedNight,
      pointName,
      x: amaya.pos.x,
      z: amaya.pos.z,
      yaw: amaya.yaw,
      battery: amaya.battery,
      collectedIds: map.dossiers.filter((d) => d.collected).map((d) => d.id)
    };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      hudSaveStatus.textContent = `Sauvegardé : ${pointName}`;
      refreshSaveButtons();
    } catch (err) {
      // ignore
    }
  }

  function refreshSaveButtons() {
    const saved = readSave();
    if (saved) {
      const mTotal = NightMissions.get(saved.night).items.length;
      btnContinue.classList.remove('hidden');
      btnContinue.textContent = mTotal > 0
        ? `CHARGER SAUVEGARDE (NUIT ${saved.night} - ${saved.collectedIds.length}/${mTotal})`
        : `CHARGER SAUVEGARDE (NUIT ${saved.night})`;
      btnLoadSave.classList.remove('hidden');
    } else {
      btnContinue.classList.add('hidden');
      btnLoadSave.classList.add('hidden');
    }
  }
  refreshSaveButtons();

  // === UI HELPERS ===
  function showToast(text, duration) {
    toastMsg.textContent = text;
    toastMsg.classList.remove('hidden');
    toastTimer = duration || 3.2;
  }

  function showDossierPopup(title, body) {
    dossierTitle.textContent = title;
    dossierBody.textContent = body;
    dossierPopup.classList.remove('hidden');
    dossierPopupTimer = 6.0;
  }

  function updateObjectiveUI() {
    if (!currentMission) return;
    if (currentMission.isBossNight) {
      hudObjective.classList.remove('done');
      hudObjective.innerHTML = '⚔️ Utilise tes armes [1/2/3 + R] pour blesser les animatroniques et vaincre <b>SPRINT RAP</b> !';
      return;
    }
    const total = currentMission.items.length;
    if (collectedCount < total) {
      hudObjective.classList.remove('done');
      hudObjective.innerHTML = `${currentMission.itemLabel} : <span id="hud-file-count">${collectedCount}/${total}</span>`;
    } else {
      hudObjective.classList.add('done');
      hudObjective.innerHTML = '✓ Objectif terminé ! Passage à la nuit suivante...';
    }
  }

  function updateBossUI() {
    if (!animManager || selectedNight !== 7) return;
    const boss = animManager.list.find((a) => a.spec.isBoss);
    if (!boss) return;
    bossHpText.textContent = `${boss.hp}/${boss.maxHp} PV`;
    bossHpBar.style.width = `${(boss.hp / boss.maxHp) * 100}%`;
  }

  function selectWeapon(idx) {
    selectedWeapon = idx;
    weaponSlots.forEach((s) => s.classList.toggle('active', parseInt(s.dataset.weapon, 10) === idx));
    SoundEngine.playClick(true);
  }

  function useSelectedWeapon() {
    if (gameState !== 'playing' || selectedNight !== 7 || mapOpen || camsOpen || amaya.isHiding) return;
    if (weaponCooldown > 0) {
      showToast(`Arme en recharge (${weaponCooldown.toFixed(1)}s)...`, 1.2);
      return;
    }

    // Arme 2 : Pelle -> Creuser un trou piégé 3D devant Amaya
    if (selectedWeapon === 2) {
      if (map.traps.filter((t) => !t.triggered).length >= 4) {
        showToast('Tu as déjà 4 trous piégés actifs dans la pizzeria !', 2.0);
        return;
      }
      const fwdX = -Math.sin(amaya.yaw);
      const fwdZ = -Math.cos(amaya.yaw);
      map.addHoleTrap(amaya.pos.x + fwdX * 1.8, amaya.pos.z + fwdZ * 1.8);
      weaponCooldown = 2.0;
      SoundEngine.playLocker();
      showToast('⛏️ Trou piégé creusé ! Attire Sprint Rap ou un animatronique dessus !', 2.6);
      return;
    }

    // Arme 0 : Pistolet à eau (portée 9m, 1 dégât, 4s stun) / Arme 1 : Scie (portée 4m, 2 dégâts, 4.5s stun)
    const range = selectedWeapon === 0 ? 9.5 : 4.2;
    const dmg = selectedWeapon === 0 ? 1 : 2;
    const stun = selectedWeapon === 0 ? 4.0 : 4.5;
    weaponCooldown = selectedWeapon === 0 ? 1.4 : 1.8;

    const fwdX = -Math.sin(amaya.yaw);
    const fwdZ = -Math.cos(amaya.yaw);
    let hitTarget = null;
    let bestDist = Infinity;

    animManager.list.forEach((a) => {
      if (a.defeated || a.state === 'waiting') return;
      const dx = a.mesh.position.x - amaya.pos.x;
      const dz = a.mesh.position.z - amaya.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > range) return;
      const dot = (dx / (dist || 1)) * fwdX + (dz / (dist || 1)) * fwdZ;
      if (dot > 0.72 && dist < bestDist && map.hasLineOfSight(amaya.pos.x, amaya.pos.z, a.mesh.position.x, a.mesh.position.z)) {
        bestDist = dist;
        hitTarget = a;
      }
    });

    if (hitTarget) {
      SoundEngine.playDossierPickup();
      animManager.damageAnimatronic(hitTarget, dmg, stun, () => {
        pendingVictoryTimer = 1.6;
        showToast('🎉 SPRINT RAP EST VAINCU ! Les enfants sont libérés !', 4.0);
      });
      updateBossUI();
      const weaponName = selectedWeapon === 0 ? '🔫 Jet d\'eau (court-circuit !)' : '🪚 Câbles tranchés à la scie !';
      if (hitTarget.defeated) {
        showToast(`${weaponName} — ${hitTarget.spec.shortName} est HORS SERVICE !`, 3.0);
      } else {
        showToast(`${weaponName} — ${hitTarget.spec.shortName} touché (${hitTarget.hp}/${hitTarget.maxHp} PV) !`, 2.6);
      }
    } else {
      SoundEngine.playClick(false);
      showToast(selectedWeapon === 0 ? '🔫 Jet d\'eau tiré (aucun animatronique dans la ligne de mire).' : '🪚 Coup de scie dans le vide — rapproche-toi !', 1.8);
    }
  }

  weaponSlots.forEach((slot) => {
    slot.addEventListener('click', (e) => {
      e.stopPropagation();
      selectWeapon(parseInt(slot.dataset.weapon, 10));
    });
  });
  btnUseWeapon.addEventListener('click', (e) => {
    e.stopPropagation();
    useSelectedWeapon();
  });

  function setMask(on) {
    if (on) {
      if (amaya.maskCooldown > 0) {
        showToast(`Masque en recharge : attends encore ${amaya.maskCooldown.toFixed(1)}s !`, 1.8);
        return;
      }
      amaya.wearingMask = true;
      amaya.maskTimeLeft = MASK_MAX_TIME;
      amaya.flashlightOn = false;
      maskOverlay.classList.add('wearing');
      SoundEngine.playMaskToggle(true);
    } else if (amaya.wearingMask) {
      amaya.wearingMask = false;
      amaya.maskCooldown = MASK_COOLDOWN_TIME;
      maskOverlay.classList.remove('wearing');
      SoundEngine.playMaskToggle(false);
    }
  }

  function selectCamera(idx) {
    currentCamIdx = idx;
    const camDef = map.securityCameras[idx];
    cctvCamName.textContent = camDef.name;
    cctvButtons.forEach((b) => b.classList.toggle('active', parseInt(b.dataset.cam, 10) === idx));
    SoundEngine.playClick(true);
  }

  function toggleCameras() {
    if (gameState !== 'playing') return;
    camsOpen = !camsOpen;
    if (camsOpen) {
      mapOpen = false;
      mapOverlay.classList.add('hidden');
      if (document.pointerLockElement) document.exitPointerLock();
      selectCamera(currentCamIdx);
    } else {
      requestLock();
    }
    cameraMonitor.classList.toggle('hidden', !camsOpen);
    cctvLight.intensity = camsOpen ? 2.1 : 0;
    SoundEngine.playClick(camsOpen);
  }

  function toggleMap() {
    if (gameState !== 'playing') return;
    mapOpen = !mapOpen;
    if (mapOpen) {
      camsOpen = false;
      cameraMonitor.classList.add('hidden');
      cctvLight.intensity = 0;
      if (document.pointerLockElement) document.exitPointerLock();
    } else {
      requestLock();
    }
    mapOverlay.classList.toggle('hidden', !mapOpen);
    SoundEngine.playClick(mapOpen);
  }

  function resetLevel(night, saveData) {
    if (animManager) {
      animManager.dispose();
      animManager = null;
    }
    selectedNight = night;
    nightElapsed = 0;
    mapOpen = false;
    camsOpen = false;
    cctvLight.intensity = 0;
    mapOverlay.classList.add('hidden');
    cameraMonitor.classList.add('hidden');
    interactPrompt.classList.add('hidden');
    dossierPopup.classList.add('hidden');
    lockerOverlay.classList.add('hidden');
    jumpscareOverlay.classList.add('hidden');
    dangerVignette.style.opacity = '0';
    amaya.wearingMask = false;
    amaya.isHiding = false;
    amaya.currentLocker = null;
    maskOverlay.classList.remove('wearing');

    if (saveData) {
      amaya.pos.set(saveData.x, 1.7, saveData.z);
      amaya.yaw = saveData.yaw || 0;
      amaya.battery = typeof saveData.battery === 'number' ? saveData.battery : 100;
      hudSaveStatus.textContent = `Reprise : ${saveData.pointName}`;
    } else {
      amaya.pos.set(0, 1.7, 12.2);
      amaya.yaw = 0;
      amaya.battery = 100;
      hudSaveStatus.textContent = 'Pense aux points de sauvegarde [E]';
    }
    amaya.pitch = 0;
    amaya.stamina = 100;
    amaya.maskTimeLeft = MASK_MAX_TIME;
    amaya.maskCooldown = 0;
    amaya.flashlightOn = true;

    // Charger les dossiers / matériaux spécifiques à cette nuit !
    currentMission = map.loadNightItems(night);
    pendingVictoryTimer = 0;
    weaponCooldown = 0;
    selectedWeapon = 0;
    selectWeapon(0);

    const savedIds = saveData ? saveData.collectedIds : [];
    collectedCount = 0;
    map.dossiers.forEach((d) => {
      const isGot = savedIds.includes(d.id);
      d.collected = isGot;
      d.mesh.visible = !isGot;
      if (isGot) collectedCount++;
    });

    bossHud.classList.toggle('hidden', night !== 7);
    weaponBar.classList.toggle('hidden', night !== 7);

    animManager = AnimatronicManager.createAll(scene, map, night);
    updateBossUI();

    const nightCfg = AnimatronicManager.getNightConfig(night);
    hudNight.textContent = `NUIT ${night} — ${nightCfg.label}`;
    hudClock.textContent = '12:00 AM';
    updateObjectiveUI();

    if (saveData) {
      showToast(`Sauvegarde chargée (${saveData.pointName}) — ${collectedCount}/${currentMission.items.length} !`, 4.0);
    } else if (night === 7) {
      showToast('NUIT 7 FINALE : Sprint Rap est là ! Utilise Pistolet à eau [1], Scie [2] et Pelle [3] avec [R] !', 5.5);
    } else {
      showToast(`NUIT ${night} : ${currentMission.subtitle} (${currentMission.items.length} à trouver) !`, 4.8);
    }
  }

  function startNight(night, saveData) {
    titleShowcase.group.visible = false;
    SoundEngine.startAmbience();
    SoundEngine.setAmbienceVolume(0.08);
    resetLevel(night, saveData || null);

    titleScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    victoryScreen.classList.add('hidden');
    hud.classList.remove('hidden');
    crosshair.classList.remove('hidden');

    gameState = 'playing';
    syncTouchControlsVisibility();
    requestLock();
  }

  function requestLock() {
    if (isTouchDevice || touchControlsEnabled) return;
    if (renderer.domElement.requestPointerLock) {
      renderer.domElement.requestPointerLock();
    }
  }

  function triggerJumpscare(anim) {
    if (gameState !== 'playing') return;
    gameState = 'jumpscare';
    mapOpen = false;
    camsOpen = false;
    cctvLight.intensity = 0;
    mapOverlay.classList.add('hidden');
    cameraMonitor.classList.add('hidden');
    interactPrompt.classList.add('hidden');
    dossierPopup.classList.add('hidden');
    lockerOverlay.classList.add('hidden');
    maskOverlay.classList.remove('wearing');
    amaya.wearingMask = false;
    hud.classList.add('hidden');
    crosshair.classList.add('hidden');

    scareAnim = anim;
    scareTimer = 1.15;
    syncTouchControlsVisibility();
    SoundEngine.playJumpscare();
    if (document.pointerLockElement) document.exitPointerLock();
  }

  function triggerVictory() {
    gameState = 'victory';
    mapOpen = false;
    camsOpen = false;
    cctvLight.intensity = 0;
    mapOverlay.classList.add('hidden');
    cameraMonitor.classList.add('hidden');
    interactPrompt.classList.add('hidden');
    dossierPopup.classList.add('hidden');
    lockerOverlay.classList.add('hidden');
    maskOverlay.classList.remove('wearing');
    hud.classList.add('hidden');
    crosshair.classList.add('hidden');
    dangerVignette.style.opacity = '0';

    SoundEngine.playSixAM();
    SoundEngine.setAmbienceVolume(0.02);
    if (document.pointerLockElement) document.exitPointerLock();

    victoryTitle.textContent = `NUIT ${selectedNight} TERMINÉE !`;
    if (selectedNight < 7) {
      const nextM = NightMissions.get(selectedNight + 1);
      victoryDesc.textContent = `Mission réussie ! Prochaine étape (Nuit ${selectedNight + 1}) : ${nextM.subtitle}.`;
      btnNextNight.classList.remove('hidden');
    } else {
      victoryDesc.textContent = "BRAVO ! Amaya a vaincu Sprint Rap, détruit ses pièges et libéré les âmes des enfants !";
      btnNextNight.classList.add('hidden');
    }
    victoryScreen.classList.remove('hidden');
    syncTouchControlsVisibility();
  }

  // === BOUTONS UI ===
  document.querySelectorAll('.night-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.night-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedNight = parseInt(btn.dataset.night, 10);
      SoundEngine.playClick(true);
    });
  });

  document.getElementById('btn-start').addEventListener('click', () => startNight(selectedNight, null));
  btnContinue.addEventListener('click', () => {
    const saved = readSave();
    if (saved) startNight(saved.night, saved);
  });
  btnLoadSave.addEventListener('click', () => {
    const saved = readSave();
    if (saved) startNight(saved.night, saved);
  });
  document.getElementById('btn-resume').addEventListener('click', () => {
    pauseScreen.classList.add('hidden');
    gameState = 'playing';
    syncTouchControlsVisibility();
    requestLock();
  });
  document.getElementById('btn-retry').addEventListener('click', () => startNight(selectedNight, null));
  btnNextNight.addEventListener('click', () => startNight(Math.min(7, selectedNight + 1), null));

  document.getElementById('btn-toggle-cams').addEventListener('click', (e) => {
    e.stopPropagation();
    toggleCameras();
  });
  document.getElementById('btn-close-cams').addEventListener('click', (e) => {
    e.stopPropagation();
    toggleCameras();
  });
  document.getElementById('btn-toggle-map').addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMap();
  });
  cctvButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectCamera(parseInt(btn.dataset.cam, 10));
    });
  });

  function goToMenu() {
    titleShowcase.group.visible = true;
    gameState = 'title';
    camsOpen = false;
    mapOpen = false;
    cctvLight.intensity = 0;
    pauseScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    victoryScreen.classList.add('hidden');
    hud.classList.add('hidden');
    crosshair.classList.add('hidden');
    mapOverlay.classList.add('hidden');
    cameraMonitor.classList.add('hidden');
    lockerOverlay.classList.add('hidden');
    jumpscareOverlay.classList.add('hidden');
    maskOverlay.classList.remove('wearing');
    titleScreen.classList.remove('hidden');
    syncTouchControlsVisibility();
    refreshSaveButtons();
    SoundEngine.setAmbienceVolume(0.03);
  }

  document.getElementById('btn-menu').addEventListener('click', goToMenu);
  document.getElementById('btn-gameover-menu').addEventListener('click', goToMenu);
  document.getElementById('btn-victory-menu').addEventListener('click', goToMenu);

  // Pointer Lock
  document.addEventListener('pointerlockchange', () => {
    const locked = document.pointerLockElement === renderer.domElement;
    if (!locked && gameState === 'playing' && !mapOpen && !camsOpen && !gamepadConnected) {
      gameState = 'paused';
      pauseScreen.classList.remove('hidden');
    }
  });

  // Souris
  document.addEventListener('mousemove', (e) => {
    if (gameState !== 'playing' || mapOpen || camsOpen) return;
    if (document.pointerLockElement !== renderer.domElement) return;
    const sens = 0.0022;
    amaya.yaw -= e.movementX * sens;
    amaya.pitch = Math.max(-1.25, Math.min(1.25, amaya.pitch - e.movementY * sens));
  });

  window.addEventListener('contextmenu', (e) => e.preventDefault());

  renderer.domElement.addEventListener('mousedown', (e) => {
    if (gameState !== 'playing' || mapOpen || camsOpen) return;
    if (document.pointerLockElement !== renderer.domElement) {
      requestLock();
      return;
    }
    if (e.button === 0 && !amaya.wearingMask && !amaya.isHiding) {
      toggleFlashlight();
    } else if (e.button === 2 && !amaya.isHiding) {
      setMask(!amaya.wearingMask);
    }
  });

  function toggleFlashlight() {
    if (amaya.battery <= 1 && !amaya.flashlightOn) {
      showToast("Batterie vide ! Attends qu'elle se recharge.", 2.0);
      return;
    }
    amaya.flashlightOn = !amaya.flashlightOn;
    SoundEngine.playClick(amaya.flashlightOn);
  }

  // Clavier
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Tab' || e.code === 'KeyM') {
      if (e.code === 'Tab') e.preventDefault();
      if (gameState === 'playing') toggleMap();
      return;
    }
    if (e.code === 'KeyV') {
      if (gameState === 'playing') toggleCameras();
      return;
    }
    if (camsOpen && gameState === 'playing') {
      if (e.code === 'ArrowLeft') {
        selectCamera((currentCamIdx + map.securityCameras.length - 1) % map.securityCameras.length);
        return;
      }
      if (e.code === 'ArrowRight') {
        selectCamera((currentCamIdx + 1) % map.securityCameras.length);
        return;
      }
    }
    if (e.code === 'Space') {
      e.preventDefault();
      if (gameState === 'playing' && !mapOpen && !camsOpen && !amaya.isHiding && !keys['Space']) {
        setMask(!amaya.wearingMask);
      }
      keys['Space'] = true;
      return;
    }
    if (e.code === 'KeyF' && gameState === 'playing' && !mapOpen && !camsOpen && !amaya.wearingMask && !amaya.isHiding) {
      toggleFlashlight();
      return;
    }
    if (e.code === 'KeyE' && !keys['KeyE']) {
      interactJustPressed = true;
    }
    if (selectedNight === 7 && gameState === 'playing') {
      if (e.code === 'Digit1') selectWeapon(0);
      if (e.code === 'Digit2') selectWeapon(1);
      if (e.code === 'Digit3') selectWeapon(2);
      if ((e.code === 'KeyR' || e.code === 'KeyQ') && !keys[e.code]) useSelectedWeapon();
    }
    keys[e.code] = true;
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  window.addEventListener('resize', () => {
    const aspect = window.innerWidth / window.innerHeight;
    playerCamera.aspect = aspect;
    playerCamera.updateProjectionMatrix();
    cctvCamera.aspect = aspect;
    cctvCamera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // === DESSIN DE LA CARTE D'AMAYA ===
  function drawMap(time) {
    const w = radarCanvas.width;
    const h = radarCanvas.height;
    radarCtx.clearRect(0, 0, w, h);

    const pad = 28;
    const sx = (w - pad * 2) / 40;
    const sz = (h - pad * 2) / 36;
    const toX = (x) => pad + (x + 20) * sx;
    const toY = (z) => pad + (z + 18) * sz;

    radarCtx.strokeStyle = 'rgba(6, 214, 160, 0.1)';
    radarCtx.lineWidth = 1;
    for (let x = -20; x <= 20; x += 5) {
      radarCtx.beginPath(); radarCtx.moveTo(toX(x), toY(-18)); radarCtx.lineTo(toX(x), toY(18)); radarCtx.stroke();
    }
    for (let z = -18; z <= 18; z += 4) {
      radarCtx.beginPath(); radarCtx.moveTo(toX(-20), toY(z)); radarCtx.lineTo(toX(20), toY(z)); radarCtx.stroke();
    }

    radarCtx.strokeStyle = '#06d6a0';
    radarCtx.lineWidth = 2.5;
    map.walls2D.forEach((wl) => {
      radarCtx.beginPath(); radarCtx.moveTo(toX(wl.x1), toY(wl.z1)); radarCtx.lineTo(toX(wl.x2), toY(wl.z2)); radarCtx.stroke();
    });

    radarCtx.fillStyle = 'rgba(6, 214, 160, 0.52)';
    radarCtx.font = '10px Courier New';
    radarCtx.textAlign = 'center';
    radarCtx.fillText('SCÈNE DE JAZZY', toX(0), toY(-14.5));
    radarCtx.fillText('SALLE À MANGER', toX(0), toY(-2));
    radarCtx.fillText("BUREAU D'AMAYA", toX(0), toY(13));
    radarCtx.fillText('ARCADE', toX(-15), toY(3));
    radarCtx.fillText('BACKSTAGE', toX(-15), toY(-12));
    radarCtx.fillText('CUISINE GRAVY', toX(15), toY(-2));

    // Cachettes (losanges bleu clair)
    map.lockers.forEach((l) => {
      radarCtx.fillStyle = '#a8dadc';
      radarCtx.fillRect(toX(l.position.x) - 3, toY(l.position.z) - 3, 6, 6);
    });

    // Points de sauvegarde (carrés verts)
    map.savePoints.forEach((sp) => {
      radarCtx.fillStyle = '#06d6a0';
      radarCtx.fillRect(toX(sp.position.x) - 4, toY(sp.position.z) - 4, 8, 8);
    });

    // Dossiers Top Secret
    map.dossiers.forEach((d) => {
      if (d.collected) return;
      const dx = toX(d.position.x);
      const dy = toY(d.position.z);
      radarCtx.fillStyle = '#ffd166';
      radarCtx.beginPath(); radarCtx.arc(dx, dy, 5.5, 0, Math.PI * 2); radarCtx.fill();
      const pulse = (Math.sin(time * 6) + 1) * 4;
      radarCtx.strokeStyle = 'rgba(255, 209, 102, 0.55)';
      radarCtx.lineWidth = 1.5;
      radarCtx.beginPath(); radarCtx.arc(dx, dy, 6.5 + pulse, 0, Math.PI * 2); radarCtx.stroke();
    });

    // Animatroniques
    if (animManager) {
      const pingAlpha = 0.4 + 0.6 * Math.abs(Math.sin(time * 2.5));
      animManager.list.forEach((a) => {
        radarCtx.fillStyle = `rgba(255, 42, 75, ${pingAlpha})`;
        radarCtx.beginPath(); radarCtx.arc(toX(a.mesh.position.x), toY(a.mesh.position.z), 5.5, 0, Math.PI * 2); radarCtx.fill();
      });
    }

    // Amaya
    const px = toX(amaya.pos.x);
    const py = toY(amaya.pos.z);
    const dirX = -Math.sin(amaya.yaw);
    const dirZ = -Math.cos(amaya.yaw);
    radarCtx.strokeStyle = 'rgba(76, 201, 240, 0.5)';
    radarCtx.lineWidth = 2;
    radarCtx.beginPath(); radarCtx.moveTo(px, py); radarCtx.lineTo(px + dirX * 22, py + dirZ * 22); radarCtx.stroke();
    radarCtx.fillStyle = '#4cc9f0';
    radarCtx.beginPath(); radarCtx.arc(px, py, 5, 0, Math.PI * 2); radarCtx.fill();
  }

  // === MISE À JOUR CAMÉRAS CCTV ===
  function updateCCTV(time) {
    const camDef = map.securityCameras[currentCamIdx];
    cctvCamera.position.copy(camDef.pos);
    // Léger balayage horizontal automatique façon vraie caméra de sécurité
    const panX = Math.sin(time * 0.55) * 2.2;
    cctvCamera.lookAt(camDef.lookAt.x + panX, camDef.lookAt.y, camDef.lookAt.z);

    // Détection en direct des animatroniques par salle
    if (animManager) {
      const roomPresence = {};
      animManager.list.forEach((a) => {
        const room = map.getRoomName(a.mesh.position.x, a.mesh.position.z);
        if (!roomPresence[room]) roomPresence[room] = [];
        roomPresence[room].push(a.spec.shortName);
      });

      cctvButtons.forEach((b) => {
        const cIdx = parseInt(b.dataset.cam, 10);
        const rName = map.securityCameras[cIdx].roomMatch;
        b.classList.toggle('has-anim', !!(roomPresence[rName] && roomPresence[rName].length));
      });

      const here = roomPresence[camDef.roomMatch] || [];
      if (here.length > 0) {
        cctvDetected.textContent = `⚠ DÉTECTÉ ICI : ${here.join(', ')}`;
        cctvDetected.classList.add('alert');
      } else {
        cctvDetected.textContent = 'ZONE CALME — AUCUN ANIMATRONIQUE';
        cctvDetected.classList.remove('alert');
      }
    }
  }

  // === BOUCLE PRINCIPALE ===
  let lastTime = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const elapsedSec = now / 1000;

    const padInput = pollGamepad(dt);
    map.updateEnvironment(elapsedSec);

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastMsg.classList.add('hidden');
    }
    if (dossierPopupTimer > 0) {
      dossierPopupTimer -= dt;
      if (dossierPopupTimer <= 0) dossierPopup.classList.add('hidden');
    }

    // Menu Titre 3D FNAF (les 4 vrais animatroniques 3D sur la scène)
    if (gameState === 'title') {
      titleShowcase.update(elapsedSec);
      playerCamera.position.set(Math.sin(elapsedSec * 0.25) * 1.6, 2.35, -9.8 + Math.cos(elapsedSec * 0.2) * 0.5);
      playerCamera.lookAt(0, 2.15, -15.0);
      flashlight.intensity = Math.sin(elapsedSec * 19) > 0.92 ? 0.6 : 2.6;
      renderer.render(scene, playerCamera);
      return;
    }

    // Jumpscare 3D temps réel (le modèle 3D sculpté bondit sur Amaya)
    if (gameState === 'jumpscare' && scareAnim) {
      scareTimer -= dt;
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(playerCamera.quaternion);
      const targetPos = playerCamera.position.clone().addScaledVector(forward, 1.02);
      scareAnim.mesh.position.set(targetPos.x, playerCamera.position.y - 2.28, targetPos.z);
      scareAnim.mesh.lookAt(playerCamera.position.x, scareAnim.mesh.position.y, playerCamera.position.z);
      scareAnim.parts.jaw.rotation.x = 0.52 + Math.sin(elapsedSec * 58) * 0.22;
      scareAnim.parts.headGroup.rotation.z = Math.sin(elapsedSec * 65) * 0.16;
      scareAnim.parts.leftArm.rotation.x = -1.35;
      scareAnim.parts.rightArm.rotation.x = -1.35;

      playerCamera.rotation.z = (Math.random() - 0.5) * 0.22;
      scareLight.intensity = Math.sin(elapsedSec * 50) > 0 ? 5.0 : 1.2;
      renderer.render(scene, playerCamera);

      if (scareTimer <= 0) {
        playerCamera.rotation.z = 0;
        scareLight.intensity = 0;
        gameState = 'gameover';
        refreshSaveButtons();
        gameoverReason.textContent = `${scareAnim.spec.name} a attrapé Amaya !`;
        gameoverScreen.classList.remove('hidden');
      }
      return;
    }

    if (gameState === 'playing') {
      nightElapsed += dt;
      if (weaponCooldown > 0) weaponCooldown = Math.max(0, weaponCooldown - dt);
      if (pendingVictoryTimer > 0) {
        pendingVictoryTimer -= dt;
        if (pendingVictoryTimer <= 0) {
          triggerVictory();
          return;
        }
      }

      const totalItems = currentMission ? Math.max(1, currentMission.items.length) : 4;
      const hourProgress = Math.min(5.9, (collectedCount / totalItems) * 5.0 + nightElapsed / 75);
      const hr = Math.floor(hourProgress);
      hudClock.textContent = hr === 0 ? '12:00 AM' : `${hr}:00 AM`;

      const drainScale = animManager ? animManager.diff.drainScale : 1;

      // Gestion du masque : 30 secondes max d'utilisation, puis 5 secondes d'attente obligatoire
      if (amaya.wearingMask) {
        amaya.maskTimeLeft = Math.max(0, amaya.maskTimeLeft - dt);
        SoundEngine.playMaskBreath(dt);
        maskAirBar.style.width = `${(amaya.maskTimeLeft / MASK_MAX_TIME) * 100}%`;
        if (maskValEl) maskValEl.textContent = `${Math.ceil(amaya.maskTimeLeft)}s`;
        if (maskStatusText) {
          maskStatusText.textContent = `MASQUE ACTIF (${amaya.maskTimeLeft.toFixed(1)}s) — PROTÉGÉE DE TOUS LES ANIMATRONIQUES [ESPACE / B]`;
        }
        if (amaya.maskTimeLeft <= 0) {
          setMask(false);
          showToast('Durée du masque écoulée (30s) ! Attends 5 secondes avant de le remettre.', 3.0);
        }
      } else if (amaya.maskCooldown > 0) {
        amaya.maskCooldown = Math.max(0, amaya.maskCooldown - dt);
        const pct = ((MASK_COOLDOWN_TIME - amaya.maskCooldown) / MASK_COOLDOWN_TIME) * 100;
        maskAirBar.style.width = `${pct}%`;
        if (maskValEl) maskValEl.textContent = `-${amaya.maskCooldown.toFixed(1)}s`;
        if (amaya.maskCooldown <= 0) {
          amaya.maskTimeLeft = MASK_MAX_TIME;
          showToast('Masque prêt ! (30s disponibles)', 1.8);
        }
      } else {
        maskAirBar.style.width = '100%';
        if (maskValEl) maskValEl.textContent = '30s';
      }

      // Déplacement d'Amaya (Clavier + Manette + Tactile Téléphone)
      let isMoving = false;
      let isSprinting = false;

      if (!mapOpen && !camsOpen && !amaya.isHiding) {
        const kbForward = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
        const kbRight = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);

        const moveForward = Math.max(-1, Math.min(1, kbForward + padInput.moveY + touchState.moveY));
        const moveRight = Math.max(-1, Math.min(1, kbRight + padInput.moveX + touchState.moveX));

        if (Math.abs(moveForward) > 0.05 || Math.abs(moveRight) > 0.05) {
          isMoving = true;
          const wantsSprint = !amaya.wearingMask && (keys['ShiftLeft'] || keys['ShiftRight'] || padInput.sprint || touchState.sprint) && amaya.stamina > 8;
          isSprinting = wantsSprint;
          const speed = amaya.wearingMask ? 1.5 : isSprinting ? 6.4 : 3.8;

          const sinY = Math.sin(amaya.yaw);
          const cosY = Math.cos(amaya.yaw);
          let vx = -sinY * moveForward + cosY * moveRight;
          let vz = -cosY * moveForward - sinY * moveRight;
          const vLen = Math.hypot(vx, vz) || 1;
          vx = (vx / vLen) * speed * dt;
          vz = (vz / vLen) * speed * dt;

          amaya.pos.x += vx;
          amaya.pos.z += vz;
          map.resolveCollision(amaya.pos, 0.42);

          amaya.bobPhase += dt * (isSprinting ? 13 : 8.5);
          amaya.stepTimer -= dt;
          if (amaya.stepTimer <= 0) {
            amaya.stepTimer = isSprinting ? 0.3 : 0.48;
            SoundEngine.playFootstep(isSprinting);
            if (isSprinting && animManager) {
              animManager.alertSound(amaya.pos.x, amaya.pos.z, 13);
            }
          }
        }
      }

      // Endurance
      amaya.stamina = isSprinting ? Math.max(0, amaya.stamina - 24 * dt) : Math.min(100, amaya.stamina + 14 * dt);
      staminaBar.style.width = `${amaya.stamina}%`;

      // Lampe torche (batterie plus exigeante au fil des 7 nuits)
      if (amaya.flashlightOn && !amaya.wearingMask && !amaya.isHiding) {
        amaya.battery = Math.max(0, amaya.battery - 1.9 * drainScale * dt);
        if (amaya.battery <= 0) {
          amaya.flashlightOn = false;
          SoundEngine.playClick(false);
          showToast('Lampe éteinte (batterie faible).', 2.2);
        }
      } else {
        amaya.battery = Math.min(100, amaya.battery + 3.6 * dt);
      }
      batteryBar.style.width = `${amaya.battery}%`;
      batteryVal.textContent = `${Math.round(amaya.battery)}%`;

      flashlight.intensity =
        amaya.flashlightOn && !amaya.wearingMask && !amaya.isHiding && !camsOpen
          ? (amaya.battery < 20 && Math.random() < 0.14 ? 0.4 : 3.0)
          : 0;

      // Caméra d'Amaya
      const bobY = isMoving ? Math.sin(amaya.bobPhase) * 0.055 : 0;
      playerCamera.position.set(amaya.pos.x, amaya.pos.y + bobY, amaya.pos.z);
      playerCamera.rotation.order = 'YXZ';
      playerCamera.rotation.y = amaya.yaw;
      playerCamera.rotation.x = amaya.pitch;
      playerCamera.rotation.z = 0;

      hudRoom.textContent = map.getRoomName(amaya.pos.x, amaya.pos.z);

      // === INTERACTIONS : Cachettes, Dossiers, Points de Sauvegarde, Sortie ===
      let promptShown = false;
      crosshair.classList.remove('active');

      if (amaya.isHiding) {
        if (interactJustPressed) {
          amaya.isHiding = false;
          amaya.pos.copy(amaya.currentLocker.exitPosition);
          amaya.currentLocker = null;
          lockerOverlay.classList.add('hidden');
          SoundEngine.playLocker();
        }
      } else if (!mapOpen && !camsOpen) {
        // 1. Dossiers / Matériaux de la nuit
        for (let i = 0; i < map.dossiers.length; i++) {
          const d = map.dossiers[i];
          if (d.collected) continue;
          if (Math.hypot(amaya.pos.x - d.position.x, amaya.pos.z - d.position.z) < 2.4) {
            promptShown = true;
            crosshair.classList.add('active');
            interactText.textContent = `Prendre : ${d.title}`;
            if (interactJustPressed) {
              d.collected = true;
              d.mesh.visible = false;
              collectedCount++;
              SoundEngine.playDossierPickup();
              updateObjectiveUI();
              showDossierPopup(d.title, d.body);
              // Fin de nuit automatique dès que tous les dossiers/matériaux de la nuit sont trouvés !
              if (currentMission && !currentMission.isBossNight && collectedCount >= currentMission.items.length) {
                pendingVictoryTimer = 2.6;
                showToast(`✓ TOUS LES ${currentMission.itemLabel.toUpperCase()} TROUVÉS ! Fin de la Nuit ${selectedNight}...`, 3.5);
              }
            }
            break;
          }
        }

        // 2. Points de Sauvegarde
        if (!promptShown) {
          for (let i = 0; i < map.savePoints.length; i++) {
            const sp = map.savePoints[i];
            if (Math.hypot(amaya.pos.x - sp.position.x, amaya.pos.z - sp.position.z) < 2.3) {
              promptShown = true;
              crosshair.classList.add('active');
              interactText.textContent = `Sauvegarder la partie (${sp.name})`;
              if (interactJustPressed) {
                writeSave(sp.name);
                SoundEngine.playSavePoint();
                showToast(`Partie sauvegardée : ${sp.name} (${collectedCount}/5 dossiers) !`, 3.2);
              }
              break;
            }
          }
        }

        // 3. Cachettes (Casiers)
        if (!promptShown) {
          for (let i = 0; i < map.lockers.length; i++) {
            const l = map.lockers[i];
            if (Math.hypot(amaya.pos.x - l.position.x, amaya.pos.z - l.position.z) < 2.3) {
              promptShown = true;
              crosshair.classList.add('active');
              interactText.textContent = `Se cacher (${l.name})`;
              if (interactJustPressed) {
                amaya.isHiding = true;
                amaya.currentLocker = l;
                amaya.flashlightOn = false;
                if (amaya.wearingMask) setMask(false);
                amaya.pos.set(l.position.x, 1.55, l.position.z);
                amaya.yaw = l.lookYaw + Math.PI;
                amaya.pitch = 0;
                lockerOverlay.classList.remove('hidden');
                SoundEngine.playLocker();
              }
              break;
            }
          }
        }

        // 4. Terminal du Bureau (info mission)
        if (!promptShown && currentMission && !currentMission.isBossNight) {
          const term = map.exitTerminal;
          if (Math.hypot(amaya.pos.x - term.position.x, amaya.pos.z - term.position.z) < 2.4) {
            promptShown = true;
            crosshair.classList.add('active');
            interactText.textContent = `Mission Nuit ${selectedNight} : ${collectedCount}/${currentMission.items.length} (${currentMission.subtitle})`;
          }
        }
      }

      interactPrompt.classList.toggle('hidden', !promptShown);

      // Mise à jour des 4 animatroniques
      if (animManager && gameState === 'playing') {
        const playerForward = { x: -Math.sin(amaya.yaw), z: -Math.cos(amaya.yaw) };
        const minDist = animManager.update(
          dt,
          amaya.pos,
          playerForward,
          amaya.flashlightOn && !amaya.wearingMask && !amaya.isHiding,
          amaya.wearingMask,
          amaya.isHiding,
          isMoving,
          triggerJumpscare,
          (trappedAnim) => {
            SoundEngine.playDossierPickup();
            updateBossUI();
            showToast(`⛏️ ${trappedAnim.spec.shortName} est tombé dans ton trou piégé (${trappedAnim.hp}/${trappedAnim.maxHp} PV) !`, 3.0);
          },
          () => {
            pendingVictoryTimer = 1.8;
            showToast('🎉 SPRINT RAP EST VAINCU ! Les enfants sont libérés !', 4.0);
          }
        );
        const danger = Math.max(0, Math.min(1, 1 - (minDist - 2.0) / 9.5));
        dangerVignette.style.opacity = (danger * 0.85).toFixed(2);
        SoundEngine.playHeartbeat(danger, dt);
      }

      // Choix caméra active (CCTV en direct OU yeux d'Amaya)
      const activeCam = camsOpen ? cctvCamera : playerCamera;
      if (camsOpen) updateCCTV(elapsedSec);
      if (mapOpen) drawMap(elapsedSec);

      renderer.render(scene, activeCam);
    } else {
      renderer.render(scene, playerCamera);
    }

    interactJustPressed = false;
  }

  requestAnimationFrame(animate);
})();
