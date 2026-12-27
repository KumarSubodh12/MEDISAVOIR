FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG MEDISAVOIR_API_URL=http://api:8000
ENV MEDISAVOIR_API_URL=$MEDISAVOIR_API_URL
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start", "--", "--hostname", "0.0.0.0"]
