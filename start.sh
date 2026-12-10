#!/bin/bash
# Start backend and frontend in the background, then open both in the browser. Stop with ./stop.sh.

cd "$(dirname "$0")"

if lsof -t -iTCP:3000 -iTCP:8001 -sTCP:LISTEN > /dev/null; then
    echo "Port 3000 or 8001 is already in use. Run ./stop.sh first."
    exit 1
fi

nohup ./scripts/start.sh > /tmp/inventory-start.log 2>&1 &

# Open each page as soon as its server answers
for url in http://localhost:3000 http://localhost:8001/docs; do
    (curl --silent --output /dev/null --retry 120 --retry-delay 1 --retry-connrefused "$url" && open "$url") > /dev/null 2>&1 &
done

echo "Starting in the background. Logs: /tmp/inventory-*.log"
