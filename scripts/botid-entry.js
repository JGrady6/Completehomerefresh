// Source for js/botid.js (Vercel BotID for the estimate forms). Rebuild after changing:
//   npm i --no-save esbuild && npx esbuild scripts/botid-entry.js --bundle --minify --format=iife --target=es2018 --outfile=js/botid.js
import { initBotId } from 'botid/client/core';
initBotId({ protect: [{ path: '/api/estimate', method: 'POST' }] });
