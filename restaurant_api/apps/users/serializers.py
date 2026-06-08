from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User, UserRole


class RegisterSerializer(serializers.ModelSerializer):
    """
    Serializator rejestracji nowego Klienta.
    POST /api/auth/register/
    Wejście:  { email, password, name }
    Wyjście:  { id, email, name, role }
    """

    password = serializers.CharField(
        write_only=True,        # hasło nigdy nie wraca w odpowiedzi
        required=True,
        validators=[validate_password],  # sprawdza reguły z settings.py
    )

    class Meta:
        model = User
        fields = ["id", "email", "password", "name"]

    def create(self, validated_data):
        # create_user hashuje hasło – nigdy nie zapisujemy plain text!
        user = User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            name=validated_data["name"],
        )
        return user


class UserMeSerializer(serializers.ModelSerializer):
    """
    Serializator danych zalogowanego użytkownika.
    GET /api/users/me/
    Zwraca podstawowe dane – bez hasła.
    """

    class Meta:
        model = User
        fields = ["id", "email", "name", "role"]
        read_only_fields = ["id", "email", "role"]

class StaffSerializer(serializers.ModelSerializer):
    """
    Lista i zarządzanie pracownikami przez ADMINA.
    GET  /api/users/staff/         – lista
    PATCH /api/users/{id}/active/  – tylko pole is_active
    Pozostałe pola są read-only, żeby admin mógł co najwyżej (de)aktywować konto.
    """

    class Meta:
        model = User
        fields = ["id", "name", "email", "role", "is_active"]
        read_only_fields = ["id", "name", "email", "role"]

class StaffCreateSerializer(serializers.ModelSerializer):
    """
    Tworzenie nowego pracownika/admina przez ADMINA.
    POST /api/users/staff/
    Wejście: { name, email, password, role }  (role: STAFF lub ADMIN)
    """

    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password],
    )

    class Meta:
        model = User
        fields = ["id", "name", "email", "password", "role", "is_active"]
        read_only_fields = ["id", "is_active"]

    def validate_role(self, value):
        # Kluczowe: przez ten endpoint nie wolno tworzyć klientów ani niczego spoza listy.
        if value not in [UserRole.STAFF, UserRole.ADMIN]:
            raise serializers.ValidationError("Rola musi być STAFF lub ADMIN.")
        return value

    def create(self, validated_data):
        # create_user respektuje przekazaną rolę (setdefault nie nadpisze istniejącej).
        return User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            name=validated_data["name"],
            role=validated_data["role"],
        )