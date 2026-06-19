# MedinaMap — Frontend

React (Vite) frontend for the MedinaMap Spring Boot backend
(`../MedinaMapBackEnd`). Uses the official brand assets from
`../MedinaMap-20260611T210312Z-3-001/MedinaMap/MedinaMap Logos` (copied into
`src/assets/logos`, recolored at runtime via CSS masks).

## Run

```bash
npm install
npm run dev      # http://localhost:3000
```

The dev server proxies `/api/*` to the backend on `http://localhost:8081`
(see `vite.config.js`), so start the backend (and its PostgreSQL database)
first:

```bash
cd ../MedinaMapBackEnd/MedinaMapBackEnd
./mvnw spring-boot:run
```

Port 3000 matters: it's the origin allowed by the backend's `@CrossOrigin`
annotations.

## Pages

| Route | Backend endpoints used |
| --- | --- |
| `/` | `GET /api/city/public/cities`, `GET /api/packs/public/packs` |
| `/destinations` | `GET /api/city/public/cities?name&tag` |
| `/destinations/:id` | city via Link state + public list; hotels/restaurants/activities filtered by city |
| `/packs`, `/packs/:id` | `GET /api/packs/public/packs?level` |
| `/activities` | `GET /api/activity/public/getActivities?keyword`, `/public/group-status` |
| `/hotels` | `GET /api/establishment/hotel/public/getAllHotels?cityName&hotelName` |
| `/restaurants` | `GET /api/establishment/restaurants/public/restaurants?types&cityName&keyword`, `/public/cuisine-types` |
| `/login`, `/register` | `POST /api/auth/login`, `POST /api/clients/register` |
| Booking modal | `POST /api/booking/createBooking?clientId&itemId&type&couponCode` (CLIENT role) |

## 3D Morocco map (home page)

`src/components/MoroccoMap3D.jsx` renders an interactive extruded map of
Morocco with three.js (lazy-loaded so the library stays out of the main
bundle). The land is vertex-colored with a south-to-north terrain gradient
(Sahara orange → Atlas gold → green Rif), cities appear as pulsing pins
(hover for a tooltip, click to open the destination), and selecting a pack
in the side list draws its itinerary as a glowing turquoise arc with a
travelling comet. The country outline comes from
`src/assets/morocco-outline.js` (derived from johan/world.geo.json `MAR`,
which already includes the southern provinces). Falls back to a static
panel when WebGL is unavailable, and to curated cities/routes when the
backend is down.

## Auth notes

- Login stores the access token (`localStorage`) and the refresh token lives in
  the HttpOnly cookie set by the backend; the API client retries once after a
  `401/403` by calling `POST /api/auth/refresh`.
- Booking needs a `clientId`. It is captured automatically when an account is
  created through this app; accounts created elsewhere are asked for it once in
  the booking modal.

## Backend endpoints worth opening up later

`GET /api/city/{id}`, `GET /api/packs/{id}` and `GET /api/activity/{id}` are
currently admin-only (`/api/**` requires `ROLE_ADMIN` in `SecurityConfig`), so
the detail pages fall back to scanning the public list endpoints. Adding
public `/public/{id}` variants would simplify that.
