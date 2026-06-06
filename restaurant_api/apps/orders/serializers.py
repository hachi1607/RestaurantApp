from rest_framework import serializers
from .models import Order, OrderItem
from apps.menu.models import MenuItem


class OrderItemInputSerializer(serializers.Serializer):
    """
    Walidacja pojedynczej pozycji zamówienia z requestu.
    Wejście: { menu_item_id, quantity }
    """

    menu_item_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)


class OrderCreateSerializer(serializers.Serializer):
    """
    Serializator tworzenia zamówienia.
    POST /api/orders/
    Wejście:  { items: [{menu_item_id, quantity}], address }
    Wyjście:  { id, status, total_price, created_at }

    Dlaczego Serializer zamiast ModelSerializer?
    Bo logika tworzenia zamówienia jest złożona:
    - walidujemy każde danie osobno
    - kopiujemy cenę w momencie złożenia (historia cen)
    - obliczamy total_price
    ModelSerializer nie poradzi sobie z tym automatycznie.
    """

    items = OrderItemInputSerializer(many=True)
    address = serializers.CharField()

    def validate_items(self, items):
        """Sprawdza czy lista dań nie jest pusta."""
        if not items:
            raise serializers.ValidationError("Lista dań nie może być pusta.")
        return items

    def validate(self, data):
        """
        Sprawdza każde danie:
        - czy istnieje w bazie
        - czy is_available=True
        Zbiera obiekty MenuItem żeby nie robić zapytań drugi raz w create().
        """
        validated_items = []
        for item in data["items"]:
            try:
                menu_item = MenuItem.objects.get(pk=item["menu_item_id"])
            except MenuItem.DoesNotExist:
                raise serializers.ValidationError(
                    f"Danie o id {item['menu_item_id']} nie istnieje."
                )
            if not menu_item.is_available:
                raise serializers.ValidationError(
                    f"Danie '{menu_item.name}' jest niedostępne."
                )
            validated_items.append({
                "menu_item": menu_item,
                "quantity": item["quantity"],
            })
        data["validated_items"] = validated_items
        return data

    def create(self, validated_data):
        """
        Tworzy Order i OrderItem w jednej transakcji.
        unit_price kopiowany z menu_item.price w momencie złożenia.
        """
        user = self.context["request"].user
        address = validated_data["address"]
        items = validated_data["validated_items"]

        # Oblicz total_price
        total_price = sum(
            item["menu_item"].price * item["quantity"]
            for item in items
        )

        # Utwórz zamówienie
        order = Order.objects.create(
            user=user,
            address=address,
            total_price=total_price,
        )

        # Utwórz pozycje zamówienia
        OrderItem.objects.bulk_create([
            OrderItem(
                order=order,
                menu_item=item["menu_item"],
                quantity=item["quantity"],
                unit_price=item["menu_item"].price,  # kopia ceny!
            )
            for item in items
        ])

        return order


class OrderListSerializer(serializers.ModelSerializer):
    """
    Serializator listy zamówień.
    GET /api/orders/
    """

    class Meta:
        model = Order
        fields = ["id", "status", "address", "total_price", "created_at"]
