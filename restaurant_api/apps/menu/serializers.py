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

class MenuItemWriteSerializer(serializers.ModelSerializer):
    """
    Tworzenie/edycja dania przez ADMINA.
    Kategoria przyjmowana jako nazwa (tekst) – tworzona, jeśli nie istnieje.
    Używany też do listy w panelu admina (zwraca pełne pola, w tym opis).
    """

    category_name = serializers.CharField()

    class Meta:
        model = MenuItem
        fields = ["id", "name", "description", "price", "category_name", "is_available"]

    def _resolve_category(self, raw):
        name = (raw or "").strip()
        category = Category.objects.filter(name__iexact=name).first()
        return category or Category.objects.create(name=name)

    def create(self, validated_data):
        category = self._resolve_category(validated_data.pop("category_name"))
        return MenuItem.objects.create(category=category, **validated_data)

    def update(self, instance, validated_data):
        category_name = validated_data.pop("category_name", None)
        if category_name:
            instance.category = self._resolve_category(category_name)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance

    def to_representation(self, instance):
        # Pełne, jawne wyjście – unika problemu z odczytem nieistniejącego pola modelu.
        return {
            "id": instance.id,
            "name": instance.name,
            "description": instance.description,
            "price": str(instance.price),
            "category_name": instance.category.name,
            "is_available": instance.is_available,
        }