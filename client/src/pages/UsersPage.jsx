import { useEffect, useState } from "react";
import { api } from "../api.js";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { SearchIcon } from "../components/icons.jsx";
import Loader from "../components/Loader.jsx";
import UserFilters from "../components/UserFilters.jsx";
import { filterUsers } from "../filterUsers.js";
import { roles } from "../roles.js";
import "./UsersPage.css";

const noFilters = { search: "", role: "", status: "" };

// User management, list part (PPS 3.1.10, PPA 5.9.1)
export default function UsersPage() {
  const [users, setUsers] = useState(null); // null = still loading
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0); // changes when we retry
  const [filters, setFilters] = useState(noFilters);

  useEffect(() => {
    api
      .get("/users")
      .then(setUsers)
      .catch((err) => setError(err.message));
  }, [attempt]); // runs when the page is opened and on every retry

  function retry() {
    setError("");
    setAttempt(attempt + 1);
  }

  // calculated on every render, so it needs no state of its own
  const visible = users && filterUsers(users, filters);

  return (
    <>
      <h1>Lietotāji</h1>
      <p className="page__subtitle">Sistēmas lietotāju pārvaldība.</p>

      {error && <ErrorMessage text={error} onRetry={retry} />}
      {!users && !error && <Loader />}
      {users && (
        <>
          <UserFilters filters={filters} onChange={setFilters} />
          {visible.length > 0 ? (
            <UserTable users={visible} />
          ) : (
            <EmptyState
              icon={<SearchIcon />}
              title="Neviens lietotājs netika atrasts"
              text="Mēģiniet mainīt meklēšanu vai filtrus."
            >
              <button
                type="button"
                className="button button--outline"
                onClick={() => setFilters(noFilters)}
              >
                Notīrīt filtrus
              </button>
            </EmptyState>
          )}
        </>
      )}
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
