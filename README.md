# Disaster Management Platform

A comprehensive, full-stack disaster management and response ecosystem designed to bridge the gap between citizens reporting incidents and authorities managing disaster relief operations. The platform enables real-time reporting, effective alert dissemination, and seamless centralized management.

## 🏗️ Project Architecture

The project consists of three main components, each operating from its respective directory:

### 1. Admin Dashboard (`/admin-dashboard`)
A robust web portal tailored for disaster management authorities and dispatchers. 
- **Tech Stack**: React, Vite, Tailwind CSS
- **Key Features**:
  - **Live Dashboard**: Real-time overview of active incidents and their statuses.
  - **Reports & Alerts**: Interfce to manage citizen reports and broadcast high-priority emergency alerts.
  - **Data Resilience**: Capable of queueing operations and intelligently syncing offline reports when connectivity is restored.
  - **Advisory & Prediction Views**: Dedicated interfaces to interpret incoming data and dispatch actionable advice.

### 2. User Application (`/user-app`)
A mobile application designed for citizens to quickly and securely report emergencies.
- **Tech Stack**: Flutter (Android/iOS)
- **Key Features**:
  - Cross-platform availability ensuring maximum coverage.
  - Intuitive interface for easily reporting disaster coordinates and details.
  - Receive real-time push alerts from the state/admin portal.

### 3. Backend (`/backend`)
A centralized, highly scalable server handling business logic, APIs, and data persistence from both frontends.
- **Tech Stack**: Python, FastAPI, Supabase (PostgreSQL)
- **Key Features**:
  - Asynchronous RESTful APIs.
  - Integrates securely with Supabase for user authentication, structured report storage, and database management.

## 🚀 Getting Started

### Prerequisites
- Node.js & npm (for Admin Dashboard)
- Flutter SDK (for User App)
- Python 3.8+ (for Backend)
- A Supabase project with configured credentials

### Run Locally

1. **Backend**:
   - Navigate to `/backend`.
   - Create a virtual environment: `python -m venv venv`
   - Activate it and install dependencies: `pip install -r requirements.txt`
   - Configure your `.env` file based on `.env.example` with Supabase details.
   - Run the server: `uvicorn main:app --reload` (or respective fast api command).

2. **Admin Dashboard**:
   - Navigate to `/admin-dashboard`.
   - Install dependencies: `npm install`
   - Start the web client: `npm run dev`

3. **User App**:
   - Navigate to `/user-app`.
   - Fetch standard packages: `flutter pub get`
   - Run on an emulator or physical device: `flutter run`

## 🔮 Future Scope

To further fortify the platform against catastrophic offline scenarios and unpredictable variables, the following strategic enhancements are planned:

- **Predictive Intelligence**: Integrating advanced machine learning models to forecast disaster trajectories, anticipate critical resource shortages, and preemptively automate warnings before a disaster peaks.
- **Safe Routing & Crowd Control**: Implementing AI-driven dynamic pathfinding to autonomously map safe evacuation routes. This will actively guide citizens away from unfolding hazard zones while dispersing traffic to prevent bottlenecks and panic-induced stampedes.
- **Offline SMS Connection**: Introducing a resilient telecommunication fallback mechanism. In the event of catastrophic internet outages, citizens will still be able to submit geo-tagged incident reports and receive life-saving alert broadcasts strictly via cellular SMS networks.
