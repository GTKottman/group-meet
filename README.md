# Group Meet

A collaborative web app for your team to share preferences and manage tasks together.

## Features

- **User Authentication**: Password-protected accounts for each team member
- **Preferences System**: Share food preferences, availability, work style, and more
- **Group Overview**: See everyone's preferences at a glance
- **Kanban Board**: Drag-and-drop task management with assignments

## Team Members

- Nathaniel Thomas Hughes
- Reanna Lauritsen
- Salama I Daudi
- Gerrod Thomas Noordsy

## Quick Start (Development)

1. **Install dependencies**:
   ```bash
   npm install
   cd client && npm install
   cd ../server && npm install
   ```

2. **Start development servers**:
   ```bash
   npm run dev
   ```
   
   This starts both the client (port 5173) and server (port 3001).

3. **Login**: Use any team member's name and the default password: `groupmeet2026`

## Deployment on Coolify

1. **Push to your Git repository**

2. **In Coolify, create a new service**:
   - Select "Docker Compose" as the build pack
   - Point to your repository

3. **Set environment variables in Coolify**:
   - `JWT_SECRET`: A secure random string (generate one!)
   - `DEFAULT_PASSWORD`: Initial password for all users (change this!)

4. **Deploy!**

The app will be available on port 3000. Coolify will handle SSL and domain routing.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `JWT_SECRET` | Secret key for JWT tokens | (required in production) |
| `DEFAULT_PASSWORD` | Initial password for all users | `groupmeet2026` |
| `PORT` | Server port | `3000` |
| `DB_PATH` | SQLite database file path | `/app/data/database.sqlite` |

## Tech Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS
- **Backend**: Express.js, TypeScript
- **Database**: SQLite (better-sqlite3)
- **Auth**: JWT with httpOnly cookies
- **Drag & Drop**: @dnd-kit

## Project Structure

```
group-meet-stuff/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── api/            # API client
│   │   └── types/          # TypeScript types
│   └── ...
├── server/                 # Express backend
│   ├── src/
│   │   ├── routes/         # API routes
│   │   ├── db/             # Database setup
│   │   └── middleware/     # Auth middleware
│   └── ...
├── Dockerfile              # Production Docker build
├── docker-compose.yml      # Docker Compose config
└── README.md
```
