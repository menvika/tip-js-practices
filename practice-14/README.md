# Практическая работа № 14

**Тема:** Подготовка релиза и итоговая демонстрация приложения

- ФИО: Меньшикова Виктория Даниловна
- Группа: ЭФБО-06-25
- Вариант: 8
- ОС: macOS, Intel (x86_64)
- Node.js: v24.21.0
- npm: 11.19.0
- PostgreSQL: 17.2
- psql: 17.2

## Цель и результат

Цель практической работы — подготовить Express API к промышленной эксплуатации (production), обеспечив его отказоустойчивость, наблюдаемость, контейнеризацию и автоматическую сборку перед релизом.

В рамках работы реализуется настройка production-конфигурации приложения, добавляются эндпоинты проверки состояния (`liveness` и `readiness`), внедряется структурированное JSON-логирование и механизм контролируемого завершения работы (`graceful shutdown`). Дополнительно настраивается оркестрация сервисов через Docker Compose, конвейер непрерывной интеграции (CI) и формируется комплект релизной документации.

В качестве основы используется готовое приложение из предыдущей практической работы. Бизнес-логика API сохраняется без изменений, а проект дополняется инфраструктурной обвязкой и инструментами для безопасного развертывания.

**Результат:** Подготовлены production-конфигурация API, состояние liveness/readiness, JSON-логи, контролируемое завершение, Docker Compose, CI и релизные документы.

## Реализация

| Область      | Результат                                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Конфигурация | Проверяются host, port, PostgreSQL URL, debug reset, среда, log level, версия и предел JSON. Reset запрещён в production. |
| Состояние    | `/health/live` не зависит от БД; `/health/ready` проверяет соединение и безопасно отвечает `503` при отказе.              |
| Логи         | JSON-события с request id, временем, путём без query-параметров и редактированием секретных ключей.                       |
| Остановка    | SIGINT/SIGTERM закрывают HTTP-сервер и пул; повторный вызов безопасен, ожидание ограничено таймаутом.                     |
| Контейнеры   | Multi-stage Dockerfile запускает API от пользователя `node`; Compose связывает API с PostgreSQL.                          |
| CI           | Workflow запускает release-check с PostgreSQL service и собирает образ.                                                   |
| Вариант 8    | Настраиваемый `JSON_BODY_LIMIT_BYTES`; слишком большое JSON-тело получает `413 PAYLOAD_TOO_LARGE`.                        |

                     |

## Запуск

Нужны Node.js 24.x, Docker Engine и Docker Compose v2. Cкопировать `.env.example` в `.env`, заменить `CHANGE_ME` локальным паролем и выполнить из папки `practice-14`:

```bash
cp .env.example .env
npm ci
npm run quality
npm run release:files
docker compose up --build -d
docker compose ps
npm run smoke
docker compose down
```

Вывод команды `npm ci`

![alt text](<Снимок экрана 2026-12-19 в 17.42.22.png>)

Вывод команды `npm run quality`

