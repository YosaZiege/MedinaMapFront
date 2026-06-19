import { Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import Activities from "./pages/Activities";
import CityDetail from "./pages/CityDetail";
import Destinations from "./pages/Destinations";
import Home from "./pages/Home";
import Hotels from "./pages/Hotels";
import Login from "./pages/Login";
import PackDetail from "./pages/PackDetail";
import Packs from "./pages/Packs";
import Register from "./pages/Register";
import Restaurants from "./pages/Restaurants";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/destinations/:id" element={<CityDetail />} />
          <Route path="/packs" element={<Packs />} />
          <Route path="/packs/:id" element={<PackDetail />} />
          <Route path="/activities" element={<Activities />} />
          <Route path="/hotels" element={<Hotels />} />
          <Route path="/restaurants" element={<Restaurants />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
