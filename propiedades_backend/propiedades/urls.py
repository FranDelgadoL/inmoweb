# propiedades/urls.py - Código corregido
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PropiedadViewSet, RegisterView, LogoutView, CustomObtainAuthToken

router = DefaultRouter()
router.register(r'propiedades', PropiedadViewSet, basename='propiedad')

urlpatterns = [
    path('propiedades/mis_propiedades/', PropiedadViewSet.as_view({'get': 'mis_propiedades'}), name='mis-propiedades'),
    path('', include(router.urls)),
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', CustomObtainAuthToken.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
]