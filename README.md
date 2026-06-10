# Customer Hub AI: AI-Integrated Multi-Vendor E-Commerce Web Platform

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                    │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────┐  │
│  │ Customer  │ │  Vendor  │ │  Admin   │ │ AI Chat   │  │
│  │  Pages    │ │  Pages   │ │  Pages   │ │ Widget    │  │
│  └──────────┘ └──────────┘ └──────────┘ └───────────┘  │
└────────────────────┬────────────────────────────────────┘
                     │ REST API (Axios + JWT)
┌────────────────────▼────────────────────────────────────┐
│                  BACKEND (Django + DRF)                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────┐  │
│  │  Auth    │ │ Products │ │  Orders  │ │ Payments  │  │
│  │  Module  │ │  Module  │ │  Module  │ │  Module   │  │
│  └──────────┘ └──────────┘ └──────────┘ └───────────┘  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐               │
│  │    AI    │ │ Analytics│ │  Admin   │               │
│  │  Engine  │ │  Module  │ │  Module  │               │
│  └──────────┘ └──────────┘ └──────────┘               │
└────────────────────┬────────────────────────────────────┘
                     │ ORM
┌────────────────────▼────────────────────────────────────┐
│                   DATABASE (PostgreSQL)                   │
│  Users, Products, Orders, Cart, Reviews, Analytics       │
└─────────────────────────────────────────────────────────┘
```

## Tech Stack
- **Frontend:** Next.js 14, Tailwind CSS, Axios, Chart.js
- **Backend:** Django 5, Django REST Framework, SimpleJWT
- **Database:** PostgreSQL (or SQLite for development)
- **AI:** Sentence Transformers, Scikit-learn, Rule-based NLP
- **Payments:** Cash on Delivery simulation + Razorpay test mode
- **Deployment:** Docker, Vercel (frontend), Render/Railway (backend)

## Quick Start

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Docker
```bash
docker-compose up --build
```

## Project Structure
```
customer-hub-ai/
├── backend/                # Django backend
│   ├── config/            # Django project settings
│   ├── apps/
│   │   ├── accounts/      # Auth & user management
│   │   ├── products/      # Product management
│   │   ├── orders/        # Order management
│   │   ├── payments/      # Payment processing
│   │   ├── ai_engine/     # AI features
│   │   └── analytics/     # Analytics & dashboards
│   ├── media/             # Uploaded files
│   ├── requirements.txt
│   └── manage.py
├── frontend/              # Next.js frontend
│   ├── src/
│   │   ├── app/          # App router pages
│   │   ├── components/   # Reusable components
│   │   ├── lib/          # Utilities & API client
│   │   └── contexts/     # React contexts
│   ├── public/
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Roles
- **Customer:** Browse, search, purchase products, AI chatbot, recommendations
- **Vendor:** Manage products, view sales analytics, process orders
- **Admin:** Approve vendors/products, platform analytics, user management

## Demo Credentials (after seed_data)
```
Admin:    admin@customer.com    / admin123
Vendor:   vendor1@customer.com  / vendor123
Customer: customer1@customer.com / customer123
```

## Seed Data
```bash
cd backend
python manage.py seed_data
```
This populates sample categories, users, products, and FAQ entries.

## API Endpoints

| Module     | Endpoint                      | Methods           |
|------------|-------------------------------|--------------------|
| Auth       | `/api/auth/register/`         | POST               |
| Auth       | `/api/auth/login/`            | POST               |
| Auth       | `/api/auth/token/refresh/`    | POST               |
| Auth       | `/api/auth/profile/`          | GET, PUT           |
| Auth       | `/api/auth/vendors/`          | GET                |
| Auth       | `/api/auth/users/`            | GET (admin)        |
| Products   | `/api/products/`              | GET                |
| Products   | `/api/products/categories/`   | GET                |
| Products   | `/api/products/<slug>/`       | GET                |
| Products   | `/api/products/vendor/products/` | GET, POST       |
| Products   | `/api/products/admin/products/`  | GET, PATCH      |
| Products   | `/api/products/<id>/reviews/` | GET, POST          |
| Products   | `/api/products/wishlist/`     | GET, POST, DELETE  |
| Orders     | `/api/orders/cart/`           | GET, POST, PATCH, DELETE |
| Orders     | `/api/orders/`                | GET, POST          |
| Payments   | `/api/payments/simulate/`     | POST               |
| AI         | `/api/ai/chat/`               | POST               |
| AI         | `/api/ai/chat/history/<id>/`  | GET                |
| AI         | `/api/ai/recommendations/product/<id>/` | GET       |
| AI         | `/api/ai/recommendations/personalized/` | GET       |
| AI         | `/api/ai/smart-search/`       | GET                |
| AI         | `/api/ai/price-prediction/<id>/` | GET              |
| Analytics  | `/api/analytics/vendor/`      | GET (vendor)       |
| Analytics  | `/api/analytics/admin/`       | GET (admin)        |

## Features
- JWT authentication with token refresh & role-based access
- Multi-vendor product management with admin approval workflow
- Full shopping cart & checkout with order tracking  
- AI chatbot (rule-based + FAQ matching + semantic embeddings)
- AI product recommendations (TF-IDF + cosine similarity)
- Vendor analytics dashboard with Chart.js visualizations
- Admin platform analytics & management dashboard
- Responsive UI with Tailwind CSS
- Docker deployment ready
