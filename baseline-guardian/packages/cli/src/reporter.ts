import { Finding } from './types.js';
import kleur from 'kleur';

export function printPretty(findings: Finding[]) {
  if (findings.length === 0) {
    console.log(kleur.green('✔ No non-Baseline features found.'));
    return;
  }
  console.log(kleur.bold().yellow(`⚠ Found ${findings.length} non-Baseline reference(s):`));
  for (const f of findings) {
    console.log(
      `${kleur.cyan(f.file)}:${f.line}:${f.column}  ` +
      `${kleur.red(f.message)}  ${kleur.gray(`(${f.featureId})`)}\n` +
      `  ${kleur.gray(f.code)}`
    );
  }
}

export function toJson(findings: Finding[]) {
  return JSON.stringify({ findings }, null, 2);
}

export function toSarif(findings: Finding[]) {
  return JSON.stringify({
    $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    version: "2.1.0",
    runs: [{
      tool: { driver: { name: "baseline-guardian", informationUri: "https://www.npmjs.com/package/web-features" } },
      results: findings.map(f => ({
        ruleId: f.featureId,
        message: { text: f.message },
        level: "warning",
        locations: [{
          physicalLocation: {
            artifactLocation: { uri: f.file },
            region: { startLine: f.line, startColumn: f.column }
          }
        }]
      }))
    }]
  }, null, 2);
}