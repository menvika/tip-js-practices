# Практическая работа № 9 — отчёт

**Тема:** Создание собственного HTTP API

- ФИО: Меньшикова Виктория Даниловна
- Группа: ЭФБО-06-25
- Вариант: 8
- Node.js / npm: *указать фактические версии (`node --version`, `npm --version`)*
- Коммит сдаваемой версии: *указать*

## Цель и результат

Цель: создать HTTP API на Node.js и Express, реализовать маршруты чтения, фильтрацию задач, проверку параметров запроса и единый формат ошибок.

Реализовано: `GET /api/health`, `GET /api/categories`, `GET /api/tasks` с фильтрами `completed`, `priority`, `categoryId`, `q`, `GET /api/tasks/:id`, ответ 405 на неподдерживаемые методы, 404 для неизвестных путей и несуществующих задач, поддержка `HEAD` и `OPTIONS`, CORS-заголовки. Изменение и удаление данных в ПР9 не реализуются, данные хранятся в памяти процесса.

## Установка и запуск

Команды выполняются из папки `practice-09`:

```bash
npm ci
npm start
```

API: http://127.0.0.1:5505/api. Проверка окружения: `/api/health`.

Другой порт: `npm start -- 5515`. Режим разработки: `npm run dev`.

Если используется `.env`, запуск: `node --env-file=.env src/server.js`; обычный `npm start` файл не читает.

## Реализация

| Файл | Обязанность |
|---|---|
| `src/validation.js` | `parsePositiveId` и `parseFilters`: проверка id и query-параметров, ошибки `INVALID_QUERY`. |
| `src/task-service.js` | `selectTasks` (совместная фильтрация без изменения исходного массива) и `findTask` (поиск по полю `id`, не по индексу). |
| `src/store.js` | Собственные копии данных для каждого приложения, без открытия порта. |
| `src/routes.js` | Маршруты чтения и ответ 405 для известных путей. |
| `src/app.js` | Создание приложения и порядок middleware: CORS-заголовки и `OPTIONS` → маршруты `/api` → 404 → обработчик ошибок. |
| `src/server.js` | Разбор порта и запуск сервера. |
| `src/errors.js` | `ApiError` и единый обработчик ошибок. |

**Нормализация `false`.** Строка `'false'` в JavaScript истинна, поэтому `completed` проверяется явно: допустимы только строки `true` и `false`, они преобразуются в boolean. Любое другое значение (`0`, `True`, пустая строка) даёт 400.

**Дубликаты query.** Для каждого параметра через `getAll` проверяется, что он встречается один раз; неизвестные имена параметров тоже отклоняются, поэтому `sort=id` и повтор `q` дают 400 `INVALID_QUERY`.

**Идентификатор.** `parsePositiveId` принимает только строку вида `/^[1-9]\d*$/` и проверяет `Number.isSafeInteger`. Это отклоняет `0`, `01`, `1.5`, `1e2` и `4abc`, которые пропустил бы `parseInt`. Id задач разреженные (1, 4, 7, …), поэтому задача ищется по полю `id`.

**Порядок middleware.** Сначала выставляются CORS-заголовки и обрабатывается `OPTIONS`, затем маршруты, затем 404 для неизвестных путей и в конце обработчик ошибок с четырьмя параметрами.

## Контракт

| Метод и путь | Статус | Тело |
|---|---:|---|
| `GET /api/health` | 200 | `{ data: { status: "ok" } }` |
| `GET /api/categories` | 200 | `{ data: category[], meta: { total } }` |
| `GET /api/tasks` | 200 | `{ data: task[], meta: { total, filters } }` |
| `GET /api/tasks/:id` | 200 | `{ data: task }` |
| `HEAD` для тех же путей | как у GET | без тела |
| `OPTIONS` | 204 | без тела, CORS-заголовки |

Пример успешного ответа `GET /api/tasks?completed=false&priority=high&categoryId=2`:

```json
{ "data": [ {"id":4,...}, {"id":34,...} ],
  "meta": { "total": 2, "filters": { "completed": false, "priority": "high", "categoryId": 2, "q": "" } } }
```

Ошибки имеют вид `{ "error": { "code", "message", "details?" } }`:

