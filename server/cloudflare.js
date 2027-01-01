// Entry for Cloudflare Workers with a D1 database. Pages and pictures are served by Cloudflare itself.
import { handle } from './app.js';
import { googleFrom } from './google.js';
import settings from './settings.js';

export default {
  fetch: (request, env) => handle(request, {
    db: env.DB, settings, google: googleFrom(env), ip: request.headers.get('cf-connecting-ip') || '', secure: new URL(request.url).protocol === 'https:',
  }),
};
