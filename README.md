# Maternal Health Monitoring App

A comprehensive pregnancy tracking and health monitoring application with AI-powered advice.

## 🏗️ Project Structure
```
maternal-health-app/
├── backend/          # Node.js + Express + Firebase API
└── frontend/         # React Native Mobile App
```

## 👥 Team

- **Person 1**: Frontend (React Native)
- **Person 2**: Backend APIs (Auth, Vitals, Symptoms, Appointments, Reminders)
- **Person 3**: AI Features (Gemini Chat, Analytics)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Firebase account
- Gemini API key

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Add your Firebase credentials and Gemini API key
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npx expo start
```

## 📱 Features

- ✅ User Authentication (Firebase)
- ✅ Health Vitals Tracking (Weight, BP, Glucose, Heart Rate)
- ✅ Symptom Logging
- ✅ Appointment Management
- ✅ Reminder System
- ✅ AI-Powered Health Chat (Gemini)
- ✅ Personalized Advice
- ✅ Analytics Dashboard

## 🔗 API Documentation

See `backend/README.md`

## 📄 License

# Maternal Health Backend API

## Setup

1.⁠ ⁠Install dependencies:
⁠ bash
npm install
 ⁠

2.⁠ ⁠Configure environment:
⁠ bash
cp .env.example .env
# Add your Firebase Project ID and Gemini API key
 ⁠

3.⁠ ⁠Add Firebase service account key:
•⁠  ⁠Download from Firebase Console
•⁠  ⁠Save as ⁠ serviceAccountKey.json ⁠

4.⁠ ⁠Test Firebase connection:
⁠ bash
npm run test
 ⁠

5.⁠ ⁠Start server:
⁠ bash
npm run dev
 ⁠

## API Endpoints

### Authentication
•⁠  ⁠⁠ POST /api/auth/register ⁠ - Register new user
•⁠  ⁠⁠ POST /api/auth/login ⁠ - Login user
•⁠  ⁠⁠ GET /api/auth/profile ⁠ - Get user profile
•⁠  ⁠⁠ PUT /api/auth/profile ⁠ - Update profile

### Vitals
•⁠  ⁠⁠ POST /api/vitals ⁠ - Add vital record
•⁠  ⁠⁠ GET /api/vitals ⁠ - Get all vitals
•⁠  ⁠⁠ GET /api/vitals/:id ⁠ - Get single vital
•⁠  ⁠⁠ PUT /api/vitals/:id ⁠ - Update vital
•⁠  ⁠⁠ DELETE /api/vitals/:id ⁠ - Delete vital

### Symptoms
•⁠  ⁠⁠ POST /api/symptoms ⁠ - Log symptom
•⁠  ⁠⁠ GET /api/symptoms ⁠ - Get symptoms
•⁠  ⁠⁠ PUT /api/symptoms/:id ⁠ - Update symptom
•⁠  ⁠⁠ DELETE /api/symptoms/:id ⁠ - Delete symptom

### Appointments
•⁠  ⁠⁠ POST /api/appointments ⁠ - Create appointment
•⁠  ⁠⁠ GET /api/appointments ⁠ - Get appointments
•⁠  ⁠⁠ PUT /api/appointments/:id ⁠ - Update appointment
•⁠  ⁠⁠ DELETE /api/appointments/:id ⁠ - Delete appointment

### Reminders
•⁠  ⁠⁠ POST /api/reminders ⁠ - Create reminder
•⁠  ⁠⁠ GET /api/reminders ⁠ - Get reminders
•⁠  ⁠⁠ PUT /api/reminders/:id ⁠ - Update reminder
•⁠  ⁠⁠ DELETE /api/reminders/:id ⁠ - Delete reminder

### AI Features
•⁠  ⁠⁠ POST /api/chat ⁠ - Send chat message
•⁠  ⁠⁠ GET /api/chat/history ⁠ - Get chat history
•⁠  ⁠⁠ GET /api/advice ⁠ - Get personalized advice

### Analytics
•⁠  ⁠⁠ GET /api/analytics/trends ⁠ - Get health trends
•⁠  ⁠⁠ GET /api/analytics/symptoms-analysis ⁠ - Analyze symptoms
•⁠  ⁠⁠ GET /api/analytics/report ⁠ - Generate health report

## Example Requests

### Register User
⁠ bash
curl -X POST http://localhost:5000/api/auth/register \
-H "Content-Type: application/json" \
-d '{
  "email": "user@example.com",
  "password": "password123",
  "name": "Jane Doe"
}'
 ⁠

### Add Vital (requires token)
⁠ bash
curl -X POST http://localhost:5000/api/vitals \
-H "Authorization: Bearer YOUR_TOKEN" \
-H "Content-Type: application/json" \
-d '{
  "weight": 65.5,
  "bloodPressureSystolic": 120,
  "bloodPressureDiastolic": 80
}'
 ⁠

### Chat with AI (requires token)
⁠ bash
curl -X POST http://localhost:5000/api/chat \
-H "Authorization: Bearer YOUR_TOKEN" \
-H "Content-Type: application/json" \
-d '{
  "message": "What foods should I avoid during pregnancy?"
}'
 ⁠