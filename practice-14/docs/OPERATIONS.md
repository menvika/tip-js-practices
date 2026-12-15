# Эксплуатационная памятка

## Запуск

В PowerShell из папки проекта скопировать `.env.example` в `.env`, заменить `CHANGE_ME` локальным паролем и выполнить `docker compose up --build -d`. Проверить состояние через `docker compose ps`; приложение доступно на `http://127.0.0.1:4300`.

Для локального запуска Node.js выполнить `npm ci`, настроить `DATABASE_URL` и запустить `npm start`. Не хранить `.env` в Git.

## Проверка состояния

- Liveness: `GET /health/live` → `200` и `{ "status": "ok" }`.
- Readiness: `GET /health/ready` → `200` при доступной базе; иначе `503` без внутренних сведений.
- Smoke: `npm run smoke` проверяет liveness, readiness и список задач.
- Логи API: `docker compose logs --tail=50 api`. Запись запроса содержит request id; query string и тело запроса не логируются.

## Остановка

Для обычной остановки выполнить `docker compose down`. Named volume с базой сохраняется. SIGINT/SIGTERM закрывают HTTP-сервер и пул в пределах настроенного таймаута.

`docker compose down -v` удаляет данные базы; использовать только для намеренного сброса этого учебного проекта после проверки имени Compose-проекта.

## Резервирование и восстановление

Создать дамп внутри контейнера и скопировать его в текущую папку:

```powershell
docker compose exec -T db pg_dump -Fc -U tip_app -d tip_tasks -f /tmp/tip_tasks.dump
docker compose cp db:/tmp/tip_tasks.dump .\tip_tasks.dump
```

Файл дампа содержит данные, не добавлять его в репозиторий. Для проверки восстановления создать отдельную пустую базу `tip_tasks_restore` и загрузить туда дамп:

```powershell
docker compose exec -T db createdb -U tip_app tip_tasks_restore
docker compose cp .\tip_tasks.dump db:/tmp/tip_tasks.dump
docker compose exec -T db pg_restore -U tip_app -d tip_tasks_restore /tmp/tip_tasks.dump
docker compose exec -T db psql -U tip_app -d tip_tasks_restore -c "SELECT count(*) FROM public.tasks"
```

Удалять исходную базу или volume ради проверки восстановления не требуется.

## Диагностика

| Симптом                         | Проверка                                                    | Безопасное действие                                                                            |
| ------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| API не запускается              | `docker compose ps` и `docker compose logs --tail=50 api`   | Проверить имя переменной и доступность БД; не публиковать вывод `.env`.                        |
| Readiness отвечает 503          | `docker compose ps db` и `docker compose logs --tail=50 db` | Дождаться healthcheck PostgreSQL; проверить URL подключения без вывода пароля.                 |
| Порт API занят                  | Проверить `API_PORT` в локальном `.env`                     | Выбрать свободный порт, например ранее работавший 4300, затем повторить запуск.                |
| API отвечает 413                | Проверить `JSON_BODY_LIMIT_BYTES`                           | Если приложению действительно нужны большие JSON-тела, увеличить лимит в допустимом диапазоне. |
| Запросы не связываются по логам | Проверить заголовок `X-Request-Id` и событие `http_request` | Передать request id в обращение; не отправлять cookie или токены.                              |
| Smoke не подключается           | Проверить URL и опубликованный порт                         | Установить `SMOKE_BASE_URL` или `API_PORT` для адреса запущенного API.                         |

## Известные ограничения

Приложение учебное: пользовательская аутентификация и разграничение доступа не реализованы. PostgreSQL в Compose предназначен только для локальной разработки и демонстрации. Публичный reset не включается в production. В этой сборке контейнерный запуск требует установленного и доступного Docker Engine.