```
viktoriamensikova@MacBook-Pro-Viktoria practice-14 % npm run quality               

> tip-practice-14@1.0.0 quality
> npm run format:check && npm run lint && npm run check:markers && npm run test:coverage


> tip-practice-14@1.0.0 format:check
> prettier . --check

Checking formatting...
All matched files use Prettier code style!

> tip-practice-14@1.0.0 lint
> eslint .


> tip-practice-14@1.0.0 check:markers
> node tools/check-test-markers.mjs

Маркеры only/skip/todo не найдены.

> tip-practice-14@1.0.0 test:coverage
> node --test --experimental-test-coverage --test-coverage-include=src/**/*.js --test-coverage-exclude=src/server.js --test-coverage-exclude=src/db.js --test-coverage-lines=85 --test-coverage-functions=85 --test-coverage-branches=75 tests/unit/*.test.js tests/integration/*.test.js

{"requestId":"a9c65eb2-1e84-4d90-9c17-408c249f5d85","method":"GET","path":"/api/health","status":200,"durationMs":5.1,"timestamp":"2026-12-19T14:45:18.682Z","level":"info","event":"http_request"}
✔ health подтверждает БД и не раскрывает Express (123.764522ms)
{"requestId":"4824091b-ee68-49de-99de-3de21a875897","method":"GET","path":"/api/tasks","status":200,"durationMs":2.5,"timestamp":"2026-12-19T14:45:18.711Z","level":"info","event":"http_request"}
✔ GET списка применяет четыре фильтра (16.574616ms)
{"requestId":"83c688bb-13f7-4893-9974-2a6242bec6be","method":"GET","path":"/api/tasks/0","status":400,"durationMs":1.4,"timestamp":"2026-12-19T14:45:18.719Z","level":"info","event":"http_request"}
{"requestId":"b1b65afe-8729-4040-aa2d-f76ff1d34b39","method":"GET","path":"/api/tasks/999","status":404,"durationMs":0.4,"timestamp":"2026-12-19T14:45:18.724Z","level":"info","event":"http_request"}
{"requestId":"a307ac6c-43f6-4ec5-a09a-4aceb7643f39","method":"GET","path":"/api/tasks/4","status":200,"durationMs":1.2,"timestamp":"2026-12-19T14:45:18.728Z","level":"info","event":"http_request"}
✔ GET по id различает неверный, отсутствующий и существующий id (16.092516ms)
{"requestId":"46c53ae5-4b43-4002-a7c3-8d5157666dec","method":"POST","path":"/api/tasks","status":201,"durationMs":21.7,"timestamp":"2026-12-19T14:45:18.774Z","level":"info","event":"http_request"}
{"requestId":"b5e7ce42-dcd4-4270-a330-430893eafbd8","method":"PATCH","path":"/api/tasks/8","status":200,"durationMs":0.9,"timestamp":"2026-12-19T14:45:18.780Z","level":"info","event":"http_request"}
{"requestId":"62f03c0a-04da-4bac-a6c1-760897ece379","method":"DELETE","path":"/api/tasks/8","status":204,"durationMs":0.5,"timestamp":"2026-12-19T14:45:18.784Z","level":"info","event":"http_request"}
✔ POST → PATCH → DELETE сохраняет контракт (54.489529ms)
{"requestId":"7a9a6ec4-97bf-4317-9703-240696a5a4b7","method":"POST","path":"/api/debug/reset","status":404,"durationMs":0.4,"timestamp":"2026-12-19T14:45:18.793Z","level":"info","event":"http_request"}
{"requestId":"18aff797-cfc5-417a-a116-e639b94eb08f","method":"POST","path":"/api/debug/reset","status":200,"durationMs":0.6,"timestamp":"2026-12-19T14:45:18.797Z","level":"info","event":"http_request"}
✔ debug reset доступен только при явном включении (13.080004ms)
{"requestId":"71b7b543-79c6-48bb-a6fc-c4b64c6d1c64","method":"POST","path":"/api/tasks","status":415,"durationMs":1.3,"timestamp":"2026-12-19T14:45:18.803Z","level":"info","event":"http_request"}
{"requestId":"c9e3a7dd-c685-4455-a8e3-ed8f898c377c","method":"POST","path":"/api/tasks","status":400,"durationMs":0.4,"timestamp":"2026-12-19T14:45:18.805Z","level":"info","event":"http_request"}
{"requestId":"a827bbbd-d46d-4816-a877-33b10f623272","method":"POST","path":"/api/tasks","status":400,"durationMs":2.2,"timestamp":"2026-12-19T14:45:18.809Z","level":"info","event":"http_request"}
✔ POST отклоняет неверный media type, пустой и сломанный JSON (12.64573ms)
{"requestId":"e7fdfbc9-f35d-4eca-91ae-ced8d703bf1b","method":"POST","path":"/api/tasks","status":413,"durationMs":1.2,"timestamp":"2026-12-19T14:45:18.815Z","level":"info","event":"http_request"}
{"requestId":"1d8fcfc8-75a8-4622-92a9-10df47e11f7d","method":"GET","path":"/api/tasks","status":200,"durationMs":0.5,"timestamp":"2026-12-19T14:45:18.817Z","level":"info","event":"http_request"}
✔ вариант 8: JSON_BODY_LIMIT_BYTES возвращает 413 для слишком большого тела (8.051964ms)
{"requestId":"e57d4aa9-727f-42fd-8297-2388b12ccaa4","method":"POST","path":"/api/tasks","status":400,"durationMs":0.6,"timestamp":"2026-12-19T14:45:18.824Z","level":"info","event":"http_request"}
{"requestId":"cd2233e5-a005-44b0-9a88-421e99deed99","method":"POST","path":"/api/tasks","status":400,"durationMs":0.5,"timestamp":"2026-12-19T14:45:18.826Z","level":"info","event":"http_request"}
{"requestId":"c6acc132-9ac4-4198-88b9-61d68094aef9","method":"GET","path":"/api/tasks","status":200,"durationMs":1.1,"timestamp":"2026-12-19T14:45:18.828Z","level":"info","event":"http_request"}
✔ валидация отклоняет неизвестное поле и несуществующую категорию без изменения данных (9.827284ms)
{"requestId":"975238dc-4710-4cf9-ab8d-be326e7c5bfe","method":"PUT","path":"/api/tasks/4","status":405,"durationMs":0.8,"timestamp":"2026-12-19T14:45:18.832Z","level":"info","event":"http_request"}
✔ 405 содержит Allow, а OPTIONS возвращает CORS-заголовки (8.044867ms)
{"requestId":"a38b4d14-1554-4b91-82dd-35be15e740ec","method":"POST","path":"/api/tasks","status":400,"durationMs":0.8,"timestamp":"2026-12-19T14:45:18.840Z","level":"info","event":"http_request"}
{"requestId":"ccb45dc9-343f-4aed-ab90-b0b9f3a983a1","method":"GET","path":"/api/health","status":503,"durationMs":0.6,"timestamp":"2026-12-19T14:45:18.845Z","level":"info","event":"http_request"}
✔ SQLSTATE внешнего ключа и соединения переводятся в безопасные ошибки API (8.90522ms)
{"requestId":"277a1cb7-d99c-4c75-9576-aa7a091ef668","method":"PATCH","path":"/api/tasks/4","status":404,"durationMs":0.6,"timestamp":"2026-12-19T14:45:18.849Z","level":"info","event":"http_request"}
✔ гонка удаления между requireTask и PATCH возвращает 404 (4.398137ms)
✔ GET /health/live отвечает 200 без обращения к PostgreSQL (148.430058ms)
✔ GET /health/ready отвечает 200 и сообщает версию при доступной базе (12.330734ms)
✔ GET /health/ready отвечает 503 без внутренних деталей при отказе базы (30.108755ms)
✔ readConfig читает полную корректную конфигурацию (3.075579ms)
✔ readConfig использует безопасные значения по умолчанию (0.242881ms)
✔ readConfig отклоняет отсутствие DATABASE_URL и строку из пробелов (1.305575ms)
✔ readConfig отклоняет порт вне диапазона и нечисловой порт (0.242544ms)
✔ readConfig принимает только true или false для ENABLE_DEBUG_RESET (0.181897ms)
✔ shutdown прекращает приём запросов, закрывает pool и пишет итоговый лог (11.51908ms)
✔ повторный shutdown возвращает тот же promise и не закрывает ресурсы дважды (10.403201ms)
✔ shutdown завершается ошибкой после ограниченного таймаута (20.391607ms)
✔ logger пишет одну JSON-запись с обязательными полями (8.385463ms)
✔ logger отбрасывает события ниже настроенного уровня (0.327969ms)
✔ logger скрывает password, authorization, cookie и connectionString (0.375281ms)
✔ requestLogger возвращает X-Request-Id и фиксирует метод, путь, статус и durationMs (123.36888ms)
✔ escapeLikePattern не изменяет обычный текст (1.286559ms)
✔ SELECT без фильтров не содержит WHERE и имеет порядок (1.186139ms)
✔ SELECT нумерует все параметры в фиксированном порядке (0.732218ms)
✔ UPDATE использует фиксированный порядок независимо от JSON (0.341117ms)
✔ escapeLikePattern экранирует %, _ и обратную косую черту (0.152623ms)
✔ SELECT не помещает пользовательский q в SQL-текст (0.162471ms)
✔ UPDATE одного completed сохраняет значение false (0.190369ms)
✔ UPDATE отклоняет пустой и неизвестный набор изменений (0.630556ms)
✔ readConfig читает API_HOST и отклоняет пробельное значение (3.550557ms)
✔ readConfig применяет безопасные значения NODE_ENV, LOG_LEVEL и RELEASE_VERSION (0.244141ms)
✔ readConfig отклоняет неизвестные environment, log level и release version (5.819309ms)
✔ readConfig запрещает ENABLE_DEBUG_RESET=true в production (0.192427ms)
✔ createPostgresStore требует объект с query (3.210855ms)
✔ ping и список категорий возвращают строки драйвера (1.406676ms)
✔ getTask возвращает строку или null и параметризует id (0.830769ms)
✔ createTask оставляет completed базе и возвращает RETURNING (0.251763ms)
✔ updateTask и deleteTask обрабатывают отсутствующую строку (0.41464ms)
✔ reset выполняет COMMIT одним client и освобождает его (0.702087ms)
✔ reset при ошибке выполняет ROLLBACK, release и пробрасывает исходную ошибку (0.724186ms)
✔ parsePositiveId принимает диапазон integer PostgreSQL (1.348702ms)
✔ parsePositiveId отклоняет неоднозначные и недопустимые значения (0.169831ms)
✔ parseFilters разбирает полный набор фильтров (2.31891ms)
✔ parseFilters возвращает нейтральные значения без query (0.15826ms)
✔ parseFilters отклоняет неизвестный и повторённый параметр (0.638594ms)
✔ validateTaskInput нормализует POST без изменения исходного объекта (0.419743ms)
✔ validateTaskInput сохраняет false при частичном обновлении (0.277385ms)
✔ validateTaskInput отклоняет не-объект, массив и null (0.279844ms)
✔ validateTaskInput сообщает обязательные и неизвестные поля POST (0.229527ms)
✔ validateTaskInput отклоняет пустой PATCH и несуществующую категорию (0.251531ms)
✔ validateTaskInput проверяет границы title, priority и тип completed (0.302427ms)
```

