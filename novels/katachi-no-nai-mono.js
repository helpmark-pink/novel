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
    const shapes = [];
  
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
      createAbstractShapes();
  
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
  
      // 柔らかく静かな色調のライト
      const pointLight1 = new THREE.PointLight(0x87ceeb, 0.3, 100); // 空色
      pointLight1.position.set(-5, 5, 5);
      scene.add(pointLight1);
  
      const pointLight2 = new THREE.PointLight(0xffffff, 0.3, 100); // 白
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
  
    // 抽象的な形状（しかく、さんかく、まる）
    function createAbstractShapes() {
      // まる（円）
      for (let i = 0; i < 5; i++) {
        const geometry = new THREE.TorusGeometry(0.5, 0.02, 8, 50);
        const material = new THREE.MeshPhongMaterial({
          color: 0x87ceeb,
          transparent: true,
          opacity: 0.3 + Math.random() * 0.3
        });
        const circle = new THREE.Mesh(geometry, material);
        
        circle.position.set(
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10 - 5
        );
        
        circle.rotation.x = Math.random() * Math.PI * 2;
        circle.rotation.y = Math.random() * Math.PI * 2;
        
        circle.userData = {
          rotateSpeed: {
            x: (Math.random() - 0.5) * 0.01,
            y: (Math.random() - 0.5) * 0.01,
            z: (Math.random() - 0.5) * 0.01
          },
          fadeSpeed: Math.random() * 0.001 + 0.0005,
          fadeOffset: Math.random() * Math.PI * 2
        };
        
        scene.add(circle);
        shapes.push(circle);
      }
      
      // しかく（正方形の枠）
      for (let i = 0; i < 5; i++) {
        const geometry = new THREE.BoxGeometry(0.8, 0.8, 0.05);
        const edges = new THREE.EdgesGeometry(geometry);
        const material = new THREE.LineBasicMaterial({
          color: 0xfeca57,
          transparent: true,
          opacity: 0.3 + Math.random() * 0.3
        });
        const square = new THREE.LineSegments(edges, material);
        
        square.position.set(
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10 - 5
        );
        
        square.rotation.x = Math.random() * Math.PI * 2;
        square.rotation.y = Math.random() * Math.PI * 2;
        
        square.userData = {
          rotateSpeed: {
            x: (Math.random() - 0.5) * 0.01,
            y: (Math.random() - 0.5) * 0.01,
            z: (Math.random() - 0.5) * 0.01
          },
          fadeSpeed: Math.random() * 0.001 + 0.0005,
          fadeOffset: Math.random() * Math.PI * 2
        };
        
        scene.add(square);
        shapes.push(square);
      }
      
      // さんかく（三角形の枠）
      for (let i = 0; i < 5; i++) {
        const geometry = new THREE.ConeGeometry(0.5, 0.8, 3);
        const edges = new THREE.EdgesGeometry(geometry);
        const material = new THREE.LineBasicMaterial({
          color: 0xff6b9d,
          transparent: true,
          opacity: 0.3 + Math.random() * 0.3
        });
        const triangle = new THREE.LineSegments(edges, material);
        
        triangle.position.set(
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10 - 5
        );
        
        triangle.rotation.x = Math.random() * Math.PI * 2;
        triangle.rotation.y = Math.random() * Math.PI * 2;
        
        triangle.userData = {
          rotateSpeed: {
            x: (Math.random() - 0.5) * 0.01,
            y: (Math.random() - 0.5) * 0.01,
            z: (Math.random() - 0.5) * 0.01
          },
          fadeSpeed: Math.random() * 0.001 + 0.0005,
          fadeOffset: Math.random() * Math.PI * 2
        };
        
        scene.add(triangle);
        shapes.push(triangle);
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
  
      // 形状のアニメーション
      const time = Date.now() * 0.001;
      shapes.forEach((shape) => {
        // ゆっくりと回転
        shape.rotation.x += shape.userData.rotateSpeed.x;
        shape.rotation.y += shape.userData.rotateSpeed.y;
        shape.rotation.z += shape.userData.rotateSpeed.z;
        
        // フェードイン・アウト効果
        if (shape.material.opacity !== undefined) {
          const opacity = 0.3 + Math.sin(time * shape.userData.fadeSpeed + shape.userData.fadeOffset) * 0.2;
          shape.material.opacity = Math.max(0.1, Math.min(0.6, opacity));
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
    const novelBody = document.querySelector('.novel-body');
    
    // ページを離れる時にスクロール位置を保存
    window.addEventListener('beforeunload', () => {
      if (novelBody) {
        localStorage.setItem('katachi-scroll', novelBody.scrollTop);
      }
    });
    
    // ページ読み込み時にスクロール位置を復元
    if (novelBody) {
      const savedScroll = localStorage.getItem('katachi-scroll');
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
      progressBar.style.background = 'linear-gradient(90deg, #87ceeb, #ffffff)';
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