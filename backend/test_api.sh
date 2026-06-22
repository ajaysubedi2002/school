#!/usr/bin/env bash
# ─────────────────────────────────────────────
# API Test Runner
# Usage: ./test_api.sh [base_url]
# ─────────────────────────────────────────────

BASE="${1:-http://127.0.0.1:8000}"
USERNAME="admin"
PASSWORD="admin123"

GREEN='\033[0;32m'; RED='\033[0;31m'; CYAN='\033[0;36m'; NC='\033[0m'

pass() { echo -e "${GREEN}✓ $1${NC}"; }
fail() { echo -e "${RED}✗ $1${NC}"; exit 1; }
info() { echo -e "\n${CYAN}── $1 ──${NC}"; }

call() {
  local label=$1; shift
  local response
  response=$(curl -s -w "\n%{http_code}" "$@")
  local body=$(echo "$response" | head -n -1)
  local code=$(echo "$response" | tail -n 1)
  echo "$body"
  [[ "$code" =~ ^2 ]] && pass "$label ($code)" || fail "$label failed ($code): $body"
}

# ── Login ──────────────────────────────────────
info "Login"
LOGIN=$(call "Login" -X POST "$BASE/api/login/" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"$USERNAME\",\"password\":\"$PASSWORD\"}")

ACCESS=$(echo  "$LOGIN" | grep -o '"access":"[^"]*"'  | cut -d'"' -f4)
REFRESH=$(echo "$LOGIN" | grep -o '"refresh":"[^"]*"' | cut -d'"' -f4)

[[ -n "$ACCESS"  ]] || fail "No access token in login response"
[[ -n "$REFRESH" ]] || fail "No refresh token in login response"

# ── Me ────────────────────────────────────────
info "Me"
call "Me" "$BASE/api/me/" \
  -H "Authorization: Bearer $ACCESS"

# ── Users ─────────────────────────────────────
info "Users"
call "Users" "$BASE/api/users/" \
  -H "Authorization: Bearer $ACCESS"

# ── Refresh ───────────────────────────────────
info "Refresh"
REFRESH_RES=$(call "Refresh" -X POST "$BASE/api/refresh/" \
  -H "Content-Type: application/json" \
  -d "{\"refresh\":\"$REFRESH\"}")

NEW_ACCESS=$(echo "$REFRESH_RES" | grep -o '"access":"[^"]*"' | cut -d'"' -f4)
[[ -n "$NEW_ACCESS" ]] && ACCESS="$NEW_ACCESS"

# ── Logout ────────────────────────────────────
info "Logout"
call "Logout" -X POST "$BASE/api/logout/" \
  -H "Authorization: Bearer $ACCESS" \
  -H "Content-Type: application/json" \
  -d "{\"refresh\":\"$REFRESH\"}"

echo -e "\n${GREEN}All tests passed.${NC}"