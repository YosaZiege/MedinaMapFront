import { Link } from "react-router-dom";
import { formatPrice, prettyEnum } from "../api/services";
import Logo from "./Logo";
import { Bed, Clock, MapPin, Phone, Star, Users, Utensils } from "./icons";

function Media({ src, alt, price, title, subtitle }) {
  const shaded = Boolean(title);
  return (
    <div className={`card-media${shaded ? " shaded" : ""}`}>
      {src ? <img src={src} alt={alt || ""} loading="lazy" /> : <Logo variant="icon" height={64} color="" />}
      {price !== undefined && <span className="price-badge">From {formatPrice(price)}</span>}
      {title && <span className="overlay-title">{title}</span>}
      {subtitle && <span className="overlay-sub">{subtitle}</span>}
    </div>
  );
}

export function CityCard({ city }) {
  return (
    <Link to={`/destinations/${city.cityId}`} state={{ city }} className="card">
      <Media src={city.imageUrl} alt={city.name} title={city.name} subtitle={city.tagLine} />
      <div className="card-body">
        <p className="card-text">{city.description}</p>
        {city.tags?.length > 0 && (
          <div className="chips">
            {city.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="chip">{tag}</span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}

export function PackCard({ pack, onBook }) {
  const itemCount = pack.bookingItemList?.length ?? 0;
  return (
    <div className="card">
      <Media price={pack.price} />
      <div className="card-body">
        <h3 className="card-title">{pack.packName}</h3>
        <div className="meta-row">
          <Clock /> {pack.totalDays} {pack.totalDays === 1 ? "day" : "days"}
        </div>
        <div className="chips">
          {pack.defucultyLevel && <span className="chip">{prettyEnum(pack.defucultyLevel)}</span>}
          <span className="chip neutral">{itemCount} experience{itemCount === 1 ? "" : "s"}</span>
        </div>
        <div className="card-footer">
          <Link to={`/packs/${pack.idItem}`} state={{ pack }} className="btn btn-outline btn-sm">
            View details
          </Link>
          <button className="btn btn-primary btn-sm" onClick={() => onBook(pack)}>
            Book now
          </button>
        </div>
      </div>
    </div>
  );
}

export function ActivityCard({ activity, onBook }) {
  const image = activity.imagesList?.[0]?.imageUrl;
  const isGroup = activity.groupActivity ?? activity.isGroupActivity;
  return (
    <div className="card">
      <Media src={image} alt={activity.title} price={activity.price} />
      <div className="card-body">
        <h3 className="card-title">{activity.title}</h3>
        <p className="card-text">{activity.description}</p>
        {activity.durationEstimate && (
          <div className="meta-row"><Clock /> {activity.durationEstimate}</div>
        )}
        {activity.meetingPoint && (
          <div className="meta-row"><MapPin /> {activity.meetingPoint}</div>
        )}
        <div className="chips">
          <span className="chip">
            <Users size={13} /> {isGroup ? `Group · up to ${activity.capacityMax}` : "Private"}
          </span>
          {activity.timeOfDay && <span className="chip neutral">{activity.timeOfDay}</span>}
        </div>
        <div className="card-footer">
          <button className="btn btn-primary btn-sm" onClick={() => onBook(activity)}>
            Book now
          </button>
        </div>
      </div>
    </div>
  );
}

export function HotelCard({ hotel, onBook }) {
  const stars = hotel.starRating ?? 0;
  return (
    <div className="card">
      <Media price={hotel.price} />
      <div className="card-body">
        <h3 className="card-title">{hotel.name}</h3>
        {stars > 0 && (
          <div className="meta-row" style={{ color: "var(--amber)" }}>
            {Array.from({ length: stars }, (_, i) => (
              <Star key={i} filled size={15} />
            ))}
          </div>
        )}
        <p className="card-text">{hotel.shortDescription}</p>
        <div className="meta-row">
          <MapPin /> {[hotel.area, hotel.city?.name, hotel.address].filter(Boolean).join(" · ") || "Morocco"}
        </div>
        {hotel.numberContact && (
          <div className="meta-row"><Phone /> {hotel.numberContact}</div>
        )}
        <div className="card-footer">
          <span className="chip"><Bed size={13} /> Hotel</span>
          <button className="btn btn-primary btn-sm" style={{ marginLeft: "auto" }} onClick={() => onBook(hotel)}>
            Book now
          </button>
        </div>
      </div>
    </div>
  );
}

export function RestaurantCard({ restaurant, onBook }) {
  return (
    <div className="card">
      <Media price={restaurant.price} />
      <div className="card-body">
        <h3 className="card-title">{restaurant.name}</h3>
        <p className="card-text">{restaurant.shortDescription}</p>
        <div className="meta-row">
          <MapPin /> {[restaurant.area, restaurant.city?.name].filter(Boolean).join(" · ") || "Morocco"}
        </div>
        <div className="chips">
          <span className="chip"><Utensils size={13} /> Restaurant</span>
          {restaurant.cuisineTypes?.slice(0, 2).map((c) => (
            <span key={c} className="chip neutral">{prettyEnum(c)}</span>
          ))}
          {(restaurant.reservationRequired) && <span className="chip warn">Reservation required</span>}
        </div>
        <div className="card-footer">
          <button className="btn btn-primary btn-sm" onClick={() => onBook(restaurant)}>
            Book a table
          </button>
        </div>
      </div>
    </div>
  );
}
