# StudyHub - Educational Study Platform

A full-stack monorepo educational platform built with NestJS (backend) and React.js (frontend).

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- npm

### Running with Docker (Recommended)

```bash
# Clone and navigate to the project
cd studyhub-monorepo

# Start all services
docker-compose up --build

# The application will be available at:
# - Frontend: http://localhost:5173
# - Backend API: http://localhost:3001/api
# - MongoDB: localhost:27017
```

### Running Locally (Development)

#### Backend
```bash
cd backend
npm install
npm run start:dev
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 📁 Project Structure

```
studyhub-monorepo/
├── backend/                 # NestJS Backend
│   ├── src/
│   │   ├── auth/           # Authentication module (JWT, Guards)
│   │   ├── users/          # User management
│   │   ├── resources/      # Educational resources
│   │   ├── hierarchy/      # Grades, Subjects, Chapters
│   │   ├── qanda/          # Q&A forum
│   │   ├── tutoring/       # Tutoring & Bookings
│   │   ├── payouts/        # Admin payout records
│   │   └── common/         # Shared utilities, decorators
│   └── uploads/            # File uploads directory
│
├── frontend/               # React.js Frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API services
│   │   ├── contexts/       # React contexts
│   │   └── types/          # TypeScript types
│   └── public/
│
└── docker-compose.yml      # Docker orchestration
```

## 👥 User Roles

| Role | Permissions |
|------|-------------|
| **Admin** | Full CRUD on all models, user management, payouts |
| **Moderator** | Review pending resources, handle reports |
| **Contributor** | Upload and manage own resources |
| **Tutor** | Manage tutoring sessions, verified status |
| **Student** | Browse resources, ask questions, book tutors |

## 💎 Subscription Plans

- **None**: Basic access to free resources
- **Base**: Access to all resources, Q&A features
- **Premium**: AI tools, priority support, all features

## 🔑 Default Test Accounts

After seeding the database:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@studyhub.com | Admin123! |
| Tutor | tutor@studyhub.com | Tutor123! |
| Contributor | contributor@studyhub.com | Contributor123! |
| Student | student@studyhub.com | Student123! |

## 🎨 Design System

- **Primary Color**: `#8dd4d0` (Light Teal/Cyan)
- **Font**: Inter (sans-serif)
- **Style**: Minimalist, professional, high-appeal

## 📚 API Documentation

The backend API is available at `http://localhost:3001/api`

### Main Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/resources` - Get resources
- `GET /api/hierarchy/grades` - Get grade hierarchy
- `GET /api/qanda/questions` - Get Q&A questions
- `GET /api/tutoring/bookings` - Get bookings

## 🛠 Tech Stack

- **Frontend**: React.js, TypeScript, Mantine UI, React Router
- **Backend**: NestJS, TypeScript, Mongoose
- **Database**: MongoDB
- **Auth**: JWT with Role-Based Access Control
- **Containerization**: Docker, Docker Compose

## 📝 License

MIT License

