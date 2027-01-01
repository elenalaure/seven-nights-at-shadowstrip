// Générateur de textures haute qualité + bump maps façon FNAF
window.TextureFactory = (function () {
  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function createCheckerFloor() {
    const c = makeCanvas(512, 512);
    const g = c.getContext('2d');
    const size = 128;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const isLight = (x + y) % 2 === 0;
        g.fillStyle = isLight ? '#bfb9ac' : '#141418';
        g.fillRect(x * size, y * size, size, size);
        // Joints de carrelage sombres
        g.strokeStyle = '#09090c';
        g.lineWidth = 4;
        g.strokeRect(x * size, y * size, size, size);
        // Usure & salissures
        g.fillStyle = isLight ? 'rgba(35,30,22,0.14)' : 'rgba(255,255,255,0.03)';
        g.fillRect(x * size + 8, y * size + 8, size - 16, size - 16);
      }
    }
    // Rayures et taches de crasse sur le sol
    for (let i = 0; i < 400; i++) {
      g.fillStyle = 'rgba(0,0,0,0.12)';
      g.fillRect(Math.random() * 512, Math.random() * 512, 4 + Math.random() * 16, 2 + Math.random() * 6);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 14);
    return tex;
  }

  function createTileBump() {
    const c = makeCanvas(256, 256);
    const g = c.getContext('2d');
    g.fillStyle = '#c8c8c8';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#303030';
    g.lineWidth = 6;
    for (let i = 0; i <= 256; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 14);
    return tex;
  }

  function createPizzeriaWall() {
    const c = makeCanvas(512, 512);
    const g = c.getContext('2d');

    // Haut du mur gris-mauve sombre vieilli
    const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#221f28');
    grad.addColorStop(0.5, '#35323d');
    grad.addColorStop(1, '#18161d');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Frise centrale rouge + damier noir & blanc typique FNAF 1
    g.fillStyle = '#7e1624';
    g.fillRect(0, 256, 512, 16);
    g.fillRect(0, 320, 512, 16);

    const sq = 32;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 16; col++) {
        g.fillStyle = (row + col) % 2 === 0 ? '#d8d2c5' : '#121216';
        g.fillRect(col * sq, 272 + row * 24, sq, 24);
      }
    }

    // Plinthe sombre en bas du mur
    g.fillStyle = '#100f14';
    g.fillRect(0, 476, 512, 36);

    // Traces d'humidité et salissures
    for (let i = 0; i < 180; i++) {
      g.fillStyle = 'rgba(0,0,0,0.16)';
      g.fillRect(Math.random() * 512, Math.random() * 512, 8 + Math.random() * 24, 4 + Math.random() * 18);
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
    g.fillStyle = '#100f14';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#222029';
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
    g.fillStyle = '#472816';
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      g.fillStyle = y % 64 === 0 ? 'rgba(0,0,0,0.18)' : 'rgba(255,210,160,0.05)';
      g.fillRect(0, y, 256, 30);
      g.fillStyle = '#241208';
      g.fillRect(0, y + 30, 256, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createGravyApron() {
    const c = makeCanvas(256, 256);
    const g = c.getContext('2d');
    g.fillStyle = '#d4d6d8';
    g.fillRect(0, 0, 256, 256);
    // Salissures grises
    for (let i = 0; i < 300; i++) {
      g.fillStyle = 'rgba(40,35,30,0.1)';
      g.fillRect(Math.random() * 256, Math.random() * 256, 10, 8);
    }
    // Taches jaunes moutarde
    g.fillStyle = 'rgba(218, 192, 48, 0.78)';
    g.beginPath(); g.arc(170, 68, 24, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(112, 195, 18, 0, Math.PI * 2); g.fill();
    // Éclaboussures rouges
    g.fillStyle = 'rgba(182, 18, 28, 0.88)';
    g.beginPath(); g.arc(88, 148, 26, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(112, 166, 12, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(68, 132, 10, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(165, 160, 14, 0, Math.PI * 2); g.fill();
    return new THREE.CanvasTexture(c);
  }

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
    createTileBump,
    createPizzeriaWall,
    createCeiling,
    createWood,
    createGravyApron,
    createBuddyTag,
    createTopSecretFolder,
    createSaveScreen,
    createArcadeScreen
  };
})();
