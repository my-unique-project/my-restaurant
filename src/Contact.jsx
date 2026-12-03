import { useState } from "react";

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus(
      "Thank you! Your message has been sent. We will get back to you soon."
    );
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <section className="section">
      <div className="container">
        <div className="page-head reveal">
          <span className="section-eyebrow">Get in Touch</span>
          <h1 className="section-title">Contact Us</h1>
          <p className="section-subtitle">
            Questions, catering requests, or table feedback—reach out anytime.
          </p>
        </div>

        <div className="info-grid">
          <div className="info-card reveal" style={{ "--delay": "40ms" }}>
            <h3>Location</h3>
            <p>42 Park Street, Kolkata 700016</p>
          </div>
          <div className="info-card reveal" style={{ "--delay": "100ms" }}>
            <h3>Hours</h3>
            <p>Daily, 11:00 AM – 11:00 PM</p>
          </div>
          <div className="info-card reveal" style={{ "--delay": "160ms" }}>
            <h3>Phone &amp; Email</h3>
            <p>+91 98300 12345 · hello@cafeofkoushik.in</p>
          </div>
        </div>

        <form
          className="contact-form reveal"
          id="contactForm"
          style={{ "--delay": "120ms" }}
          onSubmit={handleSubmit}
        >
          <h2>Send a Message</h2>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="contactName">Name</label>
              <input
                type="text"
                id="contactName"
                required
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="contactEmail">Email</label>
              <input
                type="email"
                id="contactEmail"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="contactMessage">Message</label>
            <textarea
              id="contactMessage"
              rows="4"
              required
              placeholder="Write your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            ></textarea>
          </div>
          <button type="submit" className="btn-primary form-submit-btn">
            Send Message
          </button>
          <p className="form-status" id="contactStatus" aria-live="polite">
            {status}
          </p>
        </form>
      </div>
    </section>
  );
}