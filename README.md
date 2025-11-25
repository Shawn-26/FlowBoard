# FlowBoard

A real-time collaborative Kanban board application built with the MERN stack, featuring drag-and-drop functionality, board sharing, and live updates.

## Features

- 🎯 **Kanban Board Management** - Create, organize, and manage tasks with columns and cards
- 🤝 **Real-time Collaboration** - Multiple users can work on the same board simultaneously
- 🔐 **User Authentication** - Secure JWT-based authentication
- 🎨 **Drag & Drop** - Intuitive card movement between columns
- 📤 **Board Sharing** - Share boards with team members via email
- 💾 **Persistent Storage** - All changes saved to MongoDB
- ⚡ **Live Updates** - Socket.IO powered real-time synchronization

## Tech Stack

### Frontend
- **React** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** v4 for styling
- **@dnd-kit** for drag-and-drop
- **Socket.IO Client** for real-time updates
- **Axios** for API calls
- **React Router** for navigation

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **MongoDB** with Mongoose ODM
- **Socket.IO** for WebSocket connections
- **JWT** for authentication
- **bcrypt** for password hashing

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (running locally or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Project
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Configure environment variables**
   
   Create a `.env` file in the `backend` directory:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/flowboard
   JWT_SECRET=your_jwt_secret_key_here
   ```

5. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   ```

6. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```

7. **Start the frontend development server**
   ```bash
   cd frontend
   npm run dev
   ```

8. **Open your browser**
   
   Navigate to `http://localhost:5173`

## Usage

### Creating a Board
1. Register/Login to your account
2. Click "Create Board" on the dashboard
3. Enter a board name and description
4. Start adding columns and cards

### Sharing a Board
1. Open a board you own
2. Click the "Share" button
3. Enter the email of the user you want to share with
4. They will see the board in their dashboard

### Real-time Collaboration
1. Share a board with another user
2. Both users open the same board
3. Changes made by either user appear instantly for the other

### Managing Cards
- **Create**: Click "Add Card" in any column
- **Move**: Drag and drop cards between columns
- **Delete**: Click the X icon on a card

## Project Structure

```
Project/
├── backend/
│   ├── src/
│   │   ├── config/        # Database configuration
│   │   ├── controllers/   # Request handlers
│   │   ├── middleware/    # Auth middleware
│   │   ├── models/        # Mongoose models
│   │   ├── routes/        # API routes
│   │   ├── sockets/       # Socket.IO handlers
│   │   ├── app.ts         # Express app setup
│   │   └── server.ts      # Server entry point
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/           # API client
    │   ├── components/    # React components
    │   ├── context/       # React context
    │   ├── hooks/         # Custom hooks
    │   ├── pages/         # Page components
    │   ├── types/         # TypeScript types
    │   └── main.tsx       # App entry point
    └── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Boards
- `GET /api/boards` - Get user's boards
- `GET /api/boards/:id` - Get single board
- `POST /api/boards` - Create board
- `DELETE /api/boards/:id` - Delete board
- `POST /api/boards/:id/share` - Share board with user
- `DELETE /api/boards/:id/members/:userId` - Remove member

### Columns
- `GET /api/boards/:boardId/columns` - Get board columns
- `POST /api/columns` - Create column
- `DELETE /api/columns/:id` - Delete column

### Cards
- `GET /api/boards/:boardId/cards` - Get board cards
- `POST /api/cards` - Create card
- `PUT /api/cards/:id` - Update card
- `DELETE /api/cards/:id` - Delete card

## Socket Events

### Client → Server
- `join_board` - Join a board room
- `leave_board` - Leave a board room
- `card_create` - Broadcast card creation
- `card_move` - Broadcast card movement
- `card_delete` - Broadcast card deletion
- `column_create` - Broadcast column creation
- `column_delete` - Broadcast column deletion

### Server → Client
- `card_created` - Card was created
- `card_moved` - Card was moved
- `card_deleted` - Card was deleted
- `column_created` - Column was created
- `column_deleted` - Column was deleted

## Building for Production

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
# Serve the dist folder with your preferred static server
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Acknowledgments

- Built with React and Express
- Drag-and-drop powered by @dnd-kit
- Real-time updates via Socket.IO
- UI styled with Tailwind CSS
