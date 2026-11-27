import 'dotenv/config';
import express from 'express';
import { connectDB } from './config/db.js';
import reservationRoutes from './routes/reservationRoutes.js';

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Halo, ini server Studio Musik!');
});

app.use('/api/reservations', reservationRoutes);

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server hidup di port ${PORT}`);
  });
});