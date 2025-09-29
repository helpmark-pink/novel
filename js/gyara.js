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
  const books = [];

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
    createFloatingBooks();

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

  // 浮遊する本のオブジェクト（ギャラリーページ特有）
  function createFloatingBooks() {
    const colors = [0xff6b9d, 0xfeca57, 0xff7bde, 0xfffb01];
    
    for (let i = 0; i < 8; i++) {
      const bookGroup = new THREE.Group();
      
      // 本の本体
      const bookGeometry = new THREE.BoxGeometry(0.4, 0.6, 0.1);
      const bookMaterial = new THREE.MeshPhongMaterial({
        color: colors[i % colors.length],
        emissive: colors[i % colors.length],
        emissiveIntensity: 0.2,
      });
      const book = new THREE.Mesh(bookGeometry, bookMaterial);
      bookGroup.add(book);
      
      // 本の背表紙ライン
      const lineGeometry = new THREE.BoxGeometry(0.02, 0.6, 0.11);
      const lineMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
      });
      const line = new THREE.Mesh(lineGeometry, lineMaterial);
      line.position.x = -0.19;
      bookGroup.add(line);
      
      // ランダムな位置に配置
      bookGroup.position.set(
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10 - 5
      );
      
      // ランダムな初期回転
      bookGroup.rotation.x = Math.random() * Math.PI * 2;
      bookGroup.rotation.y = Math.random() * Math.PI * 2;
      bookGroup.rotation.z = Math.random() * Math.PI * 2;
      
      // アニメーション用のプロパティ
      bookGroup.floatSpeed = Math.random() * 0.002 + 0.001;
      bookGroup.rotateSpeed = {
        x: (Math.random() - 0.5) * 0.01,
        y: (Math.random() - 0.5) * 0.01,
        z: (Math.random() - 0.5) * 0.01
      };
      bookGroup.floatOffset = Math.random() * Math.PI * 2;
      
      scene.add(bookGroup);
      books.push(bookGroup);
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

    // 本のアニメーション
    const time = Date.now() * 0.001;
    books.forEach((book, index) => {
      // ゆっくりと回転
      book.rotation.x += book.rotateSpeed.x;
      book.rotation.y += book.rotateSpeed.y;
      book.rotation.z += book.rotateSpeed.z;
      
      // 上下に浮遊
      book.position.y += Math.sin(time * book.floatSpeed + book.floatOffset) * 0.01;
    });

    renderer.render(scene, camera);
  }

  function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  // カードのホバーエフェクト
  const novelCards = document.querySelectorAll('.novel-card');
  
  novelCards.forEach((card) => {
    card.addEventListener('mouseenter', function() {
      this.style.transition = 'all 0.3s ease';
    });
    
    card.addEventListener('mouseleave', function() {
      this.style.transition = 'all 0.3s ease';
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
        entry.target.classList.add('visible');
      }
    });
  }, observerOptions);

  // 小説カードの監視
  novelCards.forEach((card) => {
    observer.observe(card);
  });

  // ページ内リンクのスムーズスクロール
  const novelLinks = document.querySelectorAll('.novel-link');
  
  novelLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      // リンクの動作はそのまま（別ページへの遷移）
      // 必要に応じてここに処理を追加
    });
  });
});