/**
 * MediCare Unified API Layer
 * Connects Medicare_Frontend to the MediCare ASP.NET Core Backend
 */

const DEFAULT_API_BASE_URL = "http://localhost:5175";
const API_BASE_STORAGE_KEY = "medicare_api_base_url";

// Capture any explicit override set before api.js loads
const _explicitWindowApiUrl =
  typeof window !== "undefined" &&
  typeof window.API_BASE_URL === "string" &&
  /^https?:\/\/[^/\s]+/i.test(window.API_BASE_URL.trim())
    ? window.API_BASE_URL.trim().replace(/\/+$/, "")
    : null;

let _resolvedApiBaseUrl = null;
let _apiDiscoveryPromise = null;
let _initialPublishedApiUrl = null;

function normalizeBaseUrl(url) {
  if (typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!/^https?:\/\/[^/\s]+/i.test(trimmed)) return null;
  return trimmed.replace(/\/+$/, "");
}

function getSavedApiBaseUrl() {
  try {
    return normalizeBaseUrl(localStorage.getItem(API_BASE_STORAGE_KEY));
  } catch (e) {
    return null;
  }
}

function clearSavedApiBaseUrl() {
  try {
    localStorage.removeItem(API_BASE_STORAGE_KEY);
  } catch (e) { /* ignore */ }
}

function getCandidateApiBaseUrls() {
  const candidates = [];
  const add = (url) => {
    const norm = normalizeBaseUrl(url);
    if (norm && !candidates.includes(norm)) {
      candidates.push(norm);
    }
  };

  if (_explicitWindowApiUrl) {
    add(_explicitWindowApiUrl);
  }

  // If served directly from the ASP.NET Core backend origin, prioritize same-origin
  if (
    typeof window !== "undefined" &&
    window.location &&
    typeof window.location.origin === "string" &&
    /^https?:/i.test(window.location.protocol) &&
    (window.location.port === "5175" || window.location.port === "7175" || window.location.port === "55341")
  ) {
    add(window.location.origin);
  }

  add(DEFAULT_API_BASE_URL);
  add("http://127.0.0.1:5175");
  add("https://localhost:5175");
  add("https://localhost:7175");
  add("http://localhost:55341");

  return candidates;
}

function getApiBaseUrl() {
  if (_resolvedApiBaseUrl) {
    return _resolvedApiBaseUrl;
  }
  const runtimeOverride =
    typeof window !== "undefined" && window.API_BASE_URL
      ? normalizeBaseUrl(window.API_BASE_URL)
      : null;
  if (_explicitWindowApiUrl) {
    return runtimeOverride || _explicitWindowApiUrl;
  }
  if (runtimeOverride && _initialPublishedApiUrl && runtimeOverride !== _initialPublishedApiUrl) {
    return runtimeOverride;
  }
  const saved = getSavedApiBaseUrl();
  if (saved) {
    return saved;
  }
  if (
    typeof window !== "undefined" &&
    window.location &&
    /^https?:/i.test(window.location.protocol) &&
    (window.location.port === "5175" || window.location.port === "7175" || window.location.port === "55341")
  ) {
    return normalizeBaseUrl(window.location.origin) || DEFAULT_API_BASE_URL;
  }
  return DEFAULT_API_BASE_URL;
}

