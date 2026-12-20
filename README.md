# SHAKI: Women Ride Safety Platform

Full-stack ride-hailing app focused on women's safety: live ride tracking, SOS alerts to emergency contacts, driver KYC with face match, in-app chat, payments and ratings.

| Part | Stack | Hosted on |
|---|---|---|
| [`frontend/`](frontend) | React 19, Tailwind, Leaflet maps | Vercel |
| [`backend/`](backend) | Java 17, Spring Boot 3.3, Spring Cloud (Eureka, Config, Gateway), Kafka, Redis, MySQL: 17 microservices | Render |

## Architecture
The backend is built as microservices (auth, user, driver, ride, location, payment, SOS, KYC, notification, chat, review, admin, analytics), plus a discovery server, a config server and an API gateway. Services talk to each other through Kafka events. See [`backend/README.md`](backend/README.md).

For the free hosted demo, the `backend/all-in-one` module runs every business service in one JVM. Kafka is swapped for an in-process event bus, so the same `@KafkaListener` code still gets each event.

## Deploy
- **Backend (Render):** New → Blueprint → this repo (uses `render.yaml`).
- **Frontend (Vercel):** import this repo, set **Root Directory** to `frontend` and set `REACT_APP_BACKEND_URL` to the Render URL.

Details: [`backend/DEPLOY.md`](backend/DEPLOY.md)
