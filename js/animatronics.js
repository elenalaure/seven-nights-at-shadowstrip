// Modèles 3D ROBOTIQUE LISSES style FNAF (Toy / Funtime / Glamrock — ZERO effet de poils !)
// Chaque animatronique a une coque en plastique/métal verni lisse + particularités FNAF :
// - Shadowstrip : plaques faciales Funtime + ébloui par la lampe torche (style Withered Foxy)
// - Jazzy : joues Toy vernies + sensible au bruit de course (style Music Man / Puppet)
// - Buddy : style Toy FNAF 2 + trompé rapidement par le masque
// - Gravy : plaques Funtime + traqueur tenace (mieux vaut un casier !)
window.AnimatronicManager = (function () {
  // Texture robotique LISSE (plastique verni / fibre de verre avec lignes de panneaux & rivets, ZERO poils)
  function makeSmoothRobotTexture(baseHex, stripeHex, stainHex, freckles) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 256, 256);

    if (stripeHex) {
      g.fillStyle = stripeHex;
      for (let y = 14; y < 256; y += 38) {
        g.beginPath();
        g.moveTo(0, y);
        g.quadraticCurveTo(64, y + 10, 128, y - 4);
        g.quadraticCurveTo(192, y + 12, 256, y);
        g.lineTo(256, y + 10);
        g.quadraticCurveTo(192, y + 20, 128, y + 6);
        g.quadraticCurveTo(64, y + 18, 0, y + 10);
        g.closePath();
        g.fill();
      }
    }

    // Lignes fines de panneaux robotiques + micro-rivets (style Funtime / Glamrock)
    g.strokeStyle = 'rgba(0, 0, 0, 0.28)';
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.stroke();
    g.beginPath(); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
    g.fillStyle = 'rgba(20, 22, 28, 0.45)';
    [[118, 24], [138, 24], [118, 232], [138, 232]].forEach(([rx, ry]) => {
      g.beginPath(); g.arc(rx, ry, 3, 0, Math.PI * 2); g.fill();
    });

    if (stainHex) {
      g.fillStyle = stainHex;
      for (let i = 0; i < 12; i++) {
        g.beginPath();
        g.arc(Math.random() * 256, Math.random() * 256, 7 + Math.random() * 14, 0, Math.PI * 2);
        g.fill();
      }
    }

    if (freckles) {
      g.fillStyle = 'rgba(30, 25, 22, 0.7)';
      for (let i = 0; i < 16; i++) {
        g.beginPath();
        g.arc(36 + Math.random() * 184, 36 + Math.random() * 184, 3, 0, Math.PI * 2);
        g.fill();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function makeIrisTexture(irisHex, scleraHex, isRobotic) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = scleraHex;
    g.fillRect(0, 0, 256, 256);

    g.fillStyle = '#07070b';
    g.beginPath(); g.arc(128, 128, 66, 0, Math.PI * 2); g.fill();
    g.fillStyle = irisHex;
    g.beginPath(); g.arc(128, 128, 58, 0, Math.PI * 2); g.fill();

    for (let a = 0; a < Math.PI * 2; a += 0.16) {
      g.strokeStyle = isRobotic ? 'rgba(255,220,220,0.4)' : 'rgba(0,0,0,0.25)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(128 + Math.cos(a) * 24, 128 + Math.sin(a) * 24);
      g.lineTo(128 + Math.cos(a) * 56, 128 + Math.sin(a) * 56);
      g.stroke();
    }

    g.fillStyle = '#020204';
    g.beginPath(); g.arc(128, 128, 25, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.beginPath(); g.arc(110, 108, 10, 0, Math.PI * 2); g.fill();
    return new THREE.CanvasTexture(c);
  }

  // Matériaux métalliques & plastiques lisses (ZERO poils !)
  const endoChrome = new THREE.MeshStandardMaterial({
    color: 0x6b7482,
    roughness: 0.22,
    metalness: 0.92
  });
  const darkJointMat = new THREE.MeshStandardMaterial({
    color: 0x16191f,
    roughness: 0.3,
    metalness: 0.85
  });
  const blackGlossMat = new THREE.MeshStandardMaterial({
    color: 0x07070a,
    roughness: 0.1,
    metalness: 0.45
  });
  const smoothCreamMat = new THREE.MeshStandardMaterial({
    color: 0xebe4d8,
    roughness: 0.25,
    metalness: 0.18
  });
  const teethMat = new THREE.MeshStandardMaterial({
    color: 0xf4f0e4,
    roughness: 0.18,
    metalness: 0.2
  });
  const toyCheekRed = new THREE.MeshStandardMaterial({
    color: 0xd92638,
    roughness: 0.14,
    metalness: 0.25
  });
  const toyCheekPink = new THREE.MeshStandardMaterial({
    color: 0xf25c84,
    roughness: 0.14,
    metalness: 0.25
  });

  // === HELPERS ROBOTIQUE LISSES FNAF ===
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
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), mat);
    mesh.scale.set(scaleX || 1.0, 1.0, scaleZ || 0.8);
    return mesh;
  }

  function makeLimbShell(rTop, rBot, len, mat) {
    const pts = [
      new THREE.Vector2(rBot * 0.65, -len / 2),
      new THREE.Vector2(rBot, -len / 2 + 0.025),
      new THREE.Vector2((rTop + rBot) * 0.53, 0),
      new THREE.Vector2(rTop, len / 2 - 0.025),
      new THREE.Vector2(rTop * 0.65, len / 2)
    ];
    return new THREE.Mesh(new THREE.LatheGeometry(pts, 24), mat);
  }

  // Tête robotique FNAF lisse avec joues Toy vernies + lignes de plaques faciales Funtime !
  function makeFNAFHeadMask(mat, cheekMat, withFuntimeSeams) {
    const grp = new THREE.Group();
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.31, 28, 22), mat);
    cranium.scale.set(1.02, 1.05, 0.96);
    cranium.position.y = 0.14;
    grp.add(cranium);

    [-0.21, 0.21].forEach((cx) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.175, 22, 16), mat);
      cheek.scale.set(1.18, 0.82, 0.92);
      cheek.position.set(cx, -0.02, 0.11);
      grp.add(cheek);

      // Joues brillantes vernies (particularité Toy Animatronics FNAF 2 !)
      if (cheekMat) {
        const blush = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 12), cheekMat);
        blush.scale.set(1.0, 0.88, 0.45);
        blush.position.set(cx * 1.12, 0.01, 0.265);
        grp.add(blush);
      }
    });

    // Lignes de plaques faciales ouvrantes (particularité Funtime / Sister Location !)
    if (withFuntimeSeams) {
      const seamV = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.46, 0.02), darkJointMat);
      seamV.position.set(0, 0.2, 0.295);
      grp.add(seamV);
      const seamH = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.012, 0.02), darkJointMat);
      seamH.position.set(0, 0.07, 0.285);
      grp.add(seamH);
    }

    const innerDark = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), blackGlossMat);
    innerDark.position.set(0, 0.04, 0.07);
    grp.add(innerDark);
    return grp;
  }

  function makeDetailedEndoLimb(len, radius) {
    const grp = new THREE.Group();
    grp.add(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 16), endoChrome));
    const pistonOuter = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.45, radius * 0.45, len * 0.55, 10), darkJointMat);
    pistonOuter.position.set(radius * 1.1, len * 0.12, 0.01);
    grp.add(pistonOuter);
    const pistonInner = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.28, radius * 0.28, len * 0.65, 10), endoChrome);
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
      const wire = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 10, 0.011 * s, 6, false),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 })
      );
      wire.position.set(x, y, z);
      parent.add(wire);
    });
  }

  function makeFNAFEye(irisHex, scleraHex, glow, isRobotic) {
    const eye = new THREE.Group();
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.112, 18, 14), blackGlossMat);
    socket.scale.set(1.05, 1.05, 0.75);
    eye.add(socket);

    const ballMat = new THREE.MeshStandardMaterial({
      map: makeIrisTexture(irisHex, scleraHex, isRobotic),
      roughness: 0.04,
      metalness: 0.14,
      emissive: glow ? irisHex : 0x000000,
      emissiveIntensity: glow ? 0.5 : 0
    });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.072, 20, 16), ballMat);
    ball.rotation.y = -Math.PI / 2;
    ball.position.z = 0.022;
    eye.add(ball);

    const pinprick = new THREE.Mesh(
      new THREE.SphereGeometry(0.015, 8, 8),
      new THREE.MeshBasicMaterial({ color: glow ? irisHex : 0xffffff })
    );
    pinprick.position.z = 0.095;
    eye.add(pinprick);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.014, 8, 18), endoChrome);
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

  function makeDetailedHand(mat, withClaws, isEndo) {
    const hand = new THREE.Group();
    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.07, 14), darkJointMat);
    wrist.position.y = 0.06;
    hand.add(wrist);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), isEndo ? endoChrome : mat);
    palm.scale.set(1.12, 0.95, 0.68);
    hand.add(palm);

    [-0.085, -0.028, 0.028, 0.085].forEach((fx, i) => {
      const fGrp = new THREE.Group();
      fGrp.position.set(fx, -0.075, 0.02);
      const lenScale = i === 1 || i === 2 ? 1.15 : 0.95;
      fGrp.add(new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), darkJointMat));
      const ph1 = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.07 * lenScale, 12), isEndo ? endoChrome : mat);
      ph1.position.y = -0.04 * lenScale;
      fGrp.add(ph1);
      const kn2 = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), darkJointMat);
      kn2.position.y = -0.078 * lenScale;
      fGrp.add(kn2);
      const ph2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.017, 0.06 * lenScale, 12), isEndo ? endoChrome : mat);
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
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.09, 10), isEndo ? endoChrome : mat);
    thumb.position.set(-0.11, -0.02, 0.04);
    thumb.rotation.z = 0.6;
    hand.add(thumb);
    return hand;
  }

  function makeDetailedFoot(mat, withClaws) {
    const foot = new THREE.Group();
    const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.1, 14), darkJointMat);
    ankle.position.y = 0.12;
    foot.add(ankle);
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.165, 20, 14), mat);
    base.scale.set(1.08, 0.52, 1.48);
    base.position.set(0, 0.07, 0.06);
    foot.add(base);
    [-0.105, 0, 0.105].forEach((tx) => {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 12), mat);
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
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.065, 0.28), endoChrome);
    plate.position.set(0, 0.04, 0.05);
    foot.add(plate);
    [-0.08, 0, 0.08].forEach((tx) => {
      const toe = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.05, 0.16), endoChrome);
      toe.position.set(tx, 0.032, 0.24);
      foot.add(toe);
    });
    return foot;
  }

  function addDoubleJaw(headGroup, outerMat, withFangs) {
    const jaw = new THREE.Group();
    jaw.position.set(0, -0.1, 0.09);
    const endoJaw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.065, 0.26), endoChrome);
    endoJaw.position.set(0, -0.015, 0.1);
    jaw.add(endoJaw);
    for (let t = -2; t <= 2; t++) {
      const eTooth = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.035, 0.02), endoChrome);
      eTooth.position.set(t * 0.042, 0.028, 0.21);
      jaw.add(eTooth);
    }
    [-0.17, 0.17].forEach((hx) => {
      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 10), endoChrome);
      hinge.position.set(hx, 0.03, 0.02);
      jaw.add(hinge);
    });
    const outerJaw = new THREE.Mesh(new THREE.SphereGeometry(0.225, 22, 14), outerMat);
    outerJaw.scale.set(1.06, 0.44, 1.15);
    outerJaw.position.set(0, -0.055, 0.15);
    jaw.add(outerJaw);

    for (let t = -3; t <= 3; t++) {
      const isFang = withFangs && (t === -2 || t === 2);
      const tooth = isFang
        ? new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.11, 10), endoChrome)
        : new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.052, 0.028), teethMat);
      const ang = t * 0.26;
      tooth.position.set(Math.sin(ang) * 0.18, isFang ? 0.038 : 0.015, 0.1 + Math.cos(ang) * 0.18);
      jaw.add(tooth);
    }
    headGroup.add(jaw);
    return jaw;
  }

  // =========================================================================
  // 1. SHADOWSTRIP — Robot Chat Tigré lisse (plaques Funtime + réflexes Foxy)
  // =========================================================================
  function buildShadowstrip() {
    const root = new THREE.Group();
    const shellMat = new THREE.MeshStandardMaterial({
      map: makeSmoothRobotTexture('#d99438', '#4a260e', null, false),
      roughness: 0.22,
      metalness: 0.3
    });
    const collarMat = new THREE.MeshStandardMaterial({ color: 0x73381e, roughness: 0.25, metalness: 0.35 });

    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 16), shellMat);
    pelvis.scale.set(1.06, 0.65, 0.84);
    pelvis.position.y = 0.98;
    root.add(pelvis);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(-0.22, 0.92, 0);
    const rThigh = makeLimbShell(0.15, 0.125, 0.38, shellMat); rThigh.position.y = -0.22; rightLeg.add(rThigh);
    const rKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), endoChrome); rKnee.position.y = -0.44; rightLeg.add(rKnee);
    const rShin = makeLimbShell(0.125, 0.105, 0.36, shellMat); rShin.position.y = -0.66; rightLeg.add(rShin);
    const rFoot = makeDetailedFoot(shellMat, true); rFoot.position.y = -0.92; rightLeg.add(rFoot);
    root.add(rightLeg);

    const leftLeg = new THREE.Group();
    leftLeg.position.set(0.22, 0.92, 0);
    const lThigh = makeLimbShell(0.15, 0.125, 0.38, shellMat); lThigh.position.y = -0.22; leftLeg.add(lThigh);
    const lKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), endoChrome); lKnee.position.y = -0.44; leftLeg.add(lKnee);
    const lEndoShin = makeDetailedEndoLimb(0.42, 0.052); lEndoShin.position.y = -0.66; leftLeg.add(lEndoShin);
    const lFoot = makeDetailedFoot(shellMat, true); lFoot.position.y = -0.92; leftLeg.add(lFoot);
    root.add(leftLeg);

    const spine = makeDetailedEndoLimb(0.34, 0.07); spine.position.y = 1.15; root.add(spine);
    for (let r = 0; r < 4; r++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.02, 8, 16, Math.PI), endoChrome);
      rib.position.set(-0.15, 1.16 + r * 0.07, 0.05); rib.rotation.x = Math.PI / 2; rib.rotation.z = Math.PI / 2;
      root.add(rib);
    }

    const torso = makeSculptedTorso(shellMat, 1.0, 0.82); torso.position.y = 1.54; root.add(torso);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.29, 22, 16), smoothCreamMat);
    belly.scale.set(0.92, 1.2, 0.52); belly.position.set(0.03, 1.48, 0.22); root.add(belly);

    // Haut-parleur de poitrine chromé (particularité Funtime Freddy / Funtime Foxy !)
    const speaker = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.04, 18), darkJointMat);
    speaker.rotation.x = Math.PI / 2; speaker.position.set(0, 1.56, 0.36); root.add(speaker);
    const spkRing = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.014, 8, 18), endoChrome);
    spkRing.position.set(0, 1.56, 0.38); root.add(spkRing);

    const neck = makeDetailedEndoLimb(0.22, 0.068); neck.position.y = 2.04; root.add(neck);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.052, 12, 24), collarMat);
    collar.rotation.x = Math.PI / 2; collar.position.y = 1.98; root.add(collar);
    const heartGrp = new THREE.Group(); heartGrp.position.set(0, 1.82, 0.29);
    const hL = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), endoChrome); hL.position.set(-0.04, 0.03, 0);
    const hR = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), endoChrome); hR.position.set(0.04, 0.03, 0);
    const hBot = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.125, 14), endoChrome); hBot.rotation.x = Math.PI; hBot.position.set(0, -0.04, 0);
    heartGrp.add(hL, hR, hBot); heartGrp.scale.set(1, 1, 0.42); root.add(heartGrp);

    const rightArm = new THREE.Group(); rightArm.position.set(-0.49, 1.86, 0);
    rightArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 14), shellMat));
    const rUpperEndo = makeDetailedEndoLimb(0.34, 0.048); rUpperEndo.position.y = -0.22; rightArm.add(rUpperEndo);
    const rFore = makeLimbShell(0.11, 0.095, 0.3, shellMat); rFore.position.y = -0.54; rightArm.add(rFore);
    const rHand = makeDetailedHand(shellMat, true, false); rHand.position.y = -0.78; rightArm.add(rHand);
    root.add(rightArm);

    const leftArm = new THREE.Group(); leftArm.position.set(0.49, 1.86, 0);
    leftArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 14), shellMat));
    const lUpper = makeLimbShell(0.115, 0.1, 0.3, shellMat); lUpper.position.y = -0.22; leftArm.add(lUpper);
    const lElbow = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), endoChrome); lElbow.position.y = -0.4; leftArm.add(lElbow);
    const lFore = makeLimbShell(0.11, 0.095, 0.3, shellMat); lFore.position.y = -0.56; leftArm.add(lFore);
    const lHand = makeDetailedHand(shellMat, true, false); lHand.position.y = -0.8; leftArm.add(lHand);
    root.add(leftArm);

    const headGroup = new THREE.Group(); headGroup.position.set(0, 2.26, 0);
    headGroup.add(makeFNAFHeadMask(shellMat, toyCheekRed, true));

    [-0.14, 0.14].forEach((bx) => {
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.044, 0.06), darkJointMat);
      brow.position.set(bx, 0.27, 0.29); brow.rotation.z = bx < 0 ? -0.28 : 0.28; headGroup.add(brow);
    });

    const endoSkull = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), endoChrome);
    endoSkull.position.set(-0.2, 0.26, 0.04); headGroup.add(endoSkull);
    const earStub = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.19, 14), shellMat);
    earStub.position.set(0.22, 0.42, 0); earStub.rotation.z = -0.3; headGroup.add(earStub);
    addCurvedWires(headGroup, 0.25, 0.48, 0.02, 1.15);

    [-0.098, 0.098].forEach((mx) => {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.118, 20, 14), smoothCreamMat);
      pad.scale.set(1.12, 0.78, 0.96); pad.position.set(mx, -0.01, 0.28); headGroup.add(pad);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 12), blackGlossMat);
    nose.scale.set(1.28, 0.78, 0.85); nose.position.set(0, 0.05, 0.37); headGroup.add(nose);

    [-1, 1].forEach((side) => {
      for (let w = -1; w <= 1; w++) {
        const whisk = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.003, 0.28, 6), endoChrome);
        whisk.rotation.z = Math.PI / 2 + side * w * 0.2;
        whisk.position.set(side * 0.27, -0.01 + w * 0.036, 0.3); headGroup.add(whisk);
      }
    });

    const jaw = addDoubleJaw(headGroup, shellMat, true);
    [-0.135, 0.135].forEach((ex) => {
      const eye = makeFNAFEye('#ff0a54', '#2a0612', true, true);
      eye.position.set(ex, 0.145, 0.25); headGroup.add(eye);
    });

    const eyeLight = new THREE.PointLight(0xff0a54, 0.95, 4.8);
    eyeLight.position.set(0, 0.15, 0.55); headGroup.add(eyeLight);
    root.add(headGroup);
    return { root, parts: { leftLeg, rightLeg, leftArm, rightArm, headGroup, jaw } };
  }

  // =========================================================================
  // 2. GRAVY — Robot Cochon Cuisinier lisse (plaques Funtime + traqueur tenace)
  // =========================================================================
  function buildGravy() {
    const root = new THREE.Group();
    const pinkMat = new THREE.MeshStandardMaterial({
      map: makeSmoothRobotTexture('#ef9eb0', null, 'rgba(175, 20, 32, 0.22)', false),
      roughness: 0.22,
      metalness: 0.28
    });
    const apronMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createGravyApron(),
      roughness: 0.35,
      metalness: 0.12,
      side: THREE.DoubleSide
    });
    const toqueMat = new THREE.MeshStandardMaterial({
      map: makeSmoothRobotTexture('#ebe9e4', null, 'rgba(180, 24, 34, 0.25)', false),
      roughness: 0.28,
      metalness: 0.15
    });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xe6edf5, roughness: 0.1, metalness: 0.96 });

    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.34, 22, 16), pinkMat);
    pelvis.scale.set(1.06, 0.65, 0.86); pelvis.position.y = 0.98; root.add(pelvis);

    const rightLeg = new THREE.Group(); rightLeg.position.set(-0.22, 0.92, 0);
    const rThigh = makeLimbShell(0.155, 0.13, 0.38, pinkMat); rThigh.position.y = -0.22; rightLeg.add(rThigh);
    const rKnee = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), endoChrome); rKnee.position.y = -0.44; rightLeg.add(rKnee);
    const rShin = makeLimbShell(0.13, 0.11, 0.36, pinkMat); rShin.position.y = -0.66; rightLeg.add(rShin);
    const rFoot = makeDetailedFoot(pinkMat, false); rFoot.position.y = -0.92; rightLeg.add(rFoot);
    root.add(rightLeg);

    const leftLeg = new THREE.Group(); leftLeg.position.set(0.22, 0.92, 0);
    const lThigh = makeLimbShell(0.155, 0.13, 0.38, pinkMat); lThigh.position.y = -0.22; leftLeg.add(lThigh);
    const lKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), endoChrome); lKnee.position.y = -0.44; leftLeg.add(lKnee);
    addCurvedWires(leftLeg, 0, -0.44, 0.06, 1.05);
    const lEndoShin = makeDetailedEndoLimb(0.42, 0.05); lEndoShin.position.y = -0.67; leftLeg.add(lEndoShin);
    const lEndoFoot = makeDetailedEndoFoot(); lEndoFoot.position.y = -0.92; leftLeg.add(lEndoFoot);
    root.add(leftLeg);

    const torso = makeSculptedTorso(pinkMat, 1.04, 0.86); torso.position.y = 1.54; root.add(torso);
    const apron = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.98, 24, 1, true, -Math.PI * 0.35, Math.PI * 0.7), apronMat);
    apron.position.y = 1.38; root.add(apron);
    const neck = makeDetailedEndoLimb(0.2, 0.07); neck.position.y = 2.04; root.add(neck);

    const rightArm = new THREE.Group(); rightArm.position.set(-0.5, 1.84, 0);
    rightArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), pinkMat));
    const rUpper = makeLimbShell(0.12, 0.105, 0.3, pinkMat); rUpper.position.y = -0.22; rightArm.add(rUpper);
    const rEndoFore = makeDetailedEndoLimb(0.3, 0.048); rEndoFore.position.y = -0.54; rightArm.add(rEndoFore);
    const rHand = makeDetailedHand(pinkMat, false, false); rHand.position.y = -0.78; rightArm.add(rHand);
    root.add(rightArm);

    const leftArm = new THREE.Group(); leftArm.position.set(0.5, 1.84, 0);
    leftArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), pinkMat));
    const lUpper = makeLimbShell(0.12, 0.105, 0.3, pinkMat); lUpper.position.y = -0.22; leftArm.add(lUpper);
    const lFore = makeLimbShell(0.115, 0.098, 0.3, pinkMat); lFore.position.y = -0.54; leftArm.add(lFore);
    const lHand = makeDetailedHand(pinkMat, false, false); lHand.position.y = -0.78; leftArm.add(lHand);

    const knife = new THREE.Group(); knife.position.set(0, -0.78, 0.14);
    knife.add(new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.058, 0.24), blackGlossMat));
    const kBlade = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.11, 0.44), bladeMat); kBlade.position.set(0, 0.02, 0.33); knife.add(kBlade);
    const kStain = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.095), new THREE.MeshBasicMaterial({ color: 0x9e121b, side: THREE.DoubleSide }));
    kStain.position.set(0.01, 0.01, 0.44); kStain.rotation.y = Math.PI / 2; knife.add(kStain);
    leftArm.add(knife);
    root.add(leftArm);

    const headGroup = new THREE.Group(); headGroup.position.set(0, 2.26, 0);
    headGroup.add(makeFNAFHeadMask(pinkMat, toyCheekRed, true));

    const rEar = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.25, 16), pinkMat); rEar.position.set(-0.31, 0.36, 0); rEar.rotation.z = 0.88; headGroup.add(rEar);
    const lEar = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.25, 16), pinkMat); lEar.position.set(0.31, 0.38, 0); lEar.rotation.z = -0.52; headGroup.add(lEar);

    const toqueBand = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.175, 0.2, 22), toqueMat); toqueBand.position.set(0, 0.46, 0); headGroup.add(toqueBand);
    [[0, 0.62, 0, 0.22], [-0.12, 0.62, 0.07, 0.155], [0.12, 0.62, 0.07, 0.155], [0, 0.64, -0.11, 0.165]].forEach(([x, y, z, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), toqueMat); puff.position.set(x, y, z); headGroup.add(puff);
    });

    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.162, 0.17, 22), pinkMat);
    snout.rotation.x = Math.PI / 2; snout.position.set(0, 0.01, 0.34); headGroup.add(snout);
    [-0.052, 0.052].forEach((nx) => {
      const nos = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), blackGlossMat); nos.position.set(nx, 0.01, 0.425); headGroup.add(nos);
    });

    const jaw = addDoubleJaw(headGroup, pinkMat, false);
    [-0.135, 0.135].forEach((ex) => {
      const eye = makeFNAFEye('#2ec4b6', '#e0f7f4', true, true); eye.position.set(ex, 0.145, 0.26); headGroup.add(eye);
    });
    const eyeLight = new THREE.PointLight(0x2ec4b6, 0.88, 4.4); eyeLight.position.set(0, 0.15, 0.55); headGroup.add(eyeLight);
    root.add(headGroup);
    return { root, parts: { leftLeg, rightLeg, leftArm, rightArm, headGroup, jaw } };
  }

  // =========================================================================
  // 3. BUDDY — Robot Chien lisse (style Toy FNAF 2 + joues roses vernies)
  // =========================================================================
  function buildBuddy() {
    const root = new THREE.Group();
    const tanMat = new THREE.MeshStandardMaterial({
      map: makeSmoothRobotTexture('#e0a450', null, null, false),
      roughness: 0.2,
      metalness: 0.25
    });
    const brownMat = new THREE.MeshStandardMaterial({
      map: makeSmoothRobotTexture('#9c4a22', null, null, false),
      roughness: 0.22,
      metalness: 0.25
    });
    const muzzleMat = new THREE.MeshStandardMaterial({
      map: makeSmoothRobotTexture('#ebe4d8', null, null, true),
      roughness: 0.22,
      metalness: 0.18
    });
    const pinkCollar = new THREE.MeshStandardMaterial({ color: 0xe05780, roughness: 0.18, metalness: 0.3 });
    const tagMat = new THREE.MeshBasicMaterial({ map: TextureFactory.createBuddyTag() });

    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 16), tanMat);
    pelvis.scale.set(1.05, 0.65, 0.82); pelvis.position.y = 0.98; root.add(pelvis);

    const rightLeg = new THREE.Group(); rightLeg.position.set(-0.22, 0.92, 0);
    const rThigh = makeLimbShell(0.15, 0.125, 0.38, tanMat); rThigh.position.y = -0.22; rightLeg.add(rThigh);
    const rKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), endoChrome); rKnee.position.y = -0.44; rightLeg.add(rKnee);
    const rEndoShin = makeDetailedEndoLimb(0.42, 0.05); rEndoShin.position.y = -0.66; rightLeg.add(rEndoShin);
    const rFoot = makeDetailedFoot(brownMat, false); rFoot.position.y = -0.92; rightLeg.add(rFoot);
    root.add(rightLeg);

    const leftLeg = new THREE.Group(); leftLeg.position.set(0.22, 0.92, 0);
    const lThigh = makeLimbShell(0.15, 0.125, 0.38, tanMat); lThigh.position.y = -0.22; leftLeg.add(lThigh);
    const lKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), endoChrome); lKnee.position.y = -0.44; leftLeg.add(lKnee);
    const lShin = makeLimbShell(0.125, 0.105, 0.36, tanMat); lShin.position.y = -0.66; leftLeg.add(lShin);
    const lFoot = makeDetailedFoot(tanMat, false); lFoot.position.y = -0.92; leftLeg.add(lFoot);
    root.add(leftLeg);

    const torso = makeSculptedTorso(tanMat, 1.0, 0.82); torso.position.y = 1.54; root.add(torso);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.29, 22, 16), smoothCreamMat);
    belly.scale.set(0.9, 1.18, 0.52); belly.position.set(0, 1.48, 0.22); root.add(belly);
    const neck = makeDetailedEndoLimb(0.2, 0.068); neck.position.y = 2.04; root.add(neck);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 12, 24), pinkCollar);
    collar.rotation.x = Math.PI / 2; collar.position.y = 1.98; root.add(collar);
    const boneTag = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.13, 0.04), tagMat); boneTag.position.set(0, 1.82, 0.3); root.add(boneTag);

    const rightArm = new THREE.Group(); rightArm.position.set(-0.49, 1.84, 0);
    rightArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 14), tanMat));
    const rUpper = makeLimbShell(0.115, 0.1, 0.3, tanMat); rUpper.position.y = -0.22; rightArm.add(rUpper);
    const rFore = makeLimbShell(0.105, 0.095, 0.28, tanMat); rFore.position.y = -0.52; rightArm.add(rFore);
    const rEndoHand = makeDetailedHand(endoChrome, false, true); rEndoHand.position.y = -0.76; rightArm.add(rEndoHand);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 14), new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.2, metalness: 0.2 }));
    ball.position.set(0.06, -0.79, 0.11); rightArm.add(ball);
    root.add(rightArm);

    const leftArm = new THREE.Group(); leftArm.position.set(0.49, 1.84, 0);
    leftArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.145, 18, 14), brownMat));
    const lUpper = makeLimbShell(0.115, 0.1, 0.3, tanMat); lUpper.position.y = -0.22; leftArm.add(lUpper);
    const lEndoFore = makeDetailedEndoLimb(0.3, 0.048); lEndoFore.position.y = -0.54; leftArm.add(lEndoFore);
    const lHand = makeDetailedHand(tanMat, true, false); lHand.position.y = -0.78; leftArm.add(lHand);
    root.add(leftArm);

    const headGroup = new THREE.Group(); headGroup.position.set(0, 2.26, 0);
    headGroup.add(makeFNAFHeadMask(tanMat, toyCheekPink, false));

    const patch = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 18, 0, Math.PI, 0, Math.PI), brownMat);
    patch.scale.set(1.03, 1.05, 0.97); patch.position.y = 0.14; headGroup.add(patch);

    const floppyEar = makeLimbShell(0.12, 0.14, 0.38, brownMat); floppyEar.scale.set(0.72, 1.0, 1.15);
    floppyEar.position.set(0.37, 0.12, 0); floppyEar.rotation.z = 0.22; headGroup.add(floppyEar);
    const tornEar = makeLimbShell(0.09, 0.08, 0.15, tanMat); tornEar.position.set(-0.33, 0.32, 0); tornEar.rotation.z = -0.45; headGroup.add(tornEar);
    addCurvedWires(headGroup, -0.37, 0.28, 0.02, 1.0);

    [-0.098, 0.098].forEach((mx) => {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.118, 20, 14), muzzleMat);
      pad.scale.set(1.12, 0.8, 0.96); pad.position.set(mx, -0.01, 0.28); headGroup.add(pad);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 12), blackGlossMat);
    nose.scale.set(1.26, 0.82, 0.85); nose.position.set(0, 0.06, 0.37); headGroup.add(nose);

    const jaw = addDoubleJaw(headGroup, tanMat, false);
    [-0.13, 0.13].forEach((ex) => {
      const eye = makeFNAFEye('#66b3ef', '#f2f7fc', true, false); eye.position.set(ex, 0.15, 0.25); headGroup.add(eye);
    });
    const eyeLight = new THREE.PointLight(0x66b3ef, 0.8, 4.2); eyeLight.position.set(0, 0.15, 0.55); headGroup.add(eyeLight);
    root.add(headGroup);
    return { root, parts: { leftLeg, rightLeg, leftArm, rightArm, headGroup, jaw } };
  }

  // =========================================================================
  // 4. JAZZY — Robot Pingouin lisse (style Toy/Glamrock + sensible au bruit)
  // =========================================================================
  function buildJazzy() {
    const root = new THREE.Group();
    const darkSuitMat = new THREE.MeshStandardMaterial({
      map: makeSmoothRobotTexture('#20222a', null, null, false),
      roughness: 0.18,
      metalness: 0.38
    });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xe4c236, roughness: 0.18, metalness: 0.22 });
    const redBowMat = new THREE.MeshStandardMaterial({ color: 0xd9262c, roughness: 0.2, metalness: 0.25 });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x4a2a18, roughness: 0.24, metalness: 0.2 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xf2ca46, roughness: 0.12, metalness: 0.95 });

    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 16), darkSuitMat);
    pelvis.scale.set(1.04, 0.65, 0.84); pelvis.position.y = 0.98; root.add(pelvis);

    const rightLeg = new THREE.Group(); rightLeg.position.set(-0.22, 0.92, 0);
    const rEndoThigh = makeDetailedEndoLimb(0.38, 0.052); rEndoThigh.position.y = -0.22; rightLeg.add(rEndoThigh);
    const rKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), endoChrome); rKnee.position.y = -0.44; rightLeg.add(rKnee);
    const rShin = makeLimbShell(0.128, 0.11, 0.36, darkSuitMat); rShin.position.y = -0.66; rightLeg.add(rShin);
    const rFoot = makeDetailedFoot(darkSuitMat, false); rFoot.position.y = -0.92; rightLeg.add(rFoot);
    root.add(rightLeg);

    const leftLeg = new THREE.Group(); leftLeg.position.set(0.22, 0.92, 0);
    const lThigh = makeLimbShell(0.15, 0.13, 0.38, darkSuitMat); lThigh.position.y = -0.22; leftLeg.add(lThigh);
    const lKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), endoChrome); lKnee.position.y = -0.44; leftLeg.add(lKnee);
    const lShin = makeLimbShell(0.128, 0.11, 0.36, darkSuitMat); lShin.position.y = -0.66; leftLeg.add(lShin);
    const lFoot = makeDetailedFoot(darkSuitMat, false); lFoot.position.y = -0.92; leftLeg.add(lFoot);
    root.add(leftLeg);

    const torso = makeSculptedTorso(darkSuitMat, 1.0, 0.84); torso.position.y = 1.54; root.add(torso);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.31, 22, 16), smoothCreamMat);
    belly.scale.set(0.92, 1.18, 0.54); belly.position.set(0, 1.48, 0.22); root.add(belly);
    const neck = makeDetailedEndoLimb(0.2, 0.068); neck.position.y = 2.04; root.add(neck);

    const bowGrp = new THREE.Group(); bowGrp.position.set(0, 1.94, 0.31);
    bowGrp.add(new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 10), redBowMat));
    [-0.125, 0.125].forEach((bx) => {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.19, 14), redBowMat);
      wing.rotation.z = bx < 0 ? -Math.PI / 2 : Math.PI / 2; wing.scale.set(1, 1, 0.45); wing.position.x = bx; bowGrp.add(wing);
    });
    root.add(bowGrp);

    const sax = new THREE.Group(); sax.position.set(-0.04, 1.66, 0.42);
    const saxNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 0.34, 16), brassMat); saxNeck.position.set(0.04, 0.22, -0.02); saxNeck.rotation.z = 0.22; sax.add(saxNeck);
    const saxBody = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.06, 0.44, 18), brassMat); saxBody.position.set(0, -0.08, 0); saxBody.rotation.z = 0.12; sax.add(saxBody);
    for (let k = 0; k < 6; k++) {
      const key = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.015, 10), teethMat);
      key.rotation.x = Math.PI / 2; key.position.set(0.01 - k * 0.008, 0.06 - k * 0.055, 0.052); sax.add(key);
    }
    const saxCurve = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.048, 12, 18, Math.PI), brassMat); saxCurve.position.set(-0.1, -0.26, 0.02); saxCurve.rotation.z = Math.PI; sax.add(saxCurve);
    const saxBell = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.23, 20, 1, true), brassMat); saxBell.position.set(-0.19, -0.14, 0.05); saxBell.rotation.z = 0.55; sax.add(saxBell);
    root.add(sax);

    const rightArm = new THREE.Group(); rightArm.position.set(-0.49, 1.84, 0);
    rightArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 14), darkSuitMat));
    const rUpper = makeLimbShell(0.115, 0.1, 0.3, darkSuitMat); rUpper.position.y = -0.22; rightArm.add(rUpper);
    const rFore = makeLimbShell(0.105, 0.095, 0.3, darkSuitMat); rFore.position.y = -0.54; rightArm.add(rFore);
    const rHand = makeDetailedHand(darkSuitMat, false, false); rHand.position.y = -0.78; rightArm.add(rHand);
    root.add(rightArm);

    const leftArm = new THREE.Group(); leftArm.position.set(0.49, 1.84, 0);
    leftArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 14), darkSuitMat));
    const lUpperEndo = makeDetailedEndoLimb(0.32, 0.048); lUpperEndo.position.y = -0.22; leftArm.add(lUpperEndo);
    const lFore = makeLimbShell(0.105, 0.095, 0.3, darkSuitMat); lFore.position.y = -0.54; leftArm.add(lFore);
    const lHand = makeDetailedHand(darkSuitMat, false, false); lHand.position.y = -0.78; leftArm.add(lHand);
    root.add(leftArm);

    const headGroup = new THREE.Group(); headGroup.position.set(0, 2.26, 0);
    headGroup.add(makeFNAFHeadMask(darkSuitMat, toyCheekRed, false));

    const endoDent = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), endoChrome); endoDent.position.set(-0.18, 0.28, 0.08); headGroup.add(endoDent);
    addCurvedWires(headGroup, -0.22, 0.34, 0.12, 0.8);

    const hatGrp = new THREE.Group(); hatGrp.position.set(0.18, 0.44, 0); hatGrp.rotation.z = -0.32;
    hatGrp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.036, 18), hatMat));
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.132, 0.23, 18), hatMat); crown.position.y = 0.12; hatGrp.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.134, 0.042, 18), redBowMat); band.position.y = 0.04; hatGrp.add(band);
    headGroup.add(hatGrp);

    const upperBeak = new THREE.Mesh(new THREE.ConeGeometry(0.195, 0.31, 18), beakMat);
    upperBeak.rotation.x = Math.PI / 2; upperBeak.scale.set(1.3, 1.0, 0.42); upperBeak.position.set(0, 0.02, 0.34); headGroup.add(upperBeak);
    const jaw = addDoubleJaw(headGroup, beakMat, false);

    const rEye = makeFNAFEye('#3a86ff', '#f2f4f8', false, false); rEye.position.set(-0.135, 0.15, 0.25); headGroup.add(rEye);
    const lEye = makeFNAFEye('#ff1e2b', '#260508', true, true); lEye.position.set(0.135, 0.15, 0.25); headGroup.add(lEye);
    const eyeLight = new THREE.PointLight(0xff1e2b, 0.9, 4.4); eyeLight.position.set(0.13, 0.16, 0.55); headGroup.add(eyeLight);
    root.add(headGroup);
    return { root, parts: { leftLeg, rightLeg, leftArm, rightArm, headGroup, jaw } };
  }

  // =========================================================================
  // 5. SPRINT RAP — Le Chef (Robot Lapin vert-doré façon Springtrap — Nuit 7)
  // =========================================================================
  function buildSprintRap() {
    const root = new THREE.Group();
    const oliveMat = new THREE.MeshStandardMaterial({
      map: makeSmoothRobotTexture('#747f42', '#3d4520', 'rgba(85, 22, 18, 0.25)', false),
      roughness: 0.24,
      metalness: 0.34
    });
    const bellyMat = new THREE.MeshStandardMaterial({
      color: 0x9aa362,
      roughness: 0.26,
      metalness: 0.25
    });

    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.33, 22, 16), oliveMat);
    pelvis.scale.set(1.06, 0.65, 0.84); pelvis.position.y = 0.98; root.add(pelvis);

    const rightLeg = new THREE.Group(); rightLeg.position.set(-0.22, 0.92, 0);
    const rThigh = makeLimbShell(0.15, 0.125, 0.38, oliveMat); rThigh.position.y = -0.22; rightLeg.add(rThigh);
    const rKnee = new THREE.Mesh(new THREE.SphereGeometry(0.098, 16, 12), endoChrome); rKnee.position.y = -0.44; rightLeg.add(rKnee);
    const rEndoShin = makeDetailedEndoLimb(0.42, 0.052); rEndoShin.position.y = -0.66; rightLeg.add(rEndoShin);
    const rFoot = makeDetailedEndoFoot(); rFoot.position.y = -0.92; rightLeg.add(rFoot);
    root.add(rightLeg);

    const leftLeg = new THREE.Group(); leftLeg.position.set(0.22, 0.92, 0);
    const lThigh = makeLimbShell(0.15, 0.125, 0.38, oliveMat); lThigh.position.y = -0.22; leftLeg.add(lThigh);
    const lKnee = new THREE.Mesh(new THREE.SphereGeometry(0.098, 16, 12), endoChrome); lKnee.position.y = -0.44; leftLeg.add(lKnee);
    const lShin = makeLimbShell(0.125, 0.108, 0.36, oliveMat); lShin.position.y = -0.66; leftLeg.add(lShin);
    const lFoot = makeDetailedFoot(oliveMat, true); lFoot.position.y = -0.92; leftLeg.add(lFoot);
    root.add(leftLeg);

    const spine = makeDetailedEndoLimb(0.36, 0.072); spine.position.y = 1.15; root.add(spine);
    const torso = makeSculptedTorso(oliveMat, 1.02, 0.84); torso.position.y = 1.54; root.add(torso);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.29, 22, 16), bellyMat);
    belly.scale.set(0.92, 1.18, 0.52); belly.position.set(0, 1.48, 0.22); root.add(belly);
    // Bouton noir de Springtrap sur la poitrine + câbles
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 14), blackGlossMat);
    btn.rotation.x = Math.PI / 2; btn.position.set(0, 1.72, 0.36); root.add(btn);
    addCurvedWires(root, 0.22, 1.38, 0.24, 0.9);

    const neck = makeDetailedEndoLimb(0.22, 0.07); neck.position.y = 2.04; root.add(neck);

    const rightArm = new THREE.Group(); rightArm.position.set(-0.5, 1.86, 0);
    rightArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), oliveMat));
    const rUpper = makeLimbShell(0.115, 0.1, 0.3, oliveMat); rUpper.position.y = -0.22; rightArm.add(rUpper);
    const rEndoFore = makeDetailedEndoLimb(0.3, 0.05); rEndoFore.position.y = -0.54; rightArm.add(rEndoFore);
    const rHand = makeDetailedHand(oliveMat, true, false); rHand.position.y = -0.78; rightArm.add(rHand);
    root.add(rightArm);

    const leftArm = new THREE.Group(); leftArm.position.set(0.5, 1.86, 0);
    leftArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), oliveMat));
    const lUpper = makeLimbShell(0.115, 0.1, 0.3, oliveMat); lUpper.position.y = -0.22; leftArm.add(lUpper);
    const lFore = makeLimbShell(0.11, 0.095, 0.3, oliveMat); lFore.position.y = -0.54; leftArm.add(lFore);
    const lHand = makeDetailedHand(oliveMat, true, false); lHand.position.y = -0.78; leftArm.add(lHand);
    root.add(leftArm);

    const headGroup = new THREE.Group(); headGroup.position.set(0, 2.26, 0);
    headGroup.add(makeFNAFHeadMask(oliveMat, null, true));

    // Longues oreilles robotiques de lapin (gauche complète, droite cassée à mi-hauteur + fils)
    const lEar1 = makeLimbShell(0.085, 0.075, 0.32, oliveMat); lEar1.position.set(0.16, 0.56, 0); headGroup.add(lEar1);
    const lEarJoint = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), endoChrome); lEarJoint.position.set(0.16, 0.74, 0); headGroup.add(lEarJoint);
    const lEar2 = makeLimbShell(0.075, 0.065, 0.28, oliveMat); lEar2.position.set(0.19, 0.9, 0.04); lEar2.rotation.x = 0.28; headGroup.add(lEar2);

    const rEar1 = makeLimbShell(0.085, 0.075, 0.24, oliveMat); rEar1.position.set(-0.16, 0.52, 0); rEar1.rotation.z = 0.18; headGroup.add(rEar1);
    addCurvedWires(headGroup, -0.18, 0.64, 0.02, 0.95);

    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), bellyMat);
    muzzle.scale.set(1.35, 0.72, 0.95); muzzle.position.set(0, -0.01, 0.28); headGroup.add(muzzle);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), blackGlossMat);
    nose.scale.set(1.25, 0.8, 0.85); nose.position.set(0, 0.06, 0.38); headGroup.add(nose);

    const jaw = addDoubleJaw(headGroup, oliveMat, true);

    [-0.135, 0.135].forEach((ex) => {
      const eye = makeFNAFEye('#d8ff66', '#1c2410', true, true);
      eye.position.set(ex, 0.15, 0.25); headGroup.add(eye);
    });
    const eyeLight = new THREE.PointLight(0xb8ff33, 1.05, 5.2);
    eyeLight.position.set(0, 0.16, 0.55); headGroup.add(eyeLight);

    root.add(headGroup);
    return { root, parts: { leftLeg, rightLeg, leftArm, rightArm, headGroup, jaw } };
  }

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
        if (!visited.has(nxt)) { visited.add(nxt); queue.push(path.concat(nxt)); }
      }
    }
    return startIdx;
  }

  function nearestWaypoint(waypoints, x, z) {
    let best = 0, bestDist = Infinity;
    for (let i = 0; i < waypoints.length; i++) {
      const d = Math.hypot(waypoints[i].x - x, waypoints[i].z - z);
      if (d < bestDist) { bestDist = d; best = i; }
    }
    return best;
  }

  // Difficulté progressive des 7 Nuits (Nuit 1 Facile -> Nuit 7 Cauchemar 4/20)
  function getNightConfig(night) {
    const n = Math.max(1, Math.min(7, night));
    const labels = [
      'Facile', 'Normal', 'Tendu', 'Difficile', 'Très difficile', 'Extrême', 'CAUCHEMAR 4/20'
    ];
    return {
      label: labels[n - 1],
      speedScale: 0.82 + (n - 1) * 0.13,         // 0.82x -> 1.60x
      visionBonus: (n - 1) * 1.15,               // +0m -> +6.9m
      memorySec: 2.4 + (n - 1) * 0.65,           // 2.4s -> 6.3s
      delayFactor: Math.max(0.15, 1.15 - (n - 1) * 0.16),
      drainScale: 0.85 + (n - 1) * 0.12          // Batterie & air plus exigeants
    };
  }

  function createAll(scene, map, night) {
    const diff = getNightConfig(night);

    const specs = [
      {
        id: 'shadowstrip',
        name: 'Shadowstrip (le chat tigré)',
        shortName: 'Shadowstrip',
        builder: buildShadowstrip,
        startWp: 2,
        patrolWps: [0, 2, 4, 5, 3, 6],
        baseSpeed: 2.85 * diff.speedScale,
        chaseSpeed: 4.55 * diff.speedScale,
        activationDelay: 6 * diff.delayFactor,
        stunnedByFlashlight: true, // Comme Withered Foxy !
        soundRadiusBonus: 0,
        maskResistant: false
      },
      {
        id: 'jazzy',
        name: 'Jazzy (le pingouin)',
        shortName: 'Jazzy',
        builder: buildJazzy,
        startWp: 0,
        patrolWps: [0, 1, 8, 10, 4, 2],
        baseSpeed: 2.45 * diff.speedScale,
        chaseSpeed: 4.0 * diff.speedScale,
        activationDelay: 12 * diff.delayFactor,
        playsSax: true,
        soundRadiusBonus: 9, // Comme Music Man : très sensible au bruit de course !
        stunnedByFlashlight: false,
        maskResistant: false
      },
      {
        id: 'buddy',
        name: 'Buddy (le bon chien)',
        shortName: 'Buddy',
        builder: buildBuddy,
        startWp: 9,
        patrolWps: [9, 14, 10, 4, 5, 2],
        baseSpeed: 2.55 * diff.speedScale,
        chaseSpeed: 4.1 * diff.speedScale,
        activationDelay: 18 * diff.delayFactor,
        stunnedByFlashlight: false,
        soundRadiusBonus: 2,
        maskResistant: false
      },
      {
        id: 'gravy',
        name: 'Gravy (le cochon)',
        shortName: 'Gravy',
        builder: buildGravy,
        startWp: 11,
        patrolWps: [11, 12, 3, 6, 5, 2],
        baseSpeed: 2.6 * diff.speedScale,
        chaseSpeed: 4.25 * diff.speedScale,
        activationDelay: 22 * diff.delayFactor,
        stunnedByFlashlight: false,
        soundRadiusBonus: 4,
        maskResistant: false // Le masque protège contre TOUS les animatroniques !
      }
    ];

    // NUIT 7 : Sprint Rap (le Chef) rejoint la chasse !
    if (night === 7) {
      specs.push({
        id: 'sprintrap',
        name: 'Sprint Rap (le Chef)',
        shortName: 'Sprint Rap',
        builder: buildSprintRap,
        startWp: 5,
        patrolWps: [5, 2, 0, 4, 3, 6, 9, 11],
        baseSpeed: 2.9 * diff.speedScale,
        chaseSpeed: 4.55 * diff.speedScale,
        activationDelay: 2.0,
        stunnedByFlashlight: false,
        soundRadiusBonus: 8,
        maskResistant: false,
        isBoss: true
      });
    }

    const list = specs.map((spec) => {
      const built = spec.builder();
      built.root.scale.setScalar(spec.isBoss ? 1.16 : 1.08);
      built.root.traverse((obj) => {
        if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = true; }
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
        stunTimer: 0,
        hurtTimer: 0,
        hp: spec.isBoss ? 5 : 3,
        maxHp: spec.isBoss ? 5 : 3,
        defeated: false,
        chaseMemory: 0,
        stepTimer: 0,
        saxTimer: 4 + Math.random() * 5,
        animPhase: Math.random() * 10
      };
    });

    function damageAnimatronic(a, amount, stunSec, onBossDefeated) {
      if (a.defeated) return false;
      a.hp = Math.max(0, a.hp - amount);
      a.hurtTimer = stunSec || 4.0;
      a.state = 'patrol';
      if (a.hp <= 0) {
        a.defeated = true;
        // L'animatronique s'effondre au sol hors service !
        a.mesh.rotation.x = -Math.PI / 2.1;
        a.mesh.position.y = 0.35;
        if (a.spec.isBoss && onBossDefeated) {
          onBossDefeated();
        }
      }
      return true;
    }

    function alertSound(x, z, radius) {
      const goalWp = nearestWaypoint(map.waypoints, x, z);
      list.forEach((a) => {
        if (a.state === 'waiting' || a.state === 'fooled') return;
        const d = Math.hypot(a.mesh.position.x - x, a.mesh.position.z - z);
        if (d < radius + a.spec.soundRadiusBonus && a.state !== 'chase') {
          a.state = 'investigate';
          a.targetWp = goalWp;
        }
      });
    }

    function update(dt, playerPos, playerForward, flashlightOn, wearingMask, isHiding, playerMoving, onCatch, onTrapHit, onBossDefeated) {
      let minDist = Infinity;

      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        if (a.defeated) continue;
        const pos = a.mesh.position;

        if (a.state === 'waiting') {
          a.waitTimer -= dt;
          if (a.waitTimer <= 0) a.state = 'patrol';
          continue;
        }

        // Animatronique blessé / court-circuité / piégé dans un trou
        if (a.hurtTimer > 0) {
          a.hurtTimer -= dt;
          a.parts.headGroup.rotation.z = Math.sin(a.hurtTimer * 40) * 0.35;
          a.parts.leftArm.rotation.x = -0.8 + Math.sin(a.hurtTimer * 30) * 0.4;
          a.parts.rightArm.rotation.x = -0.8 - Math.sin(a.hurtTimer * 30) * 0.4;
          continue;
        }

        // Vérifier si l'animatronique marche dans un trou piégé (Pelle Nuit 7 !)
        if (map.traps && map.traps.length > 0) {
          for (let t = 0; t < map.traps.length; t++) {
            const tr = map.traps[t];
            if (tr.triggered) continue;
            if (Math.hypot(pos.x - tr.x, pos.z - tr.z) < 1.15) {
              tr.triggered = true;
              damageAnimatronic(a, 2, 5.5, onBossDefeated);
              if (onTrapHit) onTrapHit(a);
              break;
            }
          }
          if (a.defeated || a.hurtTimer > 0) continue;
        }

        const dxP = playerPos.x - pos.x;
        const dzP = playerPos.z - pos.z;
        const distPlayer = Math.hypot(dxP, dzP);
        if (distPlayer < minDist) minDist = distPlayer;

        if (a.spec.playsSax) {
          a.saxTimer -= dt;
          if (a.saxTimer <= 0) {
            a.saxTimer = 6.5 + Math.random() * 6.5;
            if (distPlayer < 22) SoundEngine.playJazzySax(Math.max(0.05, 1 - distPlayer / 22));
          }
        }

        // Particularité Foxy : la lampe torche braquée sur Shadowstrip l'éblouit !
        if (a.spec.stunnedByFlashlight && flashlightOn && !isHiding && distPlayer < 13 && playerForward) {
          const toX = (pos.x - playerPos.x) / (distPlayer || 1);
          const toZ = (pos.z - playerPos.z) / (distPlayer || 1);
          const dot = toX * playerForward.x + toZ * playerForward.z;
          if (dot > 0.88 && map.hasLineOfSight(playerPos.x, playerPos.z, pos.x, pos.z)) {
            a.stunTimer = 0.7;
          }
        }
        if (a.stunTimer > 0) a.stunTimer -= dt;

        // Le masque protège Amaya contre TOUTES les attaques des 4 animatroniques !
        const maskEffective = wearingMask;

        if (a.state === 'fooled') {
          a.fooledTimer -= dt;
          a.parts.headGroup.rotation.z = Math.sin(a.fooledTimer * 5) * 0.25;
          if (a.fooledTimer <= 0) {
            a.parts.headGroup.rotation.z = 0;
            a.state = 'patrol';
            let farWp = a.spec.patrolWps[0], maxD = -1;
            a.spec.patrolWps.forEach((wpId) => {
              const d = Math.hypot(map.waypoints[wpId].x - playerPos.x, map.waypoints[wpId].z - playerPos.z);
              if (d > maxD) { maxD = d; farWp = wpId; }
            });
            a.targetWp = farWp;
          }
          continue;
        }

        const visionRange = (flashlightOn ? 14.0 : 8.5) + diff.visionBonus;
        const canSee = !isHiding && distPlayer < visionRange && map.hasLineOfSight(pos.x, pos.z, playerPos.x, playerPos.z);

        if (canSee && maskEffective) {
          if (distPlayer < 4.5) {
            a.state = 'fooled';
            a.fooledTimer = 1.6;
            continue;
          }
        } else if (canSee && !maskEffective) {
          a.state = 'chase';
          a.chaseMemory = diff.memorySec;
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

        let goalX = pos.x, goalZ = pos.z;
        let moveSpeed = a.spec.baseSpeed;

        if (a.state === 'chase') {
          moveSpeed = a.spec.chaseSpeed;
          if (canSee) {
            goalX = playerPos.x; goalZ = playerPos.z;
          } else {
            const pWp = nearestWaypoint(map.waypoints, playerPos.x, playerPos.z);
            const curWp = nearestWaypoint(map.waypoints, pos.x, pos.z);
            const nextIdx = findNextWaypoint(map.waypoints, curWp, pWp);
            goalX = map.waypoints[nextIdx].x; goalZ = map.waypoints[nextIdx].z;
          }
        } else {
          const curWp = nearestWaypoint(map.waypoints, pos.x, pos.z);
          if (Math.hypot(map.waypoints[a.targetWp].x - pos.x, map.waypoints[a.targetWp].z - pos.z) < 1.1) {
            a.state = 'patrol';
            a.targetWp = a.spec.patrolWps[Math.floor(Math.random() * a.spec.patrolWps.length)];
          }
          const nextIdx = findNextWaypoint(map.waypoints, curWp, a.targetWp);
          goalX = map.waypoints[nextIdx].x; goalZ = map.waypoints[nextIdx].z;
        }

        if (a.stunTimer > 0) moveSpeed *= 0.22;

        const dirX = goalX - pos.x;
        const dirZ = goalZ - pos.z;
        const len = Math.hypot(dirX, dirZ);

        if (len > 0.08) {
          const step = Math.min(len, moveSpeed * dt);
          pos.x += (dirX / len) * step;
          pos.z += (dirZ / len) * step;
          map.resolveCollision(pos, 0.55);

          const targetYaw = Math.atan2(dirX, dirZ);
          let diffYaw = targetYaw - a.mesh.rotation.y;
          while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
          while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
          a.mesh.rotation.y += diffYaw * Math.min(1, dt * 8);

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
            if (distPlayer < 16) SoundEngine.playMetalStep(Math.max(0, 1 - distPlayer / 16));
          }
        }
      }

      return minDist;
    }

    function dispose() {
      list.forEach((a) => scene.remove(a.mesh));
    }

    return { list, diff, alertSound, damageAnimatronic, update, dispose };
  }

  function createTitleShowcase(scene) {
    const grp = new THREE.Group();
    const s = buildShadowstrip(); s.root.position.set(0, 0.7, -14.8); grp.add(s.root);
    const j = buildJazzy(); j.root.position.set(-2.3, 0.7, -15.4); j.root.rotation.y = 0.25; grp.add(j.root);
    const b = buildBuddy(); b.root.position.set(2.3, 0.7, -15.4); b.root.rotation.y = -0.25; grp.add(b.root);
    const g = buildGravy(); g.root.position.set(4.1, 0.7, -16.0); g.root.rotation.y = -0.45; grp.add(g.root);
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

  return { createAll, createTitleShowcase, getNightConfig };
})();
