// Animatroniques FNAF haute résolution (sans blocs Minecraft !)
// Utilise les 4 vrais rendus CGI FNAF : Shadowstrip, Gravy, Buddy, Jazzy
window.AnimatronicManager = (function () {
  // Découpe proprement le fond noir extérieur par flood-fill depuis les bords
  // (préserve le corps noir de Jazzy et toutes les ombres internes !)
  function loadCutoutTexture(url, onReady) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function () {
      const maxH = 640;
      const scale = Math.min(1, maxH / img.height);
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);

      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;
      const visited = new Uint8Array(w * h);
      const isBg = new Uint8Array(w * h);
      const stack = [];

      function lumAt(idx) {
        const p = idx * 4;
        return data[p] * 0.299 + data[p + 1] * 0.587 + data[p + 2] * 0.114;
      }

      // Graines sur les 4 bords de l'image
      for (let x = 0; x < w; x++) {
        stack.push(x);
        stack.push((h - 1) * w + x);
      }
      for (let y = 0; y < h; y++) {
        stack.push(y * w);
        stack.push(y * w + (w - 1));
      }

      // Flood-fill du fond sombre (seuil adapté au brouillard noir de studio)
      const THRESH = 36;
      while (stack.length > 0) {
        const idx = stack.pop();
        if (visited[idx]) continue;
        visited[idx] = 1;
        if (lumAt(idx) > THRESH) continue;
        isBg[idx] = 1;

        const x = idx % w;
        const y = (idx - x) / w;
        if (x > 0 && !visited[idx - 1]) stack.push(idx - 1);
        if (x < w - 1 && !visited[idx + 1]) stack.push(idx + 1);
        if (y > 0 && !visited[idx - w]) stack.push(idx - w);
        if (y < h - 1 && !visited[idx + w]) stack.push(idx + w);
      }

      // Appliquer transparence + adoucissement léger des bords
      for (let i = 0; i < w * h; i++) {
        if (isBg[i]) {
          data[i * 4 + 3] = 0;
        } else {
          // Adoucir les pixels très sombres directement collés au fond
          const x = i % w;
          const y = (i - x) / w;
          let touchesBg = false;
          if (x > 0 && isBg[i - 1]) touchesBg = true;
          else if (x < w - 1 && isBg[i + 1]) touchesBg = true;
          else if (y > 0 && isBg[i - w]) touchesBg = true;
          else if (y < h - 1 && isBg[i + w]) touchesBg = true;
          if (touchesBg && lumAt(i) < 58) {
            data[i * 4 + 3] = Math.round(((lumAt(i) - 20) / 38) * 255);
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
      const tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
      onReady(tex, w / h);
    };
    img.src = url;
  }

  function createAnimatronicVisual(cfg) {
    const root = new THREE.Group();

    // Plan 3D haute définition avec le vrai rendu FNAF détouré
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      alphaTest: 0.12,
      roughness: 0.65,
      metalness: 0.15,
      side: THREE.DoubleSide
    });

    const spritePlane = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.55), mat);
    spritePlane.position.y = 1.28;
    root.add(spritePlane);

    // Ombre au sol sous l'animatronique
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.68, 16),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.55 })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.02;
    root.add(shadowDisc);

    // Lueur inquiétante des yeux qui éclaire légèrement le sol et les murs
    const auraLight = new THREE.PointLight(cfg.glowColor, 0.9, 5.2);
    auraLight.position.set(0, 2.0, 0.45);
    root.add(auraLight);

    loadCutoutTexture(cfg.imageUrl, (tex, aspect) => {
      mat.map = tex;
      mat.needsUpdate = true;
      const height = 2.55;
      spritePlane.geometry.dispose();
      spritePlane.geometry = new THREE.PlaneGeometry(height * aspect, height);
    });

    return { root, spritePlane, auraLight };
  }

  // BFS sur le graphe de waypoints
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
        glowColor: 0xc9184a,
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
        glowColor: 0xff2a4b,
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
        glowColor: 0x7bb8e8,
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
        glowColor: 0x2ec4b6,
        startWp: 11,
        patrolWps: [11, 12, 3, 6, 5, 2],
        baseSpeed: 2.5 * speedScale,
        chaseSpeed: 4.05 * speedScale,
        activationDelay: night === 1 ? 22 : 8
      }
    ];

    const list = specs.map((spec) => {
      const vis = createAnimatronicVisual(spec);
      const wp = map.waypoints[spec.startWp];
      vis.root.position.set(wp.x, 0, wp.z);
      scene.add(vis.root);

      return {
        spec,
        mesh: vis.root,
        spritePlane: vis.spritePlane,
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

    // Oriente les rendus FNAF face à la caméra active (Amaya ou CCTV)
    function faceCamera(activeCamera) {
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        const dx = activeCamera.position.x - a.mesh.position.x;
        const dz = activeCamera.position.z - a.mesh.position.z;
        a.mesh.rotation.y = Math.atan2(dx, dz);
      }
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

        // Saxophone de Jazzy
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
          a.spritePlane.rotation.z = Math.sin(a.fooledTimer * 6) * 0.1;
          if (a.fooledTimer <= 0) {
            a.spritePlane.rotation.z = 0;
            a.state = 'patrol';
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

        // Capture d'Amaya -> Jumpscare !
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

          // Balancement mécanique lourd de marche (façon FNAF)
          a.animPhase += dt * moveSpeed * 2.6;
          a.spritePlane.position.y = 1.28 + Math.abs(Math.sin(a.animPhase)) * 0.08;
          a.spritePlane.rotation.z = Math.sin(a.animPhase) * (a.state === 'chase' ? 0.075 : 0.035);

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

    return { list, alertSound, faceCamera, update, dispose };
  }

  return { createAll };
})();
