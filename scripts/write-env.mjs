import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = resolve(__dirname, '..');

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) {
    return;
  }

  const content = readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }

    const separatorIndex = line.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim();
    let value = line.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function escapeTsSingleQuoted(value) {
  return value.replaceAll('\\', '\\\\').replaceAll("'", "\\'");
}

function renderEnvironmentFile(production, url, anonKey) {
  const safeUrl = escapeTsSingleQuoted(url);
  const safeKey = escapeTsSingleQuoted(anonKey);

  return `import type { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  production: ${production},
  supabase: {
    url: '${safeUrl}',
    anonKey: '${safeKey}',
  },
};
`;
}

// Prioridad: variables ya presentes en process.env (Vercel/Docker/CI) > .env.local > .env
loadEnvFile(resolve(projectRoot, '.env.local'));
loadEnvFile(resolve(projectRoot, '.env'));

const supabaseUrl = (process.env.SUPABASE_URL ?? '').trim();
const supabaseAnonKey = (process.env.SUPABASE_ANON_KEY ?? '').trim();

writeFileSync(
  resolve(projectRoot, 'src/environments/environment.ts'),
  renderEnvironmentFile(false, supabaseUrl, supabaseAnonKey),
  'utf8',
);

writeFileSync(
  resolve(projectRoot, 'src/environments/environment.prod.ts'),
  renderEnvironmentFile(true, supabaseUrl, supabaseAnonKey),
  'utf8',
);

const hasConfiguredValues =
  supabaseUrl.length > 0 &&
  supabaseAnonKey.length > 0 &&
  !supabaseUrl.includes('your-project-ref') &&
  !supabaseAnonKey.includes('your-public-anon-key');

console.log(
  hasConfiguredValues
    ? '[config:env] Entornos generados con configuración de Supabase detectada.'
    : '[config:env] Sin credenciales de Supabase definidas; usando valores vacíos (fallback en memoria).',
);
