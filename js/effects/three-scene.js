/**
 * js/effects/three-scene.js - the hero's orbital technology core (PART 1).
 *
 * Visual concept from the brief: one elegant abstract structure - a low-poly
 * icosahedron, two thin orbital rings at different angles, twelve small
 * luminous cyan nodes, thin connecting lines, blue/cyan lighting on a dark
 * environment. Restrained: it sits inside a 420px box beside the profile panel
 * and must never compete with the name or the introduction.
 *
 * Lifecycle rules the brief requires, and where they live:
 *   - one reusable scene module, one WebGL renderer          -> this file
 *   - WebGL detection + graceful failure                     -> createScene()
 *   - responsive sizing                                      -> ResizeObserver
 *   - pixel-ratio limit (<= 2)                               -> createScene()
 *   - resource disposal                                      -> dispose()
 *   - pause off-screen and on a hidden tab                   -> IntersectionObserver
 *                                                               + visibilitychange
 *   - reduced motion: one static frame, no parallax, no loop -> prefersReducedMotion()
 *   - CSS fallback when Three.js or WebGL is unavailable     -> .hero-visual--static
 *
 * The hero content never depends on this module: js/sections/profile.js renders
 * all text first, and this only decorates an aria-hidden box.
 */

const NODE_COUNT = 12;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** @type {{scene: object, renderer: object, frame: number|null, cleanup: () => void}|null} */
let activeScene = null;

/**
 * @returns {boolean}
 */
function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

/**
 * WebGL availability without instantiating Three: a throwaway canvas probe.
 * @returns {boolean}
 */
function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl")
    );
  } catch (error) {
    return false;
  }
}

/**
 * Builds and starts the scene inside `container`.
 *
 * @param {HTMLElement} container - The [data-hero-scene] box.
 * @returns {Promise<boolean>} true when the WebGL scene is running.
 */
