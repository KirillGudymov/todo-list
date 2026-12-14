from datetime import timedelta

from jose import jwt

from app.core.config import settings
from app.core.security import create_access_token


def account(client, email):
    password = "test-password"
    registration = client.post("/api/auth/register", json={"email": email, "password": password})
    assert registration.status_code == 201
    login = client.post("/api/auth/login", data={"username": email, "password": password})
    assert login.status_code == 200
    headers = {"Authorization": "Bearer " + login.json()["access_token"]}
    profile = client.get("/api/users/me", headers=headers)
    assert profile.status_code == 200
    assert profile.json()["email"] == email
    return headers, profile.json()["id"]


def test_task_ownership(client):
    alice, alice_id = account(client, "alice@example.com")
    bob, bob_id = account(client, "bob@example.com")
    tasks = "/api/tasks/"
    for headers, owner in [(alice, alice_id), (bob, bob_id)]:
        result = client.post(tasks, headers=headers, json={"title": "Private"})
        assert result.status_code == 201
        assert result.json()["user_id"] == owner
    bob_task = client.get(tasks, headers=bob).json()[0]
    assert bob_task["user_id"] == bob_id
    url = tasks + str(bob_task["id"])
    assert [t["user_id"] for t in client.get(tasks, headers=alice).json()] == [alice_id]
    assert client.put(url, headers=alice, json={"title": "Changed"}).status_code == 404
    assert client.delete(url, headers=alice).status_code == 404
    assert client.get(tasks, headers=bob).json() == [bob_task]
    assert client.put(url, headers=bob, json={"status": True}).json()["status"] is True
    assert client.delete(url, headers=bob).status_code == 204
    assert client.get(tasks, headers=bob).json() == []


def test_category_ownership(client):
    alice, _ = account(client, "alice@example.com")
    bob, _ = account(client, "bob@example.com")
    category = client.post("/api/categories/", headers=alice, json={"name": "Private"})
    assert category.status_code == 201
    assert client.get("/api/categories/", headers=bob).json() == []
    data = {"title": "Task", "category_id": category.json()["id"]}
    assert client.post("/api/tasks/", headers=alice, json=data).status_code == 201
    assert client.post("/api/tasks/", headers=bob, json=data).status_code == 404
    task = client.post("/api/tasks/", headers=bob, json={"title": "Task"}).json()
    url = "/api/tasks/" + str(task["id"])
    assert client.put(url, headers=bob, json=data).status_code == 404
    assert client.get("/api/tasks/", headers=bob).json() == [task]


def test_task_auth_required(client):
    for method, path in [("GET", ""), ("POST", ""), ("PUT", "1"), ("DELETE", "1")]:
        response = client.request(method, "/api/tasks/" + path, json={"title": "Task"})
        assert response.status_code == 401
    account(client, "alice@example.com")
    expired = create_access_token({"sub": "alice@example.com"}, timedelta(minutes=-1))
    no_expiry = jwt.encode({"sub": "alice@example.com"}, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    for token in [expired, no_expiry, "invalid"]:
        response = client.get("/api/tasks/", headers={"Authorization": "Bearer " + token})
        assert response.status_code == 401
