# Store Rating Platform

A comprehensive full-stack web application for rating and reviewing stores with role-based access control.

## Features

### Authentication System
- JWT-based login/logout for all users
- User registration for normal users only
- Password validation: 8-16 chars, 1 uppercase, 1 special character
- Role-based routing and access control

### User Roles & Permissions

**System Administrator:**
- Dashboard with metrics: total users, stores, ratings
- Add/manage stores, users, and admin accounts
- View all users and stores with filtering (name, email, address, role)
- Complete user management with full CRUD operations

**Normal Users:**
- Self-registration with name, email, address, password
- View all stores with search by name/address
- Submit and modify ratings (1-5 stars) for stores
- See personal ratings and overall store ratings
- Update own password

**Store Owners:**
- Dashboard showing store's average rating
- View list of users who rated their store
- Update own password
- Cannot self-register (admin creates account)

### Technical Stack

**Backend:**
- Node.js with Express.js
- TypeScript for type safety
- SQLite database with proper relationships
- JWT authentication with bcrypt password hashing
- Express-validator for input validation
- CORS and Helmet for security

**Frontend:**
- React with TypeScript
- Tailwind CSS for styling
- React Router for navigation
- Context API for state management
- React Hook Form for form handling
- React Hot Toast for notifications
- Lucide React for icons

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd store-rating-platform
   npm run install-all
   ```

2. **Set up environment variables:**
   ```bash
   # Backend environment variables
   cd backend
   cp .env.example .env
   # Edit .env with your JWT secret and other settings
   ```

3. **Seed the database:**
   ```bash
   cd backend
   npm run seed
   ```

4. **Start the development servers:**
   ```bash
   # From the root directory
   npm run dev
   ```

   This will start:
   - Backend server on http://localhost:5000
   - Frontend development server on http://localhost:3000

### Demo Accounts

After seeding the database, you can use these test accounts:

**Admin:**
- Email: admin@store-rating.com
- Password: AdminPass123!

**Store Owner:**
- Email: john.smith@example.com
- Password: StoreOwner123!

**Regular User:**
- Email: alice.johnson@example.com
- Password: UserPass123!

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/change-password` - Change password

### Users (Admin only)
- `GET /api/users` - Get all users
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Stores
- `GET /api/stores` - Get all stores
- `POST /api/stores` - Create store (Admin only)
- `GET /api/stores/my-stores` - Get my stores (Store Owner)

### Ratings
- `POST /api/ratings` - Create/update rating
- `GET /api/ratings/my-ratings` - Get my ratings
- `GET /api/stores/:id/ratings` - Get store ratings

### Dashboard
- `GET /api/dashboard/metrics` - Get dashboard metrics (Admin only)

## Database Schema

### Users Table
- id (Primary Key)
- name (20-60 characters)
- email (Unique)
- address (max 400 characters)
- password (hashed)
- role (admin/user/store_owner)
- created_at

### Stores Table
- id (Primary Key)
- name
- email
- address
- owner_id (Foreign Key to Users)
- created_at

### Ratings Table
- id (Primary Key)
- user_id (Foreign Key to Users)
- store_id (Foreign Key to Stores)
- rating (1-5 integer)
- created_at
- updated_at
- Unique constraint on (user_id, store_id)

## Security Features

- Password hashing with bcrypt (12 salt rounds)
- JWT tokens with expiration
- Input validation and sanitization
- CORS protection
- Helmet security headers
- Role-based access control
- Protected routes

## Development

### Backend Development
```bash
cd backend
npm run dev  # Start with nodemon
npm run build  # Build TypeScript
npm start  # Start production build
```

### Frontend Development
```bash
cd frontend
npm start  # Start development server
npm run build  # Build for production
npm test  # Run tests
```

## Production Deployment

1. Build the frontend:
   ```bash
   cd frontend
   npm run build
   ```

2. Build the backend:
   ```bash
   cd backend
   npm run build
   ```

3. Set production environment variables
4. Start the backend server:
   ```bash
   cd backend
   npm start
   ```

5. Serve the frontend build files through a web server (nginx, Apache, etc.)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details
