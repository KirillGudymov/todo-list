import os
from sqlalchemy import URL, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

def database_url() -> str:
    explicit_url = os.getenv("DATABASE_URL")
    if explicit_url:
        return explicit_url

    host = os.getenv("DB_HOST")
    if not host:
        return "sqlite:///./db.sqlite3"

    return URL.create(
        "mysql+pymysql",
        username=os.getenv("DB_USER", "todo_user"),
        password=os.environ["DB_PASSWORD"],
        host=host,
        database=os.getenv("DB_NAME", "todo_list"),
    ).render_as_string(hide_password=False)


SQLALCHEMY_DATABASE_URL = database_url()

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()