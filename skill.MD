---
name: nutrihealth
description: >
  Use this skill for ANY task related to the NutriHealth project — a full-stack
  nutrition tracking and meal recommendation web app. Triggers include: building
  or editing frontend pages (Next.js), backend API routes (FastAPI), ML pipelines
  (YOLOv8, CLIP, recommendation engine), database models, Docker/infra config,
  or any scaffolding task. Also use when the user asks to add a feature, fix a bug,
  write a prompt for an agent, or generate boilerplate for this project.
  Do NOT use for unrelated web projects or general coding questions outside this codebase.
license: Private project — internal use only
---

# NutriHealth — Project Skill

## Project Overview

**NutriHealth** is a web application for nutrition tracking and personalised meal
recommendation. Users can photograph meals to get calorie estimates, receive
AI-generated meal suggestions, track macros on a dashboard, and chat with an
AI nutrition coach.

### Core features
| Feature | Technology |
|---|---|
| Food image recognition | YOLOv8 + CLIP |
| Calorie / macro estimation | Portion estimator + USDA/Edamam API |
| Meal recommendation | Collaborative Filtering + content-based hybrid |
| Nutrition dashboard | Recharts (BarChart, PieChart) |
| AI nutrition coach | LLM chatbot (Claude / GPT API) |
| Barcode scanner | Open Food Facts API |
| Health sync | Apple Health / Google Fit |
| Goal & streak tracker | Zustand store + backend |

---

## Architecture: 3 independent services

```
nutrihealth/
├── frontend/        Next.js 14 (App Router) + TypeScript + Tailwind
├── backend/         FastAPI (Python 3.11) + SQLAlchemy + Celery + Redis
└── ml_service/      PyTorch · YOLOv8 · scikit-learn  (GPU-scalable)
```

Each service has its own `Dockerfile`. All three are wired together via
`docker-compose.yml` at the project root.

---

## Full Folder Structure

```
nutrihealth/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── meal-log/page.tsx
│   │   │   ├── recommend/page.tsx
│   │   │   ├── profile/page.tsx
│   │   │   ├── coach/page.tsx
│   │   │   ├── onboarding/page.tsx
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── components/
│   │   │   ├── charts/
│   │   │   │   ├── CalorieBar.tsx
│   │   │   │   ├── MacroRing.tsx
│   │   │   │   └── WeeklyTrend.tsx
│   │   │   ├── meal/
│   │   │   │   ├── ImageUploader.tsx
│   │   │   │   ├── MealCard.tsx
│   │   │   │   └── BarcodeScanner.tsx
│   │   │   ├── ui/                   # shadcn/ui base components
│   │   │   └── layout/
│   │   │       ├── Navbar.tsx
│   │   │       └── Sidebar.tsx
│   │   ├── hooks/
│   │   │   ├── useNutrition.ts
│   │   │   └── useCamera.ts
│   │   ├── store/
│   │   │   └── nutritionStore.ts     # Zustand
│   │   ├── lib/
│   │   │   ├── api-client.ts
│   │   │   └── utils.ts
│   │   └── types/
│   │       └── index.ts
│   ├── public/
│   ├── next.config.js
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── api/v1/
│   │   │   ├── auth/         router.py · schemas.py
│   │   │   ├── meals/        router.py · schemas.py · service.py
│   │   │   ├── nutrition/    router.py · calculator.py
│   │   │   ├── recommend/    router.py · engine.py
│   │   │   └── coach/        router.py · service.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── database.py
│   │   │   ├── security.py
│   │   │   └── dependencies.py
│   │   ├── models/           user · meal · food_item · nutrition_log · user_goal
│   │   └── workers/          image_analysis.py · daily_summary.py
│   ├── migrations/            # Alembic
│   ├── tests/
│   ├── main.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── ml_service/
│   ├── food_detection/
│   │   ├── detector.py        # YOLOv8 inference
│   │   ├── classifier.py      # CLIP food classification
│   │   └── portion_estimator.py
│   ├── recommendation/
│   │   ├── collaborative.py
│   │   ├── content_based.py
│   │   ├── hybrid.py
│   │   └── feature_extractor.py
│   ├── training/
│   │   ├── data/raw/ · data/processed/
│   │   ├── train_yolo.py
│   │   ├── train_recommender.py
│   │   └── evaluate.py
│   ├── models/                # saved weights — gitignored
│   ├── api.py                 # FastAPI wrapper for ML service
│   ├── requirements.txt
│   └── Dockerfile
│
├── tests/
│   ├── frontend/
│   ├── backend/
│   └── ml/
├── .github/workflows/ci.yml
├── docker-compose.yml
├── docker-compose.prod.yml
├── .env.example
└── README.md
```

