import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { homePath } from "../roles.js";
import Header from "./Header.jsx";

// Shows the pages only to the given role (PPS 3.2.3). The server checks it again.
export default function ProtectedRoute({ role }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={homePath(user.role)} replace />;

  return (
    <>
      <Header />
      <main className="page">
        <Outlet /> {/* the matched page is rendered here */}
      </main>
    </>
  );
}
