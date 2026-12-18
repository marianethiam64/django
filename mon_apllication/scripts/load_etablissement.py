from mon_apllication.models import Etablissement, Categorie
from django.contrib.gis.utils import LayerMapping
from pathlib import Path


Layer_Mapping = {
    "nom": "DESIGNATIO",
    "categorie": {"nom": "DESCRIPTIF"},
    "geom": "POINT",
    "commune": {"nom": "CCRCA"},
}

sante_shp = Path(__file__).parent / 'data' / 'Sante_thies' / 'sante_thies.shp'


def run():
    Categories = ['Hôpital privé', 'Hôpital public', 'Centre de santé', 'Centre médico social', 'Poste de santé']
    for category in Categories:
        Categorie.objects.get_or_create(nom=category)
    print('chargement des etablissements de sante..')
    LayerMapping(Etablissement, sante_shp, Layer_Mapping, transform=True).save(strict=False)
