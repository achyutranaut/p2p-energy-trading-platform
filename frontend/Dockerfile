FROM node:22-alpine AS builder

WORKDIR /app

RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    libc6-compat

COPY package*.json ./

RUN npm install

COPY . .

# Build-time public frontend variables.
# Vite statically replaces import.meta.env.VITE_* at compile time.
# These are NOT secrets — they are public config embedded in the JS bundle.
ARG VITE_API_URL
ARG VITE_WALLETCONNECT_PROJECT_ID
ARG VITE_ENERGY_TOKEN_ADDRESS
ARG VITE_TRADE_SETTLEMENT_ADDRESS

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_WALLETCONNECT_PROJECT_ID=$VITE_WALLETCONNECT_PROJECT_ID
ENV VITE_ENERGY_TOKEN_ADDRESS=$VITE_ENERGY_TOKEN_ADDRESS
ENV VITE_TRADE_SETTLEMENT_ADDRESS=$VITE_TRADE_SETTLEMENT_ADDRESS

RUN npm run build

FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]