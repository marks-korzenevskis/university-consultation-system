import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import Logo from "../components/Logo.jsx";
import {
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  UserIcon,
} from "../components/icons.jsx";
import "./LoginPage.css";

export default function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null); // null or an Error from api.js
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    setSending(true); // the old error stays until the new answer arrives
    try {
      await login(username, password);
    } catch (err) {
      setError(err);
      setSending(false);
    }
  }

  // Wrong credentials get the text from the wireframe, other errors keep their own
  const errorText =
    error?.status === 401
      ? "Jūsu pieslēgšanas dati var būt nepareizi. Lūdzu, mēģiniet vēlreiz."
      : error?.message;

  return (
    <div className="login">
      <svg
        className="login__wave"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 10C270-8 420 190 600 330C850 525 1120 555 1360 665C1590 775 1660 1045 1920 1080" />
      </svg>

      <main className="login__card">
        <Logo />
        <h1>Pieslēgties</h1>
        <p className="login__subtitle">Ievadi sava konta piekļuves datus</p>

        <form onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="login__error">
              <div>
                <div className="alert" role="alert">
                  <strong>Neizdevās pieslēgties</strong>
                  <p>{errorText}</p>
                </div>
              </div>
            </div>
          )}

          <label htmlFor="username">Lietotājvārds</label>
          <div className="field">
            <UserIcon />
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ievadi lietotājvārdu"
              autoComplete="username"
              autoCapitalize="none"
              aria-invalid={Boolean(error)}
            />
          </div>

          <label htmlFor="password">Parole</label>
          <div className="field">
            <LockIcon />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ievadi paroli"
              autoComplete="current-password"
              aria-invalid={Boolean(error)}
            />
            <button
              type="button"
              className="field__toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Paslēpt paroli" : "Rādīt paroli"}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>

          <button
            type="submit"
            className="button button--primary"
            disabled={sending}
          >
            Pieslēgties
          </button>
        </form>
      </main>
    </div>
  );
}
