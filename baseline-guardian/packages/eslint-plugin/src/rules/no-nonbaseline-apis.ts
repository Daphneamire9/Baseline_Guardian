import type { Rule } from 'eslint';
import * as wf from 'web-features';
type Stage = 'widely'|'newly';
type FeatureStage = 'widely'|'newly'|null;
function toStage(s: any): FeatureStage {
  const v = (s?.baseline ?? null) as string | null;
  return v === 'widely' ? 'widely' : v === 'newly' ? 'newly' : null;
}
const apiMap = new Map<string, { id: string; stage: FeatureStage }>();
for (const f of wf.features) {
  if (!f.id.startsWith('api.')) continue;
  const stage = toStage(f.status);
  const parts = f.id.split('.').slice(1);
  apiMap.set(parts[0].toLowerCase(), { id: f.id, stage });
  for (let i=1;i<parts.length;i++) apiMap.set(parts[i].toLowerCase(), { id: f.id, stage });
}
export default {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow use of non-Baseline web APIs', recommended: false },
    schema: [{ type:'object', properties:{ stage:{ enum:['widely','newly'] } }, additionalProperties:false }],
    messages: { nonbaseline: 'API "{{name}}" ({{id}}) is not in Baseline({{stage}}).' }
  },
  create(context) {
    const opts = (context.options?.[0] ?? {}) as { stage?: Stage };
    const required: Stage = opts.stage ?? 'widely';
    const isAllowed = (s: FeatureStage) => required==='widely' ? s==='widely' : s==='widely'||s==='newly';
    const check = (name: string, node: any) => {
      const m = apiMap.get(name.toLowerCase());
      if (m && !isAllowed(m.stage)) {
        context.report({ node, messageId:'nonbaseline', data:{ name, id:m.id, stage: required } });
      }
    };
    return {
      Identifier(node){ check((node as any).name, node); },
      MemberExpression(node:any){
        const prop = node.property?.name ?? node.property?.value;
        if (prop) check(String(prop), node.property ?? node);
      },
      NewExpression(node:any){ if (node.callee?.name) check(node.callee.name, node); }
    } as Rule.RuleListener;
  }
} as Rule.RuleModule;