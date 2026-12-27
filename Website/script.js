import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const $ = (id) => document.getElementById(id); // DOM + arrow fn
const readJSON = (k, d) => {
  // localStorage + arrow fn
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
};
const setLS = (k, v) => {
  // localStorage + arrow fn
  try {
    localStorage.setItem(k, v);
  } catch {}
};

const FALLBACK_PRODUCTS = [
  {
    id: 1,
    name: "BYTE Phantom Gaming PC",
    category: "PC",
    description: "Ryzen 5, RTX 4060, 16GB RAM",
    price: 145000,
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600",
  },
  {
    id: 2,
    name: "BYTE Shadow Gaming PC",
    category: "PC",
    description: "Ryzen 7, RTX 4070, 32GB RAM",
    price: 235000,
    image: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=600",
  },
  {
    id: 3,
    name: "BYTE Starter PC",
    category: "PC",
    description: "Intel i5, GTX 1660, 16GB RAM",
    price: 85000,
    image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=600",
  },
  {
    id: 4,
    name: "NVIDIA RTX 4060",
    category: "Parts",
    description: "8GB graphics card",
    price: 52000,
    image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600",
  },
  {
    id: 5,
    name: "AMD Ryzen 7 5800X",
    category: "Parts",
    description: "8-core desktop processor",
    price: 32000,
    image: "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=600",
  },
  {
    id: 6,
    name: "Corsair 16GB RAM",
    category: "Parts",
    description: "DDR4 memory kit",
    price: 9500,
    image: "https://images.unsplash.com/photo-1562976540-1502c2145186?w=600",
  },
  {
    id: 7,
    name: "Samsung 1TB SSD",
    category: "Parts",
    description: "Fast NVMe storage",
    price: 12500,
    image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600",
  },
  {
    id: 8,
    name: "PlayStation 5",
    category: "Console",
    description: "Sony gaming console",
    price: 85000,
    image: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=600",
  },
  {
    id: 9,
    name: "Xbox Series X",
    category: "Console",
    description: "Microsoft gaming console",
    price: 82000,
    image: "https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=600",
  },
  {
    id: 10,
    name: "Nintendo Switch OLED",
    category: "Console",
    description: "Portable gaming console",
    price: 48000,
    image: "https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=600",
  },
  {
    id: 11,
    name: "Gaming Keyboard",
    category: "Accessories",
    description: "RGB mechanical keyboard",
    price: 6500,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600",
  },
  {
    id: 12,
    name: "Gaming Headset",
    category: "Accessories",
    description: "Over-ear gaming headset",
    price: 4500,
    image: "https://images.unsplash.com/photo-1599669454699-248893623440?w=600",
  },
];

let products = [],
  cart = readJSON("byteCart", []), // localStorage
  category = "All";
let discount = Number(localStorage.getItem("byteDiscount")) || 0; // localStorage
let wheelRot = 0,
  timerId = null,
  spinning = false,
  toastTimer = null;

const showToast = (msg) => {
  // DOM + arrow fn
  clearTimeout(toastTimer);
  $("toast").textContent = msg;
  $("toast").classList.add("show");
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2200);
};

// THEME (localStorage + DOM + arrow fn)
let theme = localStorage.getItem("byteTheme") || "dark";
const applyTheme = (t) => {
  theme = t;
  document.documentElement.setAttribute("data-theme", t);
  $("themeBtn").textContent = t === "dark" ? "☀" : "☾";
  setLS("byteTheme", t);
  window.updateSceneTheme?.(t === "dark");
};
applyTheme(theme);
$("themeBtn").onclick = () => applyTheme(theme === "dark" ? "light" : "dark");

// HAMBURGER MENU (DOM + arrow fn)
$("menuBtn").onclick = () => {
  const open = $("navMenu").classList.toggle("open");
  $("menuBtn").classList.toggle("active", open);
};
$("navMenu")
  .querySelectorAll("a")
  .forEach((a) =>
    a.addEventListener("click", () => {
      $("navMenu").classList.remove("open");
      $("menuBtn").classList.remove("active");
    }),
  );

