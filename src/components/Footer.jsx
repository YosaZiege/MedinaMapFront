import { Link } from "react-router-dom";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo variant="icon" height={44} color="white" />
            <p className="desc">
              Discover Morocco's hidden gems with interactive travel experiences
              tailored for adventurers.
            </p>
          </div>
          <div>
            <h4>Destinations</h4>
            <ul>
              <li><Link to="/destinations">All destinations</Link></li>
              <li><Link to="/destinations?name=Agadir">Agadir</Link></li>
              <li><Link to="/destinations?name=Marrakech">Marrakech</Link></li>
              <li><Link to="/destinations?name=Essaouira">Essaouira</Link></li>
              <li><Link to="/destinations?name=Casablanca">Casablanca</Link></li>
            </ul>
          </div>
          <div>
            <h4>Experiences</h4>
            <ul>
              <li><Link to="/packs">Travel packs</Link></li>
              <li><Link to="/activities">Activities</Link></li>
              <li><Link to="/hotels">Hotels</Link></li>
              <li><Link to="/restaurants">Restaurants</Link></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><Link to="/">About us</Link></li>
              <li><Link to="/">Contact</Link></li>
              <li><Link to="/">Terms of service</Link></li>
              <li><Link to="/">Privacy policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <Logo variant="wordmark" height={34} color="white" />
          <span className="copyright">
            © {new Date().getFullYear()} MedinaMap. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}
