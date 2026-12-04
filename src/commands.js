
import { InlineKeyboard } from "grammy";

// FAST DANAT - Free Fire Shop

const RUB_PER_TJS = Number(process.env.RUB_PER_TJS || 0);

const products = [
  { id: "d110", type: "diamond", name: "110 💎", price: 9.50 },
  { id: "d310", type: "diamond", name: "310 💎", price: 28 },
  { id: "d526", type: "diamond", name: "526 💎", price: 50 },
  { id: "d1056", type: "diamond", name: "1056 💎", price: 90 },
  { id: "d2180", type: "diamond", name: "2180 💎", price: 175 },
  { id: "d5600", type: "diamond", name: "5600 💎", price: 435 },
  { id: "lite", type: "voucher", name: "Lite 🎟", price: 7.50 },
  { id: "weekly", type: "voucher", name: "Weekly 🎟", price: 18 },
  { id: "monthly", type: "voucher", name: "Monthly 🎟", price: 75 }
];

const users = new Map();

const words = {
  tj: {
    welcome: "💎 Хуш омадед ба FAST DANAT!",
    language: "🌐 Забонро интихоб кунед:",
    currency: "💱 Асъорро интихоб кунед:",
    menu: "🛍 Менюи асосӣ",
    diamonds: "💎 Алмосҳо",
    vouchers: "🎟 Ваучерҳо",
    orders: "📦 Фармоишҳои ман",
    settings: "⚙️ Танзимот",
    back: "⬅️ Бозгашт",
    choose: "Маҳсулотро интихоб кунед:",
    unavailable: "Қурби RUB ҳанӯз танзим нашудааст.",
    selected: "Шумо интихоб кардед:",
    info: "Барои харид API ва усули пардохт бояд пайваст карда шавад.",
    empty: "Ҳоло фармоише нест."
  },
  ru: {
    welcome: "💎 Добро пожаловать в FAST DANAT!",
    language: "🌐 Выберите язык:",
    currency: "💱 Выберите валюту:",
    menu: "🛍 Главное меню",
    diamonds: "💎 Алмазы",
    vouchers: "🎟 Ваучеры",
    orders: "📦 Мои заказы",
    settings: "⚙️ Настройки",
    back: "⬅️ Назад",
    choose: "Выберите товар:",
    unavailable: "Курс RUB ещё не настроен.",
    selected: "Вы выбрали:",
    info: "Для покупки необходимо подключить API и оплату.",
    empty: "Заказов пока нет."
  },
  en: {
    welcome: "💎 Welcome to FAST DANAT!",
    language: "🌐 Choose your language:",
    currency: "💱 Choose currency:",
    menu: "🛍 Main menu",
    diamonds: "💎 Diamonds",
    vouchers: "🎟 Vouchers",
    orders: "📦 My orders",
    settings: "⚙️ Settings",
    back: "⬅️ Back",
    choose: "Choose a product:",
    unavailable: "RUB exchange rate is not configured.",
    selected: "You selected:",
    info: "Payment and supplier API must be connected to complete purchases.",
    empty: "No orders yet."
  }
};

function getUser(id) {
  if (!users.has(id)) {
    users.set(id, { lang: "tj", currency: "TJS" });
  }
  return users.get(id);
}

function priceText(price, currency, t) {
  if (currency === "RUB") {
    if (!RUB_PER_TJS) return t.unavailable;
    return (price * RUB_PER_TJS).toFixed(2) + " RUB";
  }
  return price.toFixed(2) + " TJS";
}

function languageKeyboard() {
  return new InlineKeyboard()
    .text("🇹🇯 Тоҷикӣ", "lang:tj")
    .row()
    .text("🇷🇺 Русский", "lang:ru")
    .row()
    .text("🇬🇧 English", "lang:en");
}

function currencyKeyboard() {
  return new InlineKeyboard()
    .text("🇹🇯 TJS", "currency:TJS")
    .text("🇷🇺 RUB", "currency:RUB")
    .row()
    .text("⬅️", "home");
}

function mainKeyboard(t) {
  return new InlineKeyboard()
    .text(t.diamonds, "diamonds")
    .text(t.vouchers, "vouchers")
    .row()
    .text(t.orders, "orders")
    .text(t.settings, "settings");
}

