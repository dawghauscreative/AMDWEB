import { themeCheckRun } from '@shopify/theme-check-node';
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'));
const res = await themeCheckRun(root, undefined, () => {});
const offenses = res.offenses || res;
const byFile = {};
for (const o of offenses) {
  const sev = ['ERROR','WARN','INFO'][o.severity] || o.severity;
  if (sev === 'INFO') continue;
  console.log(sev, o.check, o.uri.replace(/^file:\/\/.*?dawg/, ''), (o.start?.line ?? 0) + 1, '-', o.message.slice(0, 140));
}
