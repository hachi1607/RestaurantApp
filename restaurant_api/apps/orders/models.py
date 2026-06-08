from django.db import models
from django.conf import settings


class OrderStatus(models.TextChoices):
    PENDING = "PENDING", "Oczekujące"
    ACCEPTED = "ACCEPTED", "Przyjęte"
    IN_DELIVERY = "IN_DELIVERY", "W dostawie"
    DONE = "DONE", "Zrealizowane"
    CANCELLED = "CANCELLED", "Anulowane"


class Order(models.Model):
    """
    Zamówienie złożone przez Klienta.
    FK do User (settings.AUTH_USER_MODEL – zawsze tak odwołujemy się do
    własnego modelu użytkownika, nigdy bezpośrednio do 'users.User').
    total_price obliczane przy tworzeniu zamówienia i zapisywane w bazie.
    """

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="orders",
        verbose_name="Użytkownik",
    )
    status = models.CharField(
        max_length=20,
        choices=OrderStatus.choices,
        default=OrderStatus.PENDING,
        verbose_name="Status",
    )
    address = models.TextField(verbose_name="Adres dostawy")
    total_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        verbose_name="Łączna cena",
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Data złożenia")

    class Meta:
        verbose_name = "Zamówienie"
        verbose_name_plural = "Zamówienia"
        ordering = ["-created_at"]  # najnowsze pierwsze

    def __str__(self):
        return f"Zamówienie #{self.pk} – {self.user.email} – {self.status}"


class OrderItem(models.Model):
    """
    Pojedyncza pozycja w zamówieniu.
    unit_price jest KOPIOWANY z MenuItem.price w momencie złożenia –
    dzięki temu historia cen jest zachowana nawet gdy cena dania się zmieni.
    """

    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name="items",
        verbose_name="Zamówienie",
    )
    menu_item = models.ForeignKey(
        "menu.MenuItem",
        on_delete=models.PROTECT,
        related_name="order_items",
        verbose_name="Danie",
    )
    quantity = models.PositiveIntegerField(verbose_name="Ilość")
    unit_price = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        verbose_name="Cena jednostkowa",
    )

    class Meta:
        verbose_name = "Pozycja zamówienia"
        verbose_name_plural = "Pozycje zamówienia"

    def __str__(self):
        return f"{self.quantity}x {self.menu_item.name} @ {self.unit_price} zł"

    @property
    def subtotal(self):
        """Pomocnicza właściwość: cena * ilość dla tej pozycji."""
        return self.quantity * self.unit_price
