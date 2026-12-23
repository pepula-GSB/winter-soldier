// Keep startup failure handling independent of the WebGL engine and its CDN.
const fatal = document.getElementById('fatal');
const polish = () => {
  try { const lang = localStorage.getItem('ws.lang'); if (lang) return lang === 'pl'; } catch {}
  return (navigator.language || '').toLowerCase().startsWith('pl');
};
export function showFatal(messagePL, messageEN) {
  const pl = polish();
  document.getElementById('fatalTitle').textContent = pl ? 'Nie udało się uruchomić gry' : 'The game could not start';
  document.getElementById('fatalMessage').textContent = pl ? messagePL : messageEN;
  fatal.hidden = false;
}
document.getElementById('fatalRetry').addEventListener('click', () => location.reload());
window.addEventListener('ws-fatal', event => showFatal(event.detail.pl, event.detail.en));
import('./game.mjs').catch(error => {
  console.error('Winter Soldier: startup failed', error);
  const webgl = /WebGL|context/i.test(String(error));
  showFatal(
    webgl ? 'WebGL jest niedostępny. Włącz akcelerację sprzętową lub użyj innej, aktualnej przeglądarki.' : 'Nie udało się wczytać silnika lub plików gry. Sprawdź połączenie z internetem i odśwież stronę.',
    webgl ? 'WebGL is unavailable. Enable hardware acceleration or try another up-to-date browser.' : 'The engine or game files could not be loaded. Check your internet connection and reload.'
  );
});
