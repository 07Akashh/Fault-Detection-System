// API module
const API = {
  baseURL: "/api",

  post(endpoint, data) {
    return fetch(`${this.baseURL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
      .then((response) => response.json())
      .catch((error) => {
        console.error("API Error:", error);
        throw error;
      });
  },

  get(endpoint, params = {}) {
    const query = new URLSearchParams(params).toString();
    const url = query
      ? `${this.baseURL}${endpoint}?${query}`
      : `${this.baseURL}${endpoint}`;

    return fetch(url)
      .then((response) => response.json())
      .catch((error) => {
        console.error("API Error:", error);
        throw error;
      });
  },
};

export default API;
