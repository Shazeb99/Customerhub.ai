import subprocess
import os
import sys
import time
import signal

def start_servers():
    root_dir = os.path.dirname(os.path.abspath(__file__))
    backend_dir = os.path.join(root_dir, 'backend')
    frontend_dir = os.path.join(root_dir, 'frontend')
    
    # Path to the virtual environment python executable
    venv_python = os.path.join(root_dir, '.venv', 'Scripts', 'python.exe')
    if not os.path.exists(venv_python):
        # Fallback to backend/venv if root .venv doesn't exist
        venv_python = os.path.join(backend_dir, 'venv', 'Scripts', 'python.exe')
        
    if not os.path.exists(venv_python):
        print(f"Error: Could not find python executable in .venv or backend/venv")
        sys.exit(1)

    print(f"Using Python: {venv_python}")

    # Start Backend
    print("Starting Backend (Django) on port 8000...")
    backend_proc = subprocess.Popen(
        [venv_python, 'manage.py', 'runserver', '0.0.0.0:8000'],
        cwd=backend_dir,
        stdout=None, # Inherit stdout/stderr to show logs
        stderr=None
    )

    # Start Frontend
    print("Starting Frontend (Next.js) on port 3000...")
    frontend_proc = subprocess.Popen(
        ['npx', 'next', 'dev', '.'],
        cwd=frontend_dir,
        shell=True,
        stdout=None,
        stderr=None
    )

    import webbrowser
    
    print("\n" + "="*50)
    print("SERVERS STARTING!")
    print("="*50)
    print(f"FRONTEND UI:  http://localhost:3000")
    print(f"BACKEND API:  http://localhost:8000")
    print("="*50 + "\n")
    
    # Wait a moment for servers to initialize before opening browser
    time.sleep(2)
    print("Opening browser...")
    webbrowser.open('http://localhost:3000')
    
    print("Press Ctrl+C to stop both servers.")

    try:
        while True:
            # Check if processes are still running
            if backend_proc.poll() is not None:
                print("Backend process terminated unexpectedly.")
                break
            if frontend_proc.poll() is not None:
                print("Frontend process terminated unexpectedly.")
                break
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nStopping servers...")
        backend_proc.terminate()
        frontend_proc.terminate()
        print("Done.")

if __name__ == "__main__":
    start_servers()
