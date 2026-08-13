#!/data/data/com.termux/files/usr/bin/sh
nohup python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 > server.log 2>&1 &
echo "AI House daemon running in background on http://localhost:8000 (Logs saved to server.log)"
