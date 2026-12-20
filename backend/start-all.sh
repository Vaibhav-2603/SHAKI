#!/usr/bin/env bash
# Convenience: start every SHAKI service in background with staggered delays.
# Requires: JDK 17+, Maven, MySQL, Redis, Kafka already running locally.
set -euo pipefail
BASE=$(cd "$(dirname "$0")" && pwd)
LOG_DIR="$BASE/.logs"
mkdir -p "$LOG_DIR"

start() {
  local svc=$1; local wait=$2
  echo "▶ Starting $svc (log: $LOG_DIR/$svc.log)"
  (cd "$BASE" && mvn -pl "$svc" -am spring-boot:run >"$LOG_DIR/$svc.log" 2>&1 &)
  sleep "$wait"
}

echo "🚀 SHAKI microservices — sequential boot"
start discovery-server        30
start config-server           25
start api-gateway             15
start auth-service            15
start user-service            10
start driver-service          10
start ride-service            15
start location-service        10
start payment-service         12
start sos-service             10
start kyc-service             15
start notification-service    12
start chat-service            10
start review-service          10
start admin-service           10
start analytics-service       10

echo "✅ All boot commands issued. Tail logs from $LOG_DIR/"
echo "   Eureka: http://localhost:8761  |  Gateway: http://localhost:8080"
