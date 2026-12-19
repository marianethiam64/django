// ---------- Style de la légende (injecté, indépendant de style.css) ----------
(function () {
  const css = [
    ".legende, .panneau-filtres { background:#fff; padding:10px 14px; border-radius:10px;",
    "  box-shadow:0 2px 10px rgba(0,0,0,.25); font-size:13px; line-height:1.7; color:#263746; }",
    ".legende { max-height:55vh; overflow-y:auto; }",
    ".legende strong { display:block; font-size:14px; color:#123B52; margin-bottom:6px; }",
    ".legende .ligne-legende { display:block; margin:0; cursor:pointer; white-space:nowrap; }",
    ".legende .ligne-legende input { margin-right:6px; vertical-align:middle; }",
    ".legende .ligne-legende em { color:#5B6B7A; font-style:normal; }",
    ".legende .pastille { display:inline-block; width:12px; height:12px; border-radius:50%;",
    "  margin-right:8px; vertical-align:middle; border:1px solid rgba(0,0,0,.2); }",
    ".legende .pastille.carre { border-radius:3px; }",
    ".legende .bascule { margin-top:6px; padding-top:6px; border-top:1px solid #E5EAF0; }",
    ".legende-communes .entete { font-weight:700; font-size:14px; color:#123B52;",
    "  cursor:pointer; user-select:none; }",
    ".legende-communes .fleche { display:inline-block; width:14px; }",
    ".legende-communes .contenu { margin-top:6px; max-height:220px; overflow-y:auto; }",
    ".legende-communes.replie .contenu { display:none; }",
    ".legende-communes.replie { padding:8px 14px; }",
    ".panneau-filtres { width:230px; margin-top:10px; }",
    ".panneau-filtres .champ-recherche, .panneau-filtres .champ-commune { display:block;",
    "  width:100%; margin-bottom:8px; padding:6px 8px; border:1px solid #CBD5DF;",
    "  border-radius:6px; font-size:13px; box-sizing:border-box; }",
    ".panneau-filtres .compteur { font-size:12px; color:#5B6B7A; margin-bottom:8px; }",
    ".btn-popup { background:#087F8C; color:#fff; border:none; border-radius:6px;",
    "  padding:6px 12px; font-size:13px; font-weight:600; cursor:pointer; }",
    ".btn-popup:hover { background:#123B52; }",
    ".popup-etab h4 { margin:0 0 6px; font-size:15px; color:#123B52; }",
    ".popup-etab p { margin:6px 0 10px; font-size:13px; }",
    ".badge-cat { display:inline-block; color:#fff; padding:2px 10px; border-radius:12px;",
    "  font-size:12px; font-weight:600; }"
  ].join("\n");
  const balise = document.createElement("style");
  balise.id = "style-carte-legende";
  balise.textContent = css;
  document.head.appendChild(balise);
})();
console.log("map.js v8 chargé", window.API_URLS);

