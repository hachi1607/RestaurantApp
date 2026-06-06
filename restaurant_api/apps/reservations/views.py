from rest_framework.response import Response
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated

from .models import Reservation
from .serializers import ReservationCreateSerializer, ReservationListSerializer
from apps.users.permissions import IsClient, IsStaff


class ReservationCreateView(generics.CreateAPIView):
    """
    POST /api/reservations/
    Tylko Klient może złożyć rezerwację.
    """

    serializer_class = ReservationCreateSerializer
    permission_classes = [IsAuthenticated, IsClient]


class ReservationListView(generics.ListAPIView):
    """
    GET /api/reservations/
    Klient widzi tylko swoje rezerwacje.
    Pracownik/Admin widzi wszystkie.
    """

    serializer_class = ReservationListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role in ["STAFF", "ADMIN"]:
            return Reservation.objects.all()
        return Reservation.objects.filter(user=user)


class ReservationStatusUpdateView(generics.UpdateAPIView):
    """
    PATCH /api/reservations/{id}/status/{status}/
    Tylko Pracownik/Admin może zmieniać status rezerwacji.
    """
    permission_classes = [IsAuthenticated, IsStaff]
    queryset = Reservation.objects.all()
    http_method_names = ["patch"]

    def patch(self, request, *args, **kwargs):
        reservation = self.get_object()
        new_status = kwargs.get("status")
        valid_statuses = ["PENDING", "CONFIRMED", "CANCELLED"]
        if new_status not in valid_statuses:
            return Response(
                {"error": f"Nieprawidłowy status. Dostępne: {valid_statuses}"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        reservation.status = new_status
        reservation.save()
        return Response({"id": reservation.id, "status": reservation.status})
