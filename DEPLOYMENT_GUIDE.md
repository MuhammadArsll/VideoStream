# VideoStream Platform - Complete Deployment Guide

## 📋 Table of Contents
1. [Dockerization](#1-dockerization)
2. [Load Testing](#2-load-testing)
3. [GKE Deployment](#3-gke-deployment)
4. [Final Report](#4-final-report)

---

## 1. 🐳 Dockerization

### Prerequisites
- Docker Desktop installed and running
- At least 8GB RAM allocated to Docker
- 20GB free disk space

### Step-by-Step Guide

#### Step 1.1: Verify Docker Installation
```powershell
# Check Docker is running
docker --version
docker-compose --version

# Expected output:
# Docker version 24.x.x
# Docker Compose version v2.x.x
```

#### Step 1.2: Prepare Environment
```powershell
cd d:\videoStreams

# Ensure GCP credentials exist
# Create secrets folder if it doesn't exist
mkdir secrets -ErrorAction SilentlyContinue

# Copy your GCP service account key to secrets/gcp-key.json
# If you don't have one, create it from Google Cloud Console
```

#### Step 1.3: Build and Start All Services
```powershell
# Build all Docker images (this may take 10-15 minutes first time)
docker-compose build

# Start all services in detached mode
docker-compose up -d

# Check all containers are running
docker-compose ps
```

**Expected Output:**
```
NAME                IMAGE                      STATUS
controller-serv     videostreams-controller    Up
logging-serv        videostreams-logging       Up
postgres            postgres:16                Up (healthy)
redis               redis:7                    Up (healthy)
storage-mgmt        videostreams-storage       Up
usage-mntr          videostreams-usage         Up
user-acc-mgmt       videostreams-user-acc      Up
video-model         videostreams-video-model   Up
view-generator      videostreams-view-gen      Up
```

#### Step 1.4: Verify Services
```powershell
# Check logs for any errors
docker-compose logs -f controller-serv

# Test health endpoints
curl http://localhost:8000/health
curl http://localhost:8001/health
curl http://localhost:8002/health

# Access the application
# Open browser: http://localhost:5173
```

#### Step 1.5: Common Issues & Solutions

**Issue: Port already in use**
```powershell
# Find process using port 8000
netstat -ano | findstr :8000

# Kill the process
taskkill /F /PID <PID>
```

**Issue: Database connection failed**
```powershell
# Restart postgres container
docker-compose restart postgres

# Check postgres logs
docker-compose logs postgres
```

**Issue: Build failed**
```powershell
# Clean build cache
docker-compose down
docker system prune -a
docker-compose build --no-cache
```

---

## 2. 📊 Load Testing

### Prerequisites
- Install k6: `choco install k6` (or download from k6.io)
- Services running via Docker Compose

### Step 2.1: Create Load Test Scripts

Create `load-tests/login-test.js`:
```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  stages: [
    { duration: '30s', target: 10 },   // Ramp up to 10 users
    { duration: '1m', target: 50 },    // Stay at 50 users
    { duration: '30s', target: 100 },  // Spike to 100 users
    { duration: '1m', target: 50 },    // Back to 50 users
    { duration: '30s', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests under 500ms
    http_req_failed: ['rate<0.01'],   // Less than 1% failure rate
  },
};

export default function () {
  // Test signup
  let signupRes = http.post('http://localhost:8000/auth/signup', JSON.stringify({
    email: `user${__VU}${__ITER}@test.com`,
    password: 'password123'
  }), {
    headers: { 'Content-Type': 'application/json' },
  });

  check(signupRes, {
    'signup successful': (r) => r.status === 200,
    'got token': (r) => r.json('token') !== undefined,
  });

  sleep(1);

  // Test login
  let loginRes = http.post('http://localhost:8000/auth/login', JSON.stringify({
    email: `user${__VU}${__ITER}@test.com`,
    password: 'password123'
  }), {
    headers: { 'Content-Type': 'application/json' },
  });

  check(loginRes, {
    'login successful': (r) => r.status === 200,
  });

  let token = loginRes.json('token');

  // Test video list
  let videosRes = http.get('http://localhost:8000/videos', {
    headers: { 'Authorization': `Bearer ${token}` },
  });

  check(videosRes, {
    'videos fetched': (r) => r.status === 200,
  });

  sleep(1);
}
```

### Step 2.2: Run Load Tests
```powershell
cd d:\videoStreams

# Create load-tests directory
mkdir load-tests

# Run the test
k6 run load-tests/login-test.js

# Run with HTML report
k6 run --out json=results.json load-tests/login-test.js

# Generate HTML report (requires k6-reporter)
k6 run --out json=results.json load-tests/login-test.js
```

### Step 2.3: Analyze Results
- **Response Time**: Check p95, p99 percentiles
- **Throughput**: Requests per second
- **Error Rate**: Should be < 1%
- **Resource Usage**: Monitor with `docker stats`

---

## 3. ☸️ GKE Deployment

### Prerequisites
- Google Cloud account with billing enabled
- `gcloud` CLI installed
- `kubectl` installed
- GKE cluster created

### Step 3.1: Setup GCP Project
```powershell
# Login to GCP
gcloud auth login

# Set project
gcloud config set project YOUR_PROJECT_ID

# Enable required APIs
gcloud services enable container.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable storage-api.googleapis.com
```

### Step 3.2: Create GKE Cluster
```powershell
# Create cluster
gcloud container clusters create videostream-cluster \
  --zone us-central1-a \
  --num-nodes 3 \
  --machine-type n1-standard-2 \
  --enable-autoscaling \
  --min-nodes 2 \
  --max-nodes 5

# Get credentials
gcloud container clusters get-credentials videostream-cluster --zone us-central1-a
```

### Step 3.3: Push Images to GCR
```powershell
# Tag images
docker tag videostreams-controller gcr.io/YOUR_PROJECT_ID/controller-serv:latest
docker tag videostreams-user-acc gcr.io/YOUR_PROJECT_ID/user-acc-mgmt:latest
# ... tag all other services

# Push to GCR
docker push gcr.io/YOUR_PROJECT_ID/controller-serv:latest
docker push gcr.io/YOUR_PROJECT_ID/user-acc-mgmt:latest
# ... push all other services
```

### Step 3.4: Create Kubernetes Manifests
(See k8s/ directory for full manifests)

### Step 3.5: Deploy to GKE
```powershell
# Apply all manifests
kubectl apply -f k8s/

# Check deployments
kubectl get deployments
kubectl get services
kubectl get pods

# Get external IP
kubectl get service controller-serv
```

---

## 4. 📄 Final Report

### Report Structure

```markdown
# VideoStream Platform - Final Report

## Executive Summary
- Multi-tenant video streaming platform
- Microservices architecture with 7 services
- 50MB storage quota per user
- Premium UI with real-time upload tracking

## Architecture
[Include architecture diagram]

## Implementation Details
### Frontend
- React 19 + Vite
- Tailwind CSS 4
- Glassmorphism UI

### Backend Services
- controller-serv (API Gateway)
- user-acc-mgmt (Auth)
- video-model (Video processing)
- storage-mgmt (Quota)
- usage-mntr (Bandwidth)
- logging-serv (Audit)

### Infrastructure
- Docker containerization
- PostgreSQL + Redis
- Google Cloud Storage
- GKE deployment

## Performance Metrics
[Include load test results]

## Deployment
[Include GKE deployment details]

## Conclusion
Successfully deployed scalable video streaming platform
```

---

## 🎯 Quick Start Commands

```powershell
# 1. Start everything
docker-compose up -d

# 2. Run load tests
k6 run load-tests/login-test.js

# 3. Deploy to GKE
kubectl apply -f k8s/

# 4. Monitor
kubectl get pods
docker-compose logs -f
```

## 📞 Support
- Check logs: `docker-compose logs -f [service-name]`
- Restart service: `docker-compose restart [service-name]`
- Clean slate: `docker-compose down -v && docker-compose up -d`
