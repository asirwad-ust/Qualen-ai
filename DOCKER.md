# Docker Setup for Qualen Healthcare Testing Platform

This document provides instructions for running the Qualen application using Docker.

## 🐳 Quick Start

### Prerequisites
- Docker Desktop or Docker Engine installed
- Docker Compose (included with Docker Desktop)

### Production Deployment

1. **Build and run with Docker Compose:**
```bash
# Build and start the application
docker-compose up --build

# Run in background
docker-compose up -d --build
```

2. **Build and run with Docker directly:**
```bash
# Build the image
docker build -t qualen-app .

# Run the container
docker run -p 3000:3000 \
  -e BIGQUERY_PROJECT_ID=your_project_id \
  -e BIGQUERY_DATASET=your_dataset \
  -e GOOGLE_APPLICATION_CREDENTIALS_JSON=your_credentials \
  qualen-app
```

### Development with Hot Reloading

```bash
# Start development environment
docker-compose --profile dev up --build

# Or run development container directly
docker build -f Dockerfile.dev -t qualen-dev .
docker run -p 3001:3000 -v $(pwd):/app -v /app/node_modules qualen-dev
```

## 🌍 Environment Variables

Create a `.env.local` file or set these environment variables:

```bash
# Required for BigQuery integration
BIGQUERY_PROJECT_ID=your_google_cloud_project_id
BIGQUERY_DATASET=your_dataset_name
BIGQUERY_TABLE_TESTS=test_cases
BIGQUERY_TABLE_REQUIREMENTS=requirements
GOOGLE_APPLICATION_CREDENTIALS_JSON={"type":"service_account",...}

# Required for AI integration
GEMINI_API_KEY=your_gemini_api_key

# Optional: ALM integrations
JIRA_URL=https://your-domain.atlassian.net
JIRA_USERNAME=your_username
JIRA_API_TOKEN=your_api_token

# Optional: Authentication
AUTH_SECRET=your_auth_secret
```

## 📊 Health Check

The application includes a health check endpoint at `/api/health` that returns:
- Application status
- Uptime information
- Environment details
- Timestamp

Access it at: `http://localhost:3000/api/health`

## 🔧 Docker Commands

### Production
```bash
# Build production image
docker build -t qualen-app .

# Run production container
docker run -p 3000:3000 --env-file .env.local qualen-app

# View logs
docker logs <container_id>

# Stop container
docker stop <container_id>
```

### Development
```bash
# Build development image
docker build -f Dockerfile.dev -t qualen-dev .

# Run with volume mounting for hot reload
docker run -p 3000:3000 \
  -v $(pwd):/app \
  -v /app/node_modules \
  -v /app/.next \
  qualen-dev
```

### Docker Compose
```bash
# Start all services
docker-compose up

# Start in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild and start
docker-compose up --build

# Start development profile
docker-compose --profile dev up
```

## 🚀 Deployment Options

### Cloud Platforms

**Google Cloud Run:**
```bash
# Build and push to Google Container Registry
docker build -t gcr.io/PROJECT_ID/qualen-app .
docker push gcr.io/PROJECT_ID/qualen-app

# Deploy to Cloud Run
gcloud run deploy qualen-app \
  --image gcr.io/PROJECT_ID/qualen-app \
  --platform managed \
  --port 3000
```

**AWS ECS/Fargate:**
```bash
# Tag for ECR
docker tag qualen-app:latest AWS_ACCOUNT.dkr.ecr.REGION.amazonaws.com/qualen-app:latest

# Push to ECR
docker push AWS_ACCOUNT.dkr.ecr.REGION.amazonaws.com/qualen-app:latest
```

**Azure Container Instances:**
```bash
# Build and push to ACR
docker build -t qualenapp.azurecr.io/qualen-app .
docker push qualenapp.azurecr.io/qualen-app
```

## 🛠 Troubleshooting

### Common Issues

1. **Build fails with dependency errors:**
```bash
# Clear Docker cache
docker builder prune -a

# Rebuild without cache
docker build --no-cache -t qualen-app .
```

2. **Peer dependency warnings:**
```bash
# The Dockerfile now includes --legacy-peer-deps flag
# This resolves most peer dependency conflicts during build
```

3. **Port already in use:**
```bash
# Use different port
docker run -p 3001:3000 qualen-app
```

4. **Environment variables not loading:**
```bash
# Check if .env.local exists and has correct format
cat .env.local

# Use explicit environment variables
docker run -e NODE_ENV=production -e BIGQUERY_PROJECT_ID=test qualen-app
```

5. **Permission issues (Linux/macOS):**
```bash
# Fix file permissions
sudo chown -R $USER:$USER .
```

### Health Check Debugging
```bash
# Check health endpoint
curl http://localhost:3000/api/health

# View detailed logs
docker logs -f <container_name>
```

## 📁 File Structure

- `Dockerfile` - Production build configuration
- `Dockerfile.dev` - Development build with hot reloading
- `docker-compose.yml` - Multi-service orchestration
- `.dockerignore` - Files excluded from Docker context
- `src/app/api/health/route.ts` - Health check endpoint

## 🔒 Security Considerations

1. **Never commit sensitive environment variables**
2. **Use secrets management in production**
3. **Regularly update base images**
4. **Scan images for vulnerabilities:**
```bash
docker scan qualen-app
```

5. **Run as non-root user (implemented in Dockerfile)**