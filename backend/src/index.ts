import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { authenticate, AuthRequest } from './auth';
import { database } from './database';
import { body, validationResult } from 'express-validator';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? false : ['http://localhost:3000'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Validation middleware
const handleValidationErrors = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: errors.array() 
    });
  }
  next();
};

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Authentication routes
app.post('/api/auth/register', 
  [
    body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be between 20 and 60 characters'),
    body('email').isEmail().withMessage('Valid email required'),
    body('address').isLength({ max: 400 }).withMessage('Address must be less than 400 characters'),
    body('password').custom((value) => {
      const { validatePassword } = require('./auth');
      const validation = validatePassword(value);
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }
      return true;
    })
  ],
  handleValidationErrors,
  async (req: express.Request, res: express.Response) => {
    try {
      const { name, email, address, password } = req.body;
      
      // Check if user already exists
      const existingUser = await database.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: 'User with this email already exists' });
      }
      
      // Hash password and create user
      const { hashPassword } = require('./auth');
      const hashedPassword = await hashPassword(password);
      
      const user = await database.createUser({
        name,
        email,
        address,
        password: hashedPassword,
        role: 'user' // Only normal users can self-register
      });
      
      // Generate token
      const { generateToken } = require('./auth');
      const token = generateToken(user);
      
      res.status(201).json({
        message: 'User registered successfully',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          address: user.address,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

app.post('/api/auth/login',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required')
  ],
  handleValidationErrors,
  async (req: express.Request, res: express.Response) => {
    try {
      const { email, password } = req.body;
      
      // Get user by email
      const user = await database.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      // Verify password
      const { verifyPassword } = require('./auth');
      const isValidPassword = await verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      // Generate token
      const { generateToken } = require('./auth');
      const token = generateToken(user);
      
      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          address: user.address,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Protected routes
app.get('/api/auth/me', authenticate, (req: AuthRequest, res) => {
  res.json({
    user: {
      id: req.user!.id,
      name: req.user!.name,
      email: req.user!.email,
      address: req.user!.address,
      role: req.user!.role
    }
  });
});

// User management routes (Admin only)
app.get('/api/users', authenticate, require('./auth').adminOnly, async (req, res) => {
  try {
    const users = await database.getAllUsers();
    res.json(users.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
      created_at: user.created_at
    })));
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/users',
  authenticate,
  require('./auth').adminOnly,
  [
    body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be between 20 and 60 characters'),
    body('email').isEmail().withMessage('Valid email required'),
    body('address').isLength({ max: 400 }).withMessage('Address must be less than 400 characters'),
    body('password').custom((value) => {
      const { validatePassword } = require('./auth');
      const validation = validatePassword(value);
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }
      return true;
    }),
    body('role').isIn(['admin', 'user', 'store_owner']).withMessage('Invalid role')
  ],
  handleValidationErrors,
  async (req: express.Request, res: express.Response) => {
    try {
      const { name, email, address, password, role } = req.body;
      
      // Check if user already exists
      const existingUser = await database.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: 'User with this email already exists' });
      }
      
      // Hash password and create user
      const { hashPassword } = require('./auth');
      const hashedPassword = await hashPassword(password);
      
      const user = await database.createUser({
        name,
        email,
        address,
        password: hashedPassword,
        role
      });
      
      res.status(201).json({
        message: 'User created successfully',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          address: user.address,
          role: user.role,
          created_at: user.created_at
        }
      });
    } catch (error) {
      console.error('Create user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

app.put('/api/users/:id',
  authenticate,
  require('./auth').adminOnly,
  [
    body('name').optional().isLength({ min: 20, max: 60 }).withMessage('Name must be between 20 and 60 characters'),
    body('email').optional().isEmail().withMessage('Valid email required'),
    body('address').optional().isLength({ max: 400 }).withMessage('Address must be less than 400 characters'),
    body('role').optional().isIn(['admin', 'user', 'store_owner']).withMessage('Invalid role')
  ],
  handleValidationErrors,
  async (req: express.Request, res: express.Response) => {
    try {
      const userId = parseInt(req.params.id);
      const updates = req.body;
      
      // Remove password from updates if present (use separate endpoint for password changes)
      delete updates.password;
      
      const updatedUser = await database.updateUser(userId, updates);
      if (!updatedUser) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      res.json({
        message: 'User updated successfully',
        user: {
          id: updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
          address: updatedUser.address,
          role: updatedUser.role,
          created_at: updatedUser.created_at
        }
      });
    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

app.delete('/api/users/:id', authenticate, require('./auth').adminOnly, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const success = await database.deleteUser(userId);
    
    if (!success) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Store management routes
app.get('/api/stores', async (req, res) => {
  try {
    const stores = await database.getAllStores();
    res.json(stores);
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/stores',
  authenticate,
  require('./auth').adminOnly,
  [
    body('name').notEmpty().withMessage('Store name required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('address').notEmpty().withMessage('Store address required'),
    body('owner_id').isInt().withMessage('Valid owner ID required')
  ],
  handleValidationErrors,
  async (req: express.Request, res: express.Response) => {
    try {
      const { name, email, address, owner_id } = req.body;
      
      // Verify owner exists and is a store owner
      const owner = await database.getUserById(owner_id);
      if (!owner || owner.role !== 'store_owner') {
        return res.status(400).json({ error: 'Invalid store owner' });
      }
      
      const store = await database.createStore({
        name,
        email,
        address,
        owner_id
      });
      
      res.status(201).json({
        message: 'Store created successfully',
        store
      });
    } catch (error) {
      console.error('Create store error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

app.get('/api/stores/my-stores', authenticate, require('./auth').storeOwnerOrAdmin, async (req: AuthRequest, res) => {
  try {
    const stores = await database.getStoresByOwner(req.user!.id);
    res.json(stores);
  } catch (error) {
    console.error('Get my stores error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/stores/:id',
  authenticate,
  require('./auth').adminOnly,
  [
    body('name').optional().notEmpty().withMessage('Store name required'),
    body('email').optional().isEmail().withMessage('Valid email required'),
    body('address').optional().notEmpty().withMessage('Store address required'),
    body('owner_id').optional().isInt().withMessage('Valid owner ID required')
  ],
  handleValidationErrors,
  async (req: express.Request, res: express.Response) => {
    try {
      const storeId = parseInt(req.params.id);
      const updates = req.body;
      
      const updatedStore = await database.updateStore(storeId, updates);
      if (!updatedStore) {
        return res.status(404).json({ error: 'Store not found' });
      }
      
      res.json({
        message: 'Store updated successfully',
        store: updatedStore
      });
    } catch (error) {
      console.error('Update store error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Rating routes
app.post('/api/ratings',
  authenticate,
  require('./auth').userOrAdmin,
  [
    body('store_id').isInt().withMessage('Valid store ID required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5')
  ],
  handleValidationErrors,
  async (req: AuthRequest, res: express.Response) => {
    try {
      const { store_id, rating } = req.body;
      
      // Verify store exists
      const store = await database.getStoreById(store_id);
      if (!store) {
        return res.status(404).json({ error: 'Store not found' });
      }
      
      const ratingRecord = await database.createOrUpdateRating(req.user!.id, store_id, rating);
      
      res.status(201).json({
        message: 'Rating submitted successfully',
        rating: ratingRecord
      });
    } catch (error) {
      console.error('Submit rating error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

app.get('/api/ratings/my-ratings', authenticate, require('./auth').userOrAdmin, async (req: AuthRequest, res) => {
  try {
    const ratings = await database.getUserRatings(req.user!.id);
    res.json(ratings);
  } catch (error) {
    console.error('Get my ratings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/stores/:id/ratings', authenticate, require('./auth').storeOwnerOrAdmin, async (req: AuthRequest, res) => {
  try {
    const storeId = parseInt(req.params.id);
    
    // Verify store exists and user has access
    const store = await database.getStoreById(storeId);
    if (!store) {
      return res.status(404).json({ error: 'Store not found' });
    }
    
    // Check if user is admin or store owner
    if (req.user!.role !== 'admin' && store.owner_id !== req.user!.id) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const ratings = await database.getStoreRatings(storeId);
    res.json(ratings);
  } catch (error) {
    console.error('Get store ratings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Dashboard routes
app.get('/api/dashboard/metrics', authenticate, require('./auth').adminOnly, async (req, res) => {
  try {
    const metrics = await database.getDashboardMetrics();
    res.json(metrics);
  } catch (error) {
    console.error('Get dashboard metrics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Password change route
app.put('/api/auth/change-password',
  authenticate,
  [
    body('currentPassword').notEmpty().withMessage('Current password required'),
    body('newPassword').custom((value) => {
      const { validatePassword } = require('./auth');
      const validation = validatePassword(value);
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }
      return true;
    })
  ],
  handleValidationErrors,
  async (req: AuthRequest, res: express.Response) => {
    try {
      const { currentPassword, newPassword } = req.body;
      
      // Verify current password
      const { verifyPassword, hashPassword } = require('./auth');
      const isValidPassword = await verifyPassword(currentPassword, req.user!.password);
      if (!isValidPassword) {
        return res.status(400).json({ error: 'Current password is incorrect' });
      }
      
      // Hash new password and update
      const hashedNewPassword = await hashPassword(newPassword);
      await database.updateUser(req.user!.id, { password: hashedNewPassword });
      
      res.json({ message: 'Password updated successfully' });
    } catch (error) {
      console.error('Change password error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Error handling middleware
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
