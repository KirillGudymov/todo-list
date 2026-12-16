import pytest
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.exc import IntegrityError
from app.database import Base
from app.models.user import User
from app.models.task import Task
from app.models.category import Category


def get_engine(db_path):
    engine = create_engine(f"sqlite:///{db_path}", connect_args={"check_same_thread": False})
    @event.listens_for(engine, "connect")
    def set_sqlite_pragma(dbapi_connection, connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()
    return engine


@pytest.fixture
def db_session(tmp_path):
    db_path = tmp_path / "test_integrity.db"
    engine = get_engine(db_path)
    Base.metadata.create_all(bind=engine)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


def test_fk_constraint_task_without_user(db_session):
    """Нельзя сохранить задачу с несуществующим user_id."""
    task = Task(title="Задача без юзера", user_id=999999)
    db_session.add(task)
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()


def test_category_delete_keeps_task(db_session, tmp_path):
    """При удалении категории задача сохраняется, category_id становится NULL."""
    user = User(email="test@example.com", hashed_password="hashed")
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    category = Category(name="Работа", user_id=user.id)
    db_session.add(category)
    db_session.commit()
    db_session.refresh(category)

    task = Task(title="Задача в категории", user_id=user.id, category_id=category.id)
    db_session.add(task)
    db_session.commit()
    db_session.refresh(task)

    db_session.delete(category)
    db_session.commit()

    # Новое подключение к той же временной БД
    engine2 = get_engine(tmp_path / "test_integrity.db")
    Session2 = sessionmaker(autocommit=False, autoflush=False, bind=engine2)
    session2 = Session2()
    saved_task = session2.query(Task).filter(Task.id == task.id).first()
    assert saved_task is not None
    assert saved_task.category_id is None
    session2.close()
    engine2.dispose()


def test_data_persistence_after_reconnect(db_session, tmp_path):
    """Данные сохраняются после повторного подключения к той же файловой БД."""
    user = User(email="persist@example.com", hashed_password="hashed")
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    task = Task(title="Сохраняемая задача", user_id=user.id)
    db_session.add(task)
    db_session.commit()
    db_session.refresh(task)
    task_id = task.id
    task_title = task.title

    db_session.close()
    engine2 = get_engine(tmp_path / "test_integrity.db")
    Session2 = sessionmaker(autocommit=False, autoflush=False, bind=engine2)
    session2 = Session2()
    saved_task = session2.query(Task).filter(Task.id == task_id).first()
    assert saved_task is not None
    assert saved_task.title == task_title
    session2.close()
    engine2.dispose()
