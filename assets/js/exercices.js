/* Exercices interactifs des pages de contenu : entrainement aux tables,
   table de 9 sur les doigts, table de Pythagore. Aucun stockage, aucun envoi. */
(function () {
  "use strict";
  var EN = document.documentElement.lang === "en";
  var T = EN ? {
    question: "Question", sur: "of", justes: "right",
    juste: ["Right!", "Well done!", "Spot on!", "Yes!"],
    faux: function (c) { return "Not quite: " + c + ". It will come back."; },
    vide: "Type an answer first.",
    fin: function (j, n) { return j + " right out of " + n; },
    revoir: "To practise again:", parfait: "Every answer right. Ready for the next table?",
    rejouer: "Play again", effacer: "Delete", valider: "Check",
    choisir: "Pick at least one table.",
    tables: "Tables to practise", ta: "times table",
    reponse: "Your answer"
  } : {
    question: "Question", sur: "sur", justes: "justes",
    juste: ["Juste !", "Bravo !", "Exact !", "Oui !"],
    faux: function (c) { return "Pas tout à fait : " + c + ". Ce calcul reviendra."; },
    vide: "Tape d'abord une réponse.",
    fin: function (j, n) { return j + " justes sur " + n; },
    revoir: "À revoir :", parfait: "Tout est juste. Prêt pour la table suivante ?",
    rejouer: "Rejouer", effacer: "Effacer", valider: "Valider",
    choisir: "Choisis au moins une table.",
    tables: "Tables à travailler", ta: "table de",
    reponse: "Ta réponse"
  };

  function el(tag, attrs, txt) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (txt != null) e.textContent = txt;
    return e;
  }
  function hasard(n) { return Math.floor(Math.random() * n); }
  function melange(a) { for (var i = a.length - 1; i > 0; i--) { var j = hasard(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- Entrainement : une serie de calculs avec pave numerique ---------- */
  function Quiz(box) {
    this.box = box;
    this.tables = (box.getAttribute("data-tables") || "2,3,4,5,6,7,8,9").split(",").map(Number);
    this.op = box.getAttribute("data-op") || "mul"; // mul, div, trou, mix
    this.total = parseInt(box.getAttribute("data-total") || "10", 10);
    this.choix = box.hasAttribute("data-choix");
    this.build();
    this.start();
  }
  Quiz.prototype.build = function () {
    var self = this, b = this.box;
    var ns = b.querySelector("noscript"); if (ns) ns.remove();
    if (this.choix) {
      var fs = el("fieldset", { "class": "exo-tables" });
      fs.appendChild(el("legend", null, T.tables));
      for (var t = 2; t <= 9; t++) {
        var on = this.tables.indexOf(t) >= 0;
        var bt = el("button", { type: "button", "aria-pressed": on ? "true" : "false", "aria-label": (EN ? t + " " + T.ta : T.ta + " " + t) }, "×" + t);
        bt.dataset.t = t;
        bt.addEventListener("click", function () {
          var p = this.getAttribute("aria-pressed") === "true";
          this.setAttribute("aria-pressed", p ? "false" : "true");
          self.tables = [].slice.call(fs.querySelectorAll("button[aria-pressed=true]")).map(function (x) { return +x.dataset.t; });
          self.start();
        });
        fs.appendChild(bt);
      }
      b.appendChild(fs);
    }
    this.etat = el("div", { "class": "exo-etat" });
    this.num = el("span"); this.pts = el("span");
    this.etat.appendChild(this.num); this.etat.appendChild(this.pts);
    this.calc = el("p", { "class": "exo-calcul", "aria-live": "polite" });
    this.retour = el("p", { "class": "exo-retour", "role": "status" });
    this.pave = el("div", { "class": "pave", "role": "group", "aria-label": T.reponse });
    var touches = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "eff", "0", "ok"];
    touches.forEach(function (k) {
      var lab = k === "eff" ? "⌫" : k === "ok" ? "OK" : k;
      var bt = el("button", { type: "button" }, lab);
      if (k === "eff") { bt.className = "eff"; bt.setAttribute("aria-label", T.effacer); }
      if (k === "ok") { bt.className = "ok"; }
      bt.addEventListener("click", function () { self.touche(k); });
      self.pave.appendChild(bt);
    });
    this.fin = el("div", { "class": "exo-fin", hidden: "" });
    this.jeu = el("div");
    [this.etat, this.calc, this.retour, this.pave].forEach(function (x) { self.jeu.appendChild(x); });
    b.appendChild(this.jeu); b.appendChild(this.fin);
    b.addEventListener("keydown", function (e) {
      if (e.target.closest && e.target.closest(".exo-tables")) return;
      if (/^[0-9]$/.test(e.key)) { self.touche(e.key); e.preventDefault(); }
      else if (e.key === "Backspace") { self.touche("eff"); e.preventDefault(); }
      else if (e.key === "Enter" && !self.jeu.hidden && e.target.tagName !== "A") { self.touche("ok"); e.preventDefault(); }
    });
  };
  Quiz.prototype.fait = function () {
    var a = this.tables[hasard(this.tables.length)], b = 1 + hasard(10);
    var op = this.op === "mix" ? ["mul", "div", "trou"][hasard(3)] : this.op;
    if (op === "div") return { op: op, txt: [a * b, "÷", a], rep: b, corr: (a * b) + " ÷ " + a + " = " + b };
    if (op === "trou") return { op: op, txt: [a, "×", "?", a * b], rep: b, corr: a + " × " + b + " = " + (a * b) };
    if (hasard(2)) { var t = a; a = b; b = t; }
    return { op: op, txt: [a, "×", b], rep: a * b, corr: a + " × " + b + " = " + (a * b) };
  };
  Quiz.prototype.start = function () {
    this.jeu.hidden = false; this.fin.hidden = true;
    if (!this.tables.length) { this.calc.textContent = ""; this.retour.className = "exo-retour"; this.retour.textContent = T.choisir; this.pave.hidden = true; return; }
    this.pave.hidden = false;
    this.file = []; var vus = {};
    var essais = 0;
    while (this.file.length < this.total && essais < 400) {
      var f = this.fait(); essais++;
      var cle = f.txt.join(" ");
      if (vus[cle] && essais < 200) continue;
      vus[cle] = 1; this.file.push(f);
    }
    this.i = 0; this.justes = 0; this.rates = []; this.saisie = ""; this.bloque = false;
    this.retour.textContent = ""; this.retour.className = "exo-retour";
    this.affiche();
  };
  Quiz.prototype.affiche = function () {
    var f = this.file[this.i];
    this.num.textContent = T.question + " " + (this.i + 1) + " " + T.sur + " " + this.file.length;
    this.pts.textContent = this.justes + " " + T.justes;
    this.calc.textContent = "";
    var s = this.saisie || " ";
    function rep() { return el("span", { "class": "rep" }, s); }
    if (f.op === "trou") {
      this.calc.appendChild(document.createTextNode(f.txt[0] + " "));
      this.calc.appendChild(el("span", { "class": "op" }, "×"));
      this.calc.appendChild(document.createTextNode(" "));
      this.calc.appendChild(rep());
      this.calc.appendChild(document.createTextNode(" "));
      this.calc.appendChild(el("span", { "class": "op" }, "="));
      this.calc.appendChild(document.createTextNode(" " + f.txt[3]));
    } else {
      this.calc.appendChild(document.createTextNode(f.txt[0] + " "));
      this.calc.appendChild(el("span", { "class": "op" }, f.txt[1]));
      this.calc.appendChild(document.createTextNode(" " + f.txt[2] + " "));
      this.calc.appendChild(el("span", { "class": "op" }, "="));
      this.calc.appendChild(document.createTextNode(" "));
      this.calc.appendChild(rep());
    }
  };
  Quiz.prototype.touche = function (k) {
    if (this.jeu.hidden || this.bloque || this.pave.hidden) return;
    if (k === "eff") { this.saisie = this.saisie.slice(0, -1); this.affiche(); return; }
    if (k === "ok") { this.valide(); return; }
    if (this.saisie.length < 3) { this.saisie += k; this.affiche(); }
  };
  Quiz.prototype.valide = function () {
    var self = this, f = this.file[this.i];
    if (this.saisie === "") { this.retour.className = "exo-retour"; this.retour.textContent = T.vide; return; }
    var ok = parseInt(this.saisie, 10) === f.rep;
    if (ok) {
      this.justes++;
      this.retour.className = "exo-retour juste";
      this.retour.textContent = T.juste[hasard(T.juste.length)];
    } else {
      this.retour.className = "exo-retour faux";
      this.retour.textContent = T.faux(f.corr);
      if (this.rates.indexOf(f.corr) < 0) this.rates.push(f.corr);
      if (!f.revu) {
        var copie = { op: f.op, txt: f.txt, rep: f.rep, corr: f.corr, revu: true };
        var pos = Math.min(this.file.length, this.i + 3);
        this.file.splice(pos, 0, copie);
      }
    }
    this.bloque = true;
    setTimeout(function () {
      self.bloque = false; self.saisie = ""; self.i++;
      if (self.i >= self.file.length) self.termine();
      else { self.retour.textContent = ""; self.retour.className = "exo-retour"; self.affiche(); }
    }, ok ? 700 : 1900);
  };
  Quiz.prototype.termine = function () {
    var self = this, z = this.fin;
    z.textContent = "";
    z.appendChild(el("p", { "class": "score", role: "status" }, T.fin(this.justes, this.file.length)));
    if (this.rates.length) {
      z.appendChild(el("p", null, T.revoir));
      var ul = el("ul");
      this.rates.forEach(function (c) { ul.appendChild(el("li", null, c)); });
      z.appendChild(ul);
    } else {
      z.appendChild(el("p", null, T.parfait));
    }
    var bt = el("button", { type: "button", "class": "bouton bouton-or" }, T.rejouer);
    bt.addEventListener("click", function () { self.start(); var p = self.pave.querySelector("button"); if (p) p.focus(); });
    z.appendChild(el("br"));
    z.appendChild(bt);
    this.jeu.hidden = true; z.hidden = false;
    bt.focus();
  };

  /* ---------- Table de 9 sur les doigts ---------- */
  function Doigts(box) {
    var zone = box.querySelector(".doigts"), leg = box.querySelector(".doigts-legende");
    var ns = box.querySelector("noscript"); if (ns) ns.remove();
    var mains = [el("div", { "class": "main" }), el("div", { "class": "main" })];
    var boutons = [];
    for (var n = 1; n <= 10; n++) {
      var b = el("button", { type: "button", "aria-pressed": "false", "aria-label": (EN ? "Fold finger " + n : "Plier le doigt " + n) }, String(n));
      b.dataset.n = n;
      b.addEventListener("click", function () { choisir(+this.dataset.n); });
      boutons.push(b);
      mains[n <= 5 ? 0 : 1].appendChild(b);
    }
    zone.appendChild(mains[0]); zone.appendChild(mains[1]);
    function choisir(n) {
      boutons.forEach(function (b) {
        var bas = +b.dataset.n === n;
        b.classList.toggle("baisse", bas);
        b.setAttribute("aria-pressed", bas ? "true" : "false");
      });
      var g = n - 1, d = 10 - n;
      leg.textContent = "";
      var s = el("strong", null, "9 × " + n + " = " + (9 * n));
      leg.appendChild(s);
      leg.appendChild(el("br"));
      leg.appendChild(document.createTextNode(EN
        ? g + " finger" + (g > 1 ? "s" : "") + " before the folded one = " + g + " ten" + (g > 1 ? "s" : "") + ", " + d + " finger" + (d > 1 ? "s" : "") + " after it = " + d + " unit" + (d > 1 ? "s" : "") + "."
        : g + " doigt" + (g > 1 ? "s" : "") + " avant le doigt plié = " + g + " dizaine" + (g > 1 ? "s" : "") + ", " + d + " doigt" + (d > 1 ? "s" : "") + " après = " + d + " unité" + (d > 1 ? "s" : "") + "."));
    }
    choisir(3);
  }

  /* ---------- Table de Pythagore ---------- */
  function Pytha(box) {
    var zone = box.querySelector(".pytha-zone"), leg = box.querySelector(".pytha-legende"), cas = box.querySelector("input[type=checkbox]");
    var ns = box.querySelector("noscript"); if (ns) ns.remove();
    var tab = el("table", { "class": "pytha" });
    tab.appendChild(el("caption", { "class": "passer" }, EN ? "Multiplication grid from 1 to 9" : "Table de Pythagore de 1 à 9"));
    var tr = el("tr"); tr.appendChild(el("th", { scope: "col" }, "×"));
    for (var c = 1; c <= 9; c++) tr.appendChild(el("th", { scope: "col" }, String(c)));
    var thead = el("thead"); thead.appendChild(tr); tab.appendChild(thead);
    var tb = el("tbody");
    for (var l = 1; l <= 9; l++) {
      var r = el("tr"); r.appendChild(el("th", { scope: "row" }, String(l)));
      for (var k = 1; k <= 9; k++) {
        var td = el("td");
        td.dataset.l = l; td.dataset.c = k;
        if (l === 1 || k === 1) td.className = "unite";
        else if (k < l) td.className = "double";
        var b = el("button", { type: "button", "aria-label": l + " × " + k + " = " + (l * k) }, String(l * k));
        b.addEventListener("click", function () { montre(this.parentNode); });
        td.appendChild(b); r.appendChild(td);
      }
      tb.appendChild(r);
    }
    tab.appendChild(tb); zone.appendChild(tab);
    function montre(td) {
      var l = +td.dataset.l, c = +td.dataset.c;
      [].forEach.call(tab.querySelectorAll("td"), function (x) {
        x.classList.toggle("ligne", +x.dataset.l === l && +x.dataset.c <= c);
        x.classList.toggle("colonne", +x.dataset.c === c && +x.dataset.l <= l);
        x.classList.toggle("choisi", x === td);
      });
      var txt = l + " × " + c + " = " + (l * c);
      if (l !== c) txt += EN ? ", just like " + c + " × " + l + "." : ", comme " + c + " × " + l + ".";
      else txt += EN ? ", a square number." : ", un carré.";
      leg.textContent = txt;
    }
    if (cas) cas.addEventListener("change", function () { tab.classList.toggle("reduite", cas.checked); });
  }

  [].forEach.call(document.querySelectorAll("[data-exo=quiz]"), function (b) { new Quiz(b); });
  [].forEach.call(document.querySelectorAll("[data-exo=doigts]"), function (b) { Doigts(b); });
  [].forEach.call(document.querySelectorAll("[data-exo=pytha]"), function (b) { Pytha(b); });
})();
