# 🎬 VideoStream Platform - Team Guide

**Quick Setup for Team Members** | [Full Documentation](./DEPLOYMENT_GUIDE.md)

---

## 🚀 Quick Start (5 Minutes)

```bash
# 1. Clone
git clone https://github.com/YOUR_USERNAME/videoStreams.git
cd videoStreams

# 2. Add GCP Key
mkdir secrets
# Copy your gcp-key.json to secrets/

# 3. Start Everything
docker-compose up -d

# 4. Access
# Frontend: http://localhost:5173
# API: http://localhost:8000
```

---

## 📋 Team Tasks

### ✅ Task 1: GCP Setup (CRITICAL)
**Assigned**: [Name]
- Create GCP service account
- Download JSON key → `secrets/gcp-key.json`

### ✅ Task 2: Docker Testing (CRITICAL)
**Assigned**: [Name]
- Run `docker-compose up -d`
- Test signup/login/upload
- Screenshot everything
- Document issues

### ✅ Task 3: Load Testing
**Assigned**: [Name]
- Install k6
- Create `load-tests/login-test.js`
- Run tests, document results

### ✅ Task 4: GKE Deployment
**Assigned**: [Name]
- Create GKE cluster
- Push images to GCR
- Deploy with kubectl
- Get external IP

### ✅ Task 5: Final Report
**Assigned**: [Name]
- Compile docs
- Add screenshots
- Create presentation

---

## 🏗️ Architecture

```
Frontend (5173) → Controller (8000) → Services (8001-8005)
                                    ↓
                            PostgreSQL + Redis + GCS
```

**Services**:
- controller-serv (8000) - API Gateway
- user-acc-mgmt (8001) - Auth
- storage-mgmt (8002) - Quota
- usage-mntr (8003) - Bandwidth
- logging-serv (8004) - Logs
- video-model (8005) - Video Processing
- view-generator (5173) - Frontend

---

## 📚 Key Commands

```bash
# Start
docker-compose up -d

# Status
docker-compose ps

# Logs
docker-compose logs -f [service]

# Stop
docker-compose down

# Rebuild
docker-compose build --no-cache
```

---

## 🔧 API Endpoints

```http
POST /auth/signup      # Create account
POST /auth/login       # Login
GET  /videos           # List videos
POST /videos/upload    # Upload video
GET  /storage/quota    # Check quota
```

---

## 🐛 Quick Fixes

**Port in use**: `taskkill /F /PID <PID>`
**DB error**: `docker-compose restart postgres`
**Build failed**: `docker-compose build --no-cache`

---

## 📞 Support

- Issues: Create GitHub issue
- Docs: [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
- Team: [Your communication channel]

---

**Status**: 
- ✅ Docker setup complete
- ⏳ Load testing pending
- ⏳ GKE deployment pending
- ⏳ Final report pending

**Last Updated**: Dec 23, 2024
