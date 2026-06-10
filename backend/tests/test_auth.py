from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.app.database import Base, get_db
from backend.app.main import app


def test_registration_creates_isolated_account_and_token():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    session_factory = sessionmaker(bind=engine)

    def override_db():
        db = session_factory()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_db
    client = TestClient(app)
    response = client.post("/api/v1/auth/register", json={
        "email": "new@example.com", "displayName": "New Trader", "password": "password123"
    })
    assert response.status_code == 201
    token = response.json()["accessToken"]
    portfolio = client.get("/api/v1/portfolio", headers={"Authorization": f"Bearer {token}"})
    assert portfolio.status_code == 200
    assert portfolio.json()["cashBalance"] == 10_000
    assert client.get("/api/v1/portfolio").status_code == 401
    app.dependency_overrides.clear()