async function probeApiBaseUrl(baseUrl, timeoutMs = 1500) {
  const norm = normalizeBaseUrl(baseUrl);
  if (!norm || typeof fetch !== "function") return false;

  async function tryEndpoint(path) {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(`${norm}${path}`, {
        method: "GET",
        cache: "no-store",
        signal: controller ? controller.signal : undefined
      });
      return res;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  try {
    const healthRes = await tryEndpoint("/api/health");
    if (healthRes.ok) {
      return true;
    }
    if (healthRes.status === 404) {
      const specRes = await tryEndpoint("/api/specialties");
      return specRes.ok;
    }
    return false;
  } catch (e) {
    return false;
  }
}

async function discoverApiBaseUrl(forceReprobe = false) {
  if (!forceReprobe && _resolvedApiBaseUrl) {
    return _resolvedApiBaseUrl;
  }
  if (forceReprobe) {
    _resolvedApiBaseUrl = null;
    _apiDiscoveryPromise = null;
  }
  if (_apiDiscoveryPromise) {
    return _apiDiscoveryPromise;
  }

  _apiDiscoveryPromise = (async () => {
    const saved = getSavedApiBaseUrl();
    if (saved) {
      const savedOk = await probeApiBaseUrl(saved);
      if (savedOk) {
        _resolvedApiBaseUrl = saved;
        if (typeof window !== "undefined") window.API_BASE_URL = saved;
        return saved;
      }
      // Clear stale/invalid localStorage override
      clearSavedApiBaseUrl();
    }

    const candidates = getCandidateApiBaseUrls();
    if (!candidates.length) return null;

    // Fast path: probe the primary candidate first
    const primary = candidates[0];
    if (await probeApiBaseUrl(primary)) {
      _resolvedApiBaseUrl = primary;
      if (typeof window !== "undefined") window.API_BASE_URL = primary;
      return primary;
    }

    // Fallback path: probe remaining candidates in parallel and pick highest priority
    const rest = candidates.slice(1);
    if (rest.length > 0) {
      const checks = await Promise.all(
        rest.map(async (url) => ({ url, ok: await probeApiBaseUrl(url) }))
      );
      const match = checks.find((c) => c.ok);
      if (match) {
        _resolvedApiBaseUrl = match.url;
        if (typeof window !== "undefined") window.API_BASE_URL = match.url;
        return match.url;
      }
    }

    return null;
  })().finally(() => {
    _apiDiscoveryPromise = null;
  });

  return _apiDiscoveryPromise;
}

const API_BASE_URL = getApiBaseUrl();

const AUTH_STORAGE_KEYS = {
  token: "medicare_token",
  altToken: "medicareToken",
  currentUser: "medicareCurrentUser",
  userRoles: "medicare_roles",
  userId: "medicare_user_id"
};

function clearAuthSession() {
  try {
    const keys = [
      AUTH_STORAGE_KEYS.token,
      AUTH_STORAGE_KEYS.altToken,
      AUTH_STORAGE_KEYS.currentUser,
      AUTH_STORAGE_KEYS.userRoles,
      AUTH_STORAGE_KEYS.userId,
      "medicareSession"
    ];
    keys.forEach(k => {
      localStorage.removeItem(k);
      sessionStorage.removeItem(k);
    });
    sessionStorage.removeItem("medicareChat");
  } catch (e) { /* ignore */ }
}

function isTokenExpired(token) {
  if (!token || typeof token !== "string") return true;
  try {
    const parts = token.split(".");
    if (parts.length === 3) {
      const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
      if (payload && typeof payload.exp === "number") {
        return payload.exp * 1000 <= Date.now();
      }
    }
  } catch (e) {
    // Non-standard JWT format or decode error: do not assume expired
  }
  return false;
}

function getToken() {
  try {
    const token = (
      localStorage.getItem(AUTH_STORAGE_KEYS.token) ||
      sessionStorage.getItem(AUTH_STORAGE_KEYS.token) ||
      localStorage.getItem(AUTH_STORAGE_KEYS.altToken) ||
      sessionStorage.getItem(AUTH_STORAGE_KEYS.altToken) ||
      null
    );
    if (!token) return null;
    if (isTokenExpired(token)) {
      clearAuthSession();
      return null;
    }
    return token;
  } catch (e) {
    return null;
  }
}

function getCurrentUser() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEYS.currentUser) || sessionStorage.getItem(AUTH_STORAGE_KEYS.currentUser);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function saveAuthSession(authData, rememberMe = true) {
  const primaryStorage = rememberMe ? localStorage : sessionStorage;
  const alternateStorage = rememberMe ? sessionStorage : localStorage;

  // Clean alternate storage to prevent stale token conflicts
  try {
    const keys = [
      AUTH_STORAGE_KEYS.token,
      AUTH_STORAGE_KEYS.altToken,
      AUTH_STORAGE_KEYS.currentUser,
      AUTH_STORAGE_KEYS.userRoles,
      AUTH_STORAGE_KEYS.userId,
      "medicareSession"
    ];
    keys.forEach(k => alternateStorage.removeItem(k));
  } catch (e) { /* ignore */ }

  if (authData.token) {
    primaryStorage.setItem(AUTH_STORAGE_KEYS.token, authData.token);
    primaryStorage.setItem(AUTH_STORAGE_KEYS.altToken, authData.token);
  }
  if (authData.userId) {
    primaryStorage.setItem(AUTH_STORAGE_KEYS.userId, authData.userId);
  }
  if (authData.roles) {
    primaryStorage.setItem(AUTH_STORAGE_KEYS.userRoles, JSON.stringify(authData.roles));
  }
  const primaryRole = Array.isArray(authData.roles) && authData.roles.length > 0 
    ? authData.roles[0] 
    : (authData.role || "Patient");

  const user = {
    id: authData.userId,
    fullName: authData.fullName,
    email: authData.email,
    roles: authData.roles || [primaryRole],
    role: primaryRole,
    signedInAt: new Date().toISOString()
  };
  primaryStorage.setItem(AUTH_STORAGE_KEYS.currentUser, JSON.stringify(user));
  return user;
}

