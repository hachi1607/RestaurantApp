from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Order
from .serializers import OrderCreateSerializer, OrderListSerializer
from apps.users.permissions import IsClient, IsStaff


class OrderCreateView(generics.CreateAPIView):
    serializer_class = OrderCreateSerializer
    permission_classes = [IsAuthenticated, IsClient]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return Response(
            {"id": order.id, "status": order.status, "total_price": str(order.total_price)},
            status=status.HTTP_201_CREATED,
        )


class OrderListView(generics.ListAPIView):
    serializer_class = OrderListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role in ["STAFF", "ADMIN"]:
            return Order.objects.all()
        return Order.objects.filter(user=user)


class OrderStatusUpdateView(generics.UpdateAPIView):
    permission_classes = [IsAuthenticated, IsStaff]
    queryset = Order.objects.all()
    http_method_names = ["patch"]

    def patch(self, request, *args, **kwargs):
        order = self.get_object()
        new_status = kwargs.get("status")
        valid_statuses = ["PENDING", "ACCEPTED", "IN_DELIVERY", "DONE", "CANCELLED"]
        if new_status not in valid_statuses:
            return Response(
                {"error": f"Nieprawidłowy status. Dostępne: {valid_statuses}"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        order.status = new_status
        order.save()
        return Response({"id": order.id, "status": order.status}, status=status.HTTP_200_OK)