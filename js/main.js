// Three.js シーン設定
let scene, camera, renderer;
let usagiModel;
let clouds = [];

// 初期化
function init() {
  // シーン作成
  scene = new THREE.Scene();
  scene.background = new THREE.Color("#C9F1FF"); // ベビーブルー

  // カメラ設定
  camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.set(0, 0, 5);

  // レンダラー設定
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // キャンバスをコンテナに追加
  const container = document.getElementById("canvas-container");
  container.appendChild(renderer.domElement);

  // ライト設定
  setupLights();

  // 雲を作成
  createClouds();

  // うさぎモデルを読み込み
  loadUsagiModel();

  // アニメーション開始
  animate();

  // イベントリスナー
  window.addEventListener("resize", onWindowResize);
}

// ライト設定
function setupLights() {
  // 環境光
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.0);
  scene.add(ambientLight);

  // 方向光
  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.3);
  directionalLight.position.set(5, 10, 5);
  directionalLight.castShadow = true;
  directionalLight.shadow.bias = -0.001; // reduce shadow acne on the model
  directionalLight.shadow.normalBias = 0.02;
  directionalLight.shadow.camera.top = 10;
  directionalLight.shadow.camera.bottom = -10;
  directionalLight.shadow.camera.left = -10;
  directionalLight.shadow.camera.right = 10;
  scene.add(directionalLight);

  // ポイントライト（カラフル）
  const pointLight1 = new THREE.PointLight(0xff6b9d, 0.5, 100);
  pointLight1.position.set(-5, 5, 5);
  scene.add(pointLight1);

  const pointLight2 = new THREE.PointLight(0xfeca57, 0.5, 100);
  pointLight2.position.set(5, 5, 5);
  scene.add(pointLight2);
}

// 雲の作成関数
function createClouds() {
  for (let i = 0; i < 10; i++) {
    const cloudGroup = new THREE.Group();

    function createCloudPart(x, y, z, scale) {
      const geometry = new THREE.SphereGeometry(1, 32, 32);
      const material = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.95,
      });
      const part = new THREE.Mesh(geometry, material);
      part.position.set(x, y, z);
      part.scale.set(scale, scale * 0.7, scale);
      return part;
    }

    const mainCloud = createCloudPart(0, 0, 0, 1.2);
    cloudGroup.add(mainCloud);

    const numParts = Math.floor(Math.random() * 5) + 4;
    for (let j = 0; j < numParts; j++) {
      const offsetX = (Math.random() - 0.5) * 2.0;
      const offsetY = (Math.random() - 0.5) * 0.8;
      const offsetZ = (Math.random() - 0.5) * 2.0;
      const scale = Math.random() * 0.7 + 0.6;
      const part = createCloudPart(offsetX, offsetY, offsetZ, scale);
      cloudGroup.add(part);
    }

    cloudGroup.position.set(
      Math.random() * 20 - 10,
      Math.random() * 3 + 3,
      Math.random() * 10 - 15
    );

    const groupScale = Math.random() * 0.5 + 1.0;
    cloudGroup.scale.set(groupScale, groupScale * 0.8, groupScale);
    cloudGroup.speed = Math.random() * 0.01 + 0.005;

    scene.add(cloudGroup);
    clouds.push(cloudGroup);
  }
}

// うさぎモデル読み込み
function loadUsagiModel() {
  const loader = new THREE.GLTFLoader();

  // GLBファイルの読み込み
  loader.load(
    "usagi.glb",
    function (gltf) {
      usagiModel = gltf.scene;

      // モデルの位置とスケール調整
      usagiModel.position.set(0, -3.0, 0);
      usagiModel.scale.set(1.0, 1.0, 1.0);

      // 影を有効化
      usagiModel.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      scene.add(usagiModel);
    },
    function (xhr) {
      console.log((xhr.loaded / xhr.total) * 100 + "% loaded");
    },
    function (error) {
      console.log("うさぎモデルの読み込みエラー:", error);
      // エラー時は代替として簡単なうさぎ風オブジェクトを作成
      createFallbackUsagi();
    }
  );
}

// アニメーション
function animate() {
  requestAnimationFrame(animate);

  // 雲のアニメーション
  clouds.forEach((cloud) => {
    cloud.position.x += cloud.speed;
    if (cloud.position.x > 15) {
      cloud.position.x = -15;
    }
  });

  // うさぎモデルの回転
  if (usagiModel) {
    usagiModel.rotation.y += 0.005;
    // ふわふわ浮遊アニメーション
    usagiModel.position.y = -3.0 + Math.sin(Date.now() * 0.001) * 0.1;
  }

  renderer.render(scene, camera);
}

// ウィンドウリサイズ対応
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// モバイルメニューの制御
document.addEventListener("DOMContentLoaded", function () {
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileMenu = document.getElementById("mobileMenu");

  mobileMenuBtn.addEventListener("click", function () {
    mobileMenuBtn.classList.toggle("active");
    mobileMenu.classList.toggle("active");
  });

  // メニューアイテムクリックでメニューを閉じる
  const mobileMenuItems = document.querySelectorAll(".mobile-menu-item a");
  mobileMenuItems.forEach((item) => {
    item.addEventListener("click", function () {
      mobileMenuBtn.classList.remove("active");
      mobileMenu.classList.remove("active");
    });
  });

  // Three.js初期化
  init();
});
