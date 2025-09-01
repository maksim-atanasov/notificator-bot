import { Telegraf } from 'telegraf';
import { db } from './db/dbController';
import cron from 'node-cron';
import 'dotenv/config';

const BOT_TOKEN = process.env.BOT_TOKEN || '';
if (!BOT_TOKEN) {
  throw new Error('BOT_TOKEN не заданий!');
}

const bot = new Telegraf(BOT_TOKEN);

const today = new Date().getDay();
if (today === 0 || today === 6) {
  console.log('Сьогодні вихідний, бот не запускається ✅');
  process.exit(0);
}

bot.telegram.setMyCommands([
  { command: 'start', description: 'Запустити бота' },
]);

bot.start((ctx) => {
  const result = db.addUser({
    telegramId: ctx.from.id,
    username: ctx.from.username ?? null,
    firstName: ctx.from.first_name ?? null,
    phone: null,
  });

  if (result && process.env.ADMIN_ID) {
    bot.telegram.sendMessage(
      +process.env.ADMIN_ID,
      `Користувач "${
        ctx.from.username ? `@${ctx.from.username}` : '<username not found>'
      }" з телеграм ID ${ctx.from.id} зареєстрований!`,
    );
  }

  ctx.reply('Бот працює!');
});

// Функція розсилки
async function sendBroadcast(message: string) {
  const users = db.getUsers();
  for (const u of users) {
    try {
      await bot.telegram.sendMessage(u.telegramId, message);
    } catch (err) {
      console.error(`Не вдалося відправити юзеру ${u.telegramId}:`, err);
    }
  }
}

// Розсилка о 12:00 будні (пн=1, пт=5)
cron.schedule('46 12 * * *', () => {
  console.log('⏰ Розсилка о 12:00');
  sendBroadcast(
    'Таймер⏰: https://work.maxopen.com.ua/account/tasks/640\n\nМит☎️: https://meet.jit.si/KiberGodTeamDailyMeeting',
  );
});

// Розсилка о 12:00 будні (пн=1, пт=5)
cron.schedule('0 12 * * 1-5', () => {
  console.log('⏰ Розсилка о 12:00');
  sendBroadcast(
    'Таймер⏰: https://work.maxopen.com.ua/account/tasks/640\n\nМит☎️: https://meet.jit.si/KiberGodTeamDailyMeeting',
  );
});

// Розсилка о 16:00 будні
cron.schedule('0 16 * * 1-5', () => {
  console.log('⏰ Розсилка о 16:00');
  sendBroadcast(
    'Таймер⏰: https://work.maxopen.com.ua/account/tasks/640\n\nМит☎️: https://meet.jit.si/KiberGodTeamDailyMeeting',
  );
});

bot.launch().then(() => console.log('Бот запущений ✅'));
