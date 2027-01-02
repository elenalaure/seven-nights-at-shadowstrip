// Construction de la pizzeria 3D — Seven Nights at Shadowstrip V2
// Inclut : 6 salles, 5 dossiers Top Secret, 4 points de sauvegarde, 5 cachettes, 6 caméras CCTV !
window.PizzeriaMap = (function () {
  const WALL_H = 4.2;
  const WALL_T = 0.5;

  function build(scene) {
    const colliders = [];
    const walls2D = [];
    const dossiers = [];
    const dossierGroup = new THREE.Group();
    scene.add(dossierGroup);
    const trapGroup = new THREE.Group();
    scene.add(trapGroup);
    const traps = [];
    const savePoints = [];
    const lockers = [];
    const flickeringLights = [];
    let exitTerminal = null;
    let fanBladeGroup = null;

    const floorMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createCheckerFloor(),
      bumpMap: TextureFactory.createTileBump(),
      bumpScale: 0.015,
      roughness: 0.42,
      metalness: 0.14
    });
    const wallTex = TextureFactory.createPizzeriaWall();
    const ceilMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createCeiling(),
      roughness: 0.95
    });
    const woodMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createWood(),
      roughness: 0.8
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x2a2f36,
      roughness: 0.45,
      metalness: 0.7
    });

    // Sol et plafond (reçoivent les ombres temps réel)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 38), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(42, 38), ceilMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = WALL_H;
    scene.add(ceil);

    function addWall(x1, z1, x2, z2) {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const isHoriz = Math.abs(dx) >= Math.abs(dz);
      const w = isHoriz ? len : WALL_T;
      const d = isHoriz ? WALL_T : len;
      const cx = (x1 + x2) / 2;
      const cz = (z1 + z2) / 2;

      const clonedTex = wallTex.clone();
      clonedTex.needsUpdate = true;
      clonedTex.repeat.set(Math.max(1, Math.round(len / 3.5)), 1);
      const mat = new THREE.MeshStandardMaterial({
        map: clonedTex,
        roughness: 0.86,
        metalness: 0.04
      });

      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, WALL_H, d), mat);
      mesh.position.set(cx, WALL_H / 2, cz);
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      scene.add(mesh);

      colliders.push({
        minX: cx - w / 2,
        maxX: cx + w / 2,
        minZ: cz - d / 2,
        maxZ: cz + d / 2
      });
      walls2D.push({ x1, z1, x2, z2 });
    }

    function addBoxCollider(cx, cz, w, d) {
      colliders.push({
        minX: cx - w / 2,
        maxX: cx + w / 2,
        minZ: cz - d / 2,
        maxZ: cz + d / 2
      });
    }

    // === MURS EXTÉRIEURS ===
    addWall(-20, -18, 20, -18);
    addWall(-20, 18, 20, 18);
    addWall(-20, -18, -20, 18);
    addWall(20, -18, 20, 18);

    // === SÉPARATION OUEST (Backstage / Arcade <-> Salle à Manger) ===
    addWall(-10, -18, -10, -14);
    addWall(-10, -10, -10, 0);
    addWall(-10, 4, -10, 18);
    addWall(-20, -6, -17, -6);
    addWall(-13, -6, -10, -6);
    addWall(-20, 12, -10, 12);

    // === SÉPARATION EST (Salle à Manger <-> Cuisine de Gravy) ===
    addWall(10, -18, 10, -8);
    addWall(10, -4, 10, 2);
    addWall(10, 6, 10, 18);
    addWall(10, -14, 20, -14);
    addWall(10, 10, 20, 10);

    // === BUREAU D'ENTRÉE D'AMAYA (Sud-Centre) ===
    addWall(-6, 8, -6, 18);
    addWall(6, 8, 6, 18);
    addWall(-2.7, 8, 2.7, 8);

    // === SCÈNE DE JAZZY ===
    const stage = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.7, 4.2), woodMat);
    stage.position.set(0, 0.35, -15.6);
    scene.add(stage);
    addBoxCollider(0, -15.6, 11.5, 4.2);

    const curtainMat = new THREE.MeshStandardMaterial({ color: 0x6b0f1a, roughness: 0.9 });
    [-5.8, 5.8].forEach((cx) => {
      const curtain = new THREE.Mesh(new THREE.BoxGeometry(1.1, WALL_H, 1.4), curtainMat);
      curtain.position.set(cx, WALL_H / 2, -13.8);
      scene.add(curtain);
    });

    // === TABLES DE PIZZERIA ===
    const tableClothMat = new THREE.MeshStandardMaterial({ color: 0x8f1d2c, roughness: 0.85 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xd8d5cc, roughness: 0.7 });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0xffbe0b, roughness: 0.6 });

    [[-4.6, -5.2], [4.6, -5.2], [-4.6, 1.2], [4.6, 1.2]].forEach(([tx, tz]) => {
      const top = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 1.6), tableClothMat);
      top.position.set(tx, 0.85, tz);
      scene.add(top);
      [[-1.3, -0.6], [1.3, -0.6], [-1.3, 0.6], [1.3, 0.6]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.85, 6), darkMetalMat);
        leg.position.set(tx + lx, 0.425, tz + lz);
        scene.add(leg);
      });
      [-0.8, 0.8].forEach((ox) => {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 10), whiteMat);
        plate.position.set(tx + ox, 0.94, tz);
        scene.add(plate);
        const hat = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 8), hatMat);
        hat.position.set(tx + ox * 0.4, 1.06, tz + 0.35);
        scene.add(hat);
      });
      addBoxCollider(tx, tz, 3.3, 1.7);
    });

    // === BUREAU D'ENTRÉE ===
    const desk = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 1.3), darkMetalMat);
    desk.position.set(0, 0.45, 14.8);
    scene.add(desk);
    addBoxCollider(0, 14.8, 3.6, 1.3);

    const screenMatOff = new THREE.MeshStandardMaterial({
      color: 0x102820,
      emissive: 0x0a3d2a,
      emissiveIntensity: 0.7
    });
    [-1.0, 0, 1.0].forEach((mx, i) => {
      const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.45), darkMetalMat);
      monitor.position.set(mx, 1.18, 14.95);
      scene.add(monitor);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.4), screenMatOff);
      scr.position.set(mx, 1.18, 14.71);
      scr.rotation.y = Math.PI;
      scene.add(scr);
      if (i === 1) {
        const ledMat = new THREE.MeshStandardMaterial({
          color: 0xff2a4b,
          emissive: 0xff2a4b,
          emissiveIntensity: 1.6
        });
        const led = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), ledMat);
        led.position.set(0, 1.56, 14.8);
        scene.add(led);
        exitTerminal = { position: new THREE.Vector3(0, 1.1, 14.1), ledMat };
      }
    });

    const fanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.08, 10), darkMetalMat);
    fanBase.position.set(1.45, 0.94, 14.55);
    scene.add(fanBase);
    fanBladeGroup = new THREE.Group();
    fanBladeGroup.position.set(1.45, 1.24, 14.48);
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.02), darkMetalMat);
      blade.rotation.z = (i * Math.PI) / 2;
      fanBladeGroup.add(blade);
    }
    scene.add(fanBladeGroup);

    // === BORNES D'ARCADE ===
    const arcadeColors = [
      ['#00f5d4', '#ff006e'],
      ['#ffd166', '#8338ec'],
      ['#3a86ff', '#fb5607'],
      ['#06d6a0', '#ef476f']
    ];
    for (let i = 0; i < 4; i++) {
      const az = -3.2 + i * 2.8;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.05, 1.0), darkMetalMat);
      cab.position.set(-18.8, 1.025, az);
      scene.add(cab);
      const scrMat = new THREE.MeshBasicMaterial({
        map: TextureFactory.createArcadeScreen(arcadeColors[i][0], arcadeColors[i][1])
      });
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.65), scrMat);
      scr.position.set(-18.23, 1.42, az);
      scr.rotation.y = Math.PI / 2;
      scene.add(scr);
      addBoxCollider(-18.8, az, 1.2, 1.1);
    }

    // === CUISINE DE GRAVY ===
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x6c757d, roughness: 0.35, metalness: 0.8 });
    const counter = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.95, 7.5), steelMat);
    counter.position.set(18.6, 0.475, 0);
    scene.add(counter);
    addBoxCollider(18.6, 0, 1.5, 7.6);

    const oven = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.1, 2.2), darkMetalMat);
    oven.position.set(14.5, 1.05, -12.4);
    scene.add(oven);
    addBoxCollider(14.5, -12.4, 2.1, 2.3);
    const ember = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 0.45),
      new THREE.MeshBasicMaterial({ color: 0xff5400 })
    );
    ember.position.set(14.5, 1.15, -11.29);
    scene.add(ember);

    // === POSTERS MURAUX AVEC LES VRAIS RENDUS FNAF ===
    const texLoader = new THREE.TextureLoader();
    const posterConfigs = [
      { url: 'assets/shadowstrip.jpg', x: 0, y: 2.2, z: 8.28, ry: 0 },
      { url: 'assets/jazzy.jpg', x: -9.72, y: 2.2, z: -5.0, ry: Math.PI / 2 },
      { url: 'assets/gravy.jpg', x: 9.72, y: 2.2, z: -1.0, ry: -Math.PI / 2 },
      { url: 'assets/buddy.jpg', x: -10.28, y: 2.2, z: 6.0, ry: -Math.PI / 2 }
    ];
    posterConfigs.forEach((pc) => {
      const pTex = texLoader.load(pc.url);
      const pMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.45, 2.05),
        new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.7 })
      );
      pMesh.position.set(pc.x, pc.y, pc.z);
      pMesh.rotation.y = pc.ry;
      scene.add(pMesh);
    });

    // === DOSSIERS / MATÉRIAUX DYNAMIQUES SELON LA NUIT ===
    const folderTex = TextureFactory.createTopSecretFolder();
    const folderMat = new THREE.MeshStandardMaterial({ map: folderTex, roughness: 0.65 });
    const waterGunMat = new THREE.MeshStandardMaterial({ color: 0x00b4d8, roughness: 0.25, metalness: 0.2 });
    const orangeAccent = new THREE.MeshStandardMaterial({ color: 0xff6b00, roughness: 0.3 });
    const sawBladeMat = new THREE.MeshStandardMaterial({ color: 0xd8e0ea, roughness: 0.2, metalness: 0.92 });
    const handleWoodMat = new THREE.MeshStandardMaterial({ color: 0x8d5524, roughness: 0.6 });

    // Caisses supports permanentes aux emplacements clés
    [[-7.5, -15.5], [-17.4, 9.8], [-18.0, -16.0]].forEach(([cx, cz]) => {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.82, 0.95), woodMat);
      crate.position.set(cx, 0.41, cz);
      scene.add(crate);
      addBoxCollider(cx, cz, 1.0, 1.0);
    });

    function buildPickupMesh(kind) {
      const grp = new THREE.Group();
      if (kind === 'watergun') {
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.12), waterGunMat);
        grp.add(body);
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.28, 12), orangeAccent);
        tank.rotation.z = Math.PI / 2;
        tank.position.set(0.02, 0.11, 0);
        grp.add(tank);
        const grip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.16, 0.09), orangeAccent);
        grip.position.set(-0.12, -0.1, 0);
        grp.add(grip);
      } else if (kind === 'saw') {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.02, 0.14), sawBladeMat);
        grp.add(blade);
        const grip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.18), orangeAccent);
        grip.position.set(-0.3, 0, 0);
        grp.add(grip);
      } else if (kind === 'shovel') {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.72, 10), handleWoodMat);
        shaft.rotation.z = Math.PI / 2;
        grp.add(shaft);
        const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.2), sawBladeMat);
        scoop.position.set(0.42, 0, 0);
        grp.add(scoop);
      } else {
        const folder = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.36), folderMat);
        folder.rotation.y = 0.3;
        grp.add(folder);
      }
      const glowColor = kind === 'watergun' ? 0x00b4d8 : kind === 'saw' ? 0xff4d6d : kind === 'shovel' ? 0x06d6a0 : 0xffd166;
      const glowLight = new THREE.PointLight(glowColor, 1.15, 5.0);
      glowLight.position.y = 0.45;
      grp.add(glowLight);
      return grp;
    }

    function loadNightItems(night) {
      // Nettoyer anciens objets et pièges
      while (dossierGroup.children.length > 0) dossierGroup.remove(dossierGroup.children[0]);
      dossiers.length = 0;
      while (trapGroup.children.length > 0) trapGroup.remove(trapGroup.children[0]);
      traps.length = 0;

      const mission = NightMissions.get(night);
      mission.items.forEach((spec) => {
        const grp = buildPickupMesh(spec.kind);
        grp.position.set(spec.x, spec.y, spec.z);
        dossierGroup.add(grp);
        dossiers.push({
          id: spec.id,
          kind: spec.kind,
          title: spec.title,
          body: spec.body,
          position: new THREE.Vector3(spec.x, spec.y, spec.z),
          mesh: grp,
          collected: false
        });
      });
      return mission;
    }

    // Creuser un trou piégé 3D dans le sol (Nuit 7 avec la pelle !)
    function addHoleTrap(x, z) {
      const grp = new THREE.Group();
      grp.position.set(x, 0.02, z);
      const hole = new THREE.Mesh(
        new THREE.CircleGeometry(0.95, 22),
        new THREE.MeshBasicMaterial({ color: 0x050406 })
      );
      hole.rotation.x = -Math.PI / 2;
      grp.add(hole);
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.98, 0.09, 8, 22),
        new THREE.MeshStandardMaterial({ color: 0x4f3824, roughness: 0.9 })
      );
      rim.rotation.x = Math.PI / 2;
      grp.add(rim);
      trapGroup.add(grp);
      const trap = { x, z, mesh: grp, triggered: false };
      traps.push(trap);
      return trap;
    }

    // === 4 POINTS DE SAUVEGARDE ===
    const saveTex = TextureFactory.createSaveScreen();
    const saveScreenMat = new THREE.MeshBasicMaterial({ map: saveTex });

    const saveSpecs = [
      { id: 'save-office', name: "Bureau d'Entrée", x: -4.9, z: 15.2, rotY: Math.PI / 2 },
      { id: 'save-dining', name: 'Grande Salle à Manger', x: 9.1, z: -2.0, rotY: -Math.PI / 2 },
      { id: 'save-arcade', name: "Salle d'Arcade", x: -11.4, z: 10.9, rotY: Math.PI },
      { id: 'save-kitchen', name: 'Cuisine de Gravy', x: 18.8, z: 8.2, rotY: -Math.PI / 2 }
    ];

    saveSpecs.forEach((spec) => {
      const grp = new THREE.Group();
      grp.position.set(spec.x, 0, spec.z);
      grp.rotation.y = spec.rotY;

      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.55, 0.55), darkMetalMat);
      stand.position.y = 0.775;
      grp.add(stand);

      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.48), saveScreenMat);
      scr.position.set(0, 1.2, 0.285);
      grp.add(scr);

      const light = new THREE.PointLight(0x06d6a0, 1.2, 6.5);
      light.position.set(0, 1.5, 0.5);
      grp.add(light);

      scene.add(grp);
      addBoxCollider(spec.x, spec.z, 0.85, 0.65);

      savePoints.push({
        id: spec.id,
        name: spec.name,
        position: new THREE.Vector3(spec.x, 1.2, spec.z)
      });
    });

    // === 5 CACHETTES (CASIERS DE SÉCURITÉ) ===
    const lockerMat = new THREE.MeshStandardMaterial({ color: 0x2f4858, roughness: 0.45, metalness: 0.7 });
    const slitMat = new THREE.MeshBasicMaterial({ color: 0x090d11 });
    const lockerSpecs = [
      { id: 'locker-office', name: 'Casier Bureau', x: 5.0, z: 15.2, exitX: 3.6, exitZ: 15.2, rotY: -Math.PI / 2 },
      { id: 'locker-dining', name: 'Casier Salle à Manger', x: -9.15, z: -2.4, exitX: -7.8, exitZ: -2.4, rotY: Math.PI / 2 },
      { id: 'locker-arcade', name: 'Casier Arcade', x: -14.8, z: 11.1, exitX: -14.8, exitZ: 9.7, rotY: Math.PI },
      { id: 'locker-kitchen', name: 'Casier Cuisine', x: 11.1, z: -12.9, exitX: 11.1, exitZ: -11.5, rotY: 0 },
      { id: 'locker-backstage', name: 'Casier Backstage', x: -11.2, z: -17.1, exitX: -11.2, exitZ: -15.7, rotY: 0 }
    ];

    lockerSpecs.forEach((spec) => {
      const grp = new THREE.Group();
      grp.position.set(spec.x, 0, spec.z);
      grp.rotation.y = spec.rotY;

      const box = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.3, 0.86), lockerMat);
      box.position.y = 1.15;
      grp.add(box);

      for (let i = 0; i < 3; i++) {
        const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.06), slitMat);
        slit.position.set(0, 1.82 - i * 0.12, 0.44);
        grp.add(slit);
      }

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.06), new THREE.MeshBasicMaterial({ color: 0x4cc9f0 }));
      handle.position.set(0.32, 1.15, 0.45);
      grp.add(handle);

      scene.add(grp);
      addBoxCollider(spec.x, spec.z, 1.0, 0.9);

      lockers.push({
        id: spec.id,
        name: spec.name,
        position: new THREE.Vector3(spec.x, 1.4, spec.z),
        exitPosition: new THREE.Vector3(spec.exitX, 1.7, spec.exitZ),
        lookYaw: spec.rotY
      });
    });

    // === 6 CAMÉRAS DE SURVEILLANCE CCTV EN DIRECT ===
    const securityCameras = [
      {
        id: 0,
        name: 'CAM 01 : SCÈNE DE JAZZY',
        roomMatch: 'SCÈNE DE JAZZY',
        pos: new THREE.Vector3(8.5, 3.6, -9.5),
        lookAt: new THREE.Vector3(-1.0, 1.2, -14.8)
      },
      {
        id: 1,
        name: 'CAM 02 : GRANDE SALLE À MANGER',
        roomMatch: 'GRANDE SALLE À MANGER',
        pos: new THREE.Vector3(-8.8, 3.6, 6.8),
        lookAt: new THREE.Vector3(1.5, 1.2, -4.0)
      },
      {
        id: 2,
        name: "CAM 03 : SALLE D'ARCADE",
        roomMatch: "SALLE D'ARCADE",
        pos: new THREE.Vector3(-11.2, 3.6, -4.8),
        lookAt: new THREE.Vector3(-16.5, 1.2, 4.5)
      },
      {
        id: 3,
        name: 'CAM 04 : CUISINE DE GRAVY',
        roomMatch: 'CUISINE DE GRAVY',
        pos: new THREE.Vector3(11.4, 3.6, 8.6),
        lookAt: new THREE.Vector3(16.0, 1.2, -4.5)
      },
      {
        id: 4,
        name: 'CAM 05 : BACKSTAGE / STOCKAGE',
        roomMatch: 'BACKSTAGE / STOCKAGE',
        pos: new THREE.Vector3(-11.2, 3.6, -7.2),
        lookAt: new THREE.Vector3(-16.5, 1.2, -14.5)
      },
      {
        id: 5,
        name: "CAM 06 : COULOIR DU BUREAU",
        roomMatch: "BUREAU D'ENTRÉE",
        pos: new THREE.Vector3(-5.0, 3.6, 16.5),
        lookAt: new THREE.Vector3(0, 1.3, 8.0)
      }
    ];

    // === ÉCLAIRAGE D'AMBIANCE HORREUR FNAF + PARTICULES DE POUSSIÈRE ===
    scene.add(new THREE.AmbientLight(0x131724, 0.34));

    // Poussière flottant dans l'air de la pizzeria abandonnée
    const dustCount = 240;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 38;
      dustPositions[i * 3 + 1] = 0.4 + Math.random() * 3.4;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 34;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustPoints = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({ color: 0xffe8c2, size: 0.045, transparent: true, opacity: 0.35 })
    );
    scene.add(dustPoints);

    // Étoiles de fête suspendues au plafond (style FNAF 1 !)
    const starMat = new THREE.MeshStandardMaterial({ color: 0xffc83d, roughness: 0.4, metalness: 0.3 });
    const stringMat = new THREE.MeshBasicMaterial({ color: 0x444444 });
    [[-3, -8], [3, -8], [0, -5], [-6, -1], [6, -1], [0, 3]].forEach(([sx, sz]) => {
      const len = 0.65 + Math.random() * 0.45;
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, len, 4), stringMat);
      str.position.set(sx, WALL_H - len / 2, sz);
      scene.add(str);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), starMat);
      star.scale.set(1, 1, 0.25);
      star.position.set(sx, WALL_H - len - 0.14, sz);
      scene.add(star);
    });

    // Boîtiers de caméras CCTV montés aux murs avec LED rouge clignotante
    const camLedMat = new THREE.MeshBasicMaterial({ color: 0xff1e2b });
    securityCameras.forEach((sc) => {
      const cBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.32), darkMetalMat);
      cBox.position.copy(sc.pos);
      cBox.lookAt(sc.lookAt);
      scene.add(cBox);
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), camLedMat);
      led.position.set(sc.pos.x, sc.pos.y - 0.06, sc.pos.z);
      scene.add(led);
    });

    function addCeilingLight(x, z, color, intensity, distance, flicker) {
      const pl = new THREE.PointLight(color, intensity, distance, 1.5);
      pl.position.set(x, WALL_H - 0.35, z);
      scene.add(pl);
      const bulb = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.08, 0.25),
        new THREE.MeshBasicMaterial({ color })
      );
      bulb.position.set(x, WALL_H - 0.05, z);
      scene.add(bulb);
      if (flicker) {
        flickeringLights.push({ light: pl, base: intensity, phase: Math.random() * 10 });
      }
    }

    addCeilingLight(0, 13.5, 0x9ef0d0, 1.0, 12, false);
    addCeilingLight(0, -14.5, 0xffb703, 1.2, 15, true);
    addCeilingLight(0, -2.0, 0xd8d2c5, 0.8, 17, true);
    addCeilingLight(-15.0, 2.0, 0x9d4edd, 1.1, 15, false);
    addCeilingLight(-15.0, -12.0, 0xe63946, 0.85, 13, true);
    addCeilingLight(15.0, -2.0, 0xffe5b4, 0.9, 15, true);

    // === WAYPOINTS DE NAVIGATION ===
    const waypoints = [
      { id: 0, x: 0, z: -12.0, neighbors: [1, 2, 3] },
      { id: 1, x: -7.5, z: -12.0, neighbors: [0, 4, 8] },
      { id: 2, x: 0, z: -2.0, neighbors: [0, 3, 4, 5] },
      { id: 3, x: 7.5, z: -6.0, neighbors: [0, 2, 6, 11] },
      { id: 4, x: -7.5, z: 2.0, neighbors: [1, 2, 5, 9] },
      { id: 5, x: 0, z: 5.5, neighbors: [2, 4, 6, 7] },
      { id: 6, x: 7.5, z: 4.0, neighbors: [3, 5, 12] },
      { id: 7, x: -4.2, z: 10.5, neighbors: [5, 13] },
      { id: 8, x: -14.5, z: -12.0, neighbors: [1, 10] },
      { id: 9, x: -15.0, z: 2.0, neighbors: [4, 10, 14] },
      { id: 10, x: -15.0, z: -6.0, neighbors: [8, 9] },
      { id: 11, x: 14.5, z: -6.0, neighbors: [3, 12] },
      { id: 12, x: 14.5, z: 4.0, neighbors: [6, 11] },
      { id: 13, x: 4.2, z: 10.5, neighbors: [5, 7] },
      { id: 14, x: -15.0, z: 8.5, neighbors: [9] }
    ];

    function getRoomName(x, z) {
      if (z > 8 && x > -6 && x < 6) return "BUREAU D'ENTRÉE";
      if (x < -10 && z < -6) return 'BACKSTAGE / STOCKAGE';
      if (x < -10 && z >= -6) return "SALLE D'ARCADE";
      if (x > 10) return 'CUISINE DE GRAVY';
      if (z < -10) return 'SCÈNE DE JAZZY';
      return 'GRANDE SALLE À MANGER';
    }

    function resolveCollision(pos, radius) {
      for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        const closestX = Math.max(c.minX, Math.min(pos.x, c.maxX));
        const closestZ = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
        const dx = pos.x - closestX;
        const dz = pos.z - closestZ;
        const distSq = dx * dx + dz * dz;
        if (distSq < radius * radius) {
          const dist = Math.sqrt(distSq) || 0.0001;
          const push = radius - dist;
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        }
      }
    }

    function hasLineOfSight(ax, az, bx, bz) {
      const steps = 16;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const px = ax + (bx - ax) * t;
        const pz = az + (bz - az) * t;
        for (let j = 0; j < colliders.length; j++) {
          const c = colliders[j];
          if (px > c.minX && px < c.maxX && pz > c.minZ && pz < c.maxZ) {
            return false;
          }
        }
      }
      return true;
    }

    function updateEnvironment(time) {
      if (fanBladeGroup) fanBladeGroup.rotation.z = time * 14;
      for (let i = 0; i < flickeringLights.length; i++) {
        const f = flickeringLights[i];
        const n = Math.sin(time * 9 + f.phase) * Math.sin(time * 23 + f.phase * 2);
        f.light.intensity = n > 0.72 ? f.base * 0.28 : f.base;
      }
      for (let i = 0; i < dossiers.length; i++) {
        if (!dossiers[i].collected) {
          dossiers[i].mesh.children[0].position.y = Math.sin(time * 3 + i) * 0.03;
        }
      }
    }

    return {
      colliders,
      walls2D,
      dossiers,
      traps,
      loadNightItems,
      addHoleTrap,
      savePoints,
      lockers,
      securityCameras,
      exitTerminal,
      waypoints,
      getRoomName,
      resolveCollision,
      hasLineOfSight,
      updateEnvironment
    };
  }

  return { build };
})();
