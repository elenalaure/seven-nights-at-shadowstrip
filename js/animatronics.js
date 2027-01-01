// Modèles 3D haute précision style FNAF (pistons, double mâchoire endo, iris texturés, câbles 3D courbés)
// Shadowstrip (chat tigré), Gravy (cochon cuisinier), Buddy (bon chien), Jazzy (pingouin musicien)
window.AnimatronicManager = (function () {
  // === TEXTURES PROCÉDURALES HAUTE DÉFINITION ===
  function makePlushBumpMap() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#808080';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 6500; i++) {
      const v = 70 + Math.floor(Math.random() * 115);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    // Coutures et rayures de surface
    g.strokeStyle = 'rgba(40,40,40,0.4)';
    g.lineWidth = 2;
    for (let y = 32; y < 256; y += 64) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  function makeMetalBumpMap() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#808080';
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 200; i++) {
      const v = 50 + Math.floor(Math.random() * 150);
      g.strokeStyle = `rgb(${v},${v},${v})`;
      g.beginPath();
      const y = Math.random() * 128;
      g.moveTo(0, y); g.lineTo(128, y + (Math.random() - 0.5) * 6);
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  // Texture d'iris réaliste avec fibres radiales, anneau sombre et reflet vitreux
  function makeIrisTexture(irisHex, scleraHex, isRobotic) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = scleraHex;
    g.fillRect(0, 0, 256, 256);

    // Légères veines / jaunissement sur le globe oculaire
    const bgGrad = g.createRadialGradient(128, 128, 40, 128, 128, 128);
    bgGrad.addColorStop(0, scleraHex);
    bgGrad.addColorStop(1, 'rgba(0,0,0,0.45)');
    g.fillStyle = bgGrad;
    g.fillRect(0, 0, 256, 256);

    // Anneau limbique externe
    g.fillStyle = '#09090d';
    g.beginPath(); g.arc(128, 128, 66, 0, Math.PI * 2); g.fill();

    // Iris coloré
    g.fillStyle = irisHex;
    g.beginPath(); g.arc(128, 128, 58, 0, Math.PI * 2); g.fill();

    // Fibres radiales de l'iris
    for (let a = 0; a < Math.PI * 2; a += 0.14) {
      g.strokeStyle = isRobotic ? 'rgba(255,220,220,0.35)' : 'rgba(0,0,0,0.28)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(128 + Math.cos(a) * 24, 128 + Math.sin(a) * 24);
      g.lineTo(128 + Math.cos(a) * 56, 128 + Math.sin(a) * 56);
      g.stroke();
    }

    // Pupille profonde
    g.fillStyle = '#030305';
    g.beginPath(); g.arc(128, 128, 25, 0, Math.PI * 2); g.fill();

    // Reflet vitreux FNAF
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.beginPath(); g.arc(110, 108, 10, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(144, 146, 5, 0, Math.PI * 2); g.fill();

    return new THREE.CanvasTexture(c);
  }

  function makeWornPlushTexture(baseHex, stripeHex, stainHex, freckles) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 256, 256);

    if (stripeHex) {
      g.fillStyle = stripeHex;
      for (let y = 12; y < 256; y += 34) {
        g.beginPath();
        g.moveTo(0, y);
        g.quadraticCurveTo(64, y + 13, 128, y - 5);
        g.quadraticCurveTo(192, y + 14, 256, y);
        g.lineTo(256, y + 12);
        g.quadraticCurveTo(192, y + 24, 128, y + 6);
        g.quadraticCurveTo(64, y + 22, 0, y + 12);
        g.closePath();
        g.fill();
      }
    }

    for (let i = 0; i < 1600; i++) {
      g.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.11)' : 'rgba(255,255,255,0.045)';
      g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }

    if (stainHex) {
      g.fillStyle = stainHex;
      for (let i = 0; i < 16; i++) {
        g.beginPath();
        g.arc(Math.random() * 256, Math.random() * 256, 7 + Math.random() * 18, 0, Math.PI * 2);
        g.fill();
      }
    }

    if (freckles) {
      g.fillStyle = 'rgba(40,30,25,0.65)';
      for (let i = 0; i < 24; i++) {
        g.beginPath();
        g.arc(30 + Math.random() * 196, 30 + Math.random() * 196, 3, 0, Math.PI * 2);
        g.fill();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  const plushBump = makePlushBumpMap();
  const metalBump = makeMetalBumpMap();

  const endoMetal = new THREE.MeshStandardMaterial({
    color: 0x525a66,
    bumpMap: metalBump,
    bumpScale: 0.015,
    roughness: 0.28,
    metalness: 0.9
  });
  const darkJointMat = new THREE.MeshStandardMaterial({
    color: 0x181b20,
    roughness: 0.35,
    metalness: 0.85
  });
  const blackGlossMat = new THREE.MeshStandardMaterial({
    color: 0x09090c,
    roughness: 0.14,
    metalness: 0.4
  });
  const creamPlushMat = new THREE.MeshStandardMaterial({
    color: 0xe0d8cc,
    bumpMap: plushBump,
    bumpScale: 0.022,
    roughness: 0.88
  });
  const teethMat = new THREE.MeshStandardMaterial({
    color: 0xe7e0cd,
    roughness: 0.3,
    metalness: 0.1
  });

  // === HELPERS DE SCULPTURE 3D HAUTE PRÉCISION ===

  // Torse organique sculpté façon FNAF 1/2 (large poitrine + taille pincée au-dessus du bassin)
  function makeSculptedTorso(mat, scaleX, scaleZ) {
    const pts = [
      new THREE.Vector2(0.14, -0.44),
      new THREE.Vector2(0.28, -0.4),
      new THREE.Vector2(0.35, -0.2),
      new THREE.Vector2(0.41, 0.08),
      new THREE.Vector2(0.43, 0.28),
      new THREE.Vector2(0.34, 0.42),
      new THREE.Vector2(0.18, 0.47)
    ];
    const geo = new THREE.LatheGeometry(pts, 24);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.scale.set(scaleX || 1.0, 1.0, scaleZ || 0.8);
    return mesh;
  }

  // Segment de coque rigide FNAF (bords nets et épais laissant voir l'endosquelette aux jointures)
  function makeLimbShell(rTop, rBot, len, mat) {
    const pts = [
      new THREE.Vector2(rBot * 0.65, -len / 2),
      new THREE.Vector2(rBot, -len / 2 + 0.025),
      new THREE.Vector2((rTop + rBot) * 0.53, 0),
      new THREE.Vector2(rTop, len / 2 - 0.025),
      new THREE.Vector2(rTop * 0.65, len / 2)
    ];
    const geo = new THREE.LatheGeometry(pts, 20);
    return new THREE.Mesh(geo, mat);
  }

  // Crâne / masque FNAF authentique (forme en poire avec joues évasées et cavité buccale noire)
  function makeFNAFHeadMask(mat) {
    const grp = new THREE.Group();
    // Dôme crânien supérieur
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.31, 24, 20), mat);
    cranium.scale.set(1.02, 1.05, 0.96);
    cranium.position.y = 0.14;
    grp.add(cranium);
    // Joues inférieures larges typiques de Freddy / Bonnie / Foxy
    [-0.21, 0.21].forEach((cx) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.175, 18, 14), mat);
      cheek.scale.set(1.18, 0.82, 0.92);
      cheek.position.set(cx, -0.02, 0.11);
      grp.add(cheek);
    });
    // Cavité interne noire derrière les yeux et la bouche (effet FNAF inquiétant)
    const innerDark = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), blackGlossMat);
    innerDark.position.set(0, 0.04, 0.07);
    grp.add(innerDark);
    return grp;
  }

  // Endosquelette détaillé avec double piston hydraulique et colliers métalliques
  function makeDetailedEndoLimb(len, radius) {
    const grp = new THREE.Group();
    const mainRod = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 14), endoMetal);
    grp.add(mainRod);

    // Piston hydraulique latéral
    const pistonOuter = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.45, radius * 0.45, len * 0.55, 10), darkJointMat);
    pistonOuter.position.set(radius * 1.1, len * 0.12, 0.01);
    grp.add(pistonOuter);
    const pistonInner = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.28, radius * 0.28, len * 0.65, 10), endoMetal);
    pistonInner.position.set(radius * 1.1, -len * 0.1, 0.01);
    grp.add(pistonInner);

    const rings = Math.max(3, Math.floor(len / 0.075));
    for (let i = 0; i < rings; i++) {
      const y = -len / 2 + ((i + 0.5) / rings) * len;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.28, radius * 0.24, 8, 16), darkJointMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y;
      grp.add(ring);
    }
    return grp;
  }

  // Vrais câbles 3D courbés (TubeGeometry) sortant des déchirures
  function addCurvedWires(parent, x, y, z, scale) {
    const s = scale || 1;
    const cols = [0xe63946, 0x00b4d8, 0x06d6a0, 0xffbe0b];
    cols.forEach((col, i) => {
      const dir = (i - 1.5) * 0.09 * s;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(dir * 0.6, -0.05 * s + (i % 2) * 0.08 * s, 0.04 * s),
        new THREE.Vector3(dir * 1.2, -0.14 * s + (i % 2) * 0.06 * s, 0.09 * s),
        new THREE.Vector3(dir * 1.5, -0.22 * s, 0.05 * s)
      ]);
      const geo = new THREE.TubeGeometry(curve, 10, 0.011 * s, 6, false);
      const wire = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 }));
      wire.position.set(x, y, z);
      parent.add(wire);
    });
  }

  // Œil FNAF authentique (grande orbite noire creuse, pupille fixe effrayante, paupière lourde)
  function makeFNAFEye(irisHex, scleraHex, glow, isRobotic) {
    const eye = new THREE.Group();
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.112, 18, 14), blackGlossMat);
    socket.scale.set(1.05, 1.05, 0.75);
    eye.add(socket);

    const irisTex = makeIrisTexture(irisHex, scleraHex, isRobotic);
    const ballMat = new THREE.MeshStandardMaterial({
      map: irisTex,
      roughness: 0.05,
      metalness: 0.12,
      emissive: glow ? irisHex : 0x000000,
      emissiveIntensity: glow ? 0.48 : 0
    });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.072, 20, 16), ballMat);
    ball.rotation.y = -Math.PI / 2;
    ball.position.z = 0.022;
    eye.add(ball);

    // Point blanc lumineux (regard mort typique FNAF 1/2 dans le noir)
    const pinprick = new THREE.Mesh(
      new THREE.SphereGeometry(0.015, 8, 8),
      new THREE.MeshBasicMaterial({ color: glow ? irisHex : 0xffffff })
    );
    pinprick.position.z = 0.095;
    eye.add(pinprick);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.014, 8, 18), darkJointMat);
    ring.position.z = 0.052;
    eye.add(ring);

    const eyelid = new THREE.Mesh(
      new THREE.SphereGeometry(0.082, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
      darkJointMat
    );
    eyelid.position.z = 0.024;
    eyelid.rotation.x = -0.32;
    eye.add(eyelid);

    return eye;
  }

  // Main articulée FNAF (phalanges + jointures métalliques + griffes optionnelles)
  function makeDetailedHand(mat, withClaws, isEndo) {
    const hand = new THREE.Group();
    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.07, 12), darkJointMat);
    wrist.position.y = 0.06;
    hand.add(wrist);

    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 14), isEndo ? endoMetal : mat);
    palm.scale.set(1.12, 0.95, 0.68);
    hand.add(palm);

    [-0.085, -0.028, 0.028, 0.085].forEach((fx, i) => {
      const fGrp = new THREE.Group();
      fGrp.position.set(fx, -0.075, 0.02);
      const lenScale = i === 1 || i === 2 ? 1.15 : 0.95;

      const kn = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), darkJointMat);
      fGrp.add(kn);
      const ph1 = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.07 * lenScale, 10), isEndo ? endoMetal : mat);
      ph1.position.y = -0.04 * lenScale;
      fGrp.add(ph1);
      const kn2 = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), darkJointMat);
      kn2.position.y = -0.078 * lenScale;
      fGrp.add(kn2);
      const ph2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.017, 0.06 * lenScale, 10), isEndo ? endoMetal : mat);
      ph2.position.set(0, -0.11 * lenScale, 0.015);
      ph2.rotation.x = -0.25;
      fGrp.add(ph2);

      if (withClaws) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.095, 8), blackGlossMat);
        claw.rotation.x = Math.PI - 0.35;
        claw.position.set(0, -0.165 * lenScale, 0.042);
        fGrp.add(claw);
      }
      hand.add(fGrp);
    });

    // Pouce latéral
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.09, 10), isEndo ? endoMetal : mat);
    thumb.position.set(-0.11, -0.02, 0.04);
    thumb.rotation.z = 0.6;
    hand.add(thumb);
    return hand;
  }

  function makeDetailedFoot(mat, withClaws) {
    const foot = new THREE.Group();
    const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.1, 12), darkJointMat);
    ankle.position.y = 0.12;
    foot.add(ankle);

    const base = new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 14), mat);
    base.scale.set(1.08, 0.52, 1.48);
    base.position.set(0, 0.07, 0.06);
    foot.add(base);

    [-0.105, 0, 0.105].forEach((tx) => {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 10), mat);
      toe.scale.set(0.95, 0.72, 1.25);
      toe.position.set(tx, 0.055, 0.23);
      foot.add(toe);
      if (withClaws) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.075, 8), blackGlossMat);
        claw.rotation.x = Math.PI / 2.2;
        claw.position.set(tx, 0.045, 0.31);
        foot.add(claw);
      }
    });
    return foot;
  }

  function makeDetailedEndoFoot() {
    const foot = new THREE.Group();
    const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.12, 12), darkJointMat);
    ankle.position.y = 0.12;
    foot.add(ankle);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.065, 0.28), endoMetal);
    plate.position.set(0, 0.04, 0.05);
    foot.add(plate);
    [-0.08, 0, 0.08].forEach((tx) => {
      const toe = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.05, 0.16), endoMetal);
      toe.position.set(tx, 0.032, 0.24);
      foot.add(toe);
      const joint = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.06, 8), darkJointMat);
      joint.rotation.z = Math.PI / 2;
      joint.position.set(tx, 0.042, 0.17);
      foot.add(joint);
    });
    return foot;
  }

  // Double mâchoire FNAF (mâchoire métallique interne + mâchoire peluche externe + pistons)
  function addDoubleJaw(headGroup, outerMat, withFangs) {
    const jaw = new THREE.Group();
    jaw.position.set(0, -0.1, 0.09);

    // Mâchoire interne endosquelette (iconic FNAF!)
    const endoJaw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.065, 0.26), endoMetal);
    endoJaw.position.set(0, -0.015, 0.1);
    jaw.add(endoJaw);
    for (let t = -2; t <= 2; t++) {
      const eTooth = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.035, 0.02), endoMetal);
      eTooth.position.set(t * 0.042, 0.028, 0.21);
      jaw.add(eTooth);
    }

    // Charnières hydrauliques latérales
    [-0.17, 0.17].forEach((hx) => {
      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 8), endoMetal);
      hinge.position.set(hx, 0.03, 0.02);
      jaw.add(hinge);
    });

    // Coque externe de la mâchoire
    const outerJaw = new THREE.Mesh(new THREE.SphereGeometry(0.225, 18, 12), outerMat);
    outerJaw.scale.set(1.06, 0.44, 1.15);
    outerJaw.position.set(0, -0.055, 0.15);
    jaw.add(outerJaw);

    // Arc de dents réalistes
    for (let t = -3; t <= 3; t++) {
      const isFang = withFangs && (t === -2 || t === 2);
      const tooth = isFang
        ? new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.11, 8), teethMat)
        : new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.052, 0.028), teethMat);
      const ang = t * 0.26;
      tooth.position.set(Math.sin(ang) * 0.18, isFang ? 0.038 : 0.015, 0.1 + Math.cos(ang) * 0.18);
      jaw.add(tooth);
    }

    headGroup.add(jaw);
    return jaw;
  }

  // =========================================================================
  // 1. SHADOWSTRIP — Chat tigré chasseur (3D haute précision)
  // =========================================================================
  function buildShadowstrip() {
    const root = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({
      map: makeWornPlushTexture('#cf8e3c', '#4a2810', 'rgba(25,15,8,0.22)'),
      bumpMap: plushBump,
      bumpScale: 0.026,
      roughness: 0.82,
      metalness: 0.05
    });
    const collarMat = new THREE.MeshStandardMaterial({ color: 0x73381e, roughness: 0.55 });
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xa2abb5, bumpMap: metalBump, bumpScale: 0.01, roughness: 0.28, metalness: 0.86 });

    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), furMat);
    pelvis.scale.set(1.06, 0.65, 0.84);
    pelvis.position.y = 0.98;
    root.add(pelvis);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(-0.22, 0.92, 0);
    const rThigh = makeLimbShell(0.15, 0.125, 0.38, furMat);
    rThigh.position.y = -0.22;
    rightLeg.add(rThigh);
    const rKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkJointMat);
    rKnee.position.y = -0.44;
    rightLeg.add(rKnee);
    const rShin = makeLimbShell(0.125, 0.105, 0.36, furMat);
    rShin.position.y = -0.66;
    rightLeg.add(rShin);
    const rFoot = makeDetailedFoot(furMat, true);
    rFoot.position.y = -0.92;
    rightLeg.add(rFoot);
    root.add(rightLeg);

    const leftLeg = new THREE.Group();
    leftLeg.position.set(0.22, 0.92, 0);
    const lThigh = makeLimbShell(0.15, 0.125, 0.38, furMat);
    lThigh.position.y = -0.22;
    leftLeg.add(lThigh);
    const lKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkJointMat);
    lKnee.position.y = -0.44;
    leftLeg.add(lKnee);
    const lEndoShin = makeDetailedEndoLimb(0.42, 0.052);
    lEndoShin.position.y = -0.66;
    leftLeg.add(lEndoShin);
    const lFoot = makeDetailedFoot(furMat, true);
    lFoot.position.y = -0.92;
    leftLeg.add(lFoot);
    root.add(leftLeg);

    // Colonne + cage thoracique métallique apparente côté droit
    const spine = makeDetailedEndoLimb(0.34, 0.07);
    spine.position.y = 1.15;
    root.add(spine);
    for (let r = 0; r < 4; r++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.02, 8, 16, Math.PI), endoMetal);
      rib.position.set(-0.15, 1.16 + r * 0.07, 0.05);
      rib.rotation.x = Math.PI / 2;
      rib.rotation.z = Math.PI / 2;
      root.add(rib);
    }

    const torso = makeSculptedTorso(furMat, 1.0, 0.82);
    torso.position.y = 1.54;
    root.add(torso);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.29, 20, 16), creamPlushMat);
    belly.scale.set(0.92, 1.2, 0.52);
    belly.position.set(0.03, 1.48, 0.22);
    root.add(belly);

    // Cou endosquelette + collier cuir + cœur argenté
    const neck = makeDetailedEndoLimb(0.22, 0.068);
    neck.position.y = 2.04;
    root.add(neck);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.052, 12, 24), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.98;
    root.add(collar);
    const heartGrp = new THREE.Group();
    heartGrp.position.set(0, 1.82, 0.28);
    const hL = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), silverMat);
    hL.position.set(-0.04, 0.03, 0);
    const hR = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), silverMat);
    hR.position.set(0.04, 0.03, 0);
    const hBot = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.125, 14), silverMat);
    hBot.rotation.x = Math.PI;
    hBot.position.set(0, -0.04, 0);
    heartGrp.add(hL, hR, hBot);
    heartGrp.scale.set(1, 1, 0.42);
    root.add(heartGrp);

    // Bras droit (haut endosquelette hydraulique !)
    const rightArm = new THREE.Group();
    rightArm.position.set(-0.49, 1.86, 0);
    rightArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), furMat));
    const rUpperEndo = makeDetailedEndoLimb(0.34, 0.048);
    rUpperEndo.position.y = -0.22;
    rightArm.add(rUpperEndo);
    const rFore = makeLimbShell(0.11, 0.095, 0.3, furMat);
    rFore.position.y = -0.54;
    rightArm.add(rFore);
    const rHand = makeDetailedHand(furMat, true, false);
    rHand.position.y = -0.78;
    rightArm.add(rHand);
    root.add(rightArm);

    // Bras gauche
    const leftArm = new THREE.Group();
    leftArm.position.set(0.49, 1.86, 0);
    leftArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), furMat));
    const lUpper = makeLimbShell(0.115, 0.1, 0.3, furMat);
    lUpper.position.y = -0.22;
    leftArm.add(lUpper);
    const lElbow = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), darkJointMat);
    lElbow.position.y = -0.4;
    leftArm.add(lElbow);
    const lFore = makeLimbShell(0.11, 0.095, 0.3, furMat);
    lFore.position.y = -0.56;
    leftArm.add(lFore);
    const lHand = makeDetailedHand(furMat, true, false);
    lHand.position.y = -0.8;
    leftArm.add(lHand);
    root.add(leftArm);

    // Tête de chat tigré ultra détaillée (masque FNAF en poire)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.26, 0);
    headGroup.add(makeFNAFHeadMask(furMat));

    // Arcades sourcilières menaçantes
    [-0.14, 0.14].forEach((bx) => {
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.044, 0.06), darkJointMat);
      brow.position.set(bx, 0.27, 0.29);
      brow.rotation.z = bx < 0 ? -0.28 : 0.28;
      headGroup.add(brow);
    });

    // Crâne métallique apparent côté droit + oreille gauche coupée à câbles 3D courbés
    const endoSkull = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), endoMetal);
    endoSkull.position.set(-0.2, 0.26, 0.04);
    headGroup.add(endoSkull);
    const earStub = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.19, 14), furMat);
    earStub.position.set(0.22, 0.42, 0);
    earStub.rotation.z = -0.3;
    headGroup.add(earStub);
    addCurvedWires(headGroup, 0.25, 0.48, 0.02, 1.15);

    // Museau blanc + truffe + moustaches
    [-0.098, 0.098].forEach((mx) => {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.118, 18, 14), creamPlushMat);
      pad.scale.set(1.12, 0.78, 0.96);
      pad.position.set(mx, -0.01, 0.28);
      headGroup.add(pad);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), blackGlossMat);
    nose.scale.set(1.28, 0.78, 0.85);
    nose.position.set(0, 0.05, 0.37);
    headGroup.add(nose);

    [-1, 1].forEach((side) => {
      for (let w = -1; w <= 1; w++) {
        const whisk = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.003, 0.28, 6), blackGlossMat);
        whisk.rotation.z = Math.PI / 2 + side * w * 0.2;
        whisk.position.set(side * 0.27, -0.01 + w * 0.036, 0.3);
        headGroup.add(whisk);
      }
    });

    const jaw = addDoubleJaw(headGroup, furMat, true);
    const tongue = new THREE.Mesh(
      new THREE.SphereGeometry(0.088, 14, 10),
      new THREE.MeshStandardMaterial({ color: 0xc95b77, roughness: 0.4 })
    );
    tongue.scale.set(1.1, 0.32, 1.2);
    tongue.position.set(0, -0.01, 0.17);
    jaw.add(tongue);

    [-0.135, 0.135].forEach((ex) => {
      const eye = makeFNAFEye('#d9044e', '#320916', true, true);
      eye.position.set(ex, 0.145, 0.25);
      headGroup.add(eye);
    });

    const eyeLight = new THREE.PointLight(0xd9044e, 0.95, 4.8);
    eyeLight.position.set(0, 0.15, 0.55);
    headGroup.add(eyeLight);

    root.add(headGroup);
    return { root, parts: { leftLeg, rightLeg, leftArm, rightArm, headGroup, jaw } };
  }

  // =========================================================================
  // 2. GRAVY — Cochon cuisinier (3D haute précision)
  // =========================================================================
  function buildGravy() {
    const root = new THREE.Group();
    const pinkMat = new THREE.MeshStandardMaterial({
      map: makeWornPlushTexture('#e69aa9', null, 'rgba(165, 22, 32, 0.24)'),
      bumpMap: plushBump,
      bumpScale: 0.022,
      roughness: 0.78
    });
    const apronMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createGravyApron(),
      bumpMap: plushBump,
      bumpScale: 0.015,
      roughness: 0.85,
      side: THREE.DoubleSide
    });
    const toqueMat = new THREE.MeshStandardMaterial({
      map: makeWornPlushTexture('#e5e3dc', null, 'rgba(180, 24, 34, 0.3)'),
      bumpMap: plushBump,
      bumpScale: 0.018,
      roughness: 0.86
    });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xdce3ec, bumpMap: metalBump, bumpScale: 0.008, roughness: 0.16, metalness: 0.94 });

    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), pinkMat);
    pelvis.scale.set(1.06, 0.65, 0.86);
    pelvis.position.y = 0.98;
    root.add(pelvis);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(-0.22, 0.92, 0);
    const rThigh = makeLimbShell(0.155, 0.13, 0.38, pinkMat);
    rThigh.position.y = -0.22;
    rightLeg.add(rThigh);
    const rKnee = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), darkJointMat);
    rKnee.position.y = -0.44;
    rightLeg.add(rKnee);
    const rShin = makeLimbShell(0.13, 0.11, 0.36, pinkMat);
    rShin.position.y = -0.66;
    rightLeg.add(rShin);
    const rFoot = makeDetailedFoot(pinkMat, false);
    rFoot.position.y = -0.92;
    rightLeg.add(rFoot);
    root.add(rightLeg);

    const leftLeg = new THREE.Group();
    leftLeg.position.set(0.22, 0.92, 0);
    const lThigh = makeLimbShell(0.155, 0.13, 0.38, pinkMat);
    lThigh.position.y = -0.22;
    leftLeg.add(lThigh);
    const lKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkJointMat);
    lKnee.position.y = -0.44;
    leftLeg.add(lKnee);
    addCurvedWires(leftLeg, 0, -0.44, 0.06, 1.05);
    const lEndoShin = makeDetailedEndoLimb(0.42, 0.05);
    lEndoShin.position.y = -0.67;
    leftLeg.add(lEndoShin);
    const lEndoFoot = makeDetailedEndoFoot();
    lEndoFoot.position.y = -0.92;
    leftLeg.add(lEndoFoot);
    root.add(leftLeg);

    const torso = makeSculptedTorso(pinkMat, 1.04, 0.86);
    torso.position.y = 1.54;
    root.add(torso);

    const apron = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.42, 0.98, 22, 1, true, -Math.PI * 0.35, Math.PI * 0.7),
      apronMat
    );
    apron.position.y = 1.38;
    root.add(apron);

    const neck = makeDetailedEndoLimb(0.2, 0.07);
    neck.position.y = 2.04;
    root.add(neck);

    const rightArm = new THREE.Group();
    rightArm.position.set(-0.5, 1.84, 0);
    rightArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), pinkMat));
    const rUpper = makeLimbShell(0.12, 0.105, 0.3, pinkMat);
    rUpper.position.y = -0.22;
    rightArm.add(rUpper);
    const rEndoFore = makeDetailedEndoLimb(0.3, 0.048);
    rEndoFore.position.y = -0.54;
    rightArm.add(rEndoFore);
    const rHand = makeDetailedHand(pinkMat, false, false);
    rHand.position.y = -0.78;
    rightArm.add(rHand);
    root.add(rightArm);

    const leftArm = new THREE.Group();
    leftArm.position.set(0.5, 1.84, 0);
    leftArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), pinkMat));
    const lUpper = makeLimbShell(0.12, 0.105, 0.3, pinkMat);
    lUpper.position.y = -0.22;
    leftArm.add(lUpper);
    const lFore = makeLimbShell(0.115, 0.098, 0.3, pinkMat);
    lFore.position.y = -0.54;
    leftArm.add(lFore);
    const lHand = makeDetailedHand(pinkMat, false, false);
    lHand.position.y = -0.78;
    leftArm.add(lHand);

    // Couteau de cuisine réaliste avec rivets argentés
    const knife = new THREE.Group();
    knife.position.set(0, -0.78, 0.14);
    const kHandle = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.058, 0.24), blackGlossMat);
    knife.add(kHandle);
    const kBlade = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.11, 0.44), bladeMat);
    kBlade.position.set(0, 0.02, 0.33);
    knife.add(kBlade);
    const kStain = new THREE.Mesh(
      new THREE.PlaneGeometry(0.02, 0.095),
      new THREE.MeshBasicMaterial({ color: 0x9e121b, side: THREE.DoubleSide })
    );
    kStain.position.set(0.01, 0.01, 0.44);
    kStain.rotation.y = Math.PI / 2;
    knife.add(kStain);
    leftArm.add(knife);
    root.add(leftArm);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.26, 0);
    headGroup.add(makeFNAFHeadMask(pinkMat));

    // Oreilles de cochon (droite cassée)
    const rEar = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.25, 14), pinkMat);
    rEar.position.set(-0.31, 0.36, 0);
    rEar.rotation.z = 0.88;
    headGroup.add(rEar);
    const lEar = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.25, 14), pinkMat);
    lEar.position.set(0.31, 0.38, 0);
    lEar.rotation.z = -0.52;
    headGroup.add(lEar);

    // Toque de chef bouffante multi-lobes
    const toqueBand = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.175, 0.2, 20), toqueMat);
    toqueBand.position.set(0, 0.46, 0);
    headGroup.add(toqueBand);
    [[0, 0.62, 0, 0.22], [-0.12, 0.62, 0.07, 0.155], [0.12, 0.62, 0.07, 0.155], [0, 0.64, -0.11, 0.165]].forEach(([x, y, z, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), toqueMat);
      puff.position.set(x, y, z);
      headGroup.add(puff);
    });

    // Groin rond + narines creusées
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.162, 0.17, 20), pinkMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.01, 0.34);
    headGroup.add(snout);
    [-0.052, 0.052].forEach((nx) => {
      const nos = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), blackGlossMat);
      nos.position.set(nx, 0.01, 0.425);
      headGroup.add(nos);
    });

    const jaw = addDoubleJaw(headGroup, pinkMat, false);

    [-0.135, 0.135].forEach((ex) => {
      const eye = makeFNAFEye('#2ec4b6', '#e0f7f4', true, false);
      eye.position.set(ex, 0.145, 0.26);
      headGroup.add(eye);
    });
    const eyeLight = new THREE.PointLight(0x2ec4b6, 0.85, 4.4);
    eyeLight.position.set(0, 0.15, 0.55);
    headGroup.add(eyeLight);

    root.add(headGroup);
    return { root, parts: { leftLeg, rightLeg, leftArm, rightArm, headGroup, jaw } };
  }

  // =========================================================================
  // 3. BUDDY — Le Bon Chien (3D haute précision)
  // =========================================================================
  function buildBuddy() {
    const root = new THREE.Group();
    const tanMat = new THREE.MeshStandardMaterial({
      map: makeWornPlushTexture('#d69c4e', null, 'rgba(60,35,15,0.18)'),
      bumpMap: plushBump,
      bumpScale: 0.025,
      roughness: 0.84
    });
    const brownMat = new THREE.MeshStandardMaterial({
      map: makeWornPlushTexture('#964720', null, 'rgba(30,15,5,0.2)'),
      bumpMap: plushBump,
      bumpScale: 0.025,
      roughness: 0.84
    });
    const muzzleMat = new THREE.MeshStandardMaterial({
      map: makeWornPlushTexture('#e0d8cc', null, null, true),
      bumpMap: plushBump,
      bumpScale: 0.02,
      roughness: 0.86
    });
    const pinkCollar = new THREE.MeshStandardMaterial({ color: 0xd45d82, roughness: 0.45 });
    const tagMat = new THREE.MeshBasicMaterial({ map: TextureFactory.createBuddyTag() });

    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), tanMat);
    pelvis.scale.set(1.05, 0.65, 0.82);
    pelvis.position.y = 0.98;
    root.add(pelvis);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(-0.22, 0.92, 0);
    const rThigh = makeLimbShell(0.15, 0.125, 0.38, tanMat);
    rThigh.position.y = -0.22;
    rightLeg.add(rThigh);
    const rKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkJointMat);
    rKnee.position.y = -0.44;
    rightLeg.add(rKnee);
    const rEndoShin = makeDetailedEndoLimb(0.42, 0.05);
    rEndoShin.position.y = -0.66;
    rightLeg.add(rEndoShin);
    const rFoot = makeDetailedFoot(brownMat, false);
    rFoot.position.y = -0.92;
    rightLeg.add(rFoot);
    root.add(rightLeg);

    const leftLeg = new THREE.Group();
    leftLeg.position.set(0.22, 0.92, 0);
    const lThigh = makeLimbShell(0.15, 0.125, 0.38, tanMat);
    lThigh.position.y = -0.22;
    leftLeg.add(lThigh);
    const lKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkJointMat);
    lKnee.position.y = -0.44;
    leftLeg.add(lKnee);
    const lShin = makeLimbShell(0.125, 0.105, 0.36, tanMat);
    lShin.position.y = -0.66;
    leftLeg.add(lShin);
    const lFoot = makeDetailedFoot(tanMat, false);
    lFoot.position.y = -0.92;
    leftLeg.add(lFoot);
    root.add(leftLeg);

    const torso = makeSculptedTorso(tanMat, 1.0, 0.82);
    torso.position.y = 1.54;
    root.add(torso);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.29, 20, 16), creamPlushMat);
    belly.scale.set(0.9, 1.18, 0.52);
    belly.position.set(0, 1.48, 0.22);
    root.add(belly);

    const neck = makeDetailedEndoLimb(0.2, 0.068);
    neck.position.y = 2.04;
    root.add(neck);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 12, 24), pinkCollar);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.98;
    root.add(collar);
    const boneTag = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.13, 0.04), tagMat);
    boneTag.position.set(0, 1.82, 0.3);
    root.add(boneTag);

    // Bras droit (main endosquelette articulée tenant la balle bleu-vert !)
    const rightArm = new THREE.Group();
    rightArm.position.set(-0.49, 1.84, 0);
    rightArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), tanMat));
    const rUpper = makeLimbShell(0.115, 0.1, 0.3, tanMat);
    rUpper.position.y = -0.22;
    rightArm.add(rUpper);
    const rFore = makeLimbShell(0.105, 0.095, 0.28, tanMat);
    rFore.position.y = -0.52;
    rightArm.add(rFore);
    const rEndoHand = makeDetailedHand(endoMetal, false, true);
    rEndoHand.position.y = -0.76;
    rightArm.add(rEndoHand);
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.45 })
    );
    ball.position.set(0.06, -0.79, 0.11);
    rightArm.add(ball);
    root.add(rightArm);

    const leftArm = new THREE.Group();
    leftArm.position.set(0.49, 1.84, 0);
    leftArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12), brownMat));
    const lUpper = makeLimbShell(0.115, 0.1, 0.3, tanMat);
    lUpper.position.y = -0.22;
    leftArm.add(lUpper);
    const lEndoFore = makeDetailedEndoLimb(0.3, 0.048);
    lEndoFore.position.y = -0.54;
    leftArm.add(lEndoFore);
    const lHand = makeDetailedHand(tanMat, true, false);
    lHand.position.y = -0.78;
    leftArm.add(lHand);
    root.add(leftArm);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.26, 0);
    headGroup.add(makeFNAFHeadMask(tanMat));

    const patch = new THREE.Mesh(
      new THREE.SphereGeometry(0.338, 22, 18, 0, Math.PI, 0, Math.PI),
      brownMat
    );
    patch.scale.set(1.04, 1.02, 0.96);
    patch.position.y = 0.1;
    headGroup.add(patch);

    // Grande oreille tombante marron + oreille droite déchirée à câbles 3D courbés
    const floppyEar = makeLimbShell(0.12, 0.14, 0.38, brownMat);
    floppyEar.scale.set(0.72, 1.0, 1.15);
    floppyEar.position.set(0.37, 0.12, 0);
    floppyEar.rotation.z = 0.22;
    headGroup.add(floppyEar);

    const tornEar = makeLimbShell(0.09, 0.08, 0.15, tanMat);
    tornEar.position.set(-0.33, 0.32, 0);
    tornEar.rotation.z = -0.45;
    headGroup.add(tornEar);
    addCurvedWires(headGroup, -0.37, 0.28, 0.02, 1.0);

    [-0.098, 0.098].forEach((mx) => {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.118, 18, 14), muzzleMat);
      pad.scale.set(1.12, 0.8, 0.96);
      pad.position.set(mx, -0.01, 0.28);
      headGroup.add(pad);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 12), blackGlossMat);
    nose.scale.set(1.26, 0.82, 0.85);
    nose.position.set(0, 0.06, 0.37);
    headGroup.add(nose);

    const jaw = addDoubleJaw(headGroup, tanMat, false);

    [-0.13, 0.13].forEach((ex) => {
      const eye = makeFNAFEye('#66b3ef', '#f2f7fc', true, false);
      eye.position.set(ex, 0.15, 0.25);
      headGroup.add(eye);
    });
    const eyeLight = new THREE.PointLight(0x66b3ef, 0.8, 4.2);
    eyeLight.position.set(0, 0.15, 0.55);
    headGroup.add(eyeLight);

    root.add(headGroup);
    return { root, parts: { leftLeg, rightLeg, leftArm, rightArm, headGroup, jaw } };
  }

  // =========================================================================
  // 4. JAZZY — Le Pingouin Musicien (3D haute précision + saxophone doré)
  // =========================================================================
  function buildJazzy() {
    const root = new THREE.Group();
    const darkSuitMat = new THREE.MeshStandardMaterial({
      map: makeWornPlushTexture('#24262e', null, 'rgba(95,100,112,0.16)'),
      bumpMap: plushBump,
      bumpScale: 0.022,
      roughness: 0.72,
      metalness: 0.12
    });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xd9b836, roughness: 0.42 });
    const redBowMat = new THREE.MeshStandardMaterial({ color: 0xc92228, roughness: 0.52 });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x4a2a18, roughness: 0.65 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xe2bc42, bumpMap: metalBump, bumpScale: 0.006, roughness: 0.22, metalness: 0.92 });

    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), darkSuitMat);
    pelvis.scale.set(1.04, 0.65, 0.84);
    pelvis.position.y = 0.98;
    root.add(pelvis);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(-0.22, 0.92, 0);
    const rEndoThigh = makeDetailedEndoLimb(0.38, 0.052);
    rEndoThigh.position.y = -0.22;
    rightLeg.add(rEndoThigh);
    const rKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkJointMat);
    rKnee.position.y = -0.44;
    rightLeg.add(rKnee);
    const rShin = makeLimbShell(0.128, 0.11, 0.36, darkSuitMat);
    rShin.position.y = -0.66;
    rightLeg.add(rShin);
    const rFoot = makeDetailedFoot(darkSuitMat, false);
    rFoot.position.y = -0.92;
    rightLeg.add(rFoot);
    root.add(rightLeg);

    const leftLeg = new THREE.Group();
    leftLeg.position.set(0.22, 0.92, 0);
    const lThigh = makeLimbShell(0.15, 0.13, 0.38, darkSuitMat);
    lThigh.position.y = -0.22;
    leftLeg.add(lThigh);
    const lKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkJointMat);
    lKnee.position.y = -0.44;
    leftLeg.add(lKnee);
    const lShin = makeLimbShell(0.128, 0.11, 0.36, darkSuitMat);
    lShin.position.y = -0.66;
    leftLeg.add(lShin);
    const lFoot = makeDetailedFoot(darkSuitMat, false);
    lFoot.position.y = -0.92;
    leftLeg.add(lFoot);
    root.add(leftLeg);

    const torso = makeSculptedTorso(darkSuitMat, 1.0, 0.84);
    torso.position.y = 1.54;
    root.add(torso);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.31, 20, 16), creamPlushMat);
    belly.scale.set(0.92, 1.18, 0.54);
    belly.position.set(0, 1.48, 0.22);
    root.add(belly);

    const neck = makeDetailedEndoLimb(0.2, 0.068);
    neck.position.y = 2.04;
    root.add(neck);

    const bowGrp = new THREE.Group();
    bowGrp.position.set(0, 1.94, 0.31);
    bowGrp.add(new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), redBowMat));
    [-0.125, 0.125].forEach((bx) => {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.19, 14), redBowMat);
      wing.rotation.z = bx < 0 ? -Math.PI / 2 : Math.PI / 2;
      wing.scale.set(1, 1, 0.45);
      wing.position.x = bx;
      bowGrp.add(wing);
    });
    root.add(bowGrp);

    // Saxophone doré 3D détaillé avec 6 touches en laiton !
    const sax = new THREE.Group();
    sax.position.set(-0.04, 1.66, 0.42);
    const saxNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 0.34, 14), brassMat);
    saxNeck.position.set(0.04, 0.22, -0.02);
    saxNeck.rotation.z = 0.22;
    sax.add(saxNeck);
    const saxBody = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.06, 0.44, 16), brassMat);
    saxBody.position.set(0, -0.08, 0);
    saxBody.rotation.z = 0.12;
    sax.add(saxBody);
    for (let k = 0; k < 6; k++) {
      const key = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.015, 8), teethMat);
      key.rotation.x = Math.PI / 2;
      key.position.set(0.01 - k * 0.008, 0.06 - k * 0.055, 0.052);
      sax.add(key);
    }
    const saxCurve = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.048, 12, 18, Math.PI), brassMat);
    saxCurve.position.set(-0.1, -0.26, 0.02);
    saxCurve.rotation.z = Math.PI;
    sax.add(saxCurve);
    const saxBell = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.23, 18, 1, true), brassMat);
    saxBell.position.set(-0.19, -0.14, 0.05);
    saxBell.rotation.z = 0.55;
    sax.add(saxBell);
    root.add(sax);

    const rightArm = new THREE.Group();
    rightArm.position.set(-0.49, 1.84, 0);
    rightArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), darkSuitMat));
    const rUpper = makeLimbShell(0.115, 0.1, 0.3, darkSuitMat);
    rUpper.position.y = -0.22;
    rightArm.add(rUpper);
    const rFore = makeLimbShell(0.105, 0.095, 0.3, darkSuitMat);
    rFore.position.y = -0.54;
    rightArm.add(rFore);
    const rHand = makeDetailedHand(darkSuitMat, false, false);
    rHand.position.y = -0.78;
    rightArm.add(rHand);
    root.add(rightArm);

    const leftArm = new THREE.Group();
    leftArm.position.set(0.49, 1.84, 0);
    leftArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), darkSuitMat));
    const lUpperEndo = makeDetailedEndoLimb(0.32, 0.048);
    lUpperEndo.position.y = -0.22;
    leftArm.add(lUpperEndo);
    const lFore = makeLimbShell(0.105, 0.095, 0.3, darkSuitMat);
    lFore.position.y = -0.54;
    leftArm.add(lFore);
    const lHand = makeDetailedHand(darkSuitMat, false, false);
    lHand.position.y = -0.78;
    leftArm.add(lHand);
    root.add(leftArm);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.26, 0);
    headGroup.add(makeFNAFHeadMask(darkSuitMat));

    const endoDent = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), endoMetal);
    endoDent.position.set(-0.18, 0.28, 0.08);
    headGroup.add(endoDent);
    addCurvedWires(headGroup, -0.22, 0.34, 0.12, 0.8);

    const hatGrp = new THREE.Group();
    hatGrp.position.set(0.18, 0.44, 0);
    hatGrp.rotation.z = -0.32;
    hatGrp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.036, 18), hatMat));
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.132, 0.23, 18), hatMat);
    crown.position.y = 0.12;
    hatGrp.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.134, 0.042, 18), redBowMat);
    band.position.y = 0.04;
    hatGrp.add(band);
    headGroup.add(hatGrp);

    const upperBeak = new THREE.Mesh(new THREE.ConeGeometry(0.195, 0.31, 18), beakMat);
    upperBeak.rotation.x = Math.PI / 2;
    upperBeak.scale.set(1.3, 1.0, 0.42);
    upperBeak.position.set(0, 0.02, 0.34);
    headGroup.add(upperBeak);

    const jaw = addDoubleJaw(headGroup, beakMat, false);

    const rEye = makeFNAFEye('#3a86ff', '#f2f4f8', false, false);
    rEye.position.set(-0.135, 0.15, 0.25);
    headGroup.add(rEye);

    const lEye = makeFNAFEye('#ff1e2b', '#260508', true, true);
    lEye.position.set(0.135, 0.15, 0.25);
    headGroup.add(lEye);

    const eyeLight = new THREE.PointLight(0xff1e2b, 0.88, 4.4);
    eyeLight.position.set(0.13, 0.16, 0.55);
    headGroup.add(eyeLight);

    root.add(headGroup);
    return { root, parts: { leftLeg, rightLeg, leftArm, rightArm, headGroup, jaw } };
  }

  // BFS sur graphe de waypoints
  function findNextWaypoint(waypoints, startIdx, goalIdx) {
    if (startIdx === goalIdx) return goalIdx;
    const queue = [[startIdx]];
    const visited = new Set([startIdx]);
    while (queue.length > 0) {
      const path = queue.shift();
      const cur = path[path.length - 1];
      const neighbors = waypoints[cur].neighbors;
      for (let i = 0; i < neighbors.length; i++) {
        const nxt = neighbors[i];
        if (nxt === goalIdx) return path.length > 1 ? path[1] : nxt;
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(path.concat(nxt));
        }
      }
    }
    return startIdx;
  }

  function nearestWaypoint(waypoints, x, z) {
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < waypoints.length; i++) {
      const d = Math.hypot(waypoints[i].x - x, waypoints[i].z - z);
      if (d < bestDist) { bestDist = d; best = i; }
    }
    return best;
  }

  function createAll(scene, map, night) {
    const speedScale = 0.92 + (night - 1) * 0.1;

    const specs = [
      {
        id: 'shadowstrip',
        name: 'Shadowstrip (le chat tigré)',
        shortName: 'Shadowstrip',
        builder: buildShadowstrip,
        startWp: 2,
        patrolWps: [0, 2, 4, 5, 3, 6],
        baseSpeed: 2.7 * speedScale,
        chaseSpeed: 4.25 * speedScale,
        activationDelay: night === 1 ? 5 : 2
      },
      {
        id: 'jazzy',
        name: 'Jazzy (le pingouin)',
        shortName: 'Jazzy',
        builder: buildJazzy,
        startWp: 0,
        patrolWps: [0, 1, 8, 10, 4, 2],
        baseSpeed: 2.4 * speedScale,
        chaseSpeed: 3.85 * speedScale,
        activationDelay: night === 1 ? 12 : 4,
        playsSax: true
      },
      {
        id: 'buddy',
        name: 'Buddy (le bon chien)',
        shortName: 'Buddy',
        builder: buildBuddy,
        startWp: 9,
        patrolWps: [9, 14, 10, 4, 5, 2],
        baseSpeed: 2.55 * speedScale,
        chaseSpeed: 4.0 * speedScale,
        activationDelay: night === 1 ? 18 : 6
      },
      {
        id: 'gravy',
        name: 'Gravy (le cochon)',
        shortName: 'Gravy',
        builder: buildGravy,
        startWp: 11,
        patrolWps: [11, 12, 3, 6, 5, 2],
        baseSpeed: 2.5 * speedScale,
        chaseSpeed: 4.05 * speedScale,
        activationDelay: night === 1 ? 22 : 8
      }
    ];

    const list = specs.map((spec) => {
      const built = spec.builder();
      // Stature imposante de vrai animatronique FNAF (~2,55 m)
      built.root.scale.setScalar(1.08);
      built.root.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
      const wp = map.waypoints[spec.startWp];
      built.root.position.set(wp.x, 0, wp.z);
      scene.add(built.root);

      return {
        spec,
        mesh: built.root,
        parts: built.parts,
        currentWp: spec.startWp,
        targetWp: spec.patrolWps[1],
        state: 'waiting',
        waitTimer: spec.activationDelay,
        fooledTimer: 0,
        chaseMemory: 0,
        stepTimer: 0,
        saxTimer: 4 + Math.random() * 5,
        animPhase: Math.random() * 10
      };
    });

    function alertSound(x, z, radius) {
      const goalWp = nearestWaypoint(map.waypoints, x, z);
      list.forEach((a) => {
        if (a.state === 'waiting' || a.state === 'fooled') return;
        const d = Math.hypot(a.mesh.position.x - x, a.mesh.position.z - z);
        if (d < radius && a.state !== 'chase') {
          a.state = 'investigate';
          a.targetWp = goalWp;
        }
      });
    }

    function update(dt, playerPos, flashlightOn, wearingMask, isHiding, playerMoving, onCatch) {
      let minDist = Infinity;

      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        const pos = a.mesh.position;

        if (a.state === 'waiting') {
          a.waitTimer -= dt;
          if (a.waitTimer <= 0) a.state = 'patrol';
          continue;
        }

        const dxP = playerPos.x - pos.x;
        const dzP = playerPos.z - pos.z;
        const distPlayer = Math.hypot(dxP, dzP);
        if (distPlayer < minDist) minDist = distPlayer;

        if (a.spec.playsSax) {
          a.saxTimer -= dt;
          if (a.saxTimer <= 0) {
            a.saxTimer = 7 + Math.random() * 7;
            if (distPlayer < 22) {
              SoundEngine.playJazzySax(Math.max(0.05, 1 - distPlayer / 22));
            }
          }
        }

        const maskEffective = wearingMask && !playerMoving;

        if (a.state === 'fooled') {
          a.fooledTimer -= dt;
          a.parts.headGroup.rotation.z = Math.sin(a.fooledTimer * 5) * 0.25;
          if (a.fooledTimer <= 0) {
            a.parts.headGroup.rotation.z = 0;
            a.state = 'patrol';
            let farWp = a.spec.patrolWps[0];
            let maxD = -1;
            a.spec.patrolWps.forEach((wpId) => {
              const d = Math.hypot(map.waypoints[wpId].x - playerPos.x, map.waypoints[wpId].z - playerPos.z);
              if (d > maxD) { maxD = d; farWp = wpId; }
            });
            a.targetWp = farWp;
          }
          continue;
        }

        const visionRange = flashlightOn ? 14.5 : 8.5;
        const canSee =
          !isHiding &&
          distPlayer < visionRange &&
          map.hasLineOfSight(pos.x, pos.z, playerPos.x, playerPos.z);

        if (canSee && maskEffective) {
          if (distPlayer < 4.5) {
            a.state = 'fooled';
            a.fooledTimer = 1.6;
            continue;
          }
        } else if (canSee && !maskEffective) {
          a.state = 'chase';
          a.chaseMemory = 3.0;
        } else if (a.state === 'chase') {
          a.chaseMemory -= dt;
          if (a.chaseMemory <= 0 || isHiding) {
            a.state = 'patrol';
            a.targetWp = a.spec.patrolWps[Math.floor(Math.random() * a.spec.patrolWps.length)];
          }
        }

        if (!isHiding && !maskEffective && distPlayer < 1.35) {
          onCatch(a);
          return minDist;
        }

        let goalX = pos.x;
        let goalZ = pos.z;
        let moveSpeed = a.spec.baseSpeed;

        if (a.state === 'chase') {
          moveSpeed = a.spec.chaseSpeed;
          if (canSee) {
            goalX = playerPos.x;
            goalZ = playerPos.z;
          } else {
            const pWp = nearestWaypoint(map.waypoints, playerPos.x, playerPos.z);
            const curWp = nearestWaypoint(map.waypoints, pos.x, pos.z);
            const nextIdx = findNextWaypoint(map.waypoints, curWp, pWp);
            goalX = map.waypoints[nextIdx].x;
            goalZ = map.waypoints[nextIdx].z;
          }
        } else {
          const curWp = nearestWaypoint(map.waypoints, pos.x, pos.z);
          if (Math.hypot(map.waypoints[a.targetWp].x - pos.x, map.waypoints[a.targetWp].z - pos.z) < 1.1) {
            a.state = 'patrol';
            a.targetWp = a.spec.patrolWps[Math.floor(Math.random() * a.spec.patrolWps.length)];
          }
          const nextIdx = findNextWaypoint(map.waypoints, curWp, a.targetWp);
          goalX = map.waypoints[nextIdx].x;
          goalZ = map.waypoints[nextIdx].z;
        }

        const dirX = goalX - pos.x;
        const dirZ = goalZ - pos.z;
        const len = Math.hypot(dirX, dirZ);

        if (len > 0.08) {
          const step = Math.min(len, moveSpeed * dt);
          pos.x += (dirX / len) * step;
          pos.z += (dirZ / len) * step;
          map.resolveCollision(pos, 0.55);

          const targetYaw = Math.atan2(dirX, dirZ);
          let diff = targetYaw - a.mesh.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          a.mesh.rotation.y += diff * Math.min(1, dt * 8);

          a.animPhase += dt * moveSpeed * 2.5;
          const swing = Math.sin(a.animPhase) * 0.44;
          a.parts.leftLeg.rotation.x = swing;
          a.parts.rightLeg.rotation.x = -swing;
          a.parts.leftArm.rotation.x = -swing * 0.65 - (a.state === 'chase' ? 0.72 : 0.12);
          a.parts.rightArm.rotation.x = swing * 0.65 - (a.state === 'chase' ? 0.72 : 0.12);
          const twitch = Math.random() < 0.018 ? (Math.random() - 0.5) * 0.45 : 0;
          a.parts.headGroup.rotation.z = Math.sin(a.animPhase * 0.5) * 0.08 + twitch;
          a.parts.jaw.rotation.x = a.state === 'chase' ? 0.28 + Math.abs(Math.sin(a.animPhase)) * 0.22 : 0.05;

          a.stepTimer -= dt;
          if (a.stepTimer <= 0) {
            a.stepTimer = Math.max(0.28, 1.35 / moveSpeed);
            if (distPlayer < 16) {
              SoundEngine.playMetalStep(Math.max(0, 1 - distPlayer / 16));
            }
          }
        }
      }

      return minDist;
    }

    function dispose() {
      list.forEach((a) => scene.remove(a.mesh));
    }

    return { list, alertSound, update, dispose };
  }

  function createTitleShowcase(scene) {
    const grp = new THREE.Group();
    const s = buildShadowstrip();
    s.root.position.set(0, 0.7, -14.8);
    grp.add(s.root);

    const j = buildJazzy();
    j.root.position.set(-2.3, 0.7, -15.4);
    j.root.rotation.y = 0.25;
    grp.add(j.root);

    const b = buildBuddy();
    b.root.position.set(2.3, 0.7, -15.4);
    b.root.rotation.y = -0.25;
    grp.add(b.root);

    const g = buildGravy();
    g.root.position.set(4.1, 0.7, -16.0);
    g.root.rotation.y = -0.45;
    grp.add(g.root);

    scene.add(grp);
    return {
      group: grp,
      update(time) {
        const twitch = Math.sin(time * 37) > 0.96 ? (Math.random() - 0.5) * 0.35 : 0;
        s.parts.headGroup.rotation.z = Math.sin(time * 1.2) * 0.06 + twitch;
        s.parts.jaw.rotation.x = 0.08 + Math.abs(Math.sin(time * 1.8)) * 0.1;
        j.parts.headGroup.rotation.y = Math.sin(time * 0.9) * 0.18;
        b.parts.headGroup.rotation.z = Math.cos(time * 1.1) * 0.1;
        g.parts.headGroup.rotation.y = Math.sin(time * 0.7 + 1) * 0.2;
      }
    };
  }

  return { createAll, createTitleShowcase };
})();
