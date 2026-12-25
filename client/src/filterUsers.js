// "Bērziņš" -> "berzins", so the search works without Latvian letters too
const normalize = (text) =>
  text
    .toLowerCase()
    .normalize("NFD") // splits "ē" into "e" + accent mark
    .replace(/\p{Diacritic}/gu, ""); // removes the marks

export function filterUsers(users, { search, role, status }) {
  const query = normalize(search.trim());

  return users.filter((user) => {
    const text = normalize(
      `${user.username ?? ""} ${user.firstName ?? ""} ${user.lastName ?? ""}`,
    );
    const userStatus = user.isDeleted ? "inactive" : "active";

    return (
      text.includes(query) &&
      (role === "" || user.role === role) &&
      (status === "" || userStatus === status)
    );
  });
}
