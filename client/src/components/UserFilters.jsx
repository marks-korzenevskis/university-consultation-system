import { SearchIcon } from "./icons.jsx";
import "./UserFilters.css";

// Search and filters above the user list (PPA Fig. 24, DECISIONS D-004)
export default function UserFilters({ filters, onChange, children }) {
  // returns a handler that changes one filter and keeps the others
  const set = (name) => (event) =>
    onChange({ ...filters, [name]: event.target.value });

  return (
    <div className="user-filters">
      <div className="field user-filters__search">
        <SearchIcon />
        <input
          type="search"
          placeholder="Meklēt pēc lietotājvārda, vārda vai uzvārda..."
          aria-label="Meklēt lietotāju"
          value={filters.search}
          onChange={set("search")}
        />
      </div>

      <select
        className="select"
        aria-label="Loma"
        value={filters.role}
        onChange={set("role")}
      >
        <option value="">Visas lomas</option>
        <option value="student">Students</option>
        <option value="teacher">Pasniedzējs</option>
      </select>

      <select
        className="select"
        aria-label="Statuss"
        value={filters.status}
        onChange={set("status")}
      >
        <option value="">Visi statusi</option>
        <option value="active">Aktīvs</option>
        <option value="inactive">Neaktīvs</option>
      </select>

      {children}
    </div>
  );
}
