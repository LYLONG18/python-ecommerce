import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const template = readFileSync(new URL('.env.example', import.meta.url), 'utf8');
const secrets = /^(POSTGRES_PASSWORD|[A-Z]+_DB_PASSWORD|[A-Z_]+_SECRET_KEY|INTERNAL_SERVICE_KEY)=\r?$/gm;
const contents = template.replace(secrets, (_, key) => key + '=' + randomBytes(48).toString('hex'));
// Never rotate credentials implicitly, especially on an initialized database.
writeFileSync(new URL('.env', import.meta.url), contents, { flag: 'wx', mode: 0o600 });
