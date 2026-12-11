# Архитектура приложения «Список покупок»

Тема курсовой работы: **приложение для списка покупок с общим доступом и синхронизацией в реальном времени с использованием Node.js**.

Документ описывает структуру репозитория, используемые библиотеки, разрабатываемые компоненты и структуру роутинга.

## 1. Общая структура репозитория

Репозиторий — монорепозиторий на **npm workspaces**. Он содержит три проекта (пакета):

| Проект | Пакет (имя) | Назначение |
| --- | --- | --- |
| Основное приложение | `@shopping-list/app` | SPA-клиент: страницы, роутинг, состояние, работа с общим доступом и синхронизацией |
| Библиотека общих компонентов | `@shopping-list/shared` | Переиспользуемые UI-компоненты и тема оформления |
| Сервер реального времени | `@shopping-list/server` | Node.js-сервер синхронизации на WebSocket (`ws`) |

```
shared-shopping-list/
├── architecture.md            # этот документ
├── mvp.md                     # функциональные требования к MVP
├── README.md                  # описание проекта, запуск, скриншоты
├── package.json               # корневой пакет, npm workspaces, агрегирующие скрипты
├── .gitignore                 # node_modules/, dist/, coverage/ и пр.
├── docs/
│   └── screenshots/           # скриншоты работы приложения для README
└── packages/
    ├── shared/                # библиотека общих компонентов
    ├── server/                # сервер реального времени
    └── app/                   # основное приложение
```

Корневой `package.json` объявляет рабочие области и агрегирующие скрипты:

```json
{
  "workspaces": ["packages/shared", "packages/server", "packages/app"]
}
```

## 2. Библиотека общих компонентов (`packages/shared`)

### 2.1. Назначение

Библиотека содержит типовые UI-компоненты и токены темы, которые используются основным приложением. Компоненты написаны на TypeScript, не зависят от бизнес-логики и не знают о роутинге или состоянии приложения.

### 2.2. Структура папок и файлов

```
packages/shared/
├── package.json           # @shopping-list/shared, scripts: build/dev/lint/lint:fix/test/test:coverage
├── tsconfig.json          # сборка библиотеки (declaration, outDir: dist)
├── eslint.config.js       # ESLint 9 (flat config)
├── jest.config.js         # Jest (jsdom), сбор coverage
├── jest.setup.ts          # подключение @testing-library/jest-dom
├── babel.config.json      # транспиляция для Jest
└── src/
    ├── index.ts           # публичный API библиотеки (реэкспорт)
    ├── theme.ts           # цвета, отступы, радиусы, размеры шрифтов
    ├── types.ts           # общие типы (Size, Tone)
    ├── utils/
    │   └── initials.ts    # вспомогательные функции (getInitials)
    └── components/
        ├── Alert.tsx
        ├── Avatar.tsx
        ├── Badge.tsx
        ├── Button.tsx
        ├── Card.tsx
        ├── Checkbox.tsx
        ├── EmptyState.tsx
        ├── Input.tsx
        ├── PageHeader.tsx
        ├── Spinner.tsx
        └── *.test.tsx     # юнит-тесты компонентов
```

Публичный API формируется в `src/index.ts`:

```ts
export { Button } from './components/Button'
export type { ButtonProps, ButtonVariant } from './components/Button'
// ... остальные компоненты
export { colors, fontSizes, radius, spacing } from './theme'
export type { Size, Tone } from './types'
```

### 2.3. Компоненты библиотеки

| Компонент | Назначение |
| --- | --- |
| `Button` | Кнопка с вариантами (`primary`/`secondary`/`danger`), размерами, состоянием загрузки, `forwardRef` |
| `Input` | Текстовое поле с подписью, подсказкой и сообщением об ошибке, `forwardRef`, автоматический `id` через `useId` |
| `Checkbox` | Флажок с подписью и поддержкой зачёркивания текста |
| `Card` | Карточка-контейнер с заголовком, подзаголовком, футером |
| `Badge` | Компактный цветной маркер (тон: neutral/info/success/warning/danger) |
| `Alert` | Информационное/предупреждающее сообщение с ARIA-ролями |
| `Avatar` | Круглый аватар с инициалами (`getInitials`), размеры, тона |
| `Spinner` | Индикатор загрузки, `role="status"` |
| `EmptyState` | Заглушка «пустого состояния» с заголовком, описанием и действием |
| `PageHeader` | Заголовок страницы с подзаголовком и блоком действий |