| Условие | Статус | `error.code` |
|---|---:|---|
| Неверный query списка | 400 | `INVALID_QUERY` |
| Неверный id задачи | 400 | `INVALID_ID` |
| Корректный id отсутствует | 404 | `TASK_NOT_FOUND` (с `details: { id }`) |
| Неизвестный путь | 404 | `ROUTE_NOT_FOUND` |
| Другой метод на известном пути | 405 | `METHOD_NOT_ALLOWED`, заголовок `Allow: GET, HEAD, OPTIONS` |
| Неожиданное исключение | 500 | `INTERNAL_ERROR` |

`meta.total` — размер полученной выборки, а не всего хранилища: без фильтров он равен 12. Пустая выборка возвращается со статусом 200 и `data: []`, потому что список существует, просто записей нет. Граница с ПР10: в ПР9 только чтение, а создание, изменение и удаление, а также проверка существования категории при записи относятся к ПР10.

## Индивидуальный вариант

Вариант 8, ожидаемые id: 4 и 34.

| Запрос | Ожидаемые статус и данные | Фактический результат |
|---|---|---|
| `GET /api/tasks?completed=false&priority=high&categoryId=2` | 200, id 4 и 34, `meta.total` 2 | 200; получены задачи 4 и 34, `meta.total` 2, `meta.filters` `{completed:false, priority:"high", categoryId:2, q:""}`. |
| `GET /api/tasks?completed=false&priority=high&categoryId=2&sort=id` | 400 `INVALID_QUERY` | 400 `INVALID_QUERY`, сообщение «Неизвестный параметр: sort.». |
| `GET /api/tasks/4` | 200, задача с id 4 | 200, `{"data":{"id":4,"title":"Подготовить модель задач","completed":false,"priority":"high","categoryId":2}}`. |
| `GET /api/tasks/2` | 404 `TASK_NOT_FOUND` | 404 `TASK_NOT_FOUND`, `details: { id: 2 }`: id 2 отсутствует среди разреженных id. |

## Автоматические проверки

```bash
npm run check:unit
npm run check:api
npm test
```

| Набор | Успешно | Неуспешно | Примечание |
|---|---|---|---|
| Модульные | 38 | 0 | ниже |

