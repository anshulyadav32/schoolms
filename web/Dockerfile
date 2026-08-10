FROM node:20-bullseye-slim

WORKDIR /app/web

COPY package*.json ./
RUN npm ci --silent

COPY . .

# copy helper scripts
COPY ../docker/wait-for-backend.sh /usr/local/bin/wait-for-backend.sh
RUN chmod +x /usr/local/bin/wait-for-backend.sh

EXPOSE 3000

# If WAIT_FOR_BACKEND is set to '1', wait for backend health before starting
CMD ["sh", "-c", "if [ \"$WAIT_FOR_BACKEND\" = '1' ]; then /usr/local/bin/wait-for-backend.sh backend 5001 $WAIT_FOR_URL 60; fi; npm run dev"]
