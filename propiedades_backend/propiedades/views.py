# propiedades/views.py - Código corregido

from django.shortcuts import render
from django.contrib.auth.models import User
from rest_framework import viewsets, generics, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.authtoken.models import Token
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.authentication import TokenAuthentication
from rest_framework.exceptions import PermissionDenied
from rest_framework.filters import SearchFilter
from rest_framework.pagination import PageNumberPagination

from .models import Propiedad
from .serializers import PropiedadSerializer, UserSerializer



# Definición de la clase de permiso personalizada dentro de views.py
class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Permiso personalizado para permitir solo a los dueños de un objeto
    o a los administradores editarlo.
    """
    def has_object_permission(self, request, view, obj):
        # Permite las solicitudes GET, HEAD o OPTIONS para cualquier usuario autenticado.
        if request.method in permissions.SAFE_METHODS:
            return True

        # Permite el acceso completo (PUT, PATCH, DELETE) solo si el usuario
        # es el propietario de la propiedad o es un administrador.
        return obj.agente == request.user or request.user.is_staff

class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Permiso personalizado para permitir solo a los dueños de un objeto
    o a los administradores editarlo.
    """
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True

        return obj.agente == request.user or request.user.is_staff

class PropiedadViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows properties to be viewed or edited.
    """
    queryset = Propiedad.objects.all().order_by('-fecha_publicacion')
    serializer_class = PropiedadSerializer
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsOwnerOrAdmin]
    filter_backends = [SearchFilter]
    search_fields = ['titulo', 'descripcion', 'ciudad', 'operacion']

    def perform_create(self, serializer):
        # Esta línea asegura que el campo 'imagenes' sea siempre una lista.
        imagenes_data = self.request.data.get('imagenes')
        if isinstance(imagenes_data, str):
            self.request.data['imagenes'] = [imagenes_data]
            
        # El permission_classes ya se encarga de que solo usuarios autenticados puedan crear.
        serializer.save(agente=self.request.user)

    def perform_update(self, serializer):
        # Esta línea asegura que el campo 'imagenes' sea siempre una lista,
        # incluso al actualizar una propiedad.
        imagenes_data = self.request.data.get('imagenes')
        if isinstance(imagenes_data, str):
            self.request.data['imagenes'] = [imagenes_data]
        
        # El permiso IsOwnerOrAdmin ya se encarga de que solo el dueño o el admin puedan actualizar.
        serializer.save()

    def perform_destroy(self, instance):
        instance.delete()
    
    @action(detail=False, methods=['get'])
    def mis_propiedades(self, request):
        queryset = self.queryset.filter(agente=request.user)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'], permission_classes=[IsOwnerOrAdmin])
    def cambiar_estado(self, request, pk=None):
        propiedad = self.get_object()
        
        nuevo_estado = request.data.get('estado')

        if nuevo_estado not in [choice[0] for choice in Propiedad.ESTADO_CHOICES]:
            return Response({"error": "Estado inválido."}, status=status.HTTP_400_BAD_REQUEST)

        propiedad.estado = nuevo_estado
        propiedad.save()
        
        serializer = self.get_serializer(propiedad)
        return Response(serializer.data, status=status.HTTP_200_OK)

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (AllowAny,)
    serializer_class = UserSerializer

class CustomObtainAuthToken(ObtainAuthToken):
    def post(self, request, *args, **kwargs):
        response = super(CustomObtainAuthToken, self).post(request, *args, **kwargs)
        token = Token.objects.get(key=response.data['token'])
        user = token.user
        serializer = UserSerializer(user)
        return Response({'token': token.key, 'user': serializer.data})

class LogoutView(generics.DestroyAPIView):
    authentication_classes = (TokenAuthentication,)
    permission_classes = (IsAuthenticated,)

    def post(self, request, *args, **kwargs):
        try:
            request.user.auth_token.delete()
        except (AttributeError, Token.DoesNotExist):
            return Response(status=status.HTTP_400_BAD_REQUEST)

        return Response(status=status.HTTP_200_OK)