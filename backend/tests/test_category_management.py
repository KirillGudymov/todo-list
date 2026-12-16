import pytest

from test_task_auth import account


def test_category_name_unique_per_user(client):
    alice, _ = account(client, "alice@example.com")
    bob, _ = account(client, "bob@example.com")
    path = "/api/categories/"
    assert client.post(path, headers=alice, json={"name": "  Учёба "}).json()["name"] == "Учёба"
    assert client.post(path, headers=alice, json={"name": "Учёба"}).status_code == 409
    assert client.post(path, headers=bob, json={"name": "Учёба"}).status_code == 201
    assert client.post(path, headers=bob, json={"name": " "}).status_code == 422


def test_delete_owned_category_keeps_tasks(client):
    alice, _ = account(client, "alice@example.com")
    bob, _ = account(client, "bob@example.com")
    categories = "/api/categories/"
    tasks = "/api/tasks/"
    category_id = client.post(categories, headers=alice, json={"name": "Учёба"}).json()["id"]
    other_id = client.post(categories, headers=alice, json={"name": "Дом"}).json()["id"]
    expected = {}
    for category, title in [(category_id, "One"), (category_id, "Two"), (other_id, "Three")]:
        result = client.post(tasks, headers=alice, json={"title": title, "category_id": category})
        assert result.status_code == 201
        expected[result.json()["id"]] = None if category == category_id else other_id

    url = f"{categories}{category_id}"
    assert client.delete(url, headers=bob).status_code == 404
    assert client.delete(url, headers=alice).status_code == 204
    assert client.delete(url, headers=alice).status_code == 404
    assert [category["id"] for category in client.get(categories, headers=alice).json()] == [other_id]
    assert {t["id"]: t["category_id"] for t in client.get(tasks, headers=alice).json()} == expected


@pytest.mark.parametrize("field,value", [
    ("description", "Notes"),
    ("due_date", "2026-12-17T00:00:00"),
    ("category_id", None),
])
def test_task_nullable_field_can_be_cleared(client, auth_client, field, value):
    if field == "category_id":
        value = auth_client.post("/api/categories/", json={"name": "Дом"}).json()["id"]
    result = auth_client.post("/api/tasks/", json={"title": "Task", field: value})
    assert result.status_code == 201
    url = f"/api/tasks/{result.json()['id']}"

    unchanged = auth_client.put(url, json={"status": True})
    assert unchanged.status_code == 200
    assert unchanged.json()[field] == value
    cleared = auth_client.put(url, json={field: None})
    assert cleared.status_code == 200
    assert cleared.json()[field] is None
    assert cleared.json()["status"] is True
    assert auth_client.get("/api/tasks/").json()[0][field] is None
