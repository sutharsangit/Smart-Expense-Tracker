const fs = require('fs').promises;
const path = require('path');

// Enforce test node environment
process.env.NODE_ENV = 'test';

const testDbPath = path.join(__dirname, '..', 'src', 'config', 'database.test.json');

/**
 * Helper to delete the test database file cleanly between suites
 */
const cleanTestDatabase = async () => {
  try {
    await fs.unlink(testDbPath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error(`Failed to clean up test database: ${err.message}`);
    }
  }
};

// Reset testing data before running tests and perform cleanup after completion
beforeAll(async () => {
  await cleanTestDatabase();
});

afterAll(async () => {
  await cleanTestDatabase();
});
