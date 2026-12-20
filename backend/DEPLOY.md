# Deploying SHAKI (Render + Vercel)

1. Push the repo to GitHub (render.yaml is at the repo root).
2. Render: New > Blueprint > select this repo > Apply.
   Creates `shaki-backend` (Docker, free) and `shaki-redis` (Key Value, free).
   First build takes about 10 minutes. Check https://<your-app>.onrender.com/actuator/health shows {"status":"UP"}.
3. Vercel: import the repo, set Root Directory = frontend, add env var
   REACT_APP_BACKEND_URL = https://<your-app>.onrender.com  (no trailing slash), then Deploy.
4. Custom frontend domain (not *.vercel.app)? Add it to CORS_ORIGINS on Render.

Optional env vars on Render: DB_URL / DB_USER / DB_PASSWORD (persistent MySQL/Postgres),
TWILIO_*, RAZORPAY_*, VAPID_*, EMERGENT_LLM_KEY. Without them the app runs in demo mode
(OTP code shown on screen).
