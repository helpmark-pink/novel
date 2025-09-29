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
    const magicalParticles = [];
    const flowers = [];
  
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
      createMagicalParticles();
      createFloatingFlowers();
      createShoeSymbol();
  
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
  
      // 魔法的な雰囲気のライト（翠玉色と金色）
      const pointLight1 = new THREE.PointLight(0x2e8b57, 0.4, 100); // 翠玉色
      pointLight1.position.set(-5, 5, 5);
      scene.add(pointLight1);
  
      const pointLight2 = new THREE.PointLight(0xffd700, 0.4, 100); // 金色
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
  
    // 魔法的なパーティクル
    function createMagicalParticles() {
      const geometry = new THREE.BufferGeometry();
      const particleCount = 150;
      const positions = [];
      const colors = [];
      const sizes = [];
  
      for (let i = 0; i < particleCount; i++) {
        positions.push(
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 20
        );
  
        // 翠玉色、金色、瑠璃色のパーティクル
        const colorChoice = Math.random();
        let color;
        if (colorChoice < 0.33) {
          color = new THREE.Color(0x2e8b57); // 翠玉色
        } else if (colorChoice < 0.66) {
          color = new THREE.Color(0xffd700); // 金色
        } else {
          color = new THREE.Color(0x4169e1); // 瑠璃色
        }
        colors.push(color.r, color.g, color.b);
        sizes.push(Math.random() * 0.3 + 0.1);
      }
  
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geometry.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1));
  
      const material = new THREE.PointsMaterial({
        size: 0.3,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
      });
  
      const particleSystem = new THREE.Points(geometry, material);
      scene.add(particleSystem);
      magicalParticles.push(particleSystem);
    }
  
    // 浮遊する花
    function createFloatingFlowers() {
      for (let i = 0; i < 8; i++) {
        const flowerGroup = new THREE.Group();
        
        // 花びらの作成
        const petalGeometry = new THREE.CircleGeometry(0.2, 6);
        const colors = [0xff69b4, 0xffd700, 0xff6347, 0xda70d6, 0xffa500];
        const petalMaterial = new THREE.MeshPhongMaterial({
          color: colors[i % colors.length],
          transparent: true,
          opacity: 0.7,
          side: THREE.DoubleSide
        });
        
        // 花の中心から放射状に花びらを配置
        for (let j = 0; j < 5; j++) {
          const petal = new THREE.Mesh(petalGeometry, petalMaterial);
          const angle = (j / 5) * Math.PI * 2;
          petal.position.x = Math.cos(angle) * 0.15;
          petal.position.z = Math.sin(angle) * 0.15;
          petal.rotation.z = angle;
          flowerGroup.add(petal);
        }
        
        // 花の中心
        const centerGeometry = new THREE.SphereGeometry(0.08, 16, 16);
        const centerMaterial = new THREE.MeshPhongMaterial({
          color: 0xffff00,
          emissive: 0xffff00,
          emissiveIntensity: 0.3
        });
        const center = new THREE.Mesh(centerGeometry, centerMaterial);
        flowerGroup.add(center);
        
        // ランダムな位置に配置
        flowerGroup.position.set(
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10 - 5
        );
        
        // アニメーション用のプロパティ
        flowerGroup.userData = {
          floatSpeed: Math.random() * 0.002 + 0.001,
          rotateSpeed: Math.random() * 0.01 + 0.005,
          floatOffset: Math.random() * Math.PI * 2
        };
        
        scene.add(flowerGroup);
        flowers.push(flowerGroup);
      }
    }
  
    // 靴のシンボル
    function createShoeSymbol() {
      const shoeGroup = new THREE.Group();
      
      // 靴の形を簡略化した形状
      const shoeGeometry = new THREE.BoxGeometry(0.8, 0.3, 0.4);
      const shoeMaterial = new THREE.MeshPhongMaterial({
        color: 0x8b4513,
        transparent: true,
        opacity: 0.6,
        emissive: 0x8b4513,
        emissiveIntensity: 0.1
      });
      const shoe = new THREE.Mesh(shoeGeometry, shoeMaterial);
      shoe.position.y = -0.1;
      shoeGroup.add(shoe);
      
      // 魔法の輝き
      const glowGeometry = new THREE.SphereGeometry(1, 32, 32);
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0xffd700,
        transparent: true,
        opacity: 0.2
      });
      const glow = new THREE.Mesh(glowGeometry, glowMaterial);
      shoeGroup.add(glow);
      
      shoeGroup.position.set(0, -2, -8);
      scene.add(shoeGroup);
      
      window.shoeSymbol = shoeGroup;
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
  
      // 魔法パーティクルのアニメーション
      const time = Date.now() * 0.001;
      magicalParticles.forEach((particleSystem) => {
        particleSystem.rotation.y += 0.001;
        const positions = particleSystem.geometry.attributes.position.array;
        for (let i = 0; i < positions.length; i += 3) {
          positions[i + 1] += Math.sin(time + i) * 0.01;
        }
        particleSystem.geometry.attributes.position.needsUpdate = true;
      });
  
      // 花のアニメーション
      flowers.forEach((flower) => {
        flower.rotation.y += flower.userData.rotateSpeed;
        const floatY = Math.sin(time * flower.userData.floatSpeed + flower.userData.floatOffset) * 0.5;
        flower.position.y += floatY * 0.01;
      });
  
      // 靴のシンボルのアニメーション
      if (window.shoeSymbol) {
        window.shoeSymbol.rotation.y += 0.005;
        window.shoeSymbol.position.y = -2 + Math.sin(time) * 0.2;
        const glow = window.shoeSymbol.children[1];
        if (glow) {
          glow.material.opacity = 0.2 + Math.sin(time * 2) * 0.1;
        }
      }
  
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
        localStorage.setItem('kutsuya-scroll', novelBody.scrollTop);
      }
    });
    
    // ページ読み込み時にスクロール位置を復元
    if (novelBody) {
      const savedScroll = localStorage.getItem('kutsuya-scroll');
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
      progressBar.style.background = 'linear-gradient(90deg, #2e8b57, #ffd700)';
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
    const paragraphs = document.querySelectorAll('.novel-body p, .memory');
    paragraphs.forEach((p, index) => {
      p.style.opacity = '0';
      p.style.transform = 'translateY(20px)';
      p.style.transition = `opacity 0.5s ease ${index * 0.03}s, transform 0.5s ease ${index * 0.03}s`;
      observer.observe(p);
    });
  });