![alt text](<Снимок экрана 2026-12-19 в 17.46.31.png>)

Вывод команды ```npm run release:files```

![alt text](<Снимок экрана 2026-12-19 в 17.48.14.png>)

Вывод команды ```docker compose up --build -d```

![alt text](<Снимок экрана 2026-12-19 в 17.58.33.png>)

![alt text](<Снимок экрана 2026-12-19 в 17.59.39.png>)

Вывод команды ```docker compose ps```

![alt text](<Снимок экрана 2026-12-19 в 18.17.56.png>)

Вывод команды ```npm run smoke```

![alt text](<Снимок экрана 2026-12-19 в 18.22.28.png>)

Вывод команды ```docker compose down```

![alt text](<Снимок экрана 2026-12-19 в 18.23.59.png>)

В `.env.example` хостовый порт задан как `4300`. Порт контейнера остаётся `5505`. Для локального запуска без Compose `npm start` также читает `API_HOST` и `API_PORT` из `.env`.

## Переменные окружения

| Переменная                                          | Назначение                                                                   |
| --------------------------------------------------- | ---------------------------------------------------------------------------- |
| `API_HOST`, `API_PORT`                              | Адрес и порт API. Для Compose `API_PORT` задаёт опубликованный порт хоста.   |
| `DATABASE_URL`                                      | Строка подключения API к PostgreSQL; содержит локальный пароль.              |
| `ENABLE_DEBUG_RESET`                                | Учебный reset; в production значение `true` запрещено.                       |
| `NODE_ENV`, `LOG_LEVEL`                             | Среда запуска и минимальный уровень JSON-логов.                              |
| `RELEASE_VERSION`                                   | Версия, возвращаемая readiness endpoint и записываемая при старте.           |
| `JSON_BODY_LIMIT_BYTES`                             | Максимальный размер JSON-тела, по умолчанию 16384 байта; диапазон 1–1048576. |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Создание локальной базы Compose. Пароль остаётся только в `.env`.            |
| `SMOKE_BASE_URL`                                    | Необязательный адрес запущенного API для `npm run smoke`.                    |

