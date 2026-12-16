# Отчёт по DevOps и командной работе

## 1. Инструменты и стек окружения
- **Контроль версий и совместная работа:** `Git`, `GitHub` (`Issues`, `Pull Requests`, ветвление от `develop`, ревью кода).
- **Контейнеризация и оркестрация:** `Docker`, `Docker Compose` (`docker-compose.yml`, отдельные `Dockerfile` для `backend` и `frontend`, именованный volume `mysql_data`, `healthcheck` для MySQL 8.0).
- **Backend:** Python, FastAPI / Uvicorn, SQLAlchemy, PyMySQL, MySQL 8.0.
- **Frontend и тестирование:** React, Vite, Vitest, React Testing Library, `npm ci`, `npm run build`.
- **Рабочее окружение:** Windows 10/11 (PowerShell, Docker Desktop / WSL2).

## 2. Почему выбран Docker и как устроено окружение
- **Воспроизводимость и единое окружение:** проект разрабатывался командой из 4 человек в сжатые сроки (3 спринта)[cite: 8, 9]. Docker избавляет от ручной настройки локальных версий runtime и БД на разных машинах и позволяет поднять весь стек одной командой (`docker compose up -d --build`).
- **Архитектура сервисов в `docker-compose.yml`:**
  - `db` (`todo-db`, `mysql:8.0`) — база данных на порту `3306:3306` с постоянным хранилищем в volume `mysql_data:/var/lib/mysql` и проверкой готовности (`healthcheck` через `mysqladmin ping`).
  - `backend` (`todo-backend`) — API на порту `8000:8000`, получает переменные из `.env` (`env_file`) и стартует после прохождения `healthcheck` сервисом `db` (`depends_on` с `condition: service_healthy`).
  - `frontend` (`todo-frontend`) — веб-интерфейс на порту `3000:80` (раздача сборки через `nginx`), зависит от `backend`.
- **Конфигурация:** переменные окружения задаются через `.env` на базе `.env.example` без хранения реальных секретов в репозитории.

## 3. Распределение работы через Issues и ревью PR
- Задачи декомпозировались и закреплялись за участниками через **GitHub Issues** с привязкой к спринтам и меткам (включая задачи `#71`, `#72`, `#73`, `#75`, `#81`, `#83` в Спринте 3).
- Изменения велись в отдельных ветках (например, `test/frontend-vitest`, `feature/auth-finalization`, `docs/deployment-guide`, `docs/devops-report`) и вливались через **Pull Requests** после проверки и ревью.
- **Пример взаимодействия через PR и ревью:** при совместной проверке доработок формы авторизации (`feature/auth-finalization` / `#81`) и frontend-тестов (`#83`) в ходе ревью выяснилось, что тесты опирались на старую структуру поля пароля без подтверждения пароля и клиентской валидации. После совместной проверки ветки, обновления селекторов (`getByLabelText(/^Пароль$/i)`), заполнения подтверждения пароля, отправки формы через кнопку внутри `form`, проверки ошибки API с валидным паролем и добавления теста на несовпадающие пароли без вызова API прогон тестов и сборка прошли успешно.

## 4. Результаты тестирования и сборки
- **Frontend (`Vitest` и `Vite build`):**
  - После объединения изменений авторизации и обновления `LoginPage.test.jsx` команды `npm ci`, `npm test` и `npm run build` выполнены успешно.
  - Результаты `npm test` (`vitest run`): **3 тест-файла пройдено (3)**, **10 тестов пройдено (10)** (`ProtectedRoute.test.jsx`, `TaskList.test.jsx`, `LoginPage.test.jsx`).
  - Команда `npm run build` (`vite build`) собрала production-бандл в `dist/` без ошибок.
- **Backend и интеграция:** проверена работа API, авторизации, фильтрации/сортировки задач (`#75`) и запуск связки контейнеров `db` + `backend` + `frontend` через Docker Compose.

## 5. Примеры и скриншоты
- Примеры из GitHub: задачи `#72` (`docs/deployment-guide`), `#73` (`docs/devops-report`), `#75`, `#81`, `#83` и связанные ветки/PR.
- Скриншоты:
  - Состояние контейнеров (`docker compose ps`) — `docs/images/ui/result_compose ps.png` (и/или актуальный снимок запуска).
  - Скриншоты интерфейса и запуска (`docs/images/ui/`).
  - Скриншот/вывод прохождения тестов Vitest (`npm test`) и сборки (`npm run build`).