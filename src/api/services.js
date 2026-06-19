import { request } from "./client";

// ---- Public catalogue ----

export const fetchCities = ({ name, tag, page = 0, size = 8 } = {}) =>
  request("/city/public/cities", { params: { name, tag, page, size } });

export const fetchActivities = ({ keyword, page = 0, size = 9 } = {}) =>
  request("/activity/public/getActivities", { params: { keyword, page, size } });

export const fetchActivitiesByGroup = ({ isGroup, page = 0, size = 9 } = {}) =>
  request("/activity/public/group-status", { params: { isGroup, page, size } });

export const fetchHotels = ({ cityName, hotelName, page = 0, size = 9 } = {}) =>
  request("/establishment/hotel/public/getAllHotels", {
    params: { cityName, hotelName, page, size },
  });

export const fetchRestaurants = ({ types, cityName, keyword, page = 0, size = 9 } = {}) =>
  request("/establishment/restaurants/public/restaurants", {
    params: { types, cityName, keyword, page, size },
  });

export const fetchCuisineTypes = () =>
  request("/establishment/restaurants/public/cuisine-types");

export const fetchPacks = ({ level, page = 0, size = 9 } = {}) =>
  request("/packs/public/packs", { params: { level, page, size } });

// ---- Auth ----

export const login = (userName, password) =>
  request("/auth/login", { method: "POST", body: { userName, password } });

export const registerClient = (client) =>
  request("/clients/register", { method: "POST", body: client });

// ---- Bookings (requires CLIENT role) ----

export const createBooking = ({ clientId, itemId, type, couponCode, booking }) =>
  request("/booking/createBooking", {
    method: "POST",
    params: { clientId, itemId, type, couponCode },
    body: booking,
  });

// ---- Helpers ----

export const DIFFICULTY_LEVELS = ["EASY", "MODERATE", "HARD"];
export const TRAVEL_STYLES = ["BACKPACKER", "LUXURY", "ADVENTURER", "WELLNESS_RELAX"];

export function prettyEnum(value) {
  if (!value) return "";
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function formatPrice(price) {
  if (price === null || price === undefined) return "—";
  return `${Number(price).toLocaleString("en-US")} MAD`;
}
