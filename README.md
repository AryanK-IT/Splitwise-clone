# Splitwise Clone

A full-stack expense splitting application built with React, TypeScript, Node.js, and Express.

## Features

- 🔐 User authentication (register/login)
- 👥 Create and manage groups
- 💰 Add expenses to groups
- 📊 Split expenses equally or unequally
- 💵 View balances (who owes whom)
- 🎨 Modern, responsive UI

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- React Router for navigation
- Axios for API calls

### Backend
- Node.js with Express
- TypeScript
- JWT for authentication
- bcryptjs for password hashing
- JSON file-based database (can be upgraded to a real database)

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Install all dependencies:
```bash
npm run install-all
```

2. Start the development servers (both frontend and backend):
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### Manual Setup

If you prefer to set up frontend and backend separately:

**Backend:**
```bash
cd server
npm install
npm run dev
```

**Frontend:**
```bash
cd client
npm install
npm run dev
```

## Project Structure

```
splitwise-clone/
├── client/          # React frontend
│   ├── src/
│   │   ├── pages/   # Page components
│   │   ├── context/ # React context (auth)
│   │   └── ...
├── server/          # Express backend
│   ├── src/
│   │   ├── routes/  # API routes
│   │   ├── middleware/ # Auth middleware
│   │   └── ...
│   └── data/        # JSON database files
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Groups
- `GET /api/groups` - Get user's groups
- `GET /api/groups/:id` - Get group details
- `POST /api/groups` - Create a new group
- `PUT /api/groups/:id` - Update a group

### Expenses
- `GET /api/expenses/group/:groupId` - Get expenses for a group
- `GET /api/expenses/:id` - Get expense details
- `POST /api/expenses` - Create a new expense
- `DELETE /api/expenses/:id` - Delete an expense

### Balances
- `GET /api/balances/group/:groupId` - Get balances for a group
- `GET /api/balances/user/:userId` - Get user's overall balances

## Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Create a Group**: Click "Create Group" on the dashboard
3. **Add Expenses**: In a group, click "Add Expense" to add a new expense
4. **View Balances**: See who owes whom in the balances section
5. **Split Expenses**: Choose equal or unequal splitting when adding expenses

## Notes

- The database is stored in `server/data/db.json` (created automatically)
- JWT tokens are stored in localStorage
- Passwords are hashed using bcryptjs
- The app uses a simple JSON file database for simplicity (can be upgraded to PostgreSQL, MongoDB, etc.)

## Future Enhancements

- [ ] Settle up functionality
- [ ] Email notifications
- [ ] Recurring expenses
- [ ] Expense categories
- [ ] Export to CSV
- [ ] Mobile app
- [ ] Real-time updates
- [ ] Currency support

