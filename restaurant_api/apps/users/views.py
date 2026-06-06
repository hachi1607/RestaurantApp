from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated

from .models import User
from .serializers import RegisterSerializer, UserMeSerializer


class RegisterView(generics.CreateAPIView):
    """
    POST /api/auth/register/
    Rejestracja nowego Klienta. Endpoint publiczny (AllowAny).
    CreateAPIView automatycznie obsługuje metodę POST i zwraca 201.
    """

    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class MeView(generics.RetrieveUpdateAPIView):
    """
    GET  /api/users/me/ – dane zalogowanego użytkownika
    PATCH /api/users/me/ – aktualizacja imienia (opcjonalne)
    Wymaga JWT w nagłówku: Authorization: Bearer <access_token>
    """

    serializer_class = UserMeSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        # Zamiast szukać po ID z URL, zwracamy aktualnie zalogowanego usera
        return self.request.user
