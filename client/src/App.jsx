import { useEffect, useState } from "react";

export default function App() {
  const [status, setStatus] = useState("ielādē...");

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => setStatus(data.status))
      .catch(() => setStatus("serveris nav pieejams"));
  }, []);

  return <h1>UKPS — serveris: {status}</h1>;
}
