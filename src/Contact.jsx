import { useState } from "react";

export function ContactFormSection({
  idPrefix = "contact",
  title = "Send a Message",
  subtitle = "",
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus(
      "Thank you! Your message has been sent. We will get back to you soon."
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
      style={{ "--delay": "120ms" }}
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
  return (
    <section className="section">
      <div className="container">
        <div className="page-head reveal">
          <span className="section-eyebrow">Get in Touch</span>
          <h1 className="section-title menu-title-green">Contact Us</h1>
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

        <ContactFormSection idPrefix="contact" title="Send a Message" />
      </div>
    </section>
  );
}