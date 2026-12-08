// Mode clair ou sombre : suit le réglage de l'appareil, sauf si le visiteur a choisi avec le bouton.
(function () {
  var racine = document.documentElement;
  var choix = localStorage.getItem("theme");
  var systeme = window.matchMedia("(prefers-color-scheme: dark)");

  function appliquer(theme) {
    racine.dataset.theme = theme;
    var bouton = document.querySelector(".bouton-theme");
    if (bouton) {
      bouton.setAttribute("aria-label", theme === "sombre" ? "Passer en mode clair" : "Passer en mode sombre");
    }
  }

  // Appliqué avant l'affichage de la page, pour éviter un flash de la mauvaise couleur
  appliquer(choix || (systeme.matches ? "sombre" : "clair"));

  systeme.addEventListener("change", function (e) {
    if (!localStorage.getItem("theme")) appliquer(e.matches ? "sombre" : "clair");
  });

  document.addEventListener("DOMContentLoaded", function () {
    var bouton = document.querySelector(".bouton-theme");
    if (!bouton) return;
    appliquer(racine.dataset.theme);
    bouton.addEventListener("click", function () {
      var nouveau = racine.dataset.theme === "sombre" ? "clair" : "sombre";
      localStorage.setItem("theme", nouveau);
      appliquer(nouveau);
    });
  });
})();
