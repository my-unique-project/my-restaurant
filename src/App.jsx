import { useEffect, useRef, useState } from "react";
<<<<<<< HEAD
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
=======
import {
  Routes,
  Route,
  Link,
  NavLink,
  Navigate,
  useLocation,
} from "react-router-dom";
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
import Home from "./Home";
import About from "./About";
import Gallery from "./Gallery";
import Contact from "./Contact";
import Login from "./Login";
import {
<<<<<<< HEAD
  ParticleTransitionProvider,
  ParticleLink,
  ParticleNavLink,
  useParticleTransition,
} from "./ParticlePageTransition";
import {
  MENU_ITEMS,
  API_URL,
  AUTH_LOGOUT_URL,
  FALLBACK_IMG,
  normalizeCartItems,
  fetchAccountSession,
  fetchUserAccountCart,
  saveUserAccountCart,
=======
  MENU_ITEMS,
  API_URL,
  CART_STORAGE_KEY,
  USER_STORAGE_KEY,
  FALLBACK_IMG,
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
  spawnCartFireSparks,
  spawnFoodCardParticles,
} from "./script";

<<<<<<< HEAD
function AppShell() {
  const location = useLocation();
  const { navigateWithParticles, stagePhase } = useParticleTransition();

  // Stored in user account via backend API (zero localStorage usage)
  const [user, setUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [cart, setCart] = useState({});
  const [authNotice, setAuthNotice] = useState("");
  const [pendingItemId, setPendingItemId] = useState(null);
=======
function loadInitialCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    const nextCart = {};
    saved.forEach(({ id, qty }) => {
      const exists = MENU_ITEMS.some((food) => food.id === id);
      if (exists && qty > 0) {
        nextCart[id] = qty;
      }
    });
    return nextCart;
  } catch (err) {
    console.warn("Could not read saved cart:", err);
    return {};
  }
}

function loadInitialUser() {
  try {
    const saved = JSON.parse(localStorage.getItem(USER_STORAGE_KEY) || "null");
    return saved && saved.username ? saved : null;
  } catch {
    return null;
  }
}

export default function App() {
  const location = useLocation();

  const [cart, setCart] = useState(loadInitialCart);
  const [user, setUser] = useState(loadInitialUser);
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f

  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const [removingIds, setRemovingIds] = useState([]);
  const [isClearingCart, setIsClearingCart] = useState(false);

  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderBtnLabel, setOrderBtnLabel] = useState("Placing Order...");
  const [orderModal, setOrderModal] = useState({
    open: false,
    orderId: "",
    summary: "",
  });

  const navRef = useRef(null);
  const menuToggleRef = useRef(null);
  const headerCartBtnRef = useRef(null);
  const headerCartCountRef = useRef(null);
  const igniteTimerRef = useRef(null);
  const removeTimersRef = useRef({});
  const clearTimerRef = useRef(null);
