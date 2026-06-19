import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchCities } from "../api/services";
import { CityCard } from "../components/cards";
import EmptyState from "../components/EmptyState";
import { Search } from "../components/icons";
import Pagination from "../components/Pagination";
import { usePage } from "../hooks";

export default function Destinations() {
  const [params, setParams] = useSearchParams();
  const name = params.get("name") || "";
  const tag = params.get("tag") || "";
  const page = Number(params.get("page") || 0);
  const [searchInput, setSearchInput] = useState(name);

  const { data, loading, error } = usePage(
    () => fetchCities({ name: name || undefined, tag: tag || undefined, page, size: 8 }),
    [name, tag, page]
  );

  function submit(e) {
    e.preventDefault();
    const next = {};
    if (searchInput) next.name = searchInput;
    setParams(next);
  }

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1>Destinations</h1>
          <p>Every medina, coast and desert town on the map — pick your next stop.</p>
        </div>
      </div>
      <section className="section">
        <div className="container">
          <form className="toolbar" onSubmit={submit}>
            <input
              className="input"
              placeholder="Search a city…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button className="btn btn-primary">
              <Search size={15} /> Search
            </button>
            {(name || tag) && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setSearchInput("");
                  setParams({});
                }}
              >
                Clear
              </button>
            )}
          </form>

          {loading ? (
            <div className="spinner" />
          ) : error ? (
            <EmptyState message="Couldn't load destinations — is the backend running on :8081?" />
          ) : data?.content?.length ? (
            <>
              <div className="grid grid-4">
                {data.content.map((city) => (
                  <CityCard key={city.cityId} city={city} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={data.totalPages}
                onChange={(p) => setParams({ ...(name && { name }), ...(tag && { tag }), page: p })}
              />
            </>
          ) : (
            <EmptyState message={`No destinations found${name ? ` for “${name}”` : ""}.`} />
          )}
        </div>
      </section>
    </>
  );
}
