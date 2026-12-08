import { useEffect } from "react";
import { ParticleLink } from "./ParticlePageTransition";

function formatOrderDate(dateValue) {
  if (!dateValue) return "Just now";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(dateValue));
  } catch {
    return "";
  }
}

export default function OrderHistory({ user, orders, loading, error, onRefresh }) {
  useEffect(() => {
    if (user && onRefresh) onRefresh();
  }, [user, onRefresh]);

  if (!user) {
    return (
      <section className="section orders-section">
        <div className="container">
          <div className="orders-empty-card reveal is-visible">
            <span className="section-eyebrow">Your Account</span>
            <h1 className="section-title menu-title-green">Order History</h1>
            <p className="section-subtitle">
              Please log in to see how many orders you have done at Cafe Gemini.
            </p>
            <div className="orders-empty-actions">
              <ParticleLink to="/login" className="btn-primary orders-cta-btn" style={{ textDecoration: "none" }}>
                Login to View Orders
              </ParticleLink>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const totalOrders = orders.length;
  const totalItems = orders.reduce(
    (sum, o) => sum + (o.items || []).reduce((s, it) => s + Number(it.qty || 0), 0),
    0
  );
  const totalSpent = orders.reduce((sum, o) => sum + Number(o.totalPrice || 0), 0);

  return (
    <section className="section orders-section">
      <div className="container">
        <div className="orders-page-head reveal is-visible">
          <div>
            <span className="section-eyebrow">Your Orders</span>
            <h1 className="section-title menu-title-green">Order History</h1>
            <p className="section-subtitle">
              Signed in as <strong>{user.username}</strong> — track all your Cafe Gemini orders.
            </p>
          </div>
          <button type="button" className="orders-refresh-btn" onClick={onRefresh} disabled={loading}>
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="orders-stats-grid reveal is-visible">
          <div className="order-stat-card">
            <span className="order-stat-label">Total Orders Done</span>
            <strong className="order-stat-value">{totalOrders}</strong>
          </div>
          <div className="order-stat-card">
            <span className="order-stat-label">Total Dishes Ordered</span>
            <strong className="order-stat-value">{totalItems}</strong>
          </div>
          <div className="order-stat-card">
            <span className="order-stat-label">Total Spent</span>
            <strong className="order-stat-value">₹{totalSpent}</strong>
          </div>
        </div>

        {error && <div className="auth-alert auth-alert--error" role="alert">{error}</div>}

        {loading && orders.length === 0 ? (
          <div className="orders-empty-card">
            <p className="section-subtitle">Loading your order history...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="orders-empty-card reveal is-visible">
            <h2 className="orders-empty-title">No Orders Yet</h2>
            <p className="section-subtitle">
              You haven&apos;t ordered yet. Order now and enjoy Free Delivery ₹0!
            </p>
            <div className="orders-empty-actions">
              <ParticleLink to="/" className="btn-primary orders-cta-btn" style={{ textDecoration: "none" }}>
                Browse Menu
              </ParticleLink>
            </div>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order, idx) => (
              <article key={order.id || order.orderId || idx} className="order-history-card reveal is-visible">
                <div className="order-card-top">
                  <div>
                    <div className="order-card-id">
                      Order #{totalOrders - idx} · {order.orderId}
                    </div>
                    <div className="order-card-date">{formatOrderDate(order.createdAt)}</div>
                  </div>
                  <span className="order-status-pill">Confirmed</span>
                </div>

                <ul className="order-card-items">
                  {(order.items || []).map((it, i) => (
                    <li key={`${order.orderId}-${it.id || i}`} className="order-card-item-row">
                      <span className="order-item-name">
                        {it.name} <strong>&times; {it.qty}</strong>
                      </span>
                      <span className="order-item-sub">
                        ₹{Number(it.price || 0) * Number(it.qty || 1)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="order-card-footer">
                  <div className="order-delivery-tag">Free Delivery ₹0</div>
                  <div className="order-card-total">
                    Total: <strong>₹{order.totalPrice}</strong>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}