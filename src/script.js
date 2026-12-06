/* =========================================
   Menu Data (4 Food Items)
   ========================================= */
export const MENU_ITEMS = [
  {
    id: 1,
    name: "Burger",
    price: 150,
    image:
      "https://cdn.pixabay.com/photo/2014/10/19/20/59/hamburger-494706_1280.jpg",
  },
  {
    id: 2,
    name: "Pizza",
    price: 220,
    image:
      "https://cdn.pixabay.com/photo/2014/04/22/02/56/pizza-329523_1280.jpg",
  },
  {
    id: 3,
    name: "Chicken Grill",
    price: 330,
    image:
      "https://cdn.pixabay.com/photo/2023/08/31/15/42/grill-8225405_1280.jpg",
  },
  {
    id: 4,
    name: "Paneer Tikka",
    price: 250,
    image:
      "https://cdn.pixabay.com/photo/2022/06/23/09/39/food-and-drink-industry-7279394_1280.jpg",
  },
];

export const API_BASE_URL = "https://my-food-web-app-backend.onrender.com";
export const API_URL = `${API_BASE_URL}/api/orders`;
export const AUTH_REGISTER_URL = `${API_BASE_URL}/api/auth/register`;
export const AUTH_LOGIN_URL = `${API_BASE_URL}/api/auth/login`;
export const AUTH_ME_URL = `${API_BASE_URL}/api/auth/me`;
export const AUTH_LOGOUT_URL = `${API_BASE_URL}/api/auth/logout`;
export const CART_API_URL = `${API_BASE_URL}/api/cart`;

