from rest_framework import serializers
from .models import Reservation


class ReservationCreateSerializer(serializers.ModelSerializer):
    """
    Serializator tworzenia rezerwacji.
    POST /api/reservations/
    Wejście:  { date, time, seats }
    Wyjście:  { id, date, time, seats, status }
    User przypisywany automatycznie z tokena JWT.
    """

    class Meta:
        model = Reservation
        fields = ["id", "date", "time", "seats", "status"]
        read_only_fields = ["id", "status"]  # status domyślnie PENDING

    def create(self, validated_data):
        # Przypisz zalogowanego użytkownika z kontekstu requestu
        user = self.context["request"].user
        return Reservation.objects.create(user=user, **validated_data)


class ReservationListSerializer(serializers.ModelSerializer):
    """
    Serializator listy rezerwacji.
    GET /api/reservations/
    Dla pracownika/admina pokazuje też email klienta.
    """

    user_email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = Reservation
        fields = ["id", "user_email", "date", "time", "seats", "status"]
