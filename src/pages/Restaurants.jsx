import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchCuisineTypes, fetchRestaurants, prettyEnum } from "../api/services";
import BookingModal from "../components/BookingModal";
import { RestaurantCard } from "../components/cards";
import EmptyState from "../components/EmptyState";
import { Search } from "../components/icons";
import Pagination from "../components/Pagination";
import { usePage } from "../hooks";

export default function Restaurants() {
  const [params, setParams] = useSearchParams();
  const keyword = params.get("keyword") || "";
  const cityName = params.get("city") || "";
  const cuisine = params.get("cuisine") || "";
  const page = Number(params.get("page") || 0);
  const [keywordInput, setKeywordInput] = useState(keyword);
  const [cityInput, setCityInput] = useState(cityName);
  const [cuisines, setCuisines] = useState([]);
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    fetchCuisineTypes().then(setCuisines).catch(() => setCuisines([]));
  }, []);

  const { data, loading, error } = usePage(
    () =>
      fetchRestaurants({
        keyword: keyword || undefined,
        cityName: cityName || undefined,
        types: cuisine ? [cuisine] : undefined,
        page,
        size: 9,
      }),
    [keyword, cityName, cuisine, page]
  );

  function buildParams(extra = {}) {
    const next = { ...extra };
    if (keyword) next.keyword = keyword;
    if (cityName) next.city = cityName;
    if (cuisine) next.cuisine = cuisine;
    return { ...next, ...extra };
  }

  function submit(e) {
    e.preventDefault();
    const next = {};
    if (keywordInput) next.keyword = keywordInput;
    if (cityInput) next.city = cityInput;
    if (cuisine) next.cuisine = cuisine;
    setParams(next);
  }

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1>Restaurants</h1>
          <p>Traditional Moroccan tables, street food gems and modern kitchens.</p>
        </div>
      </div>
      <section className="section">
        <div className="container">
          <form className="toolbar" onSubmit={submit}>
            <input
              className="input"
              placeholder="Search restaurants…"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
            />
            <input
              className="input"
              placeholder="City…"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
            />
            <button className="btn btn-primary">
              <Search size={15} /> Search
            </button>
          </form>

          {cuisines.length > 0 && (
            <div className="filter-pills" style={{ marginBottom: 30 }}>
              <button
                className={`pill${!cuisine ? " active" : ""}`}
                onClick={() => setParams(buildParams({ cuisine: undefined }))}
              >
                All cuisines
              </button>
              {cuisines.map((type) => (
                <button
                  key={type}
                  className={`pill${cuisine === type ? " active" : ""}`}
                  onClick={() => {
                    const next = {};
                    if (keyword) next.keyword = keyword;
                    if (cityName) next.city = cityName;
                    next.cuisine = type;
                    setParams(next);
                  }}
                >
                  {prettyEnum(type)}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="spinner" />
          ) : error ? (
            <EmptyState message="Couldn't load restaurants — is the backend running on :8081?" />
          ) : data?.content?.length ? (
            <>
              <div className="grid grid-3">
                {data.content.map((restaurant) => (
                  <RestaurantCard
                    key={restaurant.idItem}
                    restaurant={restaurant}
                    onBook={setBooking}
                  />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={data.totalPages}
                onChange={(p) => setParams(buildParams({ page: p }))}
              />
            </>
          ) : (
            <EmptyState message="No restaurants match your search." />
          )}
        </div>
      </section>

      {booking && (
        <BookingModal item={booking} type="ESTABLISHMENT" onClose={() => setBooking(null)} />
      )}
    </>
  );
}
