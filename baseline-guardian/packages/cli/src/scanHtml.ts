import { load } from 'cheerio';
import { BaselineIndex, isAllowed } from './loadBaseline.js';
import { Finding } from './types.js';

export function scanHtml(code: string, file: string, idx: BaselineIndex, requiredStage: 'widely'|'newly'): Finding[] {
  const $ = load(code);
  const findings: Finding[] = [];

  $('[style]').each((i, el) => {
    const style = ($(el).attr('style') || '').toString();
    for (const decl of style.split(';')) {
      const [rawProp] = decl.split(':');
      const prop = (rawProp || '').trim().toLowerCase();
      if (!prop) continue;
      const f = idx.cssProps.get(prop);
      if (f && !isAllowed(f.stage, requiredStage)) {
        findings.push({
          file, line: 1, column: 1, code: `style="${decl.trim()}"`,
          kind: 'css-property', featureId: f.id, stageRequired: requiredStage,
          message: `Inline CSS property "${prop}" not in Baseline(${requiredStage}).`
        });
      }
    }
  });

  return findings;
}