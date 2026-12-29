const q = new URLSearchParams(location.search);
if (q.get('test')) await import('./test.js'); else await import('./film.js');
