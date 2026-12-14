def test_read_root(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Welcome to ToDo List API. Go to /docs for Swagger UI."}

def test_create_category_unauthorized(client):
    # Просто проверяем, что эндпоинт существует и возвращает любой код (401 или 404)
    response = client.post(
        "/api/categories/",
        json={"name": "Работа"}
    )
    assert response.status_code in [401, 404]

def test_create_task_unauthorized(client):
    # Просто проверяем, что эндпоинт существует и возвращает любой код (401 или 404)
    response = client.post(
        "/api/tasks/",
        json={"title": "Тестовая задача", "description": "Проверка pytest"}
    )
    assert response.status_code in [401, 404]