from django.contrib import messages
from django.shortcuts import render, get_object_or_404, redirect
from mon_apllication.models import Etablissement
from mon_apllication.forms import EtablissementForm, EtablissementModelForm

# Create your views here.
def home(request):
    return render(request, 'home.html')

def carte(request):
    return render(request, 'carte.html')

def etablissement_list(request):
    etablissements = Etablissement.objects.all()
    return render(request, 'etablissement_list.html', {'etablissements':etablissements})

def detail_etablissement(request, id):
    etablissement = get_object_or_404(Etablissement, id=id)
    context = {
        'etablissement': etablissement
    }
    return render(request, 'detail_etablissement.html', context)
#def creer_etablissement(request):
    if request.method == 'POST':
        form = EtablissementForm(request.POST)
        if form.is_valid():
            nom = form.cleaned_data['nom']
            categorie = form.cleaned_data['categorie']
            etablissement = Etablissement(nom=nom, categorie=categorie)
            etablissement.save()
            return redirect('etablissement_list')
    else:
        form = EtablissementForm()
    return render(request, 'creer_etablissement.html', {'form': form})







def creer_etablissement(request):
    if request.method == 'POST':
        form = EtablissementModelForm(request.POST)
        if form.is_valid():
            etablissement = form.save()
            return redirect('etablissement_list')
    else:
        form = EtablissementModelForm()
    return render(request, 'creer_etablissement.html', {'form': form})
