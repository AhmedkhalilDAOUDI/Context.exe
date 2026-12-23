# Context.exe local server

Run `node server.mjs` with Node 22 and open [the game](http://127.0.0.1:4173/). Set `PORT` to change the local port. No packages, database, or account are required for offline play.

## Optional live dialogue

Set `OPENAI_API_KEY` in the server process environment and restart. Keep the key out of browser code and game files. Live requests can incur API fees. The server uses the [Responses API](https://developers.openai.com/api/docs/guides/text) with [GPT-5.4 mini](https://developers.openai.com/api/docs/models/gpt-5.4-mini) for Sophia, Niama, confessions and endings, and [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna) for other conversations. Override these with `CONTEXT_MODEL` and `CONTEXT_MINOR_MODEL` respectively. Use models that support short text responses.

The server checks names and advice locally. When live dialogue is enabled, the conversation request sends the speaker, scene type, player input and supplied game record to OpenAI. The record can include the player name, personal advice and story choices. Use a nickname and avoid private details. The server requests `store: false` and does not log conversations or write saves to disk. See [API data controls](https://developers.openai.com/api/docs/guides/your-data) for provider retention policies.

The game supplies the outcome. The server returns only display text. Missing credentials, provider errors, timeouts and rejected provider output return a null line so the game can use its scripted fallback. The status endpoint reports whether a key is configured, without checking its validity or incurring charges.

## Limits and verification

This server is intended for a single player on the same computer. It binds to loopback and checks browser origins. It caps request bodies at 64 KiB and allows 24 live calls per minute across the process. Local pattern checks catch common English abuse and attempts to redirect the model. They can miss obfuscation and other languages, or reject harmless phrases. The client holds the story record, which can be edited locally. Public hosting would need separate authentication, cost controls, moderation and privacy review. The [hosted copy](https://context-exe.vercel.app) therefore runs `api/[path].js`, which keeps the name and text checks and leaves live dialogue off.

Run `node --test tests/server.test.js` to test screening, the offline path, model routing, response handling, static file access and MP3 range requests using temporary loopback ports. Tests use a stubbed provider and no API credentials.
