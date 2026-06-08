from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .models import User, UserRole
from .serializers import RegisterSerializer, UserMeSerializer, StaffSerializer, StaffCreateSerializer
from .permissions import IsAdmin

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

class StaffListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/users/staff/  – lista pracowników i adminów
    POST /api/users/staff/  – utworzenie nowego pracownika/admina
    Tylko dla ADMINA.
    """

    permission_classes = [IsAuthenticated, IsAdmin]

    def get_queryset(self):
        return User.objects.filter(
            role__in=[UserRole.STAFF, UserRole.ADMIN]
        ).order_by("name")

    def get_serializer_class(self):
        if self.request.method == "POST":
            return StaffCreateSerializer
        return StaffSerializer


class StaffActiveUpdateView(generics.UpdateAPIView):
    """
    PATCH /api/users/{id}/active/
    Aktywacja / dezaktywacja konta. Tylko dla ADMINA.
    Body: { "is_active": false }
    """

    serializer_class = StaffSerializer
    permission_classes = [IsAuthenticated, IsAdmin]
    queryset = User.objects.all()
    http_method_names = ["patch"]

    def patch(self, request, *args, **kwargs):
        target = self.get_object()
        # Zabezpieczenie: admin nie może zablokować sam siebie i wylogować się z panelu
        if target == request.user:
            return Response(
                {"error": "Nie możesz zmienić statusu własnego konta."},
                status=400,
            )
        return super().patch(request, *args, **kwargs)