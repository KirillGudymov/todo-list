import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app import database
from app.api import deps


@pytest.fixture
def client(monkeypatch):
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    # app.main creates tables on import. Bind both startup and requests to SQLite.
    monkeypatch.setattr(database, "engine", engine)
    monkeypatch.setattr(deps, "SessionLocal", sessionmaker(bind=engine))
    from app.main import app

    database.Base.metadata.create_all(engine)
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        engine.dispose()

@pytest.fixture
def auth_client(client):
    """Клиент с авторизацией: регистрирует тестового пользователя и добавляет токен."""
    email = "filter_auth@example.com"
    password = "testpassword123"
    reg = client.post("/api/auth/register", json={"email": email, "password": password})
    assert reg.status_code == 201, f"Register failed: {reg.text}"
    token = reg.json()["access_token"]
    client.headers.update({"Authorization": f"Bearer {token}"})
    return client

@pytest.fixture
def auth_client(client):
    result = client.post("/api/auth/register", json={"email": "filter@example.com", "password": "test-password"})
    assert result.status_code == 201
    client.headers["Authorization"] = "Bearer " + result.json()["access_token"]
    return client