import { useState } from "react";

const BUSINESS_INFO = {
  name: "Food Plaza",
  address: "42f, Feeder Rd, Adarsha Pally, Belghoria, Kolkata, West Bengal 700056",
  plusCode: "M96J+JJ Kolkata, West Bengal",
  hoursSummary: "Daily · 12:30 PM – 10:30 PM",
  costPerPerson: "₹200–400 per person",
  services: ["Dine-in", "Drive-through", "Delivery"],
  // আপনার আসল ফোন নম্বর এখানে বসান (যেমন: "+91 98300 12345")
  phone: "",
  // চাইলে আপনার ইমেইল এখানে বসাতে পারেন
  email: "",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=42f,+Feeder+Rd,+Adarsha+Pally,+Belghoria,+Kolkata,+West+Bengal+700056",
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=42f,+Feeder+Rd,+Adarsha+Pally,+Belghoria,+Kolkata,+West+Bengal+700056&t=&z=16&ie=UTF8&iwloc=&output=embed",
};

const WEEKLY_HOURS = [
  { dayIndex: 1, day: "Monday", time: "12:30 – 10:30 PM" },
  { dayIndex: 2, day: "Tuesday", time: "12:30 – 10:30 PM" },
  { dayIndex: 3, day: "Wednesday", time: "12:30 – 10:30 PM" },
  { dayIndex: 4, day: "Thursday", time: "12:30 – 10:30 PM" },
  { dayIndex: 5, day: "Friday", time: "12:30 – 10:30 PM" },
  { dayIndex: 6, day: "Saturday", time: "12:30 – 10:30 PM" },
  { dayIndex: 0, day: "Sunday", time: "12:30 – 10:30 PM" },
];

export function ContactFormSection({
  idPrefix = "contact",
  title = "Send a Message",
  subtitle = "Questions, catering requests, or table feedback—reach out anytime.",
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus(
      "Thank you! Your message has been sent to Food Plaza. We will get back to you soon."
    );
    setName("");
    setEmail("");
    setPhone("");
    setMessage("");
  };

  return (
    <form
      className="contact-form reveal"
      id={`${idPrefix}Form`}
      style={{ "--delay": "160ms" }}
      onSubmit={handleSubmit}
    >
      <div className="contact-form-head">
        <h2>{title}</h2>
        {subtitle && <p className="contact-form-subtitle">{subtitle}</p>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor={`${idPrefix}Name`}>Your Name</label>
          <input
            type="text"
            id={`${idPrefix}Name`}
            required
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor={`${idPrefix}Email`}>Email Address</label>
          <input
            type="email"
            id={`${idPrefix}Email`}
            required
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor={`${idPrefix}Phone`}>Phone Number</label>
        <input
          type="tel"
          id={`${idPrefix}Phone`}
          required
          placeholder="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor={`${idPrefix}Message`}>Your Message</label>
        <textarea
          id={`${idPrefix}Message`}
          className="contact-textarea-locked"
          required
          placeholder="Write your message here..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        ></textarea>
      </div>

      <button
        type="submit"
        className="btn-primary form-submit-btn btn-send-message"
      >
        Send Message
      </button>

      <p
        className="form-status"
        id={`${idPrefix}Status`}
        aria-live="polite"
      >
        {status}
      </p>
    </form>
  );
}

export default function Contact() {
  const todayIndex = new Date().getDay();

  return (
    <section className="section">
      <div className="container">
        <div className="page-head reveal">
          <span className="section-eyebrow">Get in Touch</span>
          <h1 className="section-title menu-title-green">Contact Us</h1>
          <p className="section-subtitle">
            Visit {BUSINESS_INFO.name} in Belghoria for fresh plates, quick drive-through, or doorstep delivery.
          </p>

          <div className="contact-service-badges" aria-label="Available Services">
            {BUSINESS_INFO.services.map((service) => (
              <span key={service} className="contact-service-pill">
                <svg
                  className="contact-check-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                {service}
              </span>
            ))}
          </div>
        </div>

        <div className="info-grid contact-info-grid">
          <article className="info-card contact-detail-card reveal" style={{ "--delay": "40ms" }}>
            <h3>Location</h3>
            <p className="contact-address-text">{BUSINESS_INFO.address}</p>
            <div className="contact-plus-code">
              <span className="contact-plus-label">Plus Code:</span>{" "}
              <strong>{BUSINESS_INFO.plusCode}</strong>
            </div>
            <a
              href={BUSINESS_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-map-link"
            >
              Get Directions on Google Maps &rarr;
            </a>
          </article>

          <article className="info-card contact-detail-card reveal" style={{ "--delay": "100ms" }}>
            <h3>Opening Hours</h3>
            <p className="contact-hours-summary">{BUSINESS_INFO.hoursSummary}</p>
            <ul className="contact-hours-list">
              {WEEKLY_HOURS.map(({ dayIndex, day, time }) => (
                <li
                  key={day}
                  className={`contact-hours-row${dayIndex === todayIndex ? " is-today" : ""}`}
                >
                  <span>{day}</span>
                  <span>{time}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="info-card contact-detail-card reveal" style={{ "--delay": "160ms" }}>
            <h3>Dining &amp; Details</h3>
            <div className="contact-cost-box">
              <span className="contact-cost-label">Average Cost</span>
              <strong className="contact-cost-value">{BUSINESS_INFO.costPerPerson}</strong>
            </div>
            <p className="contact-services-line">
              <strong>Services:</strong> {BUSINESS_INFO.services.join(" · ")}
            </p>
            {(BUSINESS_INFO.phone || BUSINESS_INFO.email) && (
              <div className="contact-direct-links">
                {BUSINESS_INFO.phone && (
                  <a href={`tel:${BUSINESS_INFO.phone.replace(/\s+/g, "")}`} className="contact-direct-link">
                    Phone: {BUSINESS_INFO.phone}
                  </a>
                )}
                {BUSINESS_INFO.email && (
                  <a href={`mailto:${BUSINESS_INFO.email}`} className="contact-direct-link">
                    Email: {BUSINESS_INFO.email}
                  </a>
                )}
              </div>
            )}
          </article>
        </div>

        <div className="contact-map-card reveal" style={{ "--delay": "140ms" }}>
          <iframe
            title="Food Plaza Belghoria Location Map"
            src={BUSINESS_INFO.mapsEmbedUrl}
            className="contact-map-frame"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>

        <ContactFormSection idPrefix="contact" title="Send a Message" />
      </div>
    </section>
  );
}