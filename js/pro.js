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
  const particles = [];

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
    createFloatingParticles();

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

    const pointLight1 = new THREE.PointLight(0xff6b9d, 0.5, 100);
    pointLight1.position.set(-5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xfeca57, 0.5, 100);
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

  // キラキラパーティクルの追加（プロフィールページ特有）
  function createFloatingParticles() {
    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 50;
    const positions = [];
    const colors = [];
    
    for (let i = 0; i < particleCount; i++) {
      positions.push(
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20
      );
      
      // ピンクと黄色のグラデーション
      const color = new THREE.Color(
        Math.random() > 0.5 ? 0xff6b9d : 0xfeca57
      );
      colors.push(color.r, color.g, color.b);
    }
    
    particleGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3)
    );
    particleGeometry.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(colors, 3)
    );
    
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    
    const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particleSystem);
    particles.push(particleSystem);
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

    // パーティクルのアニメーション
    particles.forEach((particleSystem) => {
      particleSystem.rotation.y += 0.002;
      particleSystem.rotation.x += 0.001;
    });

    renderer.render(scene, camera);
  }

  function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  // プロフィール画像のエラーハンドリング
  const profileImage = document.querySelector('.profile-image');
  if (profileImage) {
    profileImage.addEventListener('error', function() {
      // 画像が読み込めない場合の代替処理
      this.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="250" height="250" viewBox="0 0 250 250"%3E%3Crect width="250" height="250" fill="%23ff6b9d"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Hachi Maru Pop" font-size="30" fill="white"%3Eプロフィール%3C/text%3E%3C/svg%3E';
    });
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

  // プロフィール詳細セクションにアニメーションを適用
  const profileDetails = document.querySelectorAll('.profile-detail');
  profileDetails.forEach((detail, index) => {
    detail.style.opacity = '0';
    detail.style.transform = 'translateY(20px)';
    detail.style.transition = `opacity 0.5s ease ${index * 0.1}s, transform 0.5s ease ${index * 0.1}s`;
    observer.observe(detail);
  });
});