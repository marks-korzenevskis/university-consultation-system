import { useEffect, useState } from "react";
import { api } from "../api.js";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { PencilIcon, PlusIcon, SearchIcon } from "../components/icons.jsx";
import Loader from "../components/Loader.jsx";
import Modal from "../components/Modal.jsx";
import Pagination from "../components/Pagination.jsx";
import UserFilters from "../components/UserFilters.jsx";
import UserForm from "../components/UserForm.jsx";
import { filterUsers } from "../filterUsers.js";
import { roles } from "../roles.js";
import "./UsersPage.css";

const noFilters = { search: "", role: "", status: "" };
const PAGE_SIZE = 5; // users per page, as in PPA Fig. 24

// User management, list part (PPS 3.1.10, PPA 5.9.1)
export default function UsersPage() {
  const [users, setUsers] = useState(null); // null = still loading
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0); // changes when we retry
  const [filters, setFilters] = useState(noFilters);
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false); // is the modal open?
  const [editingId, setEditingId] = useState(null); // user being edited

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

  function handleCreated() {
    setCreating(false);
    changeFilters(noFilters); // so the new account is not hidden
    setAttempt(attempt + 1); // load the list again
  }

  function handleEdited() {
    setEditingId(null);
    setAttempt(attempt + 1); // filters and page stay as they are
  }

  // calculated on every render, so it needs no state of its own
  const visible = users && filterUsers(users, filters);
  const start = (page - 1) * PAGE_SIZE;

  // a new search starts from the first page
  function changeFilters(next) {
    setFilters(next);
    setPage(1);
  }

  return (
    <>
      <h1>Lietotāji</h1>
      <p className="page__subtitle">Sistēmas lietotāju pārvaldība.</p>

      {error && <ErrorMessage text={error} onRetry={retry} />}
      {!users && !error && <Loader />}
      {users && (
        <>
          <UserFilters filters={filters} onChange={changeFilters}>
            <button
              type="button"
              className="button button--primary button--icon"
              onClick={() => setCreating(true)}
            >
              <PlusIcon />
              Izveidot lietotāju
            </button>
          </UserFilters>
          {visible.length > 0 ? (
            <>
              <UserTable
                users={visible.slice(start, start + PAGE_SIZE)}
                onEdit={setEditingId}
              />
              <Pagination
                page={page}
                pageSize={PAGE_SIZE}
                total={visible.length}
                onChange={setPage}
              />
            </>
          ) : (
            <EmptyState
              icon={<SearchIcon />}
              title="Neviens lietotājs netika atrasts"
              text="Mēģiniet mainīt meklēšanu vai filtrus."
            >
              <button
                type="button"
                className="button button--outline"
                onClick={() => changeFilters(noFilters)}
              >
                Notīrīt filtrus
              </button>
            </EmptyState>
          )}
        </>
      )}

      {creating && (
        <Modal
          title="Izveidot lietotāju"
          subtitle="Pievieno jaunu sistēmas lietotāju."
          onClose={() => setCreating(false)}
        >
          <UserForm
            onCancel={() => setCreating(false)}
            onSaved={handleCreated}
          />
        </Modal>
      )}

      {editingId !== null && (
        <Modal
          title="Labot lietotāja kontu"
          subtitle="Atjauno lietotāja informāciju."
          onClose={() => setEditingId(null)}
        >
          <UserForm
            userId={editingId}
            onCancel={() => setEditingId(null)}
            onSaved={handleEdited}
          />
        </Modal>
      )}
    </>
  );
}

function UserTable({ users, onEdit }) {
  return (
    <table className="users">
      <thead>
        <tr>
          <th>Lietotājvārds</th>
          <th>Vārds</th>
          <th>Uzvārds</th>
          <th>Loma</th>
          <th>Statuss</th>
          <th>Darbības</th>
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
            <td className="users__actions">
              <button
                type="button"
                className="icon-button"
                aria-label={`Labot ${user.username ?? "dzēstu kontu"}`}
                title={user.isDeleted ? "Dzēstu kontu nevar labot" : "Labot"}
                disabled={user.isDeleted}
                onClick={() => onEdit(user.id)}
              >
                <PencilIcon />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
