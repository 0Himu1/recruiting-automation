import app from './app';
import { env } from './config/env';
import Database from './config/database';

const PORT = env.PORT || 3001;

// Connect to Database
Database.getConnection();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
