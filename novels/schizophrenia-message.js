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
    const voices = [];
    const particles = [];
    const stars = [];
  
    init();
  
    function init() {
      scene = new THREE.Scene();
      // 薄い紫がかった空の色（声の世界を表現）
      scene.background = new THREE.Color("#E6E6FA");
  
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
      createVoiceWaves();
      createFloatingParticles();
      createStars();
  
      animate();
      window.addEventListener("resize", onWindowResize);
    }
  
    function setupLights() {
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
      scene.add(ambientLight);
  
      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.3);
      directionalLight.position.set(5, 10, 5);
      directionalLight.castShadow = true;
      directionalLight.shadow.bias = -0.001;
      directionalLight.shadow.normalBias = 0.02;
      scene.add(directionalLight);
  
      // 声を表現する紫とピンクの光
      const pointLight1 = new THREE.PointLight(0x9370db, 0.3, 100);
      pointLight1.position.set(-5, 5, 5);
      scene.add(pointLight1);
  
      const pointLight2 = new THREE.PointLight(0xffc0cb, 0.3, 100);
      pointLight2.position.set(5, 5, 5);
      scene.add(pointLight2);
    }
  
    function createClouds() {
      for (let i = 0; i < 8; i++) {
        const cloudGroup = new THREE.Group();
  
        const createCloudPart = (x, y, z, scale) => {
          const geometry = new THREE.SphereGeometry(1, 32, 32);
          const material = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.9,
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
  
    // 声を表現する波形
    function createVoiceWaves() {
      for (let i = 0; i < 15; i++) {
        const waveGroup = new THREE.Group();
        
        // 音波のような円形
        const ringGeometry = new THREE.RingGeometry(0.2, 0.4, 32);
        const ringMaterial = new THREE.MeshBasicMaterial({
          color: new THREE.Color().setHSL(Math.random() * 0.3 + 0.7, 0.8, 0.7),
          transparent: true,
          opacity: 0.6,
          side: THREE.DoubleSide
        });
        
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        waveGroup.add(ring);
        
        // ランダムな位置に配置
        waveGroup.position.set(
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 10 - 5
        );
        
        // アニメーション用のプロパティ
        waveGroup.userData = {
          scale: 1,
          scaleSpeed: Math.random() * 0.02 + 0.01,
          fadeSpeed: Math.random() * 0.005 + 0.002,
          rotateSpeed: (Math.random() - 0.5) * 0.05,
          floatSpeed: Math.random() * 0.002 + 0.001,
          initialY: waveGroup.position.y,
          maxScale: Math.random() * 2 + 1.5
        };
        
        scene.add(waveGroup);
        voices.push(waveGroup);
      }
    }
  
    // 浮遊する光の粒子（声の断片）
    function createFloatingParticles() {
      const geometry = new THREE.BufferGeometry();
      const vertices = [];
      const colors = [];
      const sizes = [];
  
      for (let i = 0; i < 100; i++) {
        vertices.push(
          (Math.random() - 0.5) * 40,
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 20
        );
        
        // 紫からピンクのグラデーション
        const hue = Math.random() * 0.2 + 0.75; // 紫～ピンク系
        const color = new THREE.Color();
        color.setHSL(hue, 0.8, 0.7);
        colors.push(color.r, color.g, color.b);
        
        sizes.push(Math.random() * 0.5 + 0.3);
      }
  
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geometry.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1));
  
      const material = new THREE.PointsMaterial({
        size: 0.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
      });
  
      const particleSystem = new THREE.Points(geometry, material);
      particleSystem.userData = {
        originalPositions: [...vertices],
        time: 0
      };
      
      scene.add(particleSystem);
      particles.push(particleSystem);
    }
  
    // 星の作成（夜空のシーン用）
    function createStars() {
      const geometry = new THREE.BufferGeometry();
      const vertices = [];
      const colors = [];
  
      for (let i = 0; i < 300; i++) {
        vertices.push(
          (Math.random() - 0.5) * 60,
          (Math.random() - 0.5) * 60,
          (Math.random() - 0.5) * 60
        );
        
        // 白から黄色の星
        const color = new THREE.Color();
        const brightness = Math.random() * 0.3 + 0.7;
        color.setHSL(0.1, Math.random() * 0.2, brightness);
        colors.push(color.r, color.g, color.b);
      }
  
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  
      const material = new THREE.PointsMaterial({
        size: 0.2,
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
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
  
      // 声の波のアニメーション
      const time = Date.now() * 0.001;
      voices.forEach((voice) => {
        // 拡大と縮小
        voice.userData.scale += voice.userData.scaleSpeed;
        if (voice.userData.scale > voice.userData.maxScale) {
          voice.userData.scale = 0.5;
          // 位置をリセット
          voice.position.set(
            (Math.random() - 0.5) * 30,
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 10 - 5
          );
        }
        voice.scale.set(voice.userData.scale, voice.userData.scale, 1);
        
        // 透明度の変化
        const opacity = Math.max(0, 1 - (voice.userData.scale / voice.userData.maxScale));
        voice.children[0].material.opacity = opacity * 0.6;
        
        // 回転
        voice.rotation.z += voice.userData.rotateSpeed;
        
        // 浮遊
        voice.position.y = voice.userData.initialY + Math.sin(time * voice.userData.floatSpeed) * 2;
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
        particleSystem.rotation.y += 0.001;
        
        // パーティクルの点滅
        particleSystem.material.opacity = 0.6 + Math.sin(time * 3) * 0.2;
      });
  
      // 星のアニメーション
      stars.forEach((starField) => {
        starField.rotation.y += 0.0002;
        starField.rotation.x += 0.0001;
        // きらめき効果
        starField.material.opacity = 0.5 + Math.sin(time * 2) * 0.1;
      });
  
      // カメラの微妙な動き
      camera.position.x = Math.sin(time * 0.3) * 0.5;
      camera.position.y = Math.cos(time * 0.2) * 0.3;
  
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
        localStorage.setItem('schizophrenia-scroll', novelBody.scrollTop);
      }
    });
    
    // ページ読み込み時にスクロール位置を復元
    if (novelBody) {
      const savedScroll = localStorage.getItem('schizophrenia-scroll');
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
      progressBar.style.background = 'linear-gradient(90deg, #9370db, #ffc0cb)';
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
  
    // スクロール位置に応じて背景色を変化させる
    window.addEventListener('scroll', () => {
      const scrollPosition = window.pageYOffset;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercentage = scrollPosition / maxScroll;
      
      // 物語の進行に合わせて背景色を変化
      if (scrollPercentage < 0.3) {
        // 序盤：薄い紫（声の世界）
        scene.background = new THREE.Color("#E6E6FA");
      } else if (scrollPercentage < 0.6) {
        // 中盤：白い世界
        const fadeAmount = (scrollPercentage - 0.3) / 0.3;
        scene.background = new THREE.Color().lerpColors(
          new THREE.Color("#E6E6FA"),
          new THREE.Color("#F8F8FF"),
          fadeAmount
        );
      } else if (scrollPercentage < 0.8) {
        // 夜のシーン
        const fadeAmount = (scrollPercentage - 0.6) / 0.2;
        scene.background = new THREE.Color().lerpColors(
          new THREE.Color("#F8F8FF"),
          new THREE.Color("#191970"),
          fadeAmount
        );
      } else {
        // 朝焼けのシーン
        const fadeAmount = (scrollPercentage - 0.8) / 0.2;
        scene.background = new THREE.Color().lerpColors(
          new THREE.Color("#191970"),
          new THREE.Color("#FFB6C1"),
          fadeAmount
        );
      }
    });
  });