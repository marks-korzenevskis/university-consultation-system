// What each role sees: name, navigation links and start page (the first link)
export const roles = {
  student: {
    name: "Students",
    links: [
      { to: "/consultations", label: "Konsultācijas" }, // PPA 5.2.1
      { to: "/reservations", label: "Mani pieteikumi" }, // PPA 5.4.1
    ],
  },
  teacher: {
    name: "Pasniedzējs",
    links: [{ to: "/my-consultations", label: "Manas konsultācijas" }], // PPA 5.6.1
  },
  admin: {
    name: "Administrators",
    links: [{ to: "/users", label: "Lietotāju pārvaldība" }], // PPA 5.9.1
  },
};

export const homePath = (role) => roles[role].links[0].to;
