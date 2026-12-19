import json

from django.http import JsonResponse
from django.shortcuts import render, get_object_or_404, redirect
from mon_apllication.models import Etablissement, Commune
from mon_apllication.forms import EtablissementModelForm


def home(request):
    return render(request, 'home.html')


def carte(request):
    return render(request, 'carte.html')


def etablissements_geojson(request):
    """API JSON : établissements au format GeoJSON (pour map.js)."""
    etablissements = (
        Etablissement.objects
        .exclude(geom__isnull=True)
        .select_related('categorie', 'commune')
    )
    features = []
    for etab in etablissements:
        categorie = etab.categorie
        features.append({
            'type': 'Feature',
            'geometry': {
                'type': 'Point',
                'coordinates': [etab.geom.x, etab.geom.y],  # [longitude, latitude]
            },
            'properties': {
                'id': etab.id,
                'nom': etab.nom,
                'categorie': categorie.nom.strip() if categorie else 'Non classé',
                'couleur': categorie.couleur if categorie else '#999999',
                'commune': etab.commune.nom if etab.commune else None,
            },
        })
    return JsonResponse({'type': 'FeatureCollection', 'features': features})


def communes_geojson(request):
    """API JSON : communes (polygones) au format GeoJSON."""
    features = []
    for c in Commune.objects.exclude(poly__isnull=True):
        features.append({
            'type': 'Feature',
            'geometry': json.loads(c.poly.geojson),
            'properties': {
                'id': c.id,
                'nom': c.nom,
                'couleur': c.couleur or '#3388ff',
            },
        })
    return JsonResponse({'type': 'FeatureCollection', 'features': features})


def etablissement_list(request):
    etablissements = Etablissement.objects.all()
    return render(request, 'etablissement_list.html', {'etablissements': etablissements})


def detail_etablissement(request, id):
    etablissement = get_object_or_404(Etablissement, id=id)
    return render(request, 'detail_etablissement.html', {'etablissement': etablissement})


def creer_etablissement(request):
    if request.method == 'POST':
        form = EtablissementModelForm(request.POST)
        if form.is_valid():
            form.save()
            return redirect('etablissement_list')
    else:
        form = EtablissementModelForm()
    return render(request, 'creer_etablissement.html', {'form': form})