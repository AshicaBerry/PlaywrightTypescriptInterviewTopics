FROM mcr.microsoft.com/playwright:v1.61.1-noble

WORKDIR /framework
COPY package*.json ./
RUN npm ci
COPY . .

CMD ["npm", "run", "ci"]