```bash 
viktoriamensikova@MacBook-Pro-Viktoria practice-09 % npm run check:unit
> tip-practice-09@1.0.0 check:unit
> node --test checks/unit.test.js

✔ id принимает 1 (1.365616ms)
✔ id принимает 4 (0.137006ms)
✔ id принимает 9007199254740991 (0.107174ms)
✔ id отклоняет "" (0.208636ms)
✔ id отклоняет "0" (0.138904ms)
✔ id отклоняет "-1" (0.104575ms)
✔ id отклоняет "01" (0.093419ms)
✔ id отклоняет "1.5" (0.089988ms)
✔ id отклоняет "1e2" (0.181423ms)
✔ id отклоняет "4abc" (0.234689ms)
✔ id отклоняет " 4 " (0.133801ms)
✔ id отклоняет "9007199254740992" (0.947407ms)
✔ Пустой запрос возвращает все значения по умолчанию (0.867294ms)
✔ Нормализация false, категории и пробелов поиска (0.140969ms)
✔ true преобразуется в boolean (0.107304ms)
✔ INVALID_QUERY: unknown=1 (0.404041ms)
✔ INVALID_QUERY: q=a&q=b (0.091186ms)
✔ INVALID_QUERY: completed=false&completed=true (0.086586ms)
✔ INVALID_QUERY: priority=low&priority=high (0.067701ms)
✔ INVALID_QUERY: categoryId=1&categoryId=2 (0.061591ms)
✔ INVALID_QUERY: completed= (0.079106ms)
✔ INVALID_QUERY: completed=0 (0.077256ms)
✔ INVALID_QUERY: completed=False (0.066137ms)
✔ INVALID_QUERY: priority= (0.073007ms)
✔ INVALID_QUERY: priority=HIGH (0.065323ms)
✔ INVALID_QUERY: categoryId=0 (0.078942ms)
✔ INVALID_QUERY: categoryId=01 (0.071536ms)
✔ INVALID_QUERY: categoryId=2abc (0.061753ms)
✔ INVALID_QUERY: categoryId=9007199254740992 (0.06492ms)
✔ INVALID_QUERY: q=яяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяя (0.068668ms)
✔ Граница q: 100 после trim и пустая строка разрешены (0.111845ms)
✔ Неизвестная положительная категория допустима как фильтр (0.06912ms)
✔ Фильтры отсутствуют: все задачи без мутации исходных данных (0.195207ms)
✔ AND: false, high, категория 2 (0.118025ms)
✔ Поиск без учёта регистра и без изменения порядка (0.265704ms)
✔ Пустая выборка — массив, не ошибка (0.077462ms)
✔ Поиск по id, отсутствующая задача и разреженные id (0.113242ms)
✔ Логика работает с другим массивом, без жёстко заданных id (0.119116ms)
ℹ tests 38
ℹ suites 0
ℹ pass 38
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 126.673756
viktoriamensikova@MacBook-Pro-Viktoria practice-09 % 
``` 
| HTTP | 52 | 0 | ниже |
```text
viktoriamensikova@MacBook-Pro-Viktoria practice-09 % npm run check:api

> tip-practice-09@1.0.0 check:api
> node --test checks/api.test.js

✔ Health: 200 и согласованный JSON (51.175397ms)
✔ Категории: исходные данные и total (3.477102ms)
✔ Задачи: исходный массив, total и нормализованные filters (2.824135ms)
✔ Выборка completed=false (3.321954ms)
✔ Выборка completed=true (2.579424ms)
✔ Выборка priority=high (6.124387ms)
✔ Выборка priority=medium (8.064725ms)
✔ Выборка priority=low (2.148808ms)
✔ Выборка categoryId=1 (2.789532ms)
✔ Выборка categoryId=2 (3.929692ms)
✔ Выборка q=%20%20%D0%9F%D0%A0%D0%9E%D0%92%D0%95%D0%A0%20%20 (2.884926ms)
✔ Выборка completed=false&priority=high&categoryId=2 (1.916205ms)
✔ Выборка categoryId=999 (1.450614ms)
✔ Выборка q=not-found-xyz (1.739673ms)
✔ Выборка q= (2.312419ms)
✔ GET одной задачи: id не равен индексу (1.963991ms)
✔ Некорректный id 0 (2.396837ms)
✔ Некорректный id 01 (2.623669ms)
✔ Некорректный id -1 (1.620205ms)
✔ Некорректный id 4abc (1.328849ms)
✔ Некорректный id 1.5 (2.126545ms)
✔ Некорректный id 1e2 (2.00295ms)
✔ Некорректный id 9007199254740992 (2.428527ms)
✔ Некорректный id %ZZ (1.700543ms)
✔ Отсутствующий id: 404 TASK_NOT_FOUND с details.id (1.65875ms)
✔ HTTP INVALID_QUERY completed=0 (2.739908ms)
✔ HTTP INVALID_QUERY completed= (2.214837ms)
✔ HTTP INVALID_QUERY priority=HIGH (1.423551ms)
✔ HTTP INVALID_QUERY categoryId=01 (2.060941ms)
✔ HTTP INVALID_QUERY categoryId=2abc (4.87263ms)
✔ HTTP INVALID_QUERY q=a&q=b (2.012297ms)
✔ HTTP INVALID_QUERY priority=low&priority=high (1.443542ms)
✔ HTTP INVALID_QUERY categoryId=1&categoryId=2 (1.366827ms)
✔ HTTP INVALID_QUERY completed=false&completed=true (1.824161ms)
✔ HTTP INVALID_QUERY sort=id (1.614888ms)
✔ HTTP INVALID_QUERY q=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx (1.620342ms)
✔ HEAD /api/health: статус и заголовки без тела (6.515901ms)
✔ HEAD /api/categories: статус и заголовки без тела (2.107084ms)
✔ HEAD /api/tasks: статус и заголовки без тела (2.509287ms)
✔ HEAD /api/tasks/4: статус и заголовки без тела (2.898342ms)
✔ HEAD отсутствующей задачи: 404 без тела (2.40921ms)
✔ OPTIONS: 204 без тела и CORS чтения (2.991828ms)
✔ POST /api/tasks: 405 и Allow (4.321441ms)
✔ PATCH /api/tasks/4: 405 и Allow (1.875475ms)
✔ DELETE /api/tasks/4: 405 и Allow (2.334592ms)
✔ PUT /api/categories: 405 и Allow (2.607459ms)
✔ POST /api/health: 405 и Allow (5.654217ms)
✔ Неизвестный путь /missing (2.886455ms)
✔ Неизвестный путь /api/missing (2.005943ms)
✔ Неизвестный путь /api/tasks/4/extra (1.741277ms)
✔ Фильтрация и запрещённое удаление не изменяют исходный набор (5.144799ms)
✔ Неожиданное исключение: 500 без утечки служебного текста (6.144005ms)
ℹ tests 52
ℹ suites 0
ℹ pass 52
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 464.072358
viktoriamensikova@MacBook-Pro-Viktoria practice-09 % ``` |

