const app = require('./app');

// Handle synchronous global failures
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err.name, err.message, err.stack);
  process.exit(1);
});

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`Smart Expense Tracker API is running on port ${PORT}...`);
  console.log(`Documentation UI is served at http://localhost:${PORT}/api-docs`);
});

// Handle asynchronous global failures
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! 💥 Shutting down gracefully...');
  console.error(err.name, err.message, err.stack);
  server.close(() => {
    process.exit(1);
  });
});
