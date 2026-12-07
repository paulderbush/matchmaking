# Заявки с сайта в Telegram

`telegram-worker.js` — Cloudflare Worker. Сайт отправляет заявку воркеру, воркер пересылает её в Telegram-группу. Токен бота хранится только в настройках Cloudflare, в репозитории его нет.

## Запуск

1. **Бот.** В Telegram: @BotFather → `/newbot` → скопируй токен.
2. **Группа.** Создай группу и добавь в неё своего бота (именно этого, а не только Chat id bot). Узнай ID группы, он начинается с `-`.
3. **Cloudflare.** Зарегистрируйся на cloudflare.com (бесплатно) → Workers & Pages → Create → Create Worker → дай имя (например `paradise-apply`) → Deploy → Edit code → вставь содержимое `telegram-worker.js` → Deploy.
4. **Настройки воркера** (Settings → Variables and Secrets → Add):
   - Тип **Secret**, имя `BOT_TOKEN`, значение — токен бота.
   - Тип **Text**, имя `ROUTES`, значение:
     ```
     {"https://paradisematchmaking.co.uk":"ID_ГРУППЫ","https://www.paradisematchmaking.co.uk":"ID_ГРУППЫ"}
     ```
     После изменения нажми Deploy.
5. **Адрес воркера** (вида `https://paradise-apply.<аккаунт>.workers.dev`) вставь в `index.html`:
   ```js
   const ENDPOINT = "https://paradise-apply.<аккаунт>.workers.dev";
   ```
6. Отправь тестовую заявку с сайта: сообщение должно прийти в группу.

## Второй сайт

Добавь в `ROUTES` ещё одну пару `"https://домен-второго-сайта":"ID_ЕГО_ГРУППЫ"` и укажи тот же адрес воркера в его `ENDPOINT`. Токен остаётся один.

## Безопасность

- Воркер принимает заявки только с доменов из `ROUTES`; запросы с других сайтов получают 403.
- Текст заявки экранируется, поля обрезаются по длине.
- Если токен попал в чужие руки, перевыпусти его в @BotFather (`/revoke`) и обнови `BOT_TOKEN`.
