import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.150.1/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.150.1/examples/jsm/controls/OrbitControls.js';

const config = {
  site: { width: 44, depth: 50, floorHeight: 3 },
  floors: [
    {
      name: 'First Floor',
      elevation: 0,
      rooms: [
        { name: 'Room 1', x: 0, z: 0, width: 20, depth: 20, color: 0x8ecae6 },
        { name: 'Room 2', x: 20, z: 0, width: 14, depth: 20, color: 0xffb703 },
        { name: 'Washroom 1', x: 34, z: 0, width: 10, depth: 10, color: 0x219ebc },
        { name: 'Living Area', x: 0, z: 20, width: 44, depth: 30, color: 0xbde0fe }
      ]
    },
    {
      name: 'Second Floor',
      elevation: 3,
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
camera.position.set(60, 60, 60);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
dirLight.position.set(50, 50, 50);
scene.add(dirLight);

function createRoom(room, elevation) {
  const height = config.site.floorHeight;
  const geometry = new THREE.BoxGeometry(room.width, height, room.depth);
  const material = new THREE.MeshLambertMaterial({ color: room.color, transparent: true, opacity: 0.9 });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(
    room.x + room.width / 2 - config.site.width / 2,
    elevation + height / 2,
    room.z + room.depth / 2 - config.site.depth / 2
  );
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geometry),
    new THREE.LineBasicMaterial({ color: 0x000000 })
  );
  mesh.add(edges);
  return mesh;
}

function buildFloor(floor) {
  const group = new THREE.Group();
  const baseGeometry = new THREE.PlaneGeometry(config.site.width, config.site.depth);
  const baseMaterial = new THREE.MeshLambertMaterial({ color: 0xf0f0f0, side: THREE.DoubleSide });
  const base = new THREE.Mesh(baseGeometry, baseMaterial);
  base.rotation.x = -Math.PI / 2;
  base.position.y = floor.elevation;
  group.add(base);

  floor.rooms.forEach(room => group.add(createRoom(room, floor.elevation)));
  return group;
}

config.floors.forEach(floor => scene.add(buildFloor(floor)));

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