window.addEventListener("map:init", function (e) {
  const map = e.detail.map;

  const GRIS = "#999999";
  const BLEU_DEFAUT = "#3388ff";
  const PALETTE = ["#e41a1c", "#1f78d1", "#22a84a", "#ff7f0e",
                   "#9467bd", "#8c564b", "#e377c2", "#17becf"];

  // ---------- Outils ----------
  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function chargerJSON(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) { throw new Error("HTTP " + r.status + " sur " + url); }
      return r.json();
    });
  }

  function bloquerCarte(div) {
    L.DomEvent.disableClickPropagation(div);
    L.DomEvent.disableScrollPropagation(div);
  }

  // ---------- État ----------
  const tous = [];
  const categories = {};
  const panneau = {};
  let communeChoisie = "";
  let nbPalette = 0;
  let couleursAuto = false;

  // ---------- Filtres ----------
  function appliquerFiltres() {
    let visibles = 0;
    tous.forEach(function (it) {
      const cat = categories[it.categorie];
      const ok = cat.actif && (communeChoisie === "" || it.commune === communeChoisie);
      const present = cat.groupe.hasLayer(it.marker);
      if (ok && !present) { cat.groupe.addLayer(it.marker); }
      if (!ok && present) { cat.groupe.removeLayer(it.marker); }
      if (ok) { visibles++; }
    });
    if (panneau.compteur) {
      panneau.compteur.textContent =
        visibles + " / " + tous.length + " établissements affichés";
    }
    return visibles;
  }

  function cadrerSurVisibles() {
    const pts = tous
      .filter(function (it) {
        return categories[it.categorie].groupe.hasLayer(it.marker);
      })
      .map(function (it) { return it.marker.getLatLng(); });
    if (pts.length) {
      map.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 16 });
    }
  }

  function reinitialiserFiltres() {
    Object.keys(categories).forEach(function (nom) {
      categories[nom].actif = true;
      if (categories[nom].checkbox) { categories[nom].checkbox.checked = true; }
    });
    communeChoisie = "";
    if (panneau.select) { panneau.select.value = ""; }
    if (panneau.recherche) { panneau.recherche.value = ""; }
    appliquerFiltres();
  }

  // ---------- Panneau de recherche et de filtres ----------
  function creerPanneau() {
    const ctrl = L.control({ position: "topleft" });
    ctrl.onAdd = function () {
      const div = L.DomUtil.create("div", "panneau-filtres");
      const communes = Array.from(
        new Set(tous.map(function (i) { return i.commune; }).filter(Boolean))
      ).sort();

      div.innerHTML =
        '<input type="search" class="champ-recherche" list="liste-etab" ' +
        'placeholder="Rechercher un établissement…" autocomplete="off">' +
        '<datalist id="liste-etab">' +
        tous.map(function (i) { return '<option value="' + esc(i.nom) + '">'; }).join("") +
        "</datalist>" +
        '<select class="champ-commune"><option value="">Toutes les communes</option>' +
        communes.map(function (c) {
          return '<option value="' + esc(c) + '">' + esc(c) + "</option>";
        }).join("") +
        "</select>" +
        '<div class="compteur"></div>' +
        '<button type="button" class="btn-popup btn-reinit">Tout réafficher</button>';

      panneau.recherche = div.querySelector(".champ-recherche");
      panneau.select = div.querySelector(".champ-commune");
      panneau.compteur = div.querySelector(".compteur");

      panneau.recherche.addEventListener("change", function () {
        const v = panneau.recherche.value.trim().toLowerCase();
        if (!v) { return; }
        const trouve =
          tous.find(function (i) { return i.nom.toLowerCase() === v; }) ||
          tous.find(function (i) { return i.nom.toLowerCase().indexOf(v) !== -1; });
        if (!trouve) { return; }
        if (!categories[trouve.categorie].groupe.hasLayer(trouve.marker)) {
          reinitialiserFiltres();
          panneau.recherche.value = trouve.nom;
        }
        map.once("moveend", function () { trouve.marker.openPopup(); });
        map.flyTo(trouve.marker.getLatLng(), 17);
      });

      panneau.select.addEventListener("change", function () {
        communeChoisie = panneau.select.value;
        appliquerFiltres();
        cadrerSurVisibles();
      });

      div.querySelector(".btn-reinit").addEventListener("click", function () {
        reinitialiserFiltres();
        cadrerSurVisibles();
      });

      bloquerCarte(div);
      return div;
    };
    ctrl.addTo(map);
  }

  // ---------- Légende interactive des établissements ----------
  function creerLegendeEtablissements() {
    const legende = L.control({ position: "bottomright" });
    legende.onAdd = function () {
      const div = L.DomUtil.create("div", "legende");
      div.innerHTML = "<strong>Établissements</strong>";
      Object.keys(categories).sort().forEach(function (nom) {
        const c = categories[nom];
        const ligne = L.DomUtil.create("label", "ligne-legende", div);
        ligne.innerHTML =
          '<input type="checkbox" checked>' +
          '<span class="pastille" style="background:' + c.couleur + '"></span>' +
          esc(nom) + " <em>(" + c.total + ")</em>";
        c.checkbox = ligne.querySelector("input");
        c.checkbox.addEventListener("change", function (ev) {
          c.actif = ev.target.checked;
          appliquerFiltres();
        });
      });
      bloquerCarte(div);
      return div;
    };
    legende.addTo(map);
  }

  // ---------- ÉTABLISSEMENTS ----------
  chargerJSON(window.API_URLS.etablissements)
    .then(function (data) {
      data.features.forEach(function (f) {
        const p = f.properties;
        const nomCat = p.categorie || "Non classé";

        if (!categories[nomCat]) {
          let c = (p.couleur || "").trim();
          if (nomCat === "Non classé") {
            c = GRIS;
          } else if (!c || c.toLowerCase() === GRIS) {
            c = PALETTE[nbPalette % PALETTE.length];
            nbPalette++;
            couleursAuto = true;
          }
          categories[nomCat] = {
            couleur: c,
            groupe: L.layerGroup().addTo(map),
            total: 0,
            actif: true,
            checkbox: null,
          };
        }
        const cat = categories[nomCat];
        cat.total++;

        const latlng = L.latLng(f.geometry.coordinates[1], f.geometry.coordinates[0]);
        const marker = L.circleMarker(latlng, {
          radius: 7,
          color: "#ffffff",
          weight: 1.5,
          fillColor: cat.couleur,
          fillOpacity: 0.95,
        });

        marker.bindTooltip(esc(p.nom), { direction: "top", offset: [0, -6] });
        marker.bindPopup(
          '<div class="popup-etab"><h4>' + esc(p.nom) + "</h4>" +
          '<span class="badge-cat" style="background:' + cat.couleur + '">' +
          esc(nomCat) + "</span>" +
          "<p>Commune : " + esc(p.commune || "non renseignée") + "</p>" +
          '<button type="button" class="btn-popup btn-zoom">Zoomer ici</button></div>'
        );

        marker.on("mouseover", function () { marker.setRadius(10); marker.bringToFront(); });
        marker.on("mouseout", function () { marker.setRadius(7); });
        marker.on("popupopen", function (ev) {
          const b = ev.popup.getElement().querySelector(".btn-zoom");
          if (b) { b.onclick = function () { map.flyTo(latlng, 17); }; }
        });

        cat.groupe.addLayer(marker);
        tous.push({
          nom: p.nom,
          commune: p.commune || "",
          categorie: nomCat,
          marker: marker,
        });
      });

      creerPanneau();
      creerLegendeEtablissements();
      appliquerFiltres();

      if (tous.length) {
        map.fitBounds(
          L.latLngBounds(tous.map(function (i) { return i.marker.getLatLng(); })),
          { padding: [40, 40] }
        );
      }
      if (couleursAuto) {
        console.warn("Certaines catégories n'ont pas de couleur dans l'admin : " +
                     "couleurs automatiques utilisées.");
      }
    })
    .catch(function (err) { console.error("Établissements :", err); });

  // ---------- COMMUNES ----------
  chargerJSON(window.API_URLS.communes)
    .then(function (data) {
      // Couleur de chaque commune (automatique si non renseignée dans l'admin)
      const noms = Array.from(
        new Set(data.features.map(function (f) { return f.properties.nom; }))
      ).sort();
      const brutes = {};
      data.features.forEach(function (f) { brutes[f.properties.nom] = (f.properties.couleur || "").toLowerCase(); });
      const toutesParDefaut = noms.every(function (n) {
        return !brutes[n] || brutes[n] === BLEU_DEFAUT;
      });
      const couleursCommunes = {};
      noms.forEach(function (nom, i) {
        couleursCommunes[nom] = toutesParDefaut
          ? "hsl(" + Math.round((i * 360) / noms.length) + ", 55%, 55%)"
          : (brutes[nom] || BLEU_DEFAUT);
      });

      const couche = L.geoJSON(data, {
        style: function (f) {
          return {
            color: "#ffffff",
            weight: 1.5,
            fillColor: couleursCommunes[f.properties.nom],
            fillOpacity: 0.3,
          };
        },
        onEachFeature: function (f, layer) {
          const nom = f.properties.nom;
          layer.bindTooltip(esc(nom), { sticky: true });
          layer.on("mouseover", function (ev) {
            ev.target.setStyle({ weight: 3, fillOpacity: 0.5 });
          });
          layer.on("mouseout", function (ev) { couche.resetStyle(ev.target); });

          layer.bindPopup(function () {
            const n = tous.filter(function (i) { return i.commune === nom; }).length;
            return '<div class="popup-etab"><h4>' + esc(nom) + "</h4>" +
              "<p>" + n + " établissement(s)</p>" +
              (n > 0
                ? '<button type="button" class="btn-popup btn-voir">Voir ses établissements</button>'
                : "") +
              "</div>";
          });
          layer.on("popupopen", function (ev) {
            const b = ev.popup.getElement().querySelector(".btn-voir");
            if (b) {
              b.onclick = function () {
                if (panneau.select) {
                  panneau.select.value = nom;
                  panneau.select.dispatchEvent(new Event("change"));
                }
                map.closePopup();
              };
            }
          });
        },
      }).addTo(map);
      couche.bringToBack();

      // Légende des communes : repliable, fermée par défaut
      const legende = L.control({ position: "bottomleft" });
      legende.onAdd = function () {
        const div = L.DomUtil.create("div", "legende legende-communes replie");
        div.innerHTML =
          '<div class="entete" role="button" tabindex="0">' +
          '<span class="fleche">▸</span> Communes (' + noms.length + ")</div>" +
          '<div class="contenu"></div>';

        const contenu = div.querySelector(".contenu");
        noms.forEach(function (nom) {
          const l = L.DomUtil.create("div", "ligne-legende", contenu);
          l.innerHTML = '<span class="pastille carre" style="background:' +
                        couleursCommunes[nom] + '"></span>' + esc(nom);
        });

        const bascule = L.DomUtil.create("label", "ligne-legende bascule", contenu);
        bascule.innerHTML = '<input type="checkbox" checked> Afficher les limites';
        bascule.querySelector("input").addEventListener("change", function (ev) {
          if (ev.target.checked) { couche.addTo(map); couche.bringToBack(); }
          else { map.removeLayer(couche); }
        });

        const entete = div.querySelector(".entete");
        function basculer() {
          const replie = div.classList.toggle("replie");
          entete.querySelector(".fleche").textContent = replie ? "▸" : "▾";
        }
        entete.addEventListener("click", basculer);
        entete.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); basculer(); }
        });

        bloquerCarte(div);
        return div;
      };
      legende.addTo(map);
    })
    .catch(function (err) { console.error("Communes :", err); });
});