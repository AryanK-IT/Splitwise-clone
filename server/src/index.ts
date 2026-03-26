import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import groupsRoutes from './routes/groups.js';
import expensesRoutes from './routes/expenses.js';
import balancesRoutes from './routes/balances.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/groups', groupsRoutes);
app.use('/api/expenses', expensesRoutes);
app.use('/api/balances', balancesRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

