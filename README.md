# SEO Description Generator

NestJS API для генерации SEO-описания товара через Flowise Prediction API.

## Быстрый старт без Flowise

Этот режим нужен, чтобы проверяющий мог сразу увидеть рабочий API без Flowise, LLM-ключей и дополнительной настройки.

Требования:

- Node.js 20+
- npm

Команда:

```bash
npm run demo
```

Она сама:

- поставит зависимости, если нет `node_modules`;
- соберет проект;
- включит `FLOWISE_MOCK=true`;
- поднимет сервер;
- покажет ссылку на Swagger.

После запуска открой:

```text
http://localhost:3000/docs
```

В Swagger:

1. Открой `POST /api/generate-seo`
2. Нажми `Try it out`
3. Вставь пример:

```json
{
  "product_name": "Кроссовки Nike Air Max",
  "category": "Обувь",
  "keywords": ["кроссовки", "nike", "мужская обувь"]
}
```

4. Нажми `Execute`

В ответе должны прийти SSE-события `start` и `done`.

Если нужно запустить вручную:

```bash
npm install
cp .env.example .env
npm run start:dev
```

Для Windows PowerShell вместо `cp`:

```powershell
Copy-Item .env.example .env
```

## Что внутри

- `POST /api/generate-seo`
- SSE-ответ: `start`, опциональные `chunk`, финальные `done` или `error`
- DTO-валидация входных данных
- mock-режим без Flowise для быстрой проверки
- проверка env при старте приложения
- проверка JSON-контракта ответа LLM
- SEO-лимиты для `title`, `meta_description`, `bullets`
- Swagger UI на `/docs`
- unit- и e2e-тесты

## Запуск с Flowise

```env
PORT=3000
FLOWISE_BASE_URL=http://localhost:3000
FLOWISE_CHATFLOW_ID=your-chatflow-id
FLOWISE_API_KEY=
FLOWISE_TIMEOUT_MS=30000
FLOWISE_STREAMING=false
FLOWISE_MOCK=false
```

Если `FLOWISE_MOCK=false`, приложение требует `FLOWISE_CHATFLOW_ID` уже при старте. Так ошибка конфигурации находится сразу, а не во время первого запроса.

`FLOWISE_STREAMING=false` выбран по умолчанию намеренно: для structured JSON надежнее сначала получить полный ответ от Flowise, проверить контракт и только потом отдать финальный `done`. Если включить `FLOWISE_STREAMING=true`, backend будет прокидывать `chunk`-события и все равно проверит финальный JSON перед `done`.

## Пример запроса

```bash
curl -N -X POST http://localhost:3000/api/generate-seo \
  -H "Content-Type: application/json" \
  -d '{
    "product_name": "Кроссовки Nike Air Max",
    "category": "Обувь",
    "keywords": ["кроссовки", "nike", "мужская обувь"]
  }'
```

`keywords` можно передать массивом или строкой через запятую:

```json
{
  "product_name": "Кроссовки Nike Air Max",
  "category": "Обувь",
  "keywords": "кроссовки, nike, мужская обувь"
}
```

## SSE-ответ

Успешный ответ:

```text
event: start
data: {"ok":true}

event: done
data: {"title":"...","meta_description":"...","h1":"...","description":"...","bullets":["..."]}
```

Ошибка:

```text
event: error
data: {"code":"INVALID_LLM_JSON","status":502,"message":"LLM returned JSON that does not match the expected contract"}
```

## Flowise chatflow

Минимальная схема:

```text
Prompt Template -> LLM Chain -> Structured Output Parser
```

Prompt Template:

```text
Ты пишешь SEO-текст для карточки товара интернет-магазина.

Входные данные:
- Название товара: {product_name}
- Категория: {category}
- Ключевые слова: {keywords}

Верни только валидный JSON. Не добавляй markdown, пояснения или текст вокруг JSON.

Требования:
- title: до 60 символов, естественный коммерческий заголовок
- meta_description: до 160 символов, с пользой для пользователя
- h1: короткий заголовок страницы без переспама
- description: 1-2 абзаца, без выдуманных характеристик
- bullets: 3-5 коротких преимуществ
- язык ответа: русский

Формат:
{
  "title": "string",
  "meta_description": "string",
  "h1": "string",
  "description": "string",
  "bullets": ["string"]
}
```

Structured Output Parser schema:

```json
{
  "type": "object",
  "properties": {
    "title": { "type": "string", "maxLength": 60 },
    "meta_description": { "type": "string", "maxLength": 160 },
    "h1": { "type": "string" },
    "description": { "type": "string" },
    "bullets": {
      "type": "array",
      "items": { "type": "string" },
      "minItems": 3,
      "maxItems": 5
    }
  },
  "required": ["title", "meta_description", "h1", "description", "bullets"],
  "additionalProperties": false
}
```

Backend отправляет данные и в `question`, и в `overrideConfig.vars`. Поэтому chatflow можно настроить через prompt variables `{product_name}`, `{category}`, `{keywords}` или через Flowise runtime variables, если в конкретной версии так удобнее.

## Ошибки

Входные ошибки NestJS возвращает как обычный `400 Bad Request` до открытия SSE-потока.

Ошибки Flowise/LLM приходят как SSE `error`:

- `FLOWISE_TIMEOUT` - Flowise не ответил за `FLOWISE_TIMEOUT_MS`
- `EMPTY_LLM_RESPONSE` - модель вернула пустой ответ
- `INVALID_LLM_JSON` - ответ не парсится или не совпадает с контрактом
- `FLOWISE_REQUEST_FAILED` - Flowise вернул ошибку или недоступен
- `FLOWISE_NOT_CONFIGURED` - не задан `FLOWISE_CHATFLOW_ID`

## Почему так

- Structured Output Parser фиксирует контракт между Flowise и backend.
- Backend все равно валидирует JSON, потому что LLM может вернуть markdown, пустой текст или почти правильную структуру.
- `title <= 60` и `meta_description <= 160` взяты как практичные SEO-лимиты.
- Температуру модели лучше держать около `0.3-0.5`: текст остается живым, но риск сломать JSON ниже.
- Чанкинг входных данных здесь не нужен: это короткая карточка товара, не RAG и не обработка длинных документов.
- SSE оставлен как простой streaming-контракт. Финальный валидный объект приходит в событии `done`.

## Проверка

```bash
npm run lint
npm run build
npm test
```
