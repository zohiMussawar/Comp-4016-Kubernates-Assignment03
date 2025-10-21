FROM node:18-alpine
WORKDIR /app
RUN apk add --no-cache curl
COPY app.js ./
EXPOSE 30010
CMD ["node", "app.js"]