## Проверки

`npm run quality` объединяет форматирование, ESLint, отсутствие отключённых тестовых маркеров и покрытие. `npm run release:files` проверяет релизные документы. Для проверки реальной базы отдельно предусмотрены `npm run db:prepare`, `npm run test:db` и `npm run smoke`.

Проверки этой копии: `npm run quality` — успешно, 56 из 56 тестов; покрытие строк 93,94%, ветвей 88,53%, функций 94,59%. `npm run release:files` и статическая проверка `docker compose config --quiet` также прошли. Установка `npm ci` сообщила о 6 уязвимостях зависимостей (4 moderate, 1 high, 1 critical); версии стартового lock-файла не менялись.

Контейнерная проверка прошла: `docker compose up --build -d` собрал образ, оба контейнера стали healthy, `npm run smoke` завершился успешно, после чего `docker compose down` остановил стек. `npm run release:check` также прошёл на отдельной локальной PostgreSQL-базе: схема и исходные данные подготовлены, DB-тест — 1 из 1, релизные файлы проверены. GitHub Actions не запускался. В этой папке нет Git-репозитория, поэтому commit и аннотированный тег `v1.0.0` не созданы. После переноса проекта в личный Git-репозиторий проверьте workflow и создайте commit и тег.

## Контрольные вопросы

