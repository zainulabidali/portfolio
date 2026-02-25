/**
 * THREE-BG.JS — Premium Fluid Shader Background
 * ─────────────────────────────────────────────
 * GLSL Simplex Noise vertex displacement + smooth gradient fragment shader
 * Metaball-style organic blob layer over the fluid surface
 * Subtle mouse influence · 60fps optimized · mobile adaptive
 */

(function () {
  const canvas = document.getElementById('bg');
  if (!canvas) return;

  const isMobile = window.innerWidth < 768;

  // ── Renderer ──────────────────────────────────────────────────
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !isMobile,
    powerPreference: 'high-performance',
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  // ── Scene & Camera ────────────────────────────────────────────
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 1;

  // ── GLSL Shaders ──────────────────────────────────────────────
  const VERTEX_SHADER = /* glsl */ `
    precision highp float;

    uniform float uTime;
    uniform float uMouseX;
    uniform float uMouseY;
    uniform float uStrength;

    varying vec2  vUv;
    varying float vElevation;
    varying vec3  vNormal;

    // ── Simplex Noise 3D (Stefan Gustavson) ───────────────────
    vec3 mod289(vec3 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
    vec4 mod289(vec4 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
    vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

    float snoise(vec3 v) {
      const vec2 C = vec2(1.0/6.0, 1.0/3.0);
      const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
      vec3 i  = floor(v + dot(v, C.yyy));
      vec3 x0 = v - i + dot(i, C.xxx);
      vec3 g  = step(x0.yzx, x0.xyz);
      vec3 l  = 1.0 - g;
      vec3 i1 = min(g.xyz, l.zxy);
      vec3 i2 = max(g.xyz, l.zxy);
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;
      i = mod289(i);
      vec4 p = permute(permute(permute(
        i.z + vec4(0.0, i1.z, i2.z, 1.0))
        + i.y + vec4(0.0, i1.y, i2.y, 1.0))
        + i.x + vec4(0.0, i1.x, i2.x, 1.0));
      float n_ = 0.142857142857;
      vec3  ns = n_ * D.wyz - D.xzx;
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_);
      vec4 x = x_ *ns.x + ns.yyyy;
      vec4 y = y_ *ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      vec4 b0 = vec4(x.xy, y.xy);
      vec4 b1 = vec4(x.zw, y.zw);
      vec4 s0 = floor(b0)*2.0 + 1.0;
      vec4 s1 = floor(b1)*2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
      vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
      vec3 p0 = vec3(a0.xy, h.x);
      vec3 p1 = vec3(a0.zw, h.y);
      vec3 p2 = vec3(a1.xy, h.z);
      vec3 p3 = vec3(a1.zw, h.w);
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
      p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
      vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
      m = m * m;
      return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
    }

    void main() {
      vUv = uv;

      // Mouse influence offset
      vec2 mouseOff = vec2(uMouseX, uMouseY) * 0.08;

      // Multi-layered noise — organic fluid surface
      vec3 pos = position;
      float t   = uTime * 0.22;

      float n1 = snoise(vec3(pos.x * 1.2 + mouseOff.x + t * 0.8,
                             pos.y * 1.0 + mouseOff.y + t * 0.6,
                             t * 0.4)) * 0.28;

      float n2 = snoise(vec3(pos.x * 2.5 - mouseOff.x * 0.5 + t * 1.1,
                             pos.y * 2.8 + mouseOff.y * 0.5 - t * 0.9,
                             t * 0.7 + 1.5)) * 0.14;

      float n3 = snoise(vec3(pos.x * 4.8  + t * 0.5,
                             pos.y * 4.2  - t * 0.7,
                             t * 1.2 + 3.1)) * 0.06;

      // Smooth wave roll
      float wave = sin(pos.x * 2.4 + t * 1.8 + mouseOff.x * 3.0) *
                   cos(pos.y * 1.9 - t * 1.3 + mouseOff.y * 2.0) * 0.08;

      float elevation = (n1 + n2 + n3 + wave) * uStrength;
      vElevation = elevation;

      // Approximate normals for lighting
      float eps = 0.01;
      float nL = snoise(vec3((pos.x - eps) * 1.2 + t * 0.8, pos.y * 1.0 + t * 0.6, t * 0.4));
      float nR = snoise(vec3((pos.x + eps) * 1.2 + t * 0.8, pos.y * 1.0 + t * 0.6, t * 0.4));
      float nD = snoise(vec3(pos.x * 1.2 + t * 0.8, (pos.y - eps) * 1.0 + t * 0.6, t * 0.4));
      float nU = snoise(vec3(pos.x * 1.2 + t * 0.8, (pos.y + eps) * 1.0 + t * 0.6, t * 0.4));
      vNormal = normalize(vec3(nL - nR, nD - nU, 0.04));

      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos.x, pos.y, elevation, 1.0);
    }
  `;

  const FRAGMENT_SHADER = /* glsl */ `
    precision highp float;

    uniform float uTime;
    uniform float uMouseX;
    uniform float uMouseY;

    varying vec2  vUv;
    varying float vElevation;
    varying vec3  vNormal;

    // Color palette
    // Deep ocean base + electric blue + purple + cyan + magenta accent
    vec3 colBase    = vec3(0.020, 0.025, 0.068); // near-black navy
    vec3 colDeep    = vec3(0.039, 0.063, 0.220); // deep navy-blue
    vec3 colBlue    = vec3(0.169, 0.608, 1.000); // electric blue   #2B9BFF
    vec3 colCyan    = vec3(0.000, 0.800, 0.900); // neon cyan
    vec3 colPurple  = vec3(0.620, 0.420, 0.980); // soft purple     #9D6BFA
    vec3 colMagenta = vec3(0.820, 0.200, 0.680); // liquid magenta
    vec3 colGlow    = vec3(0.500, 0.800, 1.000); // highlight glow

    // Smooth 3-point mix helper
    vec3 triMix(vec3 a, vec3 b, vec3 c, float t) {
      return t < 0.5 ? mix(a, b, t * 2.0) : mix(b, c, (t - 0.5) * 2.0);
    }

    void main() {
      float t = uTime * 0.18;
      vec2  uv = vUv;
      vec2  mouse = vec2(uMouseX, uMouseY);

      // ── Base gradient (diagonal) ───────────────────────────────
      float diagonal = (uv.x * 0.6 + uv.y * 0.4);
      vec3  bg = mix(colBase, colDeep, diagonal);

      // ── Animated color bands driven by elevation + UV ──────────
      // Band sweep 1 — electric blue to purple
      float band1 = sin(uv.x * 4.5 + uv.y * 2.8 + t * 1.4 + mouse.x * 1.5) * 0.5 + 0.5;
      // Band sweep 2 — cyan to magenta
      float band2 = sin(uv.y * 5.2 - uv.x * 3.1 - t * 1.1 + mouse.y * 1.2) * 0.5 + 0.5;
      // Slow morph wave
      float morph = sin(uv.x * 2.0 + uv.y * 3.5 + t * 0.6) * 0.5 + 0.5;

      // Build layered color
      vec3 fluid1 = mix(colDeep,  colBlue,   band1);
      vec3 fluid2 = mix(colCyan,  colPurple, band2);
      vec3 fluid  = mix(fluid1,   fluid2,    morph * 0.6 + 0.2);

      // ── Elevation-based color depth ────────────────────────────
      float elev = vElevation * 3.5 + 0.5;
      float elevClamp = clamp(elev, 0.0, 1.0);
      vec3 elevColor = triMix(colDeep, colBlue, colCyan, elevClamp);

      // Peak highlights — white-ish glow at wave crests
      float peak = smoothstep(0.58, 0.75, elevClamp);
      vec3 highlight = mix(colGlow, vec3(1.0, 1.0, 1.0), peak * 0.5);

      // ── Normal-based specular shimmer ──────────────────────────
      vec3 lightDir = normalize(vec3(0.4 + mouse.x * 0.3, 0.6 + mouse.y * 0.2, 1.0));
      float spec = max(dot(vNormal, lightDir), 0.0);
      float shimmer = pow(spec, 6.0) * 0.35;
      vec3 specColor = mix(colBlue, colGlow, shimmer);

      // ── Metaball blob radial zones ─────────────────────────────
      // 5 animated blobs that drift across the surface
      float blob = 0.0;
      vec2 b1 = vec2(sin(t * 0.7) * 0.35 + 0.5, cos(t * 0.5) * 0.3 + 0.5);
      vec2 b2 = vec2(cos(t * 0.8 + 1.2) * 0.4 + 0.5, sin(t * 0.6 + 0.8) * 0.35 + 0.5);
      vec2 b3 = vec2(sin(t * 0.5 + 2.4) * 0.3 + 0.5, cos(t * 0.9 + 1.5) * 0.4 + 0.5);
      vec2 b4 = vec2(cos(t * 0.6 + 3.5) * 0.45 + 0.5, sin(t * 0.4 + 2.1) * 0.3 + 0.5);
      vec2 b5 = vec2(sin(t * 0.9 + 4.2) * 0.25 + 0.5, cos(t * 0.7 + 3.8) * 0.45 + 0.5);

      // Metaball field — smooth falloff
      blob += 1.0 / (dot(uv - b1, uv - b1) * 28.0 + 0.001);
      blob += 1.0 / (dot(uv - b2, uv - b2) * 32.0 + 0.001);
      blob += 0.8 / (dot(uv - b3, uv - b3) * 24.0 + 0.001);
      blob += 0.9 / (dot(uv - b4, uv - b4) * 30.0 + 0.001);
      blob += 0.7 / (dot(uv - b5, uv - b5) * 26.0 + 0.001);
      blob = clamp(blob * 0.011, 0.0, 1.0);
      blob = smoothstep(0.0, 1.0, blob);

      // Blob colors — cycle between purple / cyan / blue
      vec3 blobColor1 = mix(colPurple, colBlue,   sin(t * 0.8) * 0.5 + 0.5);
      vec3 blobColor2 = mix(colCyan,   colMagenta, sin(t * 0.6 + 1.5) * 0.5 + 0.5);
      vec3 blobColor  = mix(blobColor1, blobColor2, blob * 0.8);

      // ── Radial vignette ────────────────────────────────────────
      vec2  cUV   = uv - 0.5;
      float vign  = 1.0 - dot(cUV, cUV) * 1.6;
      vign = clamp(vign, 0.0, 1.0);
      vign = pow(vign, 0.7);

      // ── Compositing ────────────────────────────────────────────
      vec3 color = bg;

      // Fluid gradient base
      color = mix(color, fluid, 0.55);

      // Elevation-driven depth
      color = mix(color, elevColor, 0.5);

      // Blob overlay (additive feel)
      color = mix(color, blobColor, blob * 0.45);

      // Peak highlights
      color = mix(color, highlight, peak * 0.3);

      // Specular shimmer
      color += specColor * shimmer * 0.25;

      // Vignette — darken edges
      color = mix(color * 0.25, color, vign);

      // Subtle global blue tint to unify
      color = mix(color, color + colDeep * 0.12, 0.4);

      // Gamma-style brightness boost
      color = pow(max(color, 0.0), vec3(0.92));

      // ── Final alpha: fade edges ────────────────────────────────
      float edgeFade = smoothstep(0.0, 0.04, uv.x)
                     * smoothstep(1.0, 0.96, uv.x)
                     * smoothstep(0.0, 0.04, uv.y)
                     * smoothstep(1.0, 0.96, uv.y);

      gl_FragColor = vec4(color, edgeFade * 0.97);
    }
  `;

  // ── Geometry — smooth plane ───────────────────────────────────
  // Segment count: higher = smoother waves, adaptive for mobile
  const SEG = isMobile ? 80 : 200;
  const geometry = new THREE.PlaneGeometry(2, 2, SEG, SEG);

  // ── Uniforms ──────────────────────────────────────────────────
  const uniforms = {
    uTime: { value: 0.0 },
    uMouseX: { value: 0.0 },
    uMouseY: { value: 0.0 },
    uStrength: { value: isMobile ? 0.55 : 0.75 },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });

  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  // ── Mouse Tracking ────────────────────────────────────────────
  const mouse = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  const LERP = 0.035; // very slow, calming response

  document.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
  });

  document.addEventListener('touchmove', (e) => {
    mouse.x = (e.touches[0].clientX / window.innerWidth - 0.5) * 2;
    mouse.y = -(e.touches[0].clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  // ── Scroll depth influence ────────────────────────────────────
  let scrollY = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

  // ── Animation Loop ────────────────────────────────────────────
  let raf;
  let last = performance.now();

  function animate(now) {
    raf = requestAnimationFrame(animate);
    const delta = (now - last) / 1000;
    last = now;

    // Time — capped delta prevents stutter on focus restore
    uniforms.uTime.value += Math.min(delta, 0.05);

    // Smooth mouse lerp
    target.x += (mouse.x - target.x) * LERP;
    target.y += (mouse.y - target.y) * LERP;
    uniforms.uMouseX.value = target.x;
    uniforms.uMouseY.value = target.y;

    // Subtle scroll — drift mesh slightly on Y
    mesh.position.y = scrollY * 0.0004;

    renderer.render(scene, camera);
  }
  animate(performance.now());

  // ── Visibility API — pause when tab hidden ────────────────────
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
    } else {
      last = performance.now();
      animate(last);
    }
  });

  // ── Resize ────────────────────────────────────────────────────
  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.5 : 2));
  });

  // ── Stop when hero leaves viewport (IntersectionObserver) ─────
  const hero = document.getElementById('hero');
  if (hero) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          last = performance.now();
          if (!raf) animate(last);
        } else {
          cancelAnimationFrame(raf);
          raf = null;
        }
      });
    }, { threshold: 0 });
    io.observe(hero);
  }

})();