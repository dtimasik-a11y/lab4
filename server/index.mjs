import { createRecommendationServer } from './api.mjs';
import { findTrailer } from './trailer.mjs';
import { loadOptions } from './options.mjs';
import { createGeminiRecommender } from './recommendation.mjs';
import { loadKey } from './encrypted-env.mjs';

const host = process.env.FILM_MOOD_API_HOST || '127.0.0.1';
const port = Number(process.env.FILM_MOOD_API_PORT || 8787);
const server = createRecommendationServer({
  recommend: createGeminiRecommender({
    apiKey: await loadKey(),
    model: process.env.GEMINI_MODEL || undefined,
  }),
  loadOptions,
  findTrailer,
  allowedOrigin: process.env.FILM_MOOD_APP_ORIGIN,
});

server.listen(port, host, () => console.log(`Film Mood API listening on ${host}:${port}`));