---

## Tech Stack Reference

### Frontend
| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 14 App Router | Server components where possible |
| Language | TypeScript (strict) | No `any` allowed |
| Styling | Tailwind CSS only | No custom CSS files |
| State | Zustand | `nutritionStore.ts` |
| Charts | Recharts | BarChart, PieChart |
| Forms | React Hook Form | Validate before every submit |
| HTTP | Custom `api-client.ts` | Wraps fetch, reads `NEXT_PUBLIC_API_URL` |
| Icons | lucide-react | |
| UI base | shadcn/ui | `src/components/ui/` |

### Backend
| Layer | Choice | Notes |
|---|---|---|
| Framework | FastAPI | Async, Python 3.11 |
| ORM | SQLAlchemy 2.x | Async sessions |
| DB | PostgreSQL | Primary data store |
| Cache | Redis | Sessions + Celery broker |
| Task queue | Celery | Image analysis, daily summaries |
| Migrations | Alembic | `migrations/` folder |
| Auth | Firebase Auth + JWT | |

### ML Service
| Component | Choice |
|---|---|
| Object detection | YOLOv8 (Ultralytics) — fine-tuned on Vietnamese food dataset |
| Food classification | CLIP (OpenAI) |
| Recommendation | Matrix Factorization (scikit-learn) + content-based hybrid |
| Training framework | PyTorch |
| Experiment tracking | MLflow |
| Model serving | FastAPI wrapper (`ml_service/api.py`) |

### Infrastructure
| Component | Choice |
|---|---|
| Containerisation | Docker + docker-compose |
| Image storage | AWS S3 |
| CI/CD | GitHub Actions (`.github/workflows/ci.yml`) |
| Env management | `.env` / `.env.local` / `.env.example` |

---

## API Contract

### Base URL
- Local: `http://localhost:8000/api/v1`
- ML service: `http://localhost:8001`

### Endpoints

| Method | Path | Description | Returns |
|---|---|---|---|
| GET | `/meals/today` | Bữa ăn hôm nay | `Meal[]` |
| POST | `/meals/analyze` | Phân tích ảnh bữa ăn | `{ foods: FoodItem[], totalCal: number }` |
| POST | `/meals` | Thêm bữa ăn thủ công | `Meal` |
| DELETE | `/meals/:id` | Xoá bữa ăn | `204` |
| GET | `/recommend` | Gợi ý bữa ăn | `Meal[]` |
| POST | `/coach/chat` | Chat với AI coach | streamed text |
| GET | `/users/me` | Thông tin user | `User` |
| PATCH | `/users/me` | Cập nhật profile | `User` |
| POST | `/users/onboard` | Onboarding mới | `User` |
| POST | `/nutrition/analyze-image` | ML: detect + estimate | `FoodItem[]` |

### Key TypeScript types (`src/types/index.ts`)

```typescript
interface User {
  id: string
  name: string
  age: number
  gender: 'male' | 'female' | 'other'
  heightCm: number
  weightKg: number
  goal: 'lose_weight' | 'gain_muscle' | 'maintain'
  streak: number
}

interface Meal {
  id: string
  userId: string
  name: string
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  foods: FoodItem[]
  totalCalories: number
  imageUrl?: string
  loggedAt: string   // ISO date
}

interface FoodItem {
  id: string
  name: string
  portionGrams: number
  calories: number
  protein: number   // g
  carb: number      // g
  fat: number       // g
}

interface NutritionGoal {
  dailyCalories: number
  dailyProtein: number
  dailyCarb: number
  dailyFat: number
}

interface MacroSummary {
  calories: number
  protein: number
  carb: number
  fat: number
}
```

