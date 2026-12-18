import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Home from "./Home";
import About from "./About";
import Gallery from "./Gallery";
import Contact from "./Contact";
import Login from "./Login";
import OrderHistory from "./OrderHistory";
import Settings from "./Settings";
import logoImg from "./logo.png";
import {
  BlurTransitionProvider,
  BlurLink,
  BlurNavLink,
  useBlurTransition,
} from "./BlurPageTransition";
import {
  MENU_ITEMS,
  API_URL,
  AUTH_LOGOUT_URL,
  FALLBACK_IMG,
  normalizeCartItems,
  fetchAccountSession,
  fetchUserAccountCart,
  saveUserAccountCart,
  fetchUserOrders,
  spawnCartFireSparks,
} from "./script";

const DESKTOP_NAV_ITEMS = [
  { to: "/", label: "Home", end: true },
  { to: "/gallery", label: "Gallery", end: false },
  { to: "/contact", label: "Contact Us", end: false },
  { to: "/about", label: "About Us", end: false },
];

function getDesktopActiveRoute(pathname) {
  if (pathname === "/") return "/";
  if (pathname.startsWith("/gallery")) return "/gallery";
  if (pathname.startsWith("/contact")) return "/contact";
  if (pathname.startsWith("/about")) return "/about";
  return null;
}

function getInitialTheme() {
  try {
    const saved =
      localStorage.getItem("food-plaza-theme") ||
      localStorage.getItem("cafe-gemini-theme") ||
      localStorage.getItem("cafe-koushik-theme");
    if (saved === "dark" || saved === "light") return saved;
    if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) return "dark";
  } catch {}
  return "light";
}

