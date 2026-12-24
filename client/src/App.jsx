import { useAuth } from "./context/AuthContext.jsx";
import LoginPage from "./pages/LoginPage.jsx";

const roleNames = {
  student: "Students",
  teacher: "Pasniedzējs",
  admin: "Administrators",
};

export default function App() {
  const { user, loading, logout } = useAuth();

  if (loading) return <p>Ielādē...</p>;
  if (!user) return <LoginPage />;

  return (
    <>
      <header className="header">
        <strong>UKPS</strong>
        <span>
          {user.firstName} {user.lastName} ({roleNames[user.role]})
        </span>
        <button className="button button--primary" onClick={logout}>
          Iziet
        </button>
      </header>
      <main className="page">
        <h1>Sākuma lapa</h1>
      </main>
    </>
  );
}
