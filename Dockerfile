FROM node:20-bookworm-slim

# Install Python 3 and build tools for scikit-learn / pandas
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    python3-venv \
    && rm -rf /var/lib/apt/lists/*

# Set environment
ENV PYTHONUNBUFFERED=1
ENV PYTHON_PATH=python3
ENV NODE_ENV=production

WORKDIR /app

# Install Python dependencies
COPY requirements.txt ./
RUN pip3 install --no-cache-dir --break-system-packages -r requirements.txt

# Install Node dependencies
COPY backend/package*.json ./backend/
WORKDIR /app/backend
RUN npm install --omit=dev

# Copy source code
WORKDIR /app
COPY backend ./backend
COPY ai ./ai

# Ensure uploads directory exists
RUN mkdir -p /app/backend/uploads

EXPOSE 5000
ENV PORT=5000

WORKDIR /app/backend
CMD ["node", "server.js"]

