# 🎓 MentorQue — Mentoring Call Scheduling System

A production-grade mentoring platform with RBAC, AI-powered recommendations, and availability management.

---

## 🚀 QUICK START — Run in 5 Steps

### STEP 1 — Setup Supabase Database

1. Go to [supabase.com](https://supabase.com) → Create free account → New Project
2. Go to **SQL Editor** → Paste entire contents of `schema.sql` → Click **Run**
3. Copy your project credentials:
   - `Project URL` → Settings → API → Project URL
   - `service_role key` → Settings → API → service_role (secret)

---

### STEP 2 — Get Gemini API Key

1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Click **Get API Key** → Create API Key (free)
3. Copy the key

---

### STEP 3 — Setup Backend

```bash
cd backend
cp .env.example .env
```

Now open `backend/.env` and fill in:
```
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_KEY=your_service_role_key
JWT_SECRET=any_random_32_character_string_here
GEMINI_API_KEY=your_gemini_api_key
```

Then run:
```bash
npm install
npm run seed      # Creates 10 users, 5 mentors, 1 admin
npm run dev       # Starts backend on http://localhost:5000
```

---

### STEP 4 — Setup Frontend

Open a **new terminal**:
```bash
cd frontend
cp .env.example .env
# .env already has: VITE_API_URL=http://localhost:5000
npm install
npm run dev       # Starts frontend on http://localhost:5173
```

---

### STEP 5 — Open Browser

Go to: **http://localhost:5173**

---

## 🔑 Login Credentials

| Role   | Email                    | Password    |
|--------|--------------------------|-------------|
| Admin  | admin@mentorque.com      | Admin@123   |
| Mentor | arjun@mentorque.com      | Mentor@123  |
| Mentor | priya@mentorque.com      | Mentor@123  |
| Mentor | rahul@mentorque.com      | Mentor@123  |
| Mentor | sneha@mentorque.com      | Mentor@123  |
| Mentor | vikram@mentorque.com     | Mentor@123  |
| User   | amit@example.com         | User@123    |
| User   | neha@example.com         | User@123    |
| User   | ravi@example.com         | User@123    |
| User   | pooja@example.com        | User@123    |
| User   | kiran@example.com        | User@123    |
| User   | suresh@example.com       | User@123    |
| User   | divya@example.com        | User@123    |
| User   | mohit@example.com        | User@123    |
| User   | ananya@example.com       | User@123    |
| User   | farhan@example.com       | User@123    |

---

## 📋 How to Use

### As User
1. Login at `/login/user`
2. Go to **My Availability** → Add your weekly time slots
3. Go to **My Profile** → Set your tags and description
4. Check **Dashboard** to see booked sessions

### As Mentor
1. Login at `/login/mentor`
2. Go to **My Availability** → Add your available slots
3. Check **Dashboard** for upcoming sessions

### As Admin
1. Login at `/login/admin`
2. **Manage Mentors** → Edit mentor tags, company, domain, description
3. **AI Recommendations** →
   - Select a User
   - Select Call Type (Resume Revamp / Job Market / Mock Interview)
   - Click "Get AI Recommendations"
   - View top 5 mentor matches with AI insight
   - Click a mentor → Check availability overlap
   - Select a common slot → Confirm booking ✅
4. **All Calls** → View/manage all sessions

---

## 🏗️ Architecture

```
Frontend: React + Vite + Tailwind + shadcn/ui + Framer Motion
Backend:  Node.js + Express + Zod validation
Database: Supabase (PostgreSQL)
Auth:     JWT (HttpOnly cookies)
AI/RAG:   Google Gemini API
Deploy:   Vercel (frontend) + Railway (backend)
```

---

## 🚀 Deploy to Production

### Backend → Railway
1. Push backend folder to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add all environment variables from `.env`
4. Add `FRONTEND_URL=https://your-vercel-app.vercel.app`

### Frontend → Vercel
1. Push frontend folder to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import
3. Add env variable: `VITE_API_URL=https://your-railway-backend.railway.app`
4. Deploy!
