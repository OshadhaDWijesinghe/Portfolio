// High-Quality Interactive 3D Sculpted Portrait Backdrop (Three.js + Depth Relief)
import * as THREE from 'three';
import heroPortraitUrl from '../assets/hero-portrait.jpg';
import heroDepthUrl from '../assets/hero-portrait-depth.jpg';

/**
 * Checks whether WebGL is available in the current browser.
 */
function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch (e) {
    return false;
  }
}

/**
 * Initializes the 3D depth-displaced portrait background inside #hero.
 */
export function initHero3DPortrait() {
  const heroSection = document.getElementById('hero');
  const canvas = document.getElementById('hero-3d-canvas');
  if (!heroSection || !canvas) return;

  if (!isWebGLAvailable()) {
    canvas.style.display = 'none';
    return;
  }

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isReducedMotion = motionQuery.matches;
  let isVisible = true;
  let animationFrameId = null;

  // 1. Renderer Setup (High-DPI, Crisp Quality)
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (e) {
    canvas.style.display = 'none';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  // 2. Scene & Perspective Camera
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 50);
  camera.position.set(0, 0, 12.5);

  // 3. Dramatic 3D Studio Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.3);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xf1f5f9, 1.5);
  keyLight.position.set(-4.5, 3.2, 7.0);
  scene.add(keyLight);

  // Subtle crimson rim light matching the "Portfolio." script accent
  const crimsonRim = new THREE.PointLight(0xdc2626, 3.2, 22);
  crimsonRim.position.set(5.8, -1.8, 4.2);
  scene.add(crimsonRim);

  // Subtle cool silver rim light from opposite side
  const silverRim = new THREE.PointLight(0x94a3b8, 2.0, 20);
  silverRim.position.set(-5.8, 3.6, 3.5);
  scene.add(silverRim);

  // 4. High-Density 3D Relief Plane (16:9 aspect)
  const geometry = new THREE.PlaneGeometry(16, 9, 220, 124);
  const textureLoader = new THREE.TextureLoader();

  let loadedCount = 0;
  let mesh = null;
  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

  const colorMap = textureLoader.load(heroPortraitUrl, onTextureLoaded);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;
  colorMap.minFilter = THREE.LinearMipmapLinearFilter;
  colorMap.magFilter = THREE.LinearFilter;

  const depthMap = textureLoader.load(heroDepthUrl, onTextureLoaded);
  depthMap.anisotropy = maxAnisotropy;

  function onTextureLoaded() {
    loadedCount++;
    if (loadedCount < 2) return;

    const material = new THREE.MeshStandardMaterial({
      map: colorMap,
      displacementMap: depthMap,
      displacementScale: 1.4,
      displacementBias: -0.2,
      bumpMap: depthMap,
      bumpScale: 0.055,
      roughness: 0.72,
      metalness: 0.08
    });

    mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    updateSize();
    canvas.classList.add('is-ready');

    if (isReducedMotion) {
      renderSingleFrame();
    } else {
      startLoop();
    }
  }

  // 5. Responsive "object-fit: cover" Mesh Scaling with Overscan
  function updateSize() {
    const width = heroSection.clientWidth || window.innerWidth;
    const height = heroSection.clientHeight || window.innerHeight;
    if (!width || !height) return;

    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    if (!mesh) return;

    // Visible plane height & width at z=0 from camera at z=12.5
    const vFovRad = THREE.MathUtils.degToRad(camera.fov);
    const visibleHeight = 2 * Math.tan(vFovRad / 2) * camera.position.z;
    const visibleWidth = visibleHeight * camera.aspect;

    // Plane base is 16 x 9; compute cover scale + 14% overscan so 3D tilt never reveals edges
    const scaleX = visibleWidth / 16;
    const scaleY = visibleHeight / 9;
    const coverScale = Math.max(scaleX, scaleY) * 1.14;

    mesh.scale.set(coverScale, coverScale, 1);

    // Slight horizontal offset on narrow mobile screens to keep face centered nicely
    if (width <= 640) {
      mesh.position.x = coverScale * 0.9;
    } else {
      mesh.position.x = 0;
    }
  }

  window.addEventListener('resize', updateSize, { passive: true });

  // 6. Smooth Cursor-Driven 3D Parallax & Dynamic Lighting
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;

  function onPointerMove(e) {
    if (isReducedMotion) return;
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true });

  // 7. Render Loop with Reduced-Motion & Offscreen Pausing
  let clock = 0;

  function renderSingleFrame() {
    if (!mesh) return;
    mesh.rotation.y = 0.04;
    mesh.rotation.x = -0.02;
    renderer.render(scene, camera);
  }

  function animate() {
    if (isReducedMotion || !isVisible || !mesh) {
      animationFrameId = null;
      return;
    }

    clock += 0.012;

    // Subtle organic breathing motion + smooth cursor parallax
    currentX += (targetX - currentX) * 0.045;
    currentY += (targetY - currentY) * 0.045;

    mesh.rotation.y = currentX * 0.095 + Math.sin(clock * 0.7) * 0.015;
    mesh.rotation.x = currentY * 0.065 + Math.cos(clock * 0.5) * 0.01;

    // Subtle camera & light sweep for living 3D sculptural depth
    camera.position.x = currentX * 0.35;
    camera.position.y = -currentY * 0.25;
    camera.lookAt(0, 0, 0);

    keyLight.position.x = -4.5 + currentX * 1.6;
    keyLight.position.y = 3.2 - currentY * 1.2;

    renderer.render(scene, camera);
    animationFrameId = requestAnimationFrame(animate);
  }

  function startLoop() {
    if (!animationFrameId && isVisible && !isReducedMotion && mesh) {
      animationFrameId = requestAnimationFrame(animate);
    }
  }

  function stopLoop() {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  // Reduced motion listener
  motionQuery.addEventListener('change', (e) => {
    isReducedMotion = e.matches;
    if (isReducedMotion) {
      stopLoop();
      renderSingleFrame();
    } else {
      startLoop();
    }
  });

  // Pause rendering when scrolled past hero or tab hidden
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isVisible = entry.isIntersecting && !document.hidden;
        if (isVisible && !isReducedMotion) {
          startLoop();
        } else {
          stopLoop();
        }
      });
    },
    { threshold: 0.05 }
  );
  observer.observe(heroSection);

  document.addEventListener('visibilitychange', () => {
    isVisible = !document.hidden;
    if (document.hidden) {
      stopLoop();
    } else if (!isReducedMotion) {
      startLoop();
    }
  });

  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault();
      stopLoop();
      canvas.style.display = 'none';
    },
    false
  );
}
