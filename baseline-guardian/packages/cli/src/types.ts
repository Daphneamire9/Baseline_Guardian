export type Stage = 'widely' | 'newly';
export interface Finding {
  file: string;
  line: number;
  column: number;
  code: string;
  kind: 'api' | 'css-property' | 'css-atrule' | 'css-selector';
  featureId: string;
  stageRequired: Stage;
  message: string;
}