import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const config = {
  site: { width: 44, depth: 50, floorHeight: 4, wallThickness: 0.2, gap: 10 },
  floors: [
    {
      name: 'First Floor',
      rooms: [
        { name: 'Room 1', x: 0, z: 0, width: 20, depth: 20, color: 0x8ecae6 },
        { name: 'Room 2', x: 20, z: 0, width: 14, depth: 20, color: 0xffb703 },
        { name: 'Washroom 1', x: 34, z: 0, width: 10, depth: 10, color: 0x219ebc },
        { name: 'Living Area', x: 0, z: 20, width: 44, depth: 30, color: 0xbde0fe }
      ]
    },
    {
      name: 'Second Floor',
      rooms: [
        { name: 'Room 3', x: 0, z: 0, width: 34, depth: 25, color: 0x90be6d },
        { name: 'Washroom 2', x: 34, z: 0, width: 10, depth: 10, color: 0x577590 },
        { name: 'Open Space', x: 0, z: 25, width: 44, depth: 25, color: 0xffddd2 }
      ]
    }
  ]
};

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('floorplan'), antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight * 0.8);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffffff);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / (window.innerHeight * 0.8), 0.1, 1000);
const totalWidth = (config.floors.length - 1) * (config.site.width + config.site.gap);
camera.position.set(totalWidth / 2 + 60, 60, 60);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(totalWidth / 2, 0, 0);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
dirLight.position.set(50, 50, 50);
scene.add(dirLight);

function createRoom(room) {
  const group = new THREE.Group();
  const { floorHeight, wallThickness } = config.site;

  const floorGeom = new THREE.PlaneGeometry(room.width, room.depth);
  const floorMat = new THREE.MeshLambertMaterial({ color: room.color });
  const floor = new THREE.Mesh(floorGeom, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.01;
  group.add(floor);

  const wallMat = new THREE.MeshLambertMaterial({ color: 0xcccccc });
  const halfW = room.width / 2;
  const halfD = room.depth / 2;
  const h = floorHeight;

  const wallLongGeom = new THREE.BoxGeometry(room.width, h, wallThickness);
  const northWall = new THREE.Mesh(wallLongGeom, wallMat);
  northWall.position.set(0, h / 2, halfD);
  const southWall = northWall.clone();
  southWall.position.set(0, h / 2, -halfD);

  const wallShortGeom = new THREE.BoxGeometry(wallThickness, h, room.depth);
  const eastWall = new THREE.Mesh(wallShortGeom, wallMat);
  eastWall.position.set(halfW, h / 2, 0);
  const westWall = eastWall.clone();
  westWall.position.set(-halfW, h / 2, 0);

  group.add(northWall, southWall, eastWall, westWall);

  group.position.set(
    room.x + halfW - config.site.width / 2,
    0,
    room.z + halfD - config.site.depth / 2
  );
  return group;
}

function buildFloor(floor, index) {
  const group = new THREE.Group();
  const baseGeometry = new THREE.PlaneGeometry(config.site.width, config.site.depth);
  const baseMaterial = new THREE.MeshLambertMaterial({ color: 0xf0f0f0, side: THREE.DoubleSide });
  const base = new THREE.Mesh(baseGeometry, baseMaterial);
  base.rotation.x = -Math.PI / 2;
  group.add(base);

  floor.rooms.forEach(room => group.add(createRoom(room)));
  group.position.x = index * (config.site.width + config.site.gap);
  return group;
}

config.floors.forEach((floor, idx) => scene.add(buildFloor(floor, idx)));

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  const width = window.innerWidth;
  const height = window.innerHeight * 0.8;
  renderer.setSize(width, height);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
});
