// Navegadores sem Web Worker, IndexedDB ou arrow functions não rodam este app.
function avisarNavegadorAntigo() {
  document.addEventListener('DOMContentLoaded', function() {
    document.body.innerHTML = '<p style="padding:24px;font:16px Arial,sans-serif">' +
      'Seu navegador é antigo demais para o planejador de grade. Atualize-o ou use outro navegador.</p>';
  });
}

if(!('Worker' in window && 'indexedDB' in window)) {
  avisarNavegadorAntigo();
}

try { eval('() => {}'); }
catch(e) { avisarNavegadorAntigo(); }
