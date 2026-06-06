import pytest
from rest_framework.test import APIClient
from apps.users.models import User, UserRole
from apps.menu.models import Category, MenuItem


# ─── Fixtures ────────────────────────────────────────────────────────────────

@pytest.fixture
def api_client():
    """Klient API do wysyłania requestów."""
    return APIClient()


@pytest.fixture
def client_user(db):
    """Użytkownik z rolą CLIENT."""
    return User.objects.create_user(
        email="klient@test.pl",
        password="Test1234!",
        name="Jan Klient",
        role=UserRole.CLIENT,
    )


@pytest.fixture
def staff_user(db):
    """Użytkownik z rolą STAFF."""
    return User.objects.create_user(
        email="pracownik@test.pl",
        password="Test1234!",
        name="Anna Pracownik",
        role=UserRole.STAFF,
    )


@pytest.fixture
def category(db):
    """Kategoria menu."""
    return Category.objects.create(name="Pizza", description="Dania pizza", order=1)


@pytest.fixture
def available_item(db, category):
    """Dostępne danie w menu."""
    return MenuItem.objects.create(
        name="Margherita",
        price="25.99",
        category=category,
        is_available=True,
    )


@pytest.fixture
def unavailable_item(db, category):
    """Niedostępne danie w menu."""
    return MenuItem.objects.create(
        name="Sezonowe",
        price="35.99",
        category=category,
        is_available=False,
    )


# ─── Testy POST /api/orders/create/ ──────────────────────────────────────────

class TestOrderCreate:

    def test_poprawne_zamowienie_zwraca_201(self, api_client, client_user, available_item):
        """Klient składa poprawne zamówienie -> 201."""
        api_client.force_authenticate(user=client_user)
        response = api_client.post("/api/orders/create/", {
            "items": [{"menu_item_id": available_item.id, "quantity": 2}],
            "address": "ul. Testowa 1, Warszawa",
        }, format="json")

        assert response.status_code == 201
        assert response.data["status"] == "PENDING"
        assert response.data["total_price"] == "51.98"

    def test_niedostepne_danie_zwraca_400(self, api_client, client_user, unavailable_item):
        """Zamówienie niedostępnego dania -> 400."""
        api_client.force_authenticate(user=client_user)
        response = api_client.post("/api/orders/create/", {
            "items": [{"menu_item_id": unavailable_item.id, "quantity": 1}],
            "address": "ul. Testowa 1, Warszawa",
        }, format="json")

        assert response.status_code == 400

    def test_brak_autentykacji_zwraca_401(self, api_client, available_item):
        """Brak tokena JWT -> 401."""
        response = api_client.post("/api/orders/create/", {
            "items": [{"menu_item_id": available_item.id, "quantity": 1}],
            "address": "ul. Testowa 1, Warszawa",
        }, format="json")

        assert response.status_code == 401

    def test_pusta_lista_dan_zwraca_400(self, api_client, client_user):
        """Pusta lista dań -> 400."""
        api_client.force_authenticate(user=client_user)
        response = api_client.post("/api/orders/create/", {
            "items": [],
            "address": "ul. Testowa 1, Warszawa",
        }, format="json")

        assert response.status_code == 400

    def test_staff_nie_moze_skladac_zamowien(self, api_client, staff_user, available_item):
        """Pracownik nie może składać zamówień (tylko CLIENT) -> 403."""
        api_client.force_authenticate(user=staff_user)
        response = api_client.post("/api/orders/create/", {
            "items": [{"menu_item_id": available_item.id, "quantity": 1}],
            "address": "ul. Testowa 1, Warszawa",
        }, format="json")

        assert response.status_code == 403

    def test_nieistniejace_danie_zwraca_400(self, api_client, client_user):
        """Zamówienie dania które nie istnieje w bazie -> 400."""
        api_client.force_authenticate(user=client_user)
        response = api_client.post("/api/orders/create/", {
            "items": [{"menu_item_id": 99999, "quantity": 1}],
            "address": "ul. Testowa 1, Warszawa",
        }, format="json")

        assert response.status_code == 400
