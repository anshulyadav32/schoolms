FROM node:20-bullseye-slim

WORKDIR /app/web

COPY package*.json ./
RUN npm ci --silent

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
