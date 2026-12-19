from django.urls import path
from mon_apllication import views

urlpatterns = [
    path('', views.home, name='home'),
    path('etablissements/', views.etablissement_list, name='etablissement_list'),
    path('detail_etablissements/<int:id>/', views.detail_etablissement, name='detail_etablissement'),
    path('creer_etablissement/', views.creer_etablissement, name='creer_etablissement'),
    path('carte/', views.carte, name='carte'),
    path('api/etablissements/', views.etablissements_geojson, name='etablissements_geojson'),
    path('api/communes/', views.communes_geojson, name='communes_geojson'),
]