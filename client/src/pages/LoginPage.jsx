import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    setError("");
    setSending(true);
    try {
      await login(username, password);
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  }

  return (
    <main className="login">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h1>Pieslēgties</h1>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <label>
          Lietotājvārds
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            aria-invalid={Boolean(error)}
          />
        </label>

        <label>
          Parole
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            aria-invalid={Boolean(error)}
          />
        </label>

        <button type="submit" disabled={sending}>
          Pieslēgties
        </button>
      </form>
    </main>
  );
}
