FROM node:20-alpine
WORKDIR /app
COPY package.json /app/package.json
COPY apps/web /app/apps/web
WORKDIR /app/apps/web
RUN npm install
EXPOSE 3000
CMD ["npm", "run", "dev", "--", "-H", "0.0.0.0"]
