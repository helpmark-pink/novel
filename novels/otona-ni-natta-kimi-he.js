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
    const lights = [];
  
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
      createSoftLights();
  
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
  
      // 穏やかな色調のライト（紫とピンク）
      const pointLight1 = new THREE.PointLight(0x9370db, 0.3, 100); // 紫
      pointLight1.position.set(-5, 5, 5);
      scene.add(pointLight1);
  
      const pointLight2 = new THREE.PointLight(0xff6b9d, 0.3, 100); // ピンク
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
  
    // 柔らかい光の粒子
    function createSoftLights() {
      const geometry = new THREE.BufferGeometry();
      const particleCount = 50;
      const positions = [];
      const colors = [];
      const sizes = [];
  
      for (let i = 0; i < particleCount; i++) {
        positions.push(
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 20
        );
  
        // 紫、ピンク、白の光
        const colorChoice = Math.random();
        let color;
        if (colorChoice < 0.33) {
          color = new THREE.Color(0x9370db); // 紫
        } else if (colorChoice < 0.66) {
          color = new THREE.Color(0xff6b9d); // ピンク
        } else {
          color = new THREE.Color(0xffffff); // 白
        }
        colors.push(color.r, color.g, color.b);
        sizes.push(Math.random() * 0.5 + 0.2);
      }
  
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geometry.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1));
  
      const material = new THREE.PointsMaterial({
        size: 0.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
      });
  
      const lightParticles = new THREE.Points(geometry, material);
      scene.add(lightParticles);
      lights.push(lightParticles);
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
  
      // 光の粒子のアニメーション
      const time = Date.now() * 0.001;
      lights.forEach((lightSystem) => {
        lightSystem.rotation.y += 0.0005;
        
        // ゆっくりとした上下運動
        const positions = lightSystem.geometry.attributes.position.array;
        for (let i = 0; i < positions.length; i += 3) {
          positions[i + 1] += Math.sin(time + i * 0.1) * 0.005;
        }
        lightSystem.geometry.attributes.position.needsUpdate = true;
        
        // 透明度の変化
        lightSystem.material.opacity = 0.4 + Math.sin(time * 0.5) * 0.2;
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
        localStorage.setItem('otona-scroll', novelBody.scrollTop);
      }
    });
    
    // ページ読み込み時にスクロール位置を復元
    if (novelBody) {
      const savedScroll = localStorage.getItem('otona-scroll');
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
      progressBar.style.background = 'linear-gradient(90deg, #9370db, #ff6b9d)';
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
      p.style.transition = `opacity 0.5s ease ${index * 0.03}s, transform 0.5s ease ${index * 0.03}s`;
      observer.observe(p);
    });
  });