import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchActivities, fetchActivitiesByGroup } from "../api/services";
import BookingModal from "../components/BookingModal";
import { ActivityCard } from "../components/cards";
import EmptyState from "../components/EmptyState";
import { Search } from "../components/icons";
import Pagination from "../components/Pagination";
import { usePage } from "../hooks";

export default function Activities() {
  const [params, setParams] = useSearchParams();
  const keyword = params.get("keyword") || "";
  const group = params.get("group") || ""; // "", "true", "false"
  const page = Number(params.get("page") || 0);
  const [searchInput, setSearchInput] = useState(keyword);
  const [booking, setBooking] = useState(null);

  const { data, loading, error } = usePage(
    () =>
      group
        ? fetchActivitiesByGroup({ isGroup: group === "true", page, size: 9 })
        : fetchActivities({ keyword: keyword || undefined, page, size: 9 }),
    [keyword, group, page]
  );

  function setFilters(next) {
    setParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v !== "" && v != null)));
  }

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1>Activities</h1>
          <p>Surf lessons, medina tours, desert camps and everything in between.</p>
        </div>
      </div>
      <section className="section">
        <div className="container">
          <div className="toolbar">
            <form
              style={{ display: "flex", gap: 10 }}
              onSubmit={(e) => {
                e.preventDefault();
                setFilters({ keyword: searchInput });
              }}
            >
              <input
                className="input"
                placeholder="Search activities…"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              <button className="btn btn-primary">
                <Search size={15} /> Search
              </button>
            </form>
            <div className="filter-pills">
              <button className={`pill${!group ? " active" : ""}`} onClick={() => setFilters({ keyword })}>
                All
              </button>
              <button
                className={`pill${group === "true" ? " active" : ""}`}
                onClick={() => setFilters({ group: "true" })}
              >
                Group
              </button>
              <button
                className={`pill${group === "false" ? " active" : ""}`}
                onClick={() => setFilters({ group: "false" })}
              >
                Private
              </button>
            </div>
          </div>

          {loading ? (
            <div className="spinner" />
          ) : error ? (
            <EmptyState message="Couldn't load activities — is the backend running on :8081?" />
          ) : data?.content?.length ? (
            <>
              <div className="grid grid-3">
                {data.content.map((activity) => (
                  <ActivityCard key={activity.idItem} activity={activity} onBook={setBooking} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={data.totalPages}
                onChange={(p) =>
                  setFilters({ keyword, group, page: p })
                }
              />
            </>
          ) : (
            <EmptyState message="No activities match your search." />
          )}
        </div>
      </section>

      {booking && (
        <BookingModal item={booking} type="ACTIVITY" onClose={() => setBooking(null)} />
      )}
    </>
  );
}
