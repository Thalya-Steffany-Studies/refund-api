import dotenv from 'dotenv';
import app from './app.js';
import { connectDatabase } from './config/database.js';
import { seedCategories } from './seed/category.seed.js';

dotenv.config();

const startServer = async () => {
  try {
    await connectDatabase();
    await seedCategories();
    const port = Number(process.env.PORT) || 3000;
    app.listen(port, () => console.log(`Server running on port ${port}`));
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exitCode = 1;
  }
};

startServer();
