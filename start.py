#!/usr/bin/env python3
"""
JAN SETU - All-in-One Launcher Script
Starts both FastAPI Backend (port 8000) and React Frontend (port 5173).
"""

import os
import sys
import time
import subprocess
import webbrowser
import signal

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")
FRONTEND_DIR = os.path.join(ROOT_DIR, "frontend")

def main():
    print("=" * 60)
    print("   JAN SETU - AI-POWERED PUBLIC SERVICE NAVIGATOR")
    print("   'One conversation. Every service. Guided completion.'")
    print("=" * 60)
    print()

    # Determine python command
    py_cmd = sys.executable

    # 1. Start Backend
    print("[1/3] Starting FastAPI Backend on http://localhost:8000 ...")
    backend_proc = subprocess.Popen(
        [py_cmd, "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"],
        cwd=BACKEND_DIR
    )

    # 2. Start Frontend
    print("[2/3] Starting React + Vite Frontend on http://localhost:5173 ...")
    npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
    frontend_proc = subprocess.Popen(
        [npm_cmd, "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"],
        cwd=FRONTEND_DIR
    )

    # 3. Wait and open browser
    print("[3/3] Waiting for servers to initialize...")
    time.sleep(3)

    print("\nOpening http://localhost:5173 in your default browser...")
    webbrowser.open("http://localhost:5173")

    print("\n" + "=" * 60)
    print("  JAN SETU IS NOW RUNNING!")
    print("  - Frontend: http://localhost:5173")
    print("  - Backend : http://localhost:8000")
    print("  - Docs    : http://localhost:8000/docs")
    print("=" * 60)
    print("\nPress Ctrl+C to stop both servers...\n")

    def handle_shutdown(signum, frame):
        print("\nStopping JAN SETU servers...")
        try:
            backend_proc.terminate()
        except Exception:
            pass
        try:
            frontend_proc.terminate()
        except Exception:
            pass
        print("Servers stopped successfully.")
        sys.exit(0)

    signal.signal(signal.SIGINT, handle_shutdown)
    if hasattr(signal, "SIGTERM"):
        signal.signal(signal.SIGTERM, handle_shutdown)

    try:
        while True:
            time.sleep(1)
            # Check if any process terminated prematurely
            if backend_proc.poll() is not None:
                print(f"[ERROR] Backend exited with code {backend_proc.poll()}")
                frontend_proc.terminate()
                break
            if frontend_proc.poll() is not None:
                print(f"[ERROR] Frontend exited with code {frontend_proc.poll()}")
                backend_proc.terminate()
                break
    except KeyboardInterrupt:
        handle_shutdown(None, None)

if __name__ == "__main__":
    main()