<<<<<<< HEAD
  const userRef = useRef(null);
  const tokenRef = useRef(null);

  useEffect(() => {
    userRef.current = user;
    tokenRef.current = authToken;
  }, [user, authToken]);

  // Restore active account session & saved cart from backend cookie (if supported)
  useEffect(() => {
    let cancelled = false;
    fetchAccountSession().then((session) => {
      if (cancelled || !session) return;
      setUser(session.user);
      setAuthToken(session.token);
      setCart(session.cart || {});
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const persistCartToAccount = (nextCart, overrideUser, overrideToken) => {
    const activeUser = overrideUser ?? userRef.current;
    const activeToken = overrideToken ?? tokenRef.current;
    if (!activeUser) return;
    saveUserAccountCart(nextCart, activeToken, activeUser.id || activeUser._id);
  };

  const handleAuthSuccess = async (userData, token) => {
    const userId = userData?.id || userData?._id;
    setUser(userData);
    setAuthToken(token || null);
    setAuthNotice("");

    // Load saved cart stored on the user's account
    const accountCart =
      (await fetchUserAccountCart(token, userId)) ||
      normalizeCartItems(userData?.cart || []);

    let mergedCart = { ...accountCart };

    // If user clicked "Add" before logging in, add that item now and save to account
    if (pendingItemId) {
      mergedCart[pendingItemId] = (mergedCart[pendingItemId] || 0) + 1;
      setPendingItemId(null);
      persistCartToAccount(mergedCart, userData, token);
    }

    setCart(mergedCart);
  };

  const handleLogout = async () => {
    try {
      await fetch(AUTH_LOGOUT_URL, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // Ignore if backend uses stateless JWT only
    }
    setUser(null);
    setAuthToken(null);
    setCart({});
    setRemovingIds([]);
    setIsClearingCart(false);
    setCartOpen(false);
    setPendingItemId(null);
=======

  const handleAuthSuccess = (userData, token) => {
    setUser(userData);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    if (token) {
      localStorage.setItem("cafe_of_koushik_token_v1", token);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem("cafe_of_koushik_token_v1");
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
  };

  // Clean up animation timers on unmount
  useEffect(() => {
    return () => {
      clearTimeout(igniteTimerRef.current);
      clearTimeout(clearTimerRef.current);
      Object.values(removeTimersRef.current).forEach((timerId) =>
        clearTimeout(timerId)
      );
    };
  }, []);

  // Lock background scroll when drawer or modal is open
  useEffect(() => {
    const isOverlayOpen = cartOpen || orderModal.open;
    document.body.style.overflow = isOverlayOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [cartOpen, orderModal.open]);

<<<<<<< HEAD
=======
  // Save cart to localStorage
  useEffect(() => {
    const payload = Object.entries(cart).map(([id, qty]) => ({
      id: Number(id),
      qty,
    }));
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(payload));
  }, [cart]);

>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
  // Update page title on route change
  useEffect(() => {
    const titles = {
      "/": "Cafe of Koushik — Home",
      "/about": "Cafe of Koushik — About Us",
      "/gallery": "Cafe of Koushik — Gallery",
      "/contact": "Cafe of Koushik — Contact Us",
      "/login": "Cafe of Koushik — Login",
    };
    document.title = titles[location.pathname] || "Cafe of Koushik";
  }, [location.pathname]);

  // Header scroll effect
  useEffect(() => {
    let ticking = false;
    const update = () => {
      setHeaderScrolled(window.scrollY > 12);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll reveal + food card particle burst on route change
  useEffect(() => {
    window.scrollTo(0, 0);

    const revealEls = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            if (entry.target.classList.contains("particle-reveal")) {
              spawnFoodCardParticles(entry.target);
            }
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    revealEls.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [location.pathname]);

  // Close mobile nav and overlays on outside click, resize, and Escape key
  useEffect(() => {
    const handleDocumentClick = (e) => {
      if (
        mobileNavOpen &&
        navRef.current &&
        menuToggleRef.current &&
        !navRef.current.contains(e.target) &&
        !menuToggleRef.current.contains(e.target)
      ) {
        setMobileNavOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth > 900) {
        setMobileNavOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setCartOpen(false);
        setMobileNavOpen(false);
        setOrderModal((prev) => ({ ...prev, open: false }));
      }
    };

    document.addEventListener("click", handleDocumentClick);
    window.addEventListener("resize", handleResize);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("click", handleDocumentClick);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileNavOpen]);

<<<<<<< HEAD
  // Cart item list & live totals
=======
  // Cart item list & live totals (reflecting exits immediately)
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
  const cartEntries = Object.entries(cart)
    .map(([id, qty]) => {
      const item = MENU_ITEMS.find((food) => food.id === Number(id));
      return item ? { item, qty } : null;
    })
    .filter(Boolean);

  const activeEntries = isClearingCart
    ? []
    : cartEntries.filter(({ item }) => !removingIds.includes(item.id));

  const totalQty = activeEntries.reduce((sum, entry) => sum + entry.qty, 0);
  const totalPrice = activeEntries.reduce(
    (sum, entry) => sum + entry.item.price * entry.qty,
    0
  );

  const pulseCartBadge = () => {
    const badge = headerCartCountRef.current;
    if (!badge) return;
    badge.classList.remove("pop");
    void badge.offsetWidth;
    badge.classList.add("pop");
  };

  const triggerCartFire = () => {
    const btn = headerCartBtnRef.current;
    if (!btn) return;

    btn.classList.remove("cart-ignited");
    void btn.offsetWidth;
    btn.classList.add("cart-ignited");

    clearTimeout(igniteTimerRef.current);
    igniteTimerRef.current = setTimeout(() => {
      btn.classList.remove("cart-ignited");
    }, 820);

    spawnCartFireSparks(btn);
  };

<<<<<<< HEAD
  // Block adding to cart unless logged in — redirect to Login page
  const requireLoginForCart = (itemId = null) => {
    setPendingItemId(itemId);
    setAuthNotice("Please log in to add items and save your cart to your account.");
    setMobileNavOpen(false);
    setCartOpen(false);
    navigateWithParticles("/login");
  };

  const addItemToCart = (id) => {
    if (!user) {
      requireLoginForCart(id);
      return;
    }

=======
  const addItemToCart = (id) => {
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
    if (removeTimersRef.current[id]) {
      clearTimeout(removeTimersRef.current[id]);
      delete removeTimersRef.current[id];
      setRemovingIds((prev) => prev.filter((itemId) => itemId !== id));
    }

<<<<<<< HEAD
    setCart((prev) => {
      const next = { ...prev, [id]: (prev[id] || 0) + 1 };
      persistCartToAccount(next);
      return next;
    });
=======
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
    pulseCartBadge();
    triggerCartFire();
  };

  const updateItemQty = (id, delta, withFire = false) => {
<<<<<<< HEAD
    if (!user) {
      requireLoginForCart(delta > 0 ? id : null);
      return;
    }

=======
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
    setCart((prev) => {
      const current = prev[id] || 0;
      const nextQty = current + delta;
      const updated = { ...prev };
      if (nextQty <= 0) {
        delete updated[id];
      } else {
        updated[id] = nextQty;
      }
<<<<<<< HEAD
      persistCartToAccount(updated);
=======
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
      return updated;
    });
    pulseCartBadge();
    if (delta > 0 && withFire) {
      triggerCartFire();
    }
  };

  const removeItemWithAnimation = (id) => {
<<<<<<< HEAD
    if (!user || isClearingCart || removingIds.includes(id)) return;
=======
    if (isClearingCart || removingIds.includes(id)) return;
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f

    setRemovingIds((prev) => [...prev, id]);

    removeTimersRef.current[id] = setTimeout(() => {
      setCart((prev) => {
        const updated = { ...prev };
        delete updated[id];
<<<<<<< HEAD
        persistCartToAccount(updated);
=======
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
        return updated;
      });
      setRemovingIds((prev) => prev.filter((itemId) => itemId !== id));
      delete removeTimersRef.current[id];
    }, 340);
  };

  const handleDrawerQtyChange = (id, delta) => {
<<<<<<< HEAD
    if (!user || isClearingCart || removingIds.includes(id)) return;
=======
    if (isClearingCart || removingIds.includes(id)) return;
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f

    const currentQty = cart[id] || 0;
    if (delta < 0 && currentQty <= 1) {
      removeItemWithAnimation(id);
    } else {
      updateItemQty(id, delta, false);
    }
  };

  const clearCartWithAnimation = () => {
<<<<<<< HEAD
    if (!user || cartEntries.length === 0 || isClearingCart) return;
=======
    if (cartEntries.length === 0 || isClearingCart) return;
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f

    Object.values(removeTimersRef.current).forEach((timerId) =>
      clearTimeout(timerId)
    );
    removeTimersRef.current = {};

    setIsClearingCart(true);

    const totalAnimTime = Math.min(340 + (cartEntries.length - 1) * 55, 620);
    clearTimerRef.current = setTimeout(() => {
      setCart({});
<<<<<<< HEAD
      persistCartToAccount({});
=======
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
      setRemovingIds([]);
      setIsClearingCart(false);
    }, totalAnimTime);
  };

  const placeOrder = async () => {
<<<<<<< HEAD
    if (!user) {
      requireLoginForCart();
      return;
    }

=======
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
    if (activeEntries.length === 0 || isPlacingOrder) return;

    const orderItems = activeEntries.map(({ item, qty }) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      qty,
    }));

    setIsPlacingOrder(true);
    setOrderBtnLabel("Placing Order...");

    const slowOrderTimer = setTimeout(() => {
<<<<<<< HEAD
      setOrderBtnLabel("It will take some time...");
    }, 3000);

    try {
      const headers = { "Content-Type": "application/json" };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await fetch(API_URL, {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify({
          items: orderItems,
          totalPrice,
          userId: user?.id || user?._id,
=======
      setOrderBtnLabel("It Will Take Some Time");
    }, 3000);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: orderItems,
          totalPrice,
          userId: user?.id,
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
        }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }

      const data = await response.json();

      setCartOpen(false);
      setOrderModal({
        open: true,
        orderId: `Order ${data.orderId}`,
        summary: `${totalQty} ${
          totalQty === 1 ? "item" : "items"
        } · Total ₹${totalPrice}. Your meal is being prepared.`,
      });
      setCart({});
<<<<<<< HEAD
      persistCartToAccount({});
=======
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
      setRemovingIds([]);
      setIsClearingCart(false);
    } catch (error) {
      console.error("Failed to place order:", error);
      alert("Could not connect to the order server. Please try again shortly.");
    } finally {
      clearTimeout(slowOrderTimer);
      setIsPlacingOrder(false);
    }
  };

  const navLinkClass = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

<<<<<<< HEAD
  const mainStageClass =
    stagePhase === "dispersing"
      ? "page-transition-stage is-dispersing"
      : stagePhase === "reassembling"
      ? "page-transition-stage is-reassembling"
      : "page-transition-stage";

=======
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
  return (
    <>
      <header
        className={`site-header${headerScrolled ? " scrolled" : ""}`}
        id="siteHeader"
      >
        <div className="container header-inner">
          <div className="header-left">
<<<<<<< HEAD
            <ParticleLink
              to="/"
              className="brand"
              onClick={() => setMobileNavOpen(false)}
            >
              <span className="brand-logo-wrap" aria-hidden="true">
                <svg
                  className="brand-cup-icon"
                  viewBox="0 0 28 28"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M9.5 6.8C9.5 5.4 10.6 4.7 10.6 3.5"
                    stroke="#16a34a"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M13.5 6.2C13.5 4.8 14.6 4.1 14.6 2.9"
                    stroke="#15803d"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M5.5 10.5H19.5V16.2C19.5 19.8 16.6 22.5 12.5 22.5C8.4 22.5 5.5 19.8 5.5 16.2V10.5Z"
                    fill="#15803d"
                  />
                  <path
                    d="M19.5 12H21.2C22.7 12 23.8 13.1 23.8 14.6C23.8 16.1 22.7 17.2 21.2 17.2H19.5"
                    stroke="#14532d"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M4.5 24.5H20.5"
                    stroke="#14532d"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M10.2 15.6C11.4 13.8 13.8 13.6 15.2 14.4C14.8 16.3 13 17.8 10.2 15.6Z"
                    fill="#bbf7d0"
                  />
                </svg>
                <span className="brand-dot"></span>
              </span>
              <span className="brand-text">Cafe of Koushik</span>
              <span className="brand-leaf" aria-hidden="true">
                🌿
              </span>
            </ParticleLink>
=======
            <Link to="/" className="brand">
              <span className="brand-dot" aria-hidden="true"></span>
              <span className="brand-text">Cafe of Koushik</span>
            </Link>
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
          </div>

          <nav
            ref={navRef}
            className={`nav${mobileNavOpen ? " open" : ""}`}
            id="mainNav"
            aria-label="Main Navigation"
          >
<<<<<<< HEAD
            <ParticleNavLink
=======
            <NavLink
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
              to="/"
              end
              className={navLinkClass}
              onClick={() => setMobileNavOpen(false)}
            >
              Home
<<<<<<< HEAD
            </ParticleNavLink>
            <ParticleNavLink
=======
            </NavLink>
            <NavLink
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
              to="/about"
              className={navLinkClass}
              onClick={() => setMobileNavOpen(false)}
            >
              About Us
<<<<<<< HEAD
            </ParticleNavLink>
            <ParticleNavLink
=======
            </NavLink>
            <NavLink
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
              to="/gallery"
              className={navLinkClass}
              onClick={() => setMobileNavOpen(false)}
            >
              Gallery
<<<<<<< HEAD
            </ParticleNavLink>
            <ParticleNavLink
=======
            </NavLink>
            <NavLink
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
              to="/contact"
              className={navLinkClass}
              onClick={() => setMobileNavOpen(false)}
            >
              Contact Us
<<<<<<< HEAD
            </ParticleNavLink>
          </nav>

          <div className="header-right">
            <ParticleNavLink
=======
            </NavLink>
          </nav>

          <div className="header-right">
            <NavLink
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
              to="/login"
              className={({ isActive }) =>
                isActive ? "header-auth-btn active" : "header-auth-btn"
              }
<<<<<<< HEAD
              onClick={() => {
                setAuthNotice("");
                setMobileNavOpen(false);
              }}
            >
              <svg
                className="auth-user-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4.5 20c1.4-3.6 4.4-5.2 7.5-5.2s6.1 1.6 7.5 5.2" />
              </svg>
              <span className="auth-btn-text">
                {user ? user.username : "Login"}
              </span>
            </ParticleNavLink>
=======
              onClick={() => setMobileNavOpen(false)}
            >
              {user ? user.username : "Login"}
            </NavLink>
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f

            <button
              ref={headerCartBtnRef}
              type="button"
              className="header-cart-btn"
              id="headerCartBtn"
<<<<<<< HEAD
              aria-label={`Open shopping cart (${totalQty} items)`}
              onClick={() => {
                setMobileNavOpen(false);
                if (!user) {
                  requireLoginForCart();
                  return;
                }
=======
              aria-label="Open shopping cart"
              onClick={() => {
                setMobileNavOpen(false);
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
                setCartOpen(true);
              }}
            >
              <svg
                className="cart-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="9" cy="20" r="1.5"></circle>
                <circle cx="18" cy="20" r="1.5"></circle>
                <path d="M2 3h3l2.4 11.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.5L22 7H6"></path>
              </svg>
<<<<<<< HEAD
=======
              <span className="cart-btn-label">Cart</span>
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
              <span
                className="cart-badge"
                id="headerCartCount"
                ref={headerCartCountRef}
              >
                {totalQty}
              </span>
<<<<<<< HEAD
=======
              <span className="cart-btn-total" id="headerCartTotal">
                ₹{totalPrice}
              </span>
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
            </button>

            <button
              ref={menuToggleRef}
              type="button"
              className={`menu-toggle${mobileNavOpen ? " open" : ""}`}
              id="menuToggle"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileNavOpen}
              aria-controls="mainNav"
              onClick={(e) => {
                e.stopPropagation();
                setMobileNavOpen((prev) => !prev);
              }}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>

<<<<<<< HEAD
      <main className={mainStageClass}>
=======
      <main>
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
        <Routes>
          <Route
            path="/"
            element={
              <Home
                cart={cart}
                onAddItem={addItemToCart}
                onUpdateQty={updateItemQty}
              />
            }
          />
          <Route path="/about" element={<About />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/login"
            element={
              <Login
                user={user}
<<<<<<< HEAD
                authNotice={authNotice}
                onClearNotice={() => setAuthNotice("")}
=======
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
                onAuthSuccess={handleAuthSuccess}
                onLogout={handleLogout}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
<<<<<<< HEAD
          <div className="footer-brand">Cafe of Koushik 🌿</div>
          <div className="footer-links">
            <ParticleLink to="/">Home</ParticleLink>
            <ParticleLink to="/about">About Us</ParticleLink>
            <ParticleLink to="/gallery">Gallery</ParticleLink>
            <ParticleLink to="/contact">Contact Us</ParticleLink>
=======
          <div className="footer-brand">Cafe of Koushik</div>
          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/about">About Us</Link>
            <Link to="/gallery">Gallery</Link>
            <Link to="/contact">Contact Us</Link>
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
          </div>
          <div className="footer-meta">
            <p className="footer-copy">
              &copy; 2026 Cafe of Koushik. All rights reserved.
            </p>
            <p className="footer-credit">Developed by Koushik Ghosh</p>
          </div>
        </div>
      </footer>

      {/* Shared Right-Side Cart Drawer */}
      <div
        className={`cart-drawer-backdrop${cartOpen ? " open" : ""}`}
        id="cartDrawerBackdrop"
        aria-hidden={!cartOpen}
        onClick={(e) => {
          if (e.target === e.currentTarget) setCartOpen(false);
        }}
      >
        <aside
          className="cart-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Cart"
        >
          <div className="cart-header">
            <div className="cart-title-group">
              <h2 className="cart-title">Your Cart</h2>
              <span className="cart-badge" id="drawerCartCount">
                {totalQty}
              </span>
            </div>
            <div className="cart-header-actions">
              <button
                type="button"
                className="cart-clear-btn"
                id="clearCartBtn"
                disabled={cartEntries.length === 0 || isClearingCart}
                onClick={clearCartWithAnimation}
              >
                Clear
              </button>
              <button
                type="button"
                className="cart-close-btn"
                id="closeCartBtn"
                aria-label="Close cart"
                onClick={() => setCartOpen(false)}
              >
                &times;
              </button>
            </div>
          </div>

          <ul className="cart-items" id="cartItemsList">
            {cartEntries.length === 0 ? (
              <li className="cart-empty cart-empty-enter">
                <p>Your cart is empty.</p>
<<<<<<< HEAD
                <ParticleLink to="/" onClick={() => setCartOpen(false)}>
                  Browse Menu &rarr;
                </ParticleLink>
=======
                <Link to="/" onClick={() => setCartOpen(false)}>
                  Browse Menu &rarr;
                </Link>
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
              </li>
            ) : (
              cartEntries.map(({ item, qty }, index) => {
                const isRemoving = removingIds.includes(item.id);
                const rowClass = [
                  "cart-item-row",
                  isRemoving ? "is-removing" : "",
                  isClearingCart ? "is-clearing" : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <li
                    key={item.id}
                    className={rowClass}
                    style={
                      isClearingCart
                        ? { "--exit-delay": `${index * 55}ms` }
                        : undefined
                    }
                  >
                    <div className="cart-item-collapse">
                      <div className="cart-item">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="cart-item-thumb"
                          decoding="async"
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMG;
                          }}
                        />
                        <div className="cart-item-info">
                          <div className="cart-item-name">{item.name}</div>
                          <div className="cart-item-price">
                            ₹{item.price * qty}
                          </div>
                        </div>
                        <div className="cart-item-controls">
                          <div className="qty-group">
                            <button
                              type="button"
                              className="qty-btn"
                              aria-label="Decrease quantity"
                              disabled={isRemoving || isClearingCart}
                              onClick={() => handleDrawerQtyChange(item.id, -1)}
                            >
                              −
                            </button>
                            <span className="qty-val">{qty}</span>
                            <button
                              type="button"
                              className="qty-btn"
                              aria-label="Increase quantity"
                              disabled={isRemoving || isClearingCart}
                              onClick={() => handleDrawerQtyChange(item.id, 1)}
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            className="remove-btn"
                            disabled={isRemoving || isClearingCart}
                            onClick={() => removeItemWithAnimation(item.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })
            )}
          </ul>

          <div className="cart-footer">
            <div className="cart-total-row">
              <span>Total</span>
              <span id="drawerCartTotal">₹{totalPrice}</span>
            </div>
            <button
              type="button"
              className={`btn-primary${isPlacingOrder ? " is-loading" : ""}`}
              id="placeOrderBtn"
              disabled={activeEntries.length === 0 || isPlacingOrder}
              aria-busy={isPlacingOrder || undefined}
              onClick={placeOrder}
            >
              {isPlacingOrder ? (
                <>
                  <span className="btn-spinner" aria-hidden="true"></span>
                  <span className="btn-label">{orderBtnLabel}</span>
                </>
              ) : (
                "Place Order"
              )}
            </button>
          </div>
        </aside>
      </div>

      {/* Order Confirmation Modal */}
      <div
        className={`modal-backdrop${orderModal.open ? " open" : ""}`}
        id="orderModal"
        aria-hidden={!orderModal.open}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setOrderModal((prev) => ({ ...prev, open: false }));
          }
        }}
      >
        <div
          className="modal-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modalTitle"
        >
          <div className="checkmark-wrap">
            <svg
              className="checkmark-svg"
              viewBox="0 0 52 52"
              aria-hidden="true"
            >
              <circle
                className="checkmark-circle"
                cx="26"
                cy="26"
                r="24"
                fill="none"
              />
              <path
                className="checkmark-check"
                fill="none"
                d="M15 27l7 7 15-15"
              />
            </svg>
          </div>
          <h3 id="modalTitle">Order Confirmed</h3>
          <p className="modal-order-id" id="modalOrderId">
            {orderModal.orderId}
          </p>
          <p className="modal-summary" id="modalSummary">
            {orderModal.summary}
          </p>
          <button
            type="button"
            className="btn-primary"
            id="modalCloseBtn"
            onClick={() => setOrderModal((prev) => ({ ...prev, open: false }))}
          >
            Done
          </button>
        </div>
      </div>
    </>
  );
<<<<<<< HEAD
}

export default function App() {
  return (
    <ParticleTransitionProvider>
      <AppShell />
    </ParticleTransitionProvider>
  );
=======
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
}