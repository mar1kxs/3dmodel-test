import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// BUTTONS

const mainOrangeBtn = document.getElementById("main-orange");
const mainCyanBtn = document.getElementById("main-cyan");
const mainWhiteBtn = document.getElementById("main-white");

const accentOrangeBtn = document.getElementById("accent-orange");
const accentBlackBtn = document.getElementById("accent-black");
const accentWhiteBtn = document.getElementById("accent-white");

mainOrangeBtn.addEventListener("click", () => setMainColor("#ff7a00"));
mainCyanBtn.addEventListener("click", () => setMainColor("#3dadd0"));
mainWhiteBtn.addEventListener("click", () => setMainColor("#f2f2f2"));

accentOrangeBtn.addEventListener("click", () => setAccentColor("#ff7a00"));
accentBlackBtn.addEventListener("click", () => setAccentColor("#111111"));
accentWhiteBtn.addEventListener("click", () => setAccentColor("#f2f2f2"));

document.body.style.margin = "0";
document.body.style.overflow = "hidden";

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  200,
);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1.2));
const dir = new THREE.DirectionalLight(0xffffff, 1.2);
dir.position.set(3, 5, 2);
scene.add(dir);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

controls.enablePan = false;

controls.enableZoom = false;

controls.minPolarAngle = Math.PI / 2;
controls.maxPolarAngle = Math.PI / 2;

controls.target.set(0, 0, 0);
controls.update();

// --- load model ---
const loader = new GLTFLoader();

let matMain = null; // Material.001
let matAccent = null; // Material.002

loader.load(
  "/basket_ball.glb",
  (gltf) => {
    const model = gltf.scene;
    scene.add(model);

    const meshNames = new Set();
    const materialNames = new Set();

    model.traverse((obj) => {
      if (!obj.isMesh) return;

      meshNames.add(obj.name || "(no mesh name)");

      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        materialNames.add(m?.name || "(no material name)");

        if (m?.name === "Material.001") matMain = m;
        if (m?.name === "Material.002") matAccent = m;

        console.log(
          "Mesh:",
          obj.name,
          " | Material:",
          m?.name,
          " | type:",
          m?.type,
        );
      }
    });

    console.log("=== MESHES ===");
    console.log([...meshNames]);
    console.log("=== MATERIALS ===");
    console.log([...materialNames]);

    console.log("Selected:", {
      main: matMain?.name ?? null,
      accent: matAccent?.name ?? null,
    });

    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    model.position.sub(center);

    const maxDim = Math.max(size.x, size.y, size.z);
    camera.position.set(0, maxDim * 0.6, maxDim * 2.2);

    controls.target.set(0, 0, 0);
    controls.update();
  },
  undefined,
  (err) => console.error("GLB load error:", err),
);

function setMainColor(hex) {
  if (!matMain) return;

  matMain.color.set(hex);
  matMain.needsUpdate = true;
}

function setAccentColor(hex) {
  if (!matAccent) return;

  matAccent.color.set(hex);
  matAccent.needsUpdate = true;
}

window.addEventListener("keydown", (e) => {
  if (e.key === "1") setMainColor("#ff7a00");
  if (e.key === "2") setMainColor("#3dadd0");
  if (e.key === "3") setMainColor("#f2f2f2");

  if (e.key === "q") setAccentColor("#ff7a00");
  if (e.key === "w") setAccentColor("#111111");
  if (e.key === "e") setAccentColor("#f2f2f2");
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
