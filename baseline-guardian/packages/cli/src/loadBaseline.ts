import * as wf from 'web-features';

export type FeatureStage = 'limited' | 'newly' | 'widely';

export interface BaselineIndex {
  apiNames: Map<string, { id: string; stage: FeatureStage }>;
  cssProps: Map<string, { id: string; stage: FeatureStage }>;
  cssAtRules: Map<string, { id: string; stage: FeatureStage }>;
  cssSelectors: Map<string, { id: string; stage: FeatureStage }>;
}

function toStage(s: any): FeatureStage {
  const v = (s?.baseline ?? null) as string | null;
  if (v === 'widely') return 'widely';
  if (v === 'newly') return 'newly';
  return 'limited';
}

export function buildIndex(): BaselineIndex {
  const apiNames = new Map<string, { id: string; stage: FeatureStage }>();
  const cssProps = new Map<string, { id: string; stage: FeatureStage }>();
  const cssAtRules = new Map<string, { id: string; stage: FeatureStage }>();
  const cssSelectors = new Map<string, { id: string; stage: FeatureStage }>();

  for (const f of wf.features) {
    const id = f.id;
    const stage = toStage(f.status);

    if (id.startsWith('css.properties.')) {
      const prop = id.split('.').slice(2).join('-');
      cssProps.set(prop, { id, stage });
      continue;
    }
    if (id.startsWith('css.at-rules.')) {
      const name = id.split('.').slice(2).join('-');
      cssAtRules.set(name, { id, stage });
      continue;
    }
    if (id.startsWith('css.selectors.')) {
      const name = id.split('.').slice(2).join('-');
      cssSelectors.set(name, { id, stage });
      continue;
    }
    if (id.startsWith('api.')) {
      const parts = id.split('.').slice(1);
      const base = parts[0].toLowerCase();
      apiNames.set(base, { id, stage });
      for (let i = 1; i < parts.length; i++) apiNames.set(parts[i].toLowerCase(), { id, stage });
      if (base === 'clipboard') {
        apiNames.set('navigator.clipboard', { id, stage });
        apiNames.set('writeText', { id, stage });
        apiNames.set('readText', { id, stage });
      }
      if (base === 'bluetooth') apiNames.set('navigator.bluetooth', { id, stage });
      if (base === 'usb') apiNames.set('navigator.usb', { id, stage });
      if (base === 'serial') apiNames.set('navigator.serial', { id, stage });
      if (base === 'hid') apiNames.set('navigator.hid', { id, stage });
      if (base === 'xr') apiNames.set('navigator.xr', { id, stage });
    }
  }

  return { apiNames, cssProps, cssAtRules, cssSelectors };
}

export function isAllowed(stage: FeatureStage, required: 'widely'|'newly') {
  return required === 'widely' ? stage === 'widely' : stage === 'widely' || stage === 'newly';
}