/* Versioned, local-only backup with strict validation and non-destructive merge. */
const DenkiBackup=(function backupFactory(){
 const keys=["completed","albums","encyclopedia","inventions","learning-nav","course-motion","inquiry","research"],prefix="denki-v1:",appId="denki-no-hoshi",maxChars=5*1024*1024;
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),object=o=>!!o&&typeof o==="object"&&!Array.isArray(o),check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const fields=(o,allowed)=>object(o)&&Object.keys(o).every(k=>allowed.includes(k)),str=(s,max)=>typeof s==="string"&&s.length<=max,finite=(v,lo,hi)=>typeof v==="number"&&Number.isFinite(v)&&v>=lo&&v<=hi;
 const copy=x=>JSON.parse(JSON.stringify(x));
 const canonical=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canonical).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k])).join(",")+"}";
 const equal=(a,b)=>canonical(a)===canonical(b);
 const defaults=()=>({completed:{},albums:[],encyclopedia:{schemaVersion:1,mastered:{}},inventions:{schemaVersion:1,designs:{}},"learning-nav":{schemaVersion:1,course:null,last:null},"course-motion":true,inquiry:InquiryLab.emptyStore(),research:ResearchLab.emptyStore()});
 const lessonIds=new Set(Curriculum.lessons.map(l=>l.id)),partTypes=new Set(Object.keys(Circuit.specs)),bookIds=new Set(ElectricityBook.items.map(x=>x.id)),taskIds=new Set([...InventionLab.tasks.map(t=>t.id),InventionLab.freeId]);
 const materials=["aluminum","iron","copper","wood","plastic","paper","glass","rubber"];
 function validPart(p){
  return fields(p,["id","type","x","y","value","closed","flipped","material","turns","core","magneticObject"])&&typeof p.id==="string"&&/^[A-Za-z0-9_-]{1,64}$/.test(p.id)&&!["__proto__","constructor","prototype"].includes(p.id)&&partTypes.has(p.type)&&finite(p.x,0,480)&&finite(p.y,0,310)&&finite(p.value,0,1000)&&(!own(p,"closed")||typeof p.closed==="boolean")&&(!own(p,"flipped")||typeof p.flipped==="boolean")&&(!own(p,"material")||materials.includes(p.material))&&(!own(p,"turns")||finite(p.turns,0,1000))&&(!own(p,"core")||typeof p.core==="boolean")&&(!own(p,"magneticObject")||["nail","clip","none"].includes(p.magneticObject));
 }
 function validAlbum(a){
  if(!fields(a,["name","date","parts","wires"])||!str(a.name,60)||!a.name.trim()||!str(a.date,100)||!Array.isArray(a.parts)||a.parts.length>16||!a.parts.every(validPart)||!Array.isArray(a.wires)||a.wires.length>512)return false;
  const ids=new Set(a.parts.map(p=>p.id));if(ids.size!==a.parts.length)return false;
  const terms=new Set(a.parts.flatMap(p=>[p.id+":a",p.id+":b"]));
  return a.wires.every(w=>Array.isArray(w)&&[2,3].includes(w.length)&&terms.has(w[0])&&terms.has(w[1])&&w[0]!==w[1]&&(w.length===2||(fields(w[2],["style","points"])&&(!own(w[2],"style")||["line","corner","curve"].includes(w[2].style))&&(!own(w[2],"points")||(Array.isArray(w[2].points)&&w[2].points.length<=1024&&w[2].points.every(p=>fields(p,["x","y"])&&finite(p.x,0,480)&&finite(p.y,0,310)))))));
 }
 function validate(key,v){
  let ok=false;
  switch(key){
   case "completed":ok=object(v)&&Object.entries(v).every(([id,r])=>lessonIds.has(id)&&(r===true||(fields(r,["date","memo"])&&str(r.date,100)&&str(r.memo,maxChars))));break;
   case "albums":ok=Array.isArray(v)&&v.length<=80&&v.every(validAlbum);break;
   case "encyclopedia":ok=fields(v,["schemaVersion","mastered"])&&v.schemaVersion===1&&object(v.mastered)&&Object.entries(v.mastered).every(([id,val])=>bookIds.has(id)&&val===true);break;
   case "inventions":ok=fields(v,["schemaVersion","designs"])&&v.schemaVersion===1&&object(v.designs)&&Object.entries(v.designs).every(([id,r])=>taskIds.has(id)&&fields(r,["design","savedAt"])&&str(r.savedAt,100)&&equal(r.design,InventionLab.normalizeDesign(id,r.design))&&equal(r,InventionLab.normalizeStore({schemaVersion:1,designs:{[id]:r}}).designs[id]));break;
   case "learning-nav":ok=fields(v,["schemaVersion","course","last"])&&v.schemaVersion===1&&equal(v,LearningNav.create(Curriculum.lessons).normalize(v));break;
   case "course-motion":ok=typeof v==="boolean";break;
   case "inquiry":try{ok=InquiryLab.validateStore(v)===v}catch{ok=false}break;
   case "research":try{ok=ResearchLab.validateStore(v)===v}catch{ok=false}break;
  }
  check(ok,"保存形式が正しくありません："+key+"。データは変更していません。");return v;
 }
 function snapshot(storage){
  const raw={},data={};
  for(const k of keys){
   raw[k]=storage.getItem(prefix+k);
   if(raw[k]!==null){try{data[k]=validate(k,JSON.parse(raw[k]))}catch(e){throw Error("現在の端末の記録を確認できません："+k+"。元のデータは変更していません。")}}
  }
  return {raw,data};
 }
 function makeBackup(snap,createdAt){
  return {appId,schemaVersion:1,createdAt,records:copy(snap.data)};
 }
 function parse(text){
  check(typeof text==="string"&&text.length<=maxChars,"ファイルが大きすぎるか、読み込めません。");
  let b;try{b=JSON.parse(text)}catch{throw Error("JSONファイルを読み込めません。")}
  check(fields(b,["appId","schemaVersion","createdAt","records"])&&b.appId===appId&&b.schemaVersion===1&&str(b.createdAt,100)&&fields(b.records,keys),"でんきのほしの対応するバックアップ形式ではありません。");
  for(const [k,v] of Object.entries(b.records))validate(k,v);
  return b;
 }

 // A separate file for unsaved work. Never accepted by the ordinary backup restore.
 const draftKeys=["inquiry","research","inventions"],draftKind="session-drafts";
 const iso=s=>typeof s==="string"&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s;
 const draftRows=(records,k)=>records[k]?.[k==="inventions"?"designs":"entries"]||{};
 function validateDraftBundle(b){
  check(fields(b,["appId","schemaVersion","kind","createdAt","records"])&&Object.keys(b).length===5&&b.appId===appId&&b.schemaVersion===1&&b.kind===draftKind&&iso(b.createdAt)&&fields(b.records,draftKeys),"作業中の編集の退避ファイルではありません。");
  let n=0;
  for(const k of Object.keys(b.records)){
   validate(k,b.records[k]);
   const rows=Object.values(draftRows(b.records,k));
   check(rows.length>0&&rows.every(r=>iso(r.savedAt)),"退避ファイルの記録日時を確認できません。");n+=rows.length;
  }
  check(n>0&&n<=InquiryLab.ids.length+ResearchLab.ids.length+InventionLab.tasks.length+1,"退避する記録件数を確認できません。");
  return b;
 }
 function makeDraftBundle(records,createdAt){
  return validateDraftBundle({appId,schemaVersion:1,kind:draftKind,createdAt,records:copy(records)});
 }
 function parseDraftBundle(text){
  check(typeof text==="string"&&text.length<=maxChars,"退避ファイルが大きすぎるか、読み込めません。");
  let b;try{b=JSON.parse(text)}catch{throw Error("JSONファイルを読み込めません。")}
  return validateDraftBundle(b);
 }
 function planDraftBundle(bundle,busy={}){
  validateDraftBundle(bundle);
  const incoming={},counts={};let added=0,skipped=0;
  for(const k of draftKeys){
   const rows=draftRows(bundle.records,k),blocked=new Set(Array.isArray(busy[k])?busy[k]:[]),kept={};let n=0,m=0;
   for(const [id,r] of Object.entries(rows)){
    if(blocked.has(id)){m++;continue}
    kept[id]=copy(r);n++;
   }
   incoming[k]=kept;counts[k]={added:n,skipped:m};added+=n;skipped+=m;
  }
  return {incoming,counts,added,skipped};
 }

 function summarize(data){
  const d=defaults();return {completed:Object.keys(data.completed??d.completed).length,albums:(data.albums??d.albums).length,encyclopedia:Object.keys((data.encyclopedia??d.encyclopedia).mastered).length,inventions:Object.keys((data.inventions??d.inventions).designs).length,inquiry:Object.keys((data.inquiry??d.inquiry).entries).length,research:Object.keys((data.research??d.research).entries).length};
 }
 function plan(current,backup){
  const incoming=backup.records;for(const [k,v] of Object.entries(incoming)){check(keys.includes(k),"不明な保存キー");validate(k,v)}
  const d=defaults(),next=copy(current.data),conflicts={completed:0,inventions:0,settings:0,inquiry:0,research:0},changes={};
  function union(old,added,kind){
   const result=copy(old);
   for(const [k,v] of Object.entries(added)){if(!own(result,k))result[k]=copy(v);else if(!equal(result[k],v)&&own(conflicts,kind))conflicts[kind]++}
   return result;
  }
  if(own(incoming,"completed"))next.completed=union(next.completed??d.completed,incoming.completed,"completed");
  if(own(incoming,"albums")){
   const merged=copy(next.albums??d.albums),seen=new Set(merged.map(canonical));
   for(const a of incoming.albums){const id=canonical(a);if(!seen.has(id)){seen.add(id);merged.push(copy(a))}}
   check(merged.length<=80,"回路作品が合計80件を超えます。既存作品を削除せず、復元を中止しました。必要なら別の端末に復元してください。");
   next.albums=merged;
  }
  if(own(incoming,"encyclopedia"))next.encyclopedia={schemaVersion:1,mastered:union((next.encyclopedia??d.encyclopedia).mastered,incoming.encyclopedia.mastered,"book")};
  if(own(incoming,"inventions"))next.inventions={schemaVersion:1,designs:union((next.inventions??d.inventions).designs,incoming.inventions.designs,"inventions")};
  if(own(incoming,"inquiry"))next.inquiry={schemaVersion:1,entries:union((next.inquiry??d.inquiry).entries,incoming.inquiry.entries,"inquiry")};
  if(own(incoming,"research"))next.research={schemaVersion:1,entries:union((next.research??d.research).entries,incoming.research.entries,"research")};
  for(const k of ["learning-nav","course-motion"]){if(own(incoming,k)){if(!own(next,k))next[k]=copy(incoming[k]);else if(!equal(next[k],incoming[k]))conflicts.settings++}}
  for(const k of keys)if(own(next,k)&&(!own(current.data,k)||!equal(next[k],current.data[k]))){validate(k,next[k]);changes[k]=JSON.stringify(next[k])}
  const before=summarize(current.data),after=summarize(next);
  const added=Object.fromEntries(Object.keys(before).map(k=>[k,after[k]-before[k]]));
  return {expected:{...current.raw},changes,next,before,after,added,conflicts};
 }
 function apply(storage,p){
  const stale=()=>keys.some(k=>storage.getItem(prefix+k)!==p.expected[k]);
  try{if(stale())return {ok:false,stale:true,message:"他の画面などで記録が変わりました。ファイルを選び直して、最新の記録と比較してください。"}}
  catch{return {ok:false,message:"端末の保存領域を読み取れません。復元していません。"}}
  const written=[];
  try{
   for(const [k,v] of Object.entries(p.changes)){
    check(storage.getItem(prefix+k)===p.expected[k],"記録が変更されました");
    written.push(k);storage.setItem(prefix+k,v);check(storage.getItem(prefix+k)===v,"保存を確認できません");
   }
   return {ok:true,message:written.length?"復元しました。現在の記録は優先して残しました。":"追加する記録はありませんでした。"};
  }catch{
   let rollback=true;
   for(const k of written.reverse())try{
    const key=prefix+k,now=storage.getItem(key);
    if(now===p.expected[k])continue;
    if(now!==p.changes[k]){rollback=false;continue}
    if(p.expected[k]===null)storage.removeItem(key);else storage.setItem(key,p.expected[k]);
    if(storage.getItem(key)!==p.expected[k])rollback=false;
   }catch{rollback=false}
   return {ok:false,rollback,message:rollback?"保存できなかったため復元前の状態に戻しました。空き容量や保存設定を確認してください。":"一部の追加を元に戻せませんでした。自動削除は行わず中止しました。現在の記録を確認し、バックアップを保存してください。"};
  }
 }
