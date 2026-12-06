import {
  MENU_ITEMS,
  FALLBACK_IMG,
  AMBIENT_PARTICLES,
  onFoodCardPointerMove,
  onFoodCardPointerLeave,
  onFoodCardPointerDown,
} from "./script";

export default function Gallery() {
  return (
    <section className="section">
      <div className="container">
        <div className="page-head reveal">
          <span className="section-eyebrow">Visual Taste</span>
          <h1 className="section-title">Gallery</h1>
          <p className="section-subtitle">
            A closer look at our favorite plates straight from the kitchen.
          </p>
        </div>
        <div className="gallery-grid" id="galleryGrid">
          {MENU_ITEMS.map((item, i) => (
            <div
              key={item.id}
              className="gallery-tile interactive-food-card reveal"
              style={{
                "--delay": `${i * 55}ms`,
                "--card-idx": i,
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

              <div className="gallery-caption">{item.name}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}