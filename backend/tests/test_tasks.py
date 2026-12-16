def test_read_root(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Welcome to ToDo List API. Go to /docs for Swagger UI."}


def test_create_category_unauthorized(client):
    response = client.post("/api/categories/", json={"name": "Работа"})
    assert response.status_code == 401


def test_create_task_unauthorized(client):
    response = client.post("/api/tasks/", json={"title": "Тестовая задача", "description": "Проверка pytest"})
    assert response.status_code == 401


def test_filter_tasks_by_multiple_categories(auth_client):
    cat1 = auth_client.post("/api/categories/", json={"name": "Работа"}).json()
    cat2 = auth_client.post("/api/categories/", json={"name": "Учёба"}).json()
    cat3 = auth_client.post("/api/categories/", json={"name": "Дом"}).json()
    assert "id" in cat1 and "id" in cat2 and "id" in cat3

    auth_client.post("/api/tasks/", json={"title": "Работа: отчёт", "category_id": cat1["id"]})
    auth_client.post("/api/tasks/", json={"title": "Учёба: лекция", "category_id": cat2["id"]})
    auth_client.post("/api/tasks/", json={"title": "Дом: уборка", "category_id": cat3["id"]})

    response = auth_client.get(f"/api/tasks/?category_id={cat1['id']}&category_id={cat2['id']}&status=false")
    assert response.status_code == 200
    titles = [t["title"] for t in response.json()]
    assert "Работа: отчёт" in titles
    assert "Учёба: лекция" in titles
    assert "Дом: уборка" not in titles