Тема (`theme.ts`) содержит `colors`, `spacing`, `radius`, `fontSizes`; типы `Size` и `Tone` вынесены в `types.ts`.

## 3. Сервер реального времени (`packages/server`)

### 3.1. Назначение

Node.js-сервер, который хранит списки в памяти и синхронизирует изменения между подключёнными клиентами по протоколу WebSocket. Также отдаёт HTTP-эндпоинт статуса.

### 3.2. Структура папок и файлов

```
packages/server/
├── package.json           # @shopping-list/server, scripts: build/dev/start/lint/lint:fix/test/test:coverage
├── tsconfig.json          # module NodeNext, target ES2022
├── eslint.config.js
├── jest.config.js
├── babel.config.json
└── src/
    ├── index.ts           # точка входа: запуск сервера на PORT (по умолчанию 4000)
    ├── server.ts          # createRealtimeServer: HTTP + WebSocket, комнаты, broadcast
    ├── store.ts           # ShoppingListStore: хранилище списков в памяти
    ├── types.ts           # ClientMessage / ServerMessage / ShoppingList
    ├── server.test.ts     # тесты сервера (интеграционные, через WS-клиент)
    └── store.test.ts      # тесты хранилища
```

### 3.3. Модули сервера

| Модуль | Назначение |
| --- | --- |
| `store.ts` | Класс `ShoppingListStore`: создание списка, добавление/переключение/удаление товара, добавление участника, объединение присланного состояния (`mergeState`); хранит данные в `Map` |
| `server.ts` | `createRealtimeServer(store)` — HTTP-сервер со статусным эндпоинтом + `WebSocketServer`, комнаты по `listId`, broadcast обновлений и полного состояния, парсинг клиентских сообщений |
| `types.ts` | Типы сообщений протокола: `join`, `leave`, `item:add`, `item:toggle`, `item:remove`, `lists:hello`, `lists:state` и ответы `welcome`, `list:snapshot`, `list:updated`, `lists:state`, `error` |
| `index.ts` | Запуск сервера и вывод адреса |

### 3.4. Протокол обмена

Клиент → сервер: `join`, `leave`, `item:add`, `item:toggle`, `item:remove`, `lists:hello`, `lists:state`.
Сервер → клиент: `welcome`, `list:snapshot`, `list:updated`, `lists:state`, `error`.
Все сообщения — JSON. Валидация входящих сообщений выполняется функцией `parseClientMessage`.

Сообщения `lists:hello`/`lists:state` передают полный набор списков. Сервер объединяет полученное состояние с хранилищем (`mergeState`, «побеждает более свежий `updatedAt`») и рассылает актуальную версию всем подключённым клиентам — так изменения одного участника видны у всех, в том числе с других компьютеров.

## 4. Основное приложение (`packages/app`)

### 4.1. Назначение

SPA-клиент на React + Vite. Отвечает за интерфейс, навигацию, аутентификацию (демо), хранение списков и синхронизацию состояния между участниками.

### 4.2. Структура папок и файлов

