# Сузір'я ✨

Нічне зоряне небо з 12 посланнями. Коли відкрито всі зірки, вони складаються в сузір'я-серце.

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Framer Motion · PWA

## Локальний запуск

```bash
npm i
cp .env.example .env.local   # і впиши свій код: ACCESS_CODE=1234
npm run dev                  # http://localhost:3000
```

На телефоні в тій самій Wi‑Fi мережі: `npm run dev -- -H 0.0.0.0` і відкрий `http://<IP-комп'ютера>:3000`.

## Деплой на Vercel

1. Залий репозиторій на GitHub і імпортуй його на [vercel.com/new](https://vercel.com/new).
2. **Settings → Environment Variables**: додай `ACCESS_CODE` зі своїм кодом (Production, і за бажанням Preview).
3. Зроби **Redeploy**, бо змінні підхоплюються лише під час нового деплою.

Без `ACCESS_CODE` будь-який код відхиляється.

## Де міняти тексти

Усе в **`lib/stars.ts`**:

- `STARS`: 12 зірок. Позиція `x`/`y` (у відсотках неба: x 10–90, y 15–80) належить зірці, а `emoji` і `text` — це послідовність послань: перша відкрита зірка (будь-яка) показує перше послання, друга — друге і т. д.;
- `SHOOTING_STAR`: послання падаючої зірки;
- `FINALE`: заголовок і текст фіналу.

Файл позначено `import "server-only"`. Тексти віддає лише `POST /api/stars` після правильного коду, тому їх немає ні в JS-бандлі, ні в HTML.

## Корисне

- Прогрес зберігається в `localStorage` (ключ `starry:v1`). Щоб почати з нуля, натисни «Подивитись ще раз» у фіналі або очисти дані сайту.
- Іконки PWA генеруються кодом: `app/icons/[size]/route.tsx`, `app/apple-icon.tsx`.
- Координати серця рахуються в `lib/heart.ts`.
# my-lovely-start
