"""Cross-platform local development runner for the TuruLab API and frontend."""

from __future__ import annotations

import os
import shutil
import signal
import subprocess
import sys
import threading
import time
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
INTERRUPT_CODES = {-2, 130, 3221225786}


def _resolve_tool(name: str) -> str:
    path = shutil.which(name)
    if path is None:
        print(f"Error: required tool '{name}' was not found on PATH.", file=sys.stderr)
        sys.exit(1)
    return path


def _stream_output(prefix: str, pipe: object) -> None:
    if pipe is None:
        return
    try:
        for line in iter(pipe.readline, ""):  # type: ignore[attr-defined]
            if not line:
                break
            print(f"[{prefix}] {line}", end="", flush=True)
    except Exception:
        pass


def _terminate_tree(proc: subprocess.Popen[str]) -> None:
    if proc.poll() is not None:
        return
    if os.name == "nt":
        subprocess.run(
            ["taskkill", "/F", "/T", "/PID", str(proc.pid)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=False,
        )
    else:
        try:
            os.killpg(os.getpgid(proc.pid), signal.SIGTERM)
        except ProcessLookupError:
            return
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            try:
                os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
            except ProcessLookupError:
                pass


def main() -> int:
    uv = _resolve_tool("uv")
    bun = _resolve_tool("bun")

    services = [
        (
            "api",
            [
                uv,
                "run",
                "--directory",
                "backend",
                "--no-sync",
                "uvicorn",
                "app.main:app",
                "--reload",
                "--host",
                "127.0.0.1",
                "--port",
                "8000",
            ],
        ),
        ("web", [bun, "run", "--cwd", "frontend", "dev"]),
    ]

    popen_kwargs: dict[str, object] = {
        "cwd": str(REPO_ROOT),
        "stdout": subprocess.PIPE,
        "stderr": subprocess.STDOUT,
        "text": True,
        "bufsize": 1,
        "encoding": "utf-8",
        "errors": "replace",
    }
    if os.name == "nt":
        # Put children in their own process group so Ctrl+C shuts down cleanly via this script.
        popen_kwargs["creationflags"] = subprocess.CREATE_NEW_PROCESS_GROUP
    else:
        popen_kwargs["start_new_session"] = True

    procs: list[tuple[str, subprocess.Popen[str]]] = []
    threads: list[threading.Thread] = []
    stop_requested = False

    def _handle_stop(_signum: int, _frame: object) -> None:
        nonlocal stop_requested
        stop_requested = True

    signal.signal(signal.SIGINT, _handle_stop)
    if hasattr(signal, "SIGTERM"):
        signal.signal(signal.SIGTERM, _handle_stop)

    try:
        for name, cmd in services:
            proc = subprocess.Popen(cmd, **popen_kwargs)  # type: ignore[arg-type]
            procs.append((name, proc))
            thread = threading.Thread(
                target=_stream_output,
                args=(name, proc.stdout),
                daemon=True,
            )
            thread.start()
            threads.append(thread)

        print("Running TuruLab dev servers (Ctrl+C to stop).", flush=True)
        print("  api: http://127.0.0.1:8000/api/v1/health", flush=True)
        print("  web: http://localhost:5173", flush=True)

        while not stop_requested:
            for name, proc in procs:
                code = proc.poll()
                if code is not None:
                    if stop_requested or code in INTERRUPT_CODES:
                        return 0
                    print(f"Service '{name}' exited with code {code}. Shutting down.", flush=True)
                    return code
            time.sleep(0.25)
        return 0
    except KeyboardInterrupt:
        return 0
    finally:
        for _name, proc in procs:
            _terminate_tree(proc)
        for thread in threads:
            thread.join(timeout=1)
        print("Stopped TuruLab dev servers.", flush=True)


if __name__ == "__main__":
    sys.exit(main())
