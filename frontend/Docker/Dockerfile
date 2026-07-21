# Use the official Node image
FROM node:20-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy dependency files first to leverage Docker caching
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of your application code
COPY . .

# Expose the standard React development port
EXPOSE 5173

# Start the React development server
CMD ["npm", "run", "dev", "--", "--host"]
