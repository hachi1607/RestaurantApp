from django.urls import path
from .views import OrderCreateView, OrderListView, OrderStatusUpdateView

urlpatterns = [
    path("", OrderListView.as_view(), name="order-list"),
    path("create/", OrderCreateView.as_view(), name="order-create"),
    path("<int:pk>/status/<str:status>/", OrderStatusUpdateView.as_view(), name="order-status"),
]