// PRODUCTS (DOM + arrow fn)
const renderProducts = (list) => {
  $("productGrid").innerHTML = list.length
    ? list
        .map(
          (p) => `
      <div class="product-card">
        <img src="${p.image}" alt="${p.name}" onerror="this.src='https://placehold.co/600x400/222226/fff?text=BYTE'">
        <div class="product-info">
          <small>${p.category}</small><h3>${p.name}</h3><p>${p.description}</p>
          <div class="product-price">रु. ${p.price.toLocaleString("en-IN")}</div>
          <button class="main-btn add-btn" type="button" data-id="${p.id}">Add to cart</button>
        </div>
      </div>`,
        )
        .join("")
    : "<p>No products found.</p>";
};

const filterProducts = () => {
  // arrow fn
  const q = $("searchInput").value.toLowerCase(),
    s = $("sortSelect").value;
  const list = products.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      (p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)),
  );
  if (s === "low") list.sort((a, b) => a.price - b.price);
  if (s === "high") list.sort((a, b) => b.price - a.price);
  renderProducts(list);
};

fetch("products.json") // AJAX
  .then((r) => (r.ok ? r.json() : FALLBACK_PRODUCTS))
  .catch(() => FALLBACK_PRODUCTS)
  .then((data) => {
    products = data;
    renderProducts(products);
    updateCart();
  });

  // products = FALLBACK_PRODUCTS;
  // filterProducts();
  // updateCart();

document.querySelectorAll(".category-btn").forEach(
  (
    b, // DOM + arrow fn
  ) =>
    b.addEventListener("click", () => {
      document
        .querySelector(".category-btn.active")
        ?.classList.remove("active");
      b.classList.add("active");
      category = b.dataset.category;
      filterProducts();
    }),
);
$("searchInput").oninput = filterProducts;
$("sortSelect").onchange = filterProducts;

// CART (localStorage + DOM + arrow fn)
const saveCart = () => {
  setLS("byteCart", JSON.stringify(cart));
  updateCart();
};
const updateCart = () => {
  let sub = 0;
  $("cartItems").innerHTML = cart.length
    ? cart
        .map((i) => {
          const p = products.find((x) => x.id === i.id);
          if (!p) return "";
          sub += p.price * i.quantity;
          return `<div class="cart-item"><strong>${p.name}</strong><p>रु. ${p.price.toLocaleString("en-IN")} × ${i.quantity}</p>
          <button type="button" data-id="${i.id}" class="minus">−</button>
          <button type="button" data-id="${i.id}" class="plus">+</button>
          <button type="button" data-id="${i.id}" class="rm">Remove</button></div>`;
        })
        .join("")
    : "<p>Your cart is empty.</p>";
  const disc = Math.round((sub * discount) / 100);
  $("cartCount").textContent = cart.reduce((s, i) => s + i.quantity, 0);
  $("cartDiscount").textContent = `रु. ${disc.toLocaleString("en-IN")}`;
  $("cartTotal").textContent = `रु. ${(sub - disc).toLocaleString("en-IN")}`;
};

$("productGrid").onclick = (e) => {
  // DOM + arrow fn
  const b = e.target.closest(".add-btn");
  if (!b) return;
  const id = Number(b.dataset.id),
    ex = cart.find((i) => i.id === id);
  ex ? ex.quantity++ : cart.push({ id, quantity: 1 });
  saveCart();
  showToast("Product added to cart!");
};
$("cartItems").onclick = (e) => {
  // DOM + arrow fn
  const b = e.target.closest("button");
  if (!b) return;
  const item = cart.find((x) => x.id === Number(b.dataset.id));
  if (!item) return;
  if (b.classList.contains("plus")) item.quantity++;
  if (b.classList.contains("minus")) item.quantity--;
  if (b.classList.contains("rm")) item.quantity = 0;
  cart = cart.filter((x) => x.quantity > 0);
  saveCart();
};
$("cartBtn").onclick = () => $("cartPanel").classList.add("open");
$("closeCart").onclick = () => $("cartPanel").classList.remove("open");
$("checkoutBtn").onclick = () => {
  if (!cart.length) return showToast("Your cart is empty.");
  cart = [];
  discount = 0;
  try {
    localStorage.removeItem("byteDiscount"); // localStorage
  } catch {}
  saveCart();
  $("cartPanel").classList.remove("open");
  showToast("Demo order placed! No real payment was made.");
};

