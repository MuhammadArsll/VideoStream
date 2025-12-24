FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
# Add "type": "module" to package.json to fix ES module warnings
RUN node -e "const pkg=require('./package.json'); pkg.type='module'; require('fs').writeFileSync('package.json', JSON.stringify(pkg, null, 2));"
COPY src ./src
CMD ["node", "src/server.js"]
