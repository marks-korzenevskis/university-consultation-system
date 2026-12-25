import { useEffect, useState } from "react";
import { api } from "../api.js";
import Loader from "../components/Loader.jsx";
import { roles } from "../roles.js";
import "./UsersPage.css";

// User management, list part (PPS 3.1.10, PPA 5.9.1)
export default function UsersPage() {
  const [users, setUsers] = useState(null); // null = still loading
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/users")
      .then(setUsers)
      .catch((err) => setError(err.message));
  }, []); // [] = run once, when the page is opened

  return (
    <>
      <h1>Lietotāji</h1>
      <p className="page__subtitle">Sistēmas lietotāju pārvaldība.</p>

      {error && <p className="alert">{error}</p>}
      {!users && !error && <Loader />}
      {users && <UserTable users={users} />}
    </>
  );
}

function UserTable({ users }) {
  return (
    <table className="users">
      <thead>
        <tr>
          <th>Lietotājvārds</th>
          <th>Vārds</th>
          <th>Uzvārds</th>
          <th>Loma</th>
          <th>Statuss</th>
        </tr>
      </thead>
      <tbody>
        {users.map((user) => (
          <tr key={user.id}>
            {/* deleted accounts have no personal data (PPA 5.11), so show "-" */}
            <td className="users__username">{user.username ?? "-"}</td>
            <td className="users__first">{user.firstName ?? "-"}</td>
            <td className="users__last">{user.lastName ?? "-"}</td>
            <td className="users__role">
              <span className={`badge badge--${user.role}`}>
                {roles[user.role].name}
              </span>
            </td>
            <td className="users__status">
              <span
                className={`badge badge--${user.isDeleted ? "inactive" : "active"}`}
              >
                {user.isDeleted ? "Neaktīvs" : "Aktīvs"}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