```
packages/app/
├── package.json           # @shopping-list/app, scripts: build/dev/preview/lint/lint:fix/test/test:coverage
├── index.html             # HTML-шаблон Vite
├── vite.config.ts         # конфигурация Vite (порт 5173)
├── tsconfig.json          # ссылки на tsconfig.app.json и tsconfig.node.json
├── tsconfig.app.json      # конфигурация приложения (include: src)
├── tsconfig.node.json     # конфигурация для vite.config.ts
├── eslint.config.js
├── jest.config.js
├── jest.setup.ts
├── babel.config.json
└── src/
    ├── main.tsx           # монтирование React-приложения
    ├── App.tsx            # провайдеры + роутинг
    ├── index.css          # базовые стили
    ├── vite-env.d.ts
    ├── types.ts           # ShoppingItem, ShoppingList, Member, User
    ├── config/
    │   └── appConfig.ts   # ROUTES, вычисление адреса сервера синхронизации
    ├── data/
    │   └── mockData.ts    # демо-данные (текущий пользователь, списки)
    ├── utils/
    │   └── id.ts          # генерация идентификаторов
    ├── auth/
    │   ├── AuthContext.ts     # контекст и хук useAuth
    │   └── AuthProvider.tsx   # демо-вход по email
    ├── realtime/
    │   ├── RealtimeClient.ts          # локальный клиент синхронизации (BroadcastChannel)
    │   ├── WebSocketRealtimeClient.ts # сетевой клиент синхронизации (WebSocket, авто-переподключение)
    │   ├── RealtimeContext.ts         # контекст и хук useRealtime
    │   ├── RealtimeProvider.tsx       # выбор транспорта и провайдер статуса синхронизации
    │   └── SyncStatusIndicator.tsx    # индикатор статуса (использует Badge из библиотеки)
    ├── lists/
    │   ├── ListsContext.ts    # контекст, хук useLists, утилиты summarizeProgress/mergeLists
    │   └── ListsProvider.tsx  # состояние списков и операции, публикация изменений
    ├── components/
    │   ├── ProtectedRoute.tsx
    │   └── layout/
    │       ├── AppLayout.tsx  # каркас страницы (шапка + боковое меню + контент)
    │       ├── AppHeader.tsx  # шапка: логотип, индикатор синхронизации, пользователь
    │       └── SidebarNav.tsx # боковая навигация
    └── pages/
        ├── HomePage.tsx
        ├── LoginPage.tsx
        ├── ListsPage.tsx
        ├── ListDetailPage.tsx
        ├── ListMembersPage.tsx
        ├── ProfilePage.tsx
        ├── SettingsPage.tsx
        └── NotFoundPage.tsx
```

### 4.3. Компоненты приложения

| Компонент | Назначение |
| --- | --- |
| `AppLayout` | Каркас страницы: шапка, боковое меню, область контента (`Outlet`) |
| `AppHeader` | Шапка: ссылка на главную, `SyncStatusIndicator`, аватар и кнопка выхода/входа |
| `SidebarNav` | Боковая навигация по основным разделам (`NavLink`) |
| `SyncStatusIndicator` | Индикатор статуса синхронизации; использует `Badge` из `@shopping-list/shared` |
| `ProtectedRoute` | Защищённый маршрут: при отсутствии пользователя перенаправляет на `/login` |
| `AuthProvider` | Провайдер аутентификации (демо-вход по email) |
| `RealtimeProvider` | Провайдер синхронизации: статус, `clientId`, публикация/подписка |
| `ListsProvider` | Провайдер списков: состояние и операции (создание, товары, участники) |

### 4.4. Страницы

| Страница | Назначение |
| --- | --- |
| `HomePage` | Лендинг: описание, обзор списков и кнопка входа |
| `LoginPage` | Демо-вход по email (без пароля) |
| `ListsPage` | Список всех списков покупок, создание нового списка |
| `ListDetailPage` | Товары выбранного списка: добавление, отметка «куплено», удаление |
| `ListMembersPage` | Участники списка: приглашение и удаление |
| `ProfilePage` | Информация об учётной записи |
| `SettingsPage` | Настройки интерфейса и информация о синхронизации |
| `NotFoundPage` | Заглушка 404 для неизвестных маршрутов |

## 5. Структура роутинга

Роутинг реализован на `react-router-dom` (v6). Используется вложенность маршрутов и общий каркас `AppLayout`; защищённые маршруты обёрнуты в `ProtectedRoute`.

| Путь | Страница | Тип | Доступ |
| --- | --- | --- | --- |
| `/` | `HomePage` | статический | публичный |
| `/login` | `LoginPage` | статический | публичный |
| `/lists` | `ListsPage` | статический | защищённый |
| `/lists/:listId` | `ListDetailPage` | **с параметром** | защищённый |
| `/lists/:listId/members` | `ListMembersPage` | **с параметром, вложенный** | защищённый |
| `/profile` | `ProfilePage` | статический | защищённый |
| `/settings` | `SettingsPage` | статический | защищённый |
| `*` | `NotFoundPage` | вайлдкард | публичный |

Схема вложенности (`App.tsx`):