function logout() {
  clearAuthSession();
  window.location.replace("login.html");
}

function requireRole(allowedRoles) {
  const user = getCurrentUser();
  const token = getToken();

  if (!token || !user) {
    window.location.replace("login.html");
    return null;
  }

  const userRoles = Array.isArray(user.roles) ? user.roles : (user.role ? [user.role] : []);
  const storedRoles = (localStorage.getItem("medicare_roles") || "") + (sessionStorage.getItem("medicare_roles") || "");
  const isAdmin = userRoles.includes("Admin") || storedRoles.includes("Admin");
  if (isAdmin) {
    return user; // Full Admin access across all portals
  }

  const hasAllowedRole = allowedRoles.some(r => userRoles.includes(r));

  if (!hasAllowedRole) {
    alert("Access Denied: You do not have permission to view this page.");
    if (userRoles.includes("Doctor")) {
      window.location.replace("page4.html");
    } else if (userRoles.includes("Patient")) {
      window.location.replace("page3.html");
    } else {
      window.location.replace("login.html");
    }
    return null;
  }

  return user;
}

function isNetworkFetchError(err) {
  if (!err || err.name === "AbortError") return false;
  const msg = typeof err.message === "string" ? err.message.toLowerCase() : "";
  return Boolean(
    err instanceof TypeError ||
      err.name === "TypeError" ||
      msg.includes("failed to fetch") ||
      msg.includes("fetch failed") ||
      msg.includes("networkerror") ||
      msg.includes("load failed")
  );
}

