#!/usr/bin/env bash
set -e

# Load NVM and Node environment
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

echo "=== Starting PharmaLead AI Platform ==="

# 1. Start Backend in background
echo "[1/2] Starting FastAPI backend on http://127.0.0.1:8000..."
cd backend
PYTHONPATH=. venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
cd ..

# Wait 2 seconds for backend to initialize
sleep 2

# 2. Start Frontend
echo "[2/2] Starting Vite React frontend on http://localhost:5173..."
cd frontend
npm run dev

# Trap exit to cleanup background backend process
trap "kill $BACKEND_PID" EXIT
