/* Read-only index of existing learner content. No scores, records, network or storage. */
const ContentFinder=(()=>{
 const kinds=[["all","すべて"],["lesson","実験"],["inquiry","探究"],["research","自由研究"],["book","図鑑・家電"],["invention","発明"],["worksheet","プリント"]];
 const grades=[["all","すべて"],["g3","小3"],["g4","小4"],["g5","小5"],["g6","小6"],["code","プログラミング"],["mid","中学"],["high","高校"]];
 const gradeName=id=>grades.find(([k])=>k===id)?.[1]||"";
 const kindName=id=>kinds.find(([k])=>k===id)?.[1]||"";
 const norm=x=>String(x??"").normalize("NFKC").toLowerCase().replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).trim();
 const aliases=[
  ["電磁石","でんじしゃく"],["乾電池","かんでんち"],["豆電球","まめでんきゅう"],["発電","はつでん"],["光電池","こうでんち"],["電池","でんち"],["充電","じゅうでん"],["蓄電","ちくでん"],["電流","でんりゅう"],["電圧","でんあつ"],["抵抗","ていこう"],["直列","ちょくれつ"],["並列","へいれつ"],["導線","どうせん"],["回路","かいろ"],["電力","でんりょく"],["磁力","じりょく"],["電気","でんき"],["電球","でんきゅう"],["巻き数","巻数","まきすう","まきかず"],["発明","はつめい"],["自由研究","じゆうけんきゅう"],["micro:bit","microbit","マイクロビット","micro bit"],["LED","エルイーディー"],["オーム","ohm"],["コンデンサー","コンデンサ","蓄電器"],["扇風機","せんぷうき"],["冷蔵庫","れいぞうこ"],["電子レンジ","でんしれんじ"],["モーター","モータ"],["プログラミング","programming"]
 ].map(xs=>xs.map(norm));
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 const limit=80,pageSize=12;
 function create({lessons,book,inquiry,research,invention}){
  const rows=[],lessonById=new Map(lessons.map(x=>[x.id,x]));
  const linkedGrades=ids=>(ids||[]).map(id=>lessonById.get(id)?.course).filter(Boolean);
  const add=(kind,id,title,desc,bands,reading="",action="",source="")=>{
   if(typeof id!=="string"||!id||typeof title!=="string"||!title)throw Error("教材の識別情報がありません");
   const tags=[...new Set(bands)].filter(k=>grades.some(([v])=>v===k&&v!=="all"));
   const key=source+":"+id,kindLabel=kindName(kind);
   rows.push({key,id,kind,title,desc:String(desc??""),bands:tags,reading:String(reading??""),action,source,kindLabel,searchTitle:norm(title+" "+reading),searchBody:norm(String(desc??"")+" "+kindLabel+" "+tags.map(gradeName).join(" "))});
  };
  for(const l of lessons)add("lesson",l.id,l.title,l.desc,[l.course],"","lesson","lesson");
  for(const t of inquiry.ids.map(id=>inquiry.scene(id,0)))add("inquiry",t.id,t.title,t.variable,[t.course],"","inquiry-open","inquiry");
  for(const t of research.topics)add("research",t.id,t.title,t.question,[t.course],"","research-open","research");
  for(const t of book.items)add("book",t.id,t.name,t.summary,t.gradeBands,t.reading,"book-topic","book");
  for(const t of book.appliances)add("book",t.id,t.name,t.summary,linkedGrades(t.lessons),t.reading,"appliance-topic","appliance");
  for(const t of [...invention.tasks,invention.get(invention.freeId)])add("invention",t.id,t.name,t.description,["g6","code","mid"],"","invent-open","invention");
  for(const grade of ["g3","g4","g5","g6","code","advanced"]){
   const group=book.worksheetPrepData(grade);if(!group)throw Error("ワークシートの分類がありません："+grade);
   for(const id of group.ids){const t=book.worksheetData(id);add("worksheet",id,t.title,t.question,grade==="advanced"?[]:[grade],"","worksheet-open","worksheet")}
  }
  if(new Set(rows.map(x=>x.key)).size!==rows.length)throw Error("教材検索キーが重複");
  const byKey=new Map(rows.map(row=>[row.key,row]));
  function search(query="",grade="all",kind="all"){
   const words=norm(String(query??"").slice(0,limit)).split(/\s+/).filter(Boolean);
   const tokens=words.map(w=>aliases.find(xs=>xs.includes(w))||[w]);
   return rows.flatMap((row,i)=>{
    if(grade!=="all"&&!row.bands.includes(grade))return [];
    if(kind!=="all"&&row.kind!==kind)return [];
    let score=0;
    for(const options of tokens){
     let best=0;
     for(const q of options){
      const t=row.searchTitle,b=row.searchBody;
      best=Math.max(best,t===q?20:t.startsWith(q)?10:t.includes(q)?6:b.includes(q)?2:0);
     }
     if(!best)return [];
     score+=best;
    }
    return [{row,score,i}];
   }).sort((a,b)=>b.score-a.score||a.i-b.i).map(x=>x.row);
  }
  function normalize(s){
   const query=typeof s?.query==="string"?s.query.slice(0,limit):"",grade=grades.some(([k])=>k===s?.grade)?s.grade:"all",kind=kinds.some(([k])=>k===s?.kind)?s.kind:"all",p=Number.isInteger(s?.page)?s.page:0;
   const results=search(query,grade,kind),pages=Math.max(1,Math.ceil(results.length/pageSize)),page=Math.min(pages-1,Math.max(0,p));
   return {query,grade,kind,page,pages,results,visible:results.slice(page*pageSize,(page+1)*pageSize)};
  }
  return {count:rows.length,rows:rows.slice(),get:key=>byKey.get(key)||null,search,normalize};
 }
 const button=(action,target,label,pressed)=>'<button type="button" class="finder-filter" data-action="'+action+'" data-target="'+esc(target)+'"'+(pressed===undefined?"":' aria-pressed="'+pressed+'"')+'>'+esc(label)+'</button>';
 const entry=count=>'<button class="finder-entry" data-action="finder-open"><span class="finder-symbol" aria-hidden="true">⌕</span><span><strong>調べたいことからさがす →</strong><small>実験・図鑑・探究・プリントなど '+count+'教材の入口</small></span></button>';
 function resultsHTML(s){
  const from=s.results.length?s.page*pageSize+1:0,to=Math.min((s.page+1)*pageSize,s.results.length);
  const cards=s.visible.map(row=>'<button class="finder-result" type="button" data-action="finder-result" data-target="'+esc(row.key)+'"><span class="finder-result-meta">'+esc(row.source==="appliance"?"家電図鑑":row.kindLabel)+' ・ '+esc(row.bands.length?row.bands.map(gradeName).join("・"):"学年指定なし")+'</span><strong>'+esc(row.title)+'</strong><span>'+esc(row.desc)+'</span><b>この教材をひらく →</b></button>').join("");
  return '<div class="finder-result-heading"><h2 id="finder-result-title" tabindex="-1">教材一覧</h2><p id="finder-count" role="status" aria-live="polite">'+s.results.length+'件'+(s.results.length?"（"+from+"〜"+to+"件目）":"")+'</p></div>'+(cards?'<div class="finder-grid">'+cards+'</div>':'<section class="finder-empty"><strong>条件に合う教材が見つかりません。</strong><p>ことばを短くするか、学年・種類の条件を見直してね。</p><button class="secondary" data-action="finder-clear">すべての教材を表示する</button></section>')+(s.pages>1?'<nav aria-label="検索結果のページ" class="finder-pager"><button class="secondary" data-action="finder-page" data-target="'+(s.page-1)+'" '+(s.page===0?"disabled":"")+'>← 前へ</button><span>'+(s.page+1)+' / '+s.pages+'ページ</span><button class="secondary" data-action="finder-page" data-target="'+(s.page+1)+'" '+(s.page+1===s.pages?"disabled":"")+'>次へ →</button></nav>':"");
 }
 function page(s,count){
  return '<section class="iq-shell finder-shell"><header class="lesson-head"><p class="eyebrow">FIND YOUR NEXT EXPERIMENT</p><h1>教材をさがす</h1><p>'+count+'の教材入口から、ことば・学年・学ぶ方法でさがせるよ。</p></header><section class="finder-controls"><label for="finder-query">調べたいこと</label><input id="finder-query" type="search" maxlength="'+limit+'" value="'+esc(s.query)+'" placeholder="例：でんじしゃく、発電、LED" autocomplete="off" spellcheck="false"><div class="finder-quick" role="group" aria-label="よく使うことば">'+["豆電球","電磁石","発電","LED","プログラミング"].map(q=>button("finder-keyword",q,q)).join("")+'</div><h2>関連する学年の目安</h2><div class="finder-filters" role="group" aria-label="学年">'+grades.map(([k,l])=>button("finder-grade",k,l,s.grade===k)).join("")+'</div><h2>学び方</h2><div class="finder-filters" role="group" aria-label="教材の種類">'+kinds.map(([k,l])=>button("finder-kind",k,l,s.kind===k)).join("")+'</div><button class="secondary" data-action="finder-clear">検索・絞り込みをリセット</button><p class="iq-note">学年は関連する内容の目安です。学年指定なしの発展プリントなどは「すべて」で探してください。検索語は端末への保存や外部送信をしません。</p></section><div id="finder-results">'+resultsHTML(s)+'</div><section class="finder-footer"><button class="secondary" data-action="classroom-list">先生用：授業進行スタジオ →</button><button class="secondary" data-action="home">コース一覧へ</button></section></section>';
 }
 return {kinds,grades,limit,pageSize,norm,create,entry,page,resultsHTML};
})();
if(typeof module!=="undefined")module.exports=ContentFinder;