async function createScene(container) {
  if (!supportsWebGL()) {
    container.classList.add("hero-visual--static");
    return false;
  }

  let THREE;
  try {
    THREE = await import("three");
  } catch (error) {
    // CDN blocked: the CSS orbital keeps the composition intact.
    console.warn("[three-scene] Three.js failed to load, using the CSS fallback:", error);
    container.classList.add("hero-visual--static");
    return false;
  }

  const width = () => Math.max(container.clientWidth, 1);
  const height = () => Math.max(container.clientHeight, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width() / height(), 0.1, 100);
  camera.position.set(0, 0, 6.4);

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power"
  });
  // Pixel budget: a 420px box never needs more than 2x on a retina panel.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width(), height(), false);
  container.append(renderer.domElement);

  const accentCyan = new THREE.Color("#42ddf3");
  const accentBlue = new THREE.Color("#6688ff");

  // --- Lighting: ambient base, one cyan key, one blue rim ------------------
  scene.add(new THREE.AmbientLight(new THREE.Color("#33475c"), 1.6));

  const keyLight = new THREE.PointLight(accentCyan, 22, 14, 2);
  keyLight.position.set(3.2, 2.4, 4.2);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(accentBlue, 16, 16, 2);
  rimLight.position.set(-3.6, -2.2, 3.4);
  scene.add(rimLight);

  // --- The core: low-poly icosahedron with a wireframe skin ----------------
  const group = new THREE.Group();
  scene.add(group);

  const coreGeometry = new THREE.IcosahedronGeometry(1.18, 1);
  const coreMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#0d2434"),
    metalness: 0.55,
    roughness: 0.38,
    flatShading: true,
    emissive: new THREE.Color("#0a2a3a"),
    emissiveIntensity: 0.35
  });
  const core = new THREE.Mesh(coreGeometry, coreMaterial);
  group.add(core);

  const wireGeometry = new THREE.WireframeGeometry(
    new THREE.IcosahedronGeometry(1.21, 1)
  );
  const wireMaterial = new THREE.LineBasicMaterial({
    color: accentCyan,
    transparent: true,
    opacity: 0.28
  });
  const wire = new THREE.LineSegments(wireGeometry, wireMaterial);
  group.add(wire);

  // --- Two thin orbital rings, different angles and speeds ----------------
  const ringGeometryA = new THREE.TorusGeometry(1.95, 0.009, 6, 160);
  const ringGeometryB = new THREE.TorusGeometry(2.35, 0.007, 6, 160);

  const ringA = new THREE.Mesh(
    ringGeometryA,
    new THREE.MeshBasicMaterial({ color: accentCyan, transparent: true, opacity: 0.5 })
  );
  ringA.rotation.set(Math.PI / 2.6, 0.42, 0);

  const ringB = new THREE.Mesh(
    ringGeometryB,
    new THREE.MeshBasicMaterial({ color: accentBlue, transparent: true, opacity: 0.34 })
  );
  ringB.rotation.set(-Math.PI / 3.1, -0.55, 0.3);

  group.add(ringA, ringB);

  // --- Twelve luminous nodes seated on the two rings ----------------------
  const nodeGeometry = new THREE.SphereGeometry(0.035, 12, 12);
  const nodeMaterialOuter = new THREE.MeshBasicMaterial({ color: accentCyan });
  const nodeMaterialInner = new THREE.MeshBasicMaterial({ color: accentBlue });

  const nodePositions = [];
  for (let index = 0; index < NODE_COUNT; index += 1) {
    const onRingA = index % 2 === 0;
    const radius = onRingA ? 1.95 : 2.35;
    const angle = (index / NODE_COUNT) * Math.PI * 2 + (onRingA ? 0 : 0.26);

    const node = new THREE.Mesh(nodeGeometry, onRingA ? nodeMaterialOuter : nodeMaterialInner);
    node.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);

    // Seat the node on its ring's plane, then lift both rings into the same
    // tilted frame the ring meshes use.
    const seat = new THREE.Object3D();
    seat.rotation.copy(onRingA ? ringA.rotation : ringB.rotation);
    seat.add(node);
    group.add(seat);

    nodePositions.push(
      node.position.clone().applyEuler(onRingA ? ringA.rotation : ringB.rotation)
    );
  }

  // --- Thin connecting lines between selected nodes -----------------------
  const linkPairs = [
    [0, 2], [2, 6], [6, 8], [1, 5], [5, 9], [9, 11], [3, 7], [4, 10]
  ];
  const linkVertices = [];
  for (const [from, to] of linkPairs) {
    const a = nodePositions[from];
    const b = nodePositions[to];
    if (a && b) {
      linkVertices.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }

  const linkGeometry = new THREE.BufferGeometry();
  linkGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(linkVertices, 3)
  );
  const links = new THREE.LineSegments(
    linkGeometry,
    new THREE.LineBasicMaterial({ color: accentBlue, transparent: true, opacity: 0.22 })
  );
  group.add(links);

  // --- Motion state -------------------------------------------------------
  // Interpolated targets, never applied directly: the pointer nudges a target
  // and the frame loop eases toward it, which is what keeps the parallax calm.
  const pointerTarget = { x: 0, y: 0 };
  const pointerCurrent = { x: 0, y: 0 };
  let scrollRotation = 0;

  const handlePointerMove = (event) => {
    const rect = container.getBoundingClientRect();
    pointerTarget.x = ((event.clientX - rect.left) / rect.width - 0.5) * 0.35;
    pointerTarget.y = ((event.clientY - rect.top) / rect.height - 0.5) * 0.25;
  };

  const handlePointerLeave = () => {
    pointerTarget.x = 0;
    pointerTarget.y = 0;
  };

  const reduced = prefersReducedMotion();

  if (!reduced) {
    container.addEventListener("pointermove", handlePointerMove);
    container.addEventListener("pointerleave", handlePointerLeave);
  }

  let elapsed = 0;
  let visible = true;
  let frame = null;
  let lastTime = 0;

  const renderFrame = (time) => {
    const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0.016;
    lastTime = time;
    elapsed += delta;

    // Slow, continuous, different speeds per element.
    group.rotation.y += delta * 0.16;
    core.rotation.x += delta * 0.05;
    wire.rotation.x = core.rotation.x;
    ringA.rotation.z += delta * 0.22;
    ringB.rotation.z -= delta * 0.16;

    // Gentle float.
    group.position.y = Math.sin(elapsed * 0.7) * 0.07;

    // Restrained pointer parallax with easing.
    pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.045;
    pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.045;
    group.rotation.x = pointerCurrent.y * 0.5;
    group.rotation.z = -pointerCurrent.x * 0.3;

    // Scroll-linked rotation, read from the page's own scroll position.
    const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const progress = window.scrollY / scrollable;
    scrollRotation += (progress * 0.6 - scrollRotation) * 0.05;
    group.position.z = -scrollRotation * 0.6;

    renderer.render(scene, camera);
    frame = window.requestAnimationFrame(renderFrame);
  };

  const start = () => {
    if (frame === null && !reduced) {
      lastTime = 0;
      frame = window.requestAnimationFrame(renderFrame);
    }
  };

  const stop = () => {
    if (frame !== null) {
      window.cancelAnimationFrame(frame);
      frame = null;
    }
  };

  // --- Sizing --------------------------------------------------------------
  const resizeObserver = new ResizeObserver(() => {
    const w = width();
    const h = height();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (reduced) {
      renderer.render(scene, camera);
    }
  });
  resizeObserver.observe(container);

  // --- Pause off-screen and on a hidden tab --------------------------------
  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible && !document.hidden) {
        start();
      } else {
        stop();
      }
    },
    { threshold: 0.05 }
  );
  intersectionObserver.observe(container);

  const handleVisibility = () => {
    if (document.hidden || !visible) {
      stop();
    } else {
      start();
    }
  };
  document.addEventListener("visibilitychange", handleVisibility);

  // First paint: static under reduced motion, animated otherwise.
  renderer.render(scene, camera);
  container.classList.add("is-ready");
  start();

  activeScene = {
    scene,
    renderer,
    frame,
    cleanup() {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);

      scene.traverse((object) => {
        if (object.geometry) {
          object.geometry.dispose();
        }
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });

      renderer.dispose();
      renderer.domElement.remove();
      container.classList.remove("is-ready");
    }
  };

  return true;
}

/**
 * Mounts the hero scene into [data-hero-scene], if present.
 *
 * Idempotent: a second call tears the previous scene down first, so a
 * re-rendered hero never stacks two canvases or two render loops.
 *
 * @returns {Promise<boolean>} true when WebGL is rendering.
 */
export async function initHeroScene() {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return false;
  }

  const container = document.querySelector("[data-hero-scene]");

  if (!(container instanceof HTMLElement)) {
    return false;
  }

  if (activeScene) {
    activeScene.cleanup();
    activeScene = null;
  }

  try {
    return await createScene(container);
  } catch (error) {
    console.warn("[three-scene] Scene failed, using the CSS fallback:", error);
    container.classList.add("hero-visual--static");
    return false;
  }
}

/**
 * Releases the current scene. Exported for completeness so the module owns its
 * full lifecycle rather than leaving the renderer to the garbage collector.
 * @returns {void}
 */
export function disposeHeroScene() {
  if (activeScene) {
    activeScene.cleanup();
    activeScene = null;
  }
}
