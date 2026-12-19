from mon_apllication.models import Commune
from django.contrib.gis.utils import LayerMapping
from pathlib import Path


Layer_Mapping = {
    "nom": "NOM_COMM",
    "poly": "POLYGON",
}

# Aligner les noms de communes sur ceux du champ CCRCA du shapefile sante
# (utilise par load_etablissement.py).
COMMUNE_ALIASES = {
    "TASSETTE": "TASSETE",
    "KEUR MOUSSEU (KEUR MOUSSA)": "KEUR MOUSSA",
}

communes_shp = Path(__file__).parent / 'data' / 'Com_dept_Thies' / 'Limites_communes_thies.shp'


def run():
    print('chargement des communes de thies..')
    LayerMapping(Commune, communes_shp, Layer_Mapping, transform=True).save(strict=False)
    for ancien, nouveau in COMMUNE_ALIASES.items():
        Commune.objects.filter(nom=ancien).update(nom=nouveau)
