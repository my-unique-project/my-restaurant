import { useEffect, useRef, useState } from "react";
import {
  Routes,
  Route,
  Link,
  NavLink,
  Navigate,
  useLocation,
} from "react-router-dom";
import Home from "./Home";
import About from "./About";
import Gallery from "./Gallery";
import Contact from "./Contact";
import AuthModal from "./AuthModal";
import {
  MENU_ITEMS,
  API_URL,
  CART_STORAGE_KEY,
  USER_STORAGE_KEY,
  FALLBACK_IMG,
  spawnCartFireSparks,
  spawnFoodCardParticles,
} from "./script";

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
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const location = useLocation();

  const [cart, setCart] = useState(loadInitialCart);
  const [currentUser, setCurrentUser] = useState(loadInitialUser);
  const [authModalOpen, setAuthModalOpen] = useState(false);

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
    const isOverlayOpen = cartOpen || authModalOpen || orderModal.open;
    document.body.style.overflow = isOverlayOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [cartOpen, authModalOpen, orderModal.open]);

  // Save cart to localStorage
  useEffect(() => {
    const payload = Object.entries(cart).map(([id, qty]) => ({
      id: Number(id),
      qty,
    }));
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(payload));
  }, [cart]);

  // Save logged-in user to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, [currentUser]);

  // Update page title on route change
  useEffect(() => {
    const titles = {
      "/": "Cafe of Koushik — Home",
      "/about": "Cafe of Koushik — About Us",
      "/gallery": "Cafe of Koushik — Gallery",
      "/contact": "Cafe of Koushik — Contact Us",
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
      if (window.innerWidth > 840) {
        setMobileNavOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setCartOpen(false);
        setMobileNavOpen(false);
        setAuthModalOpen(false);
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

  // Cart item list & live totals (reflecting exits immediately)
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

  const addItemToCart = (id) => {
    if (removeTimersRef.current[id]) {
      clearTimeout(removeTimersRef.current[id]);
      delete removeTimersRef.current[id];
      setRemovingIds((prev) => prev.filter((itemId) => itemId !== id));
    }

    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
    pulseCartBadge();
    triggerCartFire();
  };

  const updateItemQty = (id, delta, withFire = false) => {
    setCart((prev) => {
      const current = prev[id] || 0;
      const nextQty = current + delta;
      const updated = { ...prev };
      if (nextQty <= 0) {
        delete updated[id];
      } else {
        updated[id] = nextQty;
      }
      return updated;
    });
    pulseCartBadge();
    if (delta > 0 && withFire) {
      triggerCartFire();
    }
  };

  const removeItemWithAnimation = (id) => {
    if (isClearingCart || removingIds.includes(id)) return;

    setRemovingIds((prev) => [...prev, id]);

    removeTimersRef.current[id] = setTimeout(() => {
      setCart((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });
      setRemovingIds((prev) => prev.filter((itemId) => itemId !== id));
      delete removeTimersRef.current[id];
    }, 340);
  };

  const handleDrawerQtyChange = (id, delta) => {
    if (isClearingCart || removingIds.includes(id)) return;

    const currentQty = cart[id] || 0;
    if (delta < 0 && currentQty <= 1) {
      removeItemWithAnimation(id);
    } else {
      updateItemQty(id, delta, false);
    }
  };

  const clearCartWithAnimation = () => {
    if (cartEntries.length === 0 || isClearingCart) return;

    Object.values(removeTimersRef.current).forEach((timerId) =>
      clearTimeout(timerId)
    );
    removeTimersRef.current = {};

    setIsClearingCart(true);

    const totalAnimTime = Math.min(340 + (cartEntries.length - 1) * 55, 620);
    clearTimerRef.current = setTimeout(() => {
      setCart({});
      setRemovingIds([]);
      setIsClearingCart(false);
    }, totalAnimTime);
  };

  const placeOrder = async () => {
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
      setOrderBtnLabel("It Will Take Some Time");
    }, 3000);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: orderItems,
          totalPrice,
          user: currentUser,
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

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const navLinkClass = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

  return (
    <>
      <header
        className={`site-header${headerScrolled ? " scrolled" : ""}`}
        id="siteHeader"
      >
        <div className="container header-inner">
          <div className="header-left">
            <Link to="/" className="brand">
              <span className="brand-dot" aria-hidden="true"></span>
              <span className="brand-text">Cafe of Koushik</span>
            </Link>
          </div>

          <nav
            ref={navRef}
            className={`nav${mobileNavOpen ? " open" : ""}`}
            id="mainNav"
            aria-label="Main Navigation"
          >
            <NavLink
              to="/"
              end
              className={navLinkClass}
              onClick={() => setMobileNavOpen(false)}
            >
              Home
            </NavLink>
            <NavLink
              to="/about"
              className={navLinkClass}
              onClick={() => setMobileNavOpen(false)}
            >
              About Us
            </NavLink>
            <NavLink
              to="/gallery"
              className={navLinkClass}
              onClick={() => setMobileNavOpen(false)}
            >
              Gallery
            </NavLink>
            <NavLink
              to="/contact"
              className={navLinkClass}
              onClick={() => setMobileNavOpen(false)}
            >
              Contact Us
            </NavLink>
          </nav>

          <div className="header-right">
            {currentUser ? (
              <div className="header-user-pill">
                <span className="header-user-name" title={currentUser.email}>
                  Hi, {currentUser.username}
                </span>
                <button
                  type="button"
                  className="header-logout-btn"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="header-auth-btn"
                onClick={() => {
                  setMobileNavOpen(false);
                  setAuthModalOpen(true);
                }}
              >
                Login
              </button>
            )}

            <button
              ref={headerCartBtnRef}
              type="button"
              className="header-cart-btn"
              id="headerCartBtn"
              aria-label="Open shopping cart"
              onClick={() => {
                setMobileNavOpen(false);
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
              <span className="cart-btn-label">Cart</span>
              <span
                className="cart-badge"
                id="headerCartCount"
                ref={headerCartCountRef}
              >
                {totalQty}
              </span>
              <span className="cart-btn-total" id="headerCartTotal">
                ₹{totalPrice}
              </span>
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

      <main>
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">Cafe of Koushik</div>
          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/about">About Us</Link>
            <Link to="/gallery">Gallery</Link>
            <Link to="/contact">Contact Us</Link>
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
                <Link to="/" onClick={() => setCartOpen(false)}>
                  Browse Menu &rarr;
                </Link>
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

      {/* Login & Create Account Modal */}
      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(user) => setCurrentUser(user)}
      />
    </>
  );
}