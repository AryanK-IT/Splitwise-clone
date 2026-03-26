import express from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { getGroupExpenses, getGroupById, getUserGroups, getUserById } from '../database.js';
import { Balance } from '../types.js';

const router = express.Router();

router.use(authenticateToken);

function calculateBalances(groupId: string, userId: string): Balance {
  const expenses = getGroupExpenses(groupId);
  const balance: Balance = {
    userId,
    owesTo: {},
    owedBy: {}
  };

  expenses.forEach(expense => {
    expense.splits.forEach(split => {
      if (split.userId === userId) {
        if (expense.paidBy === userId) {
          // User paid, others owe them
          const amountOwed = expense.amount - split.amount;
          if (amountOwed > 0) {
            balance.owedBy[expense.paidBy] = (balance.owedBy[expense.paidBy] || 0) + amountOwed;
          }
        } else {
          // User owes the person who paid
          if (split.amount > 0) {
            balance.owesTo[expense.paidBy] = (balance.owesTo[expense.paidBy] || 0) + split.amount;
          }
        }
      }
    });

    // If user paid, calculate what others owe
    if (expense.paidBy === userId) {
      expense.splits.forEach(split => {
        if (split.userId !== userId && split.amount > 0) {
          balance.owedBy[split.userId] = (balance.owedBy[split.userId] || 0) + split.amount;
        }
      });
    }
  });

  // Simplify balances
  Object.keys(balance.owesTo).forEach(owesToUserId => {
    const owesAmount = balance.owesTo[owesToUserId] || 0;
    const owedAmount = balance.owedBy[owesToUserId] || 0;

    if (owesAmount > owedAmount) {
      balance.owesTo[owesToUserId] = owesAmount - owedAmount;
      delete balance.owedBy[owesToUserId];
    } else if (owedAmount > owesAmount) {
      balance.owedBy[owesToUserId] = owedAmount - owesAmount;
      delete balance.owesTo[owesToUserId];
    } else {
      delete balance.owesTo[owesToUserId];
      delete balance.owedBy[owesToUserId];
    }
  });

  return balance;
}

router.get('/group/:groupId', (req: AuthRequest, res) => {
  try {
    const group = getGroupById(req.params.groupId);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }
    if (!group.members.includes(req.userId!)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const balances = group.members.map(memberId => 
      calculateBalances(req.params.groupId, memberId)
    );

    // Format for frontend
    const formattedBalances = balances.map(balance => {
      const user = getUserById(balance.userId);
      return {
        user: {
          id: user?.id,
          name: user?.name,
          email: user?.email
        },
        owesTo: Object.entries(balance.owesTo).map(([userId, amount]) => {
          const user = getUserById(userId);
          return {
            user: {
              id: user?.id,
              name: user?.name,
              email: user?.email
            },
            amount: parseFloat(amount.toFixed(2))
          };
        }),
        owedBy: Object.entries(balance.owedBy).map(([userId, amount]) => {
          const user = getUserById(userId);
          return {
            user: {
              id: user?.id,
              name: user?.name,
              email: user?.email
            },
            amount: parseFloat(amount.toFixed(2))
          };
        })
      };
    });

    res.json(formattedBalances);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/user/:userId', (req: AuthRequest, res) => {
  try {
    const userId = req.params.userId === 'me' ? req.userId! : req.params.userId;
    const groups = getUserGroups(userId);

    const allBalances: { [groupId: string]: Balance } = {};
    groups.forEach(group => {
      allBalances[group.id] = calculateBalances(group.id, userId);
    });

    // Aggregate across all groups
    const aggregated: Balance = {
      userId,
      owesTo: {},
      owedBy: {}
    };

    Object.values(allBalances).forEach(balance => {
      Object.entries(balance.owesTo).forEach(([userId, amount]) => {
        aggregated.owesTo[userId] = (aggregated.owesTo[userId] || 0) + amount;
      });
      Object.entries(balance.owedBy).forEach(([userId, amount]) => {
        aggregated.owedBy[userId] = (aggregated.owedBy[userId] || 0) + amount;
      });
    });

    // Simplify
    Object.keys(aggregated.owesTo).forEach(owesToUserId => {
      const owesAmount = aggregated.owesTo[owesToUserId] || 0;
      const owedAmount = aggregated.owedBy[owesToUserId] || 0;

      if (owesAmount > owedAmount) {
        aggregated.owesTo[owesToUserId] = owesAmount - owedAmount;
        delete aggregated.owedBy[owesToUserId];
      } else if (owedAmount > owesAmount) {
        aggregated.owedBy[owesToUserId] = owedAmount - owesAmount;
        delete aggregated.owesTo[owesToUserId];
      } else {
        delete aggregated.owesTo[owesToUserId];
        delete aggregated.owedBy[owesToUserId];
      }
    });

    const user = getUserById(userId);
    res.json({
      user: {
        id: user?.id,
        name: user?.name,
        email: user?.email
      },
      owesTo: Object.entries(aggregated.owesTo).map(([userId, amount]) => {
        const user = getUserById(userId);
        return {
          user: {
            id: user?.id,
            name: user?.name,
            email: user?.email
          },
          amount: parseFloat(amount.toFixed(2))
        };
      }),
      owedBy: Object.entries(aggregated.owedBy).map(([userId, amount]) => {
        const user = getUserById(userId);
        return {
          user: {
            id: user?.id,
            name: user?.name,
            email: user?.email
          },
          amount: parseFloat(amount.toFixed(2))
        };
      })
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;

