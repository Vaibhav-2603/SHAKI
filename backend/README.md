# SHAKI — Women Ride Safety Microservices Platform

Enterprise-grade Spring Boot 3.3 / Java 17 microservices backend for the SHAKI React frontend.
Built on Spring Cloud (Eureka, Config Server, Gateway), Kafka, Redis, MySQL 8.

> **Frontend-compatible v2**: routes and payload shapes match the existing React app exactly:
> - Accepts nested `pickup:{lat,lng,label}` + snake_case (`ride_type`, `rider_name`, `scheduled_for`) AND flat camelCase
> - Ride statuses accept lowercase (`assigned`, `tracking`, `completed`, `cancelled`)
> - KYC exposed as `/api/driver/kyc` with JSON base64 `data_url` docs
> - `GET /api/driver/weekly-report?driver_name=...` implemented
> - Gateway JWT enforcement in DEV MODE (open) — tighten `JwtAuthGlobalFilter.WHITELIST` for prod

---

## ☁️ Live deployment (single instance)

Running 17 JVMs plus Kafka needs a lot of RAM, so for the hosted demo the
**`all-in-one`** module packs the 13 business services into one Spring Boot app:

- Service code is unchanged. `all-in-one` compiles each service's `src/main/java` directly.
- Eureka, Config Server and the Gateway aren't needed when everything shares one JVM. CORS moves into the app.
- Kafka is replaced by an **in-process event bus**: `KafkaTemplate.send(...)` calls are routed to the same
  `@KafkaListener` methods (after the DB transaction commits), so the event-driven flows still work.
- DB: in-memory H2 by default, or any MySQL/Postgres via `DB_URL`, `DB_USER`, `DB_PASSWORD`.
- Redis: `REDIS_URL` (Render Key Value).

Deploy on Render: **New → Blueprint →** select this repo (uses `render.yaml` + `Dockerfile`).

Run locally: `mvn -pl all-in-one -am package -DskipTests && java -jar all-in-one/target/shaki-all-in-one.jar`

---

## 📦 Services (17 modules)

| # | Service | Port | Responsibility |
|--:|---------|-----:|----------------|
| 0 | **common-lib** | – | Shared JWT util, base entity, DTOs, events, exceptions |
| 1 | **discovery-server** | 8761 | Netflix Eureka service registry |
| 2 | **config-server** | 8888 | Spring Cloud Config (native filesystem `config-repo/`) |
| 3 | **api-gateway** | 8080 | Spring Cloud Gateway + JWT auth + CORS + routing |
| 4 | **auth-service** | 8081 | Twilio OTP send/verify, JWT issuance, refresh |
| 5 | **user-service** | 8082 | Rider profiles, emergency contacts |
| 6 | **driver-service** | 8083 | Driver profiles, status, availability |
| 7 | **ride-service** | 8084 | Ride lifecycle (request → complete), share tokens, live GPS |
| 8 | **location-service** | 8085 | Redis Geo — real-time driver locations & nearby search |
| 9 | **payment-service** | 8086 | Razorpay orders/verify/webhook + wallet |
| 10 | **sos-service** | 8087 | SOS trigger — Twilio SMS to emergency contacts |
| 11 | **kyc-service** | 8088 | Document upload + Emergent LLM (GPT-4o) face match |
| 12 | **notification-service** | 8089 | VAPID Web Push subscriptions & sender |
| 13 | **chat-service** | 8090 | Rider ↔ Driver in-app messages |
| 14 | **review-service** | 8091 | Ride ratings & feedback |
| 15 | **admin-service** | 8092 | Audit logs, admin dashboard |
| 16 | **analytics-service** | 8093 | Kafka ingester → analytics events + dashboards |

---

## 🚀 Prerequisites (local machine)

- **JDK 17+** (Temurin or Oracle)
- **Maven 3.9+**
- **MySQL 8** running on `localhost:3306` (no Docker needed — use MySQL Workbench)
- **Redis 7** on `localhost:6379` (`brew install redis` / `apt install redis`)
- **Kafka 3.x** on `localhost:9092` (KRaft mode; see below)

### One-time MySQL setup (in MySQL Workbench)
```sql
-- Databases are auto-created by JPA (createDatabaseIfNotExist=true), but you may pre-create:
CREATE DATABASE shaki_auth;
CREATE DATABASE shaki_user;
CREATE DATABASE shaki_driver;
CREATE DATABASE shaki_ride;
CREATE DATABASE shaki_payment;
CREATE DATABASE shaki_sos;
CREATE DATABASE shaki_kyc;
CREATE DATABASE shaki_notification;
CREATE DATABASE shaki_chat;
CREATE DATABASE shaki_review;
CREATE DATABASE shaki_admin;
CREATE DATABASE shaki_analytics;
-- Adjust user/password to match config-repo/*.yml (default: root/root)
```

### Environment variables (override in shell if needed)
```bash
export MYSQL_HOST=localhost
export MYSQL_PORT=3306
export MYSQL_USER=root
export MYSQL_PASSWORD=root
export REDIS_HOST=localhost
export REDIS_PORT=6379
export KAFKA_BROKERS=localhost:9092
export EUREKA_URL=http://localhost:8761/eureka/
export CONFIG_SERVER_URL=http://localhost:8888
export CORS_ORIGINS=http://localhost:3000
```
> Twilio, Razorpay, VAPID and Emergent LLM keys are read from environment variables (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `VAPID_PUBLIC`, `VAPID_PRIVATE`, `EMERGENT_LLM_KEY`). Without them the app runs in demo mode.