Итог команд вставить из своего терминала:

```text
viktoriamensikova@MacBook-Pro-Viktoria practice-09 % npm test

> tip-practice-09@1.0.0 test
> node --test checks/*.test.js

✔ Health: 200 и согласованный JSON (52.473454ms)
✔ Категории: исходные данные и total (4.005013ms)
✔ Задачи: исходный массив, total и нормализованные filters (3.524985ms)
✔ Выборка completed=false (3.427981ms)
✔ Выборка completed=true (2.739051ms)
✔ Выборка priority=high (4.468539ms)
✔ Выборка priority=medium (3.413805ms)
✔ Выборка priority=low (12.796271ms)
✔ Выборка categoryId=1 (3.236986ms)
✔ Выборка categoryId=2 (6.735494ms)
✔ Выборка q=%20%20%D0%9F%D0%A0%D0%9E%D0%92%D0%95%D0%A0%20%20 (7.620434ms)
✔ Выборка completed=false&priority=high&categoryId=2 (2.772443ms)
✔ Выборка categoryId=999 (4.223118ms)
✔ Выборка q=not-found-xyz (2.003408ms)
✔ Выборка q= (2.68345ms)
✔ GET одной задачи: id не равен индексу (6.538383ms)
✔ Некорректный id 0 (7.780152ms)
✔ Некорректный id 01 (2.523499ms)
✔ Некорректный id -1 (6.788841ms)
✔ Некорректный id 4abc (4.869869ms)
✔ Некорректный id 1.5 (1.756336ms)
✔ Некорректный id 1e2 (4.283569ms)
✔ Некорректный id 9007199254740992 (4.088002ms)
✔ Некорректный id %ZZ (8.157079ms)
✔ Отсутствующий id: 404 TASK_NOT_FOUND с details.id (3.71185ms)
✔ HTTP INVALID_QUERY completed=0 (7.165574ms)
✔ HTTP INVALID_QUERY completed= (6.037052ms)
✔ HTTP INVALID_QUERY priority=HIGH (2.893911ms)
✔ HTTP INVALID_QUERY categoryId=01 (2.310432ms)
✔ HTTP INVALID_QUERY categoryId=2abc (3.305098ms)
✔ HTTP INVALID_QUERY q=a&q=b (11.478185ms)
✔ HTTP INVALID_QUERY priority=low&priority=high (2.84149ms)
✔ HTTP INVALID_QUERY categoryId=1&categoryId=2 (4.842992ms)
✔ HTTP INVALID_QUERY completed=false&completed=true (6.053604ms)
✔ HTTP INVALID_QUERY sort=id (1.723712ms)
✔ HTTP INVALID_QUERY q=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx (1.917905ms)
✔ HEAD /api/health: статус и заголовки без тела (8.473827ms)
✔ HEAD /api/categories: статус и заголовки без тела (2.960028ms)
✔ HEAD /api/tasks: статус и заголовки без тела (4.383263ms)
✔ HEAD /api/tasks/4: статус и заголовки без тела (5.453456ms)
✔ HEAD отсутствующей задачи: 404 без тела (6.699415ms)
✔ OPTIONS: 204 без тела и CORS чтения (3.964996ms)
✔ POST /api/tasks: 405 и Allow (4.354491ms)
✔ PATCH /api/tasks/4: 405 и Allow (4.012314ms)
✔ DELETE /api/tasks/4: 405 и Allow (2.878428ms)
✔ PUT /api/categories: 405 и Allow (3.178832ms)
✔ POST /api/health: 405 и Allow (3.409437ms)
✔ Неизвестный путь /missing (7.147705ms)
✔ Неизвестный путь /api/missing (2.225175ms)
✔ Неизвестный путь /api/tasks/4/extra (2.15966ms)
✔ Фильтрация и запрещённое удаление не изменяют исходный набор (6.505577ms)
✔ Неожиданное исключение: 500 без утечки служебного текста (6.060373ms)
✔ id принимает 1 (1.409129ms)
✔ id принимает 4 (0.166832ms)
✔ id принимает 9007199254740991 (0.113326ms)
✔ id отклоняет "" (0.130401ms)
✔ id отклоняет "0" (0.112253ms)
✔ id отклоняет "-1" (0.109915ms)
✔ id отклоняет "01" (0.093511ms)
✔ id отклоняет "1.5" (0.095083ms)
✔ id отклоняет "1e2" (0.131027ms)
✔ id отклоняет "4abc" (0.354784ms)
✔ id отклоняет " 4 " (1.152421ms)
✔ id отклоняет "9007199254740992" (0.086981ms)
✔ Пустой запрос возвращает все значения по умолчанию (0.841126ms)
✔ Нормализация false, категории и пробелов поиска (0.152182ms)
✔ true преобразуется в boolean (0.170375ms)
✔ INVALID_QUERY: unknown=1 (0.4399ms)
✔ INVALID_QUERY: q=a&q=b (0.098112ms)
✔ INVALID_QUERY: completed=false&completed=true (0.089602ms)
✔ INVALID_QUERY: priority=low&priority=high (0.069511ms)
✔ INVALID_QUERY: categoryId=1&categoryId=2 (0.062733ms)
✔ INVALID_QUERY: completed= (0.079713ms)
✔ INVALID_QUERY: completed=0 (0.077379ms)
✔ INVALID_QUERY: completed=False (0.061755ms)
✔ INVALID_QUERY: priority= (0.075052ms)
✔ INVALID_QUERY: priority=HIGH (0.06653ms)
✔ INVALID_QUERY: categoryId=0 (0.075794ms)
✔ INVALID_QUERY: categoryId=01 (0.070527ms)
✔ INVALID_QUERY: categoryId=2abc (0.062218ms)
✔ INVALID_QUERY: categoryId=9007199254740992 (0.060553ms)
✔ INVALID_QUERY: q=яяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяяя (0.069449ms)
✔ Граница q: 100 после trim и пустая строка разрешены (0.116887ms)
✔ Неизвестная положительная категория допустима как фильтр (0.070721ms)
✔ Фильтры отсутствуют: все задачи без мутации исходных данных (0.209586ms)
✔ AND: false, high, категория 2 (0.122857ms)
✔ Поиск без учёта регистра и без изменения порядка (0.270597ms)
✔ Пустая выборка — массив, не ошибка (0.083495ms)
✔ Поиск по id, отсутствующая задача и разреженные id (0.111601ms)
✔ Логика работает с другим массивом, без жёстко заданных id (0.124161ms)
ℹ tests 90
ℹ suites 0
ℹ pass 90
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 477.78066
viktoriamensikova@MacBook-Pro-Viktoria practice-09 % 
```

