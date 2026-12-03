/* =========================================================
   BLOCCO APP - Gama Service
   v1.1.0
   ---------------------------------------------------------
   Da inserire in OGNI app, come primo script dentro <head>:

     <script src="https://servizidc.github.io/pannello-controllo-app/blocco-app.js?v=2"
             data-app="promemoria"></script>

   data-app = l'id dell'app, uguale a quello del pannello.

   Novita' della v1.1.0: l'app spenta non mostra piu' un avviso
   sopra la pagina, ma diventa una pagina 404. Il contenuto
   dell'app viene rimosso del tutto, il caricamento fermato e
   la copia offline (service worker + cache) cancellata, cosi'
   non resta niente da riaprire finche' non riaccendi.

   Funzionamento:
   - nasconde la pagina finche' non sa se l'app e' accesa
     (al massimo 4 secondi, poi la mostra comunque)
   - legge app_stato/{id} su Firestore (progetto gama-service)
   - se attiva === false: pagina 404 e app distrutta
   - ricontrolla ogni 30 secondi: appena riaccendi, la pagina
     si ricarica da sola
   - se la rete non risponde l'app resta APERTA (fail-open):
     meglio un'app accesa che tutti bloccati per un problema
     di collegamento
   ========================================================= */
(function () {
  'use strict';

  var VERSIONE   = '1.1.0';
  var PROGETTO   = 'gama-service';
  var API_KEY    = 'AIzaSyCp7WCI9wWBH1hLNXdYA0LTvRmKYjVo53o';
  var INTERVALLO = 30000; // 30 secondi
  var ATTESA_MAX = 4000;  // oltre questo, mostra l'app comunque

  var script = document.currentScript;
  var appId  = script && script.getAttribute('data-app');

  if (!appId) {
    console.warn('[blocco-app ' + VERSIONE + '] manca data-app, controllo saltato');
    return;
  }

  var URL = 'https://firestore.googleapis.com/v1/projects/' + PROGETTO +
            '/databases/(default)/documents/app_stato/' + encodeURIComponent(appId) +
            '?key=' + API_KEY;

  var bloccata = false;
  var mostrata = false;

  /* --- nasconde la pagina finche' non si sa --- */
  var stileAttesa = document.createElement('style');
  stileAttesa.id = 'ba-attesa';
  stileAttesa.textContent = 'html{visibility:hidden !important}';
  document.documentElement.appendChild(stileAttesa);

  function mostraApp() {
    if (mostrata || bloccata) return;
    mostrata = true;
    var s = document.getElementById('ba-attesa');
    if (s) s.remove();
  }
  setTimeout(mostraApp, ATTESA_MAX);

  /* --- cancella la copia offline, cosi' non si riapre da cache --- */
  function cancellaOffline() {
    try {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations()
          .then(function (regs) { regs.forEach(function (r) { r.unregister(); }); })
          .catch(function () {});
      }
      if (window.caches && caches.keys) {
        caches.keys()
          .then(function (chiavi) { chiavi.forEach(function (k) { caches.delete(k); }); })
          .catch(function () {});
      }
    } catch (e) {}
  }

  /* --- trasforma la pagina in un 404 --- */
  function pagina404() {
    if (bloccata) return;
    bloccata = true;

    try { window.stop(); } catch (e) {}
    cancellaOffline();

    document.title = 'Site not found &#183; GitHub Pages';

    var html =
      '<head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>Site not found &#183; GitHub Pages</title>' +
      '<style>' +
      'html,body{height:100%;margin:0}' +
      'body{background:#f1f1f1;color:#4f4f4f;display:flex;align-items:center;' +
      'justify-content:center;text-align:center;padding:24px;' +
      'font-family:"Helvetica Neue",Helvetica,Arial,sans-serif}' +
      '.c{max-width:500px}' +
      'h1{font-size:60px;font-weight:300;margin:0;color:#9d9d9d;letter-spacing:-1px}' +
      'h2{font-size:22px;font-weight:400;margin:14px 0 10px;color:#4f4f4f}' +
      'p{font-size:15px;line-height:1.6;margin:0;color:#7a7a7a}' +
      '</style></head>' +
      '<body><div class="c">' +
      '<h1>404</h1>' +
      '<h2>There isn’t a GitHub Pages site here.</h2>' +
      '<p>If you just created this repository, it can take up to ten minutes ' +
      'before the site starts working.</p>' +
      '</div></body>';

    try {
      document.documentElement.innerHTML = html;
    } catch (e) {
      document.write('<!DOCTYPE html><html>' + html + '</html>');
      document.close();
    }

    // la pagina deve restare visibile: tolgo il velo d'attesa
    var s = document.getElementById('ba-attesa');
    if (s) s.remove();
    document.documentElement.style.visibility = 'visible';
  }

  function leggiCampo(campi, nome, predefinito) {
    var c = campi && campi[nome];
    if (!c) return predefinito;
    if ('booleanValue' in c) return c.booleanValue;
    if ('stringValue' in c)  return c.stringValue;
    return predefinito;
  }

  function controlla() {
    fetch(URL, { cache: 'no-store' })
      .then(function (r) {
        if (r.status === 404) return null;      // documento assente = app attiva
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (dati) {
        var attiva = dati ? leggiCampo(dati.fields || {}, 'attiva', true) : true;
        if (attiva === false) {
          pagina404();
        } else if (bloccata) {
          location.reload();                    // riaccesa: torna l'app
        } else {
          mostraApp();
        }
      })
      .catch(function (e) {
        console.warn('[blocco-app ' + VERSIONE + '] controllo non riuscito:', e.message);
        mostraApp();                            // fail-open
      });
  }

  controlla();
  setInterval(controlla, INTERVALLO);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) controlla();
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) controlla();               // ritorno con il tasto indietro
  });
})();
