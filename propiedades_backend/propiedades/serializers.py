# propiedades/serializers.py
from rest_framework import serializers
from .models import Propiedad
from django.contrib.auth.models import User # <-- Importa el modelo User

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True) # <-- Nuevo campo

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'password') # <-- Añade 'password'

    def create(self, validated_data):
        # Remueve la contraseña de los datos validados para poder crear el usuario
        password = validated_data.pop('password', None)
        # Crea el usuario sin la contraseña
        instance = self.Meta.model(**validated_data)
        if password is not None:
            # Usa set_password() para hashear y guardar la contraseña de forma segura
            instance.set_password(password)
        instance.save()
        return instance
class PropiedadSerializer(serializers.ModelSerializer):
    # Agrega esta línea para declarar explícitamente el campo `imagenes`.
    # Esto asegura que siempre se serialice como un JSONField (lista).
    imagenes = serializers.JSONField()
    agente = UserSerializer(read_only=True)

    class Meta:
        model = Propiedad
        fields = '__all__'