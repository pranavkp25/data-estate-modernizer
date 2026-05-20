# Data Estate Modernizer - Setup Guide

## Overview
This application consists of two parts:
1. **Frontend** (React) - Runs on port 3000
2. **Backend** (Node.js/Express) - Runs on port 3001

The backend acts as a proxy to handle API calls to Anthropic's Claude API, solving CORS issues.

## Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Anthropic API key (IBM Bob API key)

## Setup Instructions

### Step 1: Install Frontend Dependencies
```bash
cd data-estate-modernizer
npm install
```

### Step 2: Install Backend Dependencies
```bash
cd server
npm install
```

### Step 3: Configure API Key
1. Navigate to the `server` directory
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Edit `.env` and add your Anthropic API key:
   ```
   BOB_API_KEY=your_actual_api_key_here
   PORT=3001
   ```

### Step 4: Start the Backend Server
Open a terminal in the `server` directory:
```bash
npm start
```

You should see:
```
Backend server running on http://localhost:3001
API key configured: Yes
```

### Step 5: Start the Frontend Application
Open a **new terminal** in the `data-estate-modernizer` directory:
```bash
npm start
```

The React app will open at http://localhost:3000

## Running Both Servers

You need **two terminal windows**:

**Terminal 1 (Backend):**
```bash
cd data-estate-modernizer/server
npm start
```

**Terminal 2 (Frontend):**
```bash
cd data-estate-modernizer
npm start
```

## Troubleshooting

### CORS Error
If you see CORS errors, ensure:
- Backend server is running on port 3001
- Frontend is configured to use `http://localhost:3001/api/bob`
- Both servers are running simultaneously

### API Key Error
If you see "API key not configured":
- Check that `.env` file exists in the `server` directory
- Verify `BOB_API_KEY` is set correctly
- Restart the backend server after changing `.env`

### Port Already in Use
If port 3001 is already in use:
1. Change `PORT` in `server/.env`
2. Update `API_ENDPOINT` in frontend if needed

### Connection Refused
If frontend can't connect to backend:
- Verify backend is running: http://localhost:3001/api/health
- Check firewall settings
- Ensure both servers are running

## Testing the Setup

1. Open http://localhost:3001/api/health in your browser
   - Should return: `{"status":"ok","message":"Backend server is running"}`

2. Open http://localhost:3000
   - Fill in the form
   - Click "Analyze My Data Estate"
   - Should see loading indicators and then results

## Production Deployment

For production, you'll need to:
1. Deploy backend to a hosting service (Heroku, Railway, etc.)
2. Update `REACT_APP_API_ENDPOINT` environment variable in frontend
3. Build frontend: `npm run build`
4. Deploy frontend to hosting service (Vercel, Netlify, etc.)

## Environment Variables

### Backend (.env)
```
BOB_API_KEY=your_anthropic_api_key
PORT=3001
```

### Frontend (optional)
```
REACT_APP_API_ENDPOINT=http://localhost:3001/api/bob
```

## Development Mode

For development with auto-reload:

**Backend:**
```bash
cd server
npm run dev
```

**Frontend:**
```bash
npm start