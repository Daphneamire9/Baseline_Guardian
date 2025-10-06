import { parse } from '@babel/parser';
import traverse from '@babel/traverse';
import type { File } from '@babel/types';
import { BaselineIndex, isAllowed } from './loadBaseline.js';
import { Finding } from './types.js';

export function scanJs(code: string, file: string, idx: BaselineIndex, requiredStage: 'widely'|'newly'): Finding[] {
  const ast: File = parse(code, {
    sourceType: 'unambiguous',
    plugins: ['typescript', 'jsx']
  });

  const findings: Finding[] = [];

  const hit = (name: string, line = 1, column = 1, snippet = name) => {
    const f = idx.apiNames.get(name.toLowerCase());
    if (f && !isAllowed(f.stage, requiredStage)) {
      findings.push({
        file, line, column, code: snippet, kind: 'api',
        featureId: f.id, stageRequired: requiredStage,
        message: `API "${name}" not in Baseline(${requiredStage}).`
      });
    }
  };

  traverse(ast, {
    Identifier(path) {
      const n = path.node;
      hit(n.name, n.loc?.start.line, n.loc?.start.column, n.name);
    },
    MemberExpression(path) {
      const node: any = path.node;
      const prop = node.property?.name ?? (node.property?.value?.toString());
      if (!prop) return;
      const name = prop.toString();
      const loc = node.property?.loc?.start ?? node.loc?.start;
      hit(name, loc?.line, loc?.column, path.toString());
    },
    NewExpression(path) {
      const n: any = path.node;
      if (n.callee?.name) {
        hit(n.callee.name, n.loc?.start.line, n.loc?.start.column, path.toString());
      }
    }
  });

  return findings;
}