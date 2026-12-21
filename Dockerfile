FROM node:18-alpine

WORKDIR /app

COPY package.json ./
RUN npm install --production

COPY index.html ./
COPY server.js ./

EXPOSE 8080

CMD ["node", "server.js"]
