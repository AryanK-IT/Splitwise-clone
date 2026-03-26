export interface User {
  id: string;
  email: string;
  name: string;
  password: string;
}

export interface Group {
  id: string;
  name: string;
  members: string[]; // user IDs
  createdBy: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  groupId: string;
  description: string;
  amount: number;
  paidBy: string; // user ID
  splitType: 'equal' | 'unequal' | 'percentage';
  splits: ExpenseSplit[];
  createdAt: string;
}

export interface ExpenseSplit {
  userId: string;
  amount: number;
}

export interface Balance {
  userId: string;
  owesTo: { [userId: string]: number }; // userId -> amount owed
  owedBy: { [userId: string]: number }; // userId -> amount owed by
}

