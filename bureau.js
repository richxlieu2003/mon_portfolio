// Le bureau : fenêtres (ouvrir, réduire, agrandir, fermer, déplacer), barre des tâches,
// menu Démarrer, heure de Kinshasa et court écran de démarrage.
// Sans JavaScript, chaque icône reste un lien vers la page du projet ou la version simple.
(function () {
  var ecran = document.querySelector(".ecran");
  var taches = document.querySelector(".taches");
  var menu = document.getElementById("menu-demarrer");
  var boutonDemarrer = document.querySelector(".demarrer");
  var telephone = window.matchMedia("(max-width: 700px)");
  var mouvementLimite = window.matchMedia("(prefers-reduced-motion: reduce)");
  var plan = 10;
  var decalage = 0;

  // Courbes d'animation : la fenêtre arrive vite et se pose en douceur, elle part en accélérant
  var ENTREE = "cubic-bezier(0.2, 0.9, 0.25, 1)";
  var SORTIE = "cubic-bezier(0.4, 0, 0.9, 0.55)";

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
      return !f.hidden && !f.classList.contains("reduite") && !f.classList.contains("en-sortie");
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

  // Le rectangle d'où part une fenêtre et où elle revient : l'image de l'icône, sinon l'élément lui-même
  function rectDe(el) {
    if (!el || !document.body.contains(el)) return null;
    var visuel = el.querySelector && el.querySelector("img, svg");
    var r = (visuel || el).getBoundingClientRect();
    return r.width ? r : null;
  }

  // La transformation qui ramène la fenêtre à la taille et à la place de cette icône
  function versIcone(f, source) {
    if (!source) return "scale(0.92)";
    var r = f.getBoundingClientRect();
    var dx = source.left + source.width / 2 - (r.left + r.width / 2);
    var dy = source.top + source.height / 2 - (r.top + r.height / 2);
    var echelle = Math.max(0.04, Math.min(source.width / r.width, source.height / r.height));
    return "translate(" + dx + "px, " + dy + "px) scale(" + echelle + ")";
  }

  function animer(f, images, duree, courbe, fin) {
    if (f.animation) f.animation.cancel();
    if (mouvementLimite.matches) {
      // Visiteur qui limite les animations : un fondu très court, sans mouvement
      images = images.map(function (i) { return { opacity: i.opacity === undefined ? 1 : i.opacity }; });
      duree = 120;
      courbe = "linear";
    }
    var animation = f.animate(images, { duration: duree, easing: courbe });
    f.animation = animation;
    animation.onfinish = function () {
      f.animation = null;
      if (fin) fin();
    };
  }

  function entree(f, source) {
    f.classList.remove("en-sortie");
    animer(f, [
      { transform: versIcone(f, source), opacity: 0 },
      { transform: "none", opacity: 1 }
    ], 300, ENTREE);
  }

  function sortie(f, cible, fin) {
    f.classList.add("en-sortie");
    animer(f, [
      { transform: "none", opacity: 1 },
      { transform: versIcone(f, cible), opacity: 0 }
    ], 220, SORTIE, function () {
      f.classList.remove("en-sortie");
      fin();
    });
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
      else if (f.classList.contains("reduite")) { f.classList.remove("reduite"); premierPlan(f); entree(f, rectDe(bouton)); }
      else premierPlan(f);
    });
    f.tache = bouton;
    taches.appendChild(bouton);
  }

  // source : le rectangle de l'icône cliquée, mesuré avant que le menu Démarrer se referme
  function ouvrir(id, declencheur, source) {
    var f = fenetre(id);
    if (!f) return false;
    if (f.hidden) {
      f.hidden = false;
      placer(f);
      f.querySelector(".fenetre-contenu").scrollTop = 0;
      ajouterTache(f);
      premierPlan(f);
      entree(f, source);
    } else if (f.classList.contains("reduite") || f.classList.contains("en-sortie")) {
      f.classList.remove("reduite");
      premierPlan(f);
      entree(f, source || rectDe(f.tache));
    } else {
      premierPlan(f);
    }
    if (declencheur) {
      f.declencheur = declencheur;
      f.querySelector(".fermer").focus({ preventScroll: true });
    }
    return true;
  }

  // Réduire : la fenêtre rétrécit vers sa case dans la barre des tâches
  function reduire(f) {
    sortie(f, rectDe(f.tache), function () {
      f.classList.add("reduite");
      majTaches();
    });
    majTaches();
  }

  // Fermer : la fenêtre rétrécit vers l'icône qui l'a ouverte, puis disparaît
  function fermer(f) {
    var retour = f.declencheur && document.body.contains(f.declencheur) ? f.declencheur : null;
    sortie(f, rectDe(retour), function () {
      f.hidden = true;
      f.classList.remove("reduite", "agrandie");
      if (f.tache) { f.tache.remove(); f.tache = null; }
      majTaches();
    });
    majTaches();
    if (retour) retour.focus({ preventScroll: true });
  }

  // Agrandir ou restaurer : la fenêtre passe en douceur de son ancienne taille à la nouvelle
  function basculerAgrandie(f) {
    var avant = f.getBoundingClientRect();
    var agrandie = f.classList.toggle("agrandie");
    var apres = f.getBoundingClientRect();
    animer(f, [
      { transformOrigin: "0 0", transform: "translate(" + (avant.left - apres.left) + "px, " + (avant.top - apres.top) + "px) scale(" + avant.width / apres.width + ", " + avant.height / apres.height + ")" },
      { transformOrigin: "0 0", transform: "none" }
    ], 260, ENTREE);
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
      var source = rectDe(lien);
      if (!menu.hidden) basculerMenu(false);
      var declencheur = lien.closest(".menu-demarrer") ? boutonDemarrer : lien;
      if (ouvrir(lien.dataset.fenetre, declencheur, source)) e.preventDefault();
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
