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
  return '<section class="iq-shell release-support"><header class="lesson-head"><p class="eyebrow">MANABITANE / SUPPORT</p><h1>先生・保護者の方へ</h1><p>学ぶ目的に合わせて使い方を選び、端末の記録を守りましょう。</p></header><section class="iq-panel"><h2>学習のはじめ方</h2><div class="release-support-grid">'+routes.map(([a,t,d])=>'<button class="iq-theme" data-action="'+a+'"><span class="iq-theme-copy"><strong>'+t+'</strong><span>'+d+'</span></span></button>').join("")+'</div></section><section class="iq-panel"><h2>学習記録・更新・オフライン</h2><p>学習記録はこのブラウザの端末内に保存します。別の端末・ブラウザ・保存領域には自動共有されません。ブラウザのデータ削除や共有端末の設定で失われる場合があります。</p><p>更新前にバックアップを残し、必要な編集は保存・印刷してから開き直してください。新しい探究ノート・自由研究・発明の記録を含むJSONは旧版で読み込めないことがあります。</p><button class="primary" data-action="backup-page">保存状況・バックアップを確認</button><p>初回は通信が必要です。オフライン準備ができてから再度開いてください。公式動画やMakeCodeは別途通信が必要です。</p></section><section class="iq-panel"><h2>実験の安全・モデルと実物</h2><p>数値は学習用モデルです。実物は学校用器具の定格・説明書と先生の指示に従い、家庭用電源・短絡・分解を試さないでください。生成イラストは実物写真ではありません。</p><p>高精細画像の正式承認前は、既存の模式図・説明・イメージを使用します。無料機能の利用に購入は必要ありません。</p></section><section class="iq-panel"><h2>教材を共有する</h2><p>正式サイトの教材入口だけを共有します。学習記録や入力した文章を含めません。</p>'+(publicURL(href)?shareButton(href):'<p>この画面は正式共有先ではないため、共有ボタンを表示していません。</p>')+'</section><section class="iq-panel"><h2>先生・制作者用の素材レビュー</h2><p>通常の図鑑とは別の未承認画像の確認画面です。ログインによるアクセス制限ではありません。児童への投影・配布には使わないでください。</p><div class="release-support-grid"><button class="secondary" data-action="asset-review" data-target="apparatus">器具の試作画像を確認</button><button class="secondary" data-action="asset-review" data-target="appliance">家電の試作画像を確認</button></div></section></section>';
 }
 function assetReview(scope){
  if(!["apparatus","appliance"].includes(scope))return "";
  return '<section class="iq-shell release-review"><header class="lesson-head"><p class="eyebrow">LOCAL DRAFT REVIEW / 未承認</p><h1>'+(scope==="apparatus"?"実験器具":"家電")+'の試作画像レビュー</h1><p>読み込む画像は未承認です。児童に見せる図鑑・正式教材・実物の配線や分解手順ではありません。</p></header><button class="secondary" data-action="support-page">先生・保護者の方へ戻る</button>'+DenkiVisual.draftPreviewPanel(scope)+'<p class="iq-note">画像はページを離れると消えます。正式な図鑑の画像・学習記録・公開状態は変更しません。</p></section>';
 }
 return {canonical,publicURL,shareData,share,shareButton,entry,support,assetReview};
})();
if(typeof module!=="undefined")module.exports=ReleaseUI;
