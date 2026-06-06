from rest_framework import serializers
from .models import Category, MenuItem


class CategorySerializer(serializers.ModelSerializer):
    """
    Serializuje kategorię menu.
    Używany zagnieżdżony w MenuItemDetailSerializer.
    """

    class Meta:
        model = Category
        fields = ["id", "name", "description", "order"]


class MenuItemListSerializer(serializers.ModelSerializer):
    """
    Uproszczony serializator do listy dań (GET /api/menu/).
    Zamiast FK (liczba) zwraca czytelną nazwę kategorii jako string.
    Używamy source="category.name" żeby nie robić osobnego zapytania.
    """

    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = MenuItem
        fields = ["id", "name", "price", "category_name", "is_available"]


class MenuItemDetailSerializer(serializers.ModelSerializer):
    """
    Pełny serializator do szczegółów dania (GET /api/menu/{id}/).
    Zwraca wszystkie pola + zagnieżdżony obiekt kategorii.
    """

    category = CategorySerializer(read_only=True)

    class Meta:
        model = MenuItem
        fields = [
            "id",
            "name",
            "description",
            "price",
            "category",
            "is_available",
            "image",
        ]
