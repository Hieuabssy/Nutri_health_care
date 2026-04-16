# NutriHealth

NutriHealth is a comprehensive nutrition tracking and meal recommendation platform.

## Overview
- **Frontend**: Next.js 14 App Router, TypeScript, Tailwind CSS
- **Backend**: FastAPI, SQLAlchemy, Celery
- **ML Service**: PyTorch, YOLOv8, scikit-learn

## Setup Components
1. **Frontend**: Runs on port 3000
2. **Backend**: Runs on port 8000
3. **ML Service**: Runs on port 8001
4. **PostgreSQL**: Runs on port 5432
5. **Redis**: Runs on port 6379

## How to Run

1. Copy `.env.example` to `.env` and fill out required values.
2. Build and start services using Docker Compose:
   ```bash
   docker-compose up --build
   ```
