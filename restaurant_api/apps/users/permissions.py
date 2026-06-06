from rest_framework.permissions import BasePermission
from .models import UserRole


class IsClient(BasePermission):
    """
    Dostęp tylko dla użytkowników z rolą CLIENT.
    Użycie w widoku:
        permission_classes = [IsAuthenticated, IsClient]
    """

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == UserRole.CLIENT
        )


class IsStaff(BasePermission):
    """
    Dostęp dla STAFF lub ADMIN.
    Pracownik i administrator mogą zarządzać zamówieniami i rezerwacjami.
    """

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role in [UserRole.STAFF, UserRole.ADMIN]
        )


class IsAdmin(BasePermission):
    """
    Dostęp tylko dla ADMIN.
    Tylko administrator może np. zarządzać użytkownikami i kategoriami.
    """

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == UserRole.ADMIN
        )


class IsOwnerOrStaff(BasePermission):
    """
    Dostęp do obiektu jeśli użytkownik jest jego właścicielem LUB jest STAFF/ADMIN.
    Używane np. przy GET /api/orders/ – klient widzi tylko swoje zamówienia,
    pracownik widzi wszystkie.
    """

    def has_object_permission(self, request, view, obj):
        if request.user.role in [UserRole.STAFF, UserRole.ADMIN]:
            return True
        return obj.user == request.user
