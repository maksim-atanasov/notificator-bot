import fs from 'fs';
import path from 'path';

type User = {
  id: number;
  telegramId: number;
  username?: string | null;
  firstName?: string | null;
  phone?: string | null;
  createdAt: string;
};

type DB = {
  users: User[];
};

const DB_PATH = path.join(__dirname, 'db.json');

function loadDB(): DB {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify({ users: [] }, null, 2));
  }
  const data = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(data) as DB;
}

function saveDB(db: DB) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

export const db = {
  addUser(user: Omit<User, 'id' | 'createdAt'>) {
    const dbData = loadDB();
    const exists = dbData.users.find((u) => u.telegramId === user.telegramId);
    if (!exists) {
      dbData.users.push({
        id: dbData.users.length + 1,
        createdAt: new Date().toISOString(),
        ...user,
      });
      saveDB(dbData);

      return true;
    }
  },
  updateUser(telegramId: number, data: Partial<User>) {
    const dbData = loadDB();
    const idx = dbData.users.findIndex((u) => u.telegramId === telegramId);
    if (idx >= 0) {
      dbData.users[idx] = { ...dbData.users[idx], ...data };
      saveDB(dbData);
    }
  },
  getUsers(): User[] {
    return loadDB().users;
  },
};
