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
  const messageBubbles = [];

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
    createMessageBubbles();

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

  // キラキラパーティクルの追加
  function createFloatingParticles() {
    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 60;
    const positions = [];
    const colors = [];
    const sizes = [];
    
    for (let i = 0; i < particleCount; i++) {
      positions.push(
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 30
      );
      
      // ピンクと黄色とX(Twitter)の青のグラデーション
      const colorChoice = Math.random();
      let color;
      if (colorChoice < 0.33) {
        color = new THREE.Color(0xff6b9d); // ピンク
      } else if (colorChoice < 0.66) {
        color = new THREE.Color(0xfeca57); // 黄色
      } else {
        color = new THREE.Color(0x1DA1F2); // X青
      }
      colors.push(color.r, color.g, color.b);
      sizes.push(Math.random() * 0.3 + 0.2);
    }
    
    particleGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3)
    );
    particleGeometry.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(colors, 3)
    );
    particleGeometry.setAttribute(
      'size',
      new THREE.Float32BufferAttribute(sizes, 1)
    );
    
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.3,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });
    
    const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    particleSystem.userData = {
      originalPositions: [...positions],
      time: 0
    };
    
    scene.add(particleSystem);
    particles.push(particleSystem);
  }

  // メッセージバブルの作成（お問い合わせページ特有）
  function createMessageBubbles() {
    for (let i = 0; i < 8; i++) {
      const bubbleGroup = new THREE.Group();
      
      // バブルの形状
      const geometry = new THREE.SphereGeometry(0.4, 32, 32);
      const material = new THREE.MeshPhongMaterial({
        color: Math.random() > 0.5 ? 0x1DA1F2 : 0xe1306c,
        transparent: true,
        opacity: 0.7,
        emissive: Math.random() > 0.5 ? 0x1DA1F2 : 0xe1306c,
        emissiveIntensity: 0.2
      });
      
      const bubble = new THREE.Mesh(geometry, material);
      bubble.scale.y = 1.2; // 縦長のバブル
      bubbleGroup.add(bubble);
      
      // バブルの尻尾
      const tailGeometry = new THREE.ConeGeometry(0.15, 0.3, 8);
      const tailMaterial = new THREE.MeshPhongMaterial({
        color: material.color,
        transparent: true,
        opacity: 0.7,
        emissive: material.emissive,
        emissiveIntensity: 0.2
      });
      const tail = new THREE.Mesh(tailGeometry, tailMaterial);
      tail.position.set(0.2, -0.4, 0);
      tail.rotation.z = Math.PI / 4;
      bubbleGroup.add(tail);
      
      // ランダムな位置に配置
      bubbleGroup.position.set(
        (Math.random() - 0.5) * 25,
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 10 - 5
      );
      
      // アニメーション用のプロパティ
      bubbleGroup.userData = {
        floatSpeed: Math.random() * 0.002 + 0.001,
        floatOffset: Math.random() * Math.PI * 2,
        rotateSpeed: Math.random() * 0.01 + 0.005,
        initialY: bubbleGroup.position.y
      };
      
      scene.add(bubbleGroup);
      messageBubbles.push(bubbleGroup);
    }
  }

  function animate() {
    requestAnimationFrame(animate);
    const time = Date.now() * 0.001;

    // 雲のアニメーション
    clouds.forEach((cloud) => {
      cloud.position.x += cloud.speed;
      if (cloud.position.x > 15) {
        cloud.position.x = -15;
      }
    });

    // パーティクルのアニメーション
    particles.forEach((particleSystem) => {
      particleSystem.userData.time += 0.01;
      const positions = particleSystem.geometry.attributes.position.array;
      const originalPositions = particleSystem.userData.originalPositions;
      
      for (let i = 0; i < positions.length; i += 3) {
        // ゆらぎ
        positions[i] = originalPositions[i] + Math.sin(particleSystem.userData.time + i) * 0.5;
        positions[i + 1] = originalPositions[i + 1] + Math.cos(particleSystem.userData.time + i) * 0.5;
        positions[i + 2] = originalPositions[i + 2] + Math.sin(particleSystem.userData.time * 0.5 + i) * 0.3;
      }
      
      particleSystem.geometry.attributes.position.needsUpdate = true;
      particleSystem.rotation.y += 0.002;
      particleSystem.rotation.x += 0.001;
      
      // きらめき効果
      particleSystem.material.opacity = 0.6 + Math.sin(time * 3) * 0.2;
    });

    // メッセージバブルのアニメーション
    messageBubbles.forEach((bubble) => {
      // 浮遊アニメーション
      const floatY = Math.sin(time * bubble.userData.floatSpeed + bubble.userData.floatOffset) * 2;
      bubble.position.y = bubble.userData.initialY + floatY;
      
      // 回転アニメーション
      bubble.rotation.y += bubble.userData.rotateSpeed;
      bubble.rotation.z = Math.sin(time * bubble.userData.floatSpeed) * 0.1;
      
      // スケールアニメーション
      const scaleModifier = 1 + Math.sin(time * bubble.userData.floatSpeed * 2) * 0.1;
      bubble.scale.set(scaleModifier, scaleModifier * 1.2, scaleModifier);
    });

    // カメラの微妙な動き
    camera.position.x = Math.sin(time * 0.3) * 0.3;
    camera.position.y = Math.cos(time * 0.2) * 0.2;

    renderer.render(scene, camera);
  }

  function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  // スムーズスクロール
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // コンタクトボタンのホバーエフェクト強化
  const contactButtons = document.querySelectorAll('.contact-button');
  contactButtons.forEach(button => {
    button.addEventListener('mouseenter', function() {
      this.style.transform = 'translateX(5px) scale(1.02)';
    });
    
    button.addEventListener('mouseleave', function() {
      this.style.transform = 'translateX(0) scale(1)';
    });
  });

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

  // コンタクトアイテムにアニメーションを適用
  const contactItems = document.querySelectorAll('.contact-item');
  contactItems.forEach((item, index) => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(30px)';
    item.style.transition = `opacity 0.6s ease ${index * 0.2}s, transform 0.6s ease ${index * 0.2}s`;
    observer.observe(item);
  });

  // ページロード時のアニメーション
  window.addEventListener('load', () => {
    const pageTitle = document.querySelector('.page-title');
    const contactCard = document.querySelector('.contact-card');
    
    if (pageTitle) {
      pageTitle.style.animation = 'float 4s ease-in-out infinite, fadeInUp 0.8s ease';
    }
    
    if (contactCard) {
      contactCard.style.animation = 'fadeInUp 1s ease';
    }
  });
});