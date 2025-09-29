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
    const apples = [];
    const stars = [];
  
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
      createApples();
      createStars();
  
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
  
      // 天使の光（白と金色）
      const pointLight1 = new THREE.PointLight(0xffffff, 0.4, 100);
      pointLight1.position.set(-5, 5, 5);
      scene.add(pointLight1);
  
      const pointLight2 = new THREE.PointLight(0xffd700, 0.4, 100);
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
  
    // 浮遊する白い羽根（天使の羽）
    function createFloatingFeathers() {
      for (let i = 0; i < 20; i++) {
        const featherGroup = new THREE.Group();
        
        // 羽根の形状
        const featherGeometry = new THREE.PlaneGeometry(0.3, 0.6);
        const featherMaterial = new THREE.MeshPhongMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.8,
          side: THREE.DoubleSide,
          emissive: 0xffffff,
          emissiveIntensity: 0.2
        });
        
        const feather = new THREE.Mesh(featherGeometry, featherMaterial);
        feather.rotation.z = Math.random() * Math.PI;
        featherGroup.add(feather);
        
        // ランダムな位置に配置
        featherGroup.position.set(
          (Math.random() - 0.5) * 25,
          (Math.random() - 0.5) * 15,
          (Math.random() - 0.5) * 10 - 5
        );
        
        // アニメーション用のプロパティ
        featherGroup.userData = {
          floatSpeed: Math.random() * 0.002 + 0.001,
          fallSpeed: Math.random() * 0.003 + 0.001,
          rotateSpeed: {
            x: (Math.random() - 0.5) * 0.02,
            y: (Math.random() - 0.5) * 0.02,
            z: (Math.random() - 0.5) * 0.02
          },
          swayAmount: Math.random() * 0.5 + 0.5,
          initialX: featherGroup.position.x
        };
        
        scene.add(featherGroup);
        feathers.push(featherGroup);
      }
    }
  
    // りんごの作成
    function createApples() {
      for (let i = 0; i < 5; i++) {
        const appleGroup = new THREE.Group();
        
        // りんごの本体
        const appleGeometry = new THREE.SphereGeometry(0.3, 32, 32);
        const appleMaterial = new THREE.MeshPhongMaterial({
          color: 0xff4444,
          emissive: 0xff0000,
          emissiveIntensity: 0.1
        });
        const apple = new THREE.Mesh(appleGeometry, appleMaterial);
        apple.scale.y = 0.9; // 少し縦に潰す
        appleGroup.add(apple);
        
        // 葉っぱ
        const leafGeometry = new THREE.PlaneGeometry(0.1, 0.15);
        const leafMaterial = new THREE.MeshPhongMaterial({
          color: 0x228b22,
          side: THREE.DoubleSide
        });
        const leaf = new THREE.Mesh(leafGeometry, leafMaterial);
        leaf.position.set(0.05, 0.3, 0);
        leaf.rotation.z = Math.PI / 6;
        appleGroup.add(leaf);
        
        // ランダムな位置に配置
        appleGroup.position.set(
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10 - 5
        );
        
        // アニメーション用のプロパティ
        appleGroup.userData = {
          floatSpeed: Math.random() * 0.002 + 0.001,
          rotateSpeed: Math.random() * 0.01 + 0.005,
          floatOffset: Math.random() * Math.PI * 2
        };
        
        scene.add(appleGroup);
        apples.push(appleGroup);
      }
    }
  
    // 星の作成
    function createStars() {
      const geometry = new THREE.BufferGeometry();
      const vertices = [];
      const colors = [];
  
      for (let i = 0; i < 200; i++) {
        vertices.push(
          (Math.random() - 0.5) * 50,
          (Math.random() - 0.5) * 50,
          (Math.random() - 0.5) * 50
        );
        
        const color = new THREE.Color();
        // 七色の星
        color.setHSL(Math.random(), 0.8, 0.9);
        colors.push(color.r, color.g, color.b);
      }
  
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  
      const material = new THREE.PointsMaterial({
        size: 0.3,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
      });
  
      const starField = new THREE.Points(geometry, material);
      scene.add(starField);
      stars.push(starField);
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
      feathers.forEach((feather) => {
        // ゆっくりと回転
        feather.rotation.x += feather.userData.rotateSpeed.x;
        feather.rotation.y += feather.userData.rotateSpeed.y;
        feather.rotation.z += feather.userData.rotateSpeed.z;
        
        // ゆっくりと落下
        feather.position.y -= feather.userData.fallSpeed;
        
        // 左右に揺れる
        feather.position.x = feather.userData.initialX + Math.sin(time + feather.userData.floatSpeed) * feather.userData.swayAmount;
        
        // 画面下に消えたら上に戻す
        if (feather.position.y < -10) {
          feather.position.y = 10;
          feather.userData.initialX = (Math.random() - 0.5) * 25;
          feather.position.x = feather.userData.initialX;
        }
      });
  
      // りんごのアニメーション
      apples.forEach((apple) => {
        apple.rotation.y += apple.userData.rotateSpeed;
        const floatY = Math.sin(time * apple.userData.floatSpeed + apple.userData.floatOffset) * 0.5;
        apple.position.y += floatY * 0.01;
      });
  
      // 星のアニメーション
      stars.forEach((starField) => {
        starField.rotation.y += 0.0003;
        // きらめき効果
        starField.material.opacity = 0.6 + Math.sin(time * 2) * 0.2;
      });
  
      renderer.render(scene, camera);
    }
  
    function onWindowResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }
  
    // スクロール位置の保存と復元
    const novelBody = document.querySelector('.novel-body');
    
    // ページを離れる時にスクロール位置を保存
    window.addEventListener('beforeunload', () => {
      if (novelBody) {
        localStorage.setItem('ringo-scroll', novelBody.scrollTop);
      }
    });
    
    // ページ読み込み時にスクロール位置を復元
    if (novelBody) {
      const savedScroll = localStorage.getItem('ringo-scroll');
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
      progressBar.style.background = 'linear-gradient(90deg, #ff4444, #ffd700)';
      progressBar.style.width = '0%';
      progressBar.style.zIndex = '1002';
      progressBar.style.transition = 'width 0.3s ease';
      document.body.appendChild(progressBar);
      
      const updateProgress = () => {
        const scrolled = window.pageYOffset || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const progress = (scrolled / height) * 100;
        progressBar.style.width = progress + '%';
      };
      
      window.addEventListener('scroll', updateProgress);
      updateProgress();
    }
  
    // スクロールに応じたアニメーション
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };
  
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, observerOptions);
  
    // 段落要素の監視
    const paragraphs = document.querySelectorAll('.novel-body p');
    paragraphs.forEach((p, index) => {
      p.style.opacity = '0';
      p.style.transform = 'translateY(20px)';
      p.style.transition = `opacity 0.5s ease ${index * 0.05}s, transform 0.5s ease ${index * 0.05}s`;
      observer.observe(p);
    });
  });