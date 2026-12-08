export const MENU_ITEMS = [
  {
    id: 1,
    name: "Burger",
    price: 150,
    ingredients: "Grilled patty, melted cheddar, crisp lettuce, tomato & house herb sauce.",
    image: "https://cdn.pixabay.com/photo/2014/10/19/20/59/hamburger-494706_1280.jpg",
  },
  {
    id: 2,
    name: "Pizza",
    price: 220,
    ingredients: "Hand-tossed crust, mozzarella, roasted mushrooms, sweet corn & fresh herbs.",
    image: "https://cdn.pixabay.com/photo/2014/04/22/02/56/pizza-329523_1280.jpg",
  },
  {
    id: 3,
    name: "Chicken Grill",
    price: 330,
    ingredients: "Herb-marinated tender chicken, smoky char, garlic butter & grilled veggies.",
    image: "https://cdn.pixabay.com/photo/2023/08/31/15/42/grill-8225405_1280.jpg",
  },
  {
    id: 4,
    name: "Paneer Tikka",
    price: 250,
    ingredients: "Spiced cottage cheese, charred bell peppers, red onion & mint yogurt glaze.",
    image: "https://cdn.pixabay.com/photo/2022/06/23/09/39/food-and-drink-industry-7279394_1280.jpg",
  },
];

export const API_BASE_URL = "https://my-food-web-app-backend.onrender.com";
export const API_URL = `${API_BASE_URL}/api/orders`;
export const ORDERS_API_URL = `${API_BASE_URL}/api/orders`;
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
        fill="#15803d" font-family="sans-serif" font-weight="700" font-size="24">Cafe Gemini</text>
    </svg>`
  );

export function normalizeCartItems(rawItems) {
  const nextCart = {};
  if (!Array.isArray(rawItems)) return nextCart;
  rawItems.forEach((entry) => {
    const id = Number(entry?.id ?? entry?.itemId);
    const qty = Number(entry?.qty ?? entry?.quantity ?? 0);
    if (qty > 0 && MENU_ITEMS.some((food) => food.id === id)) {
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
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function fetchAccountSession() {
  try {
    const res = await fetch(AUTH_ME_URL, { method: "GET", credentials: "include" });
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
      body: JSON.stringify({ userId, items: serializeCartObject(cartObj) }),
    });
  } catch (err) {
    console.warn("Could not sync cart:", err);
  }
}

export async function fetchUserOrders(token) {
  const res = await fetch(ORDERS_API_URL, {
    method: "GET",
    headers: buildAuthHeaders(token),
    credentials: "include",
  });
  if (!res.ok) throw new Error(`Order history failed: ${res.status}`);
  const data = await res.json();
  return {
    count: Number(data.count ?? (data.orders ? data.orders.length : 0)),
    orders: Array.isArray(data.orders) ? data.orders : [],
  };
}

export function spawnCartFireSparks(targetEl) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !targetEl) return;
  const rect = targetEl.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const layer = document.createElement("div");
  layer.className = "cart-fire-layer";
  layer.style.left = `${rect.left}px`;
  layer.style.top = `${rect.top}px`;
  layer.style.width = `${rect.width}px`;
  layer.style.height = `${rect.height}px`;

  const palette = ["#fff7ed", "#fef08a", "#fde047", "#fb923c", "#f97316", "#ea580c"];
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < 12; i++) {
    const spark = document.createElement("span");
    spark.className = "cart-fire-spark";
    const size = 3.5 + Math.random() * 4;
    const color = palette[i % palette.length];
    spark.style.left = `${10 + Math.random() * 80}%`;
    spark.style.top = `${18 + Math.random() * 68}%`;
    spark.style.width = `${size}px`;
    spark.style.height = `${size}px`;
    spark.style.background = color;
    spark.style.boxShadow = `0 0 ${Math.round(size * 2)}px ${color}`;
    spark.style.setProperty("--fx", `${((Math.random() - 0.5) * 58).toFixed(1)}px`);
    spark.style.setProperty("--fy", `${(-(28 + Math.random() * 42)).toFixed(1)}px`);
    spark.style.setProperty("--f-dur", `${(460 + Math.random() * 260).toFixed(0)}ms`);
    spark.style.setProperty("--f-delay", `${(Math.random() * 80).toFixed(0)}ms`);
    fragment.appendChild(spark);
  }

  layer.appendChild(fragment);
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 880);
}