# Cloud-Native Video Streaming Platform

A robust, scalable video streaming platform built using a microservices architecture, designed for high performance and deployed on Google Kubernetes Engine (GKE).

## 🚀 Features

- **User Management**: Secure authentication and account management using JWT.
- **Video Upload & Streaming**: Direct integration with Google Cloud Storage for high-performance video delivery.
- **Resource Monitoring**: Real-time tracking of storage and bandwidth usage with quota management.
- **Centralized Logging**: Comprehensive logging across all microservices for better observability.
- **Cloud Native**: Fully containerized using Docker and orchestrated via Kubernetes.
- **Responsive UI**: A modern, interactive dashboard for video browsing, likes, and management.

## 🛠️ Tech Stack

- **Frontend**: React, Vanilla CSS
- **Backend**: Node.js, Express
- **Databases**: PostgreSQL (Relational), Redis (In-memory cache)
- **Infrastructure**: Docker, Kubernetes (GKE), Google Cloud Storage (GCS)
- **Monitoring**: Custom usage monitoring service with resource quotas.

## 🏗️ Architecture

The project follows a microservices pattern coordinated via an API Gateway:

1.  **Controller Service (API Gateway)**: The single entry point that routes requests and orchestrates service interactions.
2.  **User Access Management**: Handles user profiles, registration, and JWT-based authentication.
3.  **Video Model**: Manages video metadata storage and GCS signed URL generation for secure streaming.
4.  **Storage Management**: Monitors storage consumption and enforces user quotas.
5.  **Usage Monitor**: Tracks real-time bandwidth consumption using Redis for high-speed updates.
6.  **Logging Service**: Centralized service that aggregates logs from all microservices into PostgreSQL.

## 🚜 Infrastructure

The project includes a complete set of Kubernetes manifests in the `infra/k8s` directory, including:
- **Deployments & Services** for each microservice.
- **ConfigMaps & Secrets** for environment configuration.
- **Ingress** for external networking.
- **Persistent Volume Claims** for database storage.

## 🚦 Getting Started

### Prerequisites

- [Docker](https://www.docker.com/) & [Docker Compose](https://docs.docker.com/compose/)
- [Node.js](https://nodejs.org/) (v18+)
- [Google Cloud SDK](https://cloud.google.com/sdk) (for GKE deployment)

### Local Development (Docker Compose)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/video-streaming-platform.git
   cd video-streaming-platform
   ```

2. **Setup Credentials:**
   Place your GCP service account key in `secrets/gcp-key.json`.

3. **Start the services:**
   ```bash
   docker-compose up --build
   ```

4. **Access the App:**
   - Frontend: `http://localhost:5173`
   - API Gateway: `http://localhost:8000`

### Kubernetes Deployment (GKE)

1. **Build and Push Images:**
   Build the Docker images for each service and push them to your registry (Docker Hub or GCR).

2. **Configure Kubernetes:**
   Ensure your `kubectl` context is set to your GKE cluster.

3. **Deploy:**
   ```bash
   kubectl apply -f infra/k8s/
   ```


