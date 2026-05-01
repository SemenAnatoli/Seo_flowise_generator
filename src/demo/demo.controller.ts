import { Controller, Get, Header } from '@nestjs/common';

@Controller()
export class DemoController {
  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  getDemoPage(): string {
    return demoPage;
  }

  @Get('health')
  getHealth(): { status: string } {
    return { status: 'ok' };
  }
}

const demoPage = String.raw`<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>SEO Description Generator</title>
    <style>
      :root {
        color-scheme: light;
        --page: #f4f6f5;
        --surface: #ffffff;
        --surface-soft: #f8faf9;
        --surface-tint: #eef5f1;
        --line: #d9e0dc;
        --line-strong: #c4cec8;
        --text: #17211d;
        --muted: #66736c;
        --primary: #14604f;
        --primary-hover: #0f4c3f;
        --primary-soft: #e2f0ec;
        --blue: #245f8f;
        --amber: #8d6312;
        --danger: #a33b32;
        --code: #101916;
        --code-text: #ddf3e9;
        --radius: 8px;
        --shadow: 0 16px 38px rgba(31, 43, 38, 0.08);
      }

      :root[data-theme="dark"] {
        color-scheme: dark;
        --page: #101514;
        --surface: #17201d;
        --surface-soft: #1d2824;
        --surface-tint: #223630;
        --line: #2c3b37;
        --line-strong: #3d504a;
        --text: #eef6f2;
        --muted: #a7b6af;
        --primary: #45b99e;
        --primary-hover: #65cab2;
        --primary-soft: #153d35;
        --blue: #83b9e2;
        --amber: #e1b963;
        --danger: #ff8e84;
        --code: #070b0a;
        --code-text: #ddf8ee;
        --shadow: 0 16px 38px rgba(0, 0, 0, 0.3);
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        min-height: 100vh;
        background: var(--page);
        color: var(--text);
        font-family:
          Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }

      a {
        color: inherit;
        text-decoration: none;
      }

      .shell {
        display: grid;
        grid-template-columns: 248px minmax(0, 1fr);
        min-height: 100vh;
      }

      .sidebar {
        display: flex;
        flex-direction: column;
        gap: 28px;
        border-right: 1px solid var(--line);
        background: var(--surface-soft);
        padding: 22px 18px;
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .mark {
        display: grid;
        width: 38px;
        height: 38px;
        place-items: center;
        border-radius: var(--radius);
        background: var(--primary);
        color: #fff;
        font-weight: 850;
      }

      .brand-title {
        margin: 0;
        font-size: 16px;
        font-weight: 800;
        line-height: 1.2;
      }

      .brand-subtitle {
        margin: 3px 0 0;
        color: var(--muted);
        font-size: 12px;
      }

      .nav {
        display: grid;
        gap: 8px;
      }

      .nav-item {
        display: flex;
        align-items: center;
        min-height: 38px;
        border-radius: var(--radius);
        padding: 0 12px;
        color: var(--text);
        font-size: 14px;
        font-weight: 700;
      }

      a.nav-item:hover,
      button.nav-item:hover {
        background: var(--surface-tint);
      }

      .nav-item.is-active {
        background: var(--primary-soft);
        color: var(--primary);
      }

      .nav-item.is-link {
        border: 1px solid var(--line);
        background: var(--surface);
      }

      .theme-toggle {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        width: 100%;
        min-height: 38px;
        border: 1px solid var(--line);
        border-radius: var(--radius);
        background: var(--surface);
        color: var(--text);
        padding: 0 12px;
        font-size: 14px;
        font-weight: 700;
      }

      .theme-icon {
        display: grid;
        width: 24px;
        height: 24px;
        place-items: center;
      }

      .theme-icon svg {
        width: 20px;
        height: 20px;
        stroke: currentColor;
      }

      .theme-label {
        color: var(--text);
        font-size: 14px;
        font-weight: 700;
      }

      .note {
        margin-top: auto;
        border: 1px solid #dcc68f;
        border-radius: var(--radius);
        background: #fff8e6;
        padding: 12px;
        color: #684b0d;
        font-size: 13px;
        line-height: 1.4;
      }

      .note strong {
        display: block;
        margin-bottom: 5px;
        color: #573f0b;
      }

      .main {
        min-width: 0;
        padding: 22px;
      }

      .topline {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 18px;
      }

      .eyebrow {
        display: inline-flex;
        align-items: center;
        min-height: 28px;
        border: 1px solid #cfd8d2;
        border-radius: 999px;
        background: var(--surface);
        color: var(--muted);
        padding: 0 10px;
        font-size: 13px;
        font-weight: 750;
      }

      h1 {
        margin: 10px 0 8px;
        font-size: clamp(28px, 4vw, 42px);
        line-height: 1.04;
        letter-spacing: 0;
      }

      .lead {
        margin: 0;
        max-width: 760px;
        color: var(--muted);
        font-size: 16px;
        line-height: 1.5;
      }

      .status {
        display: inline-flex;
        align-items: center;
        min-height: 34px;
        white-space: nowrap;
        border: 1px solid var(--line);
        border-radius: 999px;
        background: var(--surface);
        color: var(--muted);
        padding: 0 12px;
        font-size: 13px;
        font-weight: 750;
      }

      .status.is-working {
        border-color: #c7d6e3;
        color: var(--blue);
      }

      .status.is-error {
        border-color: #ecc3bd;
        color: var(--danger);
      }

      .workspace {
        display: grid;
        grid-template-columns: minmax(360px, 0.92fr) minmax(420px, 1.08fr);
        gap: 18px;
        align-items: start;
      }

      .panel {
        border: 1px solid var(--line);
        border-radius: var(--radius);
        background: var(--surface);
        box-shadow: var(--shadow);
        overflow: hidden;
      }

      .panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        min-height: 58px;
        border-bottom: 1px solid var(--line);
        background: var(--surface-soft);
        padding: 14px 16px;
      }

      .panel-title {
        margin: 0;
        font-size: 16px;
        font-weight: 850;
      }

      .panel-caption {
        margin: 3px 0 0;
        color: var(--muted);
        font-size: 12px;
      }

      form {
        display: grid;
        gap: 15px;
        padding: 16px;
      }

      label {
        display: grid;
        gap: 7px;
        color: var(--text);
        font-size: 13px;
        font-weight: 800;
      }

      input,
      textarea {
        width: 100%;
        border: 1px solid #cdd6cf;
        border-radius: var(--radius);
        background: var(--surface);
        color: var(--text);
        font: inherit;
        font-size: 15px;
        line-height: 1.4;
        outline: none;
        padding: 12px 13px;
      }

      textarea {
        min-height: 114px;
        resize: vertical;
      }

      input:focus,
      textarea:focus {
        border-color: var(--primary);
        box-shadow: 0 0 0 3px rgba(20, 96, 79, 0.14);
      }

      .actions {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }

      button {
        min-height: 42px;
        border: 1px solid transparent;
        border-radius: var(--radius);
        font: inherit;
        font-size: 14px;
        font-weight: 800;
        cursor: pointer;
        padding: 0 15px;
      }

      button:disabled {
        cursor: progress;
        opacity: 0.72;
      }

      .btn-primary {
        background: var(--primary);
        color: #fff;
      }

      .btn-primary:hover:not(:disabled) {
        background: var(--primary-hover);
      }

      .btn-secondary {
        border-color: var(--line-strong);
        background: var(--surface);
        color: var(--text);
      }

      .btn-secondary:hover:not(:disabled) {
        background: var(--surface-soft);
      }

      .pipeline {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
        border-top: 1px solid var(--line);
        background: var(--surface-soft);
        padding: 14px 16px;
      }

      .step {
        min-height: 62px;
        border-radius: var(--radius);
        background: var(--surface-tint);
        color: var(--text);
        padding: 10px;
        font-size: 13px;
        font-weight: 800;
        line-height: 1.35;
      }

      .output {
        display: grid;
        gap: 14px;
      }

      .json-value {
        margin: 0;
        min-height: 318px;
        max-height: 420px;
        overflow: auto;
        padding: 14px;
        background: var(--code);
        color: var(--code-text);
        font-family:
          "JetBrains Mono", "Fira Code", Consolas, "Liberation Mono", monospace;
        font-size: 13px;
        line-height: 1.55;
        white-space: pre-wrap;
      }

      .json-value.is-empty {
        display: grid;
        place-items: center;
        background: var(--surface-soft);
        color: var(--muted);
        font-family:
          Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }

      .copy-json {
        min-height: 34px;
        border-color: var(--line-strong);
        background: var(--surface);
        color: var(--text);
        padding: 0 12px;
      }

      .copy-json:disabled {
        cursor: default;
        opacity: 0.48;
      }

      .result-grid {
        display: none;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }

      .result-grid.is-visible {
        display: grid;
      }

      .field {
        border: 1px solid var(--line);
        border-radius: var(--radius);
        background: var(--surface);
        overflow: hidden;
      }

      .field.is-wide {
        grid-column: 1 / -1;
      }

      .field-name {
        margin: 0;
        border-bottom: 1px solid var(--line);
        background: var(--surface-soft);
        color: var(--muted);
        padding: 10px 12px;
        font-size: 12px;
        font-weight: 850;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }

      .field-value {
        margin: 0;
        color: var(--text);
        padding: 12px;
        font-size: 14px;
        line-height: 1.55;
        white-space: pre-wrap;
      }

      .bullets {
        display: grid;
        gap: 8px;
        margin: 0;
        padding: 12px 12px 12px 30px;
      }

      .bullets li {
        line-height: 1.45;
      }

      .empty,
      .error {
        border-radius: var(--radius);
        padding: 14px;
        line-height: 1.45;
      }

      .empty {
        border: 1px dashed #cbd3cd;
        background: var(--surface-soft);
        color: var(--muted);
      }

      .error {
        display: none;
        border: 1px solid #efc7c1;
        background: #fff7f6;
        color: var(--danger);
      }

      .error.is-visible {
        display: block;
      }

      @media (max-width: 1100px) {
        .shell {
          grid-template-columns: 1fr;
        }

        .sidebar {
          position: static;
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
          border-right: 0;
          border-bottom: 1px solid var(--line);
        }

        .note {
          margin-top: 0;
        }
      }

      @media (max-width: 920px) {
        .workspace {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 640px) {
        .main {
          padding: 14px;
        }

        .sidebar {
          align-items: flex-start;
          flex-direction: column;
          gap: 12px;
        }

        .topline,
        .panel-header {
          align-items: flex-start;
          flex-direction: column;
        }

        .pipeline,
        .result-grid {
          grid-template-columns: 1fr;
        }
      }
    </style>
  </head>
  <body>
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="mark" aria-hidden="true">SEO</div>
          <div>
            <p class="brand-title">SEO Description Generator</p>
            <p class="brand-subtitle">NestJS + Flowise</p>
          </div>
        </div>
        <nav class="nav" aria-label="Навигация">
          <a class="nav-item is-active" href="#generator">Generator</a>
          <a class="nav-item is-link" href="/docs" target="_blank" rel="noreferrer">API Docs</a>
          <button id="themeToggle" class="theme-toggle" type="button" aria-label="Переключить тему">
            <span id="themeLabel" class="theme-label">Dark mode</span>
            <span class="theme-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 18h6" />
                <path d="M10 22h4" />
                <path d="M8.5 14.5A6 6 0 1 1 15.5 14.5c-.9.6-1.5 1.6-1.5 2.5h-4c0-.9-.6-1.9-1.5-2.5Z" />
              </svg>
            </span>
          </button>
        </nav>
        <div class="note">
          <strong>LLM</strong>
          Для продакшена подключить Flowise/LLM в переменных окружения. Обратитесь к разработчику.
        </div>
      </aside>

      <main class="main">
        <header class="topline">
          <div>
            <span class="eyebrow">Рабочая версия</span>
            <h1>Генератор SEO-описания товара</h1>
            <p class="lead">
              Рабочий API-интерфейс: ввод товара, генерация SEO-полей, проверенный JSON-контракт
              и SSE-поток ответа.
            </p>
          </div>
          <span id="status" class="status">Готов к запросу</span>
        </header>

        <section id="generator" class="workspace">
          <section class="panel" aria-label="Форма генерации SEO">
            <div class="panel-header">
              <div>
                <h2 class="panel-title">Товарные данные для prompt variables</h2>
              </div>
            </div>

            <form id="seoForm">
              <label>
                Название товара
                <input id="productName" name="product_name" maxlength="120" required />
              </label>

              <label>
                Категория
                <input id="category" name="category" maxlength="80" required />
              </label>

              <label>
                Ключевые слова
                <textarea id="keywords" name="keywords" maxlength="600" required></textarea>
              </label>

              <div class="actions">
                <button id="submitBtn" class="btn-primary" type="submit">Сгенерировать</button>
                <button id="sampleBtn" class="btn-secondary" type="button">Пример</button>
                <button id="clearBtn" class="btn-secondary" type="button">Очистить</button>
              </div>
            </form>

            <div class="pipeline" aria-label="Пайплайн">
              <div class="step">1. Prompt variables</div>
              <div class="step">2. Flowise parser</div>
              <div class="step">3. Valid JSON</div>
            </div>
          </section>

          <section class="output">
            <section id="json-contract" class="panel" aria-label="JSON response">
              <div class="panel-header">
                <div>
                  <h2 class="panel-title">JSON response</h2>
                  <p class="panel-caption">Финальный контракт endpoint-а</p>
                </div>
                <button id="copyJsonBtn" class="copy-json" type="button" disabled>Копировать</button>
              </div>
              <pre id="jsonValue" class="json-value is-empty">JSON появится здесь после генерации.</pre>
            </section>

            <section class="panel" aria-label="Generated SEO fields">
              <div class="panel-header">
                <div>
                  <h2 class="panel-title">Generated SEO fields</h2>
                  <p class="panel-caption">Читабельное представление результата</p>
                </div>
              </div>
              <div style="padding: 14px;">
                <div id="errorBox" class="error"></div>
                <div id="emptyState" class="empty">Результат появится после отправки формы.</div>
                <div id="resultGrid" class="result-grid" aria-live="polite">
                  <article class="field">
                    <p class="field-name">Title</p>
                    <p id="titleValue" class="field-value"></p>
                  </article>
                  <article class="field">
                    <p class="field-name">H1</p>
                    <p id="h1Value" class="field-value"></p>
                  </article>
                  <article class="field is-wide">
                    <p class="field-name">Meta description</p>
                    <p id="metaValue" class="field-value"></p>
                  </article>
                  <article class="field is-wide">
                    <p class="field-name">Description</p>
                    <p id="descriptionValue" class="field-value"></p>
                  </article>
                  <article class="field is-wide">
                    <p class="field-name">Bullets</p>
                    <ul id="bulletsValue" class="bullets"></ul>
                  </article>
                </div>
              </div>
            </section>
          </section>
        </section>
      </main>
    </div>

    <script>
      const form = document.querySelector('#seoForm');
      const submitBtn = document.querySelector('#submitBtn');
      const sampleBtn = document.querySelector('#sampleBtn');
      const clearBtn = document.querySelector('#clearBtn');
      const copyJsonBtn = document.querySelector('#copyJsonBtn');
      const themeToggle = document.querySelector('#themeToggle');
      const themeLabel = document.querySelector('#themeLabel');
      const statusEl = document.querySelector('#status');
      const errorBox = document.querySelector('#errorBox');
      const emptyState = document.querySelector('#emptyState');
      const resultGrid = document.querySelector('#resultGrid');

      const fields = {
        productName: document.querySelector('#productName'),
        category: document.querySelector('#category'),
        keywords: document.querySelector('#keywords'),
        title: document.querySelector('#titleValue'),
        meta: document.querySelector('#metaValue'),
        h1: document.querySelector('#h1Value'),
        description: document.querySelector('#descriptionValue'),
        bullets: document.querySelector('#bulletsValue'),
        json: document.querySelector('#jsonValue'),
      };

      applyTheme(localStorage.getItem('seo-theme') || 'light');

      sampleBtn.addEventListener('click', () => {
        fields.productName.value = 'Кроссовки Nike Air Max';
        fields.category.value = 'Обувь';
        fields.keywords.value = 'кроссовки, nike, мужская обувь, спортивная обувь';
        hideError();
        setStatus('Готов к запросу');
      });

      clearBtn.addEventListener('click', () => {
        form.reset();
        clearResult();
        hideError();
        setStatus('Готов к запросу');
      });

      copyJsonBtn.addEventListener('click', async () => {
        if (!fields.json.dataset.ready) {
          return;
        }

        await navigator.clipboard.writeText(fields.json.textContent);
        copyJsonBtn.textContent = 'Скопировано';
        window.setTimeout(() => {
          copyJsonBtn.textContent = 'Копировать';
        }, 1400);
      });

      themeToggle.addEventListener('click', () => {
        const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
        localStorage.setItem('seo-theme', nextTheme);
      });

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        hideError();
        clearResult();
        setLoading(true);
        setStatus('Генерация...', 'is-working');

        try {
          const response = await fetch('/api/generate-seo', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              product_name: fields.productName.value.trim(),
              category: fields.category.value.trim(),
              keywords: fields.keywords.value,
            }),
          });

          if (!response.ok) {
            const error = await response.json().catch(() => null);
            throw new Error(error?.message || 'Запрос не прошел валидацию');
          }

          await readSseResponse(response);
        } catch (error) {
          showError(error instanceof Error ? error.message : 'Не удалось выполнить запрос');
          setStatus('Ошибка', 'is-error');
        } finally {
          setLoading(false);
        }
      });

      async function readSseResponse(response) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split(/\r?\n\r?\n/);
          buffer = parts.pop() || '';

          for (const part of parts) {
            handleEvent(parseSseEvent(part));
          }
        }

        if (buffer.trim()) {
          handleEvent(parseSseEvent(buffer));
        }
      }

      function parseSseEvent(chunk) {
        const lines = chunk.split(/\r?\n/);
        const eventLine = lines.find((line) => line.startsWith('event:'));
        const dataLine = lines.find((line) => line.startsWith('data:'));
        const event = eventLine ? eventLine.slice(6).trim() : 'message';
        const data = dataLine ? JSON.parse(dataLine.slice(5).trim()) : null;

        return { event, data };
      }

      function handleEvent(message) {
        if (message.event === 'start') {
          setStatus('Запрос отправлен', 'is-working');
          return;
        }

        if (message.event === 'chunk') {
          setStatus('Получаем ответ...', 'is-working');
          return;
        }

        if (message.event === 'done') {
          renderResult(message.data);
          setStatus('Готово');
          return;
        }

        if (message.event === 'error') {
          throw new Error(message.data?.message || 'Ошибка генерации');
        }
      }

      function renderResult(result) {
        fields.title.textContent = result.title;
        fields.meta.textContent = result.meta_description;
        fields.h1.textContent = result.h1;
        fields.description.textContent = result.description;
        fields.json.textContent = JSON.stringify(result, null, 2);
        fields.json.dataset.ready = 'true';
        fields.json.classList.remove('is-empty');
        copyJsonBtn.disabled = false;
        fields.bullets.replaceChildren(
          ...result.bullets.map((item) => {
            const li = document.createElement('li');
            li.textContent = item;
            return li;
          }),
        );

        emptyState.style.display = 'none';
        resultGrid.classList.add('is-visible');
      }

      function clearResult() {
        fields.title.textContent = '';
        fields.meta.textContent = '';
        fields.h1.textContent = '';
        fields.description.textContent = '';
        fields.json.textContent = 'JSON появится здесь после генерации.';
        delete fields.json.dataset.ready;
        fields.json.classList.add('is-empty');
        copyJsonBtn.disabled = true;
        fields.bullets.replaceChildren();
        resultGrid.classList.remove('is-visible');
        emptyState.style.display = 'block';
      }

      function showError(message) {
        errorBox.textContent = message;
        errorBox.classList.add('is-visible');
      }

      function hideError() {
        errorBox.textContent = '';
        errorBox.classList.remove('is-visible');
      }

      function setStatus(text, className) {
        statusEl.textContent = text;
        statusEl.className = 'status';
        if (className) {
          statusEl.classList.add(className);
        }
      }

      function setLoading(isLoading) {
        submitBtn.disabled = isLoading;
        submitBtn.textContent = isLoading ? 'Генерация...' : 'Сгенерировать';
      }

      function applyTheme(theme) {
        const normalizedTheme = theme === 'dark' ? 'dark' : 'light';
        document.documentElement.dataset.theme = normalizedTheme;
        themeLabel.textContent = normalizedTheme === 'dark' ? 'Light mode' : 'Dark mode';
      }

      sampleBtn.click();
    </script>
  </body>
</html>`;
