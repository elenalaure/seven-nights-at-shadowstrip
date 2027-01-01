// Moteur principal — SEVEN NIGHTS AT SHADOWSTRIP (Vue 1ère personne d'Amaya)
(function () {
  const SAVE_KEY = 'seven_nights_at_shadowstrip_save_v1';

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
  const dangerVignette = document.getElementById('danger-vignette');
  const mapOverlay = document.getElementById('map-overlay');
  const radarCanvas = document.getElementById('radar-canvas');
  const radarCtx = radarCanvas.getContext('2d');
  const toastMsg = document.getElementById('toast-msg');
  const dossierPopup = document.getElementById('dossier-popup');
  const dossierTitle = document.getElementById('dossier-title');
  const dossierBody = document.getElementById('dossier-body');

  const hudNight = document.getElementById('hud-night');
  const hudRoom = document.getElementById('hud-room');
  const hudObjective = document.getElementById('hud-objective');
  const hudClock = document.getElementById('hud-clock');
  const hudSaveStatus = document.getElementById('hud-save-status');
  const batteryBar = document.getElementById('battery-bar');
  const batteryVal = document.getElementById('battery-val');
  const staminaBar = document.getElementById('stamina-bar');
  const maskAirBar = document.getElementById('mask-air-bar');
  const gameoverReason = document.getElementById('gameover-reason');
  const victoryTitle = document.getElementById('victory-title');
  const victoryDesc = document.getElementById('victory-desc');
  const btnContinue = document.getElementById('btn-continue');
  const btnLoadSave = document.getElementById('btn-load-save');
  const btnNextNight = document.getElementById('btn-next-night');

  // === THREE.JS SCÈNE ===
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030306);
  scene.fog = new THREE.FogExp2(0x040408, 0.082);

  const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 60);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Lampe torche d'Amaya
  const flashlight = new THREE.SpotLight(0xfff4d6, 2.8, 22, Math.PI / 5.2, 0.45, 1.3);
  const flashlightTarget = new THREE.Object3D();
  flashlightTarget.position.set(0, 0, -1);
  camera.add(flashlight);
  camera.add(flashlightTarget);
  flashlight.target = flashlightTarget;

  const playerAura = new THREE.PointLight(0x283655, 0.45, 4.5);
  camera.add(playerAura);

  const scareLight = new THREE.PointLight(0xff1e38, 0, 6);
  camera.add(scareLight);
  scene.add(camera);

  const map = PizzeriaMap.build(scene);

  // === ÉTAT DU JEU ===
  let selectedNight = 1;
  let gameState = 'title'; // title, playing, paused, jumpscare, gameover, victory
  let animManager = null;

  const amaya = {
    pos: new THREE.Vector3(0, 1.7, 12.2),
    yaw: 0,
    pitch: 0,
    battery: 100,
    stamina: 100,
    maskAir: 100,
    flashlightOn: true,
    wearingMask: false,
    bobPhase: 0,
    stepTimer: 0
  };

  let mapOpen = false;
  let nightElapsed = 0;
  let collectedCount = 0;
  let toastTimer = 0;
  let dossierPopupTimer = 0;

  let scareAnim = null;
  let scareTimer = 0;

  const keys = {};
  let eJustPressed = false;

  // === SYSTÈME DE SAUVEGARDE (localStorage) ===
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
      pointName: pointName,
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
      // ignore storage errors
    }
  }

  function refreshSaveButtons() {
    const saved = readSave();
    if (saved) {
      btnContinue.classList.remove('hidden');
      btnContinue.textContent = `CHARGER SAUVEGARDE (NUIT ${saved.night} - ${saved.collectedIds.length}/5)`;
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
    if (collectedCount < 5) {
      hudObjective.classList.remove('done');
      hudObjective.innerHTML = `Dossiers Top Secret : <span id="hud-file-count">${collectedCount}/5</span>`;
    } else {
      hudObjective.classList.add('done');
      hudObjective.innerHTML = "⚡ Tous les dossiers récupérés ! Retourne au <b>BUREAU D'ENTRÉE</b> [E] !";
    }
  }

  function setMask(on) {
    if (on && amaya.maskAir < 12) {
      showToast('Amaya manque d\'air ! Attends un peu avant de remettre le masque.', 2.2);
      return;
    }
    amaya.wearingMask = on;
    maskOverlay.classList.toggle('wearing', on);
    SoundEngine.playMaskToggle(on);
    if (on) {
      amaya.flashlightOn = false;
    }
  }

  function resetLevel(night, saveData) {
    if (animManager) {
      animManager.dispose();
      animManager = null;
    }
    selectedNight = night;
    nightElapsed = 0;
    mapOpen = false;
    mapOverlay.classList.add('hidden');
    interactPrompt.classList.add('hidden');
    dossierPopup.classList.add('hidden');
    dangerVignette.style.opacity = '0';
    scareLight.intensity = 0;
    amaya.wearingMask = false;
    maskOverlay.classList.remove('wearing');

    // Position d'Amaya (depuis sauvegarde ou Bureau d'Entrée)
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
    amaya.maskAir = 100;
    amaya.flashlightOn = true;

    // Reset dossiers Top Secret
    const savedIds = saveData ? saveData.collectedIds : [];
    collectedCount = 0;
    map.dossiers.forEach((d) => {
      const isGot = savedIds.includes(d.id);
      d.collected = isGot;
      d.mesh.visible = !isGot;
      if (isGot) collectedCount++;
    });

    // Terminal de sortie
    const ready = collectedCount >= 5;
    map.exitTerminal.ledMat.color.setHex(ready ? 0x06d6a0 : 0xff2a4b);
    map.exitTerminal.ledMat.emissive.setHex(ready ? 0x06d6a0 : 0xff2a4b);

    // Création des 4 animatroniques (Shadowstrip, Jazzy, Buddy, Gravy)
    animManager = AnimatronicManager.createAll(scene, map, night);

    hudNight.textContent = `NUIT ${night}`;
    hudClock.textContent = '12:00 AM';
    updateObjectiveUI();

    if (saveData) {
      showToast(`Sauvegarde chargée (${saveData.pointName}) — ${collectedCount}/5 dossiers !`, 4.0);
    } else {
      showToast(`NUIT ${night} — Trouve les 5 dossiers Top Secret sans te faire attraper !`, 4.5);
    }
  }

  function startNight(night, saveData) {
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
    requestLock();
  }

  function requestLock() {
    if (renderer.domElement.requestPointerLock) {
      renderer.domElement.requestPointerLock();
    }
  }

  function triggerJumpscare(anim) {
    if (gameState !== 'playing') return;
    gameState = 'jumpscare';
    mapOpen = false;
    mapOverlay.classList.add('hidden');
    interactPrompt.classList.add('hidden');
    dossierPopup.classList.add('hidden');
    maskOverlay.classList.remove('wearing');
    amaya.wearingMask = false;
    hud.classList.add('hidden');
    crosshair.classList.add('hidden');

    scareAnim = anim;
    scareTimer = 1.15;
    SoundEngine.playJumpscare();
    if (document.pointerLockElement) document.exitPointerLock();
  }

  function triggerVictory() {
    gameState = 'victory';
    mapOpen = false;
    mapOverlay.classList.add('hidden');
    interactPrompt.classList.add('hidden');
    dossierPopup.classList.add('hidden');
    maskOverlay.classList.remove('wearing');
    hud.classList.add('hidden');
    crosshair.classList.add('hidden');
    dangerVignette.style.opacity = '0';

    SoundEngine.playSixAM();
    SoundEngine.setAmbienceVolume(0.02);
    if (document.pointerLockElement) document.exitPointerLock();

    victoryTitle.textContent = `NUIT ${selectedNight} SURVÉCUE !`;
    if (selectedNight < 7) {
      victoryDesc.textContent = "Amaya a récupéré les 5 dossiers Top Secret ! Prête pour la nuit suivante ?";
      btnNextNight.classList.remove('hidden');
    } else {
      victoryDesc.textContent = "BRAVO ! Amaya a survécu aux 7 nuits de Seven Nights at Shadowstrip !";
      btnNextNight.classList.add('hidden');
    }
    victoryScreen.classList.remove('hidden');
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
    requestLock();
  });
  document.getElementById('btn-retry').addEventListener('click', () => startNight(selectedNight, null));
  btnNextNight.addEventListener('click', () => startNight(Math.min(7, selectedNight + 1), null));

  function goToMenu() {
    gameState = 'title';
    pauseScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    victoryScreen.classList.add('hidden');
    hud.classList.add('hidden');
    crosshair.classList.add('hidden');
    mapOverlay.classList.add('hidden');
    maskOverlay.classList.remove('wearing');
    titleScreen.classList.remove('hidden');
    refreshSaveButtons();
    SoundEngine.setAmbienceVolume(0.03);
  }

  document.getElementById('btn-menu').addEventListener('click', goToMenu);
  document.getElementById('btn-gameover-menu').addEventListener('click', goToMenu);
  document.getElementById('btn-victory-menu').addEventListener('click', goToMenu);

  // Pointer Lock
  document.addEventListener('pointerlockchange', () => {
    const locked = document.pointerLockElement === renderer.domElement;
    if (!locked && gameState === 'playing' && !mapOpen) {
      gameState = 'paused';
      pauseScreen.classList.remove('hidden');
    }
  });

  // Souris (Regarder + Clic gauche Lampe + Clic droit Masque)
  document.addEventListener('mousemove', (e) => {
    if (gameState !== 'playing' || mapOpen) return;
    if (document.pointerLockElement !== renderer.domElement) return;
    const sens = 0.0022;
    amaya.yaw -= e.movementX * sens;
    amaya.pitch = Math.max(-1.25, Math.min(1.25, amaya.pitch - e.movementY * sens));
  });

  window.addEventListener('contextmenu', (e) => e.preventDefault());

  renderer.domElement.addEventListener('mousedown', (e) => {
    if (gameState !== 'playing') return;
    if (document.pointerLockElement !== renderer.domElement && !mapOpen) {
      requestLock();
      return;
    }
    if (mapOpen) return;
    if (e.button === 0 && !amaya.wearingMask) {
      toggleFlashlight();
    } else if (e.button === 2) {
      setMask(!amaya.wearingMask);
    }
  });

  function toggleFlashlight() {
    if (amaya.battery <= 1 && !amaya.flashlightOn) {
      showToast("Batterie vide ! Attends qu'elle se recharge.", 2.2);
      return;
    }
    amaya.flashlightOn = !amaya.flashlightOn;
    SoundEngine.playClick(amaya.flashlightOn);
  }

  function toggleMap() {
    mapOpen = !mapOpen;
    SoundEngine.playClick(mapOpen);
    mapOverlay.classList.toggle('hidden', !mapOpen);
    if (!mapOpen) requestLock();
  }

  // Clavier
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Tab' || e.code === 'KeyM') {
      if (e.code === 'Tab') e.preventDefault();
      if (gameState === 'playing') toggleMap();
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      if (gameState === 'playing' && !mapOpen && !keys['Space']) {
        setMask(!amaya.wearingMask);
      }
      keys['Space'] = true;
      return;
    }
    if (e.code === 'KeyF' && gameState === 'playing' && !mapOpen && !amaya.wearingMask) {
      toggleFlashlight();
      return;
    }
    if (e.code === 'KeyE' && !keys['KeyE']) {
      eJustPressed = true;
    }
    keys[e.code] = true;
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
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

    // Grille
    radarCtx.strokeStyle = 'rgba(6, 214, 160, 0.1)';
    radarCtx.lineWidth = 1;
    for (let x = -20; x <= 20; x += 5) {
      radarCtx.beginPath(); radarCtx.moveTo(toX(x), toY(-18)); radarCtx.lineTo(toX(x), toY(18)); radarCtx.stroke();
    }
    for (let z = -18; z <= 18; z += 4) {
      radarCtx.beginPath(); radarCtx.moveTo(toX(-20), toY(z)); radarCtx.lineTo(toX(20), toY(z)); radarCtx.stroke();
    }

    // Murs
    radarCtx.strokeStyle = '#06d6a0';
    radarCtx.lineWidth = 2.5;
    map.walls2D.forEach((wl) => {
      radarCtx.beginPath(); radarCtx.moveTo(toX(wl.x1), toY(wl.z1)); radarCtx.lineTo(toX(wl.x2), toY(wl.z2)); radarCtx.stroke();
    });

    // Noms des salles
    radarCtx.fillStyle = 'rgba(6, 214, 160, 0.52)';
    radarCtx.font = '10px Courier New';
    radarCtx.textAlign = 'center';
    radarCtx.fillText('SCÈNE DE JAZZY', toX(0), toY(-14.5));
    radarCtx.fillText('SALLE À MANGER', toX(0), toY(-2));
    radarCtx.fillText("BUREAU D'AMAYA", toX(0), toY(13));
    radarCtx.fillText('ARCADE', toX(-15), toY(3));
    radarCtx.fillText('BACKSTAGE', toX(-15), toY(-12));
    radarCtx.fillText('CUISINE GRAVY', toX(15), toY(-2));

    // Points de sauvegarde (carrés verts)
    map.savePoints.forEach((sp) => {
      radarCtx.fillStyle = '#06d6a0';
      radarCtx.fillRect(toX(sp.position.x) - 4, toY(sp.position.z) - 4, 8, 8);
    });

    // Dossiers Top Secret restants (points dorés pulsants)
    map.dossiers.forEach((d) => {
      if (d.collected) return;
      const dx = toX(d.position.x);
      const dy = toY(d.position.z);
      radarCtx.fillStyle = '#ffd166';
      radarCtx.beginPath();
      radarCtx.arc(dx, dy, 5.5, 0, Math.PI * 2);
      radarCtx.fill();
      const pulse = (Math.sin(time * 6) + 1) * 4;
      radarCtx.strokeStyle = 'rgba(255, 209, 102, 0.55)';
      radarCtx.lineWidth = 1.5;
      radarCtx.beginPath();
      radarCtx.arc(dx, dy, 6.5 + pulse, 0, Math.PI * 2);
      radarCtx.stroke();
    });

    // Animatroniques
    if (animManager) {
      const pingAlpha = 0.35 + 0.65 * Math.abs(Math.sin(time * 2.5));
      animManager.list.forEach((a) => {
        radarCtx.fillStyle = `rgba(255, 42, 75, ${pingAlpha})`;
        radarCtx.beginPath();
        radarCtx.arc(toX(a.mesh.position.x), toY(a.mesh.position.z), 5.5, 0, Math.PI * 2);
        radarCtx.fill();
      });
    }

    // Position d'Amaya + direction
    const px = toX(amaya.pos.x);
    const py = toY(amaya.pos.z);
    const dirX = -Math.sin(amaya.yaw);
    const dirZ = -Math.cos(amaya.yaw);
    radarCtx.strokeStyle = 'rgba(76, 201, 240, 0.5)';
    radarCtx.lineWidth = 2;
    radarCtx.beginPath();
    radarCtx.moveTo(px, py);
    radarCtx.lineTo(px + dirX * 22, py + dirZ * 22);
    radarCtx.stroke();
    radarCtx.fillStyle = '#4cc9f0';
    radarCtx.beginPath();
    radarCtx.arc(px, py, 5, 0, Math.PI * 2);
    radarCtx.fill();
  }

  // === BOUCLE PRINCIPALE ===
  let lastTime = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const elapsedSec = now / 1000;

    map.updateEnvironment(elapsedSec);

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastMsg.classList.add('hidden');
    }
    if (dossierPopupTimer > 0) {
      dossierPopupTimer -= dt;
      if (dossierPopupTimer <= 0) dossierPopup.classList.add('hidden');
    }

    // Caméra lente sur le menu titre
    if (gameState === 'title') {
      camera.position.set(Math.sin(elapsedSec * 0.25) * 3.5, 2.2, -5.5 + Math.cos(elapsedSec * 0.2) * 1.5);
      camera.lookAt(0, 1.5, -15.5);
      flashlight.intensity = 1.4;
      renderer.render(scene, camera);
      return;
    }

    // Séquence Jumpscare 3D
    if (gameState === 'jumpscare' && scareAnim) {
      scareTimer -= dt;
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      const targetPos = camera.position.clone().addScaledVector(forward, 1.05);
      scareAnim.mesh.position.set(targetPos.x, camera.position.y - 2.15, targetPos.z);
      scareAnim.mesh.lookAt(camera.position.x, scareAnim.mesh.position.y, camera.position.z);
      scareAnim.parts.jaw.rotation.x = 0.52 + Math.sin(elapsedSec * 55) * 0.22;
      scareAnim.parts.headGroup.rotation.z = Math.sin(elapsedSec * 65) * 0.18;

      camera.rotation.z = (Math.random() - 0.5) * 0.22;
      scareLight.intensity = Math.sin(elapsedSec * 50) > 0 ? 4.5 : 1.0;

      renderer.render(scene, camera);
      if (scareTimer <= 0) {
        camera.rotation.z = 0;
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

      const hourProgress = Math.min(5.9, collectedCount * 0.95 + nightElapsed / 65);
      const hr = Math.floor(hourProgress);
      hudClock.textContent = hr === 0 ? '12:00 AM' : `${hr}:00 AM`;

      // Gestion du masque (consomme l'air + respiration)
      if (amaya.wearingMask) {
        amaya.maskAir = Math.max(0, amaya.maskAir - 14 * dt);
        SoundEngine.playMaskBreath(dt);
        if (amaya.maskAir <= 0) {
          setMask(false);
          showToast("Amaya a dû retirer son masque pour respirer !", 2.5);
        }
      } else {
        amaya.maskAir = Math.min(100, amaya.maskAir + 18 * dt);
      }
      maskAirBar.style.width = `${amaya.maskAir}%`;

      // Déplacement d'Amaya
      let isMoving = false;
      let isSprinting = false;

      if (!mapOpen) {
        const moveForward = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
        const moveRight = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);

        if (moveForward !== 0 || moveRight !== 0) {
          isMoving = true;
          const wantsSprint = !amaya.wearingMask && (keys['ShiftLeft'] || keys['ShiftRight']) && amaya.stamina > 8;
          isSprinting = wantsSprint;
          const speed = amaya.wearingMask ? 1.5 : isSprinting ? 6.2 : 3.7;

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
            amaya.stepTimer = isSprinting ? 0.3 : 0.5;
            SoundEngine.playFootstep(isSprinting);
            if (isSprinting && animManager) {
              animManager.alertSound(amaya.pos.x, amaya.pos.z, 13);
            }
          }
        }
      }

      // Endurance
      if (isSprinting) {
        amaya.stamina = Math.max(0, amaya.stamina - 24 * dt);
      } else {
        amaya.stamina = Math.min(100, amaya.stamina + 14 * dt);
      }
      staminaBar.style.width = `${amaya.stamina}%`;

      // Lampe torche
      if (amaya.flashlightOn && !amaya.wearingMask) {
        amaya.battery = Math.max(0, amaya.battery - 2.1 * dt);
        if (amaya.battery <= 0) {
          amaya.flashlightOn = false;
          SoundEngine.playClick(false);
          showToast("Lampe éteinte (batterie faible).", 2.4);
        }
      } else {
        amaya.battery = Math.min(100, amaya.battery + 3.5 * dt);
      }
      batteryBar.style.width = `${amaya.battery}%`;
      batteryVal.textContent = `${Math.round(amaya.battery)}%`;

      if (amaya.flashlightOn && !amaya.wearingMask) {
        flashlight.intensity = amaya.battery < 20 && Math.random() < 0.14 ? 0.4 : 2.8;
      } else {
        flashlight.intensity = 0;
      }

      // Caméra (vue à la place d'Amaya)
      const bobY = isMoving ? Math.sin(amaya.bobPhase) * 0.055 : 0;
      camera.position.set(amaya.pos.x, amaya.pos.y + bobY, amaya.pos.z);
      camera.rotation.order = 'YXZ';
      camera.rotation.y = amaya.yaw;
      camera.rotation.x = amaya.pitch;
      camera.rotation.z = 0;

      hudRoom.textContent = map.getRoomName(amaya.pos.x, amaya.pos.z);

      // === INTERACTIONS : Dossiers Top Secret, Points de Sauvegarde, Sortie ===
      let promptShown = false;
      crosshair.classList.remove('active');

      if (!mapOpen) {
        // 1. Dossiers Top Secret
        for (let i = 0; i < map.dossiers.length; i++) {
          const d = map.dossiers[i];
          if (d.collected) continue;
          const dist = Math.hypot(amaya.pos.x - d.position.x, amaya.pos.z - d.position.z);
          if (dist < 2.4) {
            promptShown = true;
            crosshair.classList.add('active');
            interactText.textContent = `Prendre : ${d.title}`;
            if (eJustPressed) {
              d.collected = true;
              d.mesh.visible = false;
              collectedCount++;
              SoundEngine.playDossierPickup();
              updateObjectiveUI();
              showDossierPopup(d.title, d.body);
              if (collectedCount >= 5) {
                map.exitTerminal.ledMat.color.setHex(0x06d6a0);
                map.exitTerminal.ledMat.emissive.setHex(0x06d6a0);
                showToast("5/5 DOSSIERS RÉCUPÉRÉS ! Retourne au Bureau d'Entrée !", 5.0);
              }
            }
            break;
          }
        }

        // 2. Points de Sauvegarde
        if (!promptShown) {
          for (let i = 0; i < map.savePoints.length; i++) {
            const sp = map.savePoints[i];
            const dist = Math.hypot(amaya.pos.x - sp.position.x, amaya.pos.z - sp.position.z);
            if (dist < 2.3) {
              promptShown = true;
              crosshair.classList.add('active');
              interactText.textContent = `Sauvegarder la partie (${sp.name})`;
              if (eJustPressed) {
                writeSave(sp.name);
                SoundEngine.playSavePoint();
                showToast(`Partie sauvegardée : ${sp.name} (${collectedCount}/5 dossiers) !`, 3.2);
              }
              break;
            }
          }
        }

        // 3. Terminal de Sortie au Bureau d'Entrée
        if (!promptShown) {
          const term = map.exitTerminal;
          const dist = Math.hypot(amaya.pos.x - term.position.x, amaya.pos.z - term.position.z);
          if (dist < 2.4) {
            promptShown = true;
            crosshair.classList.add('active');
            if (collectedCount < 5) {
              interactText.textContent = `Sortie verrouillée (${collectedCount}/5 dossiers Top Secret)`;
            } else {
              interactText.textContent = 'QUITTER LA PIZZERIA (Terminer la nuit)';
              if (eJustPressed) {
                triggerVictory();
              }
            }
          }
        }
      }

      interactPrompt.classList.toggle('hidden', !promptShown);

      // Mise à jour des 4 animatroniques
      if (animManager && gameState === 'playing') {
        const minDist = animManager.update(
          dt,
          amaya.pos,
          amaya.flashlightOn && !amaya.wearingMask,
          amaya.wearingMask,
          isMoving,
          triggerJumpscare
        );
        const danger = Math.max(0, Math.min(1, 1 - (minDist - 2.0) / 9.5));
        dangerVignette.style.opacity = (danger * 0.85).toFixed(2);
        SoundEngine.playHeartbeat(danger, dt);
      }

      if (mapOpen) {
        drawMap(elapsedSec);
      }
    }

    eJustPressed = false;
    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
})();