async function apiFetch(endpoint, options = {}) {
  const isAbsoluteUrl = typeof endpoint === "string" && endpoint.startsWith("http");
  const normalizedEndpoint =
    typeof endpoint === "string"
      ? `${endpoint.startsWith("/") ? "" : "/"}${endpoint}`
      : "";

  const headers = new Headers(options.headers || {});

  const token = getToken();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const config = {
    ...options,
    headers
  };

  async function executeRequest(targetBaseUrl) {
    const targetUrl = isAbsoluteUrl ? endpoint : `${targetBaseUrl}${normalizedEndpoint}`;
    const response = await fetch(targetUrl, config);

    if (response.status === 401) {
      clearAuthSession();
      if (!window.location.pathname.endsWith("login.html") && !window.location.pathname.endsWith("register.html")) {
        window.location.replace("login.html");
      }
      throw new Error("Session expired or unauthorized. Please log in.");
    }

    if (response.status === 403) {
      alert("Permission denied (403): You do not have permission to perform this action.");
      throw new Error("Permission denied (403).");
    }

    const contentType = response.headers.get("content-type");
    let data;
    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      let errorMessage = "Request failed";
      if (data && typeof data === "object") {
        if (data.message) errorMessage = data.message;
        else if (data.errors) {
          errorMessage = Array.isArray(data.errors)
            ? data.errors.join(", ")
            : Object.values(data.errors).flat().join(", ");
        }
      } else if (typeof data === "string" && data.length > 0) {
        errorMessage = data;
      }
      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  }

  let attemptedBaseUrl = getApiBaseUrl();
  try {
    return await executeRequest(attemptedBaseUrl);
  } catch (err) {
    const canRetryDiscovery =
      !isAbsoluteUrl &&
      isNetworkFetchError(err) &&
      !(options.signal && options.signal.aborted);

    if (canRetryDiscovery) {
      clearSavedApiBaseUrl();
      const discoveredBaseUrl = await discoverApiBaseUrl(true);
      if (discoveredBaseUrl) {
        attemptedBaseUrl = discoveredBaseUrl;
        try {
          return await executeRequest(discoveredBaseUrl);
        } catch (retryErr) {
          err = retryErr;
        }
      }
    }

    const failedUrl = isAbsoluteUrl ? endpoint : `${attemptedBaseUrl}${normalizedEndpoint}`;
    console.error(`[API Error] ${options.method || "GET"} ${failedUrl}:`, err);
    if (isNetworkFetchError(err)) {
      err.isNetworkError = true;
      err.userMessage = "Cannot reach MediCare server — please make sure the ASP.NET Core backend is running.";
    }
    throw err;
  }
}

// Expose globally for vanilla scripts
window.DEFAULT_API_BASE_URL = DEFAULT_API_BASE_URL;
window.getApiBaseUrl = getApiBaseUrl;
window.discoverApiBaseUrl = discoverApiBaseUrl;
window.probeApiBaseUrl = probeApiBaseUrl;
window.API_BASE_URL = API_BASE_URL;
_initialPublishedApiUrl = API_BASE_URL;
window.AUTH_STORAGE_KEYS = AUTH_STORAGE_KEYS;
window.getToken = getToken;
window.getCurrentUser = getCurrentUser;
window.saveAuthSession = saveAuthSession;
window.logout = logout;
window.clearAuthSession = clearAuthSession;
window.isTokenExpired = isTokenExpired;
window.requireRole = requireRole;
window.apiFetch = apiFetch;

// Proactively validate saved API URL and resolve active backend on page load
if (typeof window !== "undefined" && typeof fetch === "function") {
  discoverApiBaseUrl(false).catch(() => { /* ignore background probe failure */ });
}

// Immediate execution auth guard: only login.html and register.html are public
(function enforceAuthGuard() {
  try {
    const path = (window.location.pathname || "").toLowerCase();
    const file = path.split("/").pop() || "";
    const isPublic = file === "login.html" || file === "register.html" || path.endsWith("/login.html") || path.endsWith("/register.html");
    if (!isPublic) {
      const token = getToken();
      const user = getCurrentUser();
      if (!token || !user) {
        clearAuthSession();
        window.location.replace("login.html");
      }
    }
  } catch (e) {
    try {
      const path = (window.location.pathname || "").toLowerCase();
      const file = path.split("/").pop() || "";
      const isPublic = file === "login.html" || file === "register.html" || path.endsWith("/login.html") || path.endsWith("/register.html");
      if (!isPublic) {
        window.location.replace("login.html");
      }
    } catch (_) { /* ignore */ }
  }
})();
