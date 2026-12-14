from app.models.user import User
from app.models.category import Category
from app.models.task import Task
from fastapi.testclient import TestClient
from app.main import app


def test_read_root(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Welcome to ToDo List API. Go to /docs for Swagger UI."}


def test_create_category(client):
    response = client.post(
        "/api/categories/",
        json={"name": "Работа"}
    )
    # Теперь авторизация переопределена, поэтому ожидаем успех
    assert response.status_code == 201


def test_create_task(client):
    response = client.post(
        "/api/tasks/",
        json={"title": "Тестовая задача", "description": "Проверка pytest"}
    )
    assert response.status_code == 201


def test_filter_tasks_by_multiple_categories(client):
    """Фильтр по нескольким категориям: возвращаются задачи из двух выбранных, третья исключается."""
    # Создаём категории через API
    cat1_resp = client.post("/api/categories/", json={"name": "Работа"})
    cat2_resp = client.post("/api/categories/", json={"name": "Учёба"})
    cat3_resp = client.post("/api/categories/", json={"name": "Дом"})
    assert cat1_resp.status_code == 201
    assert cat2_resp.status_code == 201
    assert cat3_resp.status_code == 201
    cat1_id = cat1_resp.json()["id"]
    cat2_id = cat2_resp.json()["id"]
    cat3_id = cat3_resp.json()["id"]

    # Создаём задачи через API
    task1_resp = client.post("/api/tasks/", json={"title": "Работа: отчёт", "category_id": cat1_id, "status": False})
    task2_resp = client.post("/api/tasks/", json={"title": "Учёба: лекция", "category_id": cat2_id, "status": False})
    task3_resp = client.post("/api/tasks/", json={"title": "Дом: уборка", "category_id": cat3_id, "status": False})
    assert task1_resp.status_code == 201
    assert task2_resp.status_code == 201
    assert task3_resp.status_code == 201

    # Фильтруем по двум категориям и статусу false
    response = client.get(f"/api/tasks/?category_id={cat1_id}&category_id={cat2_id}&status=false")
    assert response.status_code == 200
    data = response.json()
    titles = [t["title"] for t in data]
    assert "Работа: отчёт" in titles
    assert "Учёба: лекция" in titles
    assert "Дом: уборка" not in titles