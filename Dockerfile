# Use alpine as a base and then work in /app.
FROM node:26 AS base
WORKDIR /app

# Use port 5000
EXPOSE 5000

# Copy package.json and package-lock.json and install packages. 
COPY package.json package-lock.json /app/
RUN npm ci

# Copy the rest of the program
COPY . .

# Create data directory
RUN mkdir /data

# Change the owner of the files to node and switch user to node
RUN chown -R node /app
RUN chown -R node /data
USER node

# Build
RUN npm run build

# Run the server
CMD ["npm", "run", "start"]