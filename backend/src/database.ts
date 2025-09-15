import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import dotenv from 'dotenv';

// Ensure environment variables are loaded even if this module is imported
// before dotenv.config() is called elsewhere.
dotenv.config();

export interface User {
  id: number;
  name: string;
  email: string;
  address: string;
  password: string;
  role: 'admin' | 'user' | 'store_owner';
  created_at: string;
}

export interface Store {
  id: number;
  name: string;
  email: string;
  address: string;
  owner_id: number;
  created_at: string;
  average_rating?: number;
}

export interface Rating {
  id: number;
  user_id: number;
  store_id: number;
  rating: number;
  created_at: string;
  updated_at: string;
}

interface DatabaseResult {
  lastID?: number;
  changes?: number;
}

class Database {
  private db: sqlite3.Database;

  constructor() {
    const databasePath = process.env.DATABASE_PATH || './store_rating.db';
    this.db = new sqlite3.Database(databasePath);
    this.init();
  }

  private async init() {
    const run = promisify(this.db.run.bind(this.db)) as (sql: string, params?: any[]) => Promise<DatabaseResult>;
    
    // Create users table
    await run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL CHECK(length(name) >= 20 AND length(name) <= 60),
        email TEXT UNIQUE NOT NULL,
        address TEXT NOT NULL CHECK(length(address) <= 400),
        password TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('admin', 'user', 'store_owner')),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create stores table
    await run(`
      CREATE TABLE IF NOT EXISTS stores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        address TEXT NOT NULL,
        owner_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE
      )
    `);

    // Create ratings table
    await run(`
      CREATE TABLE IF NOT EXISTS ratings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        store_id INTEGER NOT NULL,
        rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        FOREIGN KEY (store_id) REFERENCES stores (id) ON DELETE CASCADE,
        UNIQUE(user_id, store_id)
      )
    `);

    // Create trigger to update updated_at timestamp
    await run(`
      CREATE TRIGGER IF NOT EXISTS update_ratings_timestamp 
      AFTER UPDATE ON ratings
      BEGIN
        UPDATE ratings SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
      END
    `);

