// 3D prohlížeč kola. Model = soubor model.glb v této složce.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MODEL = 'model.glb';

const box = document.getElementById('viewer');
const msg = document.getElementById('msg');

// Scéna, kamera, renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 100);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
box.appendChild(renderer.domElement);

// Světlo: studiové prostředí (lesk oceli a laku)
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

function resize() {
  const { clientWidth: w, clientHeight: h } = box;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// Načtení modelu a vycentrování kamery
new GLTFLoader().load(
  MODEL,
  (gltf) => {
    const model = gltf.scene;
    const bounds = new THREE.Box3().setFromObject(model);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3()).length();
    model.position.sub(center);
    scene.add(model);
    camera.position.set(0, size * 0.15, size * 1.1);
    camera.near = size / 100; camera.far = size * 10; camera.updateProjectionMatrix();
    controls.target.set(0, 0, 0);
    msg.remove();
  },
  undefined,
  () => { msg.textContent = 'Model zatím chybí. Nahraj soubor model.glb do složky g4-20/.'; }
);

renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });
