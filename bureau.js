// Le bureau : ouvrir, fermer, déplacer les fenêtres, et l'heure de Kinshasa dans la barre.
// Sans JavaScript, chaque icône reste un lien vers la page du projet ou la version simple.
(function () {
  var ecran = document.querySelector(".ecran");
  var telephone = window.matchMedia("(max-width: 700px)");
  var plan = 10;
  var decalage = 0;

  function fenetre(id) {
    return document.getElementById("fenetre-" + id);
  }

  function premierPlan(f) {
    f.style.zIndex = ++plan;
    document.querySelectorAll(".fenetre").forEach(function (autre) {
      autre.classList.toggle("active", autre === f);
    });
  }

  // Chaque nouvelle fenêtre s'ouvre un peu en décalé de la précédente, sans sortir de l'écran
  function placer(f) {
    if (telephone.matches) return;
    var largeur = ecran.clientWidth;
    var hauteur = ecran.clientHeight;
    var x = Math.round((largeur - f.offsetWidth) / 2) + 40 + decalage * 28;
    var y = 32 + decalage * 28;
    decalage = (decalage + 1) % 6;
    f.style.left = Math.max(16, Math.min(largeur - f.offsetWidth - 16, x)) + "px";
    f.style.top = Math.max(16, Math.min(hauteur - f.offsetHeight - 16, y)) + "px";
  }

  function ouvrir(id, declencheur) {
    var f = fenetre(id);
    if (!f) return false;
    if (f.hidden) {
      f.hidden = false;
      placer(f);
      f.querySelector(".fenetre-contenu").scrollTop = 0;
    }
    premierPlan(f);
    if (declencheur) {
      f.declencheur = declencheur;
      f.querySelector(".fermer").focus({ preventScroll: true });
    }
    return true;
  }

  function fermer(f) {
    f.hidden = true;
    if (f.declencheur) f.declencheur.focus({ preventScroll: true });
  }

  document.addEventListener("click", function (e) {
    var lien = e.target.closest("[data-fenetre]");
    if (lien) {
      if (ouvrir(lien.dataset.fenetre, lien)) e.preventDefault();
      return;
    }
    var bouton = e.target.closest(".fermer");
    if (bouton) fermer(bouton.closest(".fenetre"));
  });

  document.addEventListener("pointerdown", function (e) {
    var f = e.target.closest(".fenetre");
    if (f) premierPlan(f);
  });

  // Échap ferme la fenêtre du dessus
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var ouvertes = Array.prototype.filter.call(document.querySelectorAll(".fenetre"), function (f) {
      return !f.hidden;
    });
    if (!ouvertes.length) return;
    ouvertes.sort(function (a, b) { return Number(b.style.zIndex) - Number(a.style.zIndex); });
    fermer(ouvertes[0]);
  });

  // Déplacer une fenêtre en tirant sa barre de titre (pas sur téléphone, où elles prennent tout l'écran)
  document.querySelectorAll(".fenetre-barre").forEach(function (barre) {
    barre.addEventListener("pointerdown", function (e) {
      if (telephone.matches || e.button !== 0 || e.target.closest("button")) return;
      var f = barre.closest(".fenetre");
      var depart = { x: e.clientX - f.offsetLeft, y: e.clientY - f.offsetTop };
      barre.setPointerCapture(e.pointerId);

      function bouger(ev) {
        var x = ev.clientX - depart.x;
        var y = ev.clientY - depart.y;
        // On garde toujours un bout de la barre à l'écran pour pouvoir la rattraper
        f.style.left = Math.max(80 - f.offsetWidth, Math.min(ecran.clientWidth - 80, x)) + "px";
        f.style.top = Math.max(0, Math.min(ecran.clientHeight - 48, y)) + "px";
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

  // L'heure qu'il est à Kinshasa, quel que soit le pays du visiteur
  var horloge = document.querySelector(".heure time");
  function heure() {
    var maintenant = new Date();
    horloge.textContent = maintenant.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kinshasa" });
    horloge.dateTime = maintenant.toISOString();
  }
  heure();
  setInterval(heure, 15000);

  // La fenêtre d'accueil est ouverte à l'arrivée, sans prendre le focus
  ouvrir("accueil");
})();
