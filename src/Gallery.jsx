import { MENU_ITEMS, FALLBACK_IMG } from "./script";

export default function Gallery() {
  return (
    <section className="section">
      <div className="container">
        <div className="page-head reveal">
          <span className="section-eyebrow">Visual Taste</span>
          <h1 className="section-title menu-title-green">Gallery</h1>
          <p className="section-subtitle">
            A closer look at our favorite plates straight from the Cafe Gemini kitchen.
          </p>
        </div>

        <div className="gallery-grid" id="galleryGrid">
          {MENU_ITEMS.map((item, i) => (
            <article
              key={item.id}
              className="gallery-tile reveal"
              style={{ "--delay": `${i * 55}ms` }}
            >
              <div className="gallery-media-wrap">
                <img
                  src={item.image}
                  alt={item.name}
                  className="gallery-image"
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMG;
                  }}
                />
              </div>

              <div className="gallery-caption">
                <h2 className="gallery-food-name">{item.name}</h2>
                <span className="gallery-food-price">₹{item.price}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}