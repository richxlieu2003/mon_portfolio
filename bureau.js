// Le bureau : fenêtres (ouvrir, réduire, agrandir, fermer, déplacer), barre des tâches,
// menu Démarrer, heure de Kinshasa et court écran de démarrage.
// Sans JavaScript, chaque icône reste un lien vers la page du projet ou la version simple.
(function () {
  var ecran = document.querySelector(".ecran");
  var taches = document.querySelector(".taches");
  var menu = document.getElementById("menu-demarrer");
  var boutonDemarrer = document.querySelector(".demarrer");
  var telephone = window.matchMedia("(max-width: 700px)");
  var plan = 10;
  var decalage = 0;

  function fenetre(id) {
    return document.getElementById("fenetre-" + id);
  }

  // L'icône de chaque fenêtre (celle du bureau) est reprise dans sa barre de titre et dans la barre des tâches
  function iconeDe(id) {
    var source = document.querySelector('.icones-bureau [data-fenetre="' + id + '"]');
    var visuel = source && source.querySelector("img, svg");
    return visuel ? visuel.cloneNode(true) : null;
  }

  document.querySelectorAll(".fenetre").forEach(function (f) {
    var icone = iconeDe(f.id.replace("fenetre-", ""));
    if (icone) {
      icone.classList.add("icone-titre");
      icone.removeAttribute("width");
      icone.removeAttribute("height");
      var barre = f.querySelector(".fenetre-barre");
      barre.insertBefore(icone, barre.firstChild);
    }
  });

  function fenetreDuDessus() {
    var visibles = Array.prototype.filter.call(document.querySelectorAll(".fenetre"), function (f) {
      return !f.hidden && !f.classList.contains("reduite");
    });
    visibles.sort(function (a, b) { return Number(b.style.zIndex) - Number(a.style.zIndex); });
    return visibles[0] || null;
  }

  function majTaches() {
    var dessus = fenetreDuDessus();
    taches.querySelectorAll(".tache").forEach(function (t) {
      t.classList.toggle("active", t.fenetre === dessus);
      t.setAttribute("aria-pressed", t.fenetre === dessus ? "true" : "false");
    });
    document.querySelectorAll(".fenetre").forEach(function (f) {
      f.classList.toggle("active", f === dessus);
    });
  }

  function premierPlan(f) {
    f.style.zIndex = ++plan;
    majTaches();
  }

  // Chaque nouvelle fenêtre s'ouvre un peu en décalé de la précédente, sans sortir de l'écran
  function placer(f) {
    if (telephone.matches) return;
    var largeur = ecran.clientWidth;
    var hauteur = ecran.clientHeight;
    var x = Math.round((largeur - f.offsetWidth) / 2) + 40 + decalage * 28;
    var y = 28 + decalage * 28;
    decalage = (decalage + 1) % 6;
    f.style.left = Math.max(16, Math.min(largeur - f.offsetWidth - 16, x)) + "px";
    f.style.top = Math.max(16, Math.min(hauteur - f.offsetHeight - 16, y)) + "px";
  }

  function ajouterTache(f) {
    var bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "tache";
    bouton.fenetre = f;
    var icone = iconeDe(f.id.replace("fenetre-", ""));
    if (icone) bouton.appendChild(icone);
    var nom = document.createElement("span");
    nom.textContent = f.querySelector(".fenetre-barre h2").textContent;
    bouton.appendChild(nom);
    bouton.addEventListener("click", function () {
      // Comme sur un vrai ordinateur : la fenêtre du dessus se réduit, une autre revient devant
      if (f === fenetreDuDessus()) reduire(f);
      else { f.classList.remove("reduite"); premierPlan(f); }
    });
    f.tache = bouton;
    taches.appendChild(bouton);
  }

  function ouvrir(id, declencheur) {
    var f = fenetre(id);
    if (!f) return false;
    if (f.hidden) {
      f.hidden = false;
      placer(f);
      f.querySelector(".fenetre-contenu").scrollTop = 0;
      ajouterTache(f);
    }
    f.classList.remove("reduite");
    premierPlan(f);
    if (declencheur) {
      f.declencheur = declencheur;
      f.querySelector(".fermer").focus({ preventScroll: true });
    }
    return true;
  }

  function reduire(f) {
    f.classList.add("reduite");
    majTaches();
  }

  function fermer(f) {
    f.hidden = true;
    f.classList.remove("reduite", "agrandie");
    if (f.tache) { f.tache.remove(); f.tache = null; }
    majTaches();
    if (f.declencheur && document.body.contains(f.declencheur)) f.declencheur.focus({ preventScroll: true });
  }

  function basculerAgrandie(f) {
    var agrandie = f.classList.toggle("agrandie");
    f.querySelector(".agrandir").setAttribute("aria-label", (agrandie ? "Restaurer " : "Agrandir ") + f.querySelector(".fenetre-barre h2").textContent);
    premierPlan(f);
  }

  function basculerMenu(ouvert) {
    menu.hidden = !ouvert;
    boutonDemarrer.setAttribute("aria-expanded", ouvert ? "true" : "false");
    if (ouvert) {
      var premier = menu.querySelector("a");
      if (premier) premier.focus({ preventScroll: true });
    }
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest(".demarrer")) {
      basculerMenu(menu.hidden);
      return;
    }
    if (!menu.hidden && !e.target.closest(".menu-demarrer")) basculerMenu(false);

    var lien = e.target.closest("[data-fenetre]");
    if (lien) {
      if (!menu.hidden) basculerMenu(false);
      var declencheur = lien.closest(".menu-demarrer") ? boutonDemarrer : lien;
      if (ouvrir(lien.dataset.fenetre, declencheur)) e.preventDefault();
      return;
    }
    if (!menu.hidden && e.target.closest(".menu-demarrer a")) basculerMenu(false);

    var f = e.target.closest(".fenetre");
    if (!f) return;
    if (e.target.closest(".fermer")) fermer(f);
    else if (e.target.closest(".reduire")) reduire(f);
    else if (e.target.closest(".agrandir")) basculerAgrandie(f);
  });

  document.addEventListener("pointerdown", function (e) {
    var f = e.target.closest(".fenetre");
    if (f && !e.target.closest(".fenetre-boutons")) premierPlan(f);
  });

  // Double-clic sur la barre de titre : agrandir ou restaurer
  document.querySelectorAll(".fenetre-barre").forEach(function (barre) {
    barre.addEventListener("dblclick", function (e) {
      if (telephone.matches || e.target.closest("button")) return;
      basculerAgrandie(barre.closest(".fenetre"));
    });
  });

  // Échap ferme le menu Démarrer s'il est ouvert, sinon la fenêtre du dessus
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!menu.hidden) { basculerMenu(false); boutonDemarrer.focus(); return; }
    var dessus = fenetreDuDessus();
    if (dessus) fermer(dessus);
  });

  // Déplacer une fenêtre en tirant sa barre de titre (pas sur téléphone, ni quand elle est agrandie)
  document.querySelectorAll(".fenetre-barre").forEach(function (barre) {
    barre.addEventListener("pointerdown", function (e) {
      var f = barre.closest(".fenetre");
      if (telephone.matches || e.button !== 0 || e.target.closest("button") || f.classList.contains("agrandie")) return;
      var depart = { x: e.clientX - f.offsetLeft, y: e.clientY - f.offsetTop };
      barre.setPointerCapture(e.pointerId);

      function bouger(ev) {
        var x = ev.clientX - depart.x;
        var y = ev.clientY - depart.y;
        // On garde toujours un bout de la barre à l'écran pour pouvoir la rattraper
        f.style.left = Math.max(120 - f.offsetWidth, Math.min(ecran.clientWidth - 120, x)) + "px";
        f.style.top = Math.max(0, Math.min(ecran.clientHeight - 40, y)) + "px";
      }
      function lacher() {
        barre.removeEventListener("pointermove", bouger);
        barre.removeEventListener("pointerup", lacher);
        barre.removeEventListener("pointercancel", lacher);
      }
      barre.addEventListener("pointermove", bouger);
      barre.addEventListener("pointerup", lacher);
      barre.addEventListener("pointercancel", lacher);
    });
  });

  // L'heure et la date à Kinshasa, quel que soit le pays du visiteur
  var horloge = document.querySelector(".heure time");
  var date = document.querySelector(".heure .date");
  function heure() {
    var maintenant = new Date();
    horloge.textContent = maintenant.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kinshasa" });
    horloge.dateTime = maintenant.toISOString();
    date.textContent = maintenant.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Africa/Kinshasa" });
  }
  heure();
  setInterval(heure, 15000);

  // Écran de démarrage : moins d'une seconde, une fois par visite, jamais si le visiteur limite les animations
  var demarrage = document.querySelector(".demarrage");
  var dejaVu = false;
  try { dejaVu = sessionStorage.getItem("bureau-demarre") === "oui"; sessionStorage.setItem("bureau-demarre", "oui"); } catch (err) {}
  if (!dejaVu && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    demarrage.hidden = false;
    setTimeout(function () {
      demarrage.classList.add("fini");
      setTimeout(function () { demarrage.hidden = true; }, 250);
    }, 900);
  }

  // La fenêtre d'accueil est ouverte à l'arrivée, sans prendre le focus
  ouvrir("accueil");
})();
