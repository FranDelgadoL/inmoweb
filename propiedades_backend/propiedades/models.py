# propiedades/models.py
from django.db import models
from django.contrib.auth.models import User # <-- Importa el modelo User de Django

class Propiedad(models.Model):
    OPERACION_CHOICES = [
        ('venta', 'Venta'),
        ('alquiler', 'Alquiler'),
    ]

    ESTADO_CHOICES = [ # <-- Nuevas opciones para el estado de la propiedad
        ('disponible', 'Disponible'),
        ('vendido', 'Vendido'),
        ('alquilado', 'Alquilado'),
    ]

    operacion = models.CharField(max_length=50, choices=OPERACION_CHOICES) # Añadí choices, es buena práctica
    titulo = models.CharField(max_length=200)
    descripcion = models.TextField()
    moneda = models.CharField(max_length=10)
    precio = models.DecimalField(max_digits=12, decimal_places=0)
    direccion = models.CharField(max_length=255)
    barrio = models.CharField(max_length=100)
    ciudad = models.CharField(max_length=100)
    whatsapp = models.CharField(max_length=20)
    email = models.EmailField(blank=True, null=True)
    agente = models.ForeignKey(User, on_delete=models.CASCADE, related_name='propiedades', null=True, blank=True)
    usuario = models.CharField(max_length=100, blank=True, null=True) # Para identificar el agente/usuario
    imagenes = models.JSONField(default=list) 
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default='disponible')
    fecha_publicacion = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Propiedad"
        verbose_name_plural = "Propiedades"

    def __str__(self):
        return self.titulo