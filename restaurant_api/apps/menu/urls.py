from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MenuItemViewSet

# DefaultRouter automatycznie tworzy URLe:
#   GET /api/menu/       -> MenuItemViewSet.list()
#   GET /api/menu/{id}/  -> MenuItemViewSet.retrieve()
router = DefaultRouter()
router.register(r"", MenuItemViewSet, basename="menu")

urlpatterns = [
    path("", include(router.urls)),
]
