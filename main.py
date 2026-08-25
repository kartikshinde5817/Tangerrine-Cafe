#!/usr/bin/env python3
"""
Tangerrine — single-command launcher
--------------------------------------
Tangerrine's frontend and backend are not separate apps — server.js
already serves the API and the public/ pages together on one port.
This script just gives you one command to start it: `python main.py`
(instead of `node server.js`, start.bat, or start.command).

Requires Node.js 18+ to be installed (https://nodejs.org). This script
does not need any Python packages — standard library only.
"""

import os
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SERVER_FILE = os.path.join(ROOT, "server.js")


def find_node():
    return shutil.which("node")


def main():
    node = find_node()
    if not node:
        print()
        print("  Node.js is not installed yet.")
        print("  Get it from https://nodejs.org (the green LTS button),")
        print("  then run this script again.")
        print()
        sys.exit(1)

    if not os.path.isfile(SERVER_FILE):
        print(f"  Could not find server.js next to main.py at:\n  {SERVER_FILE}")
        sys.exit(1)

    try:
        # Run node server.js as a child process, streaming its output
        # straight through, and forward Ctrl+C to stop it cleanly.
        proc = subprocess.Popen([node, "server.js"], cwd=ROOT)
        proc.wait()
        sys.exit(proc.returncode or 0)
    except KeyboardInterrupt:
        try:
            proc.terminate()
            proc.wait(timeout=5)
        except Exception:
            pass
        print("\n  Stopped.")
        sys.exit(0)


if __name__ == "__main__":
    main()
