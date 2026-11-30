@echo off
echo Starting JAN SETU FastAPI Backend on http://localhost:8000 ...
cd backend
py -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
pause
