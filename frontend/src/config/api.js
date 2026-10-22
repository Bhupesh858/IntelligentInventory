// ==========================================
// API CONFIGURATION
// Supports local development and production deployment
// ==========================================

export const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

// Helper to get authorization headers with JWT from localStorage
export const getAuthHeaders = (additionalHeaders = {}) => {
    const token = localStorage.getItem("token");
    const headers = { ...additionalHeaders };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    return headers;
};

// Global fetch interceptor to automatically attach JWT token to all API requests
if (typeof window !== "undefined" && window.fetch) {
    const originalFetch = window.fetch;
    window.fetch = function (resource, init = {}) {
        try {
            const url = typeof resource === "string" ? resource : resource?.url || "";
            // Intercept requests targeting backend API endpoints, excluding public auth endpoints
            if (
                (url.startsWith(API_BASE_URL) || url.startsWith("/api") || url.includes("/api/")) &&
                !url.includes("/api/auth/login") &&
                !url.includes("/api/auth/register")
            ) {
                const token = localStorage.getItem("token");
                if (token) {
                    if (init.headers instanceof Headers) {
                        if (!init.headers.has("Authorization")) {
                            init.headers.set("Authorization", `Bearer ${token}`);
                        }
                    } else if (Array.isArray(init.headers)) {
                        const hasAuth = init.headers.some(
                            ([k]) => k.toLowerCase() === "authorization"
                        );
                        if (!hasAuth) {
                            init.headers.push(["Authorization", `Bearer ${token}`]);
                        }
                    } else {
                        const headersObj = init.headers || {};
                        if (!headersObj.Authorization && !headersObj.authorization) {
                            init = {
                                ...init,
                                headers: {
                                    ...headersObj,
                                    Authorization: `Bearer ${token}`
                                }
                            };
                        }
                    }
                }
            }
        } catch {
            // Fail gracefully if URL parsing fails and continue with standard fetch
        }

        return originalFetch.call(this, resource, init);
    };
}

// Helper for authenticated API calls
export const authFetch = (endpoint, options = {}) => {
    const url = endpoint.startsWith("http")
        ? endpoint
        : `${API_BASE_URL}${endpoint}`;

    const headers = getAuthHeaders(options.headers || {});

    return fetch(url, {
        ...options,
        headers
    });
};

export default API_BASE_URL;

