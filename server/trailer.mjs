const base = 'https://v3-cinemeta.strem.io';
const normalize = value => value.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

export async function findTrailer(movie, signal) {
  const options = { signal: AbortSignal.any([signal, AbortSignal.timeout(6000)]) };
  async function get(path) {
    const response = await fetch(base + path, options);
    if (!response.ok) throw Error('Catalog unavailable');
    return response.json();
  }
  try {
    const titles = [...new Set([movie.englishTitle, movie.originalTitle, movie.title].filter(Boolean))];
    for (const title of titles) {
      const { metas } = await get('/catalog/movie/top/search=' + encodeURIComponent(title) + '.json');
      const match = metas.find(item => /^tt\d+$/.test(item.id) && Number(item.releaseInfo) === movie.year
        && titles.some(name => normalize(name) === normalize(item.name)));
      if (!match) continue;
      const { meta } = await get('/meta/movie/' + match.id + '.json');
      const id = meta.trailers?.find(item => item.type === 'Trailer' && /^[\w-]{11}$/.test(item.source))?.source;
      if (id) return id;
    }
  } catch {
    // A catalog outage should not prevent the user from receiving the film.
  }
  return null;
}
