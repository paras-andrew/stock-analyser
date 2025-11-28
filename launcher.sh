#!/bin/bash

# Ensure we have the path to node/npm
export PATH=$PATH:/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin

# Directory of the script
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$DIR"

# Start the Next.js server in the background
echo "Starting Stock Tracker Server..."
npm run dev > /dev/null 2>&1 &
SERVER_PID=$!

# Wait for the server to be ready (max 30 seconds)
echo "Waiting for server to be ready..."
MAX_RETRIES=30
count=0
while ! nc -z localhost 3000; do   
  sleep 1
  count=$((count+1))
  if [ $count -ge $MAX_RETRIES ]; then
    echo "Server failed to start."
    kill $SERVER_PID
    exit 1
  fi
done

echo "Server is ready. Opening App..."

# Open Google Chrome in App Mode (blocks until closed if run directly)
# We use the direct binary path to ensure it blocks execution of this script until the window is closed
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --app=http://localhost:3000 --user-data-dir="$DIR/.chrome-user-data" --no-first-run

# Cleanup when Chrome is closed
echo "App closed. Stopping server..."
kill $SERVER_PID
exit 0
