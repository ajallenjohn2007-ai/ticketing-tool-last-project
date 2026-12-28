# Ticketing Tool

A full-stack ticket management starter built for the NeoStark assignment.

## Features
- Register and log in (JWT)
- Create, view, update, and delete tickets
- Ticket status and priority
- MongoDB persistence
- Responsive React dashboard

## Run locally
1. Install Node.js LTS.
2. Create a MongoDB Atlas database and copy its connection string.
3. In `backend`, copy `.env.example` to `.env` and set `MONGO_URI` and `JWT_SECRET`.
4. In one terminal:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
5. In another terminal:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
6. Open the Vite URL shown in the terminal.

The frontend expects the API at `http://localhost:5000`. Set `VITE_API_URL` when deploying.

## Deploy
- Backend: deploy `backend` as a Node web service on Render. Build: `npm install`; Start: `npm start`. Add `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL`.
- Frontend: deploy `frontend` on Vercel. Build: `npm run build`; Output: `dist`. Add `VITE_API_URL` pointing to the deployed backend.
- Set the backend `CLIENT_URL` to the deployed frontend origin.

A public URL cannot be created until the project is deployed through accounts you control. Do not share passwords or secret keys in chat.
