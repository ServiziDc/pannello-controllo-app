/* =========================================================
   BLOCCO APP - Gama Service
   v1.0.0
   ---------------------------------------------------------
   Da inserire in OGNI app, come primo script dentro <head>:

     <script src="https://servizidc.github.io/pannello-controllo-app/blocco-app.js?v=1"
             data-app="promemoria"></script>

   data-app = l'id dell'app, uguale a quello del pannello.

   Funzionamento:
   - legge app_stato/{id} su Firestore (progetto gama-service)
   - se attiva === false mostra un pannello a tutto schermo
     e blocca l'uso dell'app
   - ricontrolla ogni 60 secondi: se riaccendi dal pannello,
     l'app si sblocca da sola senza ricaricare
   - se la rete non risponde l'app resta APERTA (fail-open):
     meglio un'app accesa che tutti bloccati per un problema
     di collegamento
   ========================================================= */
(function () {
  'use strict';

  var VERSIONE   = '1.0.0';
  var PROGETTO   = 'gama-service';
  var API_KEY    = 'AIzaSyCp7WCI9wWBH1hLNXdYA0LTvRmKYjVo53o';
  var INTERVALLO = 60000; // 60 secondi

  var script = document.currentScript;
  var appId  = script && script.getAttribute('data-app');

  if (!appId) {
    console.warn('[blocco-app ' + VERSIONE + '] manca data-app, controllo saltato');
    return;
  }

  var URL = 'https://firestore.googleapis.com/v1/projects/' + PROGETTO +
            '/databases/(default)/documents/app_stato/' + encodeURIComponent(appId) +
            '?key=' + API_KEY;

  var overlay = null;

  function mostraBlocco(messaggio) {
    if (overlay) {
      var p = overlay.querySelector('.ba-msg');
      if (p) p.textContent = messaggio;
      return;
    }
    overlay = document.createElement('div');
    overlay.id = 'blocco-app-overlay';
    overlay.innerHTML =
      '<div class="ba-box">' +
        '<div class="ba-icon">&#9888;</div>' +
        '<h1>Applicazione non disponibile</h1>' +
        '<p class="ba-msg"></p>' +
        '<p class="ba-sub">Il controllo viene ripetuto automaticamente.</p>' +
      '</div>';
    var css = document.createElement('style');
    css.textContent =
      '#blocco-app-overlay{position:fixed;inset:0;z-index:2147483647;' +
      'background:#11161d;color:#e9eef5;display:flex;align-items:center;' +
      'justify-content:center;padding:24px;' +
      'font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
      '#blocco-app-overlay .ba-box{max-width:460px;text-align:center}' +
      '#blocco-app-overlay .ba-icon{font-size:56px;color:#f59014;line-height:1}' +
      '#blocco-app-overlay h1{font-size:22px;margin:18px 0 10px;font-weight:650}' +
      '#blocco-app-overlay .ba-msg{font-size:16px;line-height:1.55;color:#c3ccd8;margin:0 0 18px}' +
      '#blocco-app-overlay .ba-sub{font-size:13px;color:#7d8795;margin:0}';
    document.documentElement.appendChild(css);
    (document.body || document.documentElement).appendChild(overlay);
    overlay.querySelector('.ba-msg').textContent = messaggio;
    document.documentElement.style.overflow = 'hidden';
  }

  function togliBlocco() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    document.documentElement.style.overflow = '';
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
        if (!dati) { togliBlocco(); return; }
        var campi   = dati.fields || {};
        var attiva  = leggiCampo(campi, 'attiva', true);
        var msg     = leggiCampo(campi, 'messaggio', '') ||
                      'Questa applicazione è stata temporaneamente disattivata ' +
                      'dall’amministratore.';
        if (attiva === false) {
          mostraBlocco(msg);
        } else {
          togliBlocco();
        }
      })
      .catch(function (e) {
        console.warn('[blocco-app ' + VERSIONE + '] controllo non riuscito:', e.message);
        // fail-open: non blocco nulla
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', controlla);
  } else {
    controlla();
  }
  setInterval(controlla, INTERVALLO);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) controlla();
  });
})();
