import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API, headers: { "Content-Type": "application/json" } });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("shaki_access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On a 401 (expired access token), try exactly once to silently refresh using
// the refresh token, then replay the original request. If that also fails,
// clear storage and bounce to /login instead of leaving the user stuck.
let refreshInFlight = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status !== 401 || original._retried || original.url?.includes("/auth/refresh")) {
      return Promise.reject(error);
    }
    original._retried = true;

    const refreshToken = localStorage.getItem("shaki_refresh_token");
    if (!refreshToken) return Promise.reject(error);

    try {
      if (!refreshInFlight) {
        refreshInFlight = api
          .post("/auth/refresh", { refreshToken })
          .then((r) => r.data)
          .finally(() => { refreshInFlight = null; });
      }
      const data = await refreshInFlight;
      if (data.access_token) localStorage.setItem("shaki_access_token", data.access_token);
      if (data.refresh_token) localStorage.setItem("shaki_refresh_token", data.refresh_token);
      original.headers.Authorization = `Bearer ${data.access_token}`;
      return api(original);
    } catch (refreshErr) {
      localStorage.removeItem("shaki_access_token");
      localStorage.removeItem("shaki_refresh_token");
      window.location.href = "/login";
      return Promise.reject(refreshErr);
    }
  }
);

// Auth
export const sendOtp = (phone) => api.post("/otp/send", { phone }).then((r) => r.data);
export const verifyOtp = (phone, code, name, email) =>
  api.post("/otp/verify", { phone, code, name: name || undefined, email: email || undefined }).then((r) => r.data);

// SOS
export const triggerSos = (payload) => api.post("/sos/trigger", payload).then((r) => r.data);

// Rides
export const createRide = (payload) => api.post("/rides", payload).then((r) => r.data);
export const getRide = (id) => api.get(`/rides/${id}`).then((r) => r.data);
export const listRides = (params = {}) => api.get("/rides", { params }).then((r) => r.data);
export const updateRideStatus = (id, status, rating) =>
  api.patch(`/rides/${id}/status`, { status, ...(rating ? { rating } : {}) }).then((r) => r.data);

// Public share
export const getShare = (token) => api.get(`/share/${token}`).then((r) => r.data);

// Driver live location
export const pushDriverLocation = (rideId, lat, lng) =>
  api.post(`/rides/${rideId}/location`, { lat, lng }).then((r) => r.data);

// Chat
export const listMessages = (rideId, since) =>
  api.get(`/rides/${rideId}/messages`, { params: since ? { since } : {} }).then((r) => r.data);
export const postMessage = (rideId, payload) =>
  api.post(`/rides/${rideId}/messages`, payload).then((r) => r.data);

// Driver KYC
export const submitDriverKyc = (payload) => api.post("/driver/kyc", payload).then((r) => r.data);
export const getDriverKyc = (id) => api.get(`/driver/kyc/${id}`).then((r) => r.data);

// Driver weekly report
export const driverWeeklyReport = (driver_name) =>
  api.get("/driver/weekly-report", { params: { driver_name } }).then((r) => r.data);

// --- Razorpay ---
export const paymentsConfig = () => api.get("/payments/config").then((r) => r.data);
export const createPaymentOrder = (payload) => api.post("/payments/create-order", payload).then((r) => r.data);
export const verifyPayment = (payload) => api.post("/payments/verify", payload).then((r) => r.data);
export const getWallet = (user_id) => api.get(`/wallet/${encodeURIComponent(user_id)}`).then((r) => r.data);

export const shareUrl = (token) => `${window.location.origin}/share/${token}`;