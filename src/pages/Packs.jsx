import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { DIFFICULTY_LEVELS, fetchPacks, prettyEnum } from "../api/services";
import BookingModal from "../components/BookingModal";
import { PackCard } from "../components/cards";
import EmptyState from "../components/EmptyState";
import Pagination from "../components/Pagination";
import { usePage } from "../hooks";

export default function Packs() {
  const [params, setParams] = useSearchParams();
  const level = params.get("level") || "";
  const page = Number(params.get("page") || 0);
  const [booking, setBooking] = useState(null);

  const { data, loading, error } = usePage(
    () => fetchPacks({ level: level || undefined, page, size: 9 }),
    [level, page]
  );

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1>Travel Packs</h1>
          <p>
            Multi-day adventures combining activities, stays and food — priced as a
            bundle so you save on every step.
          </p>
        </div>
      </div>
      <section className="section">
        <div className="container">
          <div className="toolbar">
            <div className="filter-pills">
              <button
                className={`pill${!level ? " active" : ""}`}
                onClick={() => setParams({})}
              >
                All levels
              </button>
              {DIFFICULTY_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  className={`pill${level === lvl ? " active" : ""}`}
                  onClick={() => setParams({ level: lvl })}
                >
                  {prettyEnum(lvl)}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="spinner" />
          ) : error ? (
            <EmptyState message="Couldn't load packs — is the backend running on :8081?" />
          ) : data?.content?.length ? (
            <>
              <div className="grid grid-3">
                {data.content.map((pack) => (
                  <PackCard key={pack.idItem} pack={pack} onBook={setBooking} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={data.totalPages}
                onChange={(p) => setParams({ ...(level && { level }), page: p })}
              />
            </>
          ) : (
            <EmptyState message="No packs match this filter yet." />
          )}
        </div>
      </section>

      {booking && (
        <BookingModal item={booking} type="PACK" onClose={() => setBooking(null)} />
      )}
    </>
  );
}
