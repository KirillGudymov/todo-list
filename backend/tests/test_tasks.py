def test_read_root(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Welcome to ToDo List API. Go to /docs for Swagger UI."}


def test_create_category(client):
    response = client.post("/api/categories/", json={"name": "Работа"})
    assert response.status_code == 201


def test_create_task(client):
    response = client.post("/api/tasks/", json={"title": "Тестовая задача", "description": "Проверка pytest"})
    assert response.status_code == 201


def test_filter_tasks_by_multiple_categories(client):
    cat1 = client.post("/api/categories/", json={"name": "Работа"}).json()
    cat2 = client.post("/api/categories/", json={"name": "Учёба"}).json()
    cat3 = client.post("/api/categories/", json={"name": "Дом"}).json()

    client.post("/api/tasks/", json={"title": "Работа: отчёт", "category_id": cat1["id"]})
    client.post("/api/tasks/", json={"title": "Учёба: лекция", "category_id": cat2["id"]})
    client.post("/api/tasks/", json={"title": "Дом: уборка", "category_id": cat3["id"]})

    response = client.get(f"/api/tasks/?category_id={cat1['id']}&category_id={cat2['id']}&status=false")
    assert response.status_code == 200
    titles = [t["title"] for t in response.json()]
    assert "Работа: отчёт" in titles
    assert "Учёба: лекция" in titles
    assert "Дом: уборка" not in titles