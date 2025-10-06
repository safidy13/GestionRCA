import express from 'express';
import bodyParser from 'body-parser';
import rcaRoutes from './routes/rca.routes';

const app = express();
app.use(bodyParser.json());

app.use('/api/rca', rcaRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Serveur RCA démarré sur le port ${PORT}`);
});
