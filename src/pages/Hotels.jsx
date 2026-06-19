import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchHotels } from "../api/services";
import BookingModal from "../components/BookingModal";
import { HotelCard } from "../components/cards";
import EmptyState from "../components/EmptyState";
import { Search } from "../components/icons";
import Pagination from "../components/Pagination";
import { usePage } from "../hooks";

export default function Hotels() {
  const [params, setParams] = useSearchParams();
  const cityName = params.get("city") || "";
  const hotelName = params.get("name") || "";
  const page = Number(params.get("page") || 0);
  const [cityInput, setCityInput] = useState(cityName);
  const [nameInput, setNameInput] = useState(hotelName);
  const [booking, setBooking] = useState(null);

  const { data, loading, error } = usePage(
    () =>
      fetchHotels({
        cityName: cityName || undefined,
        hotelName: hotelName || undefined,
        page,
        size: 9,
      }),
    [cityName, hotelName, page]
  );

  function submit(e) {
    e.preventDefault();
    const next = {};
    if (cityInput) next.city = cityInput;
    if (nameInput) next.name = nameInput;
    setParams(next);
  }

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1>Hotels & Riads</h1>
          <p>From boutique riads in the heart of the medina to seaside resorts.</p>
        </div>
      </div>
      <section className="section">
        <div className="container">
          <form className="toolbar" onSubmit={submit}>
            <input
              className="input"
              placeholder="Hotel name…"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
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

          {loading ? (
            <div className="spinner" />
          ) : error ? (
            <EmptyState message="Couldn't load hotels — is the backend running on :8081?" />
          ) : data?.content?.length ? (
            <>
              <div className="grid grid-3">
                {data.content.map((hotel) => (
                  <HotelCard key={hotel.idItem} hotel={hotel} onBook={setBooking} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={data.totalPages}
                onChange={(p) =>
                  setParams({
                    ...(cityName && { city: cityName }),
                    ...(hotelName && { name: hotelName }),
                    page: p,
                  })
                }
              />
            </>
          ) : (
            <EmptyState message="No hotels match your search." />
          )}
        </div>
      </section>

      {booking && (
        <BookingModal item={booking} type="ESTABLISHMENT" onClose={() => setBooking(null)} />
      )}
    </>
  );
}
