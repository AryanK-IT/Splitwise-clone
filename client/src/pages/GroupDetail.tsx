import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ArrowLeft, Plus, Trash2, DollarSign, Users } from 'lucide-react';

interface Group {
  id: string;
  name: string;
  members: string[];
  createdBy: string;
  createdAt: string;
}

interface User {
  id: string;
  name: string;
  email: string;
}

interface Expense {
  id: string;
  description: string;
  amount: number;
  paidBy: string;
  splitType: string;
  splits: { userId: string; amount: number }[];
  createdAt: string;
}

interface Balance {
  user: User;
  owesTo: { user: User; amount: number }[];
  owedBy: { user: User; amount: number }[];
}

export default function GroupDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [group, setGroup] = useState<Group | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [balances, setBalances] = useState<Balance[]>([]);
  const [loading, setLoading] = useState(true);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    description: '',
    amount: '',
    paidBy: '',
    splitType: 'equal' as 'equal' | 'unequal',
    splits: [] as { userId: string; amount: string }[]
  });

  useEffect(() => {
    if (id) {
      fetchGroupData();
    }
  }, [id]);

  const fetchGroupData = async () => {
    try {
      const [groupRes, expensesRes, balancesRes] = await Promise.all([
        axios.get(`/api/groups/${id}`),
        axios.get(`/api/expenses/group/${id}`),
        axios.get(`/api/balances/group/${id}`)
      ]);
      setGroup(groupRes.data);
      setExpenses(expensesRes.data);
      setBalances(balancesRes.data);
    } catch (error) {
      console.error('Failed to fetch group data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        groupId: id,
        description: expenseForm.description,
        amount: parseFloat(expenseForm.amount),
        paidBy: expenseForm.paidBy,
        splitType: expenseForm.splitType
      };

      if (expenseForm.splitType === 'unequal') {
        payload.splits = expenseForm.splits.map(s => ({
          userId: s.userId,
          amount: parseFloat(s.amount)
        }));
      }

      await axios.post('/api/expenses', payload);
      setShowExpenseModal(false);
      setExpenseForm({
        description: '',
        amount: '',
        paidBy: '',
        splitType: 'equal',
        splits: []
      });
      fetchGroupData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to create expense');
    }
  };

  const handleDeleteExpense = async (expenseId: string) => {
    if (!confirm('Are you sure you want to delete this expense?')) return;
    try {
      await axios.delete(`/api/expenses/${expenseId}`);
      fetchGroupData();
    } catch (error) {
      console.error('Failed to delete expense:', error);
    }
  };

  const getUserName = (userId: string) => {
    const balance = balances.find(b => b.user.id === userId);
    return balance?.user.name || userId;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card>
          <CardContent className="py-6">
            <p className="text-muted-foreground">Group not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <h1 className="text-2xl font-bold">{group.name}</h1>
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Expenses</CardTitle>
                    <CardDescription>Track all expenses in this group</CardDescription>
                  </div>
                  <Button onClick={() => setShowExpenseModal(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Expense
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {expenses.length === 0 ? (
                  <div className="text-center py-8">
                    <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No expenses yet. Add one to get started!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {expenses.map((expense) => (
                      <Card key={expense.id}>
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg mb-2">{expense.description}</h3>
                              <p className="text-muted-foreground mb-2">
                                Paid by {getUserName(expense.paidBy)} • ${expense.amount.toFixed(2)}
                              </p>
                              <div className="text-sm text-muted-foreground">
                                {expense.splits.map((split, idx) => (
                                  <span key={split.userId}>
                                    {getUserName(split.userId)}: ${split.amount.toFixed(2)}
                                    {idx < expense.splits.length - 1 && ' • '}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteExpense(expense.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Balances</CardTitle>
                <CardDescription>Who owes whom</CardDescription>
              </CardHeader>
              <CardContent>
                {balances.length === 0 ? (
                  <p className="text-muted-foreground">No balances to show</p>
                ) : (
                  <div className="space-y-4">
                    {balances.map((balance) => (
                      <div key={balance.user.id} className="border-b last:border-0 pb-4 last:pb-0">
                        <h3 className="font-semibold mb-2">{balance.user.name}</h3>
                        {balance.owesTo.length > 0 && (
                          <div className="text-sm text-destructive mb-2">
                            <p className="font-medium">Owes:</p>
                            {balance.owesTo.map((item, idx) => (
                              <p key={idx} className="ml-2">
                                {item.user.name}: ${item.amount.toFixed(2)}
                              </p>
                            ))}
                          </div>
                        )}
                        {balance.owedBy.length > 0 && (
                          <div className="text-sm text-green-600 dark:text-green-400">
                            <p className="font-medium">Owed by:</p>
                            {balance.owedBy.map((item, idx) => (
                              <p key={idx} className="ml-2">
                                {item.user.name}: ${item.amount.toFixed(2)}
                              </p>
                            ))}
                          </div>
                        )}
                        {balance.owesTo.length === 0 && balance.owedBy.length === 0 && (
                          <p className="text-sm text-muted-foreground">All settled up!</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Dialog open={showExpenseModal} onOpenChange={setShowExpenseModal}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Expense</DialogTitle>
            <DialogDescription>
              Add a new expense to split with group members
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateExpense} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={expenseForm.description}
                onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                placeholder="What was this expense for?"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={expenseForm.amount}
                onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                placeholder="0.00"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="paidBy">Paid by</Label>
              <Select
                id="paidBy"
                value={expenseForm.paidBy}
                onChange={(e) => setExpenseForm({ ...expenseForm, paidBy: e.target.value })}
                required
              >
                <option value="">Select a member</option>
                {group.members.map((memberId) => (
                  <option key={memberId} value={memberId}>
                    {getUserName(memberId)}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="splitType">Split Type</Label>
              <Select
                id="splitType"
                value={expenseForm.splitType}
                onChange={(e) => {
                  const splitType = e.target.value as 'equal' | 'unequal';
                  setExpenseForm({
                    ...expenseForm,
                    splitType,
                    splits: splitType === 'equal' ? [] : group.members.map(m => ({ userId: m, amount: '' }))
                  });
                }}
              >
                <option value="equal">Equal</option>
                <option value="unequal">Unequal</option>
              </Select>
            </div>

            {expenseForm.splitType === 'unequal' && (
              <div className="space-y-2">
                <Label>Split Amounts</Label>
                {expenseForm.splits.map((split, idx) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <span className="w-32 text-sm">{getUserName(split.userId)}</span>
                    <Input
                      type="number"
                      step="0.01"
                      value={split.amount}
                      onChange={(e) => {
                        const newSplits = [...expenseForm.splits];
                        newSplits[idx].amount = e.target.value;
                        setExpenseForm({ ...expenseForm, splits: newSplits });
                      }}
                      placeholder="Amount"
                      required
                    />
                  </div>
                ))}
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowExpenseModal(false);
                  setExpenseForm({
                    description: '',
                    amount: '',
                    paidBy: '',
                    splitType: 'equal',
                    splits: []
                  });
                }}
              >
                Cancel
              </Button>
              <Button type="submit">Add Expense</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
