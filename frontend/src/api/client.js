const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

const describeErrors = (errors) => {
  if (Array.isArray(errors)) {
    return errors
      .map((error) => (typeof error === 'string' ? error : error?.message))
      .filter(Boolean)
      .join(' ');
  }

  if (errors && typeof errors === 'object') {
    return Object.values(errors)
      .flat()
      .map((error) => (typeof error === 'string' ? error : error?.message))
      .filter(Boolean)
      .join(' ');
  }

  return typeof errors === 'string' ? errors : '';
};

export async function apiRequest(path, { token, headers, ...options } = {}) {
  if (!API_URL) {
    throw new Error('API URL is not configured. Set VITE_API_URL in frontend/.env.');
  }

  const requestHeaders = new Headers(headers || {});
  if (options.body && !(options.body instanceof FormData) && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }
  if (token) requestHeaders.set('Authorization', `Bearer ${token}`);

  let response;
  try {
    response = await fetch(`${API_URL}/${path.replace(/^\/+/, '')}`, {
      ...options,
      headers: requestHeaders,
    });
  } catch {
    throw new Error('Could not reach PlacementPilot. Check that the backend is running.');
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('The server returned an unreadable response. Please try again.');
  }

  if (!response.ok || payload?.success === false) {
    const detail = describeErrors(payload?.errors);
    throw new Error(detail || payload?.message || 'The request could not be completed.');
  }

  return payload;
}
