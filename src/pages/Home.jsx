import { lazy, Suspense, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchCities, fetchPacks, prettyEnum } from "../api/services";
import BookingModal from "../components/BookingModal";
import { CityCard, PackCard } from "../components/cards";
import EmptyState from "../components/EmptyState";
import { ArrowRight, Calendar, Compass, MapPin, Search } from "../components/icons";
import Logo from "../components/Logo";
import { usePage } from "../hooks";

const MoroccoMap3D = lazy(() => import("../components/MoroccoMap3D"));

const REGIONS = [
  { name: "Agadir Region", query: "Agadir" },
  { name: "Marrakech-Safi", query: "Marrakech" },
  { name: "Casablanca-Settat", query: "Casablanca" },
  { name: "Fès-Meknès", query: "Fès" },
  { name: "Tangier-Tetouan", query: "Tangier" },
];

/* Shown on the 3D map whenever the backend has no cities (or is down). */
const FALLBACK_CITIES = [
  { name: "Marrakech", tagLine: "The Red City", latitude: 31.6295, longitude: -7.9811 },
  { name: "Fès", tagLine: "Cultural capital", latitude: 34.0331, longitude: -5.0003 },
  { name: "Casablanca", tagLine: "Atlantic metropolis", latitude: 33.5731, longitude: -7.5898 },
  { name: "Rabat", tagLine: "Capital of light", latitude: 34.0209, longitude: -6.8416 },
  { name: "Chefchaouen", tagLine: "The Blue Pearl", latitude: 35.1688, longitude: -5.2636 },
  { name: "Tangier", tagLine: "Gate of Africa", latitude: 35.7595, longitude: -5.834 },
  { name: "Essaouira", tagLine: "Wind city of Africa", latitude: 31.5085, longitude: -9.7595 },
  { name: "Agadir", tagLine: "Sun & surf", latitude: 30.4278, longitude: -9.5981 },
  { name: "Merzouga", tagLine: "Gateway to the dunes", latitude: 31.0802, longitude: -4.0135 },
  { name: "Ouarzazate", tagLine: "Door of the desert", latitude: 30.9189, longitude: -6.8934 },
  { name: "Laayoune", tagLine: "Saharan crossroads", latitude: 27.1253, longitude: -13.1625 },
  { name: "Dakhla", tagLine: "Lagoon of the south", latitude: 23.6848, longitude: -15.958 },
];

const cityCoords = (name) => FALLBACK_CITIES.find((c) => c.name === name);

/* Curated showcase routes used when packs carry no geo data. */
const SIGNATURE_ROUTES = [
  {
    packName: "Imperial Cities",
    totalDays: 5,
    defucultyLevel: "MODERATE",
    route: ["Casablanca", "Rabat", "Fès", "Marrakech"].map(cityCoords),
  },
  {
    packName: "Atlantic Coast",
    totalDays: 4,
    defucultyLevel: "EASY",
    route: ["Tangier", "Rabat", "Casablanca", "Essaouira", "Agadir"].map(cityCoords),
  },
  {
    packName: "Desert Expedition",
    totalDays: 6,
    defucultyLevel: "HARD",
    route: ["Marrakech", "Ouarzazate", "Merzouga"].map(cityCoords),
  },
];

/* Pull an ordered, de-duplicated list of geo-tagged cities out of a pack's
   itinerary (establishments carry a city; activities usually don't). */
function packRoute(pack) {
  const seen = new Set();
  const points = [];
  const days = [...(pack.bookingItemList || [])].sort((a, b) => a.jour - b.jour);
  for (const day of days) {
    const city = day.bookingItem?.city;
    if (city?.latitude != null && city?.longitude != null && !seen.has(city.name)) {
      seen.add(city.name);
      points.push(city);
    }
  }
  return points;
}

