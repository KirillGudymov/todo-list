# Инструкция по развёртыванию (Deployment Guide)

## Требования и зависимости
- **ОС:** Windows 10/11 (WSL2 / Docker Desktop) или Linux
- **Инструменты:** `Git`, `Docker` и `Docker Compose` (`docker compose`)
- **Для локального запуска фронтенда и тестов (вне Docker):** `Node.js` и `npm`

## Клонирование репозитория и подготовка `.env`
1. Склонируйте репозиторий и перейдите в его корень:
   ```bash
   git clone <URL_РЕПОЗИТОРИЯ>
   cd todo-list