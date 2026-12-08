export default function About() {
  return (
    <section className="section">
      <div className="container">
        <div className="about-hero reveal">
          <span className="section-eyebrow">Our Story</span>
          <h1 className="section-title menu-title-green">About Us</h1>
          <p className="about-text">
            Cafe Gemini crafts fresh, balanced dishes prepared to order using
            seasonal produce, slow-simmered spices, and honest ingredients.
            Simple menu, warm plates, delivered straight to your table.
          </p>
        </div>

        <div className="info-grid">
          <article className="info-card reveal" style={{ "--delay": "40ms" }}>
            <h3>Fresh Ingredients</h3>
            <p>
              Every plate starts with locally sourced vegetables, fresh herbs,
              and hand-picked spices prepared daily.
            </p>
          </article>
          <article className="info-card reveal" style={{ "--delay": "100ms" }}>
            <h3>Crafted to Order</h3>
            <p>
              Nothing sits under heat lamps—each burger, pizza, grill, and tikka
              plate is cooked only after your order arrives.
            </p>
          </article>
          <article className="info-card reveal" style={{ "--delay": "160ms" }}>
            <h3>Warm Delivery</h3>
            <p>
              Carefully sealed packaging keeps crisp dishes crisp and hot plates
              piping warm from our kitchen to your door.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}