import { useEffect, useMemo, useRef, useState } from "react";
import { MENU_CATEGORIES, MENU_ITEMS, FALLBACK_IMG } from "./script";

function CardAction({ id, qty, onAdd, onInc, onDec }) {
  const prevQtyRef = useRef(qty);
  const numRef = useRef(null);
  const [enterAnim, setEnterAnim] = useState("");

  useEffect(() => {
    const prev = prevQtyRef.current;
    if (prev === 0 && qty > 0) setEnterAnim("stepper-enter");
    else if (prev > 0 && qty === 0) setEnterAnim("btn-add-enter");
    else if (prev > 0 && qty > 0 && prev !== qty && numRef.current) {
      setEnterAnim("");
      const el = numRef.current;
      el.classList.remove("num-bump");
      void el.offsetWidth;
      el.classList.add("num-bump");
    }
    prevQtyRef.current = qty;
  }, [qty]);

  if (qty > 0) {
    return (
      <div
        className={`card-qty-stepper${enterAnim === "stepper-enter" ? " stepper-enter" : ""}`}
        data-stepper-id={id}
      >
        <button
          type="button"
          className="card-qty-btn"
          onClick={() => onDec(id)}
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="card-qty-num" ref={numRef}>
          {qty}
        </span>
        <button
          type="button"
          className="card-qty-btn"
          onClick={() => onInc(id)}
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      className={`btn-add${enterAnim === "btn-add-enter" ? " btn-add-enter" : ""}`}
      onClick={() => onAdd(id)}
    >
      Add
    </button>
  );
}

function PriceTagIcon() {
  return (
    <svg
      className="price-tag-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
      <circle cx="7.5" cy="7.5" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function SketchedLeaf({ className }) {
  return (
    <svg className={className} viewBox="0 0 44 48" fill="none" aria-hidden="true">
      <path
        d="M34 6C19 8 9 19 8 36C24 35 35 24 34 6Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 36L28 14M16 27L15 20M22 21L27 22M18 25L24 27"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Home({ cart, onAddItem, onUpdateQty }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const sliderRef = useRef(null);

  const categoryCounts = useMemo(() => {
    const counts = { All: MENU_ITEMS.length };
    MENU_ITEMS.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, []);

  const filteredItems = useMemo(() => {
    if (activeCategory === "All") return MENU_ITEMS;
    return MENU_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    const cards = document.querySelectorAll("#menuGrid .reveal");
    if (!("IntersectionObserver" in window)) {
      cards.forEach((el) => el.classList.add("is-visible"));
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
    cards.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [activeCategory]);

  const handleSelectCategory = (category, e) => {
    setActiveCategory(category);
    e.currentTarget?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  };

  const slideCategories = (direction) => {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({
      left: direction * 260,
      behavior: "smooth",
    });
  };

  return (
    <section className="section menu-section">
      <div className="container">
        <div className="page-head reveal">
          <div className="announcement-pill" aria-label="On Time Delivery. Welcome to Food Plaza.">
            <div className="announcement-delivery">
              <svg
                className="announcement-clock-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9.5" />
                <polyline points="12 7 12 12 15.5 14" />
              </svg>
              <span>On Time Delivery</span>
            </div>

            <span className="announcement-dot" aria-hidden="true">•</span>

            <div className="marquee-viewport">
              <div className="marquee-track">
                <div className="marquee-group">
                  <span className="marquee-item">🌿 Welcome to Food Plaza 🌿 Order Your Favourite Food</span>
                  <span className="marquee-item" aria-hidden="true">🌿 Welcome to Food Plaza 🌿 Order Your Favourite Food</span>
                </div>
                <div className="marquee-group" aria-hidden="true">
                  <span className="marquee-item">🌿 Welcome to Food Plaza 🌿 Order Your Favourite Food</span>
                  <span className="marquee-item">🌿 Welcome to Food Plaza 🌿 Order Your Favourite Food</span>
                </div>
              </div>
            </div>
          </div>

          <h1 className="section-title menu-title-green">Our Menu</h1>
          <p className="section-subtitle">
            Freshly prepared dishes crafted to order with honest ingredients.
          </p>
        </div>

        {/* Sliding Category Section */}
        <div className="category-slider-section reveal" aria-label="Food Categories">
          <button
            type="button"
            className="category-slide-arrow"
            aria-label="Slide categories left"
            onClick={() => slideCategories(-1)}
          >
            ‹
          </button>

          <div
            ref={sliderRef}
            className="category-slider-track"
            role="tablist"
            aria-label="Menu categories"
          >
            {MENU_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`category-pill${isActive ? " active" : ""}`}
                  onClick={(e) => handleSelectCategory(category, e)}
                >
                  <span>{category}</span>
                  <span className="category-pill-count">{categoryCounts[category] || 0}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="category-slide-arrow"
            aria-label="Slide categories right"
            onClick={() => slideCategories(1)}
          >
            ›
          </button>
        </div>

        <div className="menu-grid" id="menuGrid" aria-label="Food Menu">
          {filteredItems.map((item, index) => {
            const qty = cart[item.id] || 0;
            return (
              <article
                key={item.id}
                className="food-card reveal"
                style={{ "--delay": `${Math.min(index, 8) * 45}ms` }}
              >
                {/* ছবির কন্টেইনার এবং নিচে ডানদিকে Add বাটন */}
                <div className="food-media-wrap">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="food-image"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMG;
                    }}
                  />

                  <div className="card-action" data-card-action={item.id}>
                    <CardAction
                      id={item.id}
                      qty={qty}
                      onAdd={(id) => onAddItem(id)}
                      onInc={(id) => onUpdateQty(id, 1, true)}
                      onDec={(id) => onUpdateQty(id, -1)}
                    />
                  </div>
                </div>

                {/* বাম পাশের সাদা অংশ এবং নিচে বড় Price Tag */}
                <div className="food-white-panel">
                  <SketchedLeaf className="card-leaf-decor card-leaf-decor--top" />
                  <SketchedLeaf className="card-leaf-decor card-leaf-decor--mid" />
                  <SketchedLeaf className="card-leaf-decor card-leaf-decor--bottom" />

                  <div className="food-info">
                    <span className="food-category-tag">{item.category}</span>
                    <h2 className="food-name">{item.name}</h2>
                    <p className="food-ingredients">{item.ingredients}</p>
                  </div>

                  <div className="food-price-wrap">
                    <span className="food-price-tag" aria-label={`Price ₹${item.price}`}>
                      <span>₹{item.price}</span>
                      <PriceTagIcon />
                    </span>
                  </div>

                  <svg className="food-tear-edge" viewBox="0 0 48 300" preserveAspectRatio="none" aria-hidden="true">
                    <path
                      d="M0 0 H18 C24 20 17 38 26 58 C34 76 23 94 30 116 C35 134 19 152 22 174 C25 196 36 216 32 238 C28 258 40 278 44 300 H0 Z"
                      fill="currentColor"
                    />
                  </svg>
                </div>

                <svg className="food-right-accent" viewBox="0 0 32 300" preserveAspectRatio="none" aria-hidden="true">
                  <path
                    d="M12 0 H32 V300 H18 C13 268 11 236 15 204 C18 178 7 154 9 126 C11 98 18 72 13 44 C10 24 14 12 12 0 Z"
                    fill="currentColor"
                  />
                </svg>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}