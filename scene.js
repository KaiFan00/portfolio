/* ===============================================================
   Real-time WebGL hero scene (Three.js, vendored locally)
   Falls back to the CSS orb/carousel if WebGL is unavailable.
   =============================================================== */

import * as THREE from "three";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";

const stage = document.getElementById("stage");
const canvas = document.getElementById("webgl");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (stage && canvas) {
  try {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 6);

    // Reflections without loading external HDR images.
    const room = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();

    const group = new THREE.Group();
    scene.add(group);

    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.0, 0.33, 160, 24, 2, 3),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 1,
        roughness: 0.09,
        envMapIntensity: 1.5,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
      })
    );
    group.add(knot);

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.42, 1),
      new THREE.MeshStandardMaterial({
        color: 0xff9c2b,
        metalness: 0.6,
        roughness: 0.3,
        emissive: 0xff6a00,
        emissiveIntensity: 0.45,
      })
    );
    group.add(core);

    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(1.78, 0.008, 6, 180),
      new THREE.MeshBasicMaterial({ color: 0xff9c2b, transparent: true, opacity: 0.5 })
    );
    orbit.rotation.x = Math.PI / 2.2;
    scene.add(orbit);

    const orbitTwo = new THREE.Mesh(
      new THREE.TorusGeometry(2.05, 0.005, 6, 180),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16 })
    );
    orbitTwo.rotation.y = Math.PI / 2.6;
    scene.add(orbitTwo);

    // Floating dust
    const count = 260;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 2.4 + Math.random() * 3.6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const dust = new THREE.Points(
      dustGeometry,
      new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.022,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
      })
    );
    scene.add(dust);

    scene.add(new THREE.AmbientLight(0xffffff, 0.3));
    const amber = new THREE.PointLight(0xff9c2b, 45, 18);
    amber.position.set(3, 2, 4);
    const blue = new THREE.PointLight(0x4d7cff, 35, 18);
    blue.position.set(-4, -2, 3);
    scene.add(amber, blue);

    /* -----------------------------------------------------------
       Interaction
       ----------------------------------------------------------- */
    let targetX = 0;
    let targetY = 0;
    let velocityX = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    window.addEventListener(
      "mousemove",
      (event) => {
        targetY = (event.clientX / window.innerWidth - 0.5) * 0.5;
        targetX = (event.clientY / window.innerHeight - 0.5) * 0.35;
      },
      { passive: true }
    );

    stage.addEventListener("pointerdown", (event) => {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
    });
    window.addEventListener(
      "pointermove",
      (event) => {
        if (!dragging) return;
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        group.rotation.y += dx * 0.008;
        group.rotation.x += dy * 0.005;
        velocityX = dx * 0.0015;
        lastX = event.clientX;
        lastY = event.clientY;
      },
      { passive: true }
    );
    window.addEventListener("pointerup", () => { dragging = false; });
    window.addEventListener("pointercancel", () => { dragging = false; });

    function onScroll() {
      const p = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1);
      group.position.y = p * 0.3;
      camera.position.z = 6 + p * 1.4;
    }

    function resize() {
      const width = Math.max(stage.clientWidth, 1);
      const height = Math.max(stage.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }
    resize();
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(stage);
    else window.addEventListener("resize", resize);

    function animate() {
      if (!dragging) {
        knot.rotation.y += 0.004 + velocityX;
        knot.rotation.x += (targetX - knot.rotation.x) * 0.025;
        group.rotation.y += (targetY - group.rotation.y) * 0.02;
        velocityX *= 0.94;
      }
      knot.rotation.z += 0.0012;
      core.rotation.x += 0.01;
      core.rotation.y += 0.008;
      orbit.rotation.z += 0.002;
      orbitTwo.rotation.z -= 0.0014;
      dust.rotation.y -= 0.0006;
      renderer.render(scene, camera);
    }

    let heroVisible = true;
    const heroSection = document.getElementById("hero");
    if (heroSection && "IntersectionObserver" in window) {
      new IntersectionObserver(
        ([entry]) => { heroVisible = entry.isIntersecting; },
        { threshold: 0 }
      ).observe(heroSection);
    }

    onScroll();
    animate();
    if (!reduceMotion) {
      window.addEventListener("scroll", onScroll, { passive: true });
      function loop() {
        if (heroVisible && !document.hidden) animate();
        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);
    }

    document.body.classList.add("webgl-ready");
  } catch (error) {
    // CSS orb + carousel remain as the fallback.
    console.warn("WebGL scene unavailable:", error);
  }
}
