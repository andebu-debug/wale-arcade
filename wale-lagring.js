// Wåle-lagring: sørger for at toppliste og fremgang blir husket
// når spillet spilles inne i Wåle Arcade på iPhone/iPad.
// Legg denne fila i spillet, og denne linja øverst i <head> i index.html:
//   <script src="wale-lagring.js"></script>
(function () {
  if (window.parent === window) return; // spilles ikke i Wåle Arcade – ingenting å gjøre
  var ls;
  try { ls = window.localStorage; } catch (e) { return; }
  var orgSet = Storage.prototype.setItem, orgRemove = Storage.prototype.removeItem, orgClear = Storage.prototype.clear;
  var klar = false, timer = null;

  function alt() {
    var o = {};
    for (var i = 0; i < ls.length; i++) { var k = ls.key(i); o[k] = ls.getItem(k); }
    return o;
  }
  function send() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var d = alt(); if (!Object.keys(d).length) return; // aldri send tom lagring
      try { window.parent.postMessage({ wale: "lagre", data: d }, "*"); } catch (e) {}
    }, 300);
  }
  Storage.prototype.setItem = function (k, v) { orgSet.call(this, k, v); if (this === ls && klar) send(); };
  Storage.prototype.removeItem = function (k) { orgRemove.call(this, k); if (this === ls && klar) send(); };
  Storage.prototype.clear = function () { orgClear.call(this); };

  window.addEventListener("message", function (e) {
    if (e.source !== window.parent || !e.data || e.data.wale !== "data") return;
    var lagret = e.data.data || {}, naa = alt(), ulik = false, k;
    for (k in lagret) if (naa[k] !== lagret[k]) ulik = true;
    if (ulik && Object.keys(lagret).length) {
      for (k in lagret) orgSet.call(ls, k, lagret[k]);
      var flagg = null;
      try { flagg = sessionStorage.getItem("wale-hentet"); } catch (x) {}
      if (!flagg) {
        try { sessionStorage.setItem("wale-hentet", "1"); } catch (x) {}
        location.reload(); // start spillet på nytt med de lagrede resultatene
        return;
      }
    }
    klar = true;
    if (!ulik && Object.keys(naa).length) send();
  });
  try { window.parent.postMessage({ wale: "hent" }, "*"); } catch (e) {}
  setTimeout(function () { klar = true; }, 1500); // hvis Wåle Arcade ikke svarer
})();