// DISCOUNT WHEEL (DOM + localStorage + arrow fn)
const rewards = [5, 10, 15, 20, 10, 5];
const startCooldown = () => {
  clearInterval(timerId);
  let cd = 5;
  $("spinBtn").disabled = true;
  $("spinBtn").textContent = `WAIT ${cd}s`;
  timerId = setInterval(() => {
    if (--cd > 0) $("spinBtn").textContent = `WAIT ${cd}s`;
    else {
      clearInterval(timerId);
      timerId = null;
      $("spinBtn").disabled = false;
      $("spinBtn").textContent = "SPIN AGAIN";
      $("spinStatus").textContent = "Ready to spin again!";
    }
  }, 1000);
};
$("spinBtn").onclick = () => {
  if (spinning || $("spinBtn").disabled) return;
  spinning = true;
  $("spinBtn").disabled = $("resetTimerBtn").disabled = true;
  $("spinBtn").textContent = "SPINNING...";
  const i = Math.floor(Math.random() * rewards.length),
    r = rewards[i];
  const target = (360 - (i * 60 + 30)) % 360;
  wheelRot += 1800 + ((target - (((wheelRot % 360) + 360) % 360) + 360) % 360);
  $("discountWheel").style.transform = `rotate(${wheelRot}deg)`;
  $("spinStatus").textContent = "The wheel is spinning...";
  setTimeout(() => {
    discount = r;
    setLS("byteDiscount", discount);
    $("wheelResult").textContent = `Congratulations! You won ${r}% OFF!`;
    $("spinStatus").textContent =
      "Your discount has been applied to your cart.";
    updateCart();
    spinning = false;
    $("resetTimerBtn").disabled = false;
    showToast(`${r}% discount applied!`);
    startCooldown();
  }, 5100);
};
$("resetTimerBtn").onclick = () => {
  if (spinning) return showToast("Wait for the wheel to finish spinning!");
  clearInterval(timerId);
  timerId = null;
  $("spinBtn").disabled = false;
  $("spinBtn").textContent = "SPIN AGAIN";
  $("spinStatus").textContent = "Timer reset. You can spin again!";
  showToast("Spin timer reset!");
};

// CONTACT & TAB SYNC (DOM + localStorage + arrow fn)
$("contactForm").onsubmit = (e) => {
  e.preventDefault();
  if (!/^[0-9]{10}$/.test($("customerPhone").value))
    return ($("contactStatus").textContent =
      "Please enter a valid 10-digit phone number.");
  $("contactStatus").textContent =
    "Thanks! Your demo message has been submitted.";
  e.target.reset();
};
window.addEventListener("storage", (e) => {
  if (e.key === "byteCart") {
    cart = readJSON("byteCart", []);
    updateCart();
  }
  if (e.key === "byteDiscount") {
    discount = Number(localStorage.getItem("byteDiscount")) || 0;
    updateCart();
  }
});

