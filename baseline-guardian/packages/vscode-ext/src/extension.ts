import * as vscode from 'vscode';
import * as wf from 'web-features';
type Stage = 'widely'|'newly';
type FeatureStage = 'widely'|'newly'|null;
function toStage(s:any): FeatureStage { const v=(s?.baseline??null) as string|null; return v==='widely'?'widely':v==='newly'?'newly':null; }
const cssProps = new Map<string,{id:string;stage:FeatureStage}>();
const apiNames = new Map<string,{id:string;stage:FeatureStage}>();
const cssAtRules = new Map<string,{id:string;stage:FeatureStage}>();
function buildIndex(){ cssProps.clear(); apiNames.clear(); cssAtRules.clear();
  for(const f of wf.features){ const st=toStage(f.status);
    if(f.id.startsWith('css.properties.')){ const n=f.id.split('.').slice(2).join('-'); cssProps.set(n,{id:f.id,stage:st}); continue; }
    if(f.id.startsWith('css.at-rules.')){ const n=f.id.split('.').slice(2).join('-'); cssAtRules.set(n,{id:f.id,stage:st}); continue; }
    if(f.id.startsWith('api.')){ const parts=f.id.split('.').slice(1); apiNames.set(parts[0].toLowerCase(),{id:f.id,stage:st}); for(let i=1;i<parts.length;i++) apiNames.set(parts[i].toLowerCase(),{id:f.id,stage:st}); }
  }
}
function allowed(stage:FeatureStage, required:Stage){ return required==='widely'? stage==='widely' : stage==='widely'||stage==='newly'; }
export function activate(context:vscode.ExtensionContext){
  buildIndex();
  const diag=vscode.languages.createDiagnosticCollection('baseline-guardian'); context.subscriptions.push(diag);
  async function refresh(doc:vscode.TextDocument){
    const config=vscode.workspace.getConfiguration(); const required=(config.get('baselineGuardian.stage')??'widely') as Stage;
    const diags:vscode.Diagnostic[]=[]; const push=(r:vscode.Range,m:string)=>diags.push(new vscode.Diagnostic(r,m,vscode.DiagnosticSeverity.Warning));
    const lang=doc.languageId; const text=doc.getText();
    if(lang==='css'||lang==='html'){
      for(const [prop,meta] of cssProps){ if(!allowed(meta.stage,required)) { const re=new RegExp(`\\b${prop}\\s*:`, 'gi'); let m; while(m=re.exec(text)){ const pos=doc.positionAt(m.index); push(new vscode.Range(pos,pos.translate(0,prop.length)), `CSS "${prop}" not in Baseline(${required}) (${meta.id}).`); } } }
      for(const [name,meta] of cssAtRules){ if(!allowed(meta.stage,required)) { const re=new RegExp(`@${name}\\b`, 'gi'); let m; while(m=re.exec(text)){ const pos=doc.positionAt(m.index); push(new vscode.Range(pos,pos.translate(0,name.length+1)), `CSS @rule "${name}" not in Baseline(${required}) (${meta.id}).`); } } }
    }
    if(['javascript','typescript','javascriptreact','typescriptreact'].includes(lang)){
      for(const [name,meta] of apiNames){ if(!allowed(meta.stage,required)) { const re=new RegExp(`\\b${name}\\b`, 'g'); let m; while(m=re.exec(text)){ const pos=doc.positionAt(m.index); push(new vscode.Range(pos,pos.translate(0,name.length)), `API "${name}" not in Baseline(${required}) (${meta.id}).`); } } }
    }
    diag.set(doc.uri, diags);
  }
  context.subscriptions.push(
    vscode.workspace.onDidOpenTextDocument(refresh),
    vscode.workspace.onDidChangeTextDocument(e=>refresh(e.document)),
    vscode.workspace.onDidSaveTextDocument(refresh)
  );
  if(vscode.window.activeTextEditor){ refresh(vscode.window.activeTextEditor.document); }
}
export function deactivate(){}