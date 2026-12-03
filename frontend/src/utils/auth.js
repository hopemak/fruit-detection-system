export function getToken() {
  try { return localStorage.getItem("token"); } catch { return null; }
}

export function getUser() {
  try { return JSON.parse(localStorage.getItem("user")); } catch { return null; }
}

export function setSession(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user || {}));
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}
