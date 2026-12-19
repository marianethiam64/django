from django import forms
from django.contrib import admin

from mon_apllication.models import Categorie, Etablissement, Commune


class CouleurForm(forms.ModelForm):
    """Affiche un sélecteur de couleur au lieu d'un champ texte."""
    class Meta:
        fields = '__all__'
        widgets = {'couleur': forms.TextInput(attrs={'type': 'color'})}


@admin.register(Categorie)
class CategorieAdmin(admin.ModelAdmin):
    form = CouleurForm
    list_display = ('nom', 'couleur')

    def get_form(self, request, obj=None, **kwargs):
        kwargs['form'] = type('F', (CouleurForm,), {
            'Meta': type('Meta', (), {
                'model': Categorie,
                'fields': '__all__',
                'widgets': {'couleur': forms.TextInput(attrs={'type': 'color'})},
            })
        })
        return super().get_form(request, obj, **kwargs)


@admin.register(Commune)
class CommuneAdmin(admin.ModelAdmin):
    list_display = ('nom', 'couleur')

    def get_form(self, request, obj=None, **kwargs):
        kwargs['form'] = type('F', (CouleurForm,), {
            'Meta': type('Meta', (), {
                'model': Commune,
                'fields': '__all__',
                'widgets': {'couleur': forms.TextInput(attrs={'type': 'color'})},
            })
        })
        return super().get_form(request, obj, **kwargs)


@admin.register(Etablissement)
class EtablissementAdmin(admin.ModelAdmin):
    list_display = ('nom', 'categorie', 'commune')
    list_filter = ('categorie', 'commune')
    search_fields = ('nom',)