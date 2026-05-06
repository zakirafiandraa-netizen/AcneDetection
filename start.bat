@echo off
echo Starting Acne Detection Backend (FastAPI)...
start cmd /k "cd backend && uvicorn app:app --reload --port 8000"

echo Starting Acne Detection Frontend (Vite)...
start cmd /k "cd frontend && npm run dev"

echo Both servers are starting up!
echo Frontend will be available at http://localhost:5173
echo Backend API will be available at http://localhost:8000