## Ручной протокол

Запросы выполнить, например, через `curl -i` или браузер, фактический результат записать.

Запросы выполнить, например, через `curl -i` или браузер, фактический результат записать.

| № | Действие | Ожидаемый результат | Фактический результат |
|---:|---|---|---|
| 1 | GET health | 200, статус `ok`. | 200, `{"data":{"status":"ok"}}`. |
| 2 | GET categories | 200, три категории. | 200, три категории: Учёба, Проект, Организация; `meta.total` 3. |
| 3 | GET tasks | 200, 12 задач, фильтры по умолчанию. | 200, 12 задач, `meta.total` 12, фильтры по умолчанию (`null`, `null`, `null`, `""`). |
| 4 | Запрос своего варианта | id 4 и 34, `meta.total` 2. | 200, id 4 и 34, `meta.total` 2. |
| 5 | Поиск без совпадений | 200, пустой массив, total 0. | Запрос `?q=zzzz`: 200, `data: []`, `meta.total` 0. |
| 6 | GET tasks/4 | Именно задача с id 4. | 200, задача с id 4 («Подготовить модель задач»). |
| 7 | GET tasks/2 и tasks/4abc | Соответственно 404 и 400, разные коды. | `tasks/2` → 404 `TASK_NOT_FOUND`; `tasks/4abc` → 400 `INVALID_ID`. |
| 8 | Неизвестный и повторяющийся query | 400 INVALID_QUERY. | `sort=id` → 400 `INVALID_QUERY` («Неизвестный параметр: sort.»). Повторяющийся параметр проверен автотестами (`q=a&q=b` и др.). |
| 9 | POST tasks | 405, Allow; число задач не меняется. | 405 `METHOD_NOT_ALLOWED`, заголовок `Allow: GET, HEAD, OPTIONS`. Неизменность набора подтверждена автотестом. |
| 10 | GET неизвестного пути | 404 ROUTE_NOT_FOUND в JSON. | `/api/nothing` → 404 `ROUTE_NOT_FOUND` в JSON. |
| 11 | HEAD tasks | 200, JSON-заголовки, без тела. | `curl -I`: 200, `Content-Type: application/json; charset=utf-8`, `Content-Length: 1429`, тело отсутствует. |
| 12 | OPTIONS tasks | 204, CORS, без тела. | 204 No Content, CORS-заголовки, без тела. |
| 13 | Остановить и запустить сервер заново | Исходные данные доступны снова. | не ввыполнялось |

