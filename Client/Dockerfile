FROM node:24-alpine AS build
WORKDIR /app
# Where /api goes. Next.js fixes it when it builds.
ARG API_URL=http://api:8080
ENV API_URL=$API_URL NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ARG API_URL=http://api:8080
ENV NODE_ENV=production HOSTNAME=0.0.0.0 API_URL=$API_URL
COPY --from=build /app/.next/standalone .
COPY --from=build /app/.next/static .next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
