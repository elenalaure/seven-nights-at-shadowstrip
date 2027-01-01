// Vrais modèles 3D sculptés et lisses style FNAF (ZERO blocs Minecraft, ZERO sprites plats !)
// Shadowstrip (chat tigré), Gravy (cochon cuisinier), Buddy (bon chien), Jazzy (pingouin musicien)
window.AnimatronicManager = (function () {
  // === MATÉRIAUX & TEXTURES FNAF ===
  const endoMetal = new THREE.MeshStandardMaterial({
    color: 0x454b54,
    roughness: 0.32,
    metalness: 0.88
  });
  const darkJointMat = new THREE.MeshStandardMaterial({
    color: 0x1b1e23,
    roughness: 0.4,
    metalness: 0.8
  });
  const blackGlossMat = new THREE.MeshStandardMaterial({
    color: 0x0b0b0e,
    roughness: 0.18,
    metalness: 0.35
  });
  // Bump map procédurale pour donner un vrai relief de peluche usée FNAF sous la lampe torche
  function makePlushBumpMap() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#808080';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4500; i++) {
      const v = 90 + Math.floor(Math.random() * 80);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }
  const plushBump = makePlushBumpMap();

  const creamPlushMat = new THREE.MeshStandardMaterial({
    color: 0xe2dad0,
    bumpMap: plushBump,
    bumpScale: 0.018,
    roughness: 0.86,
    metalness: 0.04
  });
  const teethMat = new THREE.MeshStandardMaterial({
    color: 0xeae4d3,
    roughness: 0.35,
    metalness: 0.08
  });

  // Texture peluche usée / salie façon FNAF
  function makeWornPlushTexture(baseHex, stripeHex, stainHex) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 256, 256);

    // Rayures tigrées organiques si demandées (Shadowstrip)
    if (stripeHex) {
      g.fillStyle = stripeHex;
      for (let y = 10; y < 256; y += 36) {
        g.beginPath();
        g.moveTo(0, y);
        g.quadraticCurveTo(64, y + 12, 128, y - 5);
        g.quadraticCurveTo(192, y + 14, 256, y);
        g.lineTo(256, y + 11);
        g.quadraticCurveTo(192, y + 23, 128, y + 6);
        g.quadraticCurveTo(64, y + 21, 0, y + 11);
        g.closePath();
        g.fill();
      }
    }

    // Grain de peluche + salissures FNAF
    for (let i = 0; i < 900; i++) {
      g.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.04)';
      g.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
    }
    if (stainHex) {
      g.fillStyle = stainHex;
      for (let i = 0; i < 12; i++) {
        g.beginPath();
        g.arc(Math.random() * 256, Math.random() * 256, 8 + Math.random() * 16, 0, Math.PI * 2);
        g.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  // Helpers de sculpture 3D lisse
  function makeCapsuleSegment(rTop, rBot, len, mat) {
    const grp = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, 18), mat);
    grp.add(cyl);
    const capTop = new THREE.Mesh(new THREE.SphereGeometry(rTop, 16, 12), mat);
    capTop.position.y = len / 2;
    grp.add(capTop);
    const capBot = new THREE.Mesh(new THREE.SphereGeometry(rBot, 16, 12), mat);
    capBot.position.y = -len / 2;
    grp.add(capBot);
    return grp;
  }

  function makeEndoPipe(len, radius) {
    const grp = new THREE.Group();
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 12), endoMetal);
    grp.add(rod);
    const rings = Math.max(3, Math.floor(len / 0.08));
    for (let i = 0; i < rings; i++) {
      const y = -len / 2 + ((i + 0.5) / rings) * len;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.25, radius * 0.28, 6, 12), darkJointMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y;
      grp.add(ring);
    }
    return grp;
  }

  function addFrayedWires(parent, x, y, z, scale) {
    const s = scale || 1;
    const cols = [0xe63946, 0x00b4d8, 0x06d6a0, 0xffbe0b];
    cols.forEach((col, i) => {
      const wire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011 * s, 0.009 * s, 0.22 * s, 6),
        new THREE.MeshBasicMaterial({ color: col })
      );
      wire.position.set(x + (i - 1.5) * 0.025 * s, y, z);
      wire.rotation.z = (i - 1.5) * 0.36;
      wire.rotation.x = (i % 2 === 0 ? 0.28 : -0.22);
      parent.add(wire);
    });
  }

  function makeAnimatronicFoot(mat, withClaws) {
    const foot = new THREE.Group();
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), mat);
    base.scale.set(1.05, 0.55, 1.45);
    base.position.set(0, 0.07, 0.06);
    foot.add(base);
    [-0.1, 0, 0.1].forEach((tx) => {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), mat);
      toe.scale.set(0.95, 0.72, 1.2);
      toe.position.set(tx, 0.055, 0.22);
      foot.add(toe);
      if (withClaws) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.07, 8), blackGlossMat);
        claw.rotation.x = Math.PI / 2.2;
        claw.position.set(tx, 0.045, 0.3);
        foot.add(claw);
      }
    });
    return foot;
  }

  function makeEndoFoot() {
    const foot = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.28), endoMetal);
    plate.position.set(0, 0.04, 0.05);
    foot.add(plate);
    [-0.08, 0, 0.08].forEach((tx) => {
      const toe = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.14), endoMetal);
      toe.position.set(tx, 0.035, 0.23);
      foot.add(toe);
    });
    return foot;
  }

  function makeGlossyEye(irisHex, scleraHex, glow) {
    const eye = new THREE.Group();
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.094, 16, 14), blackGlossMat);
    eye.add(socket);
    const ballMat = new THREE.MeshStandardMaterial({
      color: scleraHex,
      roughness: 0.08,
      metalness: 0.1,
      emissive: glow ? irisHex : 0x000000,
      emissiveIntensity: glow ? 0.38 : 0
    });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 14), ballMat);
    ball.position.z = 0.025;
    eye.add(ball);
    // Paupière supérieure lourde typique FNAF
    const eyelid = new THREE.Mesh(
      new THREE.SphereGeometry(0.078, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.44),
      darkJointMat
    );
    eyelid.position.z = 0.025;
    eyelid.rotation.x = -0.25;
    eye.add(eyelid);
    const iris = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 14, 12),
      new THREE.MeshBasicMaterial({ color: irisHex })
    );
    iris.scale.set(1, 1, 0.55);
    iris.position.z = 0.082;
    eye.add(iris);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), blackGlossMat);
    pupil.position.z = 0.098;
    eye.add(pupil);
    return eye;
  }

  function makePaw(mat, withClaws) {
    const paw = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 14), mat);
    palm.scale.set(1.1, 1.0, 0.78);
    paw.add(palm);
    [-0.085, -0.028, 0.028, 0.085].forEach((fx, i) => {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), mat);
      f.scale.set(0.85, 1.35, 0.85);
      f.position.set(fx, -0.11 - (i === 1 || i === 2 ? 0.02 : 0), 0.03);
      paw.add(f);
      if (withClaws) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.095, 8), blackGlossMat);
        claw.rotation.x = Math.PI;
        claw.position.set(fx, -0.19 - (i === 1 || i === 2 ? 0.02 : 0), 0.05);
        paw.add(claw);
      }
    });
    return paw;
  }

  // =========================================================================
  // 1. SHADOWSTRIP — Chat tigré chasseur (3D sculpté lisse)
  // =========================================================================
  function buildShadowstrip() {
    const root = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({
      map: makeWornPlushTexture('#cf8e3c', '#4e2d13', 'rgba(30,20,10,0.18)'),
      bumpMap: plushBump,
      bumpScale: 0.022,
      roughness: 0.82,
      metalness: 0.05
    });
    const collarMat = new THREE.MeshStandardMaterial({ color: 0x7c3f23, roughness: 0.55 });
    const silverMat = new THREE.MeshStandardMaterial({ color: 0x9ca5b0, roughness: 0.3, metalness: 0.82 });

    // Bassin arrondi
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), furMat);
    pelvis.scale.set(1.05, 0.65, 0.82);
    pelvis.position.y = 0.98;
    root.add(pelvis);

    // Jambe droite (complète)
    const rightLeg = new THREE.Group();
    rightLeg.position.set(-0.22, 0.92, 0);
    const rThigh = makeCapsuleSegment(0.145, 0.125, 0.34, furMat);
    rThigh.position.y = -0.22;
    rightLeg.add(rThigh);
    const rKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkJointMat);
    rKnee.position.y = -0.44;
    rightLeg.add(rKnee);
    const rShin = makeCapsuleSegment(0.12, 0.105, 0.32, furMat);
    rShin.position.y = -0.66;
    rightLeg.add(rShin);
    const rFoot = makeAnimatronicFoot(furMat, true);
    rFoot.position.y = -0.92;
    rightLeg.add(rFoot);
    root.add(rightLeg);

    // Jambe gauche (tibia endosquelette métallique visible !)
    const leftLeg = new THREE.Group();
    leftLeg.position.set(0.22, 0.92, 0);
    const lThigh = makeCapsuleSegment(0.145, 0.125, 0.34, furMat);
    lThigh.position.y = -0.22;
    leftLeg.add(lThigh);
    const lKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkJointMat);
    lKnee.position.y = -0.44;
    leftLeg.add(lKnee);
    const lEndoShin = makeEndoPipe(0.42, 0.055);
    lEndoShin.position.y = -0.66;
    leftLeg.add(lEndoShin);
    const lFoot = makeAnimatronicFoot(furMat, true);
    lFoot.position.y = -0.92;
    leftLeg.add(lFoot);
    root.add(leftLeg);

    // Colonne endosquelette & côtes apparentes côté droit
    const spine = makeEndoPipe(0.32, 0.075);
    spine.position.y = 1.15;
    root.add(spine);
    for (let r = 0; r < 3; r++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 8, 14, Math.PI), endoMetal);
      rib.position.set(-0.14, 1.18 + r * 0.08, 0.05);
      rib.rotation.x = Math.PI / 2;
      rib.rotation.z = Math.PI / 2;
      root.add(rib);
    }

    // Torse arrondi + ventre crème
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.4, 22, 18), furMat);
    torso.scale.set(0.98, 1.18, 0.78);
    torso.position.y = 1.54;
    root.add(torso);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 14), creamPlushMat);
    belly.scale.set(0.9, 1.18, 0.55);
    belly.position.set(0.03, 1.48, 0.21);
    root.add(belly);

    // Collier cuir marron + pendentif cœur métallique sculpté
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 12, 24), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.98;
    root.add(collar);
    const heartGrp = new THREE.Group();
    heartGrp.position.set(0, 1.82, 0.28);
    const hL = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), silverMat);
    hL.position.set(-0.04, 0.03, 0);
    const hR = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), silverMat);
    hR.position.set(0.04, 0.03, 0);
    const hBot = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.12, 12), silverMat);
    hBot.rotation.x = Math.PI;
    hBot.position.set(0, -0.04, 0);
    heartGrp.add(hL, hR, hBot);
    heartGrp.scale.set(1, 1, 0.42);
    root.add(heartGrp);

    // Bras droit (haut endosquelette métallique apparent !)
    const rightArm = new THREE.Group();
    rightArm.position.set(-0.48, 1.86, 0);
    rightArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), furMat));
    const rUpperEndo = makeEndoPipe(0.34, 0.052);
    rUpperEndo.position.y = -0.22;
    rightArm.add(rUpperEndo);
    const rFore = makeCapsuleSegment(0.105, 0.095, 0.28, furMat);
    rFore.position.y = -0.54;
    rightArm.add(rFore);
    const rPaw = makePaw(furMat, true);
    rPaw.position.y = -0.78;
    rightArm.add(rPaw);
    root.add(rightArm);

    // Bras gauche (complet avec griffes noires)
    const leftArm = new THREE.Group();
    leftArm.position.set(0.48, 1.86, 0);
    leftArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), furMat));
    const lUpper = makeCapsuleSegment(0.11, 0.1, 0.28, furMat);
    lUpper.position.y = -0.22;
    leftArm.add(lUpper);
    const lElbow = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), darkJointMat);
    lElbow.position.y = -0.4;
    leftArm.add(lElbow);
    const lFore = makeCapsuleSegment(0.105, 0.095, 0.28, furMat);
    lFore.position.y = -0.56;
    leftArm.add(lFore);
    const lPaw = makePaw(furMat, true);
    lPaw.position.y = -0.8;
    leftArm.add(lPaw);
    root.add(leftArm);

    // Tête de chat tigré sculptée
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.24, 0);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.33, 24, 20), furMat);
    skull.scale.set(1.06, 1.02, 0.96);
    skull.position.y = 0.1;
    headGroup.add(skull);

    // Joues de chat sculptées
    [-0.24, 0.24].forEach((cx) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 14), furMat);
      cheek.scale.set(1.15, 0.78, 0.85);
      cheek.position.set(cx, -0.02, 0.12);
      headGroup.add(cheek);
    });

    // Crâne métallique apparent côté droit + oreille gauche coupée à fils colorés
    const endoSkull = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), endoMetal);
    endoSkull.position.set(-0.2, 0.26, 0.04);
    headGroup.add(endoSkull);
    const earStub = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.18, 12), furMat);
    earStub.position.set(0.22, 0.42, 0);
    earStub.rotation.z = -0.3;
    headGroup.add(earStub);
    addFrayedWires(headGroup, 0.27, 0.48, 0, 1.1);

    // Museau blanc arrondi + truffe + moustaches
    [-0.095, 0.095].forEach((mx) => {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), creamPlushMat);
      pad.scale.set(1.1, 0.78, 0.95);
      pad.position.set(mx, -0.01, 0.28);
      headGroup.add(pad);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), blackGlossMat);
    nose.scale.set(1.25, 0.8, 0.85);
    nose.position.set(0, 0.05, 0.36);
    headGroup.add(nose);

    [-1, 1].forEach((side) => {
      for (let w = -1; w <= 1; w++) {
        const whisk = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.003, 0.26, 5), blackGlossMat);
        whisk.rotation.z = Math.PI / 2 + side * w * 0.2;
        whisk.position.set(side * 0.26, -0.01 + w * 0.035, 0.3);
        headGroup.add(whisk);
      }
    });

    // Mâchoire inférieure articulée + crocs acérés + langue rose
    const jaw = new THREE.Group();
    jaw.position.set(0, -0.1, 0.1);
    const jawBase = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 12), furMat);
    jawBase.scale.set(1.05, 0.45, 1.15);
    jawBase.position.set(0, -0.05, 0.14);
    jaw.add(jawBase);
    const tongue = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xc95b77, roughness: 0.45 })
    );
    tongue.scale.set(1.1, 0.35, 1.2);
    tongue.position.set(0, -0.01, 0.18);
    jaw.add(tongue);
    [-0.12, 0.12].forEach((fx) => {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.1, 8), teethMat);
      fang.position.set(fx, 0.04, 0.26);
      jaw.add(fang);
    });
    headGroup.add(jaw);

    // Yeux cramoisis luisants
    [-0.135, 0.135].forEach((ex) => {
      const eye = makeGlossyEye(0xd9044e, 0x3b0d1b, true);
      eye.position.set(ex, 0.14, 0.25);
      headGroup.add(eye);
    });

    const eyeLight = new THREE.PointLight(0xd9044e, 0.9, 4.5);
    eyeLight.position.set(0, 0.15, 0.55);
    headGroup.add(eyeLight);

    root.add(headGroup);
    return { root, parts: { leftLeg, rightLeg, leftArm, rightArm, headGroup, jaw } };
  }

  // =========================================================================
  // 2. GRAVY — Cochon cuisinier (3D sculpté lisse)
  // =========================================================================
  function buildGravy() {
    const root = new THREE.Group();
    const pinkMat = new THREE.MeshStandardMaterial({
      map: makeWornPlushTexture('#e69aa9', null, 'rgba(165, 22, 32, 0.22)'),
      bumpMap: plushBump,
      bumpScale: 0.02,
      roughness: 0.78,
      metalness: 0.05
    });
    const apronMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createGravyApron(),
      roughness: 0.85,
      side: THREE.DoubleSide
    });
    const toqueMat = new THREE.MeshStandardMaterial({
      map: makeWornPlushTexture('#e5e3dc', null, 'rgba(180, 24, 34, 0.28)'),
      roughness: 0.88
    });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xd6dde6, roughness: 0.18, metalness: 0.92 });

    // Bassin
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 14), pinkMat);
    pelvis.scale.set(1.06, 0.65, 0.85);
    pelvis.position.y = 0.98;
    root.add(pelvis);

    // Jambe droite (rose complète)
    const rightLeg = new THREE.Group();
    rightLeg.position.set(-0.22, 0.92, 0);
    const rThigh = makeCapsuleSegment(0.15, 0.13, 0.34, pinkMat);
    rThigh.position.y = -0.22;
    rightLeg.add(rThigh);
    const rKnee = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), darkJointMat);
    rKnee.position.y = -0.44;
    rightLeg.add(rKnee);
    const rShin = makeCapsuleSegment(0.13, 0.11, 0.32, pinkMat);
    rShin.position.y = -0.66;
    rightLeg.add(rShin);
    const rFoot = makeAnimatronicFoot(pinkMat, false);
    rFoot.position.y = -0.92;
    rightLeg.add(rFoot);
    root.add(rightLeg);

    // Jambe gauche (tibia & pied 100% endosquelette métallique + fils colorés au genou !)
    const leftLeg = new THREE.Group();
    leftLeg.position.set(0.22, 0.92, 0);
    const lThigh = makeCapsuleSegment(0.15, 0.13, 0.34, pinkMat);
    lThigh.position.y = -0.22;
    leftLeg.add(lThigh);
    const lKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkJointMat);
    lKnee.position.y = -0.44;
    leftLeg.add(lKnee);
    addFrayedWires(leftLeg, 0, -0.46, 0.08, 1.0);
    const lEndoShin = makeEndoPipe(0.42, 0.052);
    lEndoShin.position.y = -0.67;
    leftLeg.add(lEndoShin);
    const lEndoFoot = makeEndoFoot();
    lEndoFoot.position.y = -0.92;
    leftLeg.add(lEndoFoot);
    root.add(leftLeg);

    // Torse rond + Tablier de boucher courbé en 3D
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), pinkMat);
    torso.scale.set(1.0, 1.18, 0.82);
    torso.position.y = 1.54;
    root.add(torso);

    const apron = new THREE.Mesh(
      new THREE.CylinderGeometry(0.37, 0.4, 0.98, 20, 1, true, -Math.PI * 0.34, Math.PI * 0.68),
      apronMat
    );
    apron.position.y = 1.38;
    root.add(apron);

    // Bras droit (avant-bras endo partiel)
    const rightArm = new THREE.Group();
    rightArm.position.set(-0.5, 1.84, 0);
    rightArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), pinkMat));
    const rUpper = makeCapsuleSegment(0.115, 0.1, 0.28, pinkMat);
    rUpper.position.y = -0.22;
    rightArm.add(rUpper);
    const rEndoFore = makeEndoPipe(0.28, 0.05);
    rEndoFore.position.y = -0.54;
    rightArm.add(rEndoFore);
    const rHand = makePaw(pinkMat, false);
    rHand.position.y = -0.78;
    rightArm.add(rHand);
    root.add(rightArm);

    // Bras gauche tenant le COUTEAU DE CUISINE 3D !
    const leftArm = new THREE.Group();
    leftArm.position.set(0.5, 1.84, 0);
    leftArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), pinkMat));
    const lUpper = makeCapsuleSegment(0.115, 0.1, 0.28, pinkMat);
    lUpper.position.y = -0.22;
    leftArm.add(lUpper);
    const lFore = makeCapsuleSegment(0.11, 0.095, 0.28, pinkMat);
    lFore.position.y = -0.54;
    leftArm.add(lFore);
    const lHand = makePaw(pinkMat, false);
    lHand.position.y = -0.78;
    leftArm.add(lHand);

    const knife = new THREE.Group();
    knife.position.set(0, -0.78, 0.14);
    const kHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.22, 10), blackGlossMat);
    kHandle.rotation.x = Math.PI / 2;
    knife.add(kHandle);
    const kBlade = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.1, 0.42), bladeMat);
    kBlade.position.set(0, 0.02, 0.31);
    knife.add(kBlade);
    const kStain = new THREE.Mesh(
      new THREE.PlaneGeometry(0.02, 0.09),
      new THREE.MeshBasicMaterial({ color: 0x9e121b, side: THREE.DoubleSide })
    );
    kStain.position.set(0.011, 0.01, 0.42);
    kStain.rotation.y = Math.PI / 2;
    knife.add(kStain);
    leftArm.add(knife);
    root.add(leftArm);

    // Tête de cochon sculptée + Toque de chef bouffante
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.24, 0);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 20), pinkMat);
    skull.scale.set(1.06, 1.0, 0.96);
    skull.position.y = 0.1;
    headGroup.add(skull);

    // Oreilles de cochon (droite pliée/abîmée)
    const rEar = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 12), pinkMat);
    rEar.position.set(-0.3, 0.36, 0);
    rEar.rotation.z = 0.85;
    headGroup.add(rEar);
    const lEar = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 12), pinkMat);
    lEar.position.set(0.3, 0.38, 0);
    lEar.rotation.z = -0.55;
    headGroup.add(lEar);

    // Toque de chef blanche sculptée (base + 4 bouffants)
    const toqueBand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.17, 0.2, 18), toqueMat);
    toqueBand.position.set(0, 0.46, 0);
    headGroup.add(toqueBand);
    [[0, 0.62, 0, 0.22], [-0.12, 0.62, 0.06, 0.15], [0.12, 0.62, 0.06, 0.15], [0, 0.64, -0.1, 0.16]].forEach(([x, y, z, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), toqueMat);
      puff.position.set(x, y, z);
      headGroup.add(puff);
    });

    // Groin rond de cochon + narines
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.16, 0.16, 18), pinkMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.01, 0.34);
    headGroup.add(snout);
    [-0.05, 0.05].forEach((nx) => {
      const nos = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), blackGlossMat);
      nos.position.set(nx, 0.01, 0.42);
      headGroup.add(nos);
    });

    // Mâchoire articulée avec dents
    const jaw = new THREE.Group();
    jaw.position.set(0, -0.12, 0.1);
    const jawBase = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), pinkMat);
    jawBase.scale.set(1.08, 0.45, 1.05);
    jawBase.position.set(0, -0.05, 0.14);
    jaw.add(jawBase);
    for (let t = -2; t <= 2; t++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.055, 0.03), teethMat);
      tooth.position.set(t * 0.055, 0.02, 0.28);
      jaw.add(tooth);
    }
    headGroup.add(jaw);

    // Yeux bleu-vert lumineux + cicatrice sombre sur l'œil droit
    [-0.135, 0.135].forEach((ex) => {
      const eye = makeGlossyEye(0x2ec4b6, 0xd8f3f0, true);
      eye.position.set(ex, 0.14, 0.26);
      headGroup.add(eye);
    });
    const eyeLight = new THREE.PointLight(0x2ec4b6, 0.85, 4.2);
    eyeLight.position.set(0, 0.15, 0.55);
    headGroup.add(eyeLight);

    root.add(headGroup);
    return { root, parts: { leftLeg, rightLeg, leftArm, rightArm, headGroup, jaw } };
  }

  // =========================================================================
  // 3. BUDDY — Le Bon Chien (3D sculpté lisse)
  // =========================================================================
  function buildBuddy() {
    const root = new THREE.Group();
    const tanMat = new THREE.MeshStandardMaterial({
      map: makeWornPlushTexture('#d69c4e', null, 'rgba(60,35,15,0.16)'),
      bumpMap: plushBump,
      bumpScale: 0.022,
      roughness: 0.84
    });
    const brownMat = new THREE.MeshStandardMaterial({
      map: makeWornPlushTexture('#964720', null, 'rgba(30,15,5,0.18)'),
      bumpMap: plushBump,
      bumpScale: 0.022,
      roughness: 0.84
    });
    const pinkCollar = new THREE.MeshStandardMaterial({ color: 0xd45d82, roughness: 0.5 });
    const tagMat = new THREE.MeshBasicMaterial({ map: TextureFactory.createBuddyTag() });

    // Bassin
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), tanMat);
    pelvis.scale.set(1.05, 0.65, 0.82);
    pelvis.position.y = 0.98;
    root.add(pelvis);

    // Jambe droite (tibia endosquelette + pied marron !)
    const rightLeg = new THREE.Group();
    rightLeg.position.set(-0.22, 0.92, 0);
    const rThigh = makeCapsuleSegment(0.145, 0.125, 0.34, tanMat);
    rThigh.position.y = -0.22;
    rightLeg.add(rThigh);
    const rKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkJointMat);
    rKnee.position.y = -0.44;
    rightLeg.add(rKnee);
    const rEndoShin = makeEndoPipe(0.4, 0.052);
    rEndoShin.position.y = -0.66;
    rightLeg.add(rEndoShin);
    const rFoot = makeAnimatronicFoot(brownMat, false);
    rFoot.position.y = -0.92;
    rightLeg.add(rFoot);
    root.add(rightLeg);

    // Jambe gauche (dorée complète)
    const leftLeg = new THREE.Group();
    leftLeg.position.set(0.22, 0.92, 0);
    const lThigh = makeCapsuleSegment(0.145, 0.125, 0.34, tanMat);
    lThigh.position.y = -0.22;
    leftLeg.add(lThigh);
    const lKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkJointMat);
    lKnee.position.y = -0.44;
    leftLeg.add(lKnee);
    const lShin = makeCapsuleSegment(0.12, 0.105, 0.32, tanMat);
    lShin.position.y = -0.66;
    leftLeg.add(lShin);
    const lFoot = makeAnimatronicFoot(tanMat, false);
    lFoot.position.y = -0.92;
    leftLeg.add(lFoot);
    root.add(leftLeg);

    // Torse + ventre crème
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.4, 22, 18), tanMat);
    torso.scale.set(0.98, 1.18, 0.78);
    torso.position.y = 1.54;
    root.add(torso);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 14), creamPlushMat);
    belly.scale.set(0.88, 1.16, 0.54);
    belly.position.set(0, 1.48, 0.21);
    root.add(belly);

    // Collier rose + médaille os "BUDDY"
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 12, 24), pinkCollar);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.98;
    root.add(collar);
    const boneTag = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.13, 0.04), tagMat);
    boneTag.position.set(0, 1.82, 0.3);
    root.add(boneTag);

    // Bras droit (main 100% endosquelette métallique tenant la balle bleu-vert !)
    const rightArm = new THREE.Group();
    rightArm.position.set(-0.48, 1.84, 0);
    rightArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), tanMat));
    const rUpper = makeCapsuleSegment(0.11, 0.1, 0.28, tanMat);
    rUpper.position.y = -0.22;
    rightArm.add(rUpper);
    const rFore = makeCapsuleSegment(0.105, 0.095, 0.26, tanMat);
    rFore.position.y = -0.52;
    rightArm.add(rFore);
    const rEndoHand = makePaw(endoMetal, false);
    rEndoHand.position.y = -0.76;
    rightArm.add(rEndoHand);
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.55 })
    );
    ball.position.set(0.06, -0.78, 0.11);
    rightArm.add(ball);
    root.add(rightArm);

    // Bras gauche (épaule marron + avant-bras endo visible)
    const leftArm = new THREE.Group();
    leftArm.position.set(0.48, 1.84, 0);
    leftArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), brownMat));
    const lUpper = makeCapsuleSegment(0.11, 0.1, 0.28, tanMat);
    lUpper.position.y = -0.22;
    leftArm.add(lUpper);
    const lEndoFore = makeEndoPipe(0.28, 0.05);
    lEndoFore.position.y = -0.54;
    leftArm.add(lEndoFore);
    const lPaw = makePaw(tanMat, true);
    lPaw.position.y = -0.78;
    leftArm.add(lPaw);
    root.add(leftArm);

    // Tête de chien sculptée
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.24, 0);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.33, 24, 20), tanMat);
    skull.scale.set(1.04, 1.02, 0.96);
    skull.position.y = 0.1;
    headGroup.add(skull);

    // Grande tache marron sur la moitié gauche du visage
    const patch = new THREE.Mesh(
      new THREE.SphereGeometry(0.338, 20, 16, 0, Math.PI, 0, Math.PI),
      brownMat
    );
    patch.scale.set(1.04, 1.02, 0.96);
    patch.position.y = 0.1;
    headGroup.add(patch);

    // Grande oreille tombante marron (gauche) + oreille droite déchirée à fils colorés
    const floppyEar = makeCapsuleSegment(0.11, 0.13, 0.34, brownMat);
    floppyEar.scale.set(0.75, 1.0, 1.1);
    floppyEar.position.set(0.37, 0.12, 0);
    floppyEar.rotation.z = 0.22;
    headGroup.add(floppyEar);

    const tornEar = makeCapsuleSegment(0.09, 0.08, 0.14, tanMat);
    tornEar.position.set(-0.33, 0.32, 0);
    tornEar.rotation.z = -0.45;
    headGroup.add(tornEar);
    addFrayedWires(headGroup, -0.39, 0.26, 0, 1.0);

    // Museau blanc arrondi + truffe noire
    [-0.095, 0.095].forEach((mx) => {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), creamPlushMat);
      pad.scale.set(1.12, 0.8, 0.95);
      pad.position.set(mx, -0.01, 0.28);
      headGroup.add(pad);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 12), blackGlossMat);
    nose.scale.set(1.25, 0.82, 0.85);
    nose.position.set(0, 0.06, 0.37);
    headGroup.add(nose);

    const jaw = new THREE.Group();
    jaw.position.set(0, -0.1, 0.1);
    const jawBase = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 12), tanMat);
    jawBase.scale.set(1.02, 0.44, 1.12);
    jawBase.position.set(0, -0.05, 0.14);
    jaw.add(jawBase);
    for (let t = -2; t <= 2; t++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.05, 0.028), teethMat);
      tooth.position.set(t * 0.05, 0.02, 0.27);
      jaw.add(tooth);
    }
    headGroup.add(jaw);

    // Yeux bleu clair brillants
    [-0.13, 0.13].forEach((ex) => {
      const eye = makeGlossyEye(0x66b3ef, 0xeef6fc, true);
      eye.position.set(ex, 0.15, 0.25);
      headGroup.add(eye);
    });
    const eyeLight = new THREE.PointLight(0x66b3ef, 0.8, 4.0);
    eyeLight.position.set(0, 0.15, 0.55);
    headGroup.add(eyeLight);

    root.add(headGroup);
    return { root, parts: { leftLeg, rightLeg, leftArm, rightArm, headGroup, jaw } };
  }

  // =========================================================================
  // 4. JAZZY — Le Pingouin Musicien (3D sculpté lisse + saxophone doré)
  // =========================================================================
  function buildJazzy() {
    const root = new THREE.Group();
    const darkSuitMat = new THREE.MeshStandardMaterial({
      map: makeWornPlushTexture('#262830', null, 'rgba(90,95,105,0.14)'),
      bumpMap: plushBump,
      bumpScale: 0.02,
      roughness: 0.72,
      metalness: 0.12
    });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xd9b836, roughness: 0.45 });
    const redBowMat = new THREE.MeshStandardMaterial({ color: 0xc92228, roughness: 0.55 });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x4a2a18, roughness: 0.65 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xdcb43c, roughness: 0.25, metalness: 0.88 });

    // Bassin
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), darkSuitMat);
    pelvis.scale.set(1.04, 0.65, 0.84);
    pelvis.position.y = 0.98;
    root.add(pelvis);

    // Jambe droite (cuisse avec endo apparent)
    const rightLeg = new THREE.Group();
    rightLeg.position.set(-0.22, 0.92, 0);
    const rEndoThigh = makeEndoPipe(0.36, 0.055);
    rEndoThigh.position.y = -0.22;
    rightLeg.add(rEndoThigh);
    const rKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkJointMat);
    rKnee.position.y = -0.44;
    rightLeg.add(rKnee);
    const rShin = makeCapsuleSegment(0.125, 0.11, 0.32, darkSuitMat);
    rShin.position.y = -0.66;
    rightLeg.add(rShin);
    const rFoot = makeAnimatronicFoot(darkSuitMat, false);
    rFoot.position.y = -0.92;
    rightLeg.add(rFoot);
    root.add(rightLeg);

    // Jambe gauche (complète)
    const leftLeg = new THREE.Group();
    leftLeg.position.set(0.22, 0.92, 0);
    const lThigh = makeCapsuleSegment(0.145, 0.13, 0.34, darkSuitMat);
    lThigh.position.y = -0.22;
    leftLeg.add(lThigh);
    const lKnee = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkJointMat);
    lKnee.position.y = -0.44;
    leftLeg.add(lKnee);
    const lShin = makeCapsuleSegment(0.125, 0.11, 0.32, darkSuitMat);
    lShin.position.y = -0.66;
    leftLeg.add(lShin);
    const lFoot = makeAnimatronicFoot(darkSuitMat, false);
    lFoot.position.y = -0.92;
    leftLeg.add(lFoot);
    root.add(leftLeg);

    // Torse pingouin noir + ventre blanc + côtes endo visibles
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.41, 22, 18), darkSuitMat);
    torso.scale.set(0.98, 1.18, 0.8);
    torso.position.y = 1.54;
    root.add(torso);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), creamPlushMat);
    belly.scale.set(0.92, 1.18, 0.54);
    belly.position.set(0, 1.48, 0.21);
    root.add(belly);

    // Nœud papillon rouge sculpté
    const bowGrp = new THREE.Group();
    bowGrp.position.set(0, 1.94, 0.3);
    const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), redBowMat);
    bowGrp.add(bowKnot);
    [-0.12, 0.12].forEach((bx) => {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 12), redBowMat);
      wing.rotation.z = bx < 0 ? -Math.PI / 2 : Math.PI / 2;
      wing.scale.set(1, 1, 0.45);
      wing.position.x = bx;
      bowGrp.add(wing);
    });
    root.add(bowGrp);

    // Saxophone doré 3D courbé devant le torse jusqu'au bec !
    const sax = new THREE.Group();
    sax.position.set(-0.04, 1.66, 0.42);
    const saxNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.32, 12), brassMat);
    saxNeck.position.set(0.04, 0.22, -0.02);
    saxNeck.rotation.z = 0.22;
    sax.add(saxNeck);
    const saxBody = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.058, 0.42, 14), brassMat);
    saxBody.position.set(0, -0.08, 0);
    saxBody.rotation.z = 0.12;
    sax.add(saxBody);
    const saxCurve = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.048, 10, 16, Math.PI), brassMat);
    saxCurve.position.set(-0.1, -0.26, 0.02);
    saxCurve.rotation.z = Math.PI;
    sax.add(saxCurve);
    const saxBell = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 16, 1, true), brassMat);
    saxBell.position.set(-0.19, -0.14, 0.05);
    saxBell.rotation.z = 0.55;
    sax.add(saxBell);
    root.add(sax);

    // Bras droit (normal) + Bras gauche (haut endo visible)
    const rightArm = new THREE.Group();
    rightArm.position.set(-0.48, 1.84, 0);
    rightArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), darkSuitMat));
    const rUpper = makeCapsuleSegment(0.11, 0.1, 0.28, darkSuitMat);
    rUpper.position.y = -0.22;
    rightArm.add(rUpper);
    const rFore = makeCapsuleSegment(0.105, 0.095, 0.28, darkSuitMat);
    rFore.position.y = -0.54;
    rightArm.add(rFore);
    const rHand = makePaw(darkSuitMat, false);
    rHand.position.y = -0.78;
    rightArm.add(rHand);
    root.add(rightArm);

    const leftArm = new THREE.Group();
    leftArm.position.set(0.48, 1.84, 0);
    leftArm.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), darkSuitMat));
    const lUpperEndo = makeEndoPipe(0.3, 0.05);
    lUpperEndo.position.y = -0.22;
    leftArm.add(lUpperEndo);
    const lFore = makeCapsuleSegment(0.105, 0.095, 0.28, darkSuitMat);
    lFore.position.y = -0.54;
    leftArm.add(lFore);
    const lHand = makePaw(darkSuitMat, false);
    lHand.position.y = -0.78;
    leftArm.add(lHand);
    root.add(leftArm);

    // Tête de pingouin sculptée
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.24, 0);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 20), darkSuitMat);
    skull.scale.set(1.04, 1.02, 0.96);
    skull.position.y = 0.1;
    headGroup.add(skull);

    // Crâne fissuré (endo visible côté droit) + petit haut-de-forme incliné côté gauche
    const endoDent = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), endoMetal);
    endoDent.position.set(-0.18, 0.28, 0.08);
    headGroup.add(endoDent);

    const hatGrp = new THREE.Group();
    hatGrp.position.set(0.18, 0.44, 0);
    hatGrp.rotation.z = -0.32;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.035, 16), hatMat);
    hatGrp.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 16), hatMat);
    crown.position.y = 0.12;
    hatGrp.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.132, 0.04, 16), redBowMat);
    band.position.y = 0.04;
    hatGrp.add(band);
    headGroup.add(hatGrp);

    // Bec jaune sculpté + mâchoire inférieure articulée
    const upperBeak = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.3, 16), beakMat);
    upperBeak.rotation.x = Math.PI / 2;
    upperBeak.scale.set(1.3, 1.0, 0.42);
    upperBeak.position.set(0, 0.02, 0.34);
    headGroup.add(upperBeak);

    const jaw = new THREE.Group();
    jaw.position.set(0, -0.04, 0.16);
    const lowerBeak = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), beakMat);
    lowerBeak.scale.set(1.25, 0.32, 1.1);
    lowerBeak.position.set(0, -0.04, 0.14);
    jaw.add(lowerBeak);
    headGroup.add(jaw);

    // Yeux vairons : droit BLEU sur blanc, gauche ROUGE brillant !
    const rEye = makeGlossyEye(0x3a86ff, 0xf2f4f8, false);
    rEye.position.set(-0.135, 0.15, 0.25);
    headGroup.add(rEye);

    const lEye = makeGlossyEye(0xff1e2b, 0x260508, true);
    lEye.position.set(0.135, 0.15, 0.25);
    headGroup.add(lEye);

    const eyeLight = new THREE.PointLight(0xff1e2b, 0.85, 4.2);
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
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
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
        imageUrl: 'assets/shadowstrip.jpg',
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
        imageUrl: 'assets/jazzy.jpg',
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
        imageUrl: 'assets/buddy.jpg',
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
        imageUrl: 'assets/gravy.jpg',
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

          // Rotation 3D fluide dans la direction de marche
          const targetYaw = Math.atan2(dirX, dirZ);
          let diff = targetYaw - a.mesh.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          a.mesh.rotation.y += diff * Math.min(1, dt * 8);

          // Animation mécanique 3D articulée + tics de tête typiques FNAF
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

  // Vitrine 3D temps réel sur la scène pour l'écran titre (façon FNAF 1 !)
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
