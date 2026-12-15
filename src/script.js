const px = (id) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`;

const us = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`;

export const MENU_CATEGORIES = [
  "All",
  "Soup",
  "Chicken Momo",
  "Coffee",
  "Tea",
  "Mushroom",
  "Veg Combo",
  "Non-Veg Combo",
  "Dessert",
  "Sauce & Toss (Veg)",
  "Sauce & Toss (Fish)",
  "Sauce & Toss (Chicken)",
  "Chef Special",
  "Chicken Gravy",
  "Fish Gravy",
  "Paneer Gravy",
  "Beverages",
];

export const MENU_ITEMS = [
  // SOUP (11 unique images)
  { id: 1, name: "Hot & Sour Soup (Veg)", category: "Soup", price: 120, ingredients: "Tangy & spicy vegetable broth with shredded veggies and pepper.", image: px(30915724) },
  { id: 2, name: "Hot & Sour Soup (Non-Veg)", category: "Soup", price: 140, ingredients: "Tangy & spicy chicken broth with shredded chicken and veggies.", image: px(39999816) },
  { id: 3, name: "Sweet Corn Soup (Veg)", category: "Soup", price: 120, ingredients: "Creamy golden sweet corn soup with finely diced garden vegetables.", image: px(7287707) },
  { id: 4, name: "Sweet Corn Soup (Non-Veg)", category: "Soup", price: 140, ingredients: "Velvety sweet corn soup simmered with tender shredded chicken.", image: px(33212632) },
  { id: 5, name: "Manchow Soup (Veg)", category: "Soup", price: 130, ingredients: "Garlic-soy vegetable soup topped with crispy fried noodles.", image: px(31296042) },
  { id: 6, name: "Manchow Soup (Non-Veg)", category: "Soup", price: 150, ingredients: "Rich garlic-soy chicken soup served with crispy fried noodles.", image: px(17312406) },
  { id: 7, name: "Lemon Coriander Soup (Veg)", category: "Soup", price: 130, ingredients: "Refreshing clear vegetable broth infused with zesty lemon and fresh coriander.", image: px(39441313) },
  { id: 8, name: "Lemon Coriander Soup (Non-Veg)", category: "Soup", price: 150, ingredients: "Light aromatic chicken soup with fresh coriander leaves and lemon juice.", image: px(10338451) },
  { id: 9, name: "Lung Fung Soup (Non-Veg)", category: "Soup", price: 160, ingredients: "Thick Cantonese-style chicken & egg drop soup with minced herbs.", image: us("photo-1603105037880-880cd4edfb0d") },
  { id: 10, name: "Tom Yum Soup (Thai) (Non-Veg)", category: "Soup", price: 190, ingredients: "Hot and sour Thai broth with lemongrass, galangal, kaffir lime & chicken.", image: px(18765532) },
  { id: 11, name: "19B Soup Xan Chiang Special (Non-Veg)", category: "Soup", price: 190, ingredients: "Chef's signature house-special rich non-veg soup with exotic spices.", image: px(40253364) },

  // CHICKEN MOMO (4 unique images)
  { id: 12, name: "Steam Momo (6 pcs)", category: "Chicken Momo", price: 100, ingredients: "6 pcs juicy steamed chicken dumplings served with spicy red chutney.", image: px(40303625) },
  { id: 13, name: "Fried Momo (6 pcs)", category: "Chicken Momo", price: 120, ingredients: "6 pcs golden deep-fried crispy chicken momos with house dip.", image: px(13055484) },
  { id: 14, name: "Pan Fried Momo (6 pcs)", category: "Chicken Momo", price: 150, ingredients: "6 pcs pan-seared chicken momos tossed in savory garlic-chilli glaze.", image: px(12914472) },
  { id: 15, name: "Schezwan Momo (6 pcs)", category: "Chicken Momo", price: 160, ingredients: "6 pcs tender chicken momos coated in fiery Schezwan pepper sauce.", image: us("photo-1625220194771-7ebdea0b70b9") },

  // COFFEE (4 unique images)
  { id: 16, name: "Milk Coffee", category: "Coffee", price: 50, ingredients: "Freshly brewed aromatic coffee blended with hot creamy milk.", image: px(39360763) },
  { id: 17, name: "Black Coffee", category: "Coffee", price: 45, ingredients: "Bold, pure roasted black coffee brewed hot to perfection.", image: px(25811262) },
  { id: 18, name: "Cold Coffee", category: "Coffee", price: 130, ingredients: "Chilled blended coffee shake with rich cocoa and frothy milk.", image: px(36248214) },
  { id: 19, name: "Cold Coffee with Ice-Cream", category: "Coffee", price: 140, ingredients: "Thick chilled cold coffee topped with a scoop of creamy vanilla ice-cream.", image: px(37805924) },

  // TEA (7 unique images)
  { id: 20, name: "Milk Tea", category: "Tea", price: 50, ingredients: "Classic strong Indian tea simmered with fresh milk.", image: px(36662612) },
  { id: 21, name: "Black Tea", category: "Tea", price: 45, ingredients: "Light, refreshing brewed black tea leaves served hot.", image: px(31959376) },
  { id: 22, name: "Cinnamon Black Tea", category: "Tea", price: 50, ingredients: "Fragrant black tea infused with warm aromatic cinnamon.", image: px(6962419) },
  { id: 23, name: "Green Tea", category: "Tea", price: 50, ingredients: "Soothing antioxidant-rich steamed green tea.", image: px(31251534) },
  { id: 24, name: "Lemon Honey Tea", category: "Tea", price: 50, ingredients: "Warm soothing tea balanced with fresh lemon juice and natural honey.", image: px(8329969) },
  { id: 25, name: "Black Mint Tea", category: "Tea", price: 50, ingredients: "Crisp black tea steeped with cooling garden mint leaves.", image: us("photo-1597481499750-3e6b22637e12") },
  { id: 26, name: "Ginger Milk Tea", category: "Tea", price: 60, ingredients: "Strong milk tea brewed with freshly crushed ginger.", image: px(159203) },

  // MUSHROOM (7 unique images)
  { id: 27, name: "Chilli Mushroom", category: "Mushroom", price: 190, ingredients: "Crispy button mushrooms tossed with capsicum, onion & green chillies.", image: px(28996097) },
  { id: 28, name: "Mushroom Manchurian", category: "Mushroom", price: 200, ingredients: "Golden fried mushrooms simmered in classic ginger-garlic soy sauce.", image: px(28674530) },
  { id: 29, name: "Garlic Mushroom", category: "Mushroom", price: 200, ingredients: "Tender mushrooms sautéed in roasted garlic and savory brown sauce.", image: px(5950435) },
  { id: 30, name: "Hot Garlic Mushroom", category: "Mushroom", price: 200, ingredients: "Wok-tossed mushrooms in a bold, spicy red chilli-garlic glaze.", image: px(5848435) },
  { id: 31, name: "Schezwan Mushroom", category: "Mushroom", price: 200, ingredients: "Button mushrooms wok-tossed in fiery Schezwan chilli sauce.", image: px(5848425) },
  { id: 32, name: "Sweet & Sour Mushroom", category: "Mushroom", price: 210, ingredients: "Crispy mushrooms glazed in tangy pineapple-tomato sweet & sour sauce.", image: px(35212372) },
  { id: 33, name: "Green Chilli Mushroom", category: "Mushroom", price: 200, ingredients: "Fresh mushrooms tossed with crushed green chillies, herbs & garlic.", image: px(7840856) },

  // VEG. COMBO (2 unique images)
  { id: 34, name: "Veg. Noodles + 4 pcs Chilli Paneer", category: "Veg Combo", price: 200, ingredients: "Wok-tossed veg Hakka noodles served with 4 pcs spicy Chilli Paneer.", image: px(34170982) },
  { id: 35, name: "Veg. Rice + 4 pcs Chilli Paneer", category: "Veg Combo", price: 210, ingredients: "Aromatic veg fried rice paired with 4 pcs saucy Chilli Paneer.", image: px(35588196) },

  // NON-VEG. COMBO (2 unique images)
  { id: 36, name: "Chicken Noodles + 4 pcs Chili Chicken / Paneer", category: "Non-Veg Combo", price: 230, ingredients: "Chicken Hakka noodles served with 4 pcs Chilli Chicken or Paneer.", image: px(34599519) },
  { id: 37, name: "Chicken Fried Rice + 4 pcs Chili Chicken / Paneer", category: "Non-Veg Combo", price: 250, ingredients: "Wok-fried chicken rice paired with 4 pcs Chilli Chicken or Paneer.", image: px(40262814) },

  // DESSERT (5 unique images)
  { id: 38, name: "Oh! Vanilla Ice-Cream", category: "Dessert", price: 110, ingredients: "Rich, creamy classic Madagascar vanilla bean ice-cream.", image: px(29269196) },
  { id: 39, name: "Oreo Vanilla Affair", category: "Dessert", price: 130, ingredients: "Creamy vanilla ice-cream loaded with crunchy crushed Oreo cookies.", image: px(15622967) },
  { id: 40, name: "Mango Manai Ice-Cream", category: "Dessert", price: 130, ingredients: "Smooth tropical Alphonso mango ice-cream dessert.", image: px(5060450) },
  { id: 41, name: "Choco Lover Ice-Cream", category: "Dessert", price: 130, ingredients: "Decadent dark chocolate ice-cream topped with rich fudge drizzle.", image: px(39707076) },
  { id: 42, name: "Darshan with Vanilla Ice-Cream", category: "Dessert", price: 130, ingredients: "Crispy honey-glazed flat noodles topped with sesame & vanilla ice-cream.", image: px(16015237) },

  // SAUCE & TOSS — VEG ITEM (8 unique images)
  { id: 43, name: "American Corn Salt & Pepper", category: "Sauce & Toss (Veg)", price: 150, ingredients: "Crispy golden sweet corn kernels tossed with crushed pepper & spring onion.", image: px(958550) },
  { id: 44, name: "Honey Chilli Potato", category: "Sauce & Toss (Veg)", price: 170, ingredients: "Crispy potato fingers glazed in sweet honey, red chilli & toasted sesame.", image: px(33706256) },
  { id: 45, name: "Crispy Chilli Baby Corn", category: "Sauce & Toss (Veg)", price: 170, ingredients: "Crunchy battered baby corn tossed with bell peppers & spicy chilli sauce.", image: px(3298606) },
  { id: 46, name: "Dry Chilli Mushroom", category: "Sauce & Toss (Veg)", price: 190, ingredients: "Crisp-fried mushrooms wok-tossed dry with green chillies, onion & soy.", image: px(7598) },
  { id: 47, name: "Honey Chilli Mushroom", category: "Sauce & Toss (Veg)", price: 200, ingredients: "Crunchy mushrooms coated in sticky sweet-spicy honey chilli glaze.", image: px(7932702) },
  { id: 48, name: "Mushroom 65", category: "Sauce & Toss (Veg)", price: 200, ingredients: "Spiced South-Indian style crispy fried mushrooms tempered with curry leaves.", image: px(21424385) },
  { id: 49, name: "Dry Chilli Paneer (8 pcs)", category: "Sauce & Toss (Veg)", price: 200, ingredients: "8 pcs soft cottage cheese cubes wok-tossed with peppers, onion & chilli.", image: px(29631468) },
  { id: 50, name: "Paneer 65 (8 pcs)", category: "Sauce & Toss (Veg)", price: 210, ingredients: "8 pcs spiced crispy paneer bites tossed with aromatic herbs & chillies.", image: px(11783324) },

  // SAUCE & TOSS — FISH (8 unique images)
  { id: 51, name: "Dry Chilli Fish (8 pcs)", category: "Sauce & Toss (Fish)", price: 280, ingredients: "8 pcs crispy boneless fish tossed dry with capsicum, onion & green chilli.", image: px(35267272) },
  { id: 52, name: "Salt & Pepper Fish", category: "Sauce & Toss (Fish)", price: 290, ingredients: "Lightly battered crispy fish wok-tossed with cracked black pepper & garlic.", image: px(32651690) },
  { id: 53, name: "Fish 65 (8 pcs)", category: "Sauce & Toss (Fish)", price: 290, ingredients: "8 pcs spicy marinated crispy fish fillets tempered with aromatic spices.", image: px(30604608) },
  { id: 54, name: "Kung Pao Fish (8 pcs)", category: "Sauce & Toss (Fish)", price: 290, ingredients: "8 pcs tender fish cubes tossed in sweet-spicy Kung Pao sauce & peanuts.", image: px(18750045) },
  { id: 55, name: "Lemon Fish (8 pcs)", category: "Sauce & Toss (Fish)", price: 290, ingredients: "8 pcs golden fish fillets glazed in a bright, tangy lemon-butter sauce.", image: px(38267499) },
  { id: 56, name: "Green Chilli Fish Dry (8 pcs)", category: "Sauce & Toss (Fish)", price: 290, ingredients: "8 pcs crispy fish tossed dry with fresh green chillies & coriander.", image: px(37090675) },
  { id: 57, name: "BBQ Fish Dry (8 pcs)", category: "Sauce & Toss (Fish)", price: 290, ingredients: "8 pcs smoky barbecue-glazed boneless fish fillets.", image: px(8352799) },
  { id: 58, name: "Garlic Butter Fish", category: "Sauce & Toss (Fish)", price: 310, ingredients: "Pan-seared tender fish fillets finished in rich roasted garlic herb butter.", image: px(31609761) },

  // SAUCE & TOSS — CHICKEN (14 unique images)
  { id: 59, name: "Dragon Chicken", category: "Sauce & Toss (Chicken)", price: 250, ingredients: "Crispy chicken strips tossed with cashews, bell peppers & fiery red dragon sauce.", image: px(8463449) },
  { id: 60, name: "Dry Chilli Chicken (8 pcs)", category: "Sauce & Toss (Chicken)", price: 210, ingredients: "8 pcs crispy boneless chicken tossed dry with onion, capsicum & green chilli.", image: px(28674534) },
  { id: 61, name: "Chicken 65 (8 pcs)", category: "Sauce & Toss (Chicken)", price: 220, ingredients: "8 pcs spicy deep-fried chicken bites tossed with curry leaves & chilli.", image: us("photo-1606491956689-2ea866880c84") },
  { id: 62, name: "Lemon Chicken (8 pcs)", category: "Sauce & Toss (Chicken)", price: 240, ingredients: "8 pcs tender crispy chicken glazed in zesty honey-lemon sauce.", image: px(12916862) },
  { id: 63, name: "Mongolian Chicken", category: "Sauce & Toss (Chicken)", price: 230, ingredients: "Sliced chicken wok-seared with scallions in savory sweet-soy Mongolian glaze.", image: px(2365946) },
  { id: 64, name: "Green Chilli Chicken Dry (8 pcs)", category: "Sauce & Toss (Chicken)", price: 230, ingredients: "8 pcs chicken cubes tossed dry with spicy green chillies, garlic & herbs.", image: px(34217298) },
  { id: 65, name: "Chicken Chatpata", category: "Sauce & Toss (Chicken)", price: 240, ingredients: "Tangy, zesty spiced chicken starter tossed with chaat masala & fresh herbs.", image: px(36895285) },
  { id: 66, name: "Shanghai Chicken (8 pcs)", category: "Sauce & Toss (Chicken)", price: 230, ingredients: "8 pcs crispy chicken tossed in aromatic Shanghai-style sweet & spicy sauce.", image: px(36979923) },
  { id: 67, name: "Salt & Pepper Chicken", category: "Sauce & Toss (Chicken)", price: 230, ingredients: "Crunchy wok-tossed chicken seasoned with crushed pepper, garlic & spring onion.", image: px(33254639) },
  { id: 68, name: "BBQ Chicken Wings (8 pcs)", category: "Sauce & Toss (Chicken)", price: 220, ingredients: "8 pcs juicy chicken wings glazed in rich smoky barbecue sauce.", image: px(31228744) },
  { id: 69, name: "Kung Pao Chicken (8 pcs)", category: "Sauce & Toss (Chicken)", price: 230, ingredients: "8 pcs diced chicken tossed with dry red chillies, peppers & roasted peanuts.", image: px(30700607) },
  { id: 70, name: "Crispy Chicken", category: "Sauce & Toss (Chicken)", price: 210, ingredients: "Golden crunchy shredded chicken tossed in sweet & spicy house seasoning.", image: px(33068077) },
  { id: 71, name: "Drums of Heaven (6 pcs)", category: "Sauce & Toss (Chicken)", price: 210, ingredients: "6 pcs crispy chicken lollipops tossed in tangy garlic-chilli glaze.", image: px(29631422) },
  { id: 72, name: "Hungarian Lollipop (6 pcs)", category: "Sauce & Toss (Chicken)", price: 220, ingredients: "6 pcs spiced chicken lollipops coated in rich paprika-pepper sauce.", image: px(6941026) },

  // CHEF SPECIAL (1 unique image)
  { id: 73, name: "Japanese Style Chicken Teriyaki", category: "Chef Special", price: 320, ingredients: "Chef special tender grilled chicken glazed in authentic sweet-savory teriyaki sauce.", image: px(28442544) },

  // GRAVY ITEM — CHICKEN (BONELESS) (8 unique images)
  { id: 74, name: "Chilli Chicken (8 pcs)", category: "Chicken Gravy", price: 200, ingredients: "8 pcs boneless chicken simmered in classic spicy soy-chilli gravy.", image: px(29684985) },
  { id: 75, name: "Chicken Manchurian (8 pcs)", category: "Chicken Gravy", price: 210, ingredients: "8 pcs tender chicken in savory ginger-garlic & coriander Manchurian gravy.", image: px(36430167) },
  { id: 76, name: "Garlic Chicken (8 pcs)", category: "Chicken Gravy", price: 220, ingredients: "8 pcs boneless chicken cooked in rich roasted garlic brown gravy.", image: px(33795587) },
  { id: 77, name: "Hot Garlic Chicken (8 pcs)", category: "Chicken Gravy", price: 220, ingredients: "8 pcs boneless chicken in fiery red chilli and garlic gravy.", image: px(41076599) },
  { id: 78, name: "Schezwan Chicken (8 pcs)", category: "Chicken Gravy", price: 220, ingredients: "8 pcs boneless chicken simmered in bold, spicy Schezwan gravy.", image: px(38400477) },
  { id: 79, name: "Sweet & Sour Chicken (8 pcs)", category: "Chicken Gravy", price: 230, ingredients: "8 pcs crispy boneless chicken in tangy sweet & sour pineapple gravy.", image: px(40262820) },
  { id: 80, name: "Hunan Chicken (8 pcs)", category: "Chicken Gravy", price: 240, ingredients: "8 pcs boneless chicken cooked in spicy, smoky Hunan chilli-bean gravy.", image: px(7353487) },
  { id: 81, name: "Green Chilli Chicken (8 pcs)", category: "Chicken Gravy", price: 210, ingredients: "8 pcs boneless chicken simmered in aromatic green chilli & herb gravy.", image: px(8992836) },

  // GRAVY ITEM — FISH (8 unique images)
  { id: 82, name: "Chilli Fish (8 pcs)", category: "Fish Gravy", price: 280, ingredients: "8 pcs boneless fish fillets simmered in classic spicy chilli-soy gravy.", image: px(40565122) },
  { id: 83, name: "Fish Manchurian (8 pcs)", category: "Fish Gravy", price: 290, ingredients: "8 pcs tender fish in savory ginger-garlic Manchurian gravy.", image: px(36694551) },
  { id: 84, name: "Garlic Fish (8 pcs)", category: "Fish Gravy", price: 290, ingredients: "8 pcs fish fillets cooked in aromatic roasted garlic gravy.", image: px(38492326) },
  { id: 85, name: "Hot Garlic Fish (8 pcs)", category: "Fish Gravy", price: 290, ingredients: "8 pcs boneless fish in spicy red chilli & garlic sauce gravy.", image: px(17321130) },
  { id: 86, name: "Schezwan Fish (8 pcs)", category: "Fish Gravy", price: 290, ingredients: "8 pcs boneless fish simmered in fiery Schezwan pepper gravy.", image: px(35532834) },
  { id: 87, name: "Sweet & Sour Fish (8 pcs)", category: "Fish Gravy", price: 300, ingredients: "8 pcs golden fish fillets in tangy sweet & sour sauce gravy.", image: px(19120340) },
  { id: 88, name: "Green Chilli Fish (8 pcs)", category: "Fish Gravy", price: 290, ingredients: "8 pcs boneless fish cooked in fresh green chilli & coriander gravy.", image: px(28446446) },
  { id: 89, name: "Hunan Fish (8 pcs)", category: "Fish Gravy", price: 310, ingredients: "8 pcs boneless fish simmered in bold Hunan-style spicy gravy.", image: px(2213257) },

  // GRAVY ITEM — PANEER (7 unique images)
  { id: 90, name: "Chilli Paneer (8 pcs)", category: "Paneer Gravy", price: 190, ingredients: "8 pcs soft cottage cheese cubes simmered in classic chilli-soy gravy.", image: px(30858402) },
  { id: 91, name: "Paneer Manchurian (8 pcs)", category: "Paneer Gravy", price: 200, ingredients: "8 pcs paneer cubes cooked in savory ginger-garlic Manchurian gravy.", image: px(27313072) },
  { id: 92, name: "Garlic Paneer (8 pcs)", category: "Paneer Gravy", price: 210, ingredients: "8 pcs cottage cheese cubes in rich roasted garlic gravy.", image: px(12737805) },
  { id: 93, name: "Hot Garlic Paneer (8 pcs)", category: "Paneer Gravy", price: 210, ingredients: "8 pcs paneer cubes simmered in spicy red chilli-garlic gravy.", image: us("photo-1631452180519-c014fe946bc7") },
  { id: 94, name: "Schezwan Paneer (8 pcs)", category: "Paneer Gravy", price: 210, ingredients: "8 pcs soft paneer cubes cooked in fiery Schezwan gravy.", image: px(9609842) },
  { id: 95, name: "Sweet & Sour Paneer (8 pcs)", category: "Paneer Gravy", price: 220, ingredients: "8 pcs paneer cubes in tangy sweet & sour vegetable gravy.", image: px(40327621) },
  { id: 96, name: "Green Chilli Paneer (8 pcs)", category: "Paneer Gravy", price: 200, ingredients: "8 pcs cottage cheese simmered in fresh green chilli & herb gravy.", image: px(40674212) },

  // BEVERAGES / WATER (2 unique images)
  { id: 97, name: "Water (500ml)", category: "Beverages", price: 10, ingredients: "Chilled packaged drinking water bottle (500ml).", image: px(11860562) },
  { id: 98, name: "Water (1lt.)", category: "Beverages", price: 20, ingredients: "Chilled packaged drinking water bottle (1 litre).", image: px(28490838) },
];

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://my-food-web-app-backend.onrender.com";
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
        fill="#15803d" font-family="sans-serif" font-weight="700" font-size="24">Food Plaza</text>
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

export async function fetchUserAccountCart(token) {
  try {
    const res = await fetch(CART_API_URL, {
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

export async function saveUserAccountCart(cartObj, token) {
  try {
    await fetch(CART_API_URL, {
      method: "PUT",
      headers: buildAuthHeaders(token),
      credentials: "include",
      body: JSON.stringify({ items: serializeCartObject(cartObj) }),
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