import * as THREE from 'three';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';


const scene = new THREE.Scene();
const loader = new THREE.TextureLoader();

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);


const ambient = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambient);

const spot = new THREE.SpotLight(0xffffff, 1);
spot.position.set(0, 5, 0);
scene.add(spot);


const roomGeometry = new THREE.BoxGeometry(20, 10, 20);
const roomMaterials = [
  new THREE.MeshBasicMaterial({ map: loader.load('images/mur-2.jpg'), side: THREE.BackSide }),
  new THREE.MeshBasicMaterial({ map: loader.load('images/mur-2.jpg'), side: THREE.BackSide }),
  new THREE.MeshBasicMaterial({ map: loader.load('images/mur-2.jpg'), side: THREE.BackSide }),
  new THREE.MeshBasicMaterial({ map: loader.load('images/sol-1.jpg'), side: THREE.BackSide }),
  new THREE.MeshBasicMaterial({ map: loader.load('images/mur-2.jpg'), side: THREE.BackSide }),
  new THREE.MeshBasicMaterial({ map: loader.load('images/mur-2.jpg'), side: THREE.BackSide })
];
const room = new THREE.Mesh(roomGeometry, roomMaterials);
scene.add(room);

const albumData = [
  {
    titre: "KOLAF",
    artiste: "La fève",
    audio: "audio/lafeve.mp3",
    image: "images/cover-1.jpeg",
    position: { x: 0, y: 2, z: -9.8 }, 
    rotationY: Math.PI,
    anecdote: "Parce que c'est le projet qui m'a permis d'ouvrir un peu mon esprit sur la musique."
  },
  {
    titre: "L'école du Micro d'Argent",
    artiste: "IAM",
    audio: "audio/IAM.mp3",
    image: "images/cover-2.jpg",
    position: { x: -9.8, y: 2, z: 0 },
    rotationY: Math.PI / 2,
    anecdote: "Pionner de ma culture musicale, il aura toujours une place spéciale dans mon coeur. Un des premiers albums que j'ai partagé avec mon père."
  },
  {
    titre: "Faded Flower Story",
    artiste: "Baby Haybusa",
    audio: "audio/babyhaybusa.mp3",
    image: "images/cover-4.jpg",
    position: { x: 9.8, y: 2, z: 0 }, 
    rotationY: -Math.PI / 2,
    anecdote: "Sûrement mon projet préféré du moment."
  },
  {
    titre: "Les Malheures de Jäde",
    artiste: "Jäde",
    audio: "audio/jade.mp3",
    image: "images/cover-3.jpg",
    position: { x: 0, y: 2, z: 9.8 }, 
    rotationY: 0,
    anecdote: "Pas du rap à proprement parler mais il est aussi important de mettre des femmes en avant dans ce milieu trop masculin, Jäde est mon artiste préféré all-time."
  }
];

const interactiveObjects = [];
const audioListener = new THREE.AudioListener();
camera.add(audioListener);
const audioLoader = new THREE.AudioLoader();

albumData.forEach(data => {
  const texture = loader.load(data.image);
  const poster = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2), 
    new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide })
  );
  poster.position.set(data.position.x, data.position.y, data.position.z);
  poster.rotation.y = data.rotationY || 0;
  poster.userData = { ...data };
  scene.add(poster);
  interactiveObjects.push(poster);
});


const sound = new THREE.Audio(audioListener);


const infoBox = document.getElementById('infoBox');


const controls = new PointerLockControls(camera, renderer.domElement);
document.body.addEventListener('click', () => controls.lock());


controls.object.position.set(0, 2, 0);
camera.lookAt(0, 2, 0);
scene.add(controls.object);


const raycaster = new THREE.Raycaster();


window.addEventListener('mousedown', (event) => {
  if (event.button === 0) { 
    raycaster.setFromCamera({ x: 0, y: 0 }, camera);
    const intersects = raycaster.intersectObjects(interactiveObjects);
    if (intersects.length > 0) {
      const obj = intersects[0].object;

      
      if (sound.isPlaying) {
        sound.stop();
      }
      
      audioLoader.load(obj.userData.audio, function (buffer) {
        sound.setBuffer(buffer);
        sound.setLoop(false);
        sound.setVolume(0.5);
        sound.play();
      });


      infoBox.innerHTML = `
  <strong>${obj.userData.titre}</strong>
  <em>${obj.userData.artiste}</em>
  <span>${obj.userData.anecdote}</span>
`;
infoBox.style.display = 'block';

      setTimeout(() => (infoBox.style.display = 'none'), 5000);
    }
  }
  if (event.button === 2) { 
  }
});


document.addEventListener('contextmenu', (e) => e.preventDefault());


const keys = { ArrowUp:false, ArrowDown:false, ArrowLeft:false, ArrowRight:false, KeyW:false, KeyA:false, KeyS:false, KeyD:false };
document.addEventListener('keydown', (e) => { if(keys.hasOwnProperty(e.code)) keys[e.code] = true; });
document.addEventListener('keyup', (e) => { if(keys.hasOwnProperty(e.code)) keys[e.code] = false; });

const moveSpeed = 0.1;


function animate() {
  requestAnimationFrame(animate);

  
  if (keys.ArrowUp || keys.KeyW) controls.moveForward(moveSpeed);
  if (keys.ArrowDown || keys.KeyS) controls.moveForward(-moveSpeed);
  if (keys.ArrowLeft || keys.KeyA) controls.moveRight(-moveSpeed);
  if (keys.ArrowRight || keys.KeyD) controls.moveRight(moveSpeed);

  renderer.render(scene, camera);
}
animate();


window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
