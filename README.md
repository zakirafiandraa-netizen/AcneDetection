# ClearSkin AI - Acne Detection App

ClearSkin AI is a full-stack web application that uses computer vision and machine learning to analyze skin conditions, detect acne types, and provide confidence-based severity metrics and treatment recommendations.

## Features

- **Live Camera Tracking**: Real-time simulated bounding box tracking with smart camera awareness (automatically pauses in dark conditions).
- **ML Image Analysis**: Upload images or capture full frames from the live camera for high-accuracy predictions using the backend ML model.
- **Detailed Results**: Classifies acne into types (e.g., Papules, Pustules, Cystic, Nodules) and severities (Mild, Moderate, Severe), complete with AI confidence scores.
- **Secure Authentication**: JWT-based session management and bcrypt password hashing.
- **Personalized Dashboard**: View your scan history, severity distribution, and latest check-ups.
- **Stunning UI**: Fully responsive, glassmorphic design powered by React, TailwindCSS, and Framer Motion for buttery-smooth page transitions.

## Tech Stack

**Frontend**:
- React 18 + Vite
- TypeScript
- TailwindCSS
- Framer Motion (Animations)
- React Router (SPA Routing)

**Backend**:
- Python 3
- FastAPI + Uvicorn
- SQLite + SQLAlchemy (Database persistence)
- TensorFlow / Keras (ML predictions)
- PyJWT & passlib (Authentication)

## Getting Started

### 1. Backend Setup

Navigate to the backend directory and install the required dependencies. Ensure you have Python installed.

```bash
cd backend
pip install -r requirements.txt
```

Run the FastAPI server:
```bash
uvicorn app:app --reload
```
The API will start at `http://127.0.0.1:8000`.

### 2. Frontend Setup

Open a new terminal, navigate to the frontend directory, and install the Node.js dependencies:

```bash
cd frontend
npm install
```

Start the Vite development server:
```bash
npm run dev
```
The application will be available at `http://localhost:5173`. 

*(Note: The Vite configuration is automatically set up to proxy all `/api` requests to the local backend server).*

## Project Structure

- `/backend`: Contains the FastAPI server (`app.py`), the SQLite database configuration (`database.py`, `models.py`), and the ML model loading logic.
- `/frontend`: Contains the Vite + React single page application. Key UI flows include the animated `AuthOverlay`, the hardware-accelerated `CameraFeed` with `<canvas>` overlays, and the data-rich `Dashboard`.

## Disclaimer
This AI analysis tool is designed for educational purposes only and should not replace professional medical advice. Always consult a board-certified dermatologist for proper diagnosis and medical treatment.