## Исправленный дефект

дефектов не было

## Контрольные вопросы

1. **Чем JavaScript в Node.js отличается от браузерного?** Node.js исполняет JavaScript вне браузера и даёт доступ к серверным возможностям (сеть, файлы, процессы), но не к DOM и `window`.
2. **Что определяет выбор маршрута?** HTTP-метод и путь. Query-параметры маршрут не выбирают.
3. **Чем `req.params` отличается от query-параметров?** `req.params` содержит значения из пути (`/tasks/:id`), а query — параметры после `?`.
4. **Почему `'false'` требует явного преобразования?** Любая непустая строка в JavaScript истинна, включая `'false'`.
5. **Зачем проверять весь id и `Number.isSafeInteger`?** Чтобы отклонить `4abc`, `01`, `1.5` и слишком большие числа, которые `parseInt` или `Number` могут принять или исказить.
6. **Почему пустая выборка даёт 200, а отсутствующая задача 404?** Список существует, просто ничего не подошло под фильтры, а конкретный ресурс с таким id отсутствует.
7. **Чем `TASK_NOT_FOUND` отличается от `ROUTE_NOT_FOUND`?** Первый означает, что задачи с корректным id нет, второй, что такого маршрута нет.
8. **Чем 405 отличается от 404 и зачем `Allow`?** 405 значит, что путь существует, но метод не поддерживается. `Allow` перечисляет разрешённые методы.
9. **Что значит `meta.total` при фильтрах?** Количество записей в текущей выборке.
10. **Как порядок middleware влияет на результат?** Запрос проходит middleware по порядку: например, 404 должен стоять после маршрутов, а обработчик ошибок после всего.
11. **Почему у обработчика ошибок четыре параметра?** По числу параметров Express отличает его от обычного middleware.
12. **Зачем фабрика приложения отделена от открытия порта?** `createApp()` можно создавать в тестах без занятия порта и проверять независимо.
13. **Какие данные можно отправлять клиенту при внутренней ошибке?** Только безопасное сообщение и код без стека вызовов и внутренних данных.
14. **Почему CORS не авторизация?** CORS только определяет, может ли браузерный код чужого источника читать ответ. Прямые запросы и другие клиенты он не ограничивает.
15. **Что изменится в ПР10?** Появятся создание, изменение и удаление задач (POST, PATCH, DELETE), разбор JSON-тела, проверка данных при записи, расширится список разрешённых методов и появится сброс учебных данных.

## Вывод

Реализовано Express API для чтения задач и категорий: фильтрация, проверка параметров, единый формат ошибок, методы HEAD и OPTIONS, CORS. Корректность подтверждается автоматическими и ручными проверками (результаты вставить выше). Ограничения: только чтение, данные в памяти процесса, изменения появятся в ПР10.
