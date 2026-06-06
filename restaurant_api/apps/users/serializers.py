from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User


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
