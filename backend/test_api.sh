#!/usr/bin/env bash
# ─────────────────────────────────────────────
# API Test Runner
# Usage: ./test_api.sh [base_url]
# ─────────────────────────────────────────────

BASE="${1:-http://127.0.0.1:8000}"
USERNAME="admin"
PASSWORD="admin123"

GREEN='\033[0;32m'; RED='\033[0;31m'; CYAN='\033[0;36m'; YELLOW='\033[0;33m'; NC='\033[0m'

pass() { echo -e "${GREEN}✓ $1${NC}"; }
fail() { echo -e "${RED}✗ $1 — aborting${NC}"; exit 1; }
info() { echo -e "\n${CYAN}── $1 ──${NC}"; }
warn() { echo -e "${YELLOW}⚠ $1${NC}"; }

# call <label> [curl args...]
# Prints body, checks 2xx, returns body via stdout for capture.
call() {
  local label=$1; shift
  local raw body code
  raw=$(curl -s -w "\n%{http_code}" "$@")
  body=$(echo "$raw" | head -n -1)
  code=$(echo "$raw" | tail -n1)
  echo "$body"
  if [[ "$code" =~ ^2 ]]; then
    pass "$label ($code)"
  else
    fail "$label ($code): $body"
  fi
}

# ── Verify department 1 exists before we start ────────────────────────────────
info "Pre-flight: check department 1"
DEPT_CHECK=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/api/departments/1/")
if [[ "$DEPT_CHECK" != "200" ]]; then
  warn "Department id=1 not found (got $DEPT_CHECK). Tests that require it may fail."
fi

# ── Register Student (public) ─────────────────────────────────────────────────
info "Register Student"
# Roll number must be unique — suffix with timestamp to allow repeated runs
TS=$(date +%s)
call "Register Student" -X POST "$BASE/api/register/student/" \
  -H "Content-Type: application/json" \
  -d "{
    \"username\":      \"teststudent_${TS}\",
    \"email\":         \"teststudent_${TS}@test.com\",
    \"password\":      \"Test@1234\",
    \"first_name\":    \"Test\",
    \"last_name\":     \"Student\",
    \"phone_number\":  \"9800000001\",
    \"roll_number\":   \"ROLL-${TS}\",
    \"semester\":      1,
    \"department_id\": 1
  }"

# ── Login ─────────────────────────────────────────────────────────────────────
info "Login"
LOGIN=$(call "Login" -X POST "$BASE/api/login/" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"$USERNAME\",\"password\":\"$PASSWORD\"}")

ACCESS=$(echo  "$LOGIN" | grep -o '"access":"[^"]*"'  | cut -d'"' -f4)
REFRESH=$(echo "$LOGIN" | grep -o '"refresh":"[^"]*"' | cut -d'"' -f4)

[[ -n "$ACCESS"  ]] || fail "No access token in login response"
[[ -n "$REFRESH" ]] || fail "No refresh token in login response"

# ── Register Teacher (admin only) ─────────────────────────────────────────────
info "Register Teacher"
call "Register Teacher" -X POST "$BASE/api/register/teacher/" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS" \
  -d "{
    \"username\":      \"testteacher_${TS}\",
    \"email\":         \"testteacher_${TS}@test.com\",
    \"password\":      \"Test@1234\",
    \"first_name\":    \"Test\",
    \"last_name\":     \"Teacher\",
    \"phone_number\":  \"9800000002\",
    \"employee_id\":   \"EMP-${TS}\",
    \"department_id\": 1
  }"

# ── Me ────────────────────────────────────────────────────────────────────────
info "Me"
call "Me" "$BASE/api/me/" \
  -H "Authorization: Bearer $ACCESS"

# ── Users ─────────────────────────────────────────────────────────────────────
info "Users"
call "Users" "$BASE/api/users/" \
  -H "Authorization: Bearer $ACCESS"

# ── Refresh ───────────────────────────────────────────────────────────────────
info "Refresh"
REFRESH_RES=$(call "Refresh" -X POST "$BASE/api/refresh/" \
  -H "Content-Type: application/json" \
  -d "{\"refresh\":\"$REFRESH\"}")

NEW_ACCESS=$(echo "$REFRESH_RES" | grep -o '"access":"[^"]*"' | cut -d'"' -f4)
[[ -n "$NEW_ACCESS" ]] && ACCESS="$NEW_ACCESS"

# ── Logout ────────────────────────────────────────────────────────────────────
info "Logout"
call "Logout" -X POST "$BASE/api/logout/" \
  -H "Authorization: Bearer $ACCESS" \
  -H "Content-Type: application/json" \
  -d "{\"refresh\":\"$REFRESH\"}"

echo -e "\n${GREEN}All tests passed.${NC}"