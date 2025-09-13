import { database } from './database';
import { hashPassword } from './auth';

async function seedDatabase() {
  try {
    console.log('Starting database seeding...');

    // Create admin user
    const adminPassword = await hashPassword('AdminPass123!');
    const admin = await database.createUser({
      name: 'System Administrator',
      email: 'admin@store-rating.com',
      address: '123 Admin Street, Administrative City, AC 12345',
      password: adminPassword,
      role: 'admin'
    });
    console.log('Admin user created:', admin.email);

    // Create store owners
    const storeOwner1Password = await hashPassword('StoreOwner123!');
    const storeOwner1 = await database.createUser({
      name: 'John Smith Store Owner',
      email: 'john.smith@example.com',
      address: '456 Business Avenue, Commerce City, CC 67890',
      password: storeOwner1Password,
      role: 'store_owner'
    });

    const storeOwner2Password = await hashPassword('StoreOwner456!');
    const storeOwner2 = await database.createUser({
      name: 'Sarah Johnson Store Manager',
      email: 'sarah.johnson@example.com',
      address: '789 Retail Road, Market Town, MT 54321',
      password: storeOwner2Password,
      role: 'store_owner'
    });

    const storeOwner3Password = await hashPassword('StoreOwner789!');
    const storeOwner3 = await database.createUser({
      name: 'Michael Brown Shop Owner',
      email: 'michael.brown@example.com',
      address: '321 Shop Street, Business District, BD 98765',
      password: storeOwner3Password,
      role: 'store_owner'
    });

    console.log('Store owners created:', storeOwner1.email, storeOwner2.email, storeOwner3.email);

    // Create normal users
    const users = [
      {
        name: 'Alice Johnson Regular Customer',
        email: 'alice.johnson@example.com',
        address: '100 Customer Lane, Residential Area, RA 11111',
        password: 'UserPass123!'
      },
      {
        name: 'Bob Wilson Frequent Shopper',
        email: 'bob.wilson@example.com',
        address: '200 Shopping Street, Suburb City, SC 22222',
        password: 'UserPass456!'
      },
      {
        name: 'Carol Davis Local Resident',
        email: 'carol.davis@example.com',
        address: '300 Home Avenue, Neighborhood Town, NT 33333',
        password: 'UserPass789!'
      },
      {
        name: 'David Miller Community Member',
        email: 'david.miller@example.com',
        address: '400 Community Drive, Local Village, LV 44444',
        password: 'UserPass012!'
      },
      {
        name: 'Emma Garcia City Dweller',
        email: 'emma.garcia@example.com',
        address: '500 Urban Street, Metro City, MC 55555',
        password: 'UserPass345!'
      }
    ];

    const createdUsers = [];
    for (const userData of users) {
      const hashedPassword = await hashPassword(userData.password);
      const user = await database.createUser({
        name: userData.name,
        email: userData.email,
        address: userData.address,
        password: hashedPassword,
        role: 'user'
      });
      createdUsers.push(user);
    }
    console.log('Normal users created:', createdUsers.length);

    // Create stores
    const stores = [
      {
        name: 'Fresh Market Grocery',
        email: 'info@freshmarket.com',
        address: '123 Main Street, Downtown, DT 12345',
        owner_id: storeOwner1.id
      },
      {
        name: 'Tech Gadgets Store',
        email: 'contact@techgadgets.com',
        address: '456 Tech Avenue, Innovation District, ID 67890',
        owner_id: storeOwner2.id
      },
      {
        name: 'Fashion Boutique',
        email: 'hello@fashionboutique.com',
        address: '789 Style Street, Fashion District, FD 54321',
        owner_id: storeOwner3.id
      },
      {
        name: 'Coffee Corner',
        email: 'brew@coffeecorner.com',
        address: '321 Bean Lane, Coffee District, CD 98765',
        owner_id: storeOwner1.id
      },
      {
        name: 'Book Haven',
        email: 'read@bookhaven.com',
        address: '654 Library Road, Literary Quarter, LQ 13579',
        owner_id: storeOwner2.id
      }
    ];

    const createdStores = [];
    for (const storeData of stores) {
      const store = await database.createStore(storeData);
      createdStores.push(store);
    }
    console.log('Stores created:', createdStores.length);

    // Create ratings
    const ratings = [
      // Fresh Market Grocery ratings
      { user_id: createdUsers[0].id, store_id: createdStores[0].id, rating: 5 },
      { user_id: createdUsers[1].id, store_id: createdStores[0].id, rating: 4 },
      { user_id: createdUsers[2].id, store_id: createdStores[0].id, rating: 5 },
      { user_id: createdUsers[3].id, store_id: createdStores[0].id, rating: 3 },
      { user_id: createdUsers[4].id, store_id: createdStores[0].id, rating: 4 },

      // Tech Gadgets Store ratings
      { user_id: createdUsers[0].id, store_id: createdStores[1].id, rating: 4 },
      { user_id: createdUsers[1].id, store_id: createdStores[1].id, rating: 5 },
      { user_id: createdUsers[2].id, store_id: createdStores[1].id, rating: 3 },
      { user_id: createdUsers[3].id, store_id: createdStores[1].id, rating: 4 },
      { user_id: createdUsers[4].id, store_id: createdStores[1].id, rating: 5 },

      // Fashion Boutique ratings
      { user_id: createdUsers[0].id, store_id: createdStores[2].id, rating: 3 },
      { user_id: createdUsers[1].id, store_id: createdStores[2].id, rating: 4 },
      { user_id: createdUsers[2].id, store_id: createdStores[2].id, rating: 5 },
      { user_id: createdUsers[3].id, store_id: createdStores[2].id, rating: 4 },
      { user_id: createdUsers[4].id, store_id: createdStores[2].id, rating: 3 },

      // Coffee Corner ratings
      { user_id: createdUsers[0].id, store_id: createdStores[3].id, rating: 5 },
      { user_id: createdUsers[1].id, store_id: createdStores[3].id, rating: 4 },
      { user_id: createdUsers[2].id, store_id: createdStores[3].id, rating: 5 },
      { user_id: createdUsers[3].id, store_id: createdStores[3].id, rating: 4 },

      // Book Haven ratings
      { user_id: createdUsers[0].id, store_id: createdStores[4].id, rating: 4 },
      { user_id: createdUsers[1].id, store_id: createdStores[4].id, rating: 5 },
      { user_id: createdUsers[2].id, store_id: createdStores[4].id, rating: 4 },
      { user_id: createdUsers[3].id, store_id: createdStores[4].id, rating: 5 },
      { user_id: createdUsers[4].id, store_id: createdStores[4].id, rating: 4 }
    ];

    for (const ratingData of ratings) {
      await database.createOrUpdateRating(ratingData.user_id, ratingData.store_id, ratingData.rating);
    }
    console.log('Ratings created:', ratings.length);

    console.log('Database seeding completed successfully!');
    console.log('\nTest Accounts:');
    console.log('Admin: admin@store-rating.com / AdminPass123!');
    console.log('Store Owner 1: john.smith@example.com / StoreOwner123!');
    console.log('Store Owner 2: sarah.johnson@example.com / StoreOwner456!');
    console.log('Store Owner 3: michael.brown@example.com / StoreOwner789!');
    console.log('User 1: alice.johnson@example.com / UserPass123!');
    console.log('User 2: bob.wilson@example.com / UserPass456!');
    console.log('User 3: carol.davis@example.com / UserPass789!');
    console.log('User 4: david.miller@example.com / UserPass012!');
    console.log('User 5: emma.garcia@example.com / UserPass345!');

  } catch (error) {
    console.error('Seeding error:', error);
  } finally {
    database.close();
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

export { seedDatabase };
