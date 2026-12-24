import { Navigate, Route, Routes } from "react-router";
import { useAuth } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import PlaceholderPage from "./pages/PlaceholderPage.jsx";
import { homePath } from "./roles.js";

export default function App() {
  const { user, loading } = useAuth();

  if (loading) return <p className="page">Ielādē...</p>;

  // Where to send someone who is at an unknown or forbidden address
  const fallback = user ? homePath(user.role) : "/login";

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to={fallback} replace /> : <LoginPage />}
      />

      <Route element={<ProtectedRoute role="student" />}>
        <Route
          path="/consultations"
          element={
            <PlaceholderPage
              title="Pieejamās konsultācijas"
              subtitle="Apskati savām studijām pieejamās konsultācijas un piesakies uz tām."
            />
          }
        />
        <Route
          path="/reservations"
          element={
            <PlaceholderPage
              title="Mani pieteikumi"
              subtitle="Konsultāciju saraksts, kurām tu esi pieteicies."
            />
          }
        />
      </Route>

      <Route element={<ProtectedRoute role="teacher" />}>
        <Route
          path="/my-consultations"
          element={
            <PlaceholderPage
              title="Manas konsultācijas"
              subtitle="Tavu izveidoto konsultāciju saraksts."
            />
          }
        />
      </Route>

      <Route element={<ProtectedRoute role="admin" />}>
        <Route
          path="/users"
          element={
            <PlaceholderPage
              title="Lietotāji"
              subtitle="Sistēmas lietotāju pārvaldība."
            />
          }
        />
      </Route>

      <Route path="*" element={<Navigate to={fallback} replace />} />
    </Routes>
  );
}
