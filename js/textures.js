// Générateur de textures procédurales pour Seven Nights at Shadowstrip
window.TextureFactory = (function () {
  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function createCheckerFloor() {
    const c = makeCanvas(256, 256);
    const g = c.getContext('2d');
    const size = 64;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const isLight = (x + y) % 2 === 0;
        g.fillStyle = isLight ? '#c8c3b8' : '#18181d';
        g.fillRect(x * size, y * size, size, size);
        g.fillStyle = isLight ? 'rgba(40,35,28,0.12)' : 'rgba(255,255,255,0.03)';
        g.fillRect(x * size + 4, y * size + 4, size - 8, size - 8);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 16);
    return tex;
  }

  function createPizzeriaWall() {
    const c = makeCanvas(256, 256);
    const g = c.getContext('2d');
    g.fillStyle = '#333138';
    g.fillRect(0, 0, 256, 136);
    g.fillStyle = '#201e24';
    g.fillRect(0, 168, 256, 88);
    g.fillStyle = '#8b1e2d';
    g.fillRect(0, 132, 256, 8);
    g.fillRect(0, 164, 256, 8);

    const sq = 16;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 16; col++) {
        g.fillStyle = (row + col) % 2 === 0 ? '#dcd7cc' : '#15151a';
        g.fillRect(col * sq, 140 + row * 12, sq, 12);
      }
    }
    g.fillStyle = 'rgba(0,0,0,0.18)';
    for (let i = 0; i < 40; i++) {
      g.fillRect(Math.random() * 256, Math.random() * 256, 6 + Math.random() * 14, 3 + Math.random() * 10);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(2, 1);
    return tex;
  }

  function createCeiling() {
    const c = makeCanvas(256, 256);
    const g = c.getContext('2d');
    g.fillStyle = '#141318';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#26242d';
    g.lineWidth = 4;
    for (let i = 0; i <= 256; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 16);
    return tex;
  }

  function createWood() {
    const c = makeCanvas(256, 256);
    const g = c.getContext('2d');
    g.fillStyle = '#4a2c1a';
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      g.fillStyle = y % 64 === 0 ? 'rgba(0,0,0,0.14)' : 'rgba(255,210,160,0.05)';
      g.fillRect(0, y, 256, 30);
      g.fillStyle = '#2b170c';
      g.fillRect(0, y + 30, 256, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  // Texture peluche tigrée orange & rayures marron pour Shadowstrip
  function createTabbyFur() {
    const c = makeCanvas(256, 256);
    const g = c.getContext('2d');
    g.fillStyle = '#d49543';
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#5e3819';
    for (let y = 14; y < 256; y += 34) {
      g.beginPath();
      g.moveTo(0, y);
      g.quadraticCurveTo(64, y + 10, 128, y - 4);
      g.quadraticCurveTo(192, y + 12, 256, y);
      g.lineTo(256, y + 12);
      g.quadraticCurveTo(192, y + 22, 128, y + 8);
      g.quadraticCurveTo(64, y + 20, 0, y + 12);
      g.closePath();
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  // Texture tablier blanc taché de Gravy (rouge + jaune comme sur le dessin)
  function createGravyApron() {
    const c = makeCanvas(256, 256);
    const g = c.getContext('2d');
    g.fillStyle = '#d6d9dc';
    g.fillRect(0, 0, 256, 256);
    // Taches jaunes (moutarde/gras)
    g.fillStyle = 'rgba(218, 195, 58, 0.72)';
    g.beginPath(); g.arc(165, 70, 24, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(110, 190, 18, 0, Math.PI * 2); g.fill();
    // Taches rouges (sauce tomate / sang)
    g.fillStyle = 'rgba(195, 24, 34, 0.85)';
    g.beginPath(); g.arc(88, 145, 26, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(108, 162, 12, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(70, 130, 10, 0, Math.PI * 2); g.fill();
    // Rayures rouges
    g.strokeStyle = 'rgba(180, 20, 30, 0.8)';
    g.lineWidth = 5;
    g.beginPath(); g.moveTo(150, 160); g.lineTo(175, 205); g.stroke();
    return new THREE.CanvasTexture(c);
  }

  // Médaille os "BUDDY"
  function createBuddyTag() {
    const c = makeCanvas(128, 64);
    const g = c.getContext('2d');
    g.fillStyle = '#ece9e2';
    g.fillRect(0, 0, 128, 64);
    g.strokeStyle = '#3a3532';
    g.lineWidth = 4;
    g.strokeRect(4, 4, 120, 56);
    g.fillStyle = '#1f1c1a';
    g.font = 'bold 26px Courier New';
    g.textAlign = 'center';
    g.fillText('BUDDY', 64, 41);
    return new THREE.CanvasTexture(c);
  }

  // Dossier "TOP SECRET"
  function createTopSecretFolder() {
    const c = makeCanvas(256, 192);
    const g = c.getContext('2d');
    g.fillStyle = '#d9b982';
    g.fillRect(0, 0, 256, 192);
    g.strokeStyle = '#8d6e3f';
    g.lineWidth = 6;
    g.strokeRect(6, 6, 244, 180);

    g.save();
    g.translate(128, 96);
    g.rotate(-0.18);
    g.strokeStyle = '#b91c1c';
    g.lineWidth = 6;
    g.strokeRect(-92, -32, 184, 64);
    g.fillStyle = '#b91c1c';
    g.font = 'bold 28px Courier New';
    g.textAlign = 'center';
    g.fillText('TOP SECRET', 0, 10);
    g.restore();
    return new THREE.CanvasTexture(c);
  }

  // Écran borne de sauvegarde
  function createSaveScreen() {
    const c = makeCanvas(128, 128);
    const g = c.getContext('2d');
    g.fillStyle = '#041a24';
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = '#06d6a0';
    g.lineWidth = 5;
    g.strokeRect(6, 6, 116, 116);
    g.fillStyle = '#06d6a0';
    g.font = 'bold 24px Courier New';
    g.textAlign = 'center';
    g.fillText('SAVE', 64, 58);
    g.font = 'bold 14px Courier New';
    g.fillStyle = '#9ef0d0';
    g.fillText('POINT [E]', 64, 88);
    return new THREE.CanvasTexture(c);
  }

  function createPoster(name, role, bg, accent) {
    const c = makeCanvas(256, 340);
    const g = c.getContext('2d');
    g.fillStyle = bg;
    g.fillRect(0, 0, 256, 340);
    g.strokeStyle = accent;
    g.lineWidth = 8;
    g.strokeRect(10, 10, 236, 320);

    g.fillStyle = accent;
    g.beginPath();
    g.arc(128, 155, 58, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = '#09090d';
    g.beginPath();
    g.arc(106, 146, 11, 0, Math.PI * 2);
    g.arc(150, 146, 11, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fff';
    g.fillRect(104, 144, 4, 4);
    g.fillRect(148, 144, 4, 4);

    g.fillStyle = '#ffffff';
    g.font = 'bold 24px Courier New';
    g.textAlign = 'center';
    g.fillText(name, 128, 56);

    g.fillStyle = accent;
    g.font = 'bold 18px Courier New';
    g.fillText(role, 128, 286);

    return new THREE.CanvasTexture(c);
  }

  function createArcadeScreen(colorA, colorB) {
    const c = makeCanvas(128, 128);
    const g = c.getContext('2d');
    g.fillStyle = '#05070d';
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = colorA;
    for (let i = 0; i < 6; i++) {
      g.fillRect(16 + i * 16, 20 + (i % 2) * 14, 10, 10);
    }
    g.fillStyle = colorB;
    g.fillRect(54, 96, 20, 10);
    g.fillStyle = '#ffffff';
    g.font = 'bold 12px Courier New';
    g.fillText('INSERT COIN', 24, 72);
    return new THREE.CanvasTexture(c);
  }

  return {
    createCheckerFloor,
    createPizzeriaWall,
    createCeiling,
    createWood,
    createTabbyFur,
    createGravyApron,
    createBuddyTag,
    createTopSecretFolder,
    createSaveScreen,
    createPoster,
    createArcadeScreen
  };
})();