// =========== 360° 3D GAMING PC ====================
(function init3DPC() {
  const el = $("pcViewport");
  if (!el) return;

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(el.clientWidth, el.clientHeight);
  el.appendChild(renderer.domElement); // DOM

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(
    34,
    el.clientWidth / el.clientHeight,
    0.1,
    60,
  );
  const defPos = new THREE.Vector3(-5.8, 3.8, 6.2),
    defTarget = new THREE.Vector3(0, 2.08, 0);
  camera.position.copy(defPos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(defTarget);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.72;
  controls.minDistance = 4.2;
  controls.maxDistance = 12.5;
  controls.maxPolarAngle = Math.PI * 0.49;

  scene.add(new THREE.HemisphereLight(0xdbe7ff, 0x26242c, 0.75));
  const key = new THREE.DirectionalLight(0xfff5e4, 2);
  key.position.set(5.5, 8.5, 6.2);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfd4ff, 1);
  rim.position.set(-6, 4.8, -5.5);
  scene.add(rim);

  window.updateSceneTheme = (dark) => {
    // arrow fn
    const bg = new THREE.Color(dark ? 0x111114 : 0xebe7df);
    scene.background = bg;
    scene.fog = new THREE.Fog(bg, 11, 24);
  };
  window.updateSceneTheme(theme === "dark");

  let rgbHex = "#b8ff1a",
    powerOn = true,
    resetting = false;
  const pc = new THREE.Group();
  scene.add(pc);
  const matCase = new THREE.MeshStandardMaterial({
    color: 0x1e2126,
    roughness: 0.62,
    metalness: 0.42,
  });
  const matDark = new THREE.MeshStandardMaterial({
    color: 0x131519,
    roughness: 0.75,
    metalness: 0.25,
  });
  const matMetal = new THREE.MeshStandardMaterial({
    color: 0x2c3038,
    roughness: 0.34,
    metalness: 0.85,
  });
  const matRgbBlade = new THREE.MeshStandardMaterial({
    color: rgbHex,
    emissive: rgbHex,
    emissiveIntensity: 1.5,
    roughness: 0.28,
  });
  const matRgbStrip = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: rgbHex,
    emissiveIntensity: 2.1,
    roughness: 0.18,
  });
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: 0x0f1318,
    roughness: 0.04,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    clearcoat: 1,
  });

  const box = (p, w, h, d, m, x, y, z) => {
    // arrow fn
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    p.add(mesh);
    return mesh;
  };

  // Feet, bottom, top, rear, back wall, motherboard tray
  [
    [-1.82, -1.08],
    [1.82, -1.08],
    [-1.82, 1.08],
    [1.82, 1.08],
  ].forEach(([x, z]) => {
    const f = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.19, 0.18, 16),
      matDark,
    );
    f.position.set(x, 0.09, z);
    pc.add(f);
  });
  box(pc, 4.4, 0.16, 2.84, matCase, 0, 0.26, 0);
  box(pc, 4.4, 0.16, 2.84, matCase, 0, 4.3, 0);
  box(pc, 0.12, 3.88, 0.88, matCase, -2.14, 2.28, -0.98);
  box(pc, 0.12, 3.88, 0.24, matCase, -2.14, 2.28, 1.3);
  box(pc, 4.4, 3.88, 0.08, matCase, 0, 2.28, -1.38);
  box(pc, 2.86, 3.88, 0.06, matDark, -0.76, 2.28, -0.58);
  box(pc, 0.12, 3.88, 0.86, matCase, 2.14, 2.28, -0.99);
  for (let i = 0; i < 7; i++)
    box(pc, 0.08, 0.095, 1.05, matMetal, -2.14, 1.98 - i * 0.17, 0.28);

  // Motherboard, 4x DDR5 RGB RAM, GPU + badge
  box(pc, 2.58, 2.66, 0.08, matDark, -0.74, 2.38, -0.49);
  box(pc, 0.54, 1.18, 0.22, matMetal, -1.72, 2.98, -0.37);
  [-0.14, -0.02, 0.1, 0.22].forEach((rx) => {
    box(pc, 0.068, 1.08, 0.24, matMetal, rx, 2.84, -0.36);
    box(pc, 0.048, 1.02, 0.042, matRgbStrip, rx, 2.84, -0.23);
  });

  // RTX GPU & badge canvas (DOM)
  const gCv = document.createElement("canvas");
  gCv.width = 512;
  gCv.height = 80;
  const gCtx = gCv.getContext("2d");
  gCtx.fillStyle = "#202328";
  gCtx.fillRect(0, 0, 512, 80);
  gCtx.fillStyle = "#f2f4f7";
  gCtx.font = "bold 28px sans-serif";
  gCtx.fillText("GEFORCE RTX", 24, 50);
  const gTex = new THREE.CanvasTexture(gCv);
  gTex.colorSpace = THREE.SRGBColorSpace;
  box(pc, 3.08, 0.54, 1.22, matMetal, -0.52, 1.72, 0.24);
  const badge = new THREE.Mesh(
    new THREE.PlaneGeometry(2.9, 0.42),
    new THREE.MeshStandardMaterial({ map: gTex, roughness: 0.3 }),
  );
  badge.position.set(-0.56, 1.7, 0.86);
  pc.add(badge);
  box(pc, 2.7, 0.04, 0.05, matRgbStrip, -0.52, 1.88, 0.86);

  // AIO LCD CPU block + hoses (DOM + arrow fn)
  const lcdCv = document.createElement("canvas");
  lcdCv.width = 256;
  lcdCv.height = 160;
  const lcdCtx = lcdCv.getContext("2d"),
    lcdTex = new THREE.CanvasTexture(lcdCv);
  lcdTex.colorSpace = THREE.SRGBColorSpace;
  const drawLcd = (t) => {
    if (!powerOn) {
      lcdCtx.fillStyle = "#090a0d";
      lcdCtx.fillRect(0, 0, 256, 160);
      return (lcdTex.needsUpdate = true);
    }
    lcdCtx.fillStyle = "#eceff5";
    lcdCtx.fillRect(0, 0, 256, 160);
    lcdCtx.fillStyle = "#ffb82e";
    lcdCtx.fillRect(140, 48 + Math.sin(t * 2) * 5, 68, 68);
    lcdCtx.fillStyle = "#18191f";
    lcdCtx.font = "bold 20px monospace";
    lcdCtx.fillText("BYTE", 18, 42);
    lcdCtx.font = "bold 36px monospace";
    lcdCtx.fillText(`${42 + Math.round(Math.sin(t) * 2)}°`, 18, 98);
    lcdCtx.fillStyle = rgbHex;
    lcdCtx.fillRect(18, 114, 60, 5);
    lcdTex.needsUpdate = true;
  };
  box(pc, 0.86, 0.64, 0.44, matMetal, -0.78, 2.82, -0.26);
  const lcd = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.56),
    new THREE.MeshBasicMaterial({ map: lcdTex }),
  );
  lcd.position.set(-0.78, 2.82, -0.02);
  pc.add(lcd);
  [
    [-0.18, 0.3],
    [-0.22, 0.48],
  ].forEach(([z0, z1]) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.36, 2.8, z0),
      new THREE.Vector3(0.7, 2.75, 0.4),
      new THREE.Vector3(1.66, 4.0, z1),
    ]);
    pc.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, 0.042, 8, false),
        matDark,
      ),
    );
  });

  // 9x Spinning RGB Fans (3 bottom, 3 top, 2 side, 1 rear)
  const rotors = [];
  const addFan = (x, y, z, rx = 0, ry = 0, s = 1.18) => {
    const f = new THREE.Group();
    f.position.set(x, y, z);
    f.rotation.set(rx, ry, 0);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(s * 0.42, 0.028, 8, 28),
      matRgbStrip,
    );
    ring.position.z = 0.09;
    f.add(ring);
    const rotor = new THREE.Group();
    f.add(rotor);
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(s * 0.14, s * 0.14, 0.14, 16),
      matRgbBlade,
    );
    hub.rotation.x = Math.PI / 2;
    rotor.add(hub);
    for (let i = 0; i < 7; i++) {
      const piv = new THREE.Group();
      piv.rotation.z = (i / 7) * Math.PI * 2;
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(s * 0.27, s * 0.11, 0.02),
        matRgbBlade,
      );
      b.position.x = s * 0.26;
      b.rotation.x = 0.46;
      piv.add(b);
      rotor.add(piv);
    }
    pc.add(f);
    rotors.push(rotor);
  };
  [-1.26, 0, 1.26].forEach((x) => {
    addFan(x, 0.46, 0.42, Math.PI / 2);
    addFan(x, 3.82, 0.42, Math.PI / 2);
  });
  [2.94, 1.7].forEach((y) => addFan(1.3, y, -0.62));
  addFan(-1.98, 2.94, 0.24, 0, Math.PI / 2, 1.12);
  box(pc, 3.74, 0.24, 1.2, matMetal, 0, 4.08, 0.42); // Top 360mm radiator

  // Glass panels + internal RGB light + floor grid
  const glass = [
    new THREE.Mesh(new THREE.PlaneGeometry(4.24, 3.88), matGlass),
    new THREE.Mesh(new THREE.PlaneGeometry(1.94, 3.88), matGlass),
  ];
  glass[0].position.set(0.06, 2.28, 1.4);
  glass[1].position.set(2.18, 2.28, 0.42);
  glass[1].rotation.y = Math.PI / 2;
  glass.forEach((g) => pc.add(g));

  const pt = new THREE.PointLight(rgbHex, 6, 7, 1.8);
  pt.position.set(0.25, 2.25, 0.65);
  pc.add(pt);
  const grid = new THREE.GridHelper(18, 18, 0x444450, 0x26262e);
  scene.add(grid);

  // Controls (DOM + arrow fn)
  const applyRgb = () => {
    const c = new THREE.Color(rgbHex);
    matRgbBlade.color.copy(powerOn ? c : new THREE.Color(0x282b31));
    matRgbBlade.emissive.copy(c);
    matRgbBlade.emissiveIntensity = powerOn ? 1.5 : 0;
    matRgbStrip.emissive.copy(c);
    matRgbStrip.emissiveIntensity = powerOn ? 2.1 : 0;
    pt.color.copy(c);
    pt.intensity = powerOn ? 6 : 0;
    drawLcd(performance.now() / 1000);
  };
  $("rgbSwatches").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    $("rgbSwatches").querySelector(".active")?.classList.remove("active");
    b.classList.add("active");
    rgbHex = b.dataset.color;
    powerOn = true;
    $("togglePower").textContent = "On";
    applyRgb();
  };
  $("togglePower").onclick = () => {
    powerOn = !powerOn;
    $("togglePower").textContent = powerOn ? "On" : "Off";
    applyRgb();
  };
  $("toggleSpin").onclick = () => {
    controls.autoRotate = !controls.autoRotate;
    $("toggleSpin").textContent = controls.autoRotate ? "Pause" : "Spin";
  };
  $("toggleGlass").onclick = () =>
    glass.forEach((g) => (g.visible = !g.visible));
  $("resetCam").onclick = () => (resetting = true);
  controls.addEventListener("start", () => (resetting = false));

  new ResizeObserver(() => {
    // DOM + arrow fn
    camera.aspect = el.clientWidth / el.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(el.clientWidth, el.clientHeight);
  }).observe(el);

  const clock = new THREE.Clock();
  let lastLcd = 0;
  (function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05),
      t = clock.elapsedTime;
    if (resetting) {
      camera.position.lerp(defPos, 0.08);
      controls.target.lerp(defTarget, 0.08);
      if (camera.position.distanceTo(defPos) < 0.05) resetting = false;
    }
    rotors.forEach((r) => (r.rotation.z -= (powerOn ? 7.5 : 0) * dt));
    if (t - lastLcd > 0.12) {
      lastLcd = t;
      drawLcd(t);
    }
    controls.update();
    renderer.render(scene, camera);
  })();
})();
