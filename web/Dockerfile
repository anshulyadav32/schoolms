FROM node:20-bullseye-slim

WORKDIR /app/web

COPY package*.json ./
RUN npm ci --silent
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

COPY . .

# copy helper scripts
RUN npx prisma generate --schema=prisma/schema.prisma

EXPOSE 3000

CMD ["npm", "run", "dev"]
