const BASE_URL = (
    import.meta.env.VITE_API_URL || 'http://localhost:4000'
).replace(/\/$/, '');

export async function apiRequest(endpoint, options = {}) {
    const {
        method = 'GET',
        body,
        apiKey,
        authMode = 'x-api-key',
        headers: customHeaders = {},
    } = options;


    const headers = {
        Accept: 'application/json',
        ...customHeaders,
    };

    if (body !== undefined && !(body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }

    if (apiKey) {
        if (authMode === 'bearer') {
            headers.Authorization = `Bearer ${apiKey}`;
        } else {
            headers['x-api-key'] = apiKey;
        }
    }

    const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const response = await fetch(`${BASE_URL}${normalizedEndpoint}`, {
        method,
        headers,
        body:
            body === undefined
                ? undefined
                : body instanceof FormData
                    ? body
                    : JSON.stringify(body),
    });

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
        ? await response.json().catch(() => null)
        : await response.text().catch(() => null);

    if (!response.ok) {
        const message = (data && (data.message || data.error)) || `Error ${response.status} al comunicarse con la API`;
        const error = new Error(message);
        error.status = response.status;
        error.data = data;
        throw error;
    }

    return data;
}