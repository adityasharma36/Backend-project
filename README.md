# Zynthera AI

Zynthera AI is a full-stack chat application with a Node.js/Express backend and a React + Vite frontend.

## Project Structure

- `backend/` - REST APIs, authentication, chat handling, database connection, and Socket.IO server
- `frontend/` - React user interface, routing, state management, and chat components

## Backend

The backend runs from `backend/server.js` and boots an Express app from `backend/src/app.js`.

### Main features

- Authentication routes
- Chat routes
- MongoDB connection
- Socket.IO support for realtime chat updates
- AI and vector services for chat response handling

### Run backend

```bash
cd backend
npm install
npm run dev
```

The server uses the port defined in your environment variables.

## Frontend

The frontend is a Vite application located in `frontend/`.

### Main features

- Login and registration pages
- Protected chat experience
- Socket client integration
- Theme and auth context handling

### Run frontend

```bash
cd frontend
npm install
npm run dev
```

By default, Vite starts on `http://localhost:5173`.

## Notes

- The frontend is configured to talk to the backend on local development ports.
- Keep your backend environment variables in a local `.env` file inside `backend/`.
- Do not commit `node_modules`, build output, or environment files.