export default function Home() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [activeRegion, setActiveRegion] = useState(0);
  const [activeRoute, setActiveRoute] = useState(0);
  const [bookingPack, setBookingPack] = useState(null);

  const cities = usePage(() => fetchCities({ page: 0, size: 8 }), []);
  const packs = usePage(() => fetchPacks({ page: 0, size: 6 }), []);

  const mapCities = useMemo(() => {
    const fromApi = (cities.data?.content || []).filter(
      (c) => c.latitude != null && c.longitude != null
    );
    return fromApi.length ? fromApi : FALLBACK_CITIES;
  }, [cities.data]);

  const mapRoutes = useMemo(() => {
    const fromPacks = (packs.data?.content || [])
      .map((pack) => ({ ...pack, route: packRoute(pack) }))
      .filter((pack) => pack.route.length >= 2)
      .slice(0, 4);
    return fromPacks.length ? fromPacks : SIGNATURE_ROUTES;
  }, [packs.data]);

  const routeIndex = Math.min(activeRoute, mapRoutes.length - 1);

  function openCity(city) {
    if (city.cityId != null) navigate(`/destinations/${city.cityId}`, { state: { city } });
    else navigate(`/destinations?name=${encodeURIComponent(city.name)}`);
  }

  function submitSearch(e) {
    e.preventDefault();
    navigate(`/destinations${search ? `?name=${encodeURIComponent(search)}` : ""}`);
  }

  return (
    <>
      {/* ===== Hero ===== */}
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <span className="hero-kicker">
              <Compass size={15} /> Interactive travel experiences
            </span>
            <h1>
              Discover Morocco's
              <br />
              hidden gems
            </h1>
            <p className="lead">
              Curated packs, authentic activities, riads and food spots across
              the medinas of Morocco — tailored for adventurers.
            </p>
            <form className="hero-actions" onSubmit={submitSearch}>
              <input
                className="input"
                placeholder="Where to? e.g. Marrakech"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search destinations"
              />
              <button className="btn btn-primary btn-lg" type="submit">
                <Search size={17} /> Explore
              </button>
            </form>
            <div className="hero-stats">
              <div className="hero-stat">
                <strong>12+</strong>
                <span>Destinations</span>
              </div>
              <div className="hero-stat">
                <strong>40+</strong>
                <span>Curated activities</span>
              </div>
              <div className="hero-stat">
                <strong>4.8★</strong>
                <span>Traveler rating</span>
              </div>
            </div>
          </div>
          <div className="hero-art">
            <Logo variant="vertical-2" height={300} color="white" style={{ opacity: 0.95 }} />
          </div>
        </div>
      </section>

      {/* ===== Fly over Morocco (3D map) ===== */}
      <section className="map3d-section" id="map3d">
        <div className="container map3d-grid">
          <div className="map3d-info">
            <div className="section-kicker light">Interactive map</div>
            <h2 className="section-title">Fly over Morocco</h2>
            <p>
              Pick an adventure to trace its route across the kingdom — drag
              the map to look around, tap a pin to explore a destination.
            </p>
            <div className="map3d-pack-list">
              {mapRoutes.map((pack, index) => (
                <button
                  key={pack.idItem ?? pack.packName}
                  className={`map3d-pack-item${index === routeIndex ? " active" : ""}`}
                  onClick={() => setActiveRoute(index)}
                >
                  <Compass size={17} />
                  {pack.packName}
                  <span className="meta">
                    <span>
                      <Calendar size={13} /> {pack.totalDays} days
                    </span>
                    <span>{prettyEnum(pack.defucultyLevel)}</span>
                  </span>
                </button>
              ))}
            </div>
            <Link to="/packs" className="btn btn-light">
              Browse all packs <ArrowRight size={15} />
            </Link>
          </div>
          <Suspense fallback={<div className="map3d-canvas-wrap map3d-fallback"><div className="spinner light" /></div>}>
            <MoroccoMap3D
              cities={mapCities}
              route={mapRoutes[routeIndex]?.route}
              onCityClick={openCity}
            />
          </Suspense>
        </div>
      </section>

      {/* ===== Popular Destinations (Design-1) ===== */}
      <section className="section">
        <div className="container">
          <div className="section-head row">
            <div>
              <div className="section-kicker">Destinations</div>
              <h2 className="section-title">Popular Destinations</h2>
              <p className="section-sub">
                Curated experiences across Morocco's most captivating cities.
              </p>
            </div>
            <Link to="/destinations" className="btn btn-ghost">
              View all <ArrowRight size={15} />
            </Link>
          </div>
          {cities.loading ? (
            <div className="spinner" />
          ) : cities.error ? (
            <EmptyState message="Couldn't load destinations — is the backend running on :8081?" />
          ) : cities.data?.content?.length ? (
            <div className="grid grid-4">
              {cities.data.content.map((city) => (
                <CityCard key={city.cityId} city={city} />
              ))}
            </div>
          ) : (
            <EmptyState message="No destinations yet. Add some cities from the admin side!" />
          )}
        </div>
      </section>

      {/* ===== Choose Your Adventure (Design-2) ===== */}
      <section className="section alt">
        <div className="container">
          <div className="section-head" style={{ textAlign: "center" }}>
            <div className="section-kicker">Tailored experiences</div>
            <h2 className="section-title">Choose Your Adventure</h2>
          </div>
          {packs.loading ? (
            <div className="spinner" />
          ) : packs.error || !packs.data?.content?.length ? (
            <EmptyState message="No travel packs available right now." />
          ) : (
            <div className="grid grid-3">
              {packs.data.content.map((pack) => (
                <PackCard key={pack.idItem} pack={pack} onBook={setBookingPack} />
              ))}
            </div>
          )}
          <div style={{ textAlign: "center", marginTop: 36 }}>
            <Link to="/packs" className="btn btn-primary btn-lg">
              Browse all packs <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Explore by Region (Design-3 / Design-9) ===== */}
      <section className="section">
        <div className="container explore-grid">
          <div>
            <div className="section-head">
              <div className="section-kicker">Map it out</div>
              <h2 className="section-title">Explore by Region</h2>
            </div>
            <div className="region-list">
              {REGIONS.map((region, index) => (
                <button
                  key={region.name}
                  className={`region-item${index === activeRegion ? " active" : ""}`}
                  onClick={() => setActiveRegion(index)}
                >
                  <MapPin size={17} />
                  {region.name}
                  <span className="arrow">
                    <ArrowRight size={16} />
                  </span>
                </button>
              ))}
            </div>
            <p style={{ color: "var(--muted)", fontSize: 13.5, marginTop: 18 }}>
              Click any region to discover packages and destinations.
            </p>
          </div>
          <div className="region-panel">
            <div style={{ textAlign: "center", padding: 32 }}>
              <Logo variant="icon" height={84} />
              <h3 style={{ color: "var(--navy-900)", margin: "18px 0 6px" }}>
                {REGIONS[activeRegion].name}
              </h3>
              <p style={{ color: "var(--muted)", margin: "0 0 22px", fontSize: 14.5 }}>
                Discover curated stays, food and adventures around{" "}
                {REGIONS[activeRegion].query}.
              </p>
              <Link
                to={`/destinations?name=${encodeURIComponent(REGIONS[activeRegion].query)}`}
                className="btn btn-primary"
              >
                View destinations <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {bookingPack && (
        <BookingModal item={bookingPack} type="PACK" onClose={() => setBookingPack(null)} />
      )}
    </>
  );
}
