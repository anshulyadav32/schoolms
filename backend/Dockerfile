FROM node:20-bullseye-slim

WORKDIR /app/backend

COPY package*.json ./
RUN npm ci --silent
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

COPY . .

# Generate Prisma client for the container environment
RUN npx prisma generate

EXPOSE 5001

CMD ["npm", "run", "dev"]
