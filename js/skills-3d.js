/**
 * SKILLS 3D — Orbital System
 * Interactive rotating skill nodes around a central glowing sphere
 */

(function () {
    const wrapper = document.getElementById('skills-canvas-wrapper');
    const canvas = document.getElementById('skillsCanvas');
    const tooltip = document.getElementById('skillTooltip');
    if (!canvas || !wrapper) return;

    const isMobile = window.innerWidth < 768;

    const W = wrapper.clientWidth;
    const H = wrapper.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 200);
    camera.position.z = isMobile ? 22 : 18;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    // ── Lighting ──────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0x2B9BFF, 0.4));
    const point1 = new THREE.PointLight(0x2B9BFF, 2, 40);
    point1.position.set(0, 0, 8);
    scene.add(point1);
    const point2 = new THREE.PointLight(0xa78bfa, 1.5, 30);
    point2.position.set(-10, 8, 0);
    scene.add(point2);

    // ── Central Sphere ────────────────────────────────────────────
    const coreGeo = new THREE.SphereGeometry(2.2, 48, 48);
    const coreMat = new THREE.MeshStandardMaterial({
        color: 0x25316D,
        emissive: 0x2B9BFF,
        emissiveIntensity: 0.35,
        metalness: 0.9,
        roughness: 0.15,
    });
    const coreSphere = new THREE.Mesh(coreGeo, coreMat);
    scene.add(coreSphere);

    // Core glow halo
    const haloGeo = new THREE.SphereGeometry(2.8, 32, 32);
    const haloMat = new THREE.MeshBasicMaterial({
        color: 0x2B9BFF,
        transparent: true,
        opacity: 0.08,
        side: THREE.BackSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    scene.add(new THREE.Mesh(haloGeo, haloMat));

    // ── Orbit Rings ───────────────────────────────────────────────
    function addOrbitRing(radius, color, opacity, tiltX, tiltZ) {
        const rGeo = new THREE.RingGeometry(radius - 0.02, radius + 0.02, 90);
        const rMat = new THREE.MeshBasicMaterial({
            color, transparent: true, opacity,
            side: THREE.DoubleSide, depthWrite: false
        });
        const r = new THREE.Mesh(rGeo, rMat);
        r.rotation.x = tiltX;
        r.rotation.z = tiltZ;
        scene.add(r);
        return r;
    }

    const orbitRingA = addOrbitRing(5, 0x2B9BFF, 0.18, Math.PI / 2.5, 0.3);
    const orbitRingB = addOrbitRing(7.5, 0xa78bfa, 0.12, Math.PI / 3, -0.5);
    const orbitRingC = addOrbitRing(10, 0x25316D, 0.08, Math.PI / 2, 0);

    // ── Skill Nodes ───────────────────────────────────────────────
    const SKILLS = [
        // Inner orbit — Mobile core
        { label: 'Flutter', color: 0x54C5F8, orbit: 5, speed: 1.0, angle: 0, tiltX: Math.PI / 2.5, tiltZ: 0.3 },
        { label: 'Dart', color: 0x00B4AB, orbit: 5, speed: 1.0, angle: 2.1, tiltX: Math.PI / 2.5, tiltZ: 0.3 },
        { label: 'Firebase', color: 0xFFA000, orbit: 5, speed: 1.0, angle: 4.2, tiltX: Math.PI / 2.5, tiltZ: 0.3 },
        // Mid orbit — Frontend
        { label: 'HTML5', color: 0xe34f26, orbit: 7.5, speed: 0.75, angle: 0.5, tiltX: Math.PI / 3, tiltZ: -0.5 },
        { label: 'CSS3', color: 0x264de4, orbit: 7.5, speed: 0.75, angle: 1.8, tiltX: Math.PI / 3, tiltZ: -0.5 },
        { label: 'JavaScript', color: 0xf7df1e, orbit: 7.5, speed: 0.75, angle: 3.1, tiltX: Math.PI / 3, tiltZ: -0.5 },
        { label: 'Bootstrap', color: 0x7952B3, orbit: 7.5, speed: 0.75, angle: 4.4, tiltX: Math.PI / 3, tiltZ: -0.5 },
        // Outer orbit — Tools & Backend
        { label: 'REST API', color: 0x2B9BFF, orbit: 10, speed: 0.5, angle: 0, tiltX: Math.PI / 2, tiltZ: 0 },
        { label: 'Git', color: 0xf05032, orbit: 10, speed: 0.5, angle: 1.57, tiltX: Math.PI / 2, tiltZ: 0 },
        { label: 'Debugging', color: 0x88ce02, orbit: 10, speed: 0.5, angle: 3.14, tiltX: Math.PI / 2, tiltZ: 0 },
        { label: 'UI / UX', color: 0xec4899, orbit: 10, speed: 0.5, angle: 4.71, tiltX: Math.PI / 2, tiltZ: 0 },
    ];

    const skillMeshes = [];
    const nodeSize = isMobile ? 0.38 : 0.45;

    SKILLS.forEach((sk) => {
        const nGeo = new THREE.SphereGeometry(nodeSize, 20, 20);
        const nMat = new THREE.MeshStandardMaterial({
            color: sk.color,
            emissive: sk.color,
            emissiveIntensity: 0.5,
            metalness: 0.8,
            roughness: 0.2
        });
        const node = new THREE.Mesh(nGeo, nMat);

        // Glow halo per node
        const glowGeo = new THREE.SphereGeometry(nodeSize * 2.2, 12, 12);
        const glowMat = new THREE.MeshBasicMaterial({
            color: sk.color,
            transparent: true,
            opacity: 0.08,
            side: THREE.BackSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
        const glow = new THREE.Mesh(glowGeo, glowMat);
        node.add(glow);

        scene.add(node);
        skillMeshes.push({ mesh: node, glowMesh: glow, skill: sk, hovered: false, currentAngle: sk.angle });
    });

    // ── Ambient Particle Aura ─────────────────────────────────────
    const auraCount = isMobile ? 300 : 800;
    const auraPos = new Float32Array(auraCount * 3);
    for (let i = 0; i < auraCount; i++) {
        const phi = Math.random() * Math.PI * 2;
        const theta = Math.random() * Math.PI;
        const r = 3 + Math.random() * 10;
        auraPos[i * 3] = r * Math.sin(theta) * Math.cos(phi);
        auraPos[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
        auraPos[i * 3 + 2] = r * Math.cos(theta);
    }
    const auraGeo = new THREE.BufferGeometry();
    auraGeo.setAttribute('position', new THREE.BufferAttribute(auraPos, 3));
    const auraMat = new THREE.PointsMaterial({
        color: 0x2B9BFF,
        size: 0.15,
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
    });
    const auraParticles = new THREE.Points(auraGeo, auraMat);
    scene.add(auraParticles);

    // ── Raycaster for hover ───────────────────────────────────────
    const raycaster = new THREE.Raycaster();
    const mouse2D = new THREE.Vector2();

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse2D.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse2D.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse2D, camera);
        const hits = raycaster.intersectObjects(skillMeshes.map(s => s.mesh));

        // Reset all
        skillMeshes.forEach(s => {
            s.hovered = false;
            s.mesh.material.emissiveIntensity = 0.5;
            s.glowMesh.material.opacity = 0.08;
        });

        if (hits.length > 0) {
            const hit = skillMeshes.find(s => s.mesh === hits[0].object);
            if (hit) {
                hit.hovered = true;
                hit.mesh.material.emissiveIntensity = 1.5;
                hit.glowMesh.material.opacity = 0.3;
                tooltip.style.opacity = '1';
                tooltip.textContent = hit.skill.label;
                const x = ((mouse2D.x + 1) / 2) * rect.width;
                const y = ((1 - mouse2D.y) / 2) * rect.height;
                tooltip.style.left = (x + 16) + 'px';
                tooltip.style.top = (y - 10) + 'px';
            }
        } else {
            tooltip.style.opacity = '0';
        }
    });

    canvas.addEventListener('mouseleave', () => { tooltip.style.opacity = '0'; });

    // ── Mouse-controlled scene tilt ───────────────────────────────
    const sceneMouse = { x: 0, y: 0 };
    const sceneTarget = { x: 0, y: 0 };

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        sceneMouse.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        sceneMouse.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    });

    // ── Animation ─────────────────────────────────────────────────
    let time = 0;

    function render() {
        requestAnimationFrame(render);
        time += 0.008;

        sceneTarget.x += (sceneMouse.x - sceneTarget.x) * 0.04;
        sceneTarget.y += (sceneMouse.y - sceneTarget.y) * 0.04;

        scene.rotation.y = time * 0.12 + sceneTarget.x * 0.4;
        scene.rotation.x = sceneTarget.y * 0.25;

        coreSphere.rotation.y = time * 0.3;
        coreSphere.rotation.x = time * 0.15;
        coreSphere.material.emissiveIntensity = 0.3 + Math.sin(time * 2) * 0.1;

        auraParticles.rotation.y = -time * 0.08;
        auraMat.opacity = 0.3 + Math.sin(time * 1.5) * 0.1;

        // Update node positions along their orbits
        skillMeshes.forEach((s) => {
            s.currentAngle += s.skill.speed * 0.005;
            const angle = s.currentAngle;
            const r = s.skill.orbit;
            const tx = s.skill.tiltX;
            const tz = s.skill.tiltZ;

            // Compute position in tilted orbit plane
            const rawX = r * Math.cos(angle);
            const rawY = r * Math.sin(angle);

            // Apply tilt (x rotation)
            const cosX = Math.cos(tx - Math.PI / 2);
            const sinX = Math.sin(tx - Math.PI / 2);

            s.mesh.position.x = rawX * Math.cos(tz) - rawY * sinX * Math.sin(tz);
            s.mesh.position.y = rawY * cosX;
            s.mesh.position.z = rawX * Math.sin(tz) + rawY * sinX * Math.cos(tz);

            // Pulse size on hover
            const targetScale = s.hovered ? 1.6 : 1.0;
            s.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
            s.mesh.rotation.y = time;
        });

        renderer.render(scene, camera);
    }
    render();

    // ── Resize ────────────────────────────────────────────────────
    window.addEventListener('resize', () => {
        const W2 = wrapper.clientWidth;
        const H2 = wrapper.clientHeight;
        camera.aspect = W2 / H2;
        camera.updateProjectionMatrix();
        renderer.setSize(W2, H2);
    });

})();
