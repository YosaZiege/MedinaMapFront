import { useState } from "react";
import { Link } from "react-router-dom";
import { createBooking, formatPrice } from "../api/services";
import { useAuth } from "../context/AuthContext";
import { X } from "./icons";

// type: "ACTIVITY" | "PACK" | "ESTABLISHMENT"
export default function BookingModal({ item, type, onClose }) {
  const { user, setUser } = useAuth();
  const today = new Date().toISOString().slice(0, 10);

  const [bookingDate, setBookingDate] = useState(today);
  const [bookingTime, setBookingTime] = useState("10:00");
  const [couponCode, setCouponCode] = useState("");
  const [clientId, setClientId] = useState(user?.clientId ?? "");
  const [status, setStatus] = useState({ state: "idle" });

  if (!item) return null;

  const itemName = item.title || item.packName || item.name || "this experience";

  async function submit(e) {
    e.preventDefault();
    setStatus({ state: "loading" });
    try {
      const booking = await createBooking({
        clientId,
        itemId: item.idItem,
        type,
        couponCode: couponCode || undefined,
        booking: {
          bookingType: type,
          bookingDate,
          bookingTime: bookingTime.length === 5 ? `${bookingTime}:00` : bookingTime,
        },
      });
      // remember the client id for next time
      if (user && !user.clientId) setUser({ ...user, clientId });
      setStatus({ state: "success", booking });
    } catch (err) {
      setStatus({ state: "error", message: err.message });
    }
  }

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true">
        <div className="close-row">
          <h3>Book {itemName}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {!user && (
          <p className="form-error">
            You need an account to book. <Link to="/login" style={{ textDecoration: "underline" }}>Log in</Link> or{" "}
            <Link to="/register" style={{ textDecoration: "underline" }}>sign up</Link> first.
          </p>
        )}

        {status.state === "success" ? (
          <>
            <p className="form-success">
              Booking confirmed request sent! Status:{" "}
              <strong>{status.booking?.statusBooking || "PENDING"}</strong>
              {status.booking?.totalPrice != null && (
                <> · Total: <strong>{formatPrice(status.booking.totalPrice)}</strong></>
              )}
            </p>
            <button className="btn btn-primary" onClick={onClose}>Done</button>
          </>
        ) : (
          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {item.price != null && (
              <div className="chip" style={{ alignSelf: "flex-start" }}>
                From {formatPrice(item.price)}
              </div>
            )}
            <div className="form-row">
              <div className="field">
                <label htmlFor="bk-date">Date</label>
                <input
                  id="bk-date"
                  className="input"
                  type="date"
                  min={today}
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="bk-time">Time</label>
                <input
                  id="bk-time"
                  className="input"
                  type="time"
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="bk-coupon">Coupon code (optional)</label>
              <input
                id="bk-coupon"
                className="input"
                placeholder="e.g. RAMADAN2026"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
              />
            </div>
            {!user?.clientId && (
              <div className="field">
                <label htmlFor="bk-client">Client ID</label>
                <input
                  id="bk-client"
                  className="input"
                  type="number"
                  min="1"
                  placeholder="Your client account ID"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  required
                />
                <span style={{ fontSize: 12.5, color: "var(--muted)" }}>
                  Accounts created on this site remember it automatically.
                </span>
              </div>
            )}
            {status.state === "error" && <p className="form-error">{status.message}</p>}
            <button className="btn btn-primary" disabled={!user || status.state === "loading"}>
              {status.state === "loading" ? "Booking…" : "Confirm booking"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
