# Explore Pakistan

A full-stack travel discovery and trip planning platform for exploring destinations across Pakistan.

## Project Overview

Explore Pakistan helps travelers discover destinations, complete a personalized interest quiz, receive tailored recommendations, estimate trip budgets, save travel plans, review travel history, and browse local souvenirs and safety guidance. The application also includes an admin dashboard for managing users, destinations, souvenirs, and safety content.

## Key Features

- JWT-based signup and login
- Personalized interest quiz and recommendation engine
- Destination discovery with regions, activities, ratings, and prices
- Trip budget calculator and saved travel plans
- Travel history and recommendation history
- Souvenir search and category filtering
- Safety guidelines and emergency information
- Admin analytics and management tools
- Responsive React interface

## Tech Stack

- **Frontend:** React 19, React Router, Axios, Lucide React, Recharts
- **Backend:** Node.js, Express
- **Database:** SQLite with Node.js built-in `node:sqlite`
- **Authentication:** JSON Web Tokens and bcrypt
- **Hosting:** Vercel (frontend) and Render (backend)

## Local Development

### Backend

```powershell
cd backend
npm install
copy .env.example .env
npm start
```

The API runs at `http://localhost:8080`.

### Frontend

```powershell
cd frontend
npm install
copy .env.example .env
npm start
```

The app runs at `http://localhost:3000`.

## Environment Variables

### Backend

| Variable | Purpose |
|---|---|
| `PORT` | API listening port |
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `FRONTEND_URL` | Allowed frontend origin; multiple origins can be comma-separated |
| `DB_PATH` | SQLite database file path |

### Frontend

| Variable | Purpose |
|---|---|
| `REACT_APP_API_URL` | Public URL of the deployed Express API |

## Deployment

### 1. Deploy the API to Render

1. Create a new Render Blueprint using `render.yaml`.
2. Set `FRONTEND_URL` to the Vercel frontend URL.
3. Use the generated `JWT_SECRET`.
4. Keep the configured `/var/data/explore-pakistan.db` persistent disk path.
5. Confirm `https://<render-service>.onrender.com/hello` returns successfully.

### 2. Deploy the frontend to Vercel

1. Import the GitHub repository.
2. Set the project root directory to `frontend`.
3. Add `REACT_APP_API_URL=https://<render-service>.onrender.com`.
4. Deploy the project.
5. Update the Render `FRONTEND_URL` environment variable with the final Vercel URL.

The included `vercel.json` routes client-side React pages through `index.html`.

## Portfolio Summary

**Explore Pakistan** is a full-stack tourism and trip planning web application developed to make discovering destinations across Pakistan more personal and accessible. It combines user authentication, quiz-based recommendation logic, destination and souvenir discovery, budget planning, travel history, safety information, and a content-management dashboard. The project demonstrates React interface development, REST API design, SQLite data modeling, authentication, responsive UI design, environment configuration, and cloud deployment.
