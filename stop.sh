#!/bin/bash
# Stop backend and frontend.

# Only kill the listening servers, not programs connected to them such as the browser
for port in 3000 8001; do
    lsof -t -iTCP:$port -sTCP:LISTEN | xargs kill
done

# The backend needs a moment to shut down
while lsof -t -iTCP:3000 -iTCP:8001 -sTCP:LISTEN > /dev/null; do
    sleep 1
done

echo "Stopped."
