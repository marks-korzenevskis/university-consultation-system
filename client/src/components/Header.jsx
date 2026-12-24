import { NavLink } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { roles } from "../roles.js";
import Logo from "./Logo.jsx";
import "./Header.css";

export default function Header() {
  const { user, logout } = useAuth();
  const showToast = useToast();

  async function handleLogout() {
    try {
      await logout();
    } catch (err) {
      showToast("error", "Neizdevās iziet", err.message); // PPS 3.2.1
    }
  }

  return (
    <header className="header">
      <Logo width={48} />

      <nav className="header__nav">
        {roles[user.role].links.map((link) => (
          <NavLink key={link.to} to={link.to} className="header__link">
            {link.label}
          </NavLink>
        ))}
      </nav>

      {/* PPS 3.1.12, PPA 5.12.1 */}
      <button
        type="button"
        className="button button--outline header__logout"
        onClick={handleLogout}
      >
        Iziet
      </button>
    </header>
  );
}
