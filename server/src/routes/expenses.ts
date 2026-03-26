import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { addExpense, getGroupExpenses, getExpenseById, deleteExpense, getGroupById } from '../database.js';
import { Expense, ExpenseSplit } from '../types.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/group/:groupId', (req: AuthRequest, res) => {
  try {
    const group = getGroupById(req.params.groupId);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }
    if (!group.members.includes(req.userId!)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const expenses = getGroupExpenses(req.params.groupId);
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:id', (req: AuthRequest, res) => {
  try {
    const expense = getExpenseById(req.params.id);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    const group = getGroupById(expense.groupId);
    if (!group || !group.members.includes(req.userId!)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(expense);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', (req: AuthRequest, res) => {
  try {
    const { groupId, description, amount, paidBy, splitType, splits } = req.body;

    if (!groupId || !description || !amount || !paidBy || !splitType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const group = getGroupById(groupId);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }
    if (!group.members.includes(req.userId!)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    if (!group.members.includes(paidBy)) {
      return res.status(400).json({ error: 'Paid by user must be a group member' });
    }

    let expenseSplits: ExpenseSplit[] = [];

    if (splitType === 'equal') {
      const splitAmount = amount / group.members.length;
      expenseSplits = group.members.map(userId => ({
        userId,
        amount: splitAmount
      }));
    } else if (splitType === 'unequal' || splitType === 'percentage') {
      if (!Array.isArray(splits) || splits.length === 0) {
        return res.status(400).json({ error: 'Splits required for unequal/percentage split' });
      }

      let total = 0;
      expenseSplits = splits.map((split: ExpenseSplit) => {
        if (!group.members.includes(split.userId)) {
          throw new Error(`User ${split.userId} is not a group member`);
        }
        total += split.amount;
        return split;
      });

      if (Math.abs(total - amount) > 0.01) {
        return res.status(400).json({ error: 'Split amounts must equal total amount' });
      }
    }

    const expense: Expense = {
      id: uuidv4(),
      groupId,
      description,
      amount: parseFloat(amount),
      paidBy,
      splitType,
      splits: expenseSplits,
      createdAt: new Date().toISOString()
    };

    addExpense(expense);
    res.status(201).json(expense);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Server error' });
  }
});

router.delete('/:id', (req: AuthRequest, res) => {
  try {
    const expense = getExpenseById(req.params.id);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    const group = getGroupById(expense.groupId);
    if (!group || !group.members.includes(req.userId!)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    deleteExpense(req.params.id);
    res.json({ message: 'Expense deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;

