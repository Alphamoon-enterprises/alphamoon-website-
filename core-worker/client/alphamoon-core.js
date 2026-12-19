export function createAlphamoonCore({baseUrl}) {
  if (!baseUrl) throw new Error("Alphamoon Core baseUrl is required.");
  const root = baseUrl.replace(/\/+$/, "");
  async function request(path, {method = "GET", body} = {}) {
    const response = await fetch(root + path, {
      method,
      credentials: "include",
      headers: body ? {"content-type": "application/json"} : {},
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Alphamoon Core request failed (" + response.status + ").");
    return data;
  }
  return {
    records: {
      list: (limit = 100) => request("/v1/records?limit=" + encodeURIComponent(limit)),
      add: message => request("/v1/records", {method: "POST", body: {message}})
    },
    crew: {
      list: () => request("/v1/crew")
    },
    suggestions: {
      list: () => request("/v1/suggestions"),
      add: (title, description = "") => request("/v1/suggestions", {method: "POST", body: {title, description}}),
      approve: id => request("/v1/suggestions", {method: "PATCH", body: {id, decision: "approve"}})
    },
    tasks: {
      list: () => request("/v1/tasks")
    },
    clients: {
      list: () => request("/v1/clients"),
      add: (name, details = "") => request("/v1/clients", {method: "POST", body: {title: name, details}})
    }
  };
}