---

## Coding Standards

### Frontend rules
- **TypeScript strict** — no `any`, define all props with interfaces
- **Tailwind only** — no inline styles, no custom `.css` files
- **Colors** — `green-600` primary · `gray-100 / gray-700` neutral
- **Vietnamese labels** on all UI text (e.g. "Calo", "Hôm nay", "Bữa sáng")
- **Loading state** on every page — skeleton or spinner
- **Empty state** on every list — show "Chưa có dữ liệu"
- Every API call wrapped in `try/catch` — show toast on failure
- Numbers displayed with `toLocaleString()` or `toFixed(1)`
- Every component: **named export + default export**
- Prefer **Server Components** for data fetching; Client Components only when needed

### Backend rules
- All routes in `app/api/v1/<domain>/router.py`
- Business logic in `service.py`, never in router
- Pydantic schemas for all request/response models
- Async everywhere (`async def`, `await`)
- All DB operations via SQLAlchemy async session
- Heavy tasks (image analysis) dispatched to Celery — never block a request
- Alembic migration for every schema change

### ML rules
- Model weights live in `ml_service/models/` — gitignored, download via script
- YOLOv8 inference always runs in a Celery worker, never synchronously
- Every training run logged to MLflow
- `portion_estimator.py` uses bounding box area ratio as proxy for gram weight

---

## Environment Variables

### Frontend (`.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_ML_URL=http://localhost:8001
```

### Backend (`.env`)
```env
DATABASE_URL=postgresql+asyncpg://postgres:password@localhost:5432/nutrihealth
REDIS_URL=redis://localhost:6379/0
SECRET_KEY=changeme
FIREBASE_CREDENTIALS=./firebase-credentials.json
AWS_S3_BUCKET=nutrihealth-images
AWS_REGION=ap-southeast-1
EDAMAM_APP_ID=
EDAMAM_APP_KEY=
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
```

---

## Docker Services

```yaml
# docker-compose.yml — service names and ports
services:
  frontend:    port 3000   (Next.js)
  backend:     port 8000   (FastAPI)
  ml_service:  port 8001   (ML FastAPI)
  postgres:    port 5432
  redis:       port 6379
```

---

## Development Quick Start

```bash
# 1. Clone and enter project
git clone <repo> && cd nutrihealth

# 2. Copy env files
cp .env.example backend/.env
cp .env.example frontend/.env.local   # edit NEXT_PUBLIC_API_URL

# 3. Start all services
docker-compose up --build

# 4. Run DB migrations
docker-compose exec backend alembic upgrade head

# 5. Access
#   Frontend  → http://localhost:3000
#   API docs  → http://localhost:8000/docs
#   ML docs   → http://localhost:8001/docs
```

---

## Agent Instructions

When an agent reads this skill, follow these rules:

### Before writing any code
1. Check which service is being modified (`frontend/`, `backend/`, or `ml_service/`)
2. Use the exact folder structure above — do not invent new folders
3. Follow the tech stack table — do not introduce unlisted libraries without asking
4. Check the API contract before creating new endpoints

### Frontend tasks
- Always build shared components before pages
- Execution order: `types/` → `lib/` → `store/` → `components/` → `app/pages/`
- After editing: run `npx tsc --noEmit` — fix ALL errors before finishing
- After editing: run `npm run dev` — confirm no crash

### Backend tasks
- New feature = new folder in `app/api/v1/<feature>/` with `router.py` + `schemas.py`
- Register the router in `main.py`
- Create Alembic migration for any model change: `alembic revision --autogenerate -m "description"`

### ML tasks
- New model = new file in the appropriate subfolder, never modify `api.py` directly
- Always test inference locally before wiring to Celery

### Done criteria (all tasks)
- No TypeScript errors (`npx tsc --noEmit`)
- No Python errors (`python -m pytest tests/`)
- All new files have docstrings / JSDoc comments
- Summary table of files created/modified is printed at the end