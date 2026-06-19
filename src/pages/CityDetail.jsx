import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { fetchActivities, fetchCities, fetchHotels, fetchRestaurants } from "../api/services";
import BookingModal from "../components/BookingModal";
import { ActivityCard, CityCard, HotelCard, RestaurantCard } from "../components/cards";
import EmptyState from "../components/EmptyState";
import { ArrowLeft, MapPin } from "../components/icons";
import { usePage } from "../hooks";

// The GET /api/city/{id} endpoint is admin-only, so we use the city passed
// through Link state and fall back to scanning the public list by id.
export default function CityDetail() {
  const { id } = useParams();
  const location = useLocation();
  const [city, setCity] = useState(location.state?.city ?? null);
  const [loadingCity, setLoadingCity] = useState(!city);
  const [booking, setBooking] = useState(null); // { item, type }

  useEffect(() => {
    if (city) return;
    let cancelled = false;
    (async () => {
      try {
        let page = 0;
        let found = null;
        let totalPages = 1;
        while (!found && page < totalPages && page < 10) {
          const result = await fetchCities({ page, size: 20 });
          totalPages = result.totalPages;
          found = result.content.find((c) => String(c.cityId) === id);
          page += 1;
        }
        if (!cancelled) setCity(found ?? null);
      } finally {
        if (!cancelled) setLoadingCity(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, city]);

  const hotels = usePage(
    () => (city ? fetchHotels({ cityName: city.name, size: 6 }) : Promise.resolve(null)),
    [city?.name]
  );
  const restaurants = usePage(
    () => (city ? fetchRestaurants({ cityName: city.name, size: 6 }) : Promise.resolve(null)),
    [city?.name]
  );
  const activities = usePage(
    () => (city ? fetchActivities({ keyword: city.name, size: 6 }) : Promise.resolve(null)),
    [city?.name]
  );
  const otherCities = usePage(() => fetchCities({ page: 0, size: 8 }), []);

  if (loadingCity) return <div className="spinner" />;
  if (!city) {
    return (
      <div className="container section">
        <EmptyState message="Destination not found." />
        <div style={{ textAlign: "center" }}>
          <Link to="/destinations" className="btn btn-primary">
            <ArrowLeft size={15} /> Back to destinations
          </Link>
        </div>
      </div>
    );
  }

  const activityList = city.activityList?.length
    ? city.activityList
    : activities.data?.content ?? [];

  return (
    <>
      {/* Hero matches Design-10: full-bleed image with navy shade */}
      <section className="detail-hero">
        {city.imageUrl && <img className="bg" src={city.imageUrl} alt="" />}
        <div className="shade" />
        <div className="container" style={{ textAlign: "center" }}>
          <nav className="breadcrumb" style={{ justifyContent: "center" }}>
            <Link to="/">Home</Link> / <Link to="/destinations">Destinations</Link> /{" "}
            <span style={{ color: "#fff" }}>{city.name}</span>
          </nav>
          <h1>{city.name}</h1>
          {city.tagLine && (
            <p style={{ marginInline: "auto", fontWeight: 600 }}>{city.tagLine}</p>
          )}
          <p style={{ marginInline: "auto" }}>{city.description}</p>
          {city.tags?.length > 0 && (
            <div className="chips" style={{ justifyContent: "center", marginTop: 16 }}>
              {city.tags.map((tag) => (
                <span key={tag} className="chip" style={{ background: "rgba(255,255,255,0.16)", color: "#fff" }}>
                  <MapPin size={12} /> {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      <CitySection
        title={`Things to do in ${city.name}`}
        kicker="Activities"
        loading={activities.loading}
        items={activityList}
        renderItem={(activity) => (
          <ActivityCard
            key={activity.idItem}
            activity={activity}
            onBook={(item) => setBooking({ item, type: "ACTIVITY" })}
          />
        )}
        emptyMessage="No activities listed for this destination yet."
      />

      <CitySection
        alt
        title={`Stay in ${city.name}`}
        kicker="Hotels & riads"
        loading={hotels.loading}
        items={hotels.data?.content ?? []}
        renderItem={(hotel) => (
          <HotelCard
            key={hotel.idItem}
            hotel={hotel}
            onBook={(item) => setBooking({ item, type: "ESTABLISHMENT" })}
          />
        )}
        emptyMessage="No hotels listed for this destination yet."
      />

      <CitySection
        title={`Eat in ${city.name}`}
        kicker="Restaurants"
        loading={restaurants.loading}
        items={restaurants.data?.content ?? []}
        renderItem={(restaurant) => (
          <RestaurantCard
            key={restaurant.idItem}
            restaurant={restaurant}
            onBook={(item) => setBooking({ item, type: "ESTABLISHMENT" })}
          />
        )}
        emptyMessage="No restaurants listed for this destination yet."
      />

      {/* Explore other destinations (Design-11) */}
      <section className="section alt">
        <div className="container">
          <div className="section-head" style={{ textAlign: "center" }}>
            <h2 className="section-title">Explore Other Destinations</h2>
            <p className="section-sub" style={{ marginInline: "auto" }}>
              Discover more amazing experiences across Morocco.
            </p>
          </div>
          <div className="grid grid-4">
            {(otherCities.data?.content ?? [])
              .filter((c) => String(c.cityId) !== id)
              .slice(0, 4)
              .map((c) => (
                <CityCard key={c.cityId} city={c} />
              ))}
          </div>
        </div>
      </section>

      {booking && (
        <BookingModal item={booking.item} type={booking.type} onClose={() => setBooking(null)} />
      )}
    </>
  );
}

function CitySection({ title, kicker, loading, items, renderItem, emptyMessage, alt }) {
  return (
    <section className={`section${alt ? " alt" : ""}`}>
      <div className="container">
        <div className="section-head">
          <div className="section-kicker">{kicker}</div>
          <h2 className="section-title">{title}</h2>
        </div>
        {loading ? (
          <div className="spinner" />
        ) : items.length ? (
          <div className="grid grid-3">{items.map(renderItem)}</div>
        ) : (
          <EmptyState message={emptyMessage} />
        )}
      </div>
    </section>
  );
}
