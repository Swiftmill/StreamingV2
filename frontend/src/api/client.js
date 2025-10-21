async function request(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Request failed');
  }
  return response.json();
}

export function fetchHome() {
  return request('/api/catalog/home');
}

export function fetchMovie(id) {
  return request(`/api/catalog/movies/${id}`);
}

export function fetchSeries(slug) {
  return request(`/api/catalog/series/${slug}`);
}

export function searchCatalog(params = {}) {
  const url = new URL(window.location.origin + '/api/catalog/search');
  if (params.q) url.searchParams.set('q', params.q);
  if (params.genre) url.searchParams.set('genre', params.genre);
  if (params.kind) url.searchParams.set('kind', params.kind);
  return request(url.pathname + url.search);
}

export function login(username, password) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
}

export function fetchSession() {
  return request('/api/auth/session');
}

export function logout() {
  return request('/api/auth/logout', { method: 'POST' });
}

export function createMovie(payload) {
  return request('/api/admin/movies', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function createSeries(payload) {
  return request('/api/admin/series', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function createCategory(payload) {
  return request('/api/admin/categories', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}
