import postcss from 'postcss';
import safeParser from 'postcss-safe-parser';
import { BaselineIndex, isAllowed } from './loadBaseline.js';
import { Finding } from './types.js';

export async function scanCss(code: string, file: string, idx: BaselineIndex, requiredStage: 'widely'|'newly'): Promise<Finding[]> {
  const root = postcss().process(code, { from: file, parser: safeParser }).root!;
  const findings: Finding[] = [];

  root.walk((node: any) => {
    const { source } = node;
    const loc = { line: source?.start?.line ?? 1, column: source?.start?.column ?? 1 };

    if (node.type === 'decl') {
      const prop = String(node.prop).trim().toLowerCase();
      const f = idx.cssProps.get(prop);
      if (f && !isAllowed(f.stage, requiredStage)) {
        findings.push({
          file, ...loc, code: `${prop}: ${node.value}`, kind: 'css-property',
          featureId: f.id, stageRequired: requiredStage,
          message: `CSS property "${prop}" not in Baseline(${requiredStage}).`
        });
      }
    }

    if (node.type === 'atrule') {
      const name = String(node.name).trim().toLowerCase();
      const f = idx.cssAtRules.get(name);
      if (f && !isAllowed(f.stage, requiredStage)) {
        findings.push({
          file, ...loc, code: `@${name}`, kind: 'css-atrule',
          featureId: f.id, stageRequired: requiredStage,
          message: `CSS @rule "${name}" not in Baseline(${requiredStage}).`
        });
      }
    }
  });

  return findings;
}