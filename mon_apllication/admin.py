from django.contrib import admin

from mon_apllication.models import Categorie, Etablissement, Commune

# Register your models here.

admin.site.register(Categorie)
admin.site.register(Etablissement)
admin.site.register(Commune)
