#!/bin/bash
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo
  echo "  Node.js is not installed yet."
  echo "  Get it from https://nodejs.org (the green LTS button),"
  echo "  then reopen this file."
  echo
  read -n 1 -s -r -p "  Press any key to close."
  exit 1
fi
node server.js
