from mon_apllication.models import Etablissement


def run():
    nb = Etablissement.objects.filter(commune__nom='THIES NORD').count()
    print(f"Nombre d'etablissements dans la commune THIES NORD : {nb}")
