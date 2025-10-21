FROM node:18-alpine
WORKDIR /app
RUN apk add --no-cache curl
COPY app.js ./
EXPOSE 30000 8080
CMD ["node", "app.js"]