function productKeyboard(type, currency, t) {
  const kb = new InlineKeyboard();

  for (const p of products.filter(x => x.type === type)) {
    kb.text(
      `${p.name} — ${priceText(p.price, currency, t)}`,
      `product:${p.id}`
    ).row();
  }

  kb.text(t.back, "home");
  return kb;
}

export function registerCommands(bot) {

  bot.command("start", async ctx => {
    const user = getUser(ctx.from.id);

    await ctx.reply(
      words[user.lang].language,
      { reply_markup: languageKeyboard() }
    );
  });

  bot.command("help", ctx =>
    ctx.reply("FAST DANAT Support")
  );

  bot.command("ping", ctx =>
    ctx.reply("FAST DANAT is online!")
  );

  bot.callbackQuery(/^lang:(tj|ru|en)$/, async ctx => {
    const user = getUser(ctx.from.id);
    user.lang = ctx.match[1];

    await ctx.answerCallbackQuery();
    await ctx.reply(
      words[user.lang].currency,
      { reply_markup: currencyKeyboard() }
    );
  });

  bot.callbackQuery(/^currency:(TJS|RUB)$/, async ctx => {
    const user = getUser(ctx.from.id);
    user.currency = ctx.match[1];

    await ctx.answerCallbackQuery();
    const t = words[user.lang];

    await ctx.reply(t.welcome, {
      reply_markup: mainKeyboard(t)
    });
  });

  bot.callbackQuery("home", async ctx => {
    const user = getUser(ctx.from.id);
    await ctx.answerCallbackQuery();

    await ctx.reply(words[user.lang].menu, {
      reply_markup: mainKeyboard(words[user.lang])
    });
  });

  bot.callbackQuery("diamonds", async ctx => {
    const user = getUser(ctx.from.id);
    const t = words[user.lang];

    await ctx.answerCallbackQuery();
    await ctx.reply(t.choose, {
      reply_markup: productKeyboard("diamond", user.currency, t)
    });
  });

  bot.callbackQuery("vouchers", async ctx => {
    const user = getUser(ctx.from.id);
    const t = words[user.lang];

    await ctx.answerCallbackQuery();
    await ctx.reply(t.choose, {
      reply_markup: productKeyboard("voucher", user.currency, t)
    });
  });

  bot.callbackQuery("settings", async ctx => {
    const user = getUser(ctx.from.id);
    await ctx.answerCallbackQuery();

    await ctx.reply(words[user.lang].language, {
      reply_markup: languageKeyboard()
    });
  });

  bot.callbackQuery("orders", async ctx => {
    const user = getUser(ctx.from.id);
    await ctx.answerCallbackQuery();
    await ctx.reply(words[user.lang].empty);
  });

  bot.callbackQuery(/^product:(.+)$/, async ctx => {
    const user = getUser(ctx.from.id);
    const t = words[user.lang];
    const item = products.find(p => p.id === ctx.match[1]);

    await ctx.answerCallbackQuery();

    if (!item) return;

    await ctx.reply(
      `${t.selected}\n${item.name}\n${priceText(item.price, user.currency, t)}\n\n${t.info}`,
      { reply_markup: new InlineKeyboard().text(t.back, "home") }
    );
  });
}
// Your bot's behaviour. Add commands here; grammY's docs (grammy.dev) cover
// keyboards, sessions, files, inline queries and everything else.

import { InlineKeyboard } from "grammy"

export function registerCommands(bot) {
  bot.command("start", (ctx) =>
    ctx.reply(`Hi ${ctx.from?.first_name ?? "there"}. I am alive and hosted on FadeHost. Send /help to see what I can do.`, {
      reply_markup: new InlineKeyboard().text("Ping me", "ping"),
    }),
  )

  bot.command("help", (ctx) =>
    ctx.reply(["Commands:", "/start  say hello", "/help   this list", "/ping   check I am awake", "/id     show chat and user ids", "", "Send me any text and I echo it back."].join("\n")),
  )

  bot.command("ping", (ctx) => ctx.reply("pong"))

  bot.command("id", (ctx) => ctx.reply(`Chat id: ${ctx.chat.id}\nYour id: ${ctx.from?.id ?? "unknown"}`))

  bot.callbackQuery("ping", (ctx) => ctx.answerCallbackQuery({ text: "pong" }))

  bot.on("message:text", (ctx) => ctx.reply(ctx.message.text))
}
