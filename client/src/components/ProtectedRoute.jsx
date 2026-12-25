import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { homePath } from "../roles.js";
import Wave from "./Wave.jsx";
import Header from "./Header.jsx";

// Shows the pages only to the given role (PPS 3.2.3). The server checks it again.
export default function ProtectedRoute({ role }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={homePath(user.role)} replace />;

  return (
    <>
      <Header />
      <div className="content">
        {/* a lower and taller viewBox: the start hides above, nothing is cut below */}
        <Wave className="content__wave" viewBox="0 150 1920 1100" />
        <main className="page">
          <Outlet /> {/* the matched page is rendered here */}
        </main>
      </div>
    </>
  );
}