export const FALLBACK_IMG =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
      <rect width="600" height="450" fill="#eaf5ee"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
        fill="#15803d" font-family="sans-serif" font-weight="700" font-size="22">Cafe of Koushik</text>
    </svg>`
  );

/* =========================================
   Account Cart Helpers (Stored on User Account, NOT localStorage)
   ========================================= */
export function normalizeCartItems(rawItems) {
  const nextCart = {};
  if (!Array.isArray(rawItems)) return nextCart;

  rawItems.forEach((entry) => {
    const id = Number(entry?.id ?? entry?.itemId);
    const qty = Number(entry?.qty ?? entry?.quantity ?? 0);
    const exists = MENU_ITEMS.some((food) => food.id === id);
    if (exists && qty > 0) {
      nextCart[id] = qty;
    }
  });

  return nextCart;
}

export function serializeCartObject(cartObj) {
  return Object.entries(cartObj)
    .map(([id, qty]) => ({ id: Number(id), qty: Number(qty) }))
    .filter(({ id, qty }) => qty > 0 && MENU_ITEMS.some((f) => f.id === id));
}

function buildAuthHeaders(token) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function fetchAccountSession() {
  try {
    const res = await fetch(AUTH_ME_URL, {
      method: "GET",
      credentials: "include",
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.user) return null;
    return {
      user: data.user,
      token: data.token || null,
      cart: normalizeCartItems(data.cart || data.user.cart),
    };
  } catch {
    return null;
  }
}

export async function fetchUserAccountCart(token, userId) {
  try {
    const query = userId ? `?userId=${encodeURIComponent(userId)}` : "";
    const res = await fetch(`${CART_API_URL}${query}`, {
      method: "GET",
      headers: buildAuthHeaders(token),
      credentials: "include",
    });
    if (!res.ok) return null;
    const data = await res.json();
    return normalizeCartItems(data.items || data.cart || []);
  } catch {
    return null;
  }
}

export async function saveUserAccountCart(cartObj, token, userId) {
  if (!token && !userId) return;
  try {
    await fetch(CART_API_URL, {
      method: "PUT",
      headers: buildAuthHeaders(token),
      credentials: "include",
      body: JSON.stringify({
        userId,
        items: serializeCartObject(cartObj),
      }),
    });
  } catch (err) {
    console.warn("Could not sync cart to user account:", err);
  }
}

/* =========================================
   Continuous Floating Bokeh & Spark Particles
   (Pure CSS driven — zero JS loop overhead)
   ========================================= */
export const AMBIENT_PARTICLES = [
  { left: "9%", size: 4, dur: "5.8s", delay: "-1.1s", drift: "16px", rise: "-105px", opacity: 0.9, kind: "spark" },
  { left: "18%", size: 8, dur: "7.8s", delay: "-4.2s", drift: "-14px", rise: "-125px", opacity: 0.65, kind: "bokeh" },
  { left: "28%", size: 3.5, dur: "5.2s", delay: "-2.3s", drift: "12px", rise: "-92px", opacity: 0.95, kind: "spark" },
  { left: "37%", size: 6.5, dur: "6.9s", delay: "-5.1s", drift: "-16px", rise: "-118px", opacity: 0.72, kind: "bokeh" },
  { left: "46%", size: 4.5, dur: "5.6s", delay: "-0.7s", drift: "14px", rise: "-110px", opacity: 0.9, kind: "spark" },
  { left: "56%", size: 9, dur: "8.4s", delay: "-3.6s", drift: "-12px", rise: "-132px", opacity: 0.58, kind: "bokeh" },
  { left: "65%", size: 4, dur: "5.4s", delay: "-2.9s", drift: "18px", rise: "-98px", opacity: 0.92, kind: "spark" },
  { left: "74%", size: 7, dur: "7.2s", delay: "-6.0s", drift: "-15px", rise: "-122px", opacity: 0.68, kind: "bokeh" },
  { left: "83%", size: 3.5, dur: "5.9s", delay: "-1.8s", drift: "-10px", rise: "-96px", opacity: 0.88, kind: "spark" },
  { left: "91%", size: 6, dur: "6.7s", delay: "-4.8s", drift: "-14px", rise: "-114px", opacity: 0.75, kind: "bokeh" },
  { left: "33%", size: 3, dur: "4.9s", delay: "-3.1s", drift: "9px", rise: "-88px", opacity: 0.92, kind: "spark" },
  { left: "69%", size: 3.5, dur: "5.1s", delay: "-0.4s", drift: "11px", rise: "-94px", opacity: 0.9, kind: "spark" },
];

/* =========================================
   Interactive 3D Tilt, Spotlight & Tap Burst
   ========================================= */
const cardRafMap = new WeakMap();

export function onFoodCardPointerMove(e) {
  if (e.pointerType === "touch") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const card = e.currentTarget;
  const clientX = e.clientX;
  const clientY = e.clientY;

  if (cardRafMap.has(card)) return;

  const rafId = requestAnimationFrame(() => {
    cardRafMap.delete(card);
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));

    const normX = x / rect.width - 0.5;
    const normY = y / rect.height - 0.5;

    const tiltX = (-normY * 9).toFixed(2);
    const tiltY = (normX * 10).toFixed(2);
    const parallaxX = (-normX * 14).toFixed(2);
    const parallaxY = (-normY * 12).toFixed(2);

    card.classList.add("is-interacting");
    card.style.setProperty("--mx", `${((x / rect.width) * 100).toFixed(1)}%`);
    card.style.setProperty("--my", `${((y / rect.height) * 100).toFixed(1)}%`);
    card.style.setProperty("--rx", `${tiltY}deg`);
    card.style.setProperty("--ry", `${tiltX}deg`);
    card.style.setProperty("--px", `${parallaxX}px`);
    card.style.setProperty("--py", `${parallaxY}px`);
  });

  cardRafMap.set(card, rafId);
}

export function onFoodCardPointerLeave(e) {
  const card = e.currentTarget;
  const pendingRaf = cardRafMap.get(card);
  if (pendingRaf) {
    cancelAnimationFrame(pendingRaf);
    cardRafMap.delete(card);
  }

  card.classList.remove("is-interacting");
  card.style.setProperty("--rx", "0deg");
  card.style.setProperty("--ry", "0deg");
  card.style.setProperty("--px", "0px");
  card.style.setProperty("--py", "0px");
}

export function onFoodCardPointerDown(e) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (e.target.closest(".card-action")) return;

  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  const burst = document.createElement("div");
  burst.className = "food-tap-burst";
  burst.style.left = `${x}px`;
  burst.style.top = `${y}px`;

  const ring = document.createElement("span");
  ring.className = "food-tap-ring";
  burst.appendChild(ring);

  const colors = ["#fffbeb", "#fde047", "#4ade80", "#fb923c"];
  for (let i = 0; i < 8; i++) {
    const spark = document.createElement("span");
    spark.className = "food-tap-spark";
    const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.3;
    const dist = 24 + Math.random() * 26;
    spark.style.background = colors[i % colors.length];
    spark.style.setProperty("--tx", `${(Math.cos(angle) * dist).toFixed(1)}px`);
    spark.style.setProperty("--ty", `${(Math.sin(angle) * dist).toFixed(1)}px`);
    burst.appendChild(spark);
  }

  card.appendChild(burst);
  setTimeout(() => burst.remove(), 650);
}

/* =========================================
   Cart Fire Sparks Effect
   ========================================= */
export function spawnCartFireSparks(targetEl) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!targetEl) return;

  const rect = targetEl.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const layer = document.createElement("div");
  layer.className = "cart-fire-layer";
  layer.style.left = `${rect.left}px`;
  layer.style.top = `${rect.top}px`;
  layer.style.width = `${rect.width}px`;
  layer.style.height = `${rect.height}px`;

  const emberPalette = [
    "#fff7ed",
    "#fef08a",
    "#fde047",
    "#fb923c",
    "#f97316",
    "#ea580c",
  ];

  const sparkCount = 14;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < sparkCount; i++) {
    const spark = document.createElement("span");
    spark.className = "cart-fire-spark";

    const startX = 10 + Math.random() * 80;
    const startY = 18 + Math.random() * 68;
    const tx = (Math.random() - 0.5) * 58;
    const ty = -(28 + Math.random() * 44);
    const size = 3.5 + Math.random() * 4.5;
    const duration = 480 + Math.random() * 300;
    const delay = Math.random() * 110;
    const color = emberPalette[i % emberPalette.length];

    spark.style.left = `${startX}%`;
    spark.style.top = `${startY}%`;
    spark.style.width = `${size}px`;
    spark.style.height = `${size}px`;
    spark.style.background = color;
    spark.style.boxShadow = `0 0 ${Math.round(size * 2.2)}px ${color}`;
    spark.style.setProperty("--fx", `${tx.toFixed(1)}px`);
    spark.style.setProperty("--fy", `${ty.toFixed(1)}px`);
    spark.style.setProperty("--f-dur", `${duration.toFixed(0)}ms`);
    spark.style.setProperty("--f-delay", `${delay.toFixed(0)}ms`);

    fragment.appendChild(spark);
  }

  layer.appendChild(fragment);
  document.body.appendChild(layer);

  setTimeout(() => {
    layer.remove();
  }, 950);
}

/* =========================================
   Scroll Particle Burst for Food Cards
   ========================================= */
export function spawnFoodCardParticles(cardEl) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const rect = cardEl.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const burst = document.createElement("div");
  burst.className = "particle-burst";
  burst.style.left = `${rect.left + window.scrollX}px`;
  burst.style.top = `${rect.top + window.scrollY}px`;
  burst.style.width = `${rect.width}px`;
  burst.style.height = `${rect.height}px`;

  const colors = ["#15803d", "#16a34a", "#4ade80", "#86efac", "#facc15"];
  const particleCount = 16;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < particleCount; i++) {
    const dot = document.createElement("span");
    dot.className = "reveal-particle";

    const angle =
      (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.35;
    const startX = 12 + Math.random() * 76;
    const startY = 12 + Math.random() * 76;
    const distance = 28 + Math.random() * 54;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance - 14;
    const size = 5 + Math.random() * 6;
    const delay = Math.random() * 140;
    const duration = 620 + Math.random() * 320;
    const color = colors[i % colors.length];

    dot.style.left = `${startX}%`;
    dot.style.top = `${startY}%`;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.background = color;
    dot.style.setProperty("--tx", `${tx.toFixed(1)}px`);
    dot.style.setProperty("--ty", `${ty.toFixed(1)}px`);
    dot.style.setProperty("--p-delay", `${delay.toFixed(0)}ms`);
    dot.style.setProperty("--p-dur", `${duration.toFixed(0)}ms`);

    fragment.appendChild(dot);
  }

  burst.appendChild(fragment);
  document.body.appendChild(burst);

  setTimeout(() => {
    burst.remove();
  }, 1150);
}