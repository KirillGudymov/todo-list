# ToDo List

Учебное веб-приложение для личных задач. Задачи можно создавать, редактировать,
отмечать выполненными, группировать по категориям и фильтровать. Пользователи
видят свои задачи и категории после входа.

Клиент использует React и Vite, API — FastAPI, основная БД в Docker — MySQL.

## Запуск

В корне репозитория подготовьте локальный `.env` по [инструкции](docs/11_deploy.md).
Затем запустите Docker Compose и примените миграции.

```sh
docker compose up -d --build --wait
docker compose exec backend python -m alembic upgrade head
```

- [Приложение](http://127.0.0.1:3000)
- [Swagger UI](http://127.0.0.1:8000/docs)

## Проверки и документация

- Backend — `python -m pytest -q` из `backend` после установки зависимостей.
- Frontend — `npm ci`, `npm test` и `npm run build` из `frontend`.
- [Требования](docs/05_requirements.md), [архитектура](docs/report_architecture.md)
  и [результаты тестирования](docs/12_test_results.md).

В протоколе TC-29 отмечен как заблокированный. Проверка разграничения
доступа через список задач и попытку изменения чужой задачи пройдена.
