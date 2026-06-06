from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from .models import MenuItem
from .serializers import MenuItemListSerializer, MenuItemDetailSerializer


class MenuItemViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet dla dań menu.

    Dlaczego ViewSet a nie APIView?
    - ViewSet automatycznie generuje dwa endpointy z jednej klasy:
        GET /api/menu/       -> list()   -> MenuItemListSerializer
        GET /api/menu/{id}/  -> retrieve() -> MenuItemDetailSerializer
    - APIView wymagałoby dwóch osobnych klas i dwóch osobnych URLi.
    - ReadOnlyModelViewSet = tylko GET (list + retrieve), bez POST/PUT/DELETE.

    Dlaczego AllowAny?
    - Menu jest publiczne – niezalogowany użytkownik może przeglądać dania.
    - Nadpisujemy domyślne IsAuthenticated z settings.py.
    """

    permission_classes = [AllowAny]

    def get_queryset(self):
        """
        Zwraca tylko dostępne dania (is_available=True).
        select_related("category") pobiera kategorię w jednym zapytaniu SQL
        zamiast N+1 zapytań (optymalizacja).
        """
        return MenuItem.objects.filter(
            is_available=True
        ).select_related("category")

    def get_serializer_class(self):
        """
        Lista dań -> uproszczony serializer (mniej danych, szybciej).
        Szczegóły dania -> pełny serializer (wszystkie pola).
        """
        if self.action == "retrieve":
            return MenuItemDetailSerializer
        return MenuItemListSerializer
