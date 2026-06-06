from django.urls import path
from .views import ReservationCreateView, ReservationListView, ReservationStatusUpdateView

urlpatterns = [
    path("", ReservationListView.as_view(), name="reservation-list"),
    path("create/", ReservationCreateView.as_view(), name="reservation-create"),
    path("<int:pk>/status/<str:status>/", ReservationStatusUpdateView.as_view(), name="reservation-status"),
]
