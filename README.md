# Community Hero - Hyperlocal Problem Solver 🛡️

Community Hero is an AI-powered, hyperlocal civic platform where citizens can report and track local community infrastructure issues (potholes, garbage dumping, broken streetlights, water leakage) in seconds.

The platform uses Gemini AI to analyze images and descriptions, automatically triaging priority levels, routing problems to appropriate municipal departments, and providing predictive area risk insights.

---

## Key Features
- **AI Triage**: Gemini AI analyzes reports, automatically setting categories, severity, and department routes.
- **Interactive Leaflet Maps**: View color-coded priority pins and click popup details cards.
- **Gamification**: Earn points and unlock custom badges (Sanitation Hero, Eagle Eye, Civic Moderator) by reporting, upvoting, commenting, and verifying.
- **Admin Moderation Panel**: Department managers can update status pipelines and re-assign tasks.
- **Dual-Mode Architecture**: Out-of-the-box local mock mode if GCP credentials/keys are not supplied.

---

## Project Structure
```
├── backend/
│   ├── src/
│   │   ├── services/
│   │   │   ├── db.js            # Dual mode DB (Firestore / local JSON adapter)
│   │   │   ├── geminiService.js # Gemini Flash analyzer (with keyword heuristics fallback)
│   │   │   └── dbSeeder.js      # Automatic seeder (seeds 20 issues, 5 users)
│   │   ├── routes/              # Express endpoint routers
│   │   └── index.js             # Express startup entrypoint
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Authentication session manager (with mock sandbox bypass)
│   │   ├── pages/               # Landing, Dashboard, Feed, Report, Map, Profile, Admin, etc.
│   │   ├── components/          # Glassmorphic Navbar, row cells
│   │   ├── index.css            # Tailwind CSS v4 variables
│   │   └── main.jsx
│   ├── package.json
│   ├── nginx.conf
│   └── Dockerfile
└── docker-compose.yml
```

---

## Out-of-the-Box Local Sandbox Mode
If `GEMINI_API_KEY` or `FIREBASE_SERVICE_ACCOUNT_JSON` is not provided:
1. **Database**: Falls back to writing data directly to `backend/src/data/db.json` locally on disk.
2. **AI Analysis**: Falls back to a robust keyword-matching heuristic engine to classify the category, priority, and assign department.
3. **Authentication**: Supports a local sandbox credential simulation. In the login portal, click **"Log in as Admin"** or **"Log in as Citizen"** to bypass auth configuration instantly.

---

## Local Setup Instructions

### Prerequisites
- **Node.js** v24+
- **npm** v10+
- **Docker** (optional, for containerization testing)

### Option A: Standard Launch (Without Docker)

1. **Start the Backend Server**:
   ```bash
   cd backend
   # Create a .env file (optional, see .env.example)
   npm install
   npm start
   ```
   The backend will start on port `5000`. If `db.json` is missing or empty, it will seed 20 geotagged issues automatically.

2. **Start the Frontend Client**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   The frontend will start on port `3000` (with a `/api` proxy linking to backend port `5000`).

3. Open your browser and navigate to `http://localhost:3000`.

### Option B: Docker Compose Launch
Run the entire containerized stack with a single command:
```bash
docker-compose up --build
```
- Open `http://localhost:3000` to interact with the frontend.
- API requests will automatically proxy to the backend container.
- Database changes will persist in the host directory `./backend/src/data/db.json`.

---

## Deploying to Google Cloud Platform (GCP)

### 1. Build and Deploy Backend to Google Cloud Run
1. Authenticate with Google Cloud SDK:
   ```bash
   gcloud auth login
   gcloud config set project YOUR_PROJECT_ID
   ```
2. Build the Docker container using Google Cloud Builds:
   ```bash
   cd backend
   gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/community-hero-backend .
   ```
3. Deploy the container to Cloud Run:
   ```bash
   gcloud run deploy community-hero-backend \
     --image gcr.io/YOUR_PROJECT_ID/community-hero-backend \
     --platform managed \
     --allow-unauthenticated \
     --set-env-vars="NODE_ENV=production,GEMINI_API_KEY=YOUR_GEMINI_KEY"
   ```
   *Note: If connecting to live Firestore, make sure to attach your Service Account JSON credentials.*

### 2. Deploy Frontend to Firebase Hosting
1. Install Firebase CLI globally:
   ```bash
   npm install -g firebase-tools
   ```
2. Initialize Firebase Hosting project:
   ```bash
   cd frontend
   firebase login
   firebase init hosting
   ```
   - Select your GCP project.
   - Configure public directory as `dist`.
   - Configure as a single-page app (Rewrite all URLs to `/index.html`).
3. Build Vite bundle:
   ```bash
   npm run build
   ```
4. Deploy the build:
   ```bash
   firebase deploy --only hosting
   ```