    console.log('Database initialized successfully');
  }

  // User methods
  async createUser(user: Omit<User, 'id' | 'created_at'>): Promise<User> {
    return new Promise((resolve, reject) => {
      const db = this.db;
      db.run(
        'INSERT INTO users (name, email, address, password, role) VALUES (?, ?, ?, ?, ?)',
        [user.name, user.email, user.address, user.password, user.role],
        function(this: any, err: Error | null) {
          if (err) {
            reject(err);
            return;
          }
          
          // Get the created user
          db.get(
            'SELECT * FROM users WHERE id = ?',
            [this.lastID],
            (err: Error | null, row: any) => {
              if (err) {
                reject(err);
                return;
              }
              resolve(row as User);
            }
          );
        }
      );
    });
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const get = promisify(this.db.get.bind(this.db)) as (sql: string, params?: any[]) => Promise<any>;
    const user = await get('SELECT * FROM users WHERE email = ?', [email]);
    return user as User | null;
  }

  async getUserById(id: number): Promise<User | null> {
    const get = promisify(this.db.get.bind(this.db)) as (sql: string, params?: any[]) => Promise<any>;
    const user = await get('SELECT * FROM users WHERE id = ?', [id]);
    return user as User | null;
  }

  async getAllUsers(): Promise<User[]> {
    const all = promisify(this.db.all.bind(this.db)) as (sql: string, params?: any[]) => Promise<any[]>;
    const users = await all('SELECT * FROM users ORDER BY created_at DESC');
    return users as User[];
  }

  async updateUser(id: number, updates: Partial<Omit<User, 'id' | 'created_at'>>): Promise<User | null> {
    const run = promisify(this.db.run.bind(this.db)) as (sql: string, params?: any[]) => Promise<DatabaseResult>;
    const get = promisify(this.db.get.bind(this.db)) as (sql: string, params?: any[]) => Promise<any>;
    
    const fields = Object.keys(updates);
    const values = Object.values(updates);
    const setClause = fields.map(field => `${field} = ?`).join(', ');
    
    await run(
      `UPDATE users SET ${setClause} WHERE id = ?`,
      [...values, id]
    );
    
    const updatedUser = await get('SELECT * FROM users WHERE id = ?', [id]);
    return updatedUser as User | null;
  }

  async deleteUser(id: number): Promise<boolean> {
    const run = promisify(this.db.run.bind(this.db)) as (sql: string, params?: any[]) => Promise<DatabaseResult>;
    const result = await run('DELETE FROM users WHERE id = ?', [id]);
    return (result.changes || 0) > 0;
  }

  // Store methods
  async createStore(store: Omit<Store, 'id' | 'created_at'>): Promise<Store> {
    return new Promise((resolve, reject) => {
      const db = this.db;
      db.run(
        'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
        [store.name, store.email, store.address, store.owner_id],
        function(this: any, err: Error | null) {
          if (err) {
            reject(err);
            return;
          }
          
          // Get the created store
          db.get(
            'SELECT * FROM stores WHERE id = ?',
            [this.lastID],
            (err: Error | null, row: any) => {
              if (err) {
                reject(err);
                return;
              }
              resolve(row as Store);
            }
          );
        }
      );
    });
  }

  async getStoreById(id: number): Promise<Store | null> {
    const get = promisify(this.db.get.bind(this.db)) as (sql: string, params?: any[]) => Promise<any>;
    const store = await get('SELECT * FROM stores WHERE id = ?', [id]);
    return store as Store | null;
  }

  async getAllStores(): Promise<Store[]> {
    const all = promisify(this.db.all.bind(this.db)) as (sql: string, params?: any[]) => Promise<any[]>;
    const stores = await all(`
      SELECT s.*, 
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(r.id) as rating_count
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      GROUP BY s.id
      ORDER BY s.created_at DESC
    `);
    return stores as Store[];
  }

  async getStoresByOwner(ownerId: number): Promise<Store[]> {
    const all = promisify(this.db.all.bind(this.db)) as (sql: string, params?: any[]) => Promise<any[]>;
    const stores = await all(`
      SELECT s.*, 
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(r.id) as rating_count
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.owner_id = ?
      GROUP BY s.id
      ORDER BY s.created_at DESC
    `, [ownerId]);
    return stores as Store[];
  }

  async updateStore(id: number, updates: Partial<Omit<Store, 'id' | 'created_at'>>): Promise<Store | null> {
    const run = promisify(this.db.run.bind(this.db)) as (sql: string, params?: any[]) => Promise<DatabaseResult>;
    const get = promisify(this.db.get.bind(this.db)) as (sql: string, params?: any[]) => Promise<any>;
    
    const fields = Object.keys(updates);
    const values = Object.values(updates);
    const setClause = fields.map(field => `${field} = ?`).join(', ');
    
    await run(
      `UPDATE stores SET ${setClause} WHERE id = ?`,
      [...values, id]
    );
    
    const updatedStore = await get('SELECT * FROM stores WHERE id = ?', [id]);
    return updatedStore as Store | null;
  }

  async deleteStore(id: number): Promise<boolean> {
    const run = promisify(this.db.run.bind(this.db)) as (sql: string, params?: any[]) => Promise<DatabaseResult>;
    const result = await run('DELETE FROM stores WHERE id = ?', [id]);
    return (result.changes || 0) > 0;
  }

  // Rating methods
  async createOrUpdateRating(userId: number, storeId: number, rating: number): Promise<Rating> {
    return new Promise((resolve, reject) => {
      const db = this.db;
      
      // Try to update existing rating first
      db.run(
        'UPDATE ratings SET rating = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND store_id = ?',
        [rating, userId, storeId],
        function(this: any, err: Error | null) {
          if (err) {
            reject(err);
            return;
          }
          
          if ((this.changes || 0) > 0) {
            // Rating was updated
            db.get(
              'SELECT * FROM ratings WHERE user_id = ? AND store_id = ?',
              [userId, storeId],
              (err: Error | null, row: any) => {
                if (err) {
                  reject(err);
                  return;
                }
                resolve(row as Rating);
              }
            );
          } else {
            // Create new rating
            db.run(
              'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)',
              [userId, storeId, rating],
              function(this: any, err: Error | null) {
                if (err) {
                  reject(err);
                  return;
                }
                
                db.get(
                  'SELECT * FROM ratings WHERE id = ?',
                  [this.lastID],
                  (err: Error | null, row: any) => {
                    if (err) {
                      reject(err);
                      return;
                    }
                    resolve(row as Rating);
                  }
                );
              }
            );
          }
        }
      );
    });
  }

  async getRatingByUserAndStore(userId: number, storeId: number): Promise<Rating | null> {
    const get = promisify(this.db.get.bind(this.db)) as (sql: string, params?: any[]) => Promise<any>;
    const rating = await get(
      'SELECT * FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, storeId]
    );
    return rating as Rating | null;
  }

  async getUserRatings(userId: number): Promise<(Rating & { store_name: string })[]> {
    const all = promisify(this.db.all.bind(this.db)) as (sql: string, params?: any[]) => Promise<any[]>;
    const ratings = await all(`
      SELECT r.*, s.name as store_name
      FROM ratings r
      JOIN stores s ON r.store_id = s.id
      WHERE r.user_id = ?
      ORDER BY r.updated_at DESC
    `, [userId]);
    return ratings as (Rating & { store_name: string })[];
  }

  async getStoreRatings(storeId: number): Promise<(Rating & { user_name: string })[]> {
    const all = promisify(this.db.all.bind(this.db)) as (sql: string, params?: any[]) => Promise<any[]>;
    const ratings = await all(`
      SELECT r.*, u.name as user_name
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = ?
      ORDER BY r.updated_at DESC
    `, [storeId]);
    return ratings as (Rating & { user_name: string })[];
  }

  async deleteRating(userId: number, storeId: number): Promise<boolean> {
    const run = promisify(this.db.run.bind(this.db)) as (sql: string, params?: any[]) => Promise<DatabaseResult>;
    const result = await run(
      'DELETE FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, storeId]
    );
    return (result.changes || 0) > 0;
  }

  // Dashboard metrics
  async getDashboardMetrics() {
    const get = promisify(this.db.get.bind(this.db)) as (sql: string, params?: any[]) => Promise<any>;
    
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      get('SELECT COUNT(*) as count FROM users'),
      get('SELECT COUNT(*) as count FROM stores'),
      get('SELECT COUNT(*) as count FROM ratings')
    ]);

    const averageRating = await get('SELECT AVG(rating) as avg FROM ratings');
    
    return {
      totalUsers: (totalUsers as any).count,
      totalStores: (totalStores as any).count,
      totalRatings: (totalRatings as any).count,
      averageRating: (averageRating as any).avg || 0
    };
  }

  close() {
    this.db.close();
  }
}

export const database = new Database();
