import dotenv from 'dotenv';
import app from '../src/app/app.js';

dotenv.config({ path: './.env' });

const PORT = process.env.SERVER_PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor escuchando en http://localhost:${PORT}`);
});
