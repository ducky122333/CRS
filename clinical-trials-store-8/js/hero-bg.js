// Hero background: a rotating 3D DNA double helix, holographic purple
// shimmer, spanning the width of the hero. Built with Three.js. Falls back
// to a single static frame for reduced-motion users.

(function () {
  const canvas = document.getElementById('hero-canvas');
  const heroSection = document.querySelector('.hero');
  if (!canvas || !heroSection || typeof THREE === 'undefined') return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const HELIX_LENGTH = 56;
  const POINTS_PER_STRAND = 108;
  const RADIUS = 4.7;
  const TURN_FREQUENCY = 0.5; // radians of twist per unit length
  const RUNG_STEP = 4; // connect strands every N points

  let width = heroSection.clientWidth;
  let height = heroSection.clientHeight;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x24123f, 0.02);

  const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 100);
  camera.position.set(0, 0, 21);

  const group = new THREE.Group();
  scene.add(group);

  // ---- Holographic palette: purple-dominant with violet/magenta/cyan glints ----
  const PALETTE = [
    new THREE.Color(0x6B3FA0),
    new THREE.Color(0xB98BFF),
    new THREE.Color(0xE28BFF),
    new THREE.Color(0x8BD8FF),
  ];

  function basePositionsForStrand(phaseOffset) {
    const positions = [];
    for (let i = 0; i < POINTS_PER_STRAND; i++) {
      const x = -HELIX_LENGTH / 2 + (i * HELIX_LENGTH) / (POINTS_PER_STRAND - 1);
      const angle = x * TURN_FREQUENCY + phaseOffset;
      const y = RADIUS * Math.cos(angle);
      const z = RADIUS * Math.sin(angle);
      positions.push(x, y, z);
    }
    return positions;
  }

  const strandAPositions = new Float32Array(basePositionsForStrand(0));
  const strandBPositions = new Float32Array(basePositionsForStrand(Math.PI));

  function makeStrandPoints(positions, phaseStart) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const colors = new Float32Array(POINTS_PER_STRAND * 3);
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const phases = [];
    for (let i = 0; i < POINTS_PER_STRAND; i++) phases.push(phaseStart + i * 0.15);
    return { geometry, colors, phases };
  }

  const strandA = makeStrandPoints(strandAPositions, 0);
  const strandB = makeStrandPoints(strandBPositions, Math.PI * 0.6);

  function makeCircleTexture() {
    const size = 64;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.6, 'rgba(255,255,255,0.6)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(c);
  }
  const circleTexture = makeCircleTexture();

  const pointMaterial = new THREE.PointsMaterial({
    size: 0.4,
    map: circleTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const pointsA = new THREE.Points(strandA.geometry, pointMaterial);
  const pointsB = new THREE.Points(strandB.geometry, pointMaterial);
  group.add(pointsA, pointsB);

  // ---- Backbone lines along each strand ----
  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0xB98BFF,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
  });
  group.add(new THREE.Line(strandA.geometry.clone(), lineMaterial));
  group.add(new THREE.Line(strandB.geometry.clone(), lineMaterial));

  // ---- Rungs connecting the two strands (base pairs) ----
  const rungCount = Math.floor(POINTS_PER_STRAND / RUNG_STEP);
  const rungPositions = new Float32Array(rungCount * 2 * 3);
  for (let r = 0; r < rungCount; r++) {
    const i = r * RUNG_STEP;
    rungPositions[r * 6] = strandAPositions[i * 3];
    rungPositions[r * 6 + 1] = strandAPositions[i * 3 + 1];
    rungPositions[r * 6 + 2] = strandAPositions[i * 3 + 2];
    rungPositions[r * 6 + 3] = strandBPositions[i * 3];
    rungPositions[r * 6 + 4] = strandBPositions[i * 3 + 1];
    rungPositions[r * 6 + 5] = strandBPositions[i * 3 + 2];
  }
  const rungGeometry = new THREE.BufferGeometry();
  rungGeometry.setAttribute('position', new THREE.BufferAttribute(rungPositions, 3));
  const rungMaterial = new THREE.LineBasicMaterial({
    color: 0x9B6DFF,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
  });
  group.add(new THREE.LineSegments(rungGeometry, rungMaterial));

  // ---- Mouse parallax (gentle) ----
  let targetRotY = 0, targetRotZ = 0;

  heroSection.addEventListener('mousemove', (e) => {
    const rect = heroSection.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const mouseY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetRotY = mouseX * 0.1;
    targetRotZ = mouseY * 0.05;
  });
  heroSection.addEventListener('mouseleave', () => {
    targetRotY = 0;
    targetRotZ = 0;
  });

  function resize() {
    width = heroSection.clientWidth;
    height = heroSection.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }
  window.addEventListener('resize', resize);

  const scratchColor = new THREE.Color();
  let t = 0;

  function shimmerColorAt(phase) {
    const cyclePos = ((Math.sin(t * 0.22 + phase) + 1) / 2) * (PALETTE.length - 1);
    const idx = Math.floor(cyclePos);
    const frac = cyclePos - idx;
    const a = PALETTE[idx];
    const b = PALETTE[Math.min(idx + 1, PALETTE.length - 1)];
    return scratchColor.copy(a).lerp(b, frac);
  }

  function updateShimmer(strand) {
    for (let i = 0; i < POINTS_PER_STRAND; i++) {
      const c = shimmerColorAt(strand.phases[i]);
      strand.colors[i * 3] = c.r;
      strand.colors[i * 3 + 1] = c.g;
      strand.colors[i * 3 + 2] = c.b;
    }
    strand.geometry.attributes.color.needsUpdate = true;
  }

  function animate() {
    t += 0.014;

    updateShimmer(strandA);
    updateShimmer(strandB);

    // slow spin around the helix's own long axis, eased mouse tilt on top
    group.rotation.x += 0.0016;
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, 0.025);
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, targetRotZ, 0.025);

    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    if (!prefersReducedMotion) requestAnimationFrame(animate);
  }

  if (prefersReducedMotion) {
    renderer.render(scene, camera); // single static frame
  } else {
    requestAnimationFrame(animate);
  }
})();
