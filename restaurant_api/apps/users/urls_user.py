from django.urls import path
from .views import MeView, StaffListCreateView, StaffActiveUpdateView

urlpatterns = [
    path("me/", MeView.as_view(), name="me"),
    path("staff/", StaffListCreateView.as_view(), name="staff-list"),
    path("<int:pk>/active/", StaffActiveUpdateView.as_view(), name="staff-active"),
]
