from rest_framework import viewsets, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.db.models.deletion import ProtectedError

from apps.users.permissions import IsAdmin
from .models import MenuItem
from .serializers import (
    MenuItemListSerializer,
    MenuItemDetailSerializer,
    MenuItemWriteSerializer,
)


class MenuItemViewSet(viewsets.ModelViewSet):
    """
    GET  /api/menu/ , /api/menu/{id}/   – publiczne (odczyt)
    POST/PUT/PATCH/DELETE               – tylko ADMIN
    Admin widzi wszystkie dania (też niedostępne); reszta tylko dostępne.
    """

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [AllowAny()]
        return [IsAuthenticated(), IsAdmin()]

    def get_queryset(self):
        qs = MenuItem.objects.select_related("category")
        user = self.request.user
        if user.is_authenticated and getattr(user, "role", None) == "ADMIN":
            return qs
        return qs.filter(is_available=True)

    def get_serializer_class(self):
        if self.action in ["create", "update", "partial_update"]:
            return MenuItemWriteSerializer
        if self.action == "retrieve":
            return MenuItemDetailSerializer
        # list: admin dostaje pełne pola (z opisem) do edytora
        user = self.request.user
        if user.is_authenticated and getattr(user, "role", None) == "ADMIN":
            return MenuItemWriteSerializer
        return MenuItemListSerializer

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        try:
            instance.delete()
        except ProtectedError:
            return Response(
                {"detail": "Nie można usunąć dania, które występuje w zamówieniach. Ustaw je jako niedostępne."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response(status=status.HTTP_204_NO_CONTENT)