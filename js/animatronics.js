// Modèles 3D détaillés inspirés des dessins d'origine :
// Shadowstrip (chat tigré), Jazzy (pingouin), Buddy (chien), Gravy (cochon)
window.AnimatronicManager = (function () {
  const endoMat = new THREE.MeshStandardMaterial({
    color: 0x3b4048,
    roughness: 0.35,
    metalness: 0.85
  });
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x101014, roughness: 0.5 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xebe7df, roughness: 0.65 });

  function addFrayedWires(parent, x, y, z) {
    const wireColors = [0xe63946, 0x00b4d8, 0x06d6a0, 0xffbe0b];
    wireColors.forEach((col, i) => {
      const wire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.01, 0.22, 5),
        new THREE.MeshBasicMaterial({ color: col })
      );
      wire.position.set(x + (i - 1.5) * 0.025, y, z);
      wire.rotation.z = (i - 1.5) * 0.35;
      wire.rotation.x = 0.25 * (i % 2 === 0 ? 1 : -1);
      parent.add(wire);
    });
  }

  // === 1. SHADOWSTRIP (Chat tigré orange, collier cœur, griffes noires, yeux cramoisis) ===
  function buildShadowstrip() {
    const root = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createTabbyFur(),
      roughness: 0.78
    });
    const collarMat = new THREE.MeshStandardMaterial({ color: 0x8d4c2c, roughness: 0.6 });
    const silverMat = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.35, metalness: 0.75 });
    const eyeGlow = new THREE.MeshBasicMaterial({ color: 0xc9184a });

    // Jambes (jambe gauche avec endosquelette visible sur le tibia)
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.24, 0.94, 0);
    const lThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.45, 8), furMat);
    lThigh.position.y = -0.22;
    leftLeg.add(lThigh);
    const lShinEndo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.44, 8), endoMat);
    lShinEndo.position.y = -0.65;
    leftLeg.add(lShinEndo);
    const lFoot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.38), furMat);
    lFoot.position.set(0, -0.86, 0.08);
    leftLeg.add(lFoot);
    root.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.24, 0.94, 0);
    const rLegMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.88, 8), furMat);
    rLegMesh.position.y = -0.44;
    rightLeg.add(rLegMesh);
    const rFoot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.38), furMat);
    rFoot.position.set(0, -0.86, 0.08);
    rightLeg.add(rFoot);
    root.add(rightLeg);

    // Torse + ventre crème + taille endosquelette
    const waistEndo = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.32, 8), endoMat);
    waistEndo.position.y = 1.08;
    root.add(waistEndo);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.33, 0.82, 10), furMat);
    torso.position.y = 1.5;
    root.add(torso);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), whiteMat);
    belly.scale.set(0.95, 1.15, 0.5);
    belly.position.set(0, 1.44, 0.24);
    root.add(belly);

    // Collier marron + pendentif cœur argenté
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 16), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.94;
    root.add(collar);
    const heart = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), silverMat);
    heart.scale.set(1.0, 1.1, 0.4);
    heart.position.set(0, 1.78, 0.3);
    root.add(heart);

    // Bras avec grosses pattes + griffes noires (bras droit endo visible en haut)
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.5, 1.82, 0);
    const lArmM = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.78, 8), furMat);
    lArmM.position.y = -0.38;
    leftArm.add(lArmM);
    const lPaw = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), furMat);
    lPaw.position.y = -0.82;
    leftArm.add(lPaw);
    for (let c = -1; c <= 1; c++) {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.14, 5), blackMat);
      claw.position.set(c * 0.07, -0.94, 0.09);
      claw.rotation.x = Math.PI;
      leftArm.add(claw);
    }
    root.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.5, 1.82, 0);
    const rUpperEndo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.38, 8), endoMat);
    rUpperEndo.position.y = -0.18;
    rightArm.add(rUpperEndo);
    const rForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.42, 8), furMat);
    rForearm.position.y = -0.56;
    rightArm.add(rForearm);
    const rPaw = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), furMat);
    rPaw.position.y = -0.82;
    rightArm.add(rPaw);
    for (let c = -1; c <= 1; c++) {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.14, 5), blackMat);
      claw.position.set(c * 0.07, -0.94, 0.09);
      claw.rotation.x = Math.PI;
      rightArm.add(claw);
    }
    root.add(rightArm);

    // Tête de chat tigré
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.2, 0);

    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.56, 0.56), furMat);
    skull.position.y = 0.12;
    headGroup.add(skull);

    // Côté droit abîmé (métal) + oreille gauche coupée avec fils colorés
    const endoPatch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.42), endoMat);
    endoPatch.position.set(-0.28, 0.22, 0);
    headGroup.add(endoPatch);
    const rightEarStub = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 4), furMat);
    rightEarStub.position.set(0.22, 0.46, 0);
    headGroup.add(rightEarStub);
    addFrayedWires(headGroup, 0.28, 0.52, 0);

    // Museau blanc + nez noir + moustaches
    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.24), whiteMat);
    muzzle.position.set(0, 0.02, 0.28);
    headGroup.add(muzzle);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), blackMat);
    nose.position.set(0, 0.08, 0.41);
    headGroup.add(nose);

    [-1, 1].forEach((side) => {
      for (let w = -1; w <= 1; w++) {
        const whisk = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.012), blackMat);
        whisk.position.set(side * 0.28, 0.02 + w * 0.04, 0.34);
        whisk.rotation.z = side * w * 0.18;
        headGroup.add(whisk);
      }
    });

    // Mâchoire souriante avec crocs acérés
    const jaw = new THREE.Group();
    jaw.position.set(0, -0.08, 0.12);
    const jawBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.36), blackMat);
    jawBox.position.set(0, -0.04, 0.14);
    jaw.add(jawBox);
    [-0.14, 0.14].forEach((fx) => {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.11, 4), whiteMat);
      fang.position.set(fx, 0.05, 0.3);
      jaw.add(fang);
    });
    headGroup.add(jaw);

    // Yeux cramoisis luisants
    [-0.15, 0.15].forEach((ex) => {
      const rim = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), blackMat);
      rim.position.set(ex, 0.2, 0.26);
      headGroup.add(rim);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeGlow);
      pupil.position.set(ex, 0.2, 0.32);
      headGroup.add(pupil);
    });

    const eyeLight = new THREE.PointLight(0xc9184a, 0.8, 4.2);
    eyeLight.position.set(0, 0.2, 0.55);
    headGroup.add(eyeLight);

    root.add(headGroup);
    return { root, parts: { leftLeg, rightLeg, leftArm, rightArm, headGroup, jaw } };
  }

  // === 2. JAZZY (Pingouin noir & blanc, nœud rouge, chapeau, yeux bleu/rouge, saxophone doré) ===
  function buildJazzy() {
    const root = new THREE.Group();
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x2b2d36, roughness: 0.68 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xd8be45, roughness: 0.55 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.5 });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x432818, roughness: 0.7 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.28, metalness: 0.85 });

    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.22, 0.9, 0);
    const lLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.86, 8), darkMat);
    lLeg.position.y = -0.43;
    leftLeg.add(lLeg);
    root.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.22, 0.9, 0);
    const rLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.86, 8), darkMat);
    rLeg.position.y = -0.43;
    rightLeg.add(rLeg);
    root.add(rightLeg);

    // Torse pingouin noir + ventre blanc
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.36, 0.96, 10), darkMat);
    torso.position.y = 1.4;
    root.add(torso);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), whiteMat);
    belly.scale.set(0.95, 1.15, 0.55);
    belly.position.set(0, 1.38, 0.24);
    root.add(belly);

    // Nœud papillon rouge
    const bow = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.15, 0.09), redMat);
    bow.position.set(0, 1.88, 0.34);
    root.add(bow);

    // Bras (bras gauche endo visible en haut, plié pour tenir le saxophone)
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.5, 1.78, 0);
    const lArmM = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.82, 8), darkMat);
    lArmM.position.y = -0.4;
    leftArm.add(lArmM);
    root.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.5, 1.78, 0);
    const rEndo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.36, 8), endoMat);
    rEndo.position.y = -0.18;
    rightArm.add(rEndo);
    const rArmM = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.48, 8), darkMat);
    rArmM.position.y = -0.56;
    rightArm.add(rArmM);
    root.add(rightArm);

    // Saxophone doré tenu devant le torse/bec !
    const saxGroup = new THREE.Group();
    saxGroup.position.set(-0.04, 1.56, 0.46);
    const saxTube = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.52, 8), goldMat);
    saxTube.rotation.z = 0.28;
    saxGroup.add(saxTube);
    const saxBell = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 10), goldMat);
    saxBell.position.set(-0.14, -0.2, 0.04);
    saxBell.rotation.z = 1.1;
    saxGroup.add(saxBell);
    root.add(saxGroup);

    // Tête de pingouin
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.18, 0);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 12), darkMat);
    skull.position.y = 0.12;
    headGroup.add(skull);

    // Bec jaune + mâchoire
    const upperBeak = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.13, 0.28), beakMat);
    upperBeak.position.set(0, 0.03, 0.28);
    headGroup.add(upperBeak);
    const jaw = new THREE.Group();
    jaw.position.set(0, -0.04, 0.15);
    const lowerBeak = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.09, 0.24), beakMat);
    lowerBeak.position.set(0, -0.03, 0.12);
    jaw.add(lowerBeak);
    headGroup.add(jaw);

    // Yeux vairons : œil droit BLEU sur blanc, œil gauche ROUGE brillant !
    const rEyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), whiteMat);
    rEyeWhite.position.set(-0.13, 0.18, 0.25);
    headGroup.add(rEyeWhite);
    const rPupil = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0x3a86ff }));
    rPupil.position.set(-0.13, 0.18, 0.33);
    headGroup.add(rPupil);

    const lEyeSocket = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), blackMat);
    lEyeSocket.position.set(0.13, 0.18, 0.25);
    headGroup.add(lEyeSocket);
    const lPupil = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff1e2b }));
    lPupil.position.set(0.13, 0.18, 0.33);
    headGroup.add(lPupil);

    // Petit haut-de-forme marron incliné
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0.14, 0.44, 0);
    hatGroup.rotation.z = -0.25;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 10), hatMat);
    hatGroup.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.22, 10), hatMat);
    crown.position.y = 0.12;
    hatGroup.add(crown);
    headGroup.add(hatGroup);

    const eyeLight = new THREE.PointLight(0xff2a4b, 0.7, 3.8);
    eyeLight.position.set(0.13, 0.18, 0.55);
    headGroup.add(eyeLight);

    root.add(headGroup);
    return { root, parts: { leftLeg, rightLeg, leftArm, rightArm, headGroup, jaw } };
  }

  // === 3. BUDDY (Chien doré/marron, oreille tombante, collier rose + os "BUDDY", main & jambe endo) ===
  function buildBuddy() {
    const root = new THREE.Group();
    const tanMat = new THREE.MeshStandardMaterial({ color: 0xd89e52, roughness: 0.78 });
    const brownMat = new THREE.MeshStandardMaterial({ color: 0x9c4a21, roughness: 0.8 });
    const pinkCollar = new THREE.MeshStandardMaterial({ color: 0xd45d82, roughness: 0.55 });
    const tagMat = new THREE.MeshBasicMaterial({ map: TextureFactory.createBuddyTag() });

    // Jambe droite (tibia endosquelette comme sur le dessin!)
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.24, 0.92, 0);
    const lThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.46, 8), tanMat);
    lThigh.position.y = -0.22;
    leftLeg.add(lThigh);
    const lShinEndo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 8), endoMat);
    lShinEndo.position.y = -0.64;
    leftLeg.add(lShinEndo);
    const lFoot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.34), brownMat);
    lFoot.position.set(0, -0.85, 0.06);
    leftLeg.add(lFoot);
    root.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.24, 0.92, 0);
    const rLegM = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.88, 8), tanMat);
    rLegM.position.y = -0.44;
    rightLeg.add(rLegM);
    root.add(rightLeg);

    // Torse doré + ventre crème + épaule marron
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.35, 0.94, 10), tanMat);
    torso.position.y = 1.4;
    root.add(torso);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 10), whiteMat);
    belly.scale.set(0.92, 1.15, 0.52);
    belly.position.set(0, 1.38, 0.25);
    root.add(belly);

    // Collier rose + médaille os "BUDDY"
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 8, 16), pinkCollar);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.92;
    root.add(collar);
    const boneTag = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.05), tagMat);
    boneTag.position.set(0, 1.76, 0.33);
    root.add(boneTag);

    // Bras (main droite entièrement en métal endosquelette !)
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.5, 1.78, 0);
    const lArmM = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.68, 8), tanMat);
    lArmM.position.y = -0.34;
    leftArm.add(lArmM);
    const lHandEndo = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.16), endoMat);
    lHandEndo.position.y = -0.78;
    leftArm.add(lHandEndo);
    root.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.5, 1.78, 0);
    const rShoulderPatch = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), brownMat);
    rightArm.add(rShoulderPatch);
    const rArmM = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.76, 8), tanMat);
    rArmM.position.y = -0.4;
    rightArm.add(rArmM);
    const rPaw = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), tanMat);
    rPaw.position.y = -0.82;
    rightArm.add(rPaw);
    root.add(rightArm);

    // Tête de chien avec tache marron + oreille tombante marron + oreille coupée à fils
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.18, 0);

    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.54, 0.54), tanMat);
    skull.position.y = 0.12;
    headGroup.add(skull);

    // Tache marron sur la moitié gauche du visage
    const facePatch = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.55, 0.56), brownMat);
    facePatch.position.set(0.15, 0.12, 0);
    headGroup.add(facePatch);

    // Grande oreille tombante marron
    const floppyEar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.22), brownMat);
    floppyEar.position.set(0.36, 0.14, 0);
    floppyEar.rotation.z = 0.25;
    headGroup.add(floppyEar);

    // Oreille droite déchirée + fils colorés
    const tornEar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.18), tanMat);
    tornEar.position.set(-0.32, 0.34, 0);
    headGroup.add(tornEar);
    addFrayedWires(headGroup, -0.38, 0.28, 0);

    // Museau blanc + truffe noire
    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.26), whiteMat);
    muzzle.position.set(0, 0.02, 0.28);
    headGroup.add(muzzle);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), blackMat);
    nose.position.set(0, 0.09, 0.42);
    headGroup.add(nose);

    const jaw = new THREE.Group();
    jaw.position.set(0, -0.08, 0.12);
    const jawMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.3), tanMat);
    jawMesh.position.set(0, -0.04, 0.12);
    jaw.add(jawMesh);
    headGroup.add(jaw);

    // Grands yeux bleu clair
    const blueEye = new THREE.MeshBasicMaterial({ color: 0x7bb8e8 });
    [-0.14, 0.14].forEach((ex) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), whiteMat);
      s.position.set(ex, 0.18, 0.26);
      headGroup.add(s);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), blueEye);
      p.position.set(ex, 0.18, 0.33);
      headGroup.add(p);
    });

    const eyeLight = new THREE.PointLight(0x7bb8e8, 0.65, 3.8);
    eyeLight.position.set(0, 0.18, 0.55);
    headGroup.add(eyeLight);

    root.add(headGroup);
    return { root, parts: { leftLeg, rightLeg, leftArm, rightArm, headGroup, jaw } };
  }

  // === 4. GRAVY (Cochon rose, toque de chef, tablier taché, couteau, yeux turquoise, jambe endo) ===
  function buildGravy() {
    const root = new THREE.Group();
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xe8a0b0, roughness: 0.72 });
    const apronMat = new THREE.MeshStandardMaterial({ map: TextureFactory.createGravyApron(), roughness: 0.8 });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xd0d7de, roughness: 0.2, metalness: 0.9 });
    const tealEye = new THREE.MeshBasicMaterial({ color: 0x2ec4b6 });

    // Jambes (jambe gauche inférieure en endosquelette avec fils colorés au genou !)
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.23, 0.92, 0);
    const lLegM = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.88, 8), pinkMat);
    lLegM.position.y = -0.44;
    leftLeg.add(lLegM);
    root.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.23, 0.92, 0);
    const rThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.44, 8), pinkMat);
    rThigh.position.y = -0.22;
    rightLeg.add(rThigh);
    const rShinEndo = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.44, 8), endoMat);
    rShinEndo.position.y = -0.64;
    rightLeg.add(rShinEndo);
    addFrayedWires(rightLeg, 0, -0.44, 0.08);
    const rFootEndo = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.34), endoMat);
    rFootEndo.position.set(0, -0.86, 0.08);
    rightLeg.add(rFootEndo);
    root.add(rightLeg);

    // Torse rose + Tablier de chef taché devant
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.96, 10), pinkMat);
    torso.position.y = 1.42;
    root.add(torso);
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.95, 0.06), apronMat);
    apron.position.set(0, 1.32, 0.38);
    root.add(apron);

    // Bras droit normal, bras gauche tenant le couteau de cuisine !
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.52, 1.8, 0);
    const lArmM = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.8, 8), pinkMat);
    lArmM.position.y = -0.4;
    leftArm.add(lArmM);
    root.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.52, 1.8, 0);
    const rArmM = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.8, 8), pinkMat);
    rArmM.position.y = -0.4;
    rightArm.add(rArmM);
    // Couteau de cuisine tenu en main
    const knife = new THREE.Group();
    knife.position.set(0, -0.8, 0.16);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.22), blackMat);
    knife.add(handle);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.11, 0.38), bladeMat);
    blade.position.set(0, 0.02, 0.28);
    knife.add(blade);
    rightArm.add(knife);
    root.add(rightArm);

    // Tête de cochon + toque de chef + groin rose + yeux bleu-vert
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.2, 0);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), pinkMat);
    skull.position.y = 0.12;
    headGroup.add(skull);

    // Oreilles de cochon
    [-0.3, 0.3].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 6), pinkMat);
      ear.position.set(ex, 0.38, 0);
      ear.rotation.z = ex < 0 ? 0.55 : -0.55;
      headGroup.add(ear);
    });

    // Toque de chef blanche
    const toqueBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 10), whiteMat);
    toqueBase.position.set(0, 0.48, 0);
    headGroup.add(toqueBase);
    const toqueTop = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), whiteMat);
    toqueTop.scale.set(1, 0.78, 1);
    toqueTop.position.set(0, 0.64, 0);
    headGroup.add(toqueTop);

    // Groin de cochon
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.16, 10), pinkMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.03, 0.34);
    headGroup.add(snout);
    [-0.045, 0.045].forEach((nx) => {
      const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), blackMat);
      nostril.position.set(nx, 0.03, 0.42);
      headGroup.add(nostril);
    });

    const jaw = new THREE.Group();
    jaw.position.set(0, -0.1, 0.12);
    const jawMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.28), pinkMat);
    jawMesh.position.set(0, -0.04, 0.12);
    jaw.add(jawMesh);
    headGroup.add(jaw);

    // Yeux bleu-vert cernés de noir
    [-0.14, 0.14].forEach((ex) => {
      const rim = new THREE.Mesh(new THREE.SphereGeometry(0.105, 8, 8), blackMat);
      rim.position.set(ex, 0.18, 0.26);
      headGroup.add(rim);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), tealEye);
      pupil.position.set(ex, 0.18, 0.33);
      headGroup.add(pupil);
    });

    const eyeLight = new THREE.PointLight(0x2ec4b6, 0.72, 3.8);
    eyeLight.position.set(0, 0.18, 0.55);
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
    // Progression sur les 7 nuits
    const speedScale = 0.92 + (night - 1) * 0.1;

    const specs = [
      {
        id: 'shadowstrip',
        name: 'Shadowstrip (le chat tigré)',
        builder: buildShadowstrip,
        startWp: 2,
        patrolWps: [0, 2, 4, 5, 3, 6],
        baseSpeed: 2.75 * speedScale,
        chaseSpeed: 4.3 * speedScale,
        activationDelay: night === 1 ? 5 : 2
      },
      {
        id: 'jazzy',
        name: 'Jazzy (le pingouin)',
        builder: buildJazzy,
        startWp: 0,
        patrolWps: [0, 1, 8, 10, 4, 2],
        baseSpeed: 2.45 * speedScale,
        chaseSpeed: 3.9 * speedScale,
        activationDelay: night === 1 ? 12 : 4,
        playsSax: true
      },
      {
        id: 'buddy',
        name: 'Buddy (le bon chien)',
        builder: buildBuddy,
        startWp: 9,
        patrolWps: [9, 14, 10, 4, 5, 2],
        baseSpeed: 2.6 * speedScale,
        chaseSpeed: 4.05 * speedScale,
        activationDelay: night === 1 ? 18 : 6
      },
      {
        id: 'gravy',
        name: 'Gravy (le cochon)',
        builder: buildGravy,
        startWp: 11,
        patrolWps: [11, 12, 3, 6, 5, 2],
        baseSpeed: 2.55 * speedScale,
        chaseSpeed: 4.1 * speedScale,
        activationDelay: night === 1 ? 22 : 8
      }
    ];

    const list = specs.map((spec) => {
      const built = spec.builder();
      const wp = map.waypoints[spec.startWp];
      built.root.position.set(wp.x, 0, wp.z);
      scene.add(built.root);

      return {
        spec,
        mesh: built.root,
        parts: built.parts,
        currentWp: spec.startWp,
        targetWp: spec.patrolWps[1],
        state: 'waiting', // waiting, patrol, investigate, chase, fooled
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

    function update(dt, playerPos, flashlightOn, wearingMask, playerMoving, onCatch) {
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

        // Jazzy joue parfois une note de saxophone dans le noir
        if (a.spec.playsSax) {
          a.saxTimer -= dt;
          if (a.saxTimer <= 0) {
            a.saxTimer = 7 + Math.random() * 7;
            if (distPlayer < 22) {
              SoundEngine.playJazzySax(Math.max(0.05, 1 - distPlayer / 22));
            }
          }
        }

        // Mécanique du MASQUE D'ANIMATRONIQUE :
        // Si Amaya porte son masque et ne bouge pas, l'animatronique est dupé et repart !
        const maskEffective = wearingMask && !playerMoving;

        if (a.state === 'fooled') {
          a.fooledTimer -= dt;
          a.parts.headGroup.rotation.z = Math.sin(a.fooledTimer * 5) * 0.25;
          if (a.fooledTimer <= 0) {
            a.state = 'patrol';
            // Choisir un waypoint éloigné du joueur
            let farWp = a.spec.patrolWps[0];
            let maxD = -1;
            a.spec.patrolWps.forEach((wpId) => {
              const d = Math.hypot(map.waypoints[wpId].x - playerPos.x, map.waypoints[wpId].z - playerPos.z);
              if (d > maxD) {
                maxD = d;
                farWp = wpId;
              }
            });
            a.targetWp = farWp;
          }
          continue;
        }

        const visionRange = flashlightOn ? 14.5 : 8.5;
        const canSee =
          distPlayer < visionRange &&
          map.hasLineOfSight(pos.x, pos.z, playerPos.x, playerPos.z);

        if (canSee && maskEffective) {
          // L'animatronique s'approche un peu puis se fait tromper par le masque !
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
          if (a.chaseMemory <= 0) {
            a.state = 'patrol';
            a.targetWp = a.spec.patrolWps[Math.floor(Math.random() * a.spec.patrolWps.length)];
          }
        }

        // Capture d'Amaya -> Jumpscare !
        if (distPlayer < 1.35 && !maskEffective) {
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
          a.parts.leftArm.rotation.x = -swing * 0.65 - (a.state === 'chase' ? 0.6 : 0);
          a.parts.rightArm.rotation.x = swing * 0.65 - (a.state === 'chase' ? 0.6 : 0);
          a.parts.headGroup.rotation.z = Math.sin(a.animPhase * 0.5) * 0.07;
          a.parts.jaw.rotation.x = a.state === 'chase' ? 0.25 + Math.abs(Math.sin(a.animPhase)) * 0.18 : 0.04;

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

  return { createAll };
})();
