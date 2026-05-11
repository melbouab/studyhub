#!/bin/bash

echo "Starting StudyHub Environment Setup..."

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 1. Backend Build & Run
echo -e "${BLUE}Building Backend...${NC}"
cd backend
./mvnw clean install -DskipTests
if [ $? -ne 0 ]; then
  echo "Backend build failed."
  exit 1
fi

echo -e "${GREEN}Starting Backend on port 8080...${NC}"
java -jar target/*.jar &
BACKEND_PID=$!

# 2. Frontend Install & Run
echo -e "${BLUE}Installing Frontend dependencies...${NC}"
cd ../frontend
npm install
if [ $? -ne 0 ]; then
  echo "Frontend npm install failed."
  kill $BACKEND_PID
  exit 1
fi

echo -e "${GREEN}Starting Frontend on port 3000...${NC}"
npm run dev &
FRONTEND_PID=$!

echo -e "${GREEN}StudyHub is running!${NC}"
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:8080"
echo "Press Ctrl+C to stop all servers."

# Wait for any process to exit or user interrupt
trap "echo 'Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID; exit" SIGINT SIGTERM
wait
