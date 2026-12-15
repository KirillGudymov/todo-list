"""Enforce unique category names within each account."""

from alembic import op
import sqlalchemy as sa

revision = "e1797dbda538"
down_revision = "0f1c11cc7b26"
branch_labels = None
depends_on = None

CONSTRAINT = "uq_categories_user_id_name"


def upgrade() -> None:
    connection = op.get_bind()
    inspector = sa.inspect(connection)
    if not inspector.has_table("categories"):
        raise RuntimeError("Initialize the application schema before upgrading.")

    # Fresh installations may already have the constraint from create_all().
    if any(item["name"] == CONSTRAINT for item in inspector.get_unique_constraints("categories")):
        return

    categories = sa.table("categories", sa.column("user_id"), sa.column("name"))
    duplicates = (
        sa.select(categories.c.user_id, categories.c.name)
        .group_by(categories.c.user_id, categories.c.name)
        .having(sa.func.count() > 1)
        .limit(1)
    )
    if connection.execute(duplicates).first() is not None:
        raise RuntimeError(
            "Duplicate category names exist for an account. Rename the duplicates before upgrading."
        )

    with op.batch_alter_table("categories") as batch:
        batch.create_unique_constraint(CONSTRAINT, ["user_id", "name"])


def downgrade() -> None:
    connection = op.get_bind()
    if connection.dialect.name in {"mysql", "mariadb"}:
        # InnoDB may reuse the unique index for the foreign key on user_id.
        indexes = sa.inspect(connection).get_indexes("categories")
        if not any(
            index["name"] != CONSTRAINT and index["column_names"][:1] == ["user_id"]
            for index in indexes
        ):
            op.create_index("ix_categories_user_id", "categories", ["user_id"])

    with op.batch_alter_table("categories") as batch:
        batch.drop_constraint(CONSTRAINT, type_="unique")
