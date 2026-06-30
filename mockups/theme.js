/* Mockup-only palette switcher. Persists choice across pages via localStorage.
   Palette 1 = Viridian (default, :root). Palette 2 = Espresso ([data-theme]). */
(function () {
  var KEY = "cc-theme";
  var current = localStorage.getItem(KEY) || "viridian";
  document.documentElement.setAttribute("data-theme", current);

  var THEMES = [
    ["viridian", "Viridian"],
    ["espresso", "Espresso"]
  ];

  function build() {
    var bar = document.createElement("div");
    bar.className = "theme-switcher";
    THEMES.forEach(function (t) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = t[1];
      if (current === t[0]) b.className = "active";
      b.addEventListener("click", function () {
        current = t[0];
        localStorage.setItem(KEY, current);
        document.documentElement.setAttribute("data-theme", current);
        bar.querySelectorAll("button").forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
      });
      bar.appendChild(b);
    });
    document.body.appendChild(bar);
  }

  if (document.readyState !== "loading") build();
  else document.addEventListener("DOMContentLoaded", build);
})();