```
<Routes>
  <Route element={<AppLayout />}>                // общий каркас
    <Route index element={<HomePage />} />       // "/"
    <Route path="login" element={<LoginPage />} />// "/login"
    <Route element={<ProtectedRoute />}>         // защищённая группа
      <Route path="lists" element={<ListsPage />} />
      <Route path="lists/:listId" element={<ListDetailPage />} />
      <Route path="lists/:listId/members" element={<ListMembersPage />} />
      <Route path="profile" element={<ProfilePage />} />
      <Route path="settings" element={<SettingsPage />} />
    </Route>
    <Route path="*" element={<NotFoundPage />} /> // 404
  </Route>
</Routes>
```

Порядок провайдеров в `App.tsx`: `AuthProvider` → `RealtimeProvider` → `ListsProvider` → `BrowserRouter`.

## 6. Использование библиотеки общих компонентов основным приложением

Библиотека подключена как зависимость рабочей области в `packages/app/package.json`:

```json
"dependencies": {
  "@shopping-list/shared": "*"
}
```

Благодаря `npm workspaces` эта зависимость связывается с локальным пакетом `packages/shared`. Импорт выполняется **по имени пакета**, а не по относительному пути:

```tsx
import { Badge, Button, Card, Input, PageHeader } from '@shopping-list/shared'
import type { Tone } from '@shopping-list/shared'
```

Библиотека используется на всех страницах: `PageHeader`, `Card`, `Button`, `Input`, `Checkbox`, `Badge`, `Alert`, `Avatar`, `EmptyState`. Например, `SyncStatusIndicator` отображает компонент `Badge` из библиотеки.

В тестах приложения (`jest.config.js`) библиотека подменяется на исходники через `moduleNameMapper`, чтобы не требовалась предварительная сборка:

```js
moduleNameMapper: {
  '^@shopping-list/shared$': '<rootDir>/../shared/src/index.ts'
}
```

## 7. Синхронизация в реальном времени

Синхронизация выполняется обменом полным состоянием списков. В приложении предусмотрены два взаимозаменяемых транспорта, выбор между которыми делает `RealtimeProvider`:

1. **Сетевой транспорт** — `WebSocketRealtimeClient` подключается к серверу Node.js (`packages/server`) и обменивается сообщениями `lists:hello`/`lists:state`. Даёт совместную работу нескольких участников **с разных компьютеров**. Адрес сервера вычисляется из адреса открытой страницы (`ws://<host>:4000`) и может быть переопределён переменной окружения `VITE_REALTIME_URL`. Реализовано авто-переподключение при разрыве связи.
2. **Локальный транспорт** — `RealtimeClient` на `BroadcastChannel`. Используется, когда адрес сервера недоступен (например, WebSocket не поддерживается), и синхронизирует состояние между вкладками одного браузера (статус `local`).

Оба транспорта реализуют общий интерфейс `RealtimeTransport` (`clientId`, `getStatus`, `connect`, `disconnect`, `publish`, `onMessage`, `onStatusChange`), поэтому страницы не зависят от способа связи.

Слияние входящего состояния выполняется функцией `mergeLists` по правилу «побеждает более свежая версия списка» (сравнение `updatedAt`). Сервер выполняет такое же объединение методом `mergeState`.

## 8. Используемые библиотеки

Версии — из соответствующих `package.json`. Требование: версии сторонних библиотек не ниже версий из примера лабораторной работы 4 (`lab4-react/tasks/example`).

### 8.1. Основное приложение (`@shopping-list/app`)

