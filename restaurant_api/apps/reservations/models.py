from django.db import models
from django.conf import settings


class ReservationStatus(models.TextChoices):
    PENDING = "PENDING", "Oczekująca"
    CONFIRMED = "CONFIRMED", "Potwierdzona"
    CANCELLED = "CANCELLED", "Anulowana"


class Table(models.Model):
    """
    Stolik fizyczny w restauracji.
    Pracownik/Admin zarządza stolikami przez panel admina lub API.
    """

    number = models.PositiveIntegerField(unique=True, verbose_name="Numer stolika")
    capacity = models.PositiveIntegerField(verbose_name="Liczba miejsc")
    is_active = models.BooleanField(default=True, verbose_name="Aktywny")

    class Meta:
        verbose_name = "Stolik"
        verbose_name_plural = "Stoliki"
        ordering = ["number"]

    def __str__(self):
        return f"Stolik #{self.number} ({self.capacity} miejsc)"


class Reservation(models.Model):
    """
    Rezerwacja stolika przez Klienta.
    FK do User i opcjonalnie do Table (pracownik może przypisać stolik).
    """

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="reservations",
        verbose_name="Użytkownik",
    )
    date = models.DateField(verbose_name="Data")
    time = models.TimeField(verbose_name="Godzina")
    seats = models.PositiveIntegerField(verbose_name="Liczba miejsc")
    status = models.CharField(
        max_length=20,
        choices=ReservationStatus.choices,
        default=ReservationStatus.PENDING,
        verbose_name="Status",
    )

    class Meta:
        verbose_name = "Rezerwacja"
        verbose_name_plural = "Rezerwacje"
        ordering = ["date", "time"]

    def __str__(self):
        return f"Rezerwacja {self.user.email} – {self.date} {self.time} ({self.seats} miejsc)"
