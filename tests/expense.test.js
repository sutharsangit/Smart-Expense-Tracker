const request = require('supertest');
const app = require('../src/app');
const fs = require('fs').promises;
const path = require('path');

const testDbPath = path.join(__dirname, '..', 'src', 'config', 'database.test.json');

describe('Smart Expense Tracker API Integration Tests', () => {
  let createdExpense1;
  let createdExpense2;

  // Helper to read database file for verification
  const readRawDatabase = async () => {
    try {
      const data = await fs.readFile(testDbPath, 'utf-8');
      return JSON.parse(data);
    } catch {
      return [];
    }
  };

  // Reset database state between tests for isolation
  beforeEach(async () => {
    try {
      await fs.writeFile(testDbPath, JSON.stringify([], null, 2), 'utf-8');
    } catch {
      // Ignored
    }
  });

  describe('POST /expenses', () => {
    it('should successfully create an expense with valid payload', async () => {
      const payload = {
        title: 'Starbucks Coffee',
        amount: 5.75,
        category: 'Food',
        date: '2026-08-01',
      };

      const res = await request(app)
        .post('/expenses')
        .send(payload)
        .expect(201);

      expect(res.body.status).toBe('success');
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.title).toBe(payload.title);
      expect(res.body.data.amount).toBe(payload.amount);
      expect(res.body.data.category).toBe(payload.category);
      expect(res.body.data.date).toBe(payload.date);

      // Verify physical persistence in JSON file
      const db = await readRawDatabase();
      expect(db.length).toBe(1);
      expect(db[0].id).toBe(res.body.data.id);
    });

    it('should fail with 400 Bad Request if title is missing', async () => {
      const payload = {
        amount: 25.00,
        category: 'Utilities',
        date: '2026-08-01',
      };

      const res = await request(app)
        .post('/expenses')
        .send(payload)
        .expect(400);

      expect(res.body.status).toBe('fail');
      expect(res.body.message).toContain("Field 'title' is required.");
    });

    it('should fail with 400 Bad Request if amount is negative or non-positive', async () => {
      const payload = {
        title: 'Gym Membership',
        amount: -50.00,
        category: 'Fitness',
        date: '2026-08-01',
      };

      const res = await request(app)
        .post('/expenses')
        .send(payload)
        .expect(400);

      expect(res.body.status).toBe('fail');
      expect(res.body.message).toContain("Field 'amount' must be a positive number.");
    });

    it('should fail with 400 Bad Request if date is malformed', async () => {
      const payload = {
        title: 'Books',
        amount: 15.00,
        category: 'Education',
        date: 'not-a-date',
      };

      const res = await request(app)
        .post('/expenses')
        .send(payload)
        .expect(400);

      expect(res.body.status).toBe('fail');
      expect(res.body.message).toContain("Field 'date' must be a valid ISO/date string.");
    });
  });

  describe('GET /expenses', () => {
    beforeEach(async () => {
      const seedData = [
        {
          id: '11111111-2222-3333-4444-555555555555',
          title: 'Grocery Store',
          amount: 45.50,
          category: 'Food',
          date: '2026-08-01',
        },
        {
          id: '66666666-7777-8888-9999-000000000000',
          title: 'Electric Bill',
          amount: 120.00,
          category: 'Utilities',
          date: '2026-08-01',
        },
      ];
      await fs.writeFile(testDbPath, JSON.stringify(seedData, null, 2), 'utf-8');
      createdExpense1 = seedData[0];
      createdExpense2 = seedData[1];
    });

    it('should fetch all expenses when no filter is provided', async () => {
      const res = await request(app)
        .get('/expenses')
        .expect(200);

      expect(res.body.status).toBe('success');
      expect(res.body.results).toBe(2);
      expect(res.body.data.length).toBe(2);
      expect(res.body.data[0].id).toBe(createdExpense1.id);
      expect(res.body.data[1].id).toBe(createdExpense2.id);
    });

    it('should filter expenses correctly based on category query param', async () => {
      const res = await request(app)
        .get('/expenses')
        .query({ category: 'Food' })
        .expect(200);

      expect(res.body.status).toBe('success');
      expect(res.body.results).toBe(1);
      expect(res.body.data[0].id).toBe(createdExpense1.id);
      expect(res.body.data[0].category).toBe('Food');
    });

    it('should filter case-insensitively and ignore whitespaces', async () => {
      const res = await request(app)
        .get('/expenses')
        .query({ category: '  utilities ' })
        .expect(200);

      expect(res.body.status).toBe('success');
      expect(res.body.results).toBe(1);
      expect(res.body.data[0].id).toBe(createdExpense2.id);
    });

    it('should return empty list if category has no matches', async () => {
      const res = await request(app)
        .get('/expenses')
        .query({ category: 'Travel' })
        .expect(200);

      expect(res.body.status).toBe('success');
      expect(res.body.results).toBe(0);
      expect(res.body.data.length).toBe(0);
    });
  });

  describe('GET /expenses/total', () => {
    beforeEach(async () => {
      const seedData = [
        {
          id: '11111111-1111-1111-1111-111111111111',
          title: 'Dinner Out',
          amount: 50.25,
          category: 'Food',
          date: '2026-08-01',
        },
        {
          id: '22222222-2222-2222-2222-222222222222',
          title: 'Lunch',
          amount: 15.50,
          category: 'Food',
          date: '2026-08-02',
        },
        {
          id: '33333333-3333-3333-3333-333333333333',
          title: 'Uber ride',
          amount: 34.25,
          category: 'Transport',
          date: '2026-08-02',
        },
      ];
      await fs.writeFile(testDbPath, JSON.stringify(seedData, null, 2), 'utf-8');
    });

    it('should calculate grand total of all expenses', async () => {
      const res = await request(app)
        .get('/expenses/total')
        .expect(200);

      expect(res.body.status).toBe('success');
      expect(res.body.data.total).toBe(100.00); // 50.25 + 15.50 + 34.25
      expect(res.body.data.category).toBe('all');
    });

    it('should calculate total for a specific category', async () => {
      const res = await request(app)
        .get('/expenses/total')
        .query({ category: 'Food' })
        .expect(200);

      expect(res.body.status).toBe('success');
      expect(res.body.data.total).toBe(65.75); // 50.25 + 15.50
      expect(res.body.data.category).toBe('Food');
    });
  });

  describe('DELETE /expenses/:id', () => {
    const validId = 'd8fb5dbe-9b30-4e31-893f-5d2b1f7dcf42';

    beforeEach(async () => {
      const seedData = [
        {
          id: validId,
          title: 'Movie Tickets',
          amount: 30.00,
          category: 'Entertainment',
          date: '2026-08-01',
        },
      ];
      await fs.writeFile(testDbPath, JSON.stringify(seedData, null, 2), 'utf-8');
    });

    it('should successfully delete an expense by UUID', async () => {
      const res = await request(app)
        .delete(`/expenses/${validId}`)
        .expect(200);

      expect(res.body.status).toBe('success');
      expect(res.body.message).toBe('Expense deleted successfully.');

      // Verify deletion in database file
      const db = await readRawDatabase();
      expect(db.length).toBe(0);
    });

    it('should fail with 400 Bad Request if ID is not a valid UUID', async () => {
      const res = await request(app)
        .delete('/expenses/invalid-uuid-format')
        .expect(400);

      expect(res.body.status).toBe('fail');
      expect(res.body.message).toContain("Field 'id' must be a valid UUID.");
    });

    it('should fail with 404 Not Found if UUID does not exist', async () => {
      const unusedUuid = '00000000-0000-0000-0000-000000000000';
      const res = await request(app)
        .delete(`/expenses/${unusedUuid}`)
        .expect(404);

      expect(res.body.status).toBe('fail');
      expect(res.body.message).toContain(`Expense with ID '${unusedUuid}' not found.`);
    });
  });
});