---

## 🏗️ Build everything

```bash
cd shaki_microservices
mvn clean install -DskipTests
```

The first build downloads all Spring, Kafka, Twilio, Razorpay, WebPush libraries — takes ~3–5 min.

---

## ▶️ Startup order (STRICT — one service at a time)

Open a separate terminal for each. Wait for each service to log `Started XxxApplication` before starting the next.

```bash
# 1. Discovery server (Eureka)
mvn -pl discovery-server spring-boot:run

# 2. Config server
mvn -pl config-server spring-boot:run

# 3. API Gateway
mvn -pl api-gateway spring-boot:run

# 4. Auth service
mvn -pl auth-service spring-boot:run

# 5+ ...
mvn -pl user-service spring-boot:run
mvn -pl driver-service spring-boot:run
mvn -pl ride-service spring-boot:run
mvn -pl location-service spring-boot:run
mvn -pl payment-service spring-boot:run
mvn -pl sos-service spring-boot:run
mvn -pl kyc-service spring-boot:run
mvn -pl notification-service spring-boot:run
mvn -pl chat-service spring-boot:run
mvn -pl review-service spring-boot:run
mvn -pl admin-service spring-boot:run
mvn -pl analytics-service spring-boot:run
```

Visit the Eureka dashboard at **http://localhost:8761** and confirm all 15 clients register.

---

## 🌐 Frontend wiring

Point React frontend at the gateway:
```
REACT_APP_BACKEND_URL=http://localhost:8080
```
All existing frontend calls (`/api/otp/send`, `/api/rides`, `/api/sos/trigger`, `/api/payments/...`) route unchanged.

---

## 🧪 Quick smoke tests

```bash
# Send OTP (no auth required)
curl -X POST http://localhost:8080/api/otp/send \
  -H "Content-Type: application/json" \
  -d '{"phone":"+919999999999"}'

# Verify OTP (returns JWT tokens)
curl -X POST http://localhost:8080/api/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"phone":"+919999999999","code":"123456","role":"RIDER"}'

# Create ride (needs Bearer token from above)
curl -X POST http://localhost:8080/api/rides \
  -H "Authorization: Bearer <ACCESS>" \
  -H "Content-Type: application/json" \
  -d '{"pickupLat":28.6139,"pickupLng":77.2090,"dropLat":28.5355,"dropLng":77.3910,"rideType":"BIKE"}'

# Razorpay config
curl http://localhost:8080/api/payments/config

# SOS
curl -X POST http://localhost:8080/api/sos/trigger \
  -H "Authorization: Bearer <ACCESS>" \
  -H "Content-Type: application/json" \
  -d '{"lat":28.6,"lng":77.2,"rider_name":"Test","contacts":[{"name":"Mom","phone":"+919xxxxxxxxx"}]}'
```

---

## 🔀 Event flow (Kafka topics)

```
auth-service        → shaki.user.registered
driver-service      → shaki.driver.registered
ride-service        → shaki.ride.{requested,accepted,started,completed,cancelled}
ride-service        → shaki.location.updated
sos-service         → shaki.sos.triggered
kyc-service         → shaki.kyc.{submitted,approved}
payment-service     → shaki.payment.completed
chat-service        → shaki.chat.message
review-service      → shaki.review.created

analytics-service   ← ALL topics (persists to shaki_analytics.analytics_events)
notification-service← ride.accepted / ride.started / sos.triggered / payment.completed
driver-service      ← kyc.approved / ride.completed
ride-service        ← payment.completed
```

---

## 🔒 Security model

- **API Gateway** validates every JWT (except `/api/otp/**`, `/api/payments/webhook`, `/api/payments/config`,
  `/api/push/vapid-public-key`, `/api/share/**`).
- On success, it injects `X-User-Id`, `X-User-Role`, `X-User-Phone` headers.
- Downstream services **trust** these headers (they are internal-only; not exposed by the gateway to clients).
- JWT secret is centrally configured in `config-repo/application.yml → shaki.jwt.secret`.

---

## 🧭 Local Kafka in 30 seconds (KRaft mode, no ZK)

```bash
# Mac/Linux
brew install kafka          # or download from kafka.apache.org
KAFKA_CLUSTER_ID=$(kafka-storage.sh random-uuid)
kafka-storage.sh format -t $KAFKA_CLUSTER_ID -c /opt/homebrew/etc/kafka/kraft/server.properties
kafka-server-start.sh /opt/homebrew/etc/kafka/kraft/server.properties
```

---

## 📁 Directory structure

```
shaki_microservices/
├── pom.xml                      Parent POM (Spring Boot 3.3.4, Spring Cloud 2023.0.3)
├── config-repo/                 Native config files served by config-server
│   ├── application.yml          Shared (Kafka, Redis, JWT, Eureka)
│   ├── auth-service.yml         Twilio + MySQL
│   ├── payment-service.yml      Razorpay + MySQL
│   ├── kyc-service.yml          Emergent LLM + storage
│   └── ...
├── common-lib/                  Shared library
├── discovery-server/            Eureka
├── config-server/               Cloud Config
├── api-gateway/                 Spring Cloud Gateway
├── auth-service/                Twilio OTP + JWT
├── ...
└── analytics-service/           Kafka aggregator
```

---

Built for the SHAKI product. Ported from `/app/backend` (Python FastAPI monolith)
to a scalable event-driven microservices architecture without breaking any frontend contract.
