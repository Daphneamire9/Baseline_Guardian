import fg from 'fast-glob';
import { readFileSync } from 'node:fs';
import { buildIndex } from './loadBaseline.js';
import { scanCss } from './scanCss.js';
import { scanJs } from './scanJs.js';
import { scanHtml } from './scanHtml.js';
import { printPretty, toJson, toSarif } from './reporter.js';
import { Finding } from './types.js';

function usage() {
  console.log(`baseline-guardian scan <paths...> [--stage=widely|newly] [--format=pretty|json|sarif] [--exclude <glob>]`);
}

async function run() {
  const argv = process.argv.slice(2);
  const cmd = argv[0];

  if (!cmd || (cmd !== 'scan')) {
    usage();
    process.exit(1);
  }

  const paths: string[] = [];
  let stage: 'widely'|'newly' = 'widely';
  let format: 'pretty'|'json'|'sarif' = 'pretty';
  const exclude: string[] = ['**/node_modules/**', '**/dist/**'];

  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--stage') { stage = argv[++i] as any; continue; }
    if (a.startsWith('--stage=')) { stage = a.split('=')[1] as any; continue; }
    if (a === '--format') { format = argv[++i] as any; continue; }
    if (a.startsWith('--format=')) { format = a.split('=')[1] as any; continue; }
    if (a === '--exclude') { exclude.push(argv[++i]); continue; }
    if (a.startsWith('-')) continue;
    paths.push(a);
  }

  if (paths.length === 0) {
    usage(); process.exit(1);
  }

  const idx = buildIndex();
  const patterns = paths.map(p => (p.endswith('/') ? `${p}**/*` : p));
  const files = await fg(patterns, { ignore: exclude, onlyFiles: true, dot: true });

  const findings: Finding[] = [];

  for (const file of files) {
    const code = readFileSync(file, 'utf8');
    const lower = file.toLowerCase();

    if (lower.endsWith('.css')) {
      findings.push(...await scanCss(code, file, idx, stage));
    } else if (/(\.m?js|tsx?|jsx?)$/.test(lower)) {
      findings.push(...scanJs(code, file, idx, stage));
    } else if (lower.endsWith('.html') || lower.endsWith('.htm')) {
      findings.push(...scanHtml(code, file, idx, stage));
      const matches = code.match(/<style[^>]*>([\s\S]*?)<\/style>/gi) || [];
      for (const block of matches) {
        const inner = (block.match(/<style[^>]*>([\s\S]*?)<\/style>/i) || [])[1] || '';
        findings.push(...await scanCss(inner, file, idx, stage));
      }
    }
  }

  switch (format) {
    case 'pretty': printPretty(findings); break;
    case 'json': process.stdout.write(toJson(findings)); break;
    case 'sarif': process.stdout.write(toSarif(findings)); break;
  }

  process.exit(findings.length ? 2 : 0);
}

run().catch(e => { console.error(e); process.exit(1); });