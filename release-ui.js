/* Release navigation and local share; no network or learner storage. */
const ReleaseUI=(()=>{
 const canonical="https://manabitane.jp/denki-no-hoshi/";
 // Match only the declared entry point; never share a staging URL or query/fragment.
 const publicURL=href=>typeof href==="string"&&/^https:\/\/manabitane\.jp\/denki-no-hoshi\/(?:index\.html)?(?:[?#][^\r\n]*)?$/.test(href)?canonical:null;
 const shareData=href=>publicURL(href)?{title:"でんきのほし｜まなびたね",url:canonical}:null;
 async function share(href,nav){
  const data=shareData(href);if(!data)return "unavailable";
  if(typeof nav?.share==="function")try{
   if(typeof nav.canShare!=="function"||nav.canShare(data)){await nav.share(data);return "shared"}
  }catch(error){if(error?.name==="AbortError")return "cancelled"}
  if(typeof nav?.clipboard?.writeText==="function")try{await nav.clipboard.writeText(data.url);return "copied"}catch{}
  return "manual";
 }
 function shareButton(href){return publicURL(href)?'<button type="button" class="release-share" data-action="share-material">この教材を共有</button><p id="release-share-status" role="status" class="release-share-status"></p><div id="release-share-manual" hidden><label for="release-share-url">共有用URL</label><input id="release-share-url" readonly value="'+canonical+'"></div>':""}
 const entry=()=>'<button class="secondary" data-action="support-page">先生・保護者の方へ：使い方と保存 →</button>';
 function support(href){
  const routes=[["inquiry-list","予想・比較・考察","22テーマの探究ノート"],["research-list","自分の実験を計画","3〜5条件を選んで比較"],["classroom-list","授業を進める・投影","先生用の準備と児童用の投影"],["worksheet-list","ワークシートを印刷","児童用と教師用を分けて管理"]];
  return '<section class="iq-shell release-support"><header class="lesson-head"><p class="eyebrow">MANABITANE / SUPPORT</p><h1>先生・保護者の方へ</h1><p>学ぶ目的に合わせて使い方を選び、端末の記録を守りましょう。</p></header><section class="iq-panel"><h2>学習のはじめ方</h2><div class="release-support-grid">'+routes.map(([a,t,d])=>'<button class="iq-theme" data-action="'+a+'"><span class="iq-theme-copy"><strong>'+t+'</strong><span>'+d+'</span></span></button>').join("")+'</div></section><section class="iq-panel"><h2>学習記録・更新・オフライン</h2><button class="secondary" data-action="work-page">研究記録・発明を確認</button><p>学習記録はこのブラウザの端末内に保存します。別の端末・ブラウザ・保存領域には自動共有されません。ブラウザのデータ削除や共有端末の設定で失われる場合があります。</p><p>更新前にバックアップを残し、必要な編集は保存・印刷してから開き直してください。新しい探究ノート・自由研究・発明の記録を含むJSONは旧版で読み込めないことがあります。</p><button class="primary" data-action="backup-page">保存状況・バックアップを確認</button><p>初回は通信が必要です。オフライン準備ができてから再度開いてください。公式動画やMakeCodeは別途通信が必要です。</p></section><section class="iq-panel"><h2>実験の安全・モデルと実物</h2><p>数値は学習用モデルです。実物は学校用器具の定格・説明書と先生の指示に従い、家庭用電源・短絡・分解を試さないでください。生成イラストは実物写真ではありません。</p><p>高精細画像の正式承認前は、既存の模式図・説明・イメージを使用します。無料機能の利用に購入は必要ありません。</p></section><section class="iq-panel"><h2>教材を共有する</h2><p>正式サイトの教材入口だけを共有します。学習記録や入力した文章を含めません。</p>'+(publicURL(href)?shareButton(href):'<p>この画面は正式共有先ではないため、共有ボタンを表示していません。</p>')+'</section><section class="iq-panel"><h2>先生・制作者用の素材レビュー</h2><p>通常の図鑑とは別の未承認画像の確認画面です。ログインによるアクセス制限ではありません。児童への投影・配布には使わないでください。</p><div class="release-support-grid"><button class="secondary" data-action="asset-review" data-target="apparatus">器具の試作画像を確認</button><button class="secondary" data-action="asset-review" data-target="appliance">家電の試作画像を確認</button></div></section></section>';
 }
 function assetReview(scope){
  if(!["apparatus","appliance"].includes(scope))return "";
  return '<section class="iq-shell release-review"><header class="lesson-head"><p class="eyebrow">LOCAL DRAFT REVIEW / 未承認</p><h1>'+(scope==="apparatus"?"実験器具":"家電")+'の試作画像レビュー</h1><p>読み込む画像は未承認です。児童に見せる図鑑・正式教材・実物の配線や分解手順ではありません。</p></header><button class="secondary" data-action="support-page">先生・保護者の方へ戻る</button>'+DenkiVisual.draftPreviewPanel(scope)+'<p class="iq-note">画像はページを離れると消えます。正式な図鑑の画像・学習記録・公開状態は変更しません。</p></section>';
 }

 // Records are display-only metadata. Do not copy learner notes or design names into the dashboard.
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 const workKinds=[
  {id:"inquiry",label:"探究実験ノート",open:"inquiry-open",list:"inquiry-list",hint:"予想・測定・根拠を記録"},
  {id:"research",label:"自由研究ノート",open:"research-open",list:"research-list",hint:"自分で計画した実験を記録"},
  {id:"invention",label:"発明工房",open:"invent-open",list:"invent-list",hint:"センサーやLEDの設計を記録"}
 ];
 function workIndex(data={}){
  const groups=workKinds.map(g=>{
   const rows=Array.isArray(data[g.id])?data[g.id]:[],seen=new Set(),items=[];
   for(const row of rows){
    if(!row||typeof row.id!=="string"||!row.id||seen.has(row.id)||(!row.saved&&!row.dirty))continue;
    seen.add(row.id);
    items.push({id:row.id,title:String(row.title??row.id),saved:row.saved===true,dirty:row.dirty===true,progress:String(row.progress??"")});
   }
   // Work in progress first, without changing the underlying records.
   items.sort((a,b)=>Number(b.dirty)-Number(a.dirty));
   return {...g,items,saved:items.filter(x=>x.saved).length,dirty:items.filter(x=>x.dirty).length};
  });
  return {groups,saved:groups.reduce((n,g)=>n+g.saved,0),dirty:groups.reduce((n,g)=>n+g.dirty,0),total:groups.reduce((n,g)=>n+g.items.length,0)};
 }
 function workEntry(data){
  const d=workIndex(data);
  return '<button type="button" class="rc-record-entry" data-action="work-page"><span class="rc-record-symbol" aria-hidden="true">▤</span><span><strong>研究記録・発明をひらく →</strong><small>保存済み '+d.saved+'件'+(d.dirty?' ／ 未保存の編集 '+d.dirty+'件':'')+'</small><span>続きの実験や研究を見つけよう。</span></span></button>';
 }
 function pendingWork(data){
  const d=workIndex(data);
  return d.dirty?'<section class="rc-pending" role="status"><strong>未保存の編集が '+d.dirty+' 件あります</strong><p>全体バックアップには保存済みの内容だけが入ります。更新・再読み込み・画面を閉じる前に、必要な編集を保存するか書き出してください。</p><button class="secondary" data-action="work-page">未保存の研究・設計を確認</button></section>':"";
 }
 function workPage(data){
  const d=workIndex(data);
  const groups=d.groups.map(g=>'<section class="iq-panel rc-record-group" data-work-group="'+g.id+'"><header><h2>'+g.label+'</h2><p>'+g.hint+' ・ 保存済み '+g.saved+'件'+(g.dirty?' ／ 未保存 '+g.dirty+'件':'')+'</p></header>'+(g.items.length?'<div class="rc-record-grid">'+g.items.map(row=>'<button type="button" class="rc-record" data-action="'+g.open+'" data-target="'+esc(row.id)+'" data-work-id="'+esc(row.id)+'" data-work-saved="'+row.saved+'" data-work-dirty="'+row.dirty+'"><span class="rc-record-status">'+(row.dirty?(row.saved?"保存済み＋未保存の編集":"未保存・画面内のみ"):"保存済み")+'</span><strong>'+esc(row.title)+'</strong><span>'+esc(row.progress)+'</span><b>続きからひらく →</b></button>').join("")+'</div>':'<p class="iq-note">まだ記録がありません。</p>')+'<button class="secondary" data-action="'+g.list+'">このテーマ一覧へ →</button></section>').join("");
  return '<section class="iq-shell rc-work"><header class="lesson-head"><p class="eyebrow">MY SCIENCE RECORDS</p><h1>研究記録・発明</h1><p>保存済みの記録と、この画面セッションに残っている未保存の編集をまとめました。</p></header><div class="rc-work-counts"><div><small>保存済み</small><strong data-work-count="saved">'+d.saved+'件</strong></div><div><small>未保存の編集</small><strong data-work-count="dirty">'+d.dirty+'件</strong></div></div><p class="iq-note">同じテーマに保存済みと未保存の編集がある場合は、両方の件数に含まれます。ここでの件数は学習能力の評価ではありません。</p>'+pendingWork(data)+groups+'<section class="iq-panel"><h2>端末の記録を守る</h2><p>回路作品・ミッション・図鑑の記録も全体バックアップに含まれます。記録一覧には、文章や個人名を表示しません。</p><div class="rc-record-grid"><button class="secondary" data-action="album">回路作品アルバム</button><button class="secondary" data-action="backup-page">全体バックアップ・復元</button></div></section></section>';
 }

 return {canonical,publicURL,shareData,share,shareButton,entry,support,assetReview,workIndex,workEntry,workPage,pendingWork};
})();
if(typeof module!=="undefined")module.exports=ReleaseUI;
