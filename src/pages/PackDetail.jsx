import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { fetchPacks, formatPrice, prettyEnum } from "../api/services";
import BookingModal from "../components/BookingModal";
import EmptyState from "../components/EmptyState";
import { ArrowLeft, Calendar, Check, Clock, Users } from "../components/icons";

// GET /api/packs/{id} is admin-only, so the pack arrives via Link state with a
// public-list scan as fallback (same pattern as CityDetail).
export default function PackDetail() {
  const { id } = useParams();
  const location = useLocation();
  const [pack, setPack] = useState(location.state?.pack ?? null);
  const [loading, setLoading] = useState(!pack);
  const [showBooking, setShowBooking] = useState(false);

  useEffect(() => {
    if (pack) return;
    let cancelled = false;
    (async () => {
      try {
        let page = 0;
        let found = null;
        let totalPages = 1;
        while (!found && page < totalPages && page < 10) {
          const result = await fetchPacks({ page, size: 20 });
          totalPages = result.totalPages;
          found = result.content.find((p) => String(p.idItem) === id);
          page += 1;
        }
        if (!cancelled) setPack(found ?? null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, pack]);

  if (loading) return <div className="spinner" />;
  if (!pack) {
    return (
      <div className="container section">
        <EmptyState message="Pack not found." />
        <div style={{ textAlign: "center" }}>
          <Link to="/packs" className="btn btn-primary">
            <ArrowLeft size={15} /> Back to packs
          </Link>
        </div>
      </div>
    );
  }

  // Group itinerary items by day ("jour")
  const itinerary = [...(pack.bookingItemList ?? [])].sort((a, b) => a.jour - b.jour);
  const days = itinerary.reduce((acc, entry) => {
    (acc[entry.jour] = acc[entry.jour] || []).push(entry);
    return acc;
  }, {});

  return (
    <>
      {/* Hero matching Design-5 */}
      <section className="detail-hero">
        <div className="shade" />
        <div className="container">
          <nav className="breadcrumb">
            <Link to="/">Home</Link> / <Link to="/packs">Packs</Link> /{" "}
            <span style={{ color: "#fff" }}>{pack.packName}</span>
          </nav>
          <div className="chips" style={{ marginTop: 18 }}>
            <span className="chip" style={{ background: "rgba(255,255,255,0.16)", color: "#fff" }}>
              {pack.totalDays} {pack.totalDays === 1 ? "day" : "days"}
            </span>
            {pack.defucultyLevel && (
              <span className="chip" style={{ background: "rgba(255,255,255,0.16)", color: "#fff" }}>
                {prettyEnum(pack.defucultyLevel)}
              </span>
            )}
          </div>
          <h1>{pack.packName}</h1>
          <p>
            A curated {pack.totalDays}-day experience combining{" "}
            {itinerary.length || "several"} hand-picked activities and stays.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container detail-layout">
          <div>
            <div className="section-head">
              <div className="section-kicker">Itinerary</div>
              <h2 className="section-title">What's included</h2>
            </div>
            {itinerary.length === 0 ? (
              <EmptyState message="The itinerary for this pack hasn't been published yet." />
            ) : (
              Object.entries(days).map(([day, entries]) => (
                <div key={day} style={{ marginBottom: 28 }}>
                  <h3 style={{ color: "var(--navy-900)", display: "flex", alignItems: "center", gap: 8 }}>
                    <Calendar size={17} /> Day {day}
                  </h3>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                    {entries.map((entry) => {
                      const item = entry.bookingItem ?? {};
                      const label = item.title || item.packName || item.name || `Experience #${item.idItem ?? "?"}`;
                      return (
                        <li key={entry.id} className="meta-row" style={{ fontSize: 15 }}>
                          <Check size={16} /> {label}
                          {item.price != null && (
                            <span className="chip neutral" style={{ marginLeft: "auto" }}>
                              {formatPrice(item.price)}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))
            )}
          </div>

          {/* Quick facts side card (Design-5) */}
          <aside className="side-card">
            <div className="price">
              <small>Starting from</small>
              <br />
              {formatPrice(pack.price)}
            </div>
            <div className="fact">
              <span className="fact-icon"><Clock size={17} /></span>
              <div>
                <strong>Duration</strong>
                <span>{pack.totalDays} {pack.totalDays === 1 ? "day" : "days"}</span>
              </div>
            </div>
            <div className="fact">
              <span className="fact-icon"><Users size={17} /></span>
              <div>
                <strong>Difficulty</strong>
                <span>{prettyEnum(pack.defucultyLevel) || "All levels"}</span>
              </div>
            </div>
            <div className="fact">
              <span className="fact-icon"><Check size={17} /></span>
              <div>
                <strong>Included</strong>
                <span>{itinerary.length} curated experience{itinerary.length === 1 ? "" : "s"}</span>
              </div>
            </div>
            <button className="btn btn-primary btn-lg" onClick={() => setShowBooking(true)}>
              Book now
            </button>
          </aside>
        </div>
      </section>

      {showBooking && (
        <BookingModal item={pack} type="PACK" onClose={() => setShowBooking(false)} />
      )}
    </>
  );
}