| Библиотека | Версия | Назначение |
| --- | --- | --- |
| `react` | ^19.3.0 | UI-библиотека |
| `react-dom` | ^19.3.0 | Рендеринг в DOM |
| `react-router-dom` | ^6.28.0 | Роутинг, вложенные и защищённые маршруты |
| `@shopping-list/shared` | `*` (workspace) | Библиотека общих компонентов |
| `vite` | ^7.1.11 | Сборка и dev-сервер |
| `@vitejs/plugin-react` | ^5.0.4 | React-плагин для Vite (Fast Refresh) |
| `typescript` | ~5.9.3 | Язык разработки |
| `jest` | ^30.2.0 | Тестовый фреймворк |
| `jest-environment-jsdom` | ^30.2.0 | DOM-окружение для тестов |
| `babel-jest` / `@babel/core` / `@babel/preset-env` / `@babel/preset-react` / `@babel/preset-typescript` | ^30.2.0 / ^7.26.0 / ^7.26.0 / ^7.26.3 / ^7.26.0 | Транспиляция TS/JSX для Jest |
| `@testing-library/react` | ^16.3.0 | Тестирование React-компонентов |
| `@testing-library/dom` | ^10.4.0 | DOM-утилиты Testing Library |
| `@testing-library/jest-dom` | ~6.9.1 | Доп. матчеры Jest |
| `@testing-library/user-event` | ^14.6.1 | Эмуляция действий пользователя |
| `eslint` | ^9.36.0 | Линтер |
| `@eslint/js` | ^9.36.0 | Базовые правила ESLint |
| `typescript-eslint` | ^8.45.0 | Правила TS для ESLint |
| `eslint-plugin-react-hooks` | ^7.1.1 | Правила хуков React |
| `eslint-plugin-import` / `eslint-plugin-react` / `eslint-plugin-react-refresh` | ^2.32.0 / ^7.37.5 / ^0.5.7 | Правила импортов, React и Fast Refresh для ESLint |
| `globals` | ^17.13.0 | Наборы глобальных переменных для ESLint |
| `identity-obj-proxy` | ^3.0.0 | Заглушка CSS-модулей в Jest |
| `@types/react` / `@types/react-dom` / `@types/jest` / `@types/node` | ^19.3.0 / ^19.3.0 / ^30.0.0 / ^26.6.4 | Типы |

### 8.2. Библиотека общих компонентов (`@shopping-list/shared`)

| Библиотека | Версия | Назначение |
| --- | --- | --- |
| `react` / `react-dom` | ^19.3.0 (peerDependencies `^19.3.0`) | Базовые зависимости компонентов |
| `typescript` | ~5.9.3 | Язык разработки, генерация `.d.ts` |
| `jest` | ^30.2.0 | Юнит-тесты компонентов |
| `jest-environment-jsdom` | ^30.2.0 | DOM-окружение |
| `@testing-library/react` | ^16.3.0 | Тестирование компонентов |
| `@testing-library/dom` | ^10.4.0 | DOM-утилиты |
| `@testing-library/jest-dom` | ~6.9.1 | Доп. матчеры |
| `@testing-library/user-event` | ^14.6.1 | Эмуляция действий пользователя |
| `babel-jest` / `@babel/*` | см. выше | Транспиляция для Jest |
| `eslint` / `@eslint/js` / `typescript-eslint` / `eslint-plugin-react-hooks` / `eslint-plugin-import` / `eslint-plugin-react` / `eslint-plugin-react-refresh` / `globals` | см. §8.1 | Линтинг |
| `@types/react` / `@types/react-dom` / `@types/jest` | см. §8.1 | Типы |

### 8.3. Сервер (`@shopping-list/server`)

| Библиотека | Версия | Назначение |
| --- | --- | --- |
| `ws` | ^8.18.0 | WebSocket-сервер реального времени |
| `tsx` | ^4.19.2 | Запуск TS-сервера в dev-режиме (`--watch`) |
| `typescript` | ~5.9.3 | Язык разработки |
| `jest` | ^30.2.0 | Тесты хранилища и сервера |
| `babel-jest` / `@babel/*` | см. выше | Транспиляция для Jest |
| `eslint` / `@eslint/js` / `typescript-eslint` / `eslint-plugin-import` / `globals` | см. §8.1 | Линтинг |
| `@types/node` | ^26.6.4 | Типы Node.js |
| `@types/ws` | ^8.5.13 | Типы `ws` |
| `@types/jest` | ^30.0.0 | Типы Jest |

## 9. Общие технические решения

- Все проекты — типа `module` (ESM), используются `import`/`export`; `require`, `module.exports` и `var` запрещены (проверяется ESLint).
- Язык — TypeScript в строгом режиме; использование `any` запрещено (правило `@typescript-eslint/no-explicit-any`).
- ESLint 9 (flat config): отступ 2 пробела, одиночные кавычки, без `;`, без множественных пустых строк.
- Стилизация приложения — inline-стили на основе токенов темы из библиотеки компонентов (без внешних UI-библиотек).
- Тесты: юнит-тесты библиотеки компонентов (coverage ≥ 90 % хотя бы у одного компонента по всем столбцам) и тесты сервера/приложения.
