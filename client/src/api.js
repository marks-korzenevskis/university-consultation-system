// The only place that calls fetch: every request and error is handled the same way
async function request(path, options) {
  const res = await fetch(`/api${path}`, options).catch(() => null);
  const data = res ? await res.json().catch(() => null) : null;

  if (!res?.ok) {
    const error = new Error(data?.message ?? "Serveris nav pieejams");
    error.status = res?.status;
    error.errors = data?.errors; // field errors of a form
    throw error;
  }
  return data;
}

// for requests that send data
const send = (method) => (path, body) =>
  request(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

export const api = {
  get: (path) => request(path),
  post: send("POST"),
  put: send("PUT"),
  delete: (path) => request(path, { method: "DELETE" }),
};
