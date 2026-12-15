const ABOUT_SECTIONS = [
  {
    title: "Service options",
    items: ["Delivery", "Drive-through", "Takeaway", "Dine-in"],
  },
  {
    title: "Highlights",
    items: ["Great dessert"],
  },
  {
    title: "Popular for",
    items: ["Lunch", "Dinner", "Solo dining"],
  },
  {
    title: "Offerings",
    items: [
      "All you can eat",
      "Coffee",
      "Quick bite",
      "Small plates",
      "Cuisine",
      "Dishes",
    ],
  },
  {
    title: "Dining options",
    items: [
      "Brunch",
      "Lunch",
      "Dinner",
      "Catering",
      "Dessert",
      "Table service",
    ],
  },
  {
    title: "Atmosphere",
    items: ["Casual", "Trendy"],
  },
  {
    title: "Crowd",
    items: ["Family friendly", "Groups"],
  },
  {
    title: "Payments",
    items: ["Credit cards", "NFC mobile payments"],
  },
  {
    title: "Children",
    items: ["Good for kids"],
  },
  {
    title: "Parking",
    items: ["Free street parking"],
  },
];

function CheckIcon() {
  return (
    <svg
      className="about-check-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export default function About() {
  return (
    <section className="section">
      <div className="container">
        <div className="about-hero reveal">
          <span className="section-eyebrow">Our Story</span>
          <h1 className="section-title menu-title-green">About Us</h1>
          <p className="about-text">
            Food Plaza is a casual, trendy, and family-friendly dining spot
            offering fresh dishes, great desserts, and flexible service options
            for solo diners, families, and groups alike.
          </p>
        </div>

        <div className="about-details-grid">
          {ABOUT_SECTIONS.map((section, index) => (
            <article
              key={section.title}
              className="info-card about-detail-card reveal"
              style={{ "--delay": `${Math.min(index, 6) * 45}ms` }}
            >
              <h2 className="about-card-title">{section.title}</h2>
              <ul className="about-feature-list">
                {section.items.map((item) => (
                  <li key={item} className="about-feature-item">
                    <CheckIcon />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}