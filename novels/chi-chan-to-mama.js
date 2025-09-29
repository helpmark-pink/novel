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
    const hearts = [];
  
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
      createFloatingHearts();
  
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
  
      // 柔らかい色調のライト（親子の温かさを表現）
      const pointLight1 = new THREE.PointLight(0xff6b9d, 0.4, 100);
      pointLight1.position.set(-5, 5, 5);
      scene.add(pointLight1);
  
      const pointLight2 = new THREE.PointLight(0xfeca57, 0.4, 100);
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
  
    // 浮遊するハート（親子の愛情を表現）
    function createFloatingHearts() {
      for (let i = 0; i < 20; i++) {
        const heartGroup = new THREE.Group();
        
        // ハートの形状を作成
        const heartShape = new THREE.Shape();
        const x = 0, y = 0;
        
        heartShape.moveTo(x + 0.25, y + 0.25);
        heartShape.bezierCurveTo(x + 0.25, y + 0.25, x + 0.20, y, x, y);
        heartShape.bezierCurveTo(x - 0.30, y, x - 0.30, y + 0.35, x - 0.30, y + 0.35);
        heartShape.bezierCurveTo(x - 0.30, y + 0.55, x - 0.10, y + 0.77, x + 0.25, y + 1.0);
        heartShape.bezierCurveTo(x + 0.60, y + 0.77, x + 0.80, y + 0.55, x + 0.80, y + 0.35);
        heartShape.bezierCurveTo(x + 0.80, y + 0.35, x + 0.80, y, x + 0.50, y);
        heartShape.bezierCurveTo(x + 0.35, y, x + 0.25, y + 0.25, x + 0.25, y + 0.25);
        
        const heartGeometry = new THREE.ShapeGeometry(heartShape);
        const colors = [0xff6b9d, 0xfeca57, 0xffb3d9, 0xffd700];
        const heartMaterial = new THREE.MeshPhongMaterial({
          color: colors[i % colors.length],
          transparent: true,
          opacity: 0.6,
          side: THREE.DoubleSide
        });
        
        const heart = new THREE.Mesh(heartGeometry, heartMaterial);
        heart.scale.set(0.3, 0.3, 0.3);
        heartGroup.add(heart);
        
        // ランダムな位置に配置
        heartGroup.position.set(
          (Math.random() - 0.5) * 25,
          (Math.random() - 0.5) * 15,
          (Math.random() - 0.5) * 10 - 5
        );
        
        // ランダムな初期回転
        heartGroup.rotation.x = Math.random() * Math.PI * 2;
        heartGroup.rotation.y = Math.random() * Math.PI * 2;
        heartGroup.rotation.z = Math.random() * Math.PI * 2;
        
        // アニメーション用のプロパティ
        heartGroup.floatSpeed = Math.random() * 0.003 + 0.001;
        heartGroup.rotateSpeed = {
          x: (Math.random() - 0.5) * 0.01,
          y: (Math.random() - 0.5) * 0.02,
          z: (Math.random() - 0.5) * 0.01
        };
        heartGroup.floatOffset = Math.random() * Math.PI * 2;
        heartGroup.floatRange = Math.random() * 2 + 1;
        
        scene.add(heartGroup);
        hearts.push(heartGroup);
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
  
      // ハートのアニメーション
      const time = Date.now() * 0.001;
      hearts.forEach((heart, index) => {
        // ゆっくりと回転
        heart.rotation.x += heart.rotateSpeed.x;
        heart.rotation.y += heart.rotateSpeed.y;
        heart.rotation.z += heart.rotateSpeed.z;
        
        // 上下にふわふわと浮遊
        const floatY = Math.sin(time * heart.floatSpeed + heart.floatOffset) * heart.floatRange;
        heart.position.y += floatY * 0.01;
        
        // サイズをパルス
        const scale = 0.3 + Math.sin(time * 2 + index) * 0.05;
        heart.scale.set(scale, scale, scale);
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
        localStorage.setItem('chi-chan-scroll', novelBody.scrollTop);
      }
    });
    
    // ページ読み込み時にスクロール位置を復元
    if (novelBody) {
      const savedScroll = localStorage.getItem('chi-chan-scroll');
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
      
      const updateProgress = () => {
        const scrolled = window.pageYOffset || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const progress = (scrolled / height) * 100;
        progressBar.style.width = progress + '%';
      };
      
      window.addEventListener('scroll', updateProgress);
      updateProgress();
    }
  
    // 対話のアニメーション効果
    const dialogues = document.querySelectorAll('.dialogue');
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };
  
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateX(0)';
        }
      });
    }, observerOptions);
  
    dialogues.forEach((dialogue, index) => {
      dialogue.style.opacity = '0';
      if (dialogue.classList.contains('chi')) {
        dialogue.style.transform = 'translateX(-20px)';
      } else if (dialogue.classList.contains('mama')) {
        dialogue.style.transform = 'translateX(20px)';
      }
      dialogue.style.transition = `opacity 0.5s ease ${index * 0.1}s, transform 0.5s ease ${index * 0.1}s`;
      observer.observe(dialogue);
    });
  });