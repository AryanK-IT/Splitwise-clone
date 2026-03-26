import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { User, Group, Expense } from './types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DB_FILE = join(__dirname, '../data/db.json');

interface Database {
  users: User[];
  groups: Group[];
  expenses: Expense[];
}

function initDatabase(): Database {
  if (!existsSync(DB_FILE)) {
    // Create data directory if it doesn't exist
    const dbDir = dirname(DB_FILE);
    if (!existsSync(dbDir)) {
      mkdirSync(dbDir, { recursive: true });
    }
    const initialData: Database = {
      users: [],
      groups: [],
      expenses: []
    };
    writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    return initialData;
  }
  const data = readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(data);
}

function saveDatabase(db: Database): void {
  writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

let db = initDatabase();

export function getUsers(): User[] {
  return db.users;
}

export function getUserById(id: string): User | undefined {
  return db.users.find(u => u.id === id);
}

export function getUserByEmail(email: string): User | undefined {
  return db.users.find(u => u.email === email);
}

export function addUser(user: User): void {
  db.users.push(user);
  saveDatabase(db);
}

export function getGroups(): Group[] {
  return db.groups;
}

export function getGroupById(id: string): Group | undefined {
  return db.groups.find(g => g.id === id);
}

export function getUserGroups(userId: string): Group[] {
  return db.groups.filter(g => g.members.includes(userId));
}

export function addGroup(group: Group): void {
  db.groups.push(group);
  saveDatabase(db);
}

export function updateGroup(group: Group): void {
  const index = db.groups.findIndex(g => g.id === group.id);
  if (index !== -1) {
    db.groups[index] = group;
    saveDatabase(db);
  }
}

export function getExpenses(): Expense[] {
  return db.expenses;
}

export function getExpenseById(id: string): Expense | undefined {
  return db.expenses.find(e => e.id === id);
}

export function getGroupExpenses(groupId: string): Expense[] {
  return db.expenses.filter(e => e.groupId === groupId);
}

export function addExpense(expense: Expense): void {
  db.expenses.push(expense);
  saveDatabase(db);
}

export function deleteExpense(id: string): void {
  db.expenses = db.expenses.filter(e => e.id !== id);
  saveDatabase(db);
}

