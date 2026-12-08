import { useEffect, useRef, useState } from "react";
import { MENU_ITEMS, FALLBACK_IMG } from "./script";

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
        <button type="button" className="card-qty-btn" onClick={() => onDec(id)} aria-label="Decrease quantity">
          −
        </button>
        <span className="card-qty-num" ref={numRef}>
          {qty}
        </span>
        <button type="button" className="card-qty-btn" onClick={() => onInc(id)} aria-label="Increase quantity">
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
  return (
    <section className="section menu-section">
      <div className="container">
        <div className="page-head reveal">
          <div className="announcement-pill" aria-label="On Time Delivery. Welcome to Cafe Gemini.">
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
                  <span className="marquee-item">🌿 Welcome to Cafe Gemini 🌿 Order Your Favourite Food</span>
                  <span className="marquee-item" aria-hidden="true">🌿 Welcome to Cafe Gemini 🌿 Order Your Favourite Food</span>
                </div>
                <div className="marquee-group" aria-hidden="true">
                  <span className="marquee-item">🌿 Welcome to Cafe Gemini 🌿 Order Your Favourite Food</span>
                  <span className="marquee-item">🌿 Welcome to Cafe Gemini 🌿 Order Your Favourite Food</span>
                </div>
              </div>
            </div>
          </div>

          <h1 className="section-title menu-title-green">Our Menu</h1>
          <p className="section-subtitle">
            Freshly prepared dishes crafted to order with honest ingredients.
          </p>
        </div>

        <div className="menu-grid" id="menuGrid" aria-label="Food Menu">
          {MENU_ITEMS.map((item, index) => {
            const qty = cart[item.id] || 0;
            return (
              <article key={item.id} className="food-card reveal" style={{ "--delay": `${index * 60}ms` }}>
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
                </div>

                <div className="food-white-panel">
                  <SketchedLeaf className="card-leaf-decor card-leaf-decor--top" />
                  <SketchedLeaf className="card-leaf-decor card-leaf-decor--mid" />
                  <SketchedLeaf className="card-leaf-decor card-leaf-decor--bottom" />

                  <div className="food-info">
                    <h2 className="food-name">{item.name}</h2>
                    <div className="food-price">₹{item.price}</div>
                    <p className="food-ingredients">{item.ingredients}</p>
                  </div>

                  <div className="card-action" data-card-action={item.id}>
                    <CardAction
                      id={item.id}
                      qty={qty}
                      onAdd={(id) => onAddItem(id)}
                      onInc={(id) => onUpdateQty(id, 1, true)}
                      onDec={(id) => onUpdateQty(id, -1)}
                    />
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