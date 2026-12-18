from mon_apllication.models import commune
from django.contrib.gis.utils import LayerMapping
from pathlib import Path


Layer_Mapping = {
    "nom": "NOM_COMM",
    "poly": "POLYGON",
}



communes_shp = Path(__file__).parent / 'data' / 'Com_dept_Thies' / 'Limites_communes_thies.shp'


def run():
    print('chargement des communes de thies..')
    LayerMapping(commune, communes_shp, Layer_Mapping, transform=True).save(strict=False)
    
