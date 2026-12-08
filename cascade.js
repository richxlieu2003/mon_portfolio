// Cascade au défilement : les éléments qui entrent ensemble à l'écran apparaissent l'un après l'autre.
// Sans JavaScript, ou si le visiteur a demandé moins d'animations, tout reste affiché normalement.
(function () {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var elements = document.querySelectorAll(".tuile, .savoir-faire li, .icones li, .bloc figure");
  if (!elements.length) return;

  document.documentElement.classList.add("cascade-active");

  var observateur = new IntersectionObserver(function (entrees) {
    // Ordre de lecture : de haut en bas, puis de gauche à droite
    var visibles = entrees
      .filter(function (e) { return e.isIntersecting; })
      .sort(function (a, b) {
        return (a.boundingClientRect.top - b.boundingClientRect.top) || (a.boundingClientRect.left - b.boundingClientRect.left);
      });

    visibles.forEach(function (entree, rang) {
      entree.target.style.transitionDelay = rang * 120 + "ms";
      entree.target.classList.add("visible");
      observateur.unobserve(entree.target);
    });
  }, { rootMargin: "0px 0px -10% 0px" });

  elements.forEach(function (el) { observateur.observe(el); });
})();
