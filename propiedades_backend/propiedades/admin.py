# propiedades/admin.py

from django.contrib import admin
from .models import Propiedad # Importa tu modelo Propiedad

# Registra tu modelo para que sea visible en el admin
admin.site.register(Propiedad) # <--- ¡Asegúrate de que esta línea esté presente!