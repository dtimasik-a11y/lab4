import { createServer } from 'node:http';
import { ApiError, readSelection } from './recommendation.mjs';

const maxBodyBytes = 64 * 1024;

async function readJson(request) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > maxBodyBytes) {
      request.resume();
      throw new ApiError(413, 'request_too_large');
    }
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new ApiError(400, 'invalid_json');
  }
}

function json(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

export function createRecommendationServer({ recommend, allowedOrigin, loadOptions, findTrailer }) {
  return createServer({ requestTimeout: 10_000 }, async (request, response) => {
    if (request.url !== '/api/recommendation') {
      json(response, 404, { error: 'not_found' });
      return;
    }

    const isAllowedOrigin = allowedOrigin && request.headers.origin === allowedOrigin;
    if (isAllowedOrigin) {
      response.setHeader('Access-Control-Allow-Origin', allowedOrigin);
      response.setHeader('Vary', 'Origin');
    }
    if (request.method === 'OPTIONS' && isAllowedOrigin) {
      response.writeHead(204, {
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      }).end();
      return;
    }
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST');
      json(response, 405, { error: 'method_not_allowed' });
      return;
    }
    if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      json(response, 415, { error: 'unsupported_content_type' });
      return;
    }

    const controller = new AbortController();
    response.once('close', () => controller.abort());
    try {
      const input = await readJson(request);
      const auth = request.headers.authorization;
      if (!/^Bearer [^ ]+$/.test(auth || '')) throw new ApiError(401, 'login_required');
      const selection = readSelection(input, await loadOptions(auth, controller.signal));
      let recommendation;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          recommendation = await recommend(selection, controller.signal);
          break;
        } catch (error) {
          if (error.message !== 'duplicate_recommendation' || !Array.isArray(selection.exclude) || controller.signal.aborted || attempt === 2) throw error;
        }
      }
      if (findTrailer && !controller.signal.aborted) {
        recommendation.trailerId = await findTrailer(recommendation, controller.signal);
      }
      if (!response.destroyed) json(response, 200, recommendation);
    } catch (error) {
      if (response.destroyed) return;
      if (error instanceof ApiError) {
        json(response, error.status, { error: error.message });
      } else if (error.name === 'TimeoutError') {
        json(response, 504, { error: 'gemini_timeout' });
      } else {
        json(response, 502, { error: 'gemini_unavailable' });
      }
    }
  });
}
