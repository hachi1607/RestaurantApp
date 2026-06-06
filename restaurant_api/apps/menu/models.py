from django.db import models


class Category(models.Model):
    """
    Kategoria menu, np. Pizza, Napoje, Desery.
    Pole 'order' pozwala ustalić kolejność wyświetlania kategorii.
    """

    name = models.CharField(max_length=100, verbose_name="Nazwa")
    description = models.TextField(blank=True, verbose_name="Opis")
    order = models.PositiveIntegerField(default=0, verbose_name="Kolejność")

    class Meta:
        verbose_name = "Kategoria"
        verbose_name_plural = "Kategorie"
        ordering = ["order", "name"]  # domyślne sortowanie

    def __str__(self):
        return self.name


class MenuItem(models.Model):
    """
    Danie w menu.
    FK do Category – każde danie należy do jednej kategorii.
    is_available pozwala włączyć/wyłączyć danie bez usuwania go z bazy.
    """

    name = models.CharField(max_length=200, verbose_name="Nazwa")
    description = models.TextField(blank=True, verbose_name="Opis")
    price = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        verbose_name="Cena",
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,   # nie pozwala usunąć kategorii z daniami
        related_name="items",
        verbose_name="Kategoria",
    )
    is_available = models.BooleanField(default=True, verbose_name="Dostępne")
    image = models.ImageField(
        upload_to="menu/",
        blank=True,
        null=True,
        verbose_name="Zdjęcie",
    )

    class Meta:
        verbose_name = "Danie"
        verbose_name_plural = "Dania"
        ordering = ["category__order", "name"]

    def __str__(self):
        return f"{self.name} ({self.category.name})"