**1. Чем release candidate отличается от произвольной ветки?**

Release candidate — конкретное проверяемое состояние исходников; произвольная ветка может меняться и не иметь подтверждённого набора проверок.

**2. Зачем фиксировать `package-lock.json` в репозитории?**

`package-lock.json` фиксирует версии зависимостей, чтобы `npm ci` воспроизводил установленный набор.

**3. В чём разница между liveness и отказом базы данных?**

Liveness отвечает, работает ли HTTP-процесс; отказ БД сам по себе не означает, что процесс завис.

**4. Когда эндпоинт readiness должен возвращать статус `503`?**

Readiness возвращает `503`, когда приложение не может обслуживать запросы, например при отказе PostgreSQL или во время остановки.

**5. Зачем нужен request id в HTTP-запросах и логах?**

Request id связывает ответ клиента с записью о том же HTTP-запросе в логах.

**6. Почему нельзя логировать query-параметры и тело запроса без фильтрации?**

Query и тело могут содержать пароли, токены и персональные данные; без фильтрации они попадают в постоянные журналы.

**7. Как меняет поведение Node.js регистрация обработчика SIGTERM?**

После регистрации обработчика SIGTERM Node.js ждёт действий приложения вместо стандартного завершения; обработчик должен закрыть ресурсы.

**8. Зачем при graceful shutdown нужны идемпотентность и таймаут?**

Идемпотентность защищает от двойного закрытия, таймаут не позволяет зависшему запросу удерживать процесс бесконечно.

**9. Почему нельзя передавать секреты через `ARG` и `ENV` в Dockerfile?**

В слои образа могут попасть файлы и значения сборки; секреты через `ARG`/`ENV` Dockerfile могут сохраниться в слоях и метаданных.

**10. Чем Docker healthcheck отличается от HTTP integration-теста?**

Docker healthcheck проверяет запущенный контейнер по заданной команде; HTTP integration test проверяет контракт приложения и ответы маршрутов.

**11. Зачем использовать единую команду проверки локально и в CI?**

Единая команда локально и в CI уменьшает различия между тем, что разработчик проверил, и тем, что проверяет workflow.

**12. Почему высокий процент покрытия кода (coverage) не гарантирует отсутствие багов?**

Coverage показывает исполнение кода, но не гарантирует, что assertions обнаруживают неправильное поведение.

**13. Как named volume влияет на данные PostgreSQL при остановке контейнеров?**

Named volume сохраняет состояние PostgreSQL между остановками; `docker compose down -v` удаляет volume и данные.

**14. Почему нельзя перемещать уже опубликованный релизный тег?**

Перемещение опубликованного тега меняет смысл ссылки на уже проверенную версию; исправление выпускают новым тегом.

**15. Чем подтверждается воспроизводимость сборки и запуска проекта?**

Воспроизводимость подтверждают зафиксированные зависимости, конфигурационный шаблон, инструкции, тесты, CI и повторяемый запуск.

## Вывод

Подготовлена релизная конфигурация сквозного приложения и проверяемые сценарии для логирования, готовности, завершения и размера тела. Контейнерный запуск и внешняя публикация требуют проверки в среде Docker и личном GitHub-репозитории; эти результаты в отчёте не выдаются за выполненные.