function AppShell() {
  const location = useLocation();
  const { navigateWithBlur, stagePhase, pendingPath } = useBlurTransition();

  const [theme, setTheme] = useState(getInitialTheme);
  const [userLocation, setUserLocation] = useState("");
  const [locationStatus, setLocationStatus] = useState("idle");
  const [user, setUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [cart, setCart] = useState({});
  const [authNotice, setAuthNotice] = useState("");
  const [pendingItemId, setPendingItemId] = useState(null);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");

  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [removingIds, setRemovingIds] = useState([]);
  const [isClearingCart, setIsClearingCart] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderBtnLabel, setOrderBtnLabel] = useState("Placing Order...");
  const [orderModal, setOrderModal] = useState({ open: false, orderId: "", summary: "" });

  const desktopNavRef = useRef(null);
  const desktopLinkRefs = useRef({});
  const navPillReadyRef = useRef(false);
  const [navPill, setNavPill] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    visible: false,
    animate: false,
  });

  const navRef = useRef(null);
  const menuToggleRef = useRef(null);
  const headerCartBtnRef = useRef(null);
  const headerCartCountRef = useRef(null);
  const mobileCartBtnRef = useRef(null);
  const mobileCartCountRef = useRef(null);
  const igniteTimerRef = useRef(null);
  const removeTimersRef = useRef({});
  const clearTimerRef = useRef(null);
  const userRef = useRef(null);
  const tokenRef = useRef(null);

  const activeDesktopRoute = getDesktopActiveRoute(pendingPath || location.pathname);

  const updateNavPill = useCallback(
    (shouldAnimate) => {
      const navEl = desktopNavRef.current;
      const activeEl = activeDesktopRoute
        ? desktopLinkRefs.current[activeDesktopRoute]
        : null;

      if (!navEl || !activeEl || navEl.offsetParent === null) {
        navPillReadyRef.current = false;
        setNavPill((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }

      setNavPill({
        left: activeEl.offsetLeft,
        top: activeEl.offsetTop,
        width: activeEl.offsetWidth,
        height: activeEl.offsetHeight,
        visible: true,
        animate: shouldAnimate && navPillReadyRef.current,
      });
      navPillReadyRef.current = true;
    },
    [activeDesktopRoute]
  );

  useLayoutEffect(() => {
    updateNavPill(true);
  }, [updateNavPill]);

  useEffect(() => {
    const handleResize = () => updateNavPill(false);
    window.addEventListener("resize", handleResize);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) updateNavPill(false);
    });
    return () => {
      cancelled = true;
      window.removeEventListener("resize", handleResize);
    };
  }, [updateNavPill]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("food-plaza-theme", theme); } catch {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0d1a14" : "#15803d");
  }, [theme]);

  const requestUserLocation = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setLocationStatus("denied");
      return;
    }
    setLocationStatus("loading");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          const data = await res.json();
          const place =
            data.locality ||
            data.city ||
            data.principalSubdivision ||
            "Your Location";
          setUserLocation(place);
          setLocationStatus("granted");
        } catch {
          setUserLocation(`${latitude.toFixed(2)}, ${longitude.toFixed(2)}`);
          setLocationStatus("granted");
        }
      },
      () => {
        setUserLocation("");
        setLocationStatus("denied");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }, []);

  useEffect(() => {
    requestUserLocation();
  }, [requestUserLocation]);

  useEffect(() => {
    userRef.current = user;
    tokenRef.current = authToken;
  }, [user, authToken]);

  const loadOrderHistory = useCallback(async (overrideToken) => {
    const activeToken = overrideToken ?? tokenRef.current;
    if (!userRef.current && !overrideToken) return;
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const data = await fetchUserOrders(activeToken);
      setOrders(data.orders || []);
    } catch {
      setOrdersError("Could not load order history right now. Please try again.");
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  const refreshOrderHistory = useCallback(() => {
    loadOrderHistory();
  }, [loadOrderHistory]);

  useEffect(() => {
    let cancelled = false;
    fetchAccountSession().then((session) => {
      if (cancelled || !session) return;
      userRef.current = session.user;
      tokenRef.current = session.token;
      setUser(session.user);
      setAuthToken(session.token);
      setCart(session.cart || {});
      loadOrderHistory(session.token);
    });
    return () => { cancelled = true; };
  }, [loadOrderHistory]);

  const persistCartToAccount = (nextCart, overrideUser, overrideToken) => {
    const activeUser = overrideUser ?? userRef.current;
    const activeToken = overrideToken ?? tokenRef.current;
    if (!activeUser) return;
    saveUserAccountCart(nextCart, activeToken);
  };

  const handleAuthSuccess = async (userData, token) => {
    userRef.current = userData;
    tokenRef.current = token || null;
    setUser(userData);
    setAuthToken(token || null);
    setAuthNotice("");

    const accountCart =
      (await fetchUserAccountCart(token)) || normalizeCartItems(userData?.cart || []);
    const mergedCart = { ...accountCart };

    if (pendingItemId) {
      mergedCart[pendingItemId] = (mergedCart[pendingItemId] || 0) + 1;
      setPendingItemId(null);
      persistCartToAccount(mergedCart, userData, token);
    }
    setCart(mergedCart);
    loadOrderHistory(token);
  };

  const handleLogout = async () => {
    try { await fetch(AUTH_LOGOUT_URL, { method: "POST", credentials: "include" }); } catch {}
    userRef.current = null;
    tokenRef.current = null;
    setUser(null);
    setAuthToken(null);
    setCart({});
    setOrders([]);
    setOrdersError("");
    setRemovingIds([]);
    setIsClearingCart(false);
    setCartOpen(false);
    setPendingItemId(null);
  };

  useEffect(() => {
    return () => {
      clearTimeout(igniteTimerRef.current);
      clearTimeout(clearTimerRef.current);
      Object.values(removeTimersRef.current).forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = cartOpen || orderModal.open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [cartOpen, orderModal.open]);

  useEffect(() => {
    const titles = {
      "/": "Food Plaza — Home",
      "/about": "Food Plaza — About Us",
      "/gallery": "Food Plaza — Gallery",
      "/orders": "Food Plaza — Order History",
      "/contact": "Food Plaza — Contact Us",
      "/settings": "Food Plaza — Setting",
      "/login": "Food Plaza — Login",
    };
    document.title = titles[location.pathname] || "Food Plaza";
  }, [location.pathname]);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setHeaderScrolled(window.scrollY > 12);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    setHeaderScrolled(window.scrollY > 12);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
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
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -8px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname]);

  useEffect(() => {
    const onDocClick = (e) => {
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
    const onKey = (e) => {
      if (e.key === "Escape") {
        setCartOpen(false);
        setMobileNavOpen(false);
        setOrderModal((p) => ({ ...p, open: false }));
      }
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileNavOpen]);

  const cartEntries = Object.entries(cart)
    .map(([id, qty]) => {
      const item = MENU_ITEMS.find((food) => food.id === Number(id));
      return item ? { item, qty } : null;
    })
    .filter(Boolean);

  const activeEntries = isClearingCart
    ? []
    : cartEntries.filter(({ item }) => !removingIds.includes(item.id));

  const totalQty = activeEntries.reduce((sum, e) => sum + e.qty, 0);
  const totalPrice = activeEntries.reduce((sum, e) => sum + e.item.price * e.qty, 0);
  const hasCartItems = totalQty > 0;

  const pulseCartBadge = () => {
    [headerCartCountRef.current, mobileCartCountRef.current].forEach((badge) => {
      if (!badge) return;
      badge.classList.remove("pop");
      void badge.offsetWidth;
      badge.classList.add("pop");
    });
  };

  const triggerCartFire = () => {
    requestAnimationFrame(() => {
      const btn = window.innerWidth <= 680 ? mobileCartBtnRef.current : headerCartBtnRef.current;
      if (!btn) return;
      btn.classList.remove("cart-ignited");
      void btn.offsetWidth;
      btn.classList.add("cart-ignited");
      clearTimeout(igniteTimerRef.current);
      igniteTimerRef.current = setTimeout(() => btn.classList.remove("cart-ignited"), 820);
      spawnCartFireSparks(btn);
    });
  };

  const requireLoginForCart = (itemId = null) => {
    setPendingItemId(itemId);
    setAuthNotice("Please log in to add items and save your cart to your account.");
    setMobileNavOpen(false);
    setCartOpen(false);
    navigateWithBlur("/login");
  };

  const addItemToCart = (id) => {
    if (!user) return requireLoginForCart(id);
    if (removeTimersRef.current[id]) {
      clearTimeout(removeTimersRef.current[id]);
      delete removeTimersRef.current[id];
      setRemovingIds((prev) => prev.filter((itemId) => itemId !== id));
    }
    setCart((prev) => {
      const next = { ...prev, [id]: (prev[id] || 0) + 1 };
      persistCartToAccount(next);
      return next;
    });
    pulseCartBadge();
    triggerCartFire();
  };

  const updateItemQty = (id, delta, withFire = false) => {
    if (!user) return requireLoginForCart(delta > 0 ? id : null);
    setCart((prev) => {
      const nextQty = (prev[id] || 0) + delta;
      const updated = { ...prev };
      if (nextQty <= 0) delete updated[id];
      else updated[id] = nextQty;
      persistCartToAccount(updated);
      return updated;
    });
    pulseCartBadge();
    if (delta > 0 && withFire) triggerCartFire();
  };

  const removeItemWithAnimation = (id) => {
    if (!user || isClearingCart || removingIds.includes(id)) return;
    setRemovingIds((prev) => [...prev, id]);
    removeTimersRef.current[id] = setTimeout(() => {
      setCart((prev) => {
        const updated = { ...prev };
        delete updated[id];
        persistCartToAccount(updated);
        return updated;
      });
      setRemovingIds((prev) => prev.filter((itemId) => itemId !== id));
      delete removeTimersRef.current[id];
    }, 340);
  };

  const handleDrawerQtyChange = (id, delta) => {
    if (!user || isClearingCart || removingIds.includes(id)) return;
    if (delta < 0 && (cart[id] || 0) <= 1) removeItemWithAnimation(id);
    else updateItemQty(id, delta, false);
  };

  const clearCartWithAnimation = () => {
    if (!user || cartEntries.length === 0 || isClearingCart) return;
    Object.values(removeTimersRef.current).forEach(clearTimeout);
    removeTimersRef.current = {};
    setIsClearingCart(true);
    clearTimerRef.current = setTimeout(() => {
      setCart({});
      persistCartToAccount({});
      setRemovingIds([]);
      setIsClearingCart(false);
    }, Math.min(340 + (cartEntries.length - 1) * 55, 620));
  };

  const placeOrder = async () => {
    if (!user) return requireLoginForCart();
    if (activeEntries.length === 0 || isPlacingOrder) return;

    const orderItems = activeEntries.map(({ item, qty }) => ({
      id: item.id,
      qty,
    }));

    setIsPlacingOrder(true);
    setOrderBtnLabel("Placing Order...");
    const slowTimer = setTimeout(() => setOrderBtnLabel("It will take some time..."), 3000);

    try {
      const headers = { "Content-Type": "application/json" };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch(API_URL, {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify({ items: orderItems }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || `Status ${res.status}`);

      if (data.order) setOrders((prev) => [data.order, ...prev]);
      else loadOrderHistory();

      const finalTotal = data.order?.totalPrice ?? totalPrice;

      setCartOpen(false);
      setOrderModal({
        open: true,
        orderId: `Order ${data.orderId}`,
        summary: `${totalQty} ${totalQty === 1 ? "item" : "items"} · Free Delivery ₹0 · Total ₹${finalTotal}. Your meal is being prepared.`,
      });
      setCart({});
      persistCartToAccount({});
      setRemovingIds([]);
      setIsClearingCart(false);
    } catch (error) {
      console.error("Failed to place order:", error);
      alert(error.message || "Could not connect to the order server. Please try again shortly.");
    } finally {
      clearTimeout(slowTimer);
      setIsPlacingOrder(false);
    }
  };

  const navLinkClass = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");

  const stageClass =
    stagePhase === "exiting"
      ? " is-stage-exiting"
      : stagePhase === "entering"
      ? " is-stage-entering"
      : " is-stage-visible";

  return (
    <>
      <header className={`site-header${headerScrolled ? " scrolled" : ""}`} id="siteHeader">
        <div className="container header-inner">
          <div className="header-left">
            <BlurLink
              to="/"
              className="brand brand-logo-only"
              aria-label="Food Plaza Home"
              onClick={() => setMobileNavOpen(false)}
            >
              <img
                src={logoImg}
                alt="Food Plaza"
                className="brand-logo-img"
              />
            </BlurLink>
          </div>

          <nav ref={desktopNavRef} className="desktop-nav" aria-label="Main Navigation">
            <span
              className={`nav-sliding-pill${navPill.visible ? " is-visible" : ""}${
                navPill.animate ? " is-animated" : ""
              }`}
              style={{
                width: `${navPill.width}px`,
                height: `${navPill.height}px`,
                transform: `translate3d(${navPill.left}px, ${navPill.top}px, 0)`,
              }}
              aria-hidden="true"
            />
            {DESKTOP_NAV_ITEMS.map(({ to, label, end }) => (
              <BlurNavLink
                key={to}
                to={to}
                end={end}
                linkRef={(el) => {
                  desktopLinkRefs.current[to] = el;
                }}
                className={activeDesktopRoute === to ? "nav-link active" : "nav-link"}
                onClick={() => setMobileNavOpen(false)}
              >
                {label}
              </BlurNavLink>
            ))}
          </nav>

          <div className="header-right">
            <button
              type="button"
              className={`header-location-pill${locationStatus === "granted" ? " is-active" : ""}`}
              onClick={requestUserLocation}
              title={userLocation ? `Current location: ${userLocation}` : "Allow location"}
              aria-label={userLocation ? `Current location: ${userLocation}` : "Allow location"}
            >
              <svg className="location-pin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 1 1 13 0c0 5.2-6.5 11-6.5 11Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <span className="header-location-text">
                {locationStatus === "loading"
                  ? "Locating..."
                  : userLocation || "Allow Location"}
              </span>
            </button>

            <button
              ref={headerCartBtnRef}
              type="button"
              className={`header-cart-btn${hasCartItems ? " is-visible" : ""}`}
              id="headerCartBtn"
              aria-label={`Open shopping cart (${totalQty} items)`}
              aria-hidden={!hasCartItems}
              tabIndex={hasCartItems ? 0 : -1}
              onClick={() => {
                setMobileNavOpen(false);
                if (!user) return requireLoginForCart();
                setCartOpen(true);
              }}
            >
              <svg className="cart-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="20" r="1.5" />
                <circle cx="18" cy="20" r="1.5" />
                <path d="M2 3h3l2.4 11.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.5L22 7H6" />
              </svg>
              <span className="cart-badge" id="headerCartCount" ref={headerCartCountRef}>{totalQty}</span>
            </button>

            <button
              ref={menuToggleRef}
              type="button"
              className={`menu-toggle${mobileNavOpen ? " open" : ""}`}
              id="menuToggle"
              aria-label="Toggle menu"
              aria-expanded={mobileNavOpen}
              onClick={(e) => { e.stopPropagation(); setMobileNavOpen((p) => !p); }}
            >
              <span></span><span></span><span></span>
            </button>
          </div>

          <div
            ref={navRef}
            className={`header-dropdown${mobileNavOpen ? " open" : ""}`}
            id="mainNav"
            aria-label="Account and Menu Dropdown"
          >
            <BlurLink
              to="/login"
              className={`dropdown-account-card${user ? " is-logged-in" : ""}`}
              onClick={() => { setAuthNotice(""); setMobileNavOpen(false); }}
            >
              <span className="dropdown-avatar" aria-hidden="true">
                {user ? (
                  user.username?.charAt(0).toUpperCase() || "U"
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4.5 20c1.4-3.6 4.4-5.2 7.5-5.2s6.1 1.6 7.5 5.2" />
                  </svg>
                )}
              </span>
              <span className="dropdown-account-meta">
                <span className="dropdown-account-label">
                  {user ? "My Account" : "Welcome"}
                </span>
                <span className="dropdown-account-name">
                  {user ? user.username : "Login / Sign Up"}
                </span>
                <span className="dropdown-account-sub">
                  {user ? user.email : "Sign in to save cart & orders"}
                </span>
              </span>
            </BlurLink>

            <div className="dropdown-section">
              <BlurNavLink to="/settings" className={navLinkClass} onClick={() => setMobileNavOpen(false)}>
                <span>Setting</span>
              </BlurNavLink>
              <BlurNavLink to="/orders" className={navLinkClass} onClick={() => setMobileNavOpen(false)}>
                <span>Order History</span>
              </BlurNavLink>
            </div>

            <div className="dropdown-section dropdown-mobile-links">
              <BlurNavLink to="/" end className={navLinkClass} onClick={() => setMobileNavOpen(false)}>Home</BlurNavLink>
              <BlurNavLink to="/gallery" className={navLinkClass} onClick={() => setMobileNavOpen(false)}>Gallery</BlurNavLink>
              <BlurNavLink to="/contact" className={navLinkClass} onClick={() => setMobileNavOpen(false)}>Contact Us</BlurNavLink>
              <BlurNavLink to="/about" className={navLinkClass} onClick={() => setMobileNavOpen(false)}>About Us</BlurNavLink>
            </div>
          </div>
        </div>
      </header>

      <main className={`page-transition-stage${stageClass}`}>
        <Routes>
          <Route path="/" element={<Home cart={cart} onAddItem={addItemToCart} onUpdateQty={updateItemQty} />} />
          <Route path="/about" element={<About />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route
            path="/orders"
            element={
              <OrderHistory
                user={user}
                orders={orders}
                loading={ordersLoading}
                error={ordersError}
                onRefresh={refreshOrderHistory}
              />
            }
          />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/settings"
            element={
              <Settings
                theme={theme}
                onToggleTheme={() => setTheme((p) => (p === "dark" ? "light" : "dark"))}
                userLocation={userLocation}
                locationStatus={locationStatus}
                onRefreshLocation={requestUserLocation}
              />
            }
          />
          <Route
            path="/login"
            element={
              <Login
                user={user}
                authNotice={authNotice}
                onClearNotice={() => setAuthNotice("")}
                onAuthSuccess={handleAuthSuccess}
                onLogout={handleLogout}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className={`site-footer${hasCartItems ? " has-mobile-cart" : ""}`}>
        <div className="footer-waves" aria-hidden="true">
          <svg
            className="footer-wave-svg"
            viewBox="0 0 1440 220"
            preserveAspectRatio="none"
          >
            <path
              className="footer-wave footer-wave--1"
              d="M0,110 C180,45 360,55 540,105 C720,155 900,35 1100,65 C1260,90 1360,70 1440,95 L1440,220 L0,220 Z"
            />
            <path
              className="footer-wave footer-wave--2"
              d="M0,148 C170,85 330,75 500,130 C680,185 860,95 1050,125 C1220,152 1340,75 1440,115 L1440,220 L0,220 Z"
            />
            <path
              className="footer-wave footer-wave--3"
              d="M0,175 C210,110 420,170 650,140 C880,110 1080,180 1280,145 C1360,130 1410,138 1440,152 L1440,220 L0,220 Z"
            />
          </svg>
        </div>

        <div className="container footer-inner">
          <div className="footer-brand">Food Plaza 🌿</div>
          <div className="footer-links">
            <BlurLink to="/">Home</BlurLink>
            <BlurLink to="/about">About Us</BlurLink>
            <BlurLink to="/contact">Contact Us</BlurLink>
          </div>
          <div className="footer-meta">
            <p className="footer-copy">&copy; 2026 Food Plaza. All rights reserved.</p>
            <p className="footer-credit">Developed by Koushik Ghosh</p>
          </div>
        </div>
      </footer>

      <div
        className={`mobile-cart-dock${hasCartItems && !cartOpen && !orderModal.open ? " is-visible" : ""}`}
        aria-hidden={!hasCartItems || cartOpen || orderModal.open}
      >
        <button
          ref={mobileCartBtnRef}
          type="button"
          className="mobile-cart-fab"
          aria-label={`Open shopping cart (${totalQty} items)`}
          tabIndex={hasCartItems && !cartOpen && !orderModal.open ? 0 : -1}
          onClick={() => {
            setMobileNavOpen(false);
            if (!user) return requireLoginForCart();
            setCartOpen(true);
          }}
        >
          <span className="mobile-cart-icon-wrap">
            <svg className="cart-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
              <circle cx="9" cy="20" r="1.5" />
              <circle cx="18" cy="20" r="1.5" />
              <path d="M2 3h3l2.4 11.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.5L22 7H6" />
            </svg>
            <span className="cart-badge" ref={mobileCartCountRef}>{totalQty}</span>
          </span>
          <span className="mobile-cart-label">View Cart · ₹{totalPrice}</span>
        </button>
      </div>

      <div
        className={`cart-drawer-backdrop${cartOpen ? " open" : ""}`}
        id="cartDrawerBackdrop"
        aria-hidden={!cartOpen}
        onClick={(e) => { if (e.target === e.currentTarget) setCartOpen(false); }}
      >
        <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping Cart">
          <div className="cart-header">
            <div className="cart-title-group">
              <h2 className="cart-title">Your Cart</h2>
              <span className="cart-badge" id="drawerCartCount">{totalQty}</span>
            </div>
            <div className="cart-header-actions">
              <button
                type="button"
                className="cart-clear-btn"
                disabled={cartEntries.length === 0 || isClearingCart}
                onClick={clearCartWithAnimation}
              >
                Clear
              </button>
              <button type="button" className="cart-close-btn" aria-label="Close cart" onClick={() => setCartOpen(false)}>
                &times;
              </button>
            </div>
          </div>

          <ul className="cart-items" id="cartItemsList">
            {cartEntries.length === 0 ? (
              <li className="cart-empty cart-empty-enter">
                <p>Your cart is empty.</p>
                <BlurLink to="/" onClick={() => setCartOpen(false)}>Browse Menu &rarr;</BlurLink>
              </li>
            ) : (
              cartEntries.map(({ item, qty }, index) => {
                const isRemoving = removingIds.includes(item.id);
                const rowClass = ["cart-item-row", isRemoving ? "is-removing" : "", isClearingCart ? "is-clearing" : ""]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <li key={item.id} className={rowClass} style={isClearingCart ? { "--exit-delay": `${index * 55}ms` } : undefined}>
                    <div className="cart-item-collapse">
                      <div className="cart-item">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="cart-item-thumb"
                          decoding="async"
                          onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
                        />
                        <div className="cart-item-info">
                          <div className="cart-item-name">{item.name}</div>
                          <div className="cart-item-price">₹{item.price * qty}</div>
                        </div>
                        <div className="cart-item-controls">
                          <div className="qty-group">
                            <button type="button" className="qty-btn" disabled={isRemoving || isClearingCart} onClick={() => handleDrawerQtyChange(item.id, -1)}>−</button>
                            <span className="qty-val">{qty}</span>
                            <button type="button" className="qty-btn" disabled={isRemoving || isClearingCart} onClick={() => handleDrawerQtyChange(item.id, 1)}>+</button>
                          </div>
                          <button type="button" className="remove-btn" disabled={isRemoving || isClearingCart} onClick={() => removeItemWithAnimation(item.id)}>Remove</button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })
            )}
          </ul>

          <div className="cart-footer">
            <div className="cart-price-breakdown">
              <div className="cart-price-row">
                <span>Subtotal</span>
                <span>₹{totalPrice}</span>
              </div>
              <div className="cart-price-row cart-delivery-row">
                <span>Free Delivery</span>
                <span className="delivery-free-val">₹0</span>
              </div>
              <div className="cart-total-row">
                <span>Total</span>
                <span id="drawerCartTotal">₹{totalPrice}</span>
              </div>
            </div>
            <button
              type="button"
              className={`btn-primary${isPlacingOrder ? " is-loading" : ""}`}
              id="placeOrderBtn"
              disabled={activeEntries.length === 0 || isPlacingOrder}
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

      <div
        className={`modal-backdrop${orderModal.open ? " open" : ""}`}
        id="orderModal"
        aria-hidden={!orderModal.open}
        onClick={(e) => { if (e.target === e.currentTarget) setOrderModal((p) => ({ ...p, open: false })); }}
      >
        <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
          <div className="checkmark-wrap">
            <svg className="checkmark-svg" viewBox="0 0 52 52" aria-hidden="true">
              <circle className="checkmark-circle" cx="26" cy="26" r="24" fill="none" />
              <path className="checkmark-check" fill="none" d="M15 27l7 7 15-15" />
            </svg>
          </div>
          <h3 id="modalTitle">Order Confirmed</h3>
          <p className="modal-order-id">{orderModal.orderId}</p>
          <p className="modal-summary">{orderModal.summary}</p>
          <div className="modal-actions-stack">
            <button type="button" className="btn-primary" onClick={() => setOrderModal((p) => ({ ...p, open: false }))}>
              Done
            </button>
            <BlurLink to="/orders" className="modal-history-link" onClick={() => setOrderModal((p) => ({ ...p, open: false }))}>
              View Order History &rarr;
            </BlurLink>
          </div>
        </div>
      </div>
    </>
  );
}

export default function App() {
  return (
    <BlurTransitionProvider>
      <AppShell />
    </BlurTransitionProvider>
  );
}