function createGuard(storageGetter){
 const baseline=new Map(),issues=new Map();
 function read(k,fallback){
  try{
   check(keys.includes(k),"unknown key");
   const raw=storageGetter().getItem(prefix+k);
   baseline.set(k,raw);
   if(raw===null){issues.delete(k);return fallback}
   const value=validate(k,JSON.parse(raw));issues.delete(k);return value;
  }catch{issues.set(k,"invalid");return fallback}
 }
 function write(k,value){
  if(!keys.includes(k)||!baseline.has(k)||issues.get(k)==="invalid")return false;
  try{
   const storage=storageGetter(),raw=storage.getItem(prefix+k);
   if(raw!==baseline.get(k)){issues.set(k,"conflict");return false}
   const serialized=JSON.stringify(value);validate(k,JSON.parse(serialized));
   storage.setItem(prefix+k,serialized);
   if(storage.getItem(prefix+k)!==serialized){issues.set(k,"conflict");return false}
   baseline.set(k,serialized);issues.delete(k);return true;
  }catch{issues.set(k,"write");return false}
 }
 function rebase(snap){
  for(const k of keys){if(own(snap.raw,k)){baseline.set(k,snap.raw[k]);issues.delete(k)}}
 }
 return {read,write,rebase,issues:()=>Object.fromEntries(issues)};
}
function rawRecovery(storage,createdAt){
 return {appId,schemaVersion:1,kind:"raw-recovery-not-importable",createdAt,raw:Object.fromEntries(keys.map(k=>[k,storage.getItem(prefix+k)]))};
}
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 const labels={completed:"学習ミッション",albums:"回路作品",encyclopedia:"図鑑の理解チェック",inventions:"発明工房の設計",inquiry:"比較実験ノート",research:"自由研究"};
 function renderSummary(p){
  return `<section class="bk-preview" id="backup-preview" tabindex="-1"><h2>復元する前に確認</h2><p>現在の記録とファイルを比較した結果です。現在の同じ記録・同じ課題の設計・同じテーマの比較実験ノートを優先します。</p><div class="table-scroll"><table><thead><tr><th>種類</th><th>現在</th><th>追加</th><th>復元後</th></tr></thead><tbody>${Object.keys(labels).map(k=>`<tr><th scope="row">${labels[k]}</th><td>${p.before[k]}</td><td>＋${p.added[k]}</td><td>${p.after[k]}</td></tr>`).join("")}</tbody></table></div><p>内容が異なるため現在の記録を残すもの：ミッション ${p.conflicts.completed}件、発明設計 ${p.conflicts.inventions}件、比較実験ノート ${p.conflicts.inquiry}件、自由研究 ${p.conflicts.research}件、設定 ${p.conflicts.settings}件。</p><p class="tiny">同一の回路作品は重複追加しません。比較実験ノートは各テーマ1件、全${InquiryLab.ids.length}件まで。自由研究は各テーマ1件、全4件まで。同じテーマは現在の記録を残します。未保存の編集内容はバックアップに含まれません。</p><div class="bk-actions"><button class="primary" data-action="backup-apply">確認して追加復元する</button><button class="secondary" data-action="backup-cancel">やめる</button></div></section>`;
 }
 function page(summary,message="",p=null){
  return `<section class="bk-shell"><header class="lesson-head"><p class="eyebrow">LOCAL DATA / BACKUP</p><h1>学習記録を守る</h1><p>保存済みの学習や作品を、ファイルにまとめて残そう。</p></header><p class="bk-message" id="backup-message" role="status">${esc(message)}</p><section class="bk-panel"><h2>この端末の保存済み記録</h2>${summary?`<div class="bk-grid">${Object.keys(labels).map(k=>`<div><span>${labels[k]}</span><strong>${summary[k]}件</strong></div>`).join("")}</div>`:"<p>保存領域を確認できません。元のデータは変更していません。</p>"}</section><section class="bk-panel"><h2>1. バックアップを保存する</h2><p>学習記録・回路作品・図鑑・発明設計・比較実験ノート・自由研究・学年と動きの設定を1つのJSONファイルに保存します。未保存の編集は含みません。比較実験ノートは各テーマ1件、全${InquiryLab.ids.length}件まで、保存ボタンで残した内容が対象です。共有端末のファイルや学習メモは、先生・保護者と管理してください。</p><button class="primary" data-action="backup-export">バックアップ（JSON）を保存する</button><p class="tiny">端末内で処理し、サーバーへ送信しません。</p>${!summary?`<p>通常のバックアップができないときは、元の保存内容を調査用ファイルに退避できます。このファイルは通常の復元には使えません。</p><button class="secondary" data-action="backup-raw-export">調査用の元データを保存する</button>`:""}</section><section class="bk-panel"><h2>2. ファイルから追加復元する</h2><p>先に現在のバックアップを保存しておくと安心です。現在の記録は残し、ファイルにしかない記録を追加します。</p><label class="bk-file-label" for="backup-file">復元するJSONファイルをえらぶ</label><input id="backup-file" type="file" accept=".json,application/json" aria-describedby="backup-file-help"><p id="backup-file-help" class="tiny">でんきのほしのバックアップ形式 v1・最大5 MB</p><div id="backup-plan">${p?renderSummary(p):""}</div></section><section class="bk-panel"><h2>オフラインで学ぶ</h2><p>初回は通信が必要です。アプリの準備が完了し、次に開くときにオフライン対応が有効になります。ホーム画面への追加はブラウザのメニューから行えます。</p><p>外部の公式動画・MakeCode・参照サイトはオフライン対象外です。ブラウザのデータ消去や端末の設定により学習記録・キャッシュは失われることがあります。</p></section></section>`;
 }
 return {keys,prefix,maxChars,validate,snapshot,makeBackup,parse,summarize,plan,apply,page,renderSummary,createGuard,rawRecovery,makeDraftBundle,parseDraftBundle,planDraftBundle};
})();
if(typeof module!=="undefined")module.exports=DenkiBackup;
