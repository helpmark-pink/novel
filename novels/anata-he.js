// モバイルメニューの制御
document.addEventListener("DOMContentLoaded", () => {
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const mobileMenu = document.getElementById("mobileMenu");
  
    if (mobileMenuBtn && mobileMenu) {
      mobileMenuBtn.addEventListener("click", () => {
        mobileMenuBtn.classList.toggle("active");
        mobileMenu.classList.toggle("active");
      });
  
      const mobileMenuItems = document.querySelectorAll(".mobile-menu-item a");
      mobileMenuItems.forEach((item) => {
        item.addEventListener("click", () => {
          mobileMenuBtn.classList.remove("active");
          mobileMenu.classList.remove("active");
        });
      });
    }
  
    // Three.js チェック
    if (!window.THREE) {
      console.error("Three.js が読み込まれていません。");
      return;
    }
  
    let scene;
    let camera;
    let renderer;
    const clouds = [];
    const feathers = [];
  
    init();
  
    function init() {
      scene = new THREE.Scene();
      scene.background = new THREE.Color("#C9F1FF");
  
      camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
      );
      camera.position.set(0, 0, 5);
  
      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  
      const container = document.getElementById("canvas-container");
      if (container && !container.contains(renderer.domElement)) {
        container.appendChild(renderer.domElement);
      }
  
      setupLights();
      createClouds();
      createFloatingFeathers();
  
      animate();
      window.addEventListener("resize", onWindowResize);
    }
  
    function setupLights() {
      const ambientLight = new THREE.AmbientLight(0xffffff, 1.0);
      scene.add(ambientLight);
  
      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.3);
      directionalLight.position.set(5, 10, 5);
      directionalLight.castShadow = true;
      directionalLight.shadow.bias = -0.001;
      directionalLight.shadow.normalBias = 0.02;
      directionalLight.shadow.camera.top = 10;
      directionalLight.shadow.camera.bottom = -10;
      directionalLight.shadow.camera.left = -10;
      directionalLight.shadow.camera.right = 10;
      scene.add(directionalLight);
  
      // 柔らかい色調のライト
      const pointLight1 = new THREE.PointLight(0xff6b9d, 0.3, 100);
      pointLight1.position.set(-5, 5, 5);
      scene.add(pointLight1);
  
      const pointLight2 = new THREE.PointLight(0xfeca57, 0.3, 100);
      pointLight2.position.set(5, 5, 5);
      scene.add(pointLight2);
    }
  
    function createClouds() {
      for (let i = 0; i < 10; i++) {
        const cloudGroup = new THREE.Group();
  
        const createCloudPart = (x, y, z, scale) => {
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
        };
  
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
  
    // 浮遊する羽根（手紙のような軽やかさを表現）
    function createFloatingFeathers() {
      for (let i = 0; i < 15; i++) {
        const featherGroup = new THREE.Group();
        
        // 羽根の形状を作成
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(0, -0.3, 0),
          new THREE.Vector3(0.1, 0, 0),
          new THREE.Vector3(0, 0.3, 0)
        );
        
        const points = curve.getPoints(10);
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        
        // 羽根のメイン部分
        const featherGeometry = new THREE.PlaneGeometry(0.2, 0.5);
        const featherMaterial = new THREE.MeshPhongMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.7,
          side: THREE.DoubleSide
        });
        
        const feather = new THREE.Mesh(featherGeometry, featherMaterial);
        featherGroup.add(feather);
        
        // ランダムな位置に配置
        featherGroup.position.set(
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10 - 5
        );
        
        // ランダムな初期回転
        featherGroup.rotation.x = Math.random() * Math.PI * 2;
        featherGroup.rotation.y = Math.random() * Math.PI * 2;
        featherGroup.rotation.z = Math.random() * Math.PI * 2;
        
        // アニメーション用のプロパティ
        featherGroup.floatSpeed = Math.random() * 0.002 + 0.001;
        featherGroup.fallSpeed = Math.random() * 0.005 + 0.002;
        featherGroup.rotateSpeed = {
          x: (Math.random() - 0.5) * 0.02,
          y: (Math.random() - 0.5) * 0.02,
          z: (Math.random() - 0.5) * 0.02
        };
        featherGroup.swayAmount = Math.random() * 0.5 + 0.5;
        featherGroup.initialX = featherGroup.position.x;
        
        scene.add(featherGroup);
        feathers.push(featherGroup);
      }
    }
  
    function animate() {
      requestAnimationFrame(animate);
  
      // 雲のアニメーション
      clouds.forEach((cloud) => {
        cloud.position.x += cloud.speed;
        if (cloud.position.x > 15) {
          cloud.position.x = -15;
        }
      });
  
      // 羽根のアニメーション
      const time = Date.now() * 0.001;
      feathers.forEach((feather, index) => {
        // ゆっくりと回転
        feather.rotation.x += feather.rotateSpeed.x;
        feather.rotation.y += feather.rotateSpeed.y;
        feather.rotation.z += feather.rotateSpeed.z;
        
        // ゆっくりと落下
        feather.position.y -= feather.fallSpeed;
        
        // 左右に揺れる
        feather.position.x = feather.initialX + Math.sin(time + index) * feather.swayAmount;
        
        // 画面下に消えたら上に戻す
        if (feather.position.y < -10) {
          feather.position.y = 10;
          feather.initialX = (Math.random() - 0.5) * 20;
          feather.position.x = feather.initialX;
        }
      });
  
      renderer.render(scene, camera);
    }
  
    function onWindowResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }
  
    // スクロール位置の保存と復元
    let scrollPosition = 0;
    const novelBody = document.querySelector('.novel-body');
    
    // ページを離れる時にスクロール位置を保存
    window.addEventListener('beforeunload', () => {
      if (novelBody) {
        localStorage.setItem('anata-he-scroll', novelBody.scrollTop);
      }
    });
    
    // ページ読み込み時にスクロール位置を復元
    if (novelBody) {
      const savedScroll = localStorage.getItem('anata-he-scroll');
      if (savedScroll) {
        novelBody.scrollTop = parseInt(savedScroll);
      }
    }
  
    // 読了率の表示
    if (novelBody) {
      const progressBar = document.createElement('div');
      progressBar.style.position = 'fixed';
      progressBar.style.top = '0';
      progressBar.style.left = '0';
      progressBar.style.height = '3px';
      progressBar.style.background = 'linear-gradient(90deg, #ff6b9d, #feca57)';
      progressBar.style.width = '0%';
      progressBar.style.zIndex = '1002';
      progressBar.style.transition = 'width 0.3s ease';
      document.body.appendChild(progressBar);
      
      novelBody.addEventListener('scroll', () => {
        const scrolled = novelBody.scrollTop;
        const height = novelBody.scrollHeight - novelBody.clientHeight;
        const progress = (scrolled / height) * 100;
        progressBar.style.width = progress + '%';
      });
    }
  });