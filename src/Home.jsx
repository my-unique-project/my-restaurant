import { useEffect, useRef, useState } from "react";
<<<<<<< HEAD
import { ContactFormSection } from "./Contact";
=======
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
import {
  MENU_ITEMS,
  FALLBACK_IMG,
  AMBIENT_PARTICLES,
  onFoodCardPointerMove,
  onFoodCardPointerLeave,
  onFoodCardPointerDown,
} from "./script";

function CardAction({ id, qty, onAdd, onInc, onDec }) {
  const prevQtyRef = useRef(qty);
  const numRef = useRef(null);
  const [enterAnim, setEnterAnim] = useState("");

  useEffect(() => {
    const prev = prevQtyRef.current;
    if (prev === 0 && qty > 0) {
      setEnterAnim("stepper-enter");
    } else if (prev > 0 && qty === 0) {
      setEnterAnim("btn-add-enter");
    } else if (prev > 0 && qty > 0 && prev !== qty && numRef.current) {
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
        className={`card-qty-stepper${
          enterAnim === "stepper-enter" ? " stepper-enter" : ""
        }`}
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

export default function Home({ cart, onAddItem, onUpdateQty }) {
  return (
    <section className="section menu-section">
      <div className="container">
        <div className="page-head reveal">
          <div
<<<<<<< HEAD
            className="announcement-pill"
            aria-label="On Time Delivery. Welcome to Cafe of Koushik. Order Your Favourite Food."
          >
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

            <span className="announcement-dot" aria-hidden="true">
              •
            </span>

=======
            className="marquee-banner"
            aria-label="Welcome to Cafe of Koushik. Order Your Favourite Food. Free Delivery. On Time Delivery."
          >
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
            <div className="marquee-viewport">
              <div className="marquee-track">
                <div className="marquee-group">
                  <span className="marquee-item">
<<<<<<< HEAD
                    🌿 Welcome to Cafe of Koushik 🌿 Order Your Favourite Food
                  </span>
                  <span className="marquee-item" aria-hidden="true">
                    🌿 Welcome to Cafe of Koushik 🌿 Order Your Favourite Food
=======
                    Welcome to Cafe of Koushik &bull; Order Your Favourite Food
                    &bull; Free Delivery &bull; On Time Delivery &bull;
                  </span>
                  <span className="marquee-item" aria-hidden="true">
                    Welcome to Cafe of Koushik &bull; Order Your Favourite Food
                    &bull; Free Delivery &bull; On Time Delivery &bull;
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
                  </span>
                </div>
                <div className="marquee-group" aria-hidden="true">
                  <span className="marquee-item">
<<<<<<< HEAD
                    🌿 Welcome to Cafe of Koushik 🌿 Order Your Favourite Food
                  </span>
                  <span className="marquee-item">
                    🌿 Welcome to Cafe of Koushik 🌿 Order Your Favourite Food
=======
                    Welcome to Cafe of Koushik &bull; Order Your Favourite Food
                    &bull; Free Delivery &bull; On Time Delivery &bull;
                  </span>
                  <span className="marquee-item">
                    Welcome to Cafe of Koushik &bull; Order Your Favourite Food
                    &bull; Free Delivery &bull; On Time Delivery &bull;
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
                  </span>
                </div>
              </div>
            </div>
          </div>

<<<<<<< HEAD
          <h1 className="section-title menu-title-green">Our Menu</h1>
=======
          <h1 className="section-title">Our Menu</h1>
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
          <p className="section-subtitle">
            Freshly prepared dishes crafted to order with honest ingredients.
          </p>
        </div>

        <div className="menu-grid" id="menuGrid" aria-label="Food Menu">
          {MENU_ITEMS.map((item, index) => {
            const qty = cart[item.id] || 0;
            return (
              <article
                key={item.id}
                className="food-card interactive-food-card reveal particle-reveal"
                style={{
                  "--delay": `${index * 65}ms`,
                  "--card-idx": index,
                }}
                onPointerMove={onFoodCardPointerMove}
                onPointerLeave={onFoodCardPointerLeave}
                onPointerDown={onFoodCardPointerDown}
              >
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

                <div className="food-sheen" aria-hidden="true" />
                <div className="food-spotlight" aria-hidden="true" />
                <div className="food-glow-ring" aria-hidden="true" />

                <div className="food-particles" aria-hidden="true">
                  {AMBIENT_PARTICLES.map((p, pIdx) => (
                    <span
                      key={pIdx}
                      className={`food-particle food-particle--${p.kind}`}
                      style={{
                        left: p.left,
                        width: `${p.size}px`,
                        height: `${p.size}px`,
                        "--ap-dur": p.dur,
                        "--ap-delay": p.delay,
                        "--ap-drift": p.drift,
                        "--ap-rise": p.rise,
                        "--ap-opacity": p.opacity,
                      }}
                    />
                  ))}
                </div>

                <div className="food-overlay">
                  <div className="food-info">
                    <h2 className="food-name">{item.name}</h2>
                    <span className="food-price">₹{item.price}</span>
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
                </div>
              </article>
            );
          })}
        </div>
<<<<<<< HEAD

        <div className="home-contact-wrap">
          <ContactFormSection
            idPrefix="homeContact"
            title="Contact Us"
            subtitle="Have a question, custom order, or feedback? Drop us a quick note below."
          />
        </div>
=======
>>>>>>> 922f6679ddf0084d1bd76383a0bdfc7282ee9e1f
      </div>
    </section>
  );
}