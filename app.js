/* Application UI */
(function main(){
 const {lessons,courses}=Curriculum, specs=Circuit.specs;
 const learning=LearningNav.create(lessons);
 const CoursePreview = (function coursePreviewTools(){
 const info={
  g3:{i:0,learn:"回路をつないで、豆電球が光るしくみを調べよう。",demo:"スイッチを閉じると豆電球が光り、開くと消えるよ。"},
  g4:{i:1,learn:"乾電池のつなぎ方で、モーターの速さが変わることを調べよう。",demo:"モーターの羽が、ゆっくり回るときと速く回るときを見くらべよう。"},
  g5:{i:2,learn:"コイルに電流を流し、鉄を引き寄せる力を調べよう。",demo:"コイルに電流が流れると、電磁石が鉄のクリップを引き寄せるよ。"},
  g6:{i:3,learn:"電気を作る・ためる・使うしくみを調べよう。",demo:"発電機で作った電気をためて、ためた電気で豆電球を光らせるよ。"},
  code:{i:4,learn:"センサーとプログラムで、LEDを自動で点灯させよう。",demo:"センサーが暗さを感知すると、micro:bitのLEDが光るよ。"},
  mid:{i:5,learn:"電圧・電流・抵抗の関係を数値やグラフで確かめよう。",demo:"抵抗が一定なら、電圧を上げるほど電流も大きくなるよ。グラフの点と計器の針に注目しよう。"},
  high:{i:6,learn:"交流の波形やコンデンサー・コイルの性質を調べよう。",demo:"交流では、電圧の正と負が周期的に入れ替わるよ。波形が中央の線を横切るところを見よう。"},
  free:{i:7,learn:"好きな部品を選んで、自由に回路を作ろう。",demo:"導線で端子をつないで、豆電球が光るところを見てみよう。"}
 };
 const line=(d,cls="preview-line")=>`<path d="${d}" class="${cls}"/>`;
 const battery=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-16" y="-8" width="32" height="16" rx="4" fill="#e8b658" stroke="#947b42"/><rect x="8" y="-8" width="8" height="16" rx="2" fill="#667b86"/><path d="M-11 0h8m-4-4v8M10 0h4" stroke="#fff" stroke-width="1.2"/></g>`;
 const bulb=(x,y,cls="")=>`<g transform="translate(${x} ${y})"><circle r="18" class="preview-halo ${cls}"/><circle r="12" class="preview-bulb ${cls}"/><path d="M-7-7L7 7M7-7L-7 7" stroke="#9b7740" stroke-width="1.7" fill="none"/></g>`;
 const dots=(d)=>`<path d="${d}" class="preview-flow"/>`;
 const motor=(x,y)=>`<g transform="translate(${x} ${y})"><circle r="13" fill="#dce9e7" stroke="#638b98"/><g class="preview-propeller"><path d="M0 0C-18-14-11-19-5-11L0 0C14-18 19-11 11-5L0 0C18 14 11 19 5 11L0 0C-14 18-19 11-11 5Z" fill="#55aeb0"/><circle r="3" fill="#3e6876"/></g></g>`;
 const coil=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-38" y="-5" width="76" height="10" rx="2" fill="#80949e" stroke="#536b79"/>${Array.from({length:8},(_,i)=>`<ellipse cx="${-23+i*6.6}" rx="4" ry="13" fill="none" stroke="#b57a3d" stroke-width="2.8"/>`).join("")}<g class="preview-field" fill="none" stroke="#4a91a9" stroke-width="1.3" stroke-dasharray="3 2"><path d="M-37-5Q0-36 37-5M-37 5Q0 36 37 5"/></g><g class="preview-clips" transform="translate(0 0)">${[-29,29].map(cx=>`<path d="M${cx} 28v-9q0-4 3-4t3 4v10q0 4-3 4t-3-4v-7" stroke="#738894" stroke-width="1.8" fill="none" stroke-linecap="round"/>`).join("")}</g></g>`;
 const svg=(body)=>`<svg viewBox="0 0 200 62" class="course-mini-svg" aria-hidden="true" focusable="false">${body}</svg>`;
 function mini(id){
  if(id==="g3"){
   const p="M39 16H161V46H39Z";
   return svg(line("M39 22V16H161V46H39V40")+dots(p)+battery(100,46)+bulb(100,16,"switch-cycle")+`<g transform="translate(39 31)"><circle cy="-9" r="2.8" fill="#718996"/><circle cy="9" r="2.8" fill="#718996"/><path class="preview-switch" d="M0 9V-9" stroke="#ad6648" stroke-width="2.5" stroke-linecap="round"/></g>`);
  }
  if(id==="g4"){
   const p="M25 16H175V46H25Z";return svg(line(p)+`<path d="${p}" class="preview-flow always"/>`+battery(73,46)+battery(112,46)+motor(100,16));
  }
  if(id==="g5")return svg(coil(100,22));
  if(id==="g6"){
   return svg(`<g transform="translate(30 29)"><circle r="18" fill="#dee7e7" stroke="#66838f"/><g class="preview-generator"><path d="M0 0H19V-9" fill="none" stroke="#64818e" stroke-width="4" stroke-linecap="round"/><circle cx="19" cy="-9" r="4" fill="#d2a453"/></g></g><path d="M53 29H81M119 29H148" class="preview-line"/><path d="M53 29H81" class="preview-flow preview-charging"/><path d="M119 29H148" class="preview-flow preview-discharging"/><g transform="translate(100 29)"><rect x="-17" y="-12" width="34" height="24" rx="4" fill="#eef4ef" stroke="#598895"/><rect x="-13" y="-8" width="26" height="16" rx="2" fill="#68a7a0" class="preview-charge"/></g>${bulb(168,29,"charge-cycle")}`);
  }
  if(id==="code")return svg(`<rect x="15" y="9" width="67" height="43" rx="7" fill="#e4efee" stroke="#87b5b6"/><circle cx="34" cy="30" r="10" fill="#f3c86a" class="preview-sensor"/><path d="M47 30H65m-6-5 6 5-6 5" stroke="#5e8a98" stroke-width="2" fill="none"/><path d="M85 30H112" class="preview-line"/><path d="M85 30H112" class="preview-flow always"/><rect x="120" y="5" width="65" height="51" rx="7" fill="#2e434e"/>${Array.from({length:25},(_,i)=>`<rect x="${132+i%5*8.5}" y="${11+Math.floor(i/5)*8.5}" width="5.5" height="5.5" rx="1" fill="#54636c" class="${[1,3,5,6,7,8,9,11,12,13,17].includes(i)?"preview-led":""}"/>`).join("")}`);
  if(id==="mid")return svg(`<g transform="translate(18 8)"><path d="M0 43H78M8 51V0" class="preview-axis"/><path d="M8 43L72 7" stroke="#478ba5" stroke-width="2" fill="none"/><circle cx="8" cy="43" r="4" fill="#dd9b43" class="preview-graph-dot"/></g><g transform="translate(143 31)"><path d="M-24 13A27 27 0 0 1 24 13" fill="#f1f5f3" stroke="#6b8b99"/><path d="M-17 6l-3-4m9-8-1-5M0-13v-6m11 8 1-5m7 14 3-4" stroke="#6b8b99" fill="none"/><path d="M0 12L-19 1" class="preview-needle" stroke="#c27d4f" stroke-width="2"/><circle cy="12" r="3" fill="#526f7e"/></g>`);
  if(id==="high"){const p=Array.from({length:121},(_,i)=>`${i?"L":"M"}${i} ${31-15*Math.sin(i/40*2*Math.PI)}`).join(" ");return svg(`<rect x="10" y="6" width="180" height="50" rx="6" fill="#243d4b"/><path d="M17 31H183M40 8V54M80 8V54M120 8V54M160 8V54" stroke="#547481" opacity=".65"/><svg x="16" y="7" width="168" height="48" viewBox="0 7 168 48" overflow="hidden"><g class="preview-wave">${[0,120,240].map(x=>`<path transform="translate(${x} 0)" d="${p}" stroke="#82e0df" stroke-width="2" fill="none" stroke-linecap="round"/>`).join("")}</g></svg>`);}
  return svg(line("M36 16H86M114 16H164V46H120M80 46H36")+battery(100,46)+bulb(100,16,"free-cycle")+`<path d="M86 16H88M112 16H114M80 46H84M116 46H120" class="preview-line"/><g><circle cx="36" cy="16" r="3" fill="#4d92a4"/><circle cx="36" cy="46" r="3" fill="#4d92a4"/></g><g class="preview-wire-place"><path d="M36 16L36 46" stroke="#428fa4" stroke-width="3.2" stroke-linecap="round" fill="none"/></g>`);
 }
 function preview(id){
  const x=info[id]||info.free,col=x.i%4,row=Math.floor(x.i/4);
  return `<span class="course-preview preview-${id}" aria-hidden="true"><span class="course-photo">${DenkiVisual.photo(id,DenkiVisual.courseNames[id],"dv-course-photo")}<span class="course-preview-mark">器具イメージ</span></span></span>`;
 }
 return {info,preview,mini};
})();
 const Ruby = (function rubyTools(){
 const pairs=`一時停止:いちじていし 自由実験室:じゆうじっけんしつ 順方向電圧:じゅんほうこうでんあつ 低電圧回路:ていでんあつかいろ 無負荷電圧:むふかでんあつ 一次電圧:いちじでんあつ 二次電圧:にじでんあつ 回路実験:かいろじっけん 外部動画:がいぶどうが 管理設定:かんりせってい 研究記録:けんきゅうきろく 固定抵抗:こていていこう 公式教材:こうしききょうざい 公式手順:こうしきてじゅん 公式動画:こうしきどうが 高校物理:こうこうぶつり 使用状況:しようじょうきょう 時間変化:じかんへんか 自動街灯:じどうがいとう 自由研究:じゆうけんきゅう 実機操作:じっきそうさ 実験機能:じっけんきのう 実験記録:じっけんきろく 充電時間:じゅうでんじかん 充電電圧:じゅうでんでんあつ 消費電力:しょうひでんりょく 条件分岐:じょうけんぶんき 接続許可:せつぞくきょか 直接並列:ちょくせつへいれつ 点灯時間:てんとうじかん 点滅周期:てんめつしゅうき 電圧変化:でんあつへんか 内部抵抗:ないぶていこう 発電電力:はつでんでんりょく 保存設定:ほぞんせってい 方位磁針:ほういじしん 理想導線:りそうどうせん 異符号:いふごう 右端子:みぎたんし 左端子:ひだりたんし 家庭用:かていよう 過負荷:かふか 画面内:がめんない 回転数:かいてんすう 回転中:かいてんちゅう 回路図:かいろず 学習用:がくしゅうよう 乾電池:かんでんち 起電力:きでんりょく 計測値:けいそくち 検流計:けんりゅうけい 研究室:けんきゅうしつ 光電池:こうでんち 時定数:じていすう 実験室:じっけんしつ 実物風:じつぶつふう 受信中:じゅしんちゅう 周波数:しゅうはすう 消灯中:しょうとうちゅう 接続先:せつぞくさき 絶対値:ぜったいち 選択中:せんたくちゅう 相対値:そうたいち 蓄電器:ちくでんき 直接:ちょくせつ 転送後:てんそうご 点灯中:てんとうちゅう 電磁石:でんじしゃく 電流計:でんりゅうけい 豆電球:まめでんきゅう 発展例:はってんれい 発電機:はつでんき 発電量:はつでんりょう 保護者:ほごしゃ 満充電:まんじゅうでん 未対応:みたいおう 模式図:もしきず 理想化:りそうか 発明家:はつめいか 安全:あんぜん 以上:いじょう 以下:いか 未満:みまん 依存:いぞん 移動:いどう 一定:いってい 一般:いっぱん 一方:いっぽう 一覧:いちらん 印刷:いんさつ 引力:いんりょく 運動:うんどう 永久:えいきゅう 温度:おんど 化学:かがく 仮想:かそう 仮定:かてい 何度:なんど 回転:かいてん 回路:かいろ 確認:かくにん 角度:かくど 学年:がくねん 完了:かんりょう 簡易:かんい 観察:かんさつ 関係:かんけい 基準:きじゅん 機種:きしゅ 気温:きおん 記録:きろく 逆向:ぎゃくむ 距離:きょり 教材:きょうざい 極性:きょくせい 近似:きんじ 金属:きんぞく 計算:けいさん 警告:けいこく 結果:けっか 見直:みなお 現在:げんざい 固定:こてい 交換:こうかん 公式:こうしき 効率:こうりつ 合図:あいず 再生:さいせい 最初:さいしょ 削除:さくじょ 試料:しりょう 時間:じかん 磁場:じば 磁石:じしゃく 磁力:じりょく 自分:じぶん 実機:じっき 実験:じっけん 実行:じっこう 実物:じつぶつ 手回:てまわ 手動:しゅどう 種類:しゅるい 修理:しゅうり 終了:しゅうりょう 充電:じゅうでん 重力:じゅうりょく 消灯:しょうとう 省略:しょうりゃく 紹介:しょうかい 場合:ばあい 場所:ばしょ 条件:じょうけん 状態:じょうたい 成功:せいこう 正負:せいふ 接続:せつぞく 設定:せってい 絶対:ぜったい 先生:せんせい 選択:せんたく 想定:そうてい 装置:そうち 測定:そくてい 速度:そくど 他方:たほう 対応:たいおう 端子:たんし 蓄電:ちくでん 直流:ちょくりゅう 直列:ちょくれつ 追加:ついか 停止:ていし 鉄心:てっしん 転送:てんそう 点灯:てんとう 点滅:てんめつ 電圧:でんあつ 電荷:でんか 電気:でんき 電場:でんば 電線:でんせん 電池:でんち 電流:でんりゅう 電力:でんりょく 途中:とちゅう 動画:どうが 導線:どうせん 導体:どうたい 入門:にゅうもん 入力:にゅうりょく 任意:にんい 拍手:はくしゅ 発見:はっけん 発光:はっこう 発生:はっせい 発電:はつでん 発明:はつめい 半分:はんぶん 反応:はんのう 反対:はんたい 反転:はんてん 模式図:もしきず 実験器具:じっけんきぐ 器具:きぐ 自動制御:じどうせいぎょ 波形:はけい 性質:せいしつ 関係:かんけい 鉄心:てっしん 巻:ま 磁力:じりょく 磁石:じしゃく 電磁石:でんじしゃく 近:ちか 引:ひ 寄:よ 導線:どうせん 影:かげ 動:うご 残:のこ もう一度:もういちど 一度:いちど 実験道具:じっけんどうぐ 操作:そうさ 銅:どう 紙:かみ 置:お 曲:ま 形:かたち 折:お 交差:こうさ 配線:はいせん 重:かさ 斜:なな 点:てん 比較:ひかく 比例:ひれい 必要:ひつよう 表示:ひょうじ 負荷:ふか 部品:ぶひん 並列:へいれつ 別々:べつべつ 変化:へんか 変換:へんかん 片側:かたがわ 保存:ほぞん 放電:ほうでん 本物:ほんもの 無限:むげん 名前:なまえ 命令:めいれい 面積:めんせき 目安:めやす 目標:もくひょう 様子:ようす 理解:りかい 両端:りょうたん 両方:りょうほう 学習:がくしゅう 準備:じゅんび 研究:けんきゅう 利用:りよう 高校:こうこう 中学:ちゅうがく 物理:ぶつり 電磁気:でんじき 磁界:じかい 法則:ほうそく 抵抗器:ていこうき 抵抗値:ていこうち 抵抗:ていこう 交流:こうりゅう 画面:がめん 理想:りそう 倍率:ばいりつ 単位:たんい 正解:せいかい 達成:たっせい 称号:しょうごう 獲得:かくとく 進捗:しんちょく 教師:きょうし 解答:かいとう 問題:もんだい 予想:よそう 説明:せつめい 解説:かいせつ 記入:きにゅう 番号:ばんごう 実施:じっし 日付:ひづけ 氏名:しめい 授業:じゅぎょう 児童:じどう 選択肢:せんたくし 一括:いっかつ 共有:きょうゆう 出力:しゅつりょく 画像:がぞう 図鑑:ずかん 書込:かきこ 接続中:せつぞくちゅう 開始:かいし 停止:ていし 学校:がっこう 低電圧:ていでんあつ 計測:けいそく 磁極:じきょく 電源:でんげん 電気量:でんきりょう 電力量:でんりょくりょう 数値:すうち 容量:ようりょう 周期:しゅうき 連続:れんぞく 発熱:はつねつ 閾値:いきち 最大:さいだい 最小:さいしょう 自動:じどう 手順:てじゅん 変数:へんすう 速:はや 暗:くら 一:いち 右:みぎ 押:お 音:おと 下:した 何:なに 回:かい 開:ひら 外:はず 学:まな 乾:かわ 巻:ま 丸:まる 気:き 起:お 逆:ぎゃく 強:つよ 極:きょく 繰:く 結:むす 件:けん 見:み 個:こ 後:あと 光:ひかり 向:む 好:す 考:かんが 高:たか 込:こ 今:いま 左:ひだり 作:つく 算:ざん 残:のこ 使:つか 試:ため 次:つぎ 弱:よわ 取:と 手:て 出:だ 順:じゅん 書:か 小:ちい 消:け 数:かず 青:あお 切:き 選:えら 前:まえ 組:く 増:ふ 側:がわ 足:た 速:はや 待:ま 替:か 代:か 大:おお 短:みじか 値:あたい 置:お 蓄:たくわ 調:しら 長:なが 通:とお 鉄:てつ 貼:は 伝:つた 答:こた 同:おな 道:みち 読:よ 届:とど 入:い 比:くら 必:かなら 表:あらわ 秒:びょう 付:つ 分:ふん 閉:と 変:か 返:かえ 方:かた 本:ほん 明:あか 木:き 戻:もど 約:やく 欄:らん 立:た 流:なが 輪:わ 例:れい 半:はん 正:ただ 負:まけ 回数:かいすう 赤:あか 黄:き 白:しろ 黒:くろ 近:ちか 遠:とお 多:おお 少:すく 低:ひく 星:ほし 級:きゅう 段:だん 位:い 全:ぜん 最:さい 体:たい 名:な 地:ち 点:てん 中:ちゅう 先:さき 対:たい 機:き 号:ごう 線:せん 量:りょう 倍:ばい 度:ど 表:ひょう 問:もん 数学:すうがく 理科:りか 電磁誘導:でんじゆうどう 電子:でんし 静電気:せいでんき 電気力:でんきりょく 電気抵抗:でんきていこう 加熱:かねつ 有効利用:ゆうこうりよう 簡単:かんたん 複数:ふくすう 正常:せいじょう 反対側:はんたいがわ 方向:ほうこう 適切:てきせつ 危険:きけん 不要:ふよう 必ず:かならず 短絡:たんらく 資料:しりょう 一緒:いっしょ 練習:れんしゅう 初期値:しょきち 初:はじ 読書:どくしょ 時:とき`;
 const dict=Object.fromEntries(pairs.split(/\s+/).map(p=>p.split(":")));
 const keys=Object.keys(dict).filter(k=>/^\p{Script=Han}+$/u.test(k)).sort((a,b)=>b.length-a.length);
 const pattern=new RegExp(keys.join("|"),"gu");
 const context=(word,offset,s)=>{
  const after=s.slice(offset+word.length),before=s.slice(0,offset);
  if(word==="回"&&/^[すさしせそ]/.test(after))return "まわ";
  if(word==="光"&&/^[るらりっれ]/.test(after))return "ひか";
  if(word==="一"&&after.startsWith("つ"))return "ひと";
  if(word==="小"&&/^\d/.test(after))return "しょう";
  if(word==="何"&&after.startsWith("の"))return "なん";
  if(word==="入"&&!/^[れりらるっ]/.test(after))return "いり";
  if(word==="切"&&!/^[れりらるっ]/.test(after))return "きり";
  if(word==="表"&&after.startsWith("す"))return "あらわ";
  if(word==="消"&&after.startsWith("え"))return "き";
  if(word==="代"&&after.startsWith("わ"))return "か";
  if(word==="書"&&after.startsWith("き"))return "か";
  if(word==="後"&&/[転送実験充電]$/.test(before))return "ご";
  if(word==="数"&&after.startsWith("値"))return "すう";
  if(word==="外"&&after.startsWith("の"))return "そと";
  return dict[word];
 };
 const decorateText=(s,mode="html")=>String(s).replace(pattern,(w,offset,all)=>{const y=context(w,offset,all);return mode==="plain"?`${w}（${y}）`:mode==="kana"?y:`<ruby>${w}<rp>（</rp><rt>${y}</rt><rp>）</rp></ruby>`});
 function decorate(html){
  const tokens=String(html).match(/<!--[\s\S]*?-->|<\/?[A-Za-z][\w:-]*(?:\s+(?:[^"'<>]|"[^"]*"|'[^']*')*)?\s*\/?>|[^<]+|</g)||[];
  let skip=0,option=0;
  return tokens.map(t=>{
   if(t[0]==="<"&&t.length>1){const m=t.match(/^<(\/?)([\w:-]+)/),tag=m?.[2]?.toLowerCase();if(["svg","pre","textarea","script","style","ruby"].includes(tag))skip=Math.max(0,skip+(m[1]?-1:1));if(tag==="option")option=Math.max(0,option+(m[1]?-1:1));return t;}
   return skip?t:decorateText(t,option?"plain":"html");
  }).join("");
 }
 return {decorate,decorateText,dict};
})();
 const labTargets={"5-1":"巻き数を120回以上にする","5-2":"電流を0.7A以上にする","6-1":"120回/分以上で回す","6-2":"光の強さを80%以上にする","6-3":"充電または放電の時間を4秒以上にする","6-4":"蓄えるエネルギーを5J以上にして比較する","m-6":"電力を6W以上にする","m-7":"電流(A)÷距離(cm)を1以上にする","m-8":"速さの絶対値を5以上にする","m-9":"周波数を3Hz以上にする","h-1":"2つの電荷を異符号にして引力を観察する","h-2":"電場を1000V/m以上にする","h-3":"面積(cm²)÷距離(mm)を30以上にする","h-4":"時定数を2秒以上にする","h-5":"周波数を48〜52Hzにする","h-6":"二次電圧を一次電圧の2倍以上にする","h-7":"速度と磁場の角度を0°にする"}, embeddedVideos={"light":["6nWwnq8aYh8","ナイトライトの紹介"],"temp":["mrHn8eZ9eqg","温度センサー"],"sound":["R27sgiMcjYg","拍手でライト（発展例）"],"button":["7JNEF01WR4w","micro:bitの入門"],"blink":["7JNEF01WR4w","micro:bitの入門"]};
 const $=s=>document.querySelector(s), app=$("#app");
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 const num=(x,d=2)=>Number.isFinite(x)?Number(x.toFixed(d)).toString():"—";
 const clone=x=>JSON.parse(JSON.stringify(x));
 const storageGuard=DenkiBackup.createGuard(()=>localStorage);
 const read=storageGuard.read,write=storageGuard.write;
 const storageWarning=()=>Object.keys(storageGuard.issues()).length?'<section class="storage-warning" role="status"><strong>学習記録の保存を確認してください</strong><p>記録を読み込めない、保存できない、または別の画面で変更された項目があります。元の記録を勝手に上書きしません。保存済みの記録をバックアップし、他の画面を閉じてから開き直してください。未保存の編集は先に印刷などで残してください。</p><button class="secondary" data-action="backup-page">保存状況を確認する</button></section>':"";
 let navigation=learning.normalize(read("learning-nav",{}));
 function saveNavigation(patch){navigation=learning.normalize({...navigation,...patch});write("learning-nav",navigation)}
 let courseMotion=read("course-motion",!(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches));
 const motionLabel=()=>courseMotion?'<span aria-hidden="true">Ⅱ</span> 一時停止':'<span aria-hidden="true">▶</span> 再生';
 const motionButton=()=>`<button class="secondary motion-toggle" data-action="course-motion" aria-controls="course-motion-stage">${motionLabel()}</button>`;
 const motionClass=()=>courseMotion?"":"motion-paused";
 let completed=read("completed",{}), albums=read("albums",[]), course=null,lesson=null,parts=[],wires=[],selected=null,pending=null,schematic=false,boardMode="wire",labState={},observations=[],pred=null,quiz=null,feedback="",hint=false,serialPort=null,serialReader=null,serialActive=false,blinkStart=0,blinkTimer=null,progState={},undoStack=[],drag=null;
 const Routing = (function routingTools(){
 const eq=(a,b)=>Math.abs(a.x-b.x)<1e-6&&Math.abs(a.y-b.y)<1e-6;
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
 const pt=(x,y)=>({x,y});
 const terminal=(p,t)=>{const dir=(t==="a"?-1:1)*(p.flipped?-1:1);return {x:p.x+42*dir,y:p.y,dir,id:p.id}};
 const obstacle=p=>({id:p.id,l:p.x-39,r:p.x+39,t:p.y-(p.type==="bulb"?54:p.type==="coil"?48:35),b:p.y+62});
 const inside=(p,o)=>p.x>o.l+1e-6&&p.x<o.r-1e-6&&p.y>o.t+1e-6&&p.y<o.b-1e-6;
 function crosses(a,b,o){
  let lo=0,hi=1;
  for(const [v,d,min,max] of [[a.x,b.x-a.x,o.l+.02,o.r-.02],[a.y,b.y-a.y,o.t+.02,o.b-.02]]){
   if(Math.abs(d)<1e-8){if(v<=min||v>=max)return false;continue;}
   const p=(min-v)/d,q=(max-v)/d;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));if(lo>=hi)return false;
  }
  return hi>0&&lo<1&&lo<hi;
 }
 const clear=(a,b,obs)=>!obs.some(o=>crosses(a,b,o));
 const simplify=points=>{
  const out=[];
  for(const p of points){if(out.length&&eq(out.at(-1),p))continue;out.push(p);
   while(out.length>=3){const [a,b,c]=out.slice(-3),u={x:b.x-a.x,y:b.y-a.y},v={x:c.x-b.x,y:c.y-b.y};if(Math.abs(u.x*v.y-u.y*v.x)<1e-6&&u.x*v.x+u.y*v.y>=0)out.splice(out.length-2,1);else break;}
  }return out;
 };
 function orthogonal(a,b,obs){
  if(eq(a,b))return [a];
  const simple=[[a,pt(b.x,a.y),b],[a,pt(a.x,b.y),b]].filter(p=>clear(p[0],p[1],obs)&&clear(p[1],p[2],obs));
  if(simple.length)return simplify(simple[0]);
  const unique=xs=>[...new Set(xs.map(x=>Math.round(x*100)/100))].sort((a,b)=>a-b);
  const xs=unique([8,472,a.x,b.x,...obs.flatMap(o=>[clamp(o.l-7,8,472),clamp(o.r+7,8,472)])]);
  const ys=unique([8,302,a.y,b.y,...obs.flatMap(o=>[clamp(o.t-7,8,302),clamp(o.b+7,8,302)])]);
  const nx=xs.length,ny=ys.length,n=nx*ny;
  const nodes=Array.from({length:n},(_,i)=>pt(xs[i%nx],ys[Math.floor(i/nx)]));
  const valid=nodes.map(p=>!obs.some(o=>inside(p,o)));
  const ix=p=>xs.findIndex(x=>Math.abs(x-p.x)<.011)+nx*ys.findIndex(y=>Math.abs(y-p.y)<.011);
  const from=ix(a),to=ix(b);
  if(from<0||to<0||!valid[from]||!valid[to])return null;
  const costs=new Float64Array(n*3).fill(Infinity), prev=new Int32Array(n*3).fill(-1),open=[];
  const push=(id,g)=>{const p=nodes[Math.floor(id/3)],h=Math.abs(p.x-b.x)+Math.abs(p.y-b.y);open.push({id,g,f:g+h})};
  costs[from*3]=0;push(from*3,0);let last=-1;
  while(open.length){
   let k=0;for(let i=1;i<open.length;i++)if(open[i].f<open[k].f)k=i;
   const cur=open[k];open[k]=open.at(-1);open.pop();const {id,g}=cur;if(g!==costs[id])continue;
   const idx=Math.floor(id/3),dir=id%3;if(idx===to){last=id;break;}
   const x=idx%nx,y=Math.floor(idx/nx);
   for(const [j,nd,allowed] of [[idx-1,1,x>0],[idx+1,1,x<nx-1],[idx-nx,2,y>0],[idx+nx,2,y<ny-1]]){
    if(!allowed||!valid[j]||!clear(nodes[idx],nodes[j],obs))continue;
    const next=j*3+nd,c=g+distance(nodes[idx],nodes[j])+(dir&&dir!==nd?15:0);
    if(c+1e-8<costs[next]){costs[next]=c;prev[next]=id;push(next,c)}
   }
  }
  if(last<0)return null;
  const result=[];for(let k=last;k>=0;k=prev[k])result.push(nodes[Math.floor(k/3)]);
  return simplify(result.reverse());
 }
 function geometry(parts,wire,defaultStyle="curve",fixed=[]){
  const [aKey,bKey,meta={}]=wire;
  const get=k=>{const [id,t]=k.split(":");const p=parts.find(p=>p.id===id);return p&&terminal(p,t)};
  const a=get(aKey),b=get(bKey);if(!a||!b)return null;
  const style=meta.style||defaultStyle,obs=[...parts.map(obstacle),...fixed];
  const stubs=(p)=>[16,10,5,1].map(d=>pt(clamp(p.x+p.dir*d,4,476),p.y)).find(q=>clear(p,q,obs.filter(o=>o.id!==p.id)))||pt(p.x,p.y);
  const aa=stubs(a),bb=stubs(b);
  const way=(Array.isArray(meta.points)?meta.points:[]).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)).map(p=>pt(clamp(p.x,8,472),clamp(p.y,8,302)));
  const anchors=[aa,...way,bb],path=[a,aa];let fallback=false;
  for(let i=1;i<anchors.length;i++){
   const x=anchors[i-1],y=anchors[i];
   let leg=style==="line"&&clear(x,y,obs)?[x,y]:orthogonal(x,y,obs);
   if(!leg){fallback=true;leg=[x,y]}
   path.push(...leg.slice(1));
  }
  path.push(b);
  return {points:simplify(path),way,style,fallback};
 }
 function path(geom){
  if(!geom?.points?.length)return "";
  const ps=geom.points;let d=`M${ps[0].x} ${ps[0].y}`;
  for(let i=1;i<ps.length;i++){
   const p=ps[i],q=ps[i+1],a=ps[i-1];
   if(geom.style!=="curve"||!q){d+=` L${p.x} ${p.y}`;continue}
   const r=Math.min(8,distance(a,p)*.35,distance(p,q)*.35);
   if(r<.1){d+=` L${p.x} ${p.y}`;continue}
   const u=pt(p.x+(a.x-p.x)*r/distance(a,p),p.y+(a.y-p.y)*r/distance(a,p));
   const v=pt(p.x+(q.x-p.x)*r/distance(p,q),p.y+(q.y-p.y)*r/distance(p,q));
   d+=` L${u.x} ${u.y} Q${p.x} ${p.y} ${v.x} ${v.y}`;
  }return d;
 }
 function closestSegment(points,p){
  let at=0,best=Infinity;
  for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1],dx=b.x-a.x,dy=b.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1),d=distance(p,pt(a.x+t*dx,a.y+t*dy));if(d<best){best=d;at=i;}}
  return at;
 }
 return {terminal,geometry,path,closestSegment,clear,obstacle,inside};
})();
 let wireStyle="curve",wireSelected=null,wirePoints=[],wireEditing=false,wireDrag=null,ignoreWireClickUntil=0;
 let movePreview=null,partDrag=null,ignorePartClickUntil=0,confirmWire=null;
 let terminalDrag=null,ignoreTerminalClickUntil=0;
 let paletteDrag=null,ignorePaletteClickUntil=0;
 let apparatusDrag=null,apparatusPose={angle:0,magnetX:94};
 let chargeClock=null,chargeTicking=false,craneState={y:55,attached:0},craneDrag=null;
 let lampClock=null,lampTrial={t:0,started:false,speed:10};
 const isSchool=()=>course?.startsWith("g");
 const rubyEnabled=()=>!course||course==="free"||course==="code"||isSchool();
 const annotate=html=>rubyEnabled()?Ruby.decorate(html):html;
 const rubyText=t=>rubyEnabled()?Ruby.decorateText(t):t;
 const kana=t=>rubyEnabled()?Ruby.decorateText(t,"kana"):t;
 const courseInfo=()=>courses.find(c=>c[0]===course);
 const homeLink=()=>'<button class="back" data-action="home">← コース一覧</button>';
 const icon={battery:"🔋",bulb:"💡",motor:"⚙",switch:"⌁",resistor:"▤",led:"◈",ammeter:"Ⓐ",voltmeter:"Ⓥ",conductor:"▣",coil:"🧲"};
 function setPage(html,autoRuby=true){app.innerHTML=autoRuby?annotate(html):html;DenkiVisual.hydrate(app);window.scrollTo(0,0)}
 function focusPageTitle(){const h=app.querySelector("h1");if(h){h.setAttribute("tabindex","-1");h.focus({preventScroll:true})}}
 function stopBlink(){if(blinkTimer){clearInterval(blinkTimer);blinkTimer=null}}
 function resetNav(){previewReturnFocus=null;stopBlink();cancelPaletteDrag();ignorePaletteClickUntil=0;stopChargeClock(false);resetLampTrial(false,true);craneState={y:55,attached:0};craneDrag=null;closeSerial();movePreview=null;partDrag=null;terminalDrag=null;ignoreTerminalClickUntil=0;apparatusDrag=null;apparatusPose={angle:0,magnetX:94};confirmWire=null;boardMode="wire";lesson=null;selected=null;pending=null;wireSelected=null;wirePoints=[];wireEditing=false;feedback=""}
 const visualDemoSelections={},miniInquirySessions={};
 function labDemo(id){return DenkiVisual.demo(id,visualDemoSelections[id]??(id==="mid"?1:0),miniInquirySessions[id])}
 function miniInquiryAction(kind,target){
  const [id,value]=String(target??"").split(":"),demo=$("#visual-demo"),panel=$("#mini-inquiry");
  if(!demo||!panel||demo.dataset.demoId!==id||!DenkiVisual.inquiryState(id,null))return;
  miniInquirySessions[id]=DenkiVisual.inquiryStep(id,miniInquirySessions[id],kind,value);
  panel.outerHTML=annotate(DenkiVisual.inquiryHTML(id,miniInquirySessions[id]));
  const next=$("#mini-inquiry");if(!next)return;
  if(kind==="reveal")next.querySelector("#mini-inquiry-result-title")?.focus({preventScroll:true});
  else if(kind==="reset")next.querySelector('[data-action="mini-inquiry-predict"]')?.focus({preventScroll:true});
  else next.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
 }
 function visualDemoStep(target){
  const [id,raw]=String(target).split(":"),n=Number(raw),node=$("#visual-demo");
  if(!node||node.dataset.demoId!==id||!DenkiVisual.demos[id]||!Number.isInteger(n)||n<0||n>=DenkiVisual.demos[id].choices.length)return;
  visualDemoSelections[id]=n;node.outerHTML=annotate(labDemo(id));
  const next=$("#visual-demo");if(next){DenkiVisual.hydrate(next);next.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})}
 }
 // Use the existing locally bundled raster artwork as topic thumbnails, never as wiring instructions.
 const missionVisuals={
  "3-1":["bulb","つないで光らせる"],"3-2":["wire","切れた回路を直す"],"3-3":["switch","スイッチを押す"],"3-4":["free","金属をえらぶ"],"3-5":["free","光らない物をえらぶ"],
  "4-1":["battery","電池を直列につなぐ"],"4-2":["battery","電池を並列につなぐ"],"4-3":["motor","モーターを回す"],"4-4":["motor","回る向きを変える"],"4-5":["mid","電流を測る"],
  "5-1":["g5","巻き数を変える"],"5-2":["coil","電流を変える"],"5-3":["g5","極の向きを変える"],
  "6-1":["generator","ハンドルを回す"],"6-2":["solar","光を当てる"],"6-3":["capacitor","ためる・放電する"],"6-4":["led","点灯時間をくらべる"],
  "p-1":["microbit","明るさで点灯"],"p-2":["microbit","温度で合図"],"p-3":["microbit","音で点灯"],"p-4":["microbit","ボタンで点灯"],"p-5":["microbit","点滅をくり返す"],
  "m-1":["resistor","電圧と抵抗を変える"],"m-2":["mid","電流計をつなぐ"],"m-3":["mid","電圧計をつなぐ"],"m-4":["resistor","抵抗を直列につなぐ"],"m-5":["resistor","抵抗を並列につなぐ"],"m-6":["bulb","使う電力量を調べる"],"m-7":["wire","電流と距離を変える"],"m-8":["coil","磁石を動かす"],"m-9":["high","波形をくらべる"],
  "h-1":["high","電荷と距離を変える"],"h-2":["capacitor","電位差と距離を変える"],"h-3":["capacitor","極板面積を変える"],"h-4":["capacitor","充電曲線を調べる"],"h-5":["high","共振を探す"],"h-6":["coil","巻き数の比を変える"],"h-7":["high","速度の角度を変える"],"h-8":["resistor","分岐電流をくらべる"]
 };
 function missionVisual(id){
  const v=missionVisuals[id];if(!v)return null;
  return {art:v[0],action:v[1]};
 }
 // Compact action cues are not circuit diagrams; show distinct operations even for shared photographs.
 const missionPreviewSpecs={
  "3-1":["接続","○ ··· ○","○ ━ ○","離れた端子","端子をつなぐ","connect"],
  "3-2":["修理","━  ┄  ━","━━━━","切れた導線","導線をつなぎ直す","connect"],
  "3-3":["入・切","OFF","ON","スイッチを開く","スイッチを閉じる","switch"],
  "3-4":["金属","木","鉄","木を選ぶ","鉄を選ぶ",""],
  "3-5":["試料","鉄","木","鉄を選ぶ","木に交換する",""],
  "4-1":["直列","1 個","2 個","乾電池1個","2個を直列にする",""],
  "4-2":["並列","1 個","2 本の枝","乾電池1個","2個を並列にする",""],
  "4-3":["回転","停止","↻","モーターが停止","回路をつないで回す","motor"],
  "4-4":["逆回転","↻","↺","一方の向き","電流の向きを変える","motor-reverse"],
  "4-5":["電流","A","数値","電流計を用意","回路の途中で測る",""],
  "5-1":["巻き数","40 回","160 回","巻き数を選ぶ","巻き数を増やす","coil"],
  "5-2":["電流","0.2 A","0.8 A","電流を選ぶ","電流を増やす","coil-current"],
  "5-3":["極","N → S","S → N","電池の向きを確認","電池の向きを逆にする",""],
  "6-1":["発電","停止","↻","ハンドルをつかむ","ハンドルを回す","crank"],
  "6-2":["光","弱い","強い","光を弱くする","光を強くする","solar"],
  "6-3":["蓄電","0 V","充電","充電を始める","時間を進める","charge"],
  "6-4":["点灯時間","LED・電球","経過時間","同時に点灯","消灯するまで観察","lamps"],
  "p-1":["明るさ","明","暗","明るさの値を選ぶ","暗い条件を試す",""],
  "p-2":["温度","15℃","40℃","低い温度","高い温度",""],
  "p-3":["音","小","大","小さい音","大きい音",""],
  "p-4":["ボタン","OFF","A","ボタンを離す","ボタンを押す",""],
  "p-5":["くり返し","点灯","消灯","LEDをつける","待ってから消す",""],
  "m-1":["V・I・Ω","3 V","6 V","電圧を選ぶ","電圧を変える",""],
  "m-2":["A","A","直列","電流計を用意","直列に接続する",""],
  "m-3":["V","V","並列","電圧計を用意","両端に接続する",""],
  "m-4":["直列","10 Ω","＋20 Ω","抵抗器を用意","2個を直列にする",""],
  "m-5":["並列","20 Ω","2 本の枝","抵抗器を用意","2個を並列にする",""],
  "m-6":["電力量","10 分","20 分","使用時間を選ぶ","時間を変える",""],
  "m-7":["磁界","2 cm","4 cm","導線に近い位置","距離を変える",""],
  "m-8":["誘導","停止","→","磁石を止める","磁石を動かす","induction"],
  "m-9":["交流","1 Hz","3 Hz","周波数を選ぶ","周波数を変える","wave"],
  "h-1":["電荷","＋ ＋","＋ −","電荷の符号を選ぶ","一方の符号を変える",""],
  "h-2":["電場","電位差","板間距離","電位差を選ぶ","板間距離を変える",""],
  "h-3":["容量","小面積","大面積","極板面積を選ぶ","面積を増やす",""],
  "h-4":["RC","R","C","抵抗値を選ぶ","容量を変える",""],
  "h-5":["RLC","30 Hz","50 Hz","周波数を選ぶ","共振付近を探す",""],
  "h-6":["巻数比","1 : 1","1 : 2","一次・二次巻数を選ぶ","巻数比を変える",""],
  "h-7":["角度","90°","0°","速度と磁場の角度","角度を変える",""],
  "h-8":["分岐","I","I₁・I₂","全電流を測る","分岐電流を比べる",""]
 };
 function missionPreviewSpec(id){
  const x=missionPreviewSpecs[id];if(!x)return null;
  return {cue:x[0],from:x[1],to:x[2],first:x[3],second:x[4],scene:x[5]};
 }
 // Small, deliberately schematic two-state illustrations for direct experiments.
 function missionPreviewGraphic(scene,after){
  let g="";
  const line=(d,color="#426879",w=3)=>`<path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="6" fill="#438699" stroke="white" stroke-width="1.5"/>`;
  if(scene==="connect"||scene==="switch"){
   g=scene==="connect"?line(after?"M34 55H126":"M34 55H65M95 55H126")+dot(34,55)+dot(126,55):line("M34 72H126","#a7b7bd",7)+dot(45,58)+dot(115,58)+line(after?"M45 58H115":"M45 58L105 24","#b47e49",6);
  }else if(scene==="motor"||scene==="motor-reverse"){
   g='<circle cx="80" cy="57" r="35" fill="#e3edef" stroke="#688996"/><g class="'+(after?"mp-spin"+(scene==="motor-reverse"?" mp-reverse":""):"")+'"><path d="M80 57Q47 29 65 31L80 57Q110 24 106 44L80 57Q111 85 92 83L80 57Q48 90 55 70Z" fill="#589aa5"/><circle cx="80" cy="57" r="6" fill="#436574"/></g>';
  }else if(scene==="coil"||scene==="coil-current"){
   const count=scene==="coil"?(after?10:4):7;
   g='<rect x="24" y="36" width="112" height="17" rx="4" fill="#8da4af"/>'+Array.from({length:count},(_,i)=>'<ellipse cx="'+(34+i*92/(count-1))+'" cy="44" rx="5" ry="21" stroke="#b47a43" stroke-width="3" fill="none"/>').join("")+'<g class="'+(after?"mp-lift":"")+'">'+[48,72,96,120].slice(0,after?3:1).map(x=>'<rect x="'+x+'" y="'+(after?66:86)+'" width="8" height="17" rx="4" stroke="#647e8b" stroke-width="2" fill="none"/>').join("")+'</g>';
  }else if(scene==="crank"){
   g='<rect x="30" y="14" width="100" height="86" rx="12" fill="#dbe7e9" stroke="#688996"/><circle cx="80" cy="57" r="31" fill="#f8fbfa" stroke="#92aab5" stroke-dasharray="4 3"/><g class="'+(after?"mp-spin":"")+'">'+line("M80 57L110 57","#557f8e",7)+'<circle cx="110" cy="57" r="9" fill="#dea755"/></g>';
  }else if(scene==="solar"){
   g='<g opacity="'+(after?.85:.22)+'" class="'+(after?"mp-brighten":"")+'" fill="#e6b64c"><circle cx="80" cy="20" r="13"/><path d="M68 31H92L130 73H30Z" opacity=".65"/></g><rect x="30" y="72" width="100" height="25" rx="3" fill="#316b86"/>'+[55,80,105].map(x=>line("M"+x+" 73V96","#b2ccd6",1)).join("")+line("M31 84H129","#b2ccd6",1);
  }else if(scene==="charge"){
   g='<rect x="45" y="18" width="13" height="60" rx="2" fill="#bc7868"/><rect x="102" y="18" width="13" height="60" rx="2" fill="#5a88a5"/><rect x="73" y="18" width="14" height="60" fill="#ddd9c9"/><g opacity="'+(after?.85:0)+'" fill="#fff" text-anchor="middle" font-size="13" font-weight="bold"><text x="51" y="44">+</text><text x="108" y="44">−</text></g><rect x="25" y="88" width="110" height="13" rx="4" fill="#dce8e9"/><rect class="'+(after?"mp-fill":"")+'" x="25" y="88" width="'+(after?85:0)+'" height="13" rx="4" fill="#36899a"/>';
  }else if(scene==="lamps"){
   const lamp=(x,on,label)=>'<g transform="translate('+x+' 45)">'+(on?'<circle r="28" fill="#f5d472" opacity=".35"/>':'')+'<circle r="18" fill="'+(on?"#efd178":"#dce5e8")+'" stroke="#708e9a"/><path d="M-6 16V26H6V16" fill="#829ba6"/><text y="48" fill="#315466" font-size="12" text-anchor="middle">'+label+'</text></g>';
   g=lamp(45,true,"LED")+lamp(115,!after,"電球");
  }else if(scene==="induction"){
   g='<g class="'+(after?"mp-magnet":"")+'" transform="translate('+(after?42:24)+' 56)"><rect x="-20" y="-13" width="20" height="26" rx="2" fill="#578bb0"/><rect y="-13" width="20" height="26" rx="2" fill="#c16f60"/><text x="-10" y="4" fill="white" font-size="11" text-anchor="middle">S</text><text x="10" y="4" fill="white" font-size="11" text-anchor="middle">N</text></g><rect x="94" y="39" width="52" height="35" rx="4" fill="#dce6e7"/>'+[98,108,118,128,138].map(x=>'<ellipse cx="'+x+'" cy="56" rx="5" ry="22" fill="none" stroke="#b47a43" stroke-width="3"/>').join("");
  }else if(scene==="wave"){
   const f=after?3:1;g=line("M15 57H145","#91a9b2",1)+line("M15 18V96","#91a9b2",1)+line(Array.from({length:101},(_,i)=>(i?"L":"M")+(15+i*1.3).toFixed(2)+" "+(57-30*Math.sin(i/100*2*Math.PI*f)).toFixed(2)).join(" "),"#39889e",2.5);
  }
  return g?`<svg class="mp-graphic" viewBox="0 0 160 110" aria-hidden="true">${g}</svg>`:"";
 }
 function missionPreviewMarkup(id){
  const l=learning.lesson(id),m=missionPreviewSpec(id);if(!l||!m)return "";
  const panel=(after)=>`<div class="mp-step ${after?"mp-after":""}"><span class="mp-step-number">${after?"2":"1"}</span>${missionPreviewGraphic(m.scene,after)||`<span class="mp-symbol">${esc(after?m.to:m.from)}</span>`}<strong>${esc(after?m.second:m.first)}</strong></div>`;
  return `<div class="mp-header"><div><p class="eyebrow">実験プレビュー</p><h2 id="mission-preview-title">${esc(l.title)}</h2></div><button type="button" class="secondary mp-close" data-action="mission-preview-close" aria-label="閉じる">×</button></div><div class="mp-steps ${courseMotion?"":"motion-paused"}">${panel(false)}<span class="mp-arrow" aria-hidden="true">→</span>${panel(true)}</div><p class="tiny mp-note">操作のイメージ・模式図。くわしい結果は実験で確かめよう。</p><div class="mp-actions"><button type="button" class="primary" data-lesson="${id}">この実験をはじめる →</button><button type="button" class="secondary" data-action="mission-preview-replay" data-target="${id}">もう一度見る</button></div>`;
 }
 let previewReturnFocus=null;
 function openMissionPreview(id,replay=false){
  const l=learning.lesson(id),d=$("#mission-preview-dialog");
  if(!d||lesson||!l||l.course!==course||!missionPreviewSpec(id))return;
  if(!replay)previewReturnFocus=document.activeElement;
  d.innerHTML=annotate(missionPreviewMarkup(id));
  if(!d.open){if(typeof d.showModal==="function")d.showModal();else d.setAttribute("open","")}
  d.querySelector(replay?'[data-action="mission-preview-replay"]':'[data-action="mission-preview-close"]')?.focus({preventScroll:true});
 }
 function closeMissionPreview(){
  const d=$("#mission-preview-dialog");if(!d)return;
  if(d.open){if(typeof d.close==="function")d.close();else d.removeAttribute("open")}
  d.innerHTML="";previewReturnFocus?.focus?.({preventScroll:true});previewReturnFocus=null;
 }
 function missionThumbnail(id,withCue=false){
  const v=missionVisual(id);if(!v)return "";
  return `<span class="mission-thumbnail" aria-hidden="true">${DenkiVisual.photo(v.art,"器具イメージ","mission-image")}${withCue?`<span class="mission-cue" data-mission-cue="${id}">${esc(missionPreviewSpec(id)?.cue||"")}</span>`:""}</span>`;
 }
 function quickExperiments(){
  const ids=["3-1","5-1","6-1","6-4"];
  return `<section class="home-quick" aria-labelledby="home-quick-title"><div class="home-quick-heading"><h2 id="home-quick-title">まず、さわってみよう！</h2><span>学年をえらばず実験</span></div><div class="home-quick-grid">${ids.map(id=>{const l=learning.lesson(id),v=missionVisual(id);return `<button class="home-quick-card" data-lesson="${id}">${missionThumbnail(id)}<span><strong>${esc(l.title)}</strong><small>${esc(v.action)} →</small></span></button>`}).join("")}</div></section>`;
 }
  function recommendedHTML(id,label,reason){
  const l=learning.lesson(id);if(!l)return "";
  return `<button class="nav-recommend" data-lesson="${esc(l.id)}"><small>${esc(label)}</small><strong>${esc(l.title)} →</strong><span>${esc(reason)}</span></button>`;
 }
 function learningNavigation(){
  const chosen=navigation.course,g=LearningNav.groups[chosen],last=learning.lesson(navigation.last);
  const lastUnfinished=last&&!completed[last.id]&&last.course===chosen;
  const primary=lastUnfinished?last.id:chosen?learning.recommend(chosen,completed):LearningNav.order.map(id=>learning.recommend(id,completed)).find(Boolean)||null;
  return `<section class="learning-nav" aria-labelledby="learning-nav-title"><div class="nav-heading"><div><p class="eyebrow">MY LEARNING MAP</p><h2 id="learning-nav-title">学年からえらぶ</h2><p>先取り・復習もできるよ。</p></div>${g?'<button class="secondary nav-clear" data-action="nav-clear">学年の選択を解除</button>':""}</div><div class="grade-grid">${LearningNav.order.map(id=>{const info=LearningNav.groups[id],i=CoursePreview.info[id].i;return `<button data-course="${id}" class="grade-entry ${chosen===id?"is-selected":""}">${DenkiVisual.photo(id,DenkiVisual.courseNames[id],"dv-grade-visual")}<span class="grade-label">${esc(info.grade)}${chosen===id?" ・選択中":""}</span><strong>${esc(info.unit)}</strong><span aria-hidden="true">→</span></button>`}).join("")}</div><p class="nav-note">小3からの電気学習を中心に収録。小1・小2は豆電球の入門から体験できるよ。学校によって学ぶ時期や順番は違うよ。</p><div class="nav-actions">${primary?recommendedHTML(primary,lastUnfinished?"前回のミッションをもう一度":"おすすめの実験",lastUnfinished?"前に開いた実験からもう一度。条件は最初から。":g?"まだ完了していないミッションから始めよう。":primary==="3-1"?"はじめてなら豆電球の実験から。":"まだ完了していない実験から始めよう。"):g?`<button class="nav-recommend" data-course="${chosen}"><small>このコースは全ミッション完了</small><strong>もう一度学ぶ →</strong></button>`:""}<button class="nav-alt" data-action="free"><strong>自由に回路を作る →</strong><span>学年を選ばず実験</span></button><button class="nav-alt" data-action="browse-courses"><strong>絵から実験をえらぶ ↓</strong><span>何を学ぶか分からないときに</span></button></div>${last&&last.id!==primary?`<button class="secondary nav-last" data-lesson="${esc(last.id)}">前回：${esc(last.title)} をもう一度</button>`:""}</section>`;
 }
 function realWorldHTML(){
  const tips={
   g3:["乾電池、対応する豆電球とソケット、導線、先生が選んだ乾いた試料。","豆電球が光る・光らない条件を一つずつ変えて記録する。"],
   g4:["同じ種類・同じ状態の乾電池、対応するモーター、学校指定の実験器具。","先生が用意した安全な回路で、電池の数・つなぎ方による変化を観察する。"],
   g5:["学校用電磁石セット、方位磁針、クリップ、指定の乾電池。","通電は先生の指示に従い短時間。電流や巻き数の一方だけを変えてくらべる。"],
   g6:["学校用手回し発電機・光電池、対応する蓄電器や電球。","先生の説明と器具の定格を確認してから発電・蓄電・利用の様子を観察する。"],
   code:["micro:bitと対応USBケーブル、MakeCode、先生の許可。音の実験はV2。","仮想センサーで確かめた後、公式の手順で実機を観察する。"]
  };
  const tip=tips[course];if(!tip)return "";
  return `<details class="real-world"><summary>実物でもたしかめたい人へ（先生・保護者と）</summary><p><strong>準備するもの：</strong>${tip[0]}</p><p><strong>観察のポイント：</strong>${tip[1]}</p><p class="notice">画面の数値は簡易モデルです。実物では必ず先生・保護者と器具の定格や説明書を確認し、短絡・家庭用電源への接続はしないでください。</p></details>`;
 }
 const compareSessions={};let compareState=null;
function comparePage(id){
 if(!ComparisonLab.scene(id))id=ComparisonLab.scenes[0].id;
 resetNav();course=null;
 compareState=compareSessions[id]||ComparisonLab.start(id);compareSessions[id]=compareState;
 setPage(homeLink()+'<div id="comparison-workspace">'+ComparisonLab.render(compareState)+'</div>');
}
function updateCompare(next,focusAction,focusTarget){
 if(!next)return;compareState=next;compareSessions[next.id]=next;
 const node=$("#comparison-workspace");if(!node)return;
 node.innerHTML=annotate(ComparisonLab.render(next));
 if(focusAction==="compare-measure"){const result=$("#compare-result");if(result){result.focus({preventScroll:true});result.scrollIntoView({block:"nearest"});return}}
 const button=[...node.querySelectorAll("[data-action]")].find(el=>el.dataset.action===focusAction&&(focusTarget===undefined||el.dataset.target===focusTarget));button?.focus({preventScroll:true});
}
function diagnosisHTML(result){
 const d=ComparisonLab.diagnose(parts,wires,result);
 return `<section class="cl-diagnosis ${d.kind==="danger"?"is-danger":""}" aria-label="回路を見直すヒント"><strong>${d.kind==="danger"?"注意：":"回路チェック："}${esc(d.title)}</strong><p>${esc(d.hint)}</p></section>`;
}
 let inquiryStore=read("inquiry",InquiryLab.emptyStore()),inquiryState=null,inquiryHintOpen=false,inquiryMessage="",inquiryConfirm=null;
 const inquirySessions={},inquiryDirty=new Set();
 function inquiryContent(){
  return storageWarning()+InquiryUI.render(inquiryState,{dirty:inquiryDirty.has(inquiryState.id),saved:!!inquiryStore.entries[inquiryState.id],hintOpen:inquiryHintOpen,message:inquiryMessage,confirm:inquiryConfirm});
 }
 function inquiryList(filter=null){
  resetNav();course=null;inquiryConfirm=null;
  setPage(homeLink()+storageWarning()+InquiryUI.catalog(inquiryStore,["g3","g4","g5","g6","mid","high"].includes(filter)?filter:null,inquirySessions));
 }
 function inquiryOpen(id){
  if(!InquiryLab.ids.includes(id))id=InquiryLab.ids[0];
  resetNav();course=InquiryLab.scene(id).course;
  inquiryState=inquirySessions[id]||InquiryLab.resume(inquiryStore,id)||InquiryLab.start(id);
  if(!inquirySessions[id]&&!inquiryStore.entries[id])inquiryDirty.add(id);
  inquirySessions[id]=inquiryState;inquiryHintOpen=false;inquiryMessage="";inquiryConfirm=null;
  setPage(homeLink()+ReleaseUI.workBack()+'<div id="inquiry-workspace">'+inquiryContent()+'</div>');
  InquiryUI.hydrate($("#inquiry-workspace"),inquiryState);
 }
 function inquiryFocus(selector){
  const el=$(selector);if(!el)return;el.focus({preventScroll:true});el.scrollIntoView({block:"start"});
 }
 function inquiryUpdate(next,focusAction,focusTarget,focusSelector){
  if(!next)return;
  if(next!==inquiryState){inquiryDirty.add(next.id);inquiryMessage="";inquiryConfirm=null}
  inquiryState=next;inquirySessions[next.id]=next;
  const node=$("#inquiry-workspace");if(!node)return;
  node.innerHTML=annotate(inquiryContent());
  InquiryUI.hydrate(node,inquiryState);
  if(focusSelector){inquiryFocus(focusSelector);return}
  const button=[...node.querySelectorAll("[data-action]")].find(el=>el.dataset.action===focusAction&&(focusTarget===undefined||el.dataset.target===focusTarget));
  if(button){button.focus({preventScroll:true});button.scrollIntoView({block:"nearest"})}
 }
 function inquiryText(field,text){
  if(!inquiryState)return;
  const next=InquiryLab.note(inquiryState,text,field);if(next===inquiryState)return;
  inquiryState=next;inquirySessions[next.id]=next;inquiryDirty.add(next.id);inquiryMessage="";inquiryConfirm=null;
  $("#iq-confirm")?.remove();
  const status=$("#iq-save-status");if(status)status.textContent="この画面に未保存の記録があります。";
 }
 function inquirySave(){
  if(!inquiryState)return;
  const next=InquiryLab.save(inquiryStore,inquiryState,new Date().toISOString());
  if(write("inquiry",next)){inquiryStore=next;inquiryDirty.delete(inquiryState.id);inquiryMessage="この端末に保存しました。あとで続きから開けます。"}
  else inquiryMessage="保存できたか確認できませんでした。画面内の記録をJSONや印刷で残して、保存状況を確認してください。";
  inquiryUpdate(inquiryState,"inquiry-save");
 }
 function inquiryExport(){
  if(!inquiryState)return;
  try{
   const records={inquiry:InquiryLab.save(InquiryLab.emptyStore(),inquiryState,new Date().toISOString())};
   const payload={appId:"denki-no-hoshi",schemaVersion:1,createdAt:new Date().toISOString(),records},content=JSON.stringify(payload,null,2);
   DenkiBackup.parse(content);
   const blob=new Blob([content],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");
   a.href=url;a.download="denki-inquiry-"+inquiryState.id+"-"+new Date().toISOString().slice(0,10)+".json";
   document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
   inquiryMessage="この画面のノートを書き出しました。ダウンロード先を確認してください。端末内の保存は変更していません。";
  }catch{inquiryMessage="書き出せませんでした。画面内の記録は残っています。印刷で残すこともできます。"}
  inquiryUpdate(inquiryState,"inquiry-export");
 }
 function inquiryPrintPreview(){
  if(!inquiryState)return;inquiryConfirm=null;
  setPage(homeLink()+InquiryUI.printPreview(inquiryState),false);
 }
 function inquiryReturn(){
  if(!inquiryState)return;course=InquiryLab.scene(inquiryState.id).course;
  setPage(homeLink()+ReleaseUI.workBack()+'<div id="inquiry-workspace">'+inquiryContent()+'</div>');
  InquiryUI.hydrate($("#inquiry-workspace"),inquiryState);
 }
 function inquiryDelete(){
  if(!inquiryState||inquiryConfirm!=="delete")return;
  const next=InquiryLab.remove(inquiryStore,inquiryState.id);
  if(write("inquiry",next)){inquiryStore=next;inquiryDirty.add(inquiryState.id);inquiryMessage="このテーマの保存を削除しました。画面内の実験は残っています。"}
  else inquiryMessage="削除できたか確認できませんでした。画面内の記録は残っています。保存状況を確認してください。";
  inquiryConfirm=null;inquiryUpdate(inquiryState,"inquiry-save");
 }

 let researchStore=read("research",ResearchLab.emptyStore()),researchState=null,researchMessage="",researchConfirm=null;
 const researchSessions={},researchDirty=new Set();
 function researchContent(){return storageWarning()+ResearchLab.render(researchState,{dirty:researchDirty.has(researchState.id),saved:!!researchStore.entries[researchState.id],message:researchMessage,confirm:researchConfirm})}
 function researchList(filter=null){resetNav();course=null;researchConfirm=null;setPage(homeLink()+storageWarning()+ResearchLab.catalog(researchStore,["g5","g6"].includes(filter)?filter:null,researchSessions))}
 function researchOpen(id){
  if(!ResearchLab.ids.includes(id))return;
  resetNav();course=ResearchLab.topic(id).course;
  researchState=researchSessions[id]||ResearchLab.resume(researchStore,id)||ResearchLab.start(id);
  if(!researchSessions[id]&&!researchStore.entries[id])researchDirty.add(id);
  researchSessions[id]=researchState;researchMessage="";researchConfirm=null;
  setPage(homeLink()+ReleaseUI.workBack()+'<div id="research-workspace">'+researchContent()+'</div>');
 }
 function researchUpdate(next,actionName,target,selector){
  if(!next)return;
  if(next!==researchState){researchDirty.add(next.id);researchMessage="";researchConfirm=null}
  researchState=next;researchSessions[next.id]=next;
  const node=$("#research-workspace");if(!node)return;
  node.innerHTML=annotate(researchContent());
  if(selector){const el=$(selector);if(el){el.focus({preventScroll:true});el.scrollIntoView({block:"start"})}return}
  const el=[...node.querySelectorAll("[data-action]")].find(x=>x.dataset.action===actionName&&(target===undefined||x.dataset.target===target));
  if(el&&!el.disabled){el.focus({preventScroll:true});el.scrollIntoView({block:"nearest"})}
 }
 function researchNote(field,value){
  if(!researchState)return;
  const next=ResearchLab.note(researchState,field,value);if(next===researchState)return;
  researchState=next;researchSessions[next.id]=next;researchDirty.add(next.id);researchMessage="";researchConfirm=null;
  $("#rs-confirm")?.remove();const status=$("#rs-save-status");if(status)status.textContent="未保存の編集があります。";
 }
 function researchSave(){
  if(!researchState)return;
  const next=ResearchLab.save(researchStore,researchState,new Date().toISOString());
  if(write("research",next)){researchStore=next;researchDirty.delete(researchState.id);researchMessage="この端末に保存しました。"}
  else researchMessage="保存できませんでした。研究は画面に残っています。JSONや印刷で残してください。";
  researchUpdate(researchState,"research-save");
 }
 function researchExport(){
  if(!researchState)return;
  try{
   const at=new Date().toISOString(),records={research:ResearchLab.save(ResearchLab.emptyStore(),researchState,at)},payload={appId:"denki-no-hoshi",schemaVersion:1,createdAt:at,records},content=JSON.stringify(payload,null,2);
   DenkiBackup.parse(content);const url=URL.createObjectURL(new Blob([content],{type:"application/json"})),a=document.createElement("a");
   a.href=url;a.download="denki-research-"+researchState.id+"-"+at.slice(0,10)+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
   researchMessage="研究をJSONで書き出しました。端末内の保存は変更していません。";
  }catch{researchMessage="書き出せませんでした。画面の研究は残っています。"}
  researchUpdate(researchState,"research-export");
 }
 function researchPrint(){if(!researchState)return;researchConfirm=null;setPage(homeLink()+ResearchLab.printPreview(researchState),false)}
 function researchReturn(){if(!researchState)return;course=ResearchLab.topic(researchState.id).course;setPage(homeLink()+ReleaseUI.workBack()+'<div id="research-workspace">'+researchContent()+'</div>')}
 function researchConfirmAction(){
  if(!researchState||!researchConfirm)return;
  if(researchConfirm==="restart"){researchConfirm=null;researchUpdate(ResearchLab.start(researchState.id));focusPageTitle();window.scrollTo(0,0);return}
  if(researchConfirm==="delete"){
   const next=ResearchLab.remove(researchStore,researchState.id);
   if(write("research",next)){researchStore=next;researchDirty.add(researchState.id);researchMessage="保存した1件を削除しました。画面の研究は残っています。"}
   else researchMessage="削除できませんでした。保存状況を確認してください。";
  }
  researchConfirm=null;researchUpdate(researchState,"research-save");
 }


 let classroomState=null;
 const classroomSessions={};
 function classroomList(group=null){
  resetNav();course=null;setPage(homeLink()+ClassroomLab.catalog(ClassroomLab.grades.includes(group)?group:null),false);
 }
 function classroomOpen(id){
  if(!ClassroomLab.ids.includes(id))return;
  resetNav();course=null;
  classroomState=ClassroomLab.mode(classroomSessions[id]||ClassroomLab.start(id),false);
  classroomSessions[id]=classroomState;
  setPage(homeLink()+ClassroomLab.render(classroomState),false);
 }
 function classroomUpdate(next,focusAction,target,selector){
  if(!ClassroomLab.valid(next))return;
  classroomState=next;classroomSessions[next.id]=next;
  setPage((next.project?"":homeLink())+ClassroomLab.render(next),false);
  const found=selector?$(selector):[...app.querySelectorAll("[data-action]")].find(el=>el.dataset.action===focusAction&&(target===undefined||el.dataset.target===target));
  if(found&&!found.disabled){found.focus({preventScroll:true});found.scrollIntoView({block:"nearest"})}
  else focusPageTitle();
 }
 function classroomPrint(){
  if(!ClassroomLab.valid(classroomState)||classroomState.project)return;
  setPage(homeLink()+ClassroomLab.printPreview(classroomState),false);
 }

 const bookAnswers={};let bookProgress=ElectricityBook.normalize(read("encyclopedia",null)),bookGrade="all",bookCategory="all",bookTopic=null,bookSaveFailed=false;
function bookList(grade=bookGrade,category=bookCategory){
 resetNav();course=null;bookGrade=ElectricityBook.validGrade(grade);bookCategory=ElectricityBook.validCategory(category);bookTopic=null;
 setPage(homeLink()+ElectricityBook.list(bookGrade,bookCategory,bookProgress,paletteArt));
}
function bookFilter(kind,target){
 if(kind==="book-grade")bookList(target,bookCategory);else bookList(bookGrade,target);
 const active=app.querySelector(`[data-action="${kind}"][aria-pressed="true"]`);
 if(active)active.focus({preventScroll:true});
}
function bookDetail(id){
 const x=ElectricityBook.get(id);if(!x)return bookList();
 resetNav();course=null;bookTopic=id;
 setPage('<button class="back" data-action="book-back">← 図鑑にもどる</button>'+ElectricityBook.detail(id,bookAnswers[id],bookProgress,k=>learning.lesson(k),paletteArt,bookSaveFailed));
}
const applianceAnswers={},applianceFlowSteps={};let applianceTopic=null,evState={speed:40,rate:50},hpState={mode:"cool",absorbed:3},rgbState={r:255,g:0,b:0},kettleState={ml:500,watts:1200},lampState={hours:3,count:1,rate:31};
let homeEnergyState=ElectricityBook.homeEnergyDefault();
function applianceList(){
 resetNav();course=null;bookTopic=null;applianceTopic=null;
 setPage('<button class="back" data-action="book-back">← 電気のしくみ図鑑へ</button>'+ElectricityBook.applianceList());
}
function worksheetListPage(){
 resetNav();course=null;bookTopic=null;applianceTopic=null;
 setPage(homeLink()+ClassroomLab.entry()+ElectricityBook.worksheetList());
}
let worksheetBatchSelection=[];
function worksheetBatchPage(){
 resetNav();course=null;bookTopic=null;applianceTopic=null;
 setPage('<button class="back" data-action="worksheet-list">← ワークシート一覧へ</button>'+ElectricityBook.worksheetBatchSelect(worksheetBatchSelection),false);
}
function worksheetBatchChange(action,target){
 if(!$("#ea-batch-select"))return;
 worksheetBatchSelection=ElectricityBook.worksheetBatchChange(worksheetBatchSelection,action,target);
 const focusAction="worksheet-batch-"+action;
 const node=$("#ea-batch-select");
 node.outerHTML=ElectricityBook.worksheetBatchSelect(worksheetBatchSelection);
 const next=$("#ea-batch-select");
 const focused=[...next.querySelectorAll("[data-action]")].find(el=>el.dataset.action===focusAction&&(!target||el.dataset.target===target)&&!el.disabled);
 (focused||next.querySelector('[data-action="worksheet-batch-all"]'))?.focus({preventScroll:true});
}
function worksheetBatchPreview(mode){
 if(!$("#ea-batch-select"))return;
 const html=ElectricityBook.worksheetBatchPreview(worksheetBatchSelection,mode);
 if(!html)return;
 setPage(html,false);
}
function worksheetPrepPage(group){
 const html=ElectricityBook.worksheetPrepHTML(group,worksheetBatchSelection);if(!html)return worksheetListPage();
 resetNav();course=null;bookTopic=null;applianceTopic=null;
 setPage('<button class="back" data-action="worksheet-list">← ワークシート一覧へ</button>'+html,false);
}
function worksheetPrepPreview(target){
 const [group,mode,...rest]=String(target).split(":");
 if(rest.length||$("#ea-teacher-prep")?.dataset.prepGroup!==group)return;
 const html=ElectricityBook.worksheetPrepPreview(group,mode);if(!html)return;
 setPage(html,false);
}
function worksheetGuidePage(group){
 resetNav();course=null;bookTopic=null;applianceTopic=null;
 setPage('<button class="back" data-action="worksheet-list">← ワークシート一覧へ</button>'+ElectricityBook.worksheetGuideHTML(group),false);
}
function worksheetBridgePage(id){
 const html=ElectricityBook.worksheetBridgeHTML(id);if(!html)return worksheetListPage();
 resetNav();course=null;bookTopic=null;applianceTopic=null;
 setPage('<button class="back" data-action="worksheet-list">← ワークシート一覧へ</button>'+html,false);
}
function worksheetGuideAdd(group){
 if(!ElectricityBook.worksheetGuideData(group))return;
 worksheetBatchSelection=ElectricityBook.worksheetBatchChange(worksheetBatchSelection,"add-group",group);
 worksheetBatchPage();
}
function worksheetOpen(id){
 if(!ElectricityBook.worksheetSpec(id))return worksheetListPage();
 resetNav();course=null;bookTopic=null;applianceTopic=null;
 setPage('<button class="back" data-action="worksheet-list">← ワークシート一覧へ</button>'+ElectricityBook.worksheetPage(id),false);
}
function worksheetPrintKey(){
 const node=$("#ea-worksheet");if(!node||!node.querySelector("#ea-worksheet-key"))return;
 node.dataset.printMode="teacher";
 try{window.print()}finally{delete node.dataset.printMode}
}
function worksheetKey(){
 const node=$("#ea-worksheet");if(!node)return;
 const id=node.dataset.worksheetId;if(!ElectricityBook.worksheetSpec(id))return;
 const show=!node.querySelector("#ea-worksheet-key");
 node.outerHTML=ElectricityBook.worksheetPage(id,show);
 $("#ea-worksheet")?.querySelector('[data-action="worksheet-key"]')?.focus({preventScroll:true});
}
function homeEnergyPage(){
 resetNav();course=null;bookTopic=null;applianceTopic=null;
 setPage('<button class="back" data-action="appliance-open">← 電化製品の図鑑へ</button>'+ElectricityBook.homeEnergyLab(homeEnergyState));
}
function homeEnergyAction(name,target){
 const node=$("#ea-home-energy");if(!node)return;
 const next=ElectricityBook.homeEnergyChoose(homeEnergyState,name,target);if(!next)return;
 homeEnergyState=next;
 node.outerHTML=annotate(ElectricityBook.homeEnergyLab(homeEnergyState));
 const buttons=Array.from($("#ea-home-energy")?.querySelectorAll("[data-action]")||[]);
 buttons.find(b=>b.dataset.action===name&&(name==="home-energy-reset"||b.dataset.target===String(target)))?.focus({preventScroll:true});
}
function applianceDetail(id){
 const x=ElectricityBook.getAppliance(id);if(!x)return applianceList();
 resetNav();course=null;bookTopic=null;applianceTopic=id;
 setPage('<button class="back" data-action="appliance-open">← 電化製品の図鑑へ</button>'+ElectricityBook.applianceDetail(id,k=>learning.lesson(k),applianceAnswers[id],applianceFlowSteps[id]??0,evState,hpState,rgbState,kettleState,lampState));
}
function applianceFlowAction(target){
 const [id,value,extra]=String(target??"").split(":"),x=ElectricityBook.getAppliance(id),n=Number(value),node=$("#appliance-flow");
 if(extra!==undefined||!x||id!==applianceTopic||!node||!/^\d+$/.test(value)||n<0||n>=x.flow.length)return;
 applianceFlowSteps[id]=n;
 node.outerHTML=annotate(ElectricityBook.applianceFlow(id,n));
 $("#appliance-flow")?.querySelector('.ea-step[aria-pressed="true"]')?.focus({preventScroll:true});
}
function appliancePartOpen(target){
 const [id,value,extra]=String(target??"").split(":"),x=ElectricityBook.getAppliance(id),n=Number(value);
 if(extra!==undefined||!x||id!==applianceTopic||!$("#appliance-flow")||!/^\d+$/.test(value)||n<0||n>=x.parts.length)return;
 const part=app.querySelector('[data-appliance-part="'+n+'"]');if(!part)return;
 part.open=true;part.querySelector("summary")?.focus({preventScroll:true});part.scrollIntoView({block:"nearest"});
}
function evLabAction(kind,value){
 const node=$("#ea-ev-lab");if(applianceTopic!=="appliance-ev"||!node||!/^\d+$/.test(String(value)))return;
 const next={...evState,[kind]:Number(value)};
 if(!ElectricityBook.evEnergy(next.speed,next.rate))return;
 evState=next;node.outerHTML=annotate(ElectricityBook.evLab(evState.speed,evState.rate));
 $("#ea-ev-lab")?.querySelector('[data-action="ev-'+kind+'"][aria-pressed="true"]')?.focus({preventScroll:true});
}
function heatPumpAction(kind,value){
 const node=$("#ea-heat-pump");if(applianceTopic!=="appliance-aircon"||!node)return;
 const next={...hpState,[kind]:kind==="absorbed"&&/^\d+$/.test(String(value))?Number(value):value};
 if(!ElectricityBook.heatPumpEnergy(next.mode,next.absorbed))return;
 hpState=next;node.outerHTML=annotate(ElectricityBook.heatPumpLab(hpState.mode,hpState.absorbed));
 $("#ea-heat-pump")?.querySelector('[data-action="hp-'+kind+'"][aria-pressed="true"]')?.focus({preventScroll:true});
}
function rgbLabAction(kind,target){
 const node=$("#ea-rgb-lab");if(applianceTopic!=="appliance-tv"||!node)return;
 let next;
 if(kind==="preset")next=ElectricityBook.rgbPreset(target);
 else{
  const [key,value,extra]=String(target??"").split(":");
  if(extra!==undefined||!["r","g","b"].includes(key)||!["0","128","255"].includes(value))return;
  const candidate={...rgbState,[key]:Number(value)};
  next=ElectricityBook.rgbModel(candidate.r,candidate.g,candidate.b);
 }
 if(!next)return;
 rgbState={r:next.r,g:next.g,b:next.b};
 node.outerHTML=annotate(ElectricityBook.rgbLab(rgbState.r,rgbState.g,rgbState.b));
 const buttons=Array.from($("#ea-rgb-lab")?.querySelectorAll("[data-action]")||[]);
 buttons.find(b=>b.dataset.action==="rgb-"+kind&&b.dataset.target===String(target))?.focus({preventScroll:true});
}
function householdEnergyAction(kind,target){
 const isKettle=kind.startsWith("kettle-"),topic=isKettle?"appliance-kettle":"appliance-led-lamp",selector=isKettle?"#ea-kettle-lab":"#ea-lamp-lab",node=$(selector);
 if(applianceTopic!==topic||!node||!/^\d+$/.test(String(target)))return;
 const fields={"kettle-water":"ml","kettle-power":"watts","lamp-hours":"hours","lamp-count":"count","lamp-rate":"rate"},field=fields[kind];
 if(!field)return;
 const next={...(isKettle?kettleState:lampState),[field]:Number(target)};
 if(isKettle){if(!ElectricityBook.kettleModel(next.ml,next.watts))return;kettleState=next;node.outerHTML=annotate(ElectricityBook.kettleLab(next.ml,next.watts));}
 else{if(!ElectricityBook.lampEnergy(next.hours,next.count,next.rate))return;lampState=next;node.outerHTML=annotate(ElectricityBook.lampLab(next.hours,next.count,next.rate));}
 const buttons=Array.from($(selector)?.querySelectorAll("[data-action]")||[]);
 buttons.find(b=>b.dataset.action===kind&&b.dataset.target===String(target))?.focus({preventScroll:true});
}
function applianceAnswer(value){
 const x=ElectricityBook.getAppliance(applianceTopic),n=Number(value),node=$("#appliance-quiz");
 if(!x||!node||!Number.isInteger(n)||n<0||n>=x.q[1].length)return;
 applianceAnswers[x.id]=n;node.innerHTML=annotate(ElectricityBook.applianceQuiz(x.id,n));$("#appliance-feedback")?.focus({preventScroll:true});
}
function bookAnswer(value){
 if(!bookTopic)return;
 const n=Number(value),r=ElectricityBook.record(bookProgress,bookTopic,n);
 if(!r.valid)return;
 bookAnswers[bookTopic]=n;bookProgress=r.progress;if(r.correct)bookSaveFailed=!write("encyclopedia",bookProgress);
 const node=$("#book-quiz");
 if(node){node.innerHTML=annotate(ElectricityBook.quiz(bookTopic,n,bookSaveFailed));const status=$("#book-topic-status");if(status)status.innerHTML=annotate(ElectricityBook.status(bookTopic,bookProgress));$("#book-feedback")?.focus({preventScroll:true});}
 else bookDetail(bookTopic);
}
 const inventSessions={};let inventStore=InventionLab.normalizeStore(read("inventions",null)),inventState=null;
function inventList(){
 resetNav();course=null;inventState=null;
 setPage(homeLink()+InventionLab.list(inventStore,inventSessions));
}
function inventOpen(id){
 if(!InventionLab.get(id))return inventList();
 resetNav();course=null;
 inventState=inventSessions[id]||InventionLab.start(id,inventStore.designs[id]);inventSessions[id]=inventState;
 setPage('<button class="back" data-action="invent-list">← 発明工房にもどる</button>'+ReleaseUI.workBack()+'<div id="invent-workspace">'+InventionLab.render(inventState,!!inventStore.designs[id])+'</div>');
}
function inventUpdate(next,actionName,target){
 if(!next)return;inventState=next;inventSessions[next.id]=next;
 const node=$("#invent-workspace");if(!node)return;
 const mapWasOpen=!!$("#iv-condition-map")?.open;
 node.innerHTML=annotate(InventionLab.render(next,!!inventStore.designs[next.id]));
 const map=$("#iv-condition-map");if(map)map.open=mapWasOpen;
 if(actionName==="invent-test"){const result=$("#iv-result");if(result){result.focus({preventScroll:true});result.scrollIntoView({block:"nearest"});return}}
 if(actionName==="invent-save"){const status=$("#iv-save-state");if(status){status.setAttribute("tabindex","-1");status.focus({preventScroll:true});return}}
 const button=[...node.querySelectorAll("[data-action]")].find(el=>el.dataset.action===actionName&&(target===undefined||el.dataset.target===target));button?.focus({preventScroll:true});
 if(actionName==="invent-condition-scene")button?.scrollIntoView({block:"nearest",inline:"nearest"});
}
function inventChange(key,value,name,target){
 if(inventState)inventUpdate(InventionLab.change(inventState,key,value),name,target);
}
function inventText(key,value){
 if(!inventState)return;inventState=InventionLab.change(inventState,key,value);inventSessions[inventState.id]=inventState;
 const status=$("#iv-save-state");if(status)status.textContent="編集途中・未保存";
 const printText=$("#iv-print-"+key);if(printText)printText.textContent=inventState.design[key];
}
function inventRange(sid,value){
 if(!inventState)return;
 inventState=InventionLab.change(inventState,sid+":value",value);inventSessions[inventState.id]=inventState;
 const out=$("#iv-value-"+sid),s=InventionLab.sensors[sid];if(out&&s)out.textContent=inventState.design.rules[sid].value+s.unit;
 app.querySelectorAll('[data-action="invent-value"]').forEach(el=>{const [id,v]=el.dataset.target.split(":");if(id===sid)el.setAttribute("aria-pressed",String(Number(v)===inventState.design.rules[sid].value))});
 const preview=$("#iv-preview");if(preview)preview.innerHTML=annotate(InventionLab.preview(inventState));
 const conditionMap=$("#iv-condition-map-content");if(conditionMap)conditionMap.innerHTML=annotate(InventionLab.conditionMap(inventState));
 const report=$("#iv-report");if(report)report.innerHTML=annotate(InventionLab.renderReport(inventState));
 const status=$("#iv-save-state");if(status&&inventState.dirty)status.textContent="編集途中・未保存";
 const code=$("#invent-workspace pre");if(code)code.textContent=InventionLab.code(inventState.id,inventState.design);
}
function inventTrialRange(sid,value){
 if(!inventState)return;
 const next=InventionLab.changeTrial(inventState,sid,value);if(next===inventState)return;
 inventState=next;inventSessions[next.id]=next;
 const out=$("#iv-trial-value-"+sid);if(out)out.textContent=InventionLab.valueLabel(sid,next.trial[sid]);
 const slider=$("#iv-trial-"+sid);if(slider)slider.value=String(next.trial[sid]);
 app.querySelectorAll('[data-action="invent-trial-value"]').forEach(el=>{const [id,v]=el.dataset.target.split(":");if(id===sid)el.setAttribute("aria-pressed",String(Number(v)===next.trial[sid]))});
 const preview=$("#iv-preview");if(preview)preview.innerHTML=annotate(InventionLab.preview(next));
 const conditionMap=$("#iv-condition-map-content");if(conditionMap)conditionMap.innerHTML=annotate(InventionLab.conditionMap(next));
}
function inventSave(){
 if(!inventState)return;
 const next=InventionLab.saveRecord(inventStore,inventState.id,inventState.design,new Date().toISOString());
 if(write("inventions",next)){inventStore=next;inventUpdate({...inventState,dirty:false,message:"この端末に設計を保存したよ。"},"invent-save")}
 else inventUpdate({...inventState,dirty:true,message:"保存できませんでした。設計はこの画面に残っています。印刷するか再試行してね。"},"invent-save");
}
 let backupTicket=0,backupPlan=null;
function backupPage(message=""){
 resetNav();course=null;backupTicket++;backupPlan=null;
 let summary=null;try{summary=DenkiBackup.summarize(DenkiBackup.snapshot(localStorage).data)}catch(e){message=message||e.message}
 setPage(homeLink()+ReleaseUI.pendingWork(workData())+DenkiBackup.page(summary,message));
}
function backupMessage(message){
 const el=$("#backup-message");if(el)el.textContent=message;
}
function backupExport(raw=false){
 try{
  const payload=raw?DenkiBackup.rawRecovery(localStorage,new Date().toISOString()):DenkiBackup.makeBackup(DenkiBackup.snapshot(localStorage),new Date().toISOString()),content=JSON.stringify(payload,null,2);
  if(!raw)DenkiBackup.parse(content);
  const blob=new Blob([content],{type:"application/json"});
  if(blob.size>DenkiBackup.maxChars)throw Error("保存ファイルが5 MBを超えます。既存記録は変更していません。");
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="denki-no-hoshi-"+(raw?"recovery-not-importable-":"backup-")+new Date().toISOString().slice(0,10)+".json";
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  backupMessage("バックアップファイルの保存操作を開始しました。ダウンロード先を確認してください。");
 }catch(e){backupMessage("バックアップできませんでした。"+(e?.message||"保存設定を確認してください。"))}
}
async function backupImport(file){
 const ticket=++backupTicket;backupPlan=null;const output=$("#backup-plan");if(output)output.innerHTML="";
 if(!file){backupMessage("ファイルをえらんでください。");return}
 if(file.size>DenkiBackup.maxChars){backupMessage("5 MBを超えるファイルは読み込めません。");return}
 try{
  const text=await file.text();if(ticket!==backupTicket||!$("#backup-plan"))return;
  const b=DenkiBackup.parse(text);backupPlan=DenkiBackup.plan(DenkiBackup.snapshot(localStorage),b);
  $("#backup-plan").innerHTML=annotate(DenkiBackup.renderSummary(backupPlan));
  backupMessage("ファイルを確認しました。追加件数を確認してください。");$("#backup-preview")?.focus({preventScroll:true});
 }catch(e){if(ticket===backupTicket)backupMessage(e?.message||"ファイルを読み込めませんでした。")}
}
function backupApply(){
 if(!backupPlan)return;
 let r;try{r=DenkiBackup.apply(localStorage,backupPlan)}catch{r={ok:false,message:"保存領域にアクセスできません。復元を中止しました。"}}backupTicket++;backupPlan=null;
 if(!r.ok&&r.rollback!==false){const output=$("#backup-plan");if(output)output.innerHTML="";const input=$("#backup-file");if(input)input.value="";backupMessage(r.message);return}
 try{
  const snapshot=DenkiBackup.snapshot(localStorage),d=snapshot.data;
  storageGuard.rebase(snapshot);
  completed={...completed,...(d.completed||{})};
  if(d.albums)albums=d.albums;
  if(d.encyclopedia)bookProgress=ElectricityBook.normalize({schemaVersion:1,mastered:{...d.encyclopedia.mastered,...bookProgress.mastered}});
  if(d.inventions){inventStore=InventionLab.normalizeStore(d.inventions);for(const id of Object.keys(inventSessions))if(!inventSessions[id]?.dirty)delete inventSessions[id]}
  if(d.inquiry){inquiryStore=d.inquiry;for(const id of Object.keys(inquirySessions))if(!inquiryDirty.has(id))delete inquirySessions[id]}
  if(d.research){researchStore=d.research;for(const id of Object.keys(researchSessions))if(!researchDirty.has(id))delete researchSessions[id]}
  if(d["learning-nav"])navigation=learning.normalize(d["learning-nav"]);
  if(typeof d["course-motion"]==="boolean")courseMotion=d["course-motion"];
  backupPage(r.message+" 未保存の探究・自由研究・発明の編集は、開いている画面内で保持します。");
 }catch{backupPage(r.message+" 表示を更新できない場合は、未保存の編集を保存してから開き直してください。")}
}
function backupCancel(){
 backupTicket++;backupPlan=null;const output=$("#backup-plan");if(output)output.innerHTML="";const input=$("#backup-file");if(input)input.value="";backupMessage("復元を中止しました。記録は変更していません。");
}

 const releaseHref=()=>typeof location==="undefined"?"":location.href;

 function workData(){
  const inquiry=InquiryLab.ids.map(id=>{
   const saved=!!inquiryStore.entries[id],dirty=inquiryDirty.has(id),state=inquirySessions[id]||inquiryStore.entries[id]?.state;
   return {id,title:InquiryLab.scene(id).title,saved,dirty,progress:state?InquiryLab.progress(state).checkedRounds+" / 2 回 記録":""};
  });
  const research=ResearchLab.ids.map(id=>{
   const saved=!!researchStore.entries[id],dirty=researchDirty.has(id),state=researchSessions[id]||researchStore.entries[id]?.state;
   return {id,title:ResearchLab.topic(id).title,saved,dirty,progress:state?state.measured.length+" / "+state.choices.length+" 条件を測定":""};
  });
  const invention=[...InventionLab.tasks.map(t=>t.id),InventionLab.freeId].map(id=>{
   const saved=!!inventStore.designs[id],dirty=!!inventSessions[id]?.dirty;
   return {id,title:InventionLab.get(id).name,saved,dirty,progress:"センサー・LEDの設計"};
  });
  return {inquiry,research,invention};
 }

 let draftTicket=0,draftImportBundle=null;
 const draftBusy=()=>({inquiry:[...inquiryDirty],research:[...researchDirty],inventions:Object.keys(inventSessions).filter(id=>inventSessions[id]?.dirty)});
 function draftStatus(message){const el=$("#rc-draft-status");if(el)el.textContent=message}
 function draftRecords(at){
  const busy=draftBusy(),records={};
  if(busy.inquiry.length){let store=InquiryLab.emptyStore();for(const id of busy.inquiry)store=InquiryLab.save(store,inquirySessions[id],at);records.inquiry=store}
  if(busy.research.length){let store=ResearchLab.emptyStore();for(const id of busy.research)store=ResearchLab.save(store,researchSessions[id],at);records.research=store}
  if(busy.inventions.length){let store=InventionLab.normalizeStore(null);for(const id of busy.inventions)store=InventionLab.saveRecord(store,id,inventSessions[id].design,at);records.inventions=store}
  return records;
 }
 function draftExport(){
  if(!$("#rc-draft-status"))return;
  try{
   const at=new Date().toISOString(),bundle=DenkiBackup.makeDraftBundle(draftRecords(at),at),content=JSON.stringify(bundle,null,2);
   DenkiBackup.parseDraftBundle(content);
   const blob=new Blob([content],{type:"application/json"});if(blob.size>DenkiBackup.maxChars)throw Error("ファイルが5 MBを超えます。");
   const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="denki-session-drafts-"+at.slice(0,10)+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
   draftStatus("退避ファイルの保存操作を開始しました。ダウンロード先を確認してください。未保存の編集と保存済みの記録は変更していません。");
  }catch(e){draftStatus("退避できませんでした。"+(e?.message||"ファイル保存の設定を確認してください。"))}
 }
 async function draftImport(file){
  const ticket=++draftTicket,view=$("#rc-draft-plan");draftImportBundle=null;if(!view)return;view.innerHTML="";
  if(!file){draftStatus("ファイルを選んでください。");return}
  if(file.size>DenkiBackup.maxChars){draftStatus("5 MBを超えるファイルは読み込めません。");return}
  try{
   const source=await file.text();if(ticket!==draftTicket||view!==$("#rc-draft-plan"))return;
   const bundle=DenkiBackup.parseDraftBundle(source),plan=DenkiBackup.planDraftBundle(bundle,draftBusy());
   draftImportBundle=bundle;view.innerHTML=ReleaseUI.draftPreview(plan);draftStatus("ファイルを確認しました。件数を確認してから画面に戻してください。");$("#rc-draft-preview")?.focus({preventScroll:true});
  }catch(e){if(ticket===draftTicket&&view===$("#rc-draft-plan"))draftStatus(e?.message||"退避ファイルを読み込めませんでした。")}
 }
 function draftCancel(){
  draftTicket++;draftImportBundle=null;const view=$("#rc-draft-plan"),input=$("#rc-draft-file");if(view)view.innerHTML="";if(input)input.value="";draftStatus("読み込みを中止しました。記録は変更していません。");input?.focus();
 }
 function draftApply(){
  if(!draftImportBundle||!$("#rc-draft-plan"))return;
  try{
   // Recheck conflicts immediately before applying; prepare all states before touching any session.
   const p=DenkiBackup.planDraftBundle(draftImportBundle,draftBusy());
   if(!p.added){draftStatus("画面に戻せる編集はありません。現在の編集を残します。");$("#rc-draft-plan").innerHTML=ReleaseUI.draftPreview(p);return}
   const inventions=Object.fromEntries(Object.entries(p.incoming.inventions).map(([id,r])=>[id,{...InventionLab.start(id,r),dirty:true,message:"退避ファイルから戻した設計です。保存するまでは画面内だけにあります。"}]));
   for(const [id,r] of Object.entries(p.incoming.inquiry)){inquirySessions[id]=r.state;inquiryDirty.add(id)}
   for(const [id,r] of Object.entries(p.incoming.research)){researchSessions[id]=r.state;researchDirty.add(id)}
   for(const [id,s] of Object.entries(inventions))inventSessions[id]=s;
   workPage("編集 "+p.added+"件を画面に戻しました。現在の未保存編集 "+p.skipped+"件を優先して残しました。保存済みの記録は変更していません。");
   const status=$("#rc-draft-status");status?.setAttribute("tabindex","-1");status?.focus({preventScroll:true});status?.scrollIntoView({block:"nearest"});
  }catch(e){draftStatus("読み込みできませんでした。"+(e?.message||"ファイルを確認してください。"))}
 }

 function workPage(message=""){draftTicket++;draftImportBundle=null;resetNav();course=null;setPage(homeLink()+storageWarning()+ReleaseUI.workPage(workData()),false);if(message)draftStatus(message)}

 function supportPage(){resetNav();course=null;setPage(homeLink()+ReleaseUI.support(releaseHref()),false)}
 function assetReviewPage(scope){const html=ReleaseUI.assetReview(scope);if(!html)return;resetNav();course=null;setPage(homeLink()+html,false)}
 async function shareMaterial(){
  const status=$("#release-share-status"),manual=$("#release-share-manual"),button=app.querySelector('[data-action="share-material"]');
  if(!status||button?.disabled)return;
  if(button)button.disabled=true;
  try{
   const result=await ReleaseUI.share(releaseHref(),typeof navigator==="undefined"?null:navigator);
   if(!status.isConnected)return;
   status.textContent={shared:"共有操作が完了しました。",copied:"教材のURLをコピーしました。",cancelled:"共有をキャンセルしました。",manual:"下のURLを選択してコピーしてください。",unavailable:"正式共有先を確認できません。"}[result]||"共有できませんでした。";
   if(manual){manual.hidden=result!=="manual";if(result==="manual"){const input=manual.querySelector("input");input?.focus();input?.select()}}
  }finally{if(button?.isConnected)button.disabled=false}
 }

 const finder=ContentFinder.create({lessons:Curriculum.lessons,book:ElectricityBook,inquiry:InquiryLab,research:ResearchLab,invention:InventionLab});
 let finderState={query:"",grade:"all",kind:"all",page:0},finderComposing=false;
 function finderOpen(){
  resetNav();course=null;finderComposing=false;
  setPage(homeLink()+ContentFinder.page(finder.normalize(finderState),finder.count),false);
 }
 function finderUpdate(patch,focusResult=false){
  const results=$("#finder-results");if(!results)return;
  const state=finder.normalize({...finderState,...patch});
  finderState={query:state.query,grade:state.grade,kind:state.kind,page:state.page};
  const input=$("#finder-query");if(input&&input.value!==state.query)input.value=state.query;
  for(const el of app.querySelectorAll('[data-action="finder-grade"],[data-action="finder-kind"]'))el.setAttribute("aria-pressed",String(el.dataset.target===(el.dataset.action==="finder-grade"?state.grade:state.kind)));
  results.innerHTML=ContentFinder.resultsHTML(state);
  if(focusResult){const h=$("#finder-result-title");h?.focus({preventScroll:true});h?.scrollIntoView({block:"nearest"})}
 }
 function finderSelect(key){
  if(!$("#finder-results"))return;
  const row=finder.get(key);if(!row)return;
  if(row.action==="lesson"){const l=learning.lesson(row.id);if(l)begin(l)}
  else action(row.action,row.id);
  focusPageTitle();
 }

 function home(){
  resetNav();course=null;
  const done=lessons.filter(l=>completed[l.id]).length;
  setPage(`<section class="hero home-hero"><div><p class="eyebrow">MANABITANE / SCIENCE LAB 01</p><h1>でんきの<span>ほし</span></h1><p class="lead">つなぐ。ためす。発見する。</p><p>豆電球から、micro:bit、そして高校物理まで。<br>自分の手で電気のひみつを見つけよう。</p><div class="progress"><span style="width:${done/lessons.length*100}%"></span></div><p class="tiny">研究記録　${done} / ${lessons.length} ミッション</p>${ReleaseUI.shareButton(releaseHref())}</div><svg class="hero-art" viewBox="0 0 290 220" aria-hidden="true"><g fill="none" stroke="#6999ac" stroke-width="3"><path d="M45 145V65H112M178 65H248V145H169M122 145H45"/><circle cx="145" cy="65" r="33" stroke="#fbd780"/><path d="m125 45 40 40m0-40-40 40"/></g><circle cx="145" cy="65" r="48" fill="#fbd780" opacity=".12"/><rect x="122" y="130" width="47" height="30" rx="5" fill="#ddb969"/><rect x="119" y="137" width="5" height="16" fill="#a5b9c5"/><text x="145" y="151" text-anchor="middle" fill="#233b4c" font-size="14" font-weight="bold">1.5V</text><g fill="#83d9d8"><circle cx="45" cy="105" r="5"/><circle cx="248" cy="107" r="5"/><circle cx="88" cy="65" r="5"/><circle cx="210" cy="65" r="5"/></g><text x="145" y="200" text-anchor="middle" font-size="13" fill="#a5c6d6">ELECTRICITY / DISCOVERY</text></svg></section>
  ${storageWarning()}${quickExperiments()}${ContentFinder.entry(finder.count)}${learningNavigation()}${ReleaseUI.workEntry(workData())}<div class="extra-learning-entries">${InquiryUI.entry(null,inquiryStore)}${ResearchLab.entry(null,researchStore)}${ElectricityBook.entry()}${ComparisonLab.entry()}${InventionLab.entry()}${ElectricityBook.worksheetEntry()}${ClassroomLab.entry()}</div><section id="all-courses" tabindex="-1" class="section-head preview-section-head"><div><h2>研究室をのぞいてみよう</h2><p>何が学べるか、絵で確かめよう。</p></div></section><div id="course-motion-stage" class="courses course-preview-grid ${motionClass()}">${courses.map((c,i)=>{const ls=lessons.filter(l=>l.course===c[0]),n=ls.filter(l=>completed[l.id]).length,x=CoursePreview.info[c[0]];return `<button class="course course-with-preview" style="--accent:${c[4]}" data-course="${c[0]}"><span class="course-top"><span class="course-num">LAB ${String(i+1).padStart(2,"0")}</span><span class="course-grade">${c[1]}</span></span>${CoursePreview.preview(c[0])}<span class="course-copy"><strong class="course-title">${c[2]}</strong><span class="course-learn">${x.learn}</span></span><span class="course-meta"><span class="course-progress-text">${n}/${ls.length} 完了</span><span class="course-arrow">→</span></span></button>`}).join("")}<button class="course free course-with-preview" data-action="free"><span class="course-top"><span class="course-num">FREE LAB</span><span class="course-grade">自由研究</span></span>${CoursePreview.preview("free")}<span class="course-copy"><strong class="course-title">自由実験室</strong><span class="course-learn">${CoursePreview.info.free.learn}</span></span><span class="course-meta"><span class="course-progress-text">実験をはじめる</span><span class="course-arrow">→</span></span></button></div>
  <p class="preview-note">イラストは実験器具のイメージ。コースの中では、条件を選べるミニ実験を試せるよ。</p>
  <section class="lower">${ReleaseUI.entry()}<button class="secondary" data-action="backup-page">学習記録のバックアップ・復元</button><button class="secondary" data-action="album">📒 発明アルバム（${albums.length}件）</button><a class="secondary" href="https://www.nhk.or.jp/school/" target="_blank" rel="noopener">NHK for School ↗</a><a class="secondary" href="https://microbit.org/ja/get-started/features/sensors/" target="_blank" rel="noopener">micro:bit センサー動画 ↗</a></section><p class="notice">画面内の低電圧回路は学習用モデルです。実物のショート、家庭用コンセントへの接続は絶対にしないでください。</p>`);
 }
 function coursePage(id){
  const g=LearningNav.groups[id];if(!g)return home();
  resetNav();course=id;saveNavigation({course:id});
  const ls=lessons.filter(l=>l.course===id),tones=["amber","sky","mint","peach","rose","lilac"],next=learning.recommend(id,completed);
  const mission=(l,i)=>`<div class="mission-choice-wrap"><button class="mission mission-card mission-visual-card tone-${tones[i%tones.length]} ${completed[l.id]?"is-complete":""}" data-lesson="${l.id}"><div class="mission-card-top"><span class="number">${String(i+1).padStart(2,"0")}</span><span class="status" aria-label="${completed[l.id]?"完了":"未完了"}">${completed[l.id]?"✓ 完了":"未完了"}</span></div>${missionThumbnail(l.id,true)}<div class="mission-card-copy"><strong>${esc(l.title)}</strong><small>${esc(missionVisual(l.id)?.action||l.desc)}</small></div><span class="mission-card-foot"><span>${l.kind==="board"?"回路を作る":l.kind==="lab"?"実験する":"プログラミング"}</span><span aria-hidden="true">→</span></span></button><button type="button" class="mission-preview-button" data-action="mission-preview-open" data-target="${l.id}" aria-label="${esc(l.title)}のプレビュー">▶ プレビュー</button></div>`;
  setPage(`${homeLink()}<header class="lesson-head"><p class="eyebrow">${esc(g.grade)} / SCIENCE LAB</p><h1>${esc(g.unit)}</h1><p>${esc(g.goal)}</p><p class="tiny">${ls.filter(l=>completed[l.id]).length} / ${ls.length} ミッション完了 ・ ${g.source?"学校の単元に関連":"独自の発展コース"}</p></header><section class="course-next">${next?recommendedHTML(next,"まずはここから","まだ完了していないミッション。ほかの実験から始めても大丈夫。"):"<p>全ミッション完了！ もう一度ためす実験をえらぼう。</p>"}</section><h2 class="mission-select-title">やってみたい実験をえらぶ</h2>${g.themes.map(u=>`<section class="learning-unit" id="${u[0]}"><h3>${esc(u[1])}</h3><p class="mission-group-progress">${u[2].filter(k=>completed[k]).length}/${u[2].length} 完了</p><div class="mission-list">${u[2].map(k=>{const l=learning.lesson(k);return l?mission(l,ls.indexOf(l)):""}).join("")}</div></section>`).join("")}<h2 class="mission-select-title">もっと調べる・くらべる</h2><div class="extra-learning-entries">${InquiryUI.entry(id,inquiryStore)}${ResearchLab.entry(id,researchStore)}${ElectricityBook.entry(id)}${ComparisonLab.entry(id)}${InventionLab.entry(id)}${["g3","g4","g5","g6","code"].includes(id)?ElectricityBook.worksheetEntry():""}</div>${ElectricityBook.worksheetPrepEntry(id,true)}${ClassroomLab.entry(id)}${labDemo(id)}${g.source?`<p class="tiny">単元名の参照：<a href="${esc(g.source)}" target="_blank" rel="noopener noreferrer">文部科学省 学習指導要領解説 理科編</a>（平成29年告示、確認 ${LearningNav.checkedAt}）。実験順・発展内容は独自の学習案です。</p>`:"<p class='tiny'>独自の発展学習コースです。学校の履修範囲・順序を保証するものではありません。</p>"}<dialog id="mission-preview-dialog" class="mission-preview-dialog" aria-labelledby="mission-preview-title"></dialog>`);
 }
 function begin(l,recordNavigation=true){
   if(!l)return home();
   if(recordNavigation&&l.id!=="free")saveNavigation({course:l.course,last:l.id});
  stopBlink();cancelPaletteDrag();ignorePaletteClickUntil=0;stopChargeClock(false);resetLampTrial(false,true);craneState={y:55,attached:0};craneDrag=null;closeSerial();lesson=l;course=l.course;feedback="";selected=null;pending=null;wireSelected=null;wirePoints=[];wireEditing=false;schematic=course==="mid"||course==="high";boardMode="wire";movePreview=null;partDrag=null;terminalDrag=null;ignoreTerminalClickUntil=0;apparatusDrag=null;apparatusPose={angle:0,magnetX:94};confirmWire=null;observations=[];quiz=null;pred=null;hint=false;undoStack=[];
  if(l.kind==="board"){parts=clone(l.parts);wires=clone(l.wires);if(["3-4","3-5"].includes(l.id))selected=parts.find(p=>p.type==="conductor")?.id??null}
  if(l.kind==="lab")labState=Object.fromEntries(Experiments[l.experiment].controls.map(c=>[c.key,c.start]));
  if(l.kind==="program"){const s=l.program;progState={sensor:s==="temp"?20:s==="button"?0:120,threshold:s==="temp"?28:100,op:s==="light"?">":"<",delay:600,enabled:false}}
  renderLesson();
 }
 function free(){begin({id:"free",course:"free",kind:"board",title:"自由実験室",desc:"部品を追加し、端子を2つ選んでつなごう。回路を保存して発明アルバムに残そう。",parts:[{id:"b",type:"battery",x:100,y:100,value:3},{id:"l",type:"bulb",x:355,y:100,value:10}],wires:[]})}
 // Live achievement uses the same predicate as explicit completion and never saves progress.
 function missionGoalState(){
  if(!lesson||lesson.id==="free")return "none";
  if(lesson.kind==="board"){
   const result=Circuit.solve(parts,wires);
   if(result.warning)return "warning";
   return boardGoal(result)?"ready":"try";
  }
  if(lesson.kind==="lab")return Experiments[lesson.experiment].goal(labState)?"ready":"try";
  if(lesson.kind==="program")return programGoal()?"ready":"try";
  return "none";
 }
 function missionGoalLabel(state){
  return state==="ready"?"✓ めあて達成！":state==="warning"?"！ 配線を見直そう":"○ ためしてみよう";
 }
 function missionGoalHTML(){
  const state=missionGoalState();if(state==="none")return "";
  return `<section class="mission-live" id="mission-live" data-goal-state="${state}" aria-label="今の実験の状態"><span class="mission-live-text" id="mission-live-status" role="status" aria-live="polite">${missionGoalLabel(state)}</span><button type="button" class="mission-check-jump" data-action="mission-reflect">理解チェックへ ↓</button></section>`;
 }
 function refreshMissionGoal(){
  const live=$("#mission-live");if(!live)return;
  const state=missionGoalState();if(live.dataset.goalState===state)return;
  live.dataset.goalState=state;
  const text=$("#mission-live-status");if(text)text.innerHTML=rubyText(missionGoalLabel(state));
 }
 function jumpToReflection(){
  const target=$("#mission-reflection-title");if(!target)return;
  target.focus({preventScroll:true});target.scrollIntoView({block:"start",behavior:"instant"});
 }
 function footer(){
  if(lesson.id==="free")return "";
  return `<section class="reflection"><h2 id="mission-reflection-title" tabindex="-1">実験して、考えよう</h2><p>${lesson.question}</p><div class="choices">${lesson.options.map((q,i)=>`<button class="choice ${quiz===i?"chosen":""}" data-quiz="${i}" aria-pressed="${quiz===i}">${String.fromCharCode(65+i)}. ${esc(q)}</button>`).join("")}</div><details class="lab-disclosure reflection-memo" ${pred?"open":""}><summary>実験メモ（任意）</summary><label for="memo">気づいたこと</label><textarea id="memo" rows="2" placeholder="きづいたことを かこう">${esc(pred??"")}</textarea></details><div class="actions"><button class="primary" data-action="check">ミッションクリアを確認</button><button class="secondary" data-action="hint">ヒント ${hint?"▲":"▼"}</button></div>${hint?`<p class="hint">${esc(lesson.hint)}</p>`:""}<p role="status" class="feedback">${esc(feedback)}</p>${completed[lesson.id]?'<button class="secondary" data-action="next">次のミッションへ →</button>':""}</section>`;
 }
 function renderLesson(){
  const focus=document.activeElement?.dataset?.keep;
  setPage(`<div class="lesson-nav"><button class="back" data-action="back">← ${course==="free"?"コース一覧":"ミッション一覧"}</button><span class="tiny">${courseInfo()?.[1]??"自由研究"}　${completed[lesson.id]?"✓ 完了":""}</span></div><header class="lesson-head lesson-activity-head"><p class="eyebrow">${lesson.id==="free"?"FREE EXPERIMENT":"MISSION "+lesson.id.toUpperCase()}</p><h1>${lesson.title}</h1><p>${lesson.desc}</p></header>${missionGoalHTML()}${course==="free"?labDemo(course):""}<section id="workspace">${lesson.kind==="board"?boardHTML():lesson.kind==="lab"?labHTML():programHTML()}</section>${ElectricityBook.worksheetLessonLink(lesson.id)}${footer()}${realWorldHTML()}<div class="actions print-actions"><button class="secondary" data-action="print">🖨 実験記録を印刷 / PDF</button></div>`);
  if(focus)app.querySelector(`[data-keep="${focus}"]`)?.focus({preventScroll:true});
  if(lesson.kind==="program")updateProgram();
 }
 function checkpoint(){undoStack.push({parts:clone(parts),wires:clone(wires)});if(undoStack.length>40)undoStack.shift()}
 function coords(term){const [id,t]=term.split(":"),p=parts.find(p=>p.id===id);return p?Routing.terminal(p,t):null}
 function pointAt(e){const svg=$("#circuit");if(!svg)return null;const matrix=svg.getScreenCTM();if(!matrix)return null;const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(matrix.inverse());return {x:Math.max(8,Math.min(472,Math.round(p.x))),y:Math.max(8,Math.min(302,Math.round(p.y)))}}
 const compassPosition={x:390,y:218};
 function fixedObstacles(){
  if(lesson?.id!=="5-3")return [];
  const {x,y}=compassPosition;
  return [{id:"compass",l:x-37,r:x+37,t:y-51,b:y+53}];
 }
 function wireBlockedAt(point){
  return [...parts.map(Routing.obstacle),...fixedObstacles()].some(o=>Routing.inside(point,o));
 }
 function moveCandidate(id,point,all=parts){
  const p=all.find(x=>x.id===id);if(!p||!point||!Number.isFinite(point.x)||!Number.isFinite(point.y))return null;
  const x=Math.max(48,Math.min(432,Math.round(point.x/5)*5)),y=Math.max(p.type==="bulb"?55:p.type==="coil"?50:40,Math.min(245,Math.round(point.y/5)*5));
  const a=Routing.obstacle({...p,x,y});
  const obstacles=[...all.filter(q=>q.id!==id).map(Routing.obstacle),...fixedObstacles()];
  const conflict=obstacles.some(b=>a.l-3<b.r+3&&a.r+3>b.l-3&&a.t<b.b&&a.b>b.t);
  return {id,x,y,valid:(x===p.x&&y===p.y)||!conflict};
 }
 function ghostMarkup(preview,result){
  if(!preview)return "";const p=parts.find(x=>x.id===preview.id);if(!p)return "";
  const g={...p,x:0,y:0},b=Routing.obstacle(g);
  const artwork=shape(g,result.results[p.id]).replace(/\s(?:data-part|data-terminal|role|tabindex|aria-label)="[^"]*"/g,"");
  return `<g class="move-ghost ${preview.valid?"":"invalid"}" data-preview-id="${esc(p.id)}" transform="translate(${preview.x} ${preview.y})" aria-hidden="true" pointer-events="none"><rect class="ghost-outline" x="${b.l-7}" y="${b.t-4}" width="${b.r-b.l+14}" height="${b.b-b.t+8}" rx="8"/><ellipse class="ghost-shadow" cx="0" cy="12" rx="33" ry="9"/><g class="ghost-artwork">${artwork}</g></g>`;
 }
 function paintMovePreview(){
  const board=$("#circuit"),layer=$("#move-ghost-layer");if(!board||!layer)return;
  const moving=boardMode==="move"&&selected;board.classList.toggle("is-moving",!!moving);
  board.querySelectorAll(".part-instance").forEach(el=>el.classList.toggle("is-moving-part",!!moving&&el.dataset.partInstance===selected));
  let ghost=layer.firstElementChild;
  if(!moving||!movePreview){layer.innerHTML="";ghost=null}
  else{if(!ghost||ghost.dataset.previewId!==movePreview.id){layer.innerHTML=ghostMarkup(movePreview,Circuit.solve(parts,wires));ghost=layer.firstElementChild}if(ghost){ghost.setAttribute("transform",`translate(${movePreview.x} ${movePreview.y})`);ghost.classList.toggle("invalid",!movePreview.valid)}}
  const status=$("#move-status");if(status){status.hidden=!moving;status.classList.toggle("invalid",!!movePreview&&!movePreview.valid);status.innerHTML=rubyText(movePreview&&!movePreview.valid?"ほかの部品と重なっているよ。":movePreview?"ここに置けるよ。":"置きたい場所に動かそう。")}
 }
 function startMove(id){if(!parts.some(p=>p.id===id))return false;selected=id;boardMode="move";movePreview=null;pending=null;wirePoints=[];wireSelected=null;wireEditing=false;return true}
 function cancelMove(){movePreview=null;partDrag=null;boardMode="wire";updateWorkspace()}
 function commitMove(candidate){
  if(!candidate||!candidate.valid||candidate.id!==selected)return false;const p=parts.find(x=>x.id===candidate.id);if(!p)return false;
  if(p.x!==candidate.x||p.y!==candidate.y){checkpoint();p.x=candidate.x;p.y=candidate.y}
  movePreview=null;boardMode="wire";updateWorkspace();return true;
 }
 function eventInBoard(e,board){const r=board.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom}
 // Both tap-to-connect and drag-to-connect use this single validated mutation.
 function validBoardTerminal(key){
  return typeof key==="string"&&parts.some(p=>key===p.id+":a"||key===p.id+":b");
 }
 function connectBoardTerminals(from,to,points=[]){
  if(!validBoardTerminal(from)||!validBoardTerminal(to)||from===to||wires.some(([a,b])=>(a===from&&b===to)||(b===from&&a===to)))return false;
  checkpoint();wires.push([from,to,{style:wireStyle,points:clone(points)}]);return true;
 }
 function selectBoardPart(id,direct=false){
  const p=parts.find(p=>p.id===id);if(!p)return;
  const toggle=direct&&p.type==="switch"&&!pending&&!wireEditing&&boardMode==="wire";
  if(toggle){checkpoint();p.closed=!p.closed}
  selected=id;pending=null;wirePoints=[];wireSelected=null;wireEditing=false;boardMode="wire";movePreview=null;updateWorkspace();
  if(!toggle)showInspector();
 }
 function clearBoardConnection(){
  pending=null;wirePoints=[];wireSelected=null;wireEditing=false;updateWorkspace();
 }
 // A terminal pointer starts as a normal tap. Capture only after movement passes the drag threshold.
 function beginTerminalPointer(e){
  if(lesson?.kind!=="board"||boardMode!=="wire"||pending||wireEditing||confirmWire!==null||terminalDrag||partDrag||wireDrag||e.button>0)return false;
  const el=e.target.closest("#circuit [data-terminal]"),board=el?.closest("#circuit");
  const from=el?.dataset.terminal;if(!board||!validBoardTerminal(from))return false;
  terminalDrag={board,from,pointer:e.pointerId,startX:e.clientX,startY:e.clientY,moved:false};return true;
 }
 function nearestBoardTerminal(e,from,board){
  const matrix=board.getScreenCTM();if(!matrix||!eventInBoard(e,board))return null;
  let best=null,bestDistance=20;
  for(const p of parts)for(const t of ["a","b"]){
   const key=p.id+":"+t;if(key===from)continue;
   const at=Routing.terminal(p,t),pt=board.createSVGPoint();pt.x=at.x;pt.y=at.y;
   const screen=pt.matrixTransform(matrix),distance=Math.hypot(e.clientX-screen.x,e.clientY-screen.y);
   if(distance<bestDistance){best=key;bestDistance=distance}
  }
  return best;
 }
 function paintTerminalDrag(d,e){
  const layer=$("#terminal-drag-layer");if(!layer)return;
  const from=coords(d.from),toKey=nearestBoardTerminal(e,d.from,d.board),to=toKey?coords(toKey):pointAt(e);
  if(!from||!to)return;
  const duplicate=toKey&&wires.some(([a,b])=>(a===d.from&&b===toKey)||(b===d.from&&a===toKey));
  layer.innerHTML=`<path class="terminal-drag-preview" d="M${from.x} ${from.y}L${to.x} ${to.y}"/>${toKey?'<circle class="terminal-drag-target '+(duplicate?'duplicate':'')+'" cx="'+to.x+'" cy="'+to.y+'" r="12"/>':""}`;
 }
 function trackTerminalPointer(e){
  const d=terminalDrag;if(!d||d.pointer!==e.pointerId)return false;
  if(!d.moved){
   if(Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<6)return true;
   d.moved=true;try{d.board.setPointerCapture(e.pointerId)}catch{}
  }
  e.preventDefault();paintTerminalDrag(d,e);return true;
 }
 function finishTerminalPointer(e,cancel=false){
  const d=terminalDrag;if(!d||d.pointer!==e.pointerId)return false;
  terminalDrag=null;
  try{if(d.board.hasPointerCapture(e.pointerId))d.board.releasePointerCapture(e.pointerId)}catch{}
  if(!d.moved)return true;
  ignoreTerminalClickUntil=Date.now()+160;
  const to=cancel?null:nearestBoardTerminal(e,d.from,d.board);
  if(to&&connectBoardTerminals(d.from,to)){
   selected=null;pending=null;wirePoints=[];wireSelected=null;wireEditing=false;movePreview=null;updateWorkspace();
  }else{const layer=$("#terminal-drag-layer");if(layer)layer.innerHTML=""}
  return true;
 }
 function quickBoardControls(){
  const buttons=parts.filter(p=>p.type==="switch").map((p,i)=>`<button type="button" class="board-switch-shortcut" data-action="board-switch" data-target="${esc(p.id)}" data-keep="board-switch-${esc(p.id)}" aria-pressed="${!!p.closed}">${paletteArt("switch")}<span><strong>スイッチ${parts.filter(q=>q.type==="switch").length>1?" "+(i+1):""}</strong><span>${p.closed?"入（ON）":"切（OFF）"}</span></span></button>`).join("");
  return `<div class="board-quick-tools"><div class="board-shortcuts">${buttons}<button type="button" class="secondary" data-action="undo" data-keep="board-quick-undo" ${undoStack.length?"":"disabled"}>↶ もどす</button>${pending?'<button type="button" class="secondary" data-action="board-cancel-wire" data-keep="board-cancel-wire">接続をやめる</button>':""}</div></div>`;
 }
 // New parts are previewed without changing the circuit. Commit only to a free spot.
 function placementCandidate(type,point,all=parts,extra=fixedObstacles()){
  if(!Object.prototype.hasOwnProperty.call(specs,type)||!point||!Number.isFinite(point.x)||!Number.isFinite(point.y))return null;
  const minY=type==="bulb"?55:type==="coil"?50:40;
  const x=Math.max(48,Math.min(432,Math.round(point.x/5)*5)),y=Math.max(minY,Math.min(245,Math.round(point.y/5)*5));
  const a=Routing.obstacle({type,x,y}),obstacles=[...all.map(Routing.obstacle),...extra];
  const valid=!obstacles.some(b=>a.l-3<b.r+3&&a.r+3>b.l-3&&a.t<b.b&&a.b>b.t);
  return {type,x,y,valid};
 }
 function findPlacement(type,all=parts,extra=fixedObstacles()){
  if(!Object.prototype.hasOwnProperty.call(specs,type))return null;
  const spots=[];
  for(let y=60;y<=245;y+=92)for(let x=65;x<=420;x+=115)spots.push({x,y});
  for(let y=55;y<=245;y+=5)for(let x=50;x<=430;x+=5)spots.push({x,y});
  for(const point of spots){const p=placementCandidate(type,point,all,extra);if(p?.valid)return p}
  return null;
 }
 function addBoardPart(type,point=null){
  if(lesson?.kind!=="board"||!palette().includes(type))return false;
  if(parts.length>=16){notify("部品は16個までだよ。");return false}
  const candidate=point?placementCandidate(type,point):findPlacement(type);
  if(!candidate?.valid){notify(point?"ほかの部品と重ならない場所に置こう。":"部品を置ける空き場所がないよ。移動するか、部品を外そう。");return false}
  const id="p"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  checkpoint();parts.push({id,type,x:candidate.x,y:candidate.y,value:specs[type].value,closed:false});
  selected=id;pending=null;wireSelected=null;wirePoints=[];wireEditing=false;boardMode="wire";movePreview=null;
  updateWorkspace();if(!point)showInspector();return true;
 }
 function paletteDropCandidate(d,e){
  if(!eventInBoard(e,d.board))return null;
  const point=pointAt(e);return point?placementCandidate(d.type,point):null;
 }
 function paintPaletteDrag(d,e){
  const layer=$("#palette-ghost-layer"),float=$("#palette-drag-preview"),status=$("#palette-drop-status");
  if(!layer||!float||!status)return;
  const candidate=paletteDropCandidate(d,e);d.candidate=candidate;
  float.hidden=!!candidate;float.style.left=e.clientX+"px";float.style.top=e.clientY+"px";
  if(!candidate){layer.innerHTML="";status.innerHTML=rubyText("回路ボードへ運ぼう。");return}
  const draft={id:"palette-preview",type:d.type,x:0,y:0,value:specs[d.type].value,closed:false},b=Routing.obstacle(draft);
  let ghost=layer.firstElementChild;
  if(!ghost){
   const artwork=shape(draft,{current:0,voltage:0,power:0}).replace(/\s(?:data-part|data-terminal|role|tabindex|aria-label|aria-pressed)="[^"]*"/g,"");
   layer.innerHTML=`<g class="move-ghost palette-ghost" aria-hidden="true"><rect class="ghost-outline" x="${b.l-5}" y="${b.t-3}" width="${b.r-b.l+10}" height="${b.b-b.t+6}" rx="8"/><g class="ghost-artwork">${artwork}</g><circle class="palette-drop-mark" cx="0" cy="-2" r="14"/><path class="palette-drop-check" d="M-7 -2l5 5 9-11"/><path class="palette-drop-cross" d="M-6 -8L6 4M6 -8L-6 4"/></g>`;
   ghost=layer.firstElementChild;
  }
  if(ghost){ghost.setAttribute("transform","translate("+candidate.x+" "+candidate.y+")");ghost.classList.toggle("invalid",!candidate.valid)}
  status.innerHTML=rubyText(candidate.valid?"ここに置けるよ。":"ほかの部品と重なっているよ。");
 }
 function beginPalettePointer(e){
  if(lesson?.kind!=="board"||paletteDrag||partDrag||wireDrag||terminalDrag||confirmWire!==null||e.button>0||e.isPrimary===false)return false;
  const tile=e.target.closest(".palette-tile[data-add]"),board=$("#circuit"),type=tile?.dataset.add;
  if(!tile||!board||!palette().includes(type))return false;
  ignorePaletteClickUntil=0;
  paletteDrag={tile,board,type,pointer:e.pointerId,startX:e.clientX,startY:e.clientY,moved:false,candidate:null,frame:null,last:null};
  try{tile.setPointerCapture(e.pointerId)}catch{}
  return true;
 }
 function paletteAutoScroll(d){
  if(paletteDrag!==d||!d.moved||!d.last)return;
  const y=d.last.clientY,h=window.innerHeight;
  // Use only the page edges; the normal keyboard and tap controls never scroll automatically.
  const speed=y<36?-10:y>h-36?10:0;
  if(speed){const old=window.scrollY;window.scrollBy(0,speed);if(window.scrollY!==old)paintPaletteDrag(d,d.last)}
  d.frame=window.requestAnimationFrame(()=>paletteAutoScroll(d));
 }
 function trackPalettePointer(e){
  const d=paletteDrag;if(!d||d.pointer!==e.pointerId)return false;
  if(!d.moved){
   if(Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<7)return true;
   d.moved=true;d.tile.classList.add("palette-dragging");d.board.classList.add("palette-drop-active");
   const float=$("#palette-drag-preview"),status=$("#palette-drop-status");
   if(float){float.innerHTML=paletteArt(d.type)+"<strong>"+esc(specs[d.type].name)+"</strong>";float.hidden=false}
   if(status)status.hidden=false;
   if(window.requestAnimationFrame)d.frame=window.requestAnimationFrame(()=>paletteAutoScroll(d));
  }
  e.preventDefault();d.last={clientX:e.clientX,clientY:e.clientY};paintPaletteDrag(d,e);return true;
 }
 function cancelPaletteDrag(){
  const d=paletteDrag;if(!d)return;
  paletteDrag=null;
  if(d.frame!==null)window.cancelAnimationFrame?.(d.frame);
  try{if(d.tile.hasPointerCapture(d.pointer))d.tile.releasePointerCapture(d.pointer)}catch{}
  d.tile.classList.remove("palette-dragging");d.board.classList.remove("palette-drop-active");
  const layer=$("#palette-ghost-layer"),float=$("#palette-drag-preview"),status=$("#palette-drop-status");
  if(layer)layer.innerHTML="";if(float)float.hidden=true;if(status)status.hidden=true;
 }
 function finishPalettePointer(e,cancel=false){
  const d=paletteDrag;if(!d||d.pointer!==e.pointerId)return false;
  const candidate=d.moved&&!cancel?paletteDropCandidate(d,e):null,moved=d.moved;
  cancelPaletteDrag();
  if(!moved)return true; // ordinary tap still uses the native button click
  ignorePaletteClickUntil=Date.now()+250;
  if(candidate?.valid)addBoardPart(d.type,candidate);
  else if(candidate&&!candidate.valid)notify("ほかの部品と重ならない場所に置こう。");
  return true;
 }
 function beginPartPointer(e){
  if(lesson?.kind!=="board"||e.button>0||partDrag||wireDrag||confirmWire!==null)return false;
  const board=e.target.closest("#circuit");if(!board)return false;
  const mode=boardMode==="move"&&!!selected,component=e.target.closest("[data-part]");
  if(!mode&&(!component||pending||wireEditing||e.target.closest("[data-terminal],[data-wire]")))return false;
  const id=mode?selected:component.dataset.part,p=parts.find(x=>x.id===id),point=pointAt(e);if(!p||!point)return false;
  partDrag={id,pointer:e.pointerId,board,mode,moved:false,startClient:[e.clientX,e.clientY],dx:mode?0:p.x-point.x,dy:mode?0:p.y-point.y};
  try{board.setPointerCapture(e.pointerId)}catch{}
  if(mode){movePreview=moveCandidate(id,point);paintMovePreview()}
  return true;
 }
 function trackPartPointer(e){
  const d=partDrag;
  if(d&&d.pointer===e.pointerId){
   if(!d.moved&&Math.hypot(e.clientX-d.startClient[0],e.clientY-d.startClient[1])>=5){d.moved=true;if(!d.mode)startMove(d.id)}
   if(d.mode||d.moved){e.preventDefault();const p=pointAt(e);if(p){movePreview=moveCandidate(d.id,{x:p.x+d.dx,y:p.y+d.dy});paintMovePreview()}}
   return true;
  }
  if(boardMode==="move"&&selected&&e.pointerType!=="touch"&&e.target.closest("#circuit")){movePreview=moveCandidate(selected,pointAt(e));paintMovePreview();return true}
  return false;
 }
 function finishPartPointer(e,cancel=false){
  const d=partDrag;if(!d||d.pointer!==e.pointerId)return false;partDrag=null;
  try{if(d.board.hasPointerCapture(e.pointerId))d.board.releasePointerCapture(e.pointerId)}catch{}
  if(!d.mode&&!d.moved){if(!cancel){ignorePartClickUntil=Date.now()+300;selectBoardPart(d.id,true)}return true}
  ignorePartClickUntil=Date.now()+400;
  if(cancel||!eventInBoard(e,d.board)){cancelMove();return true}
  const point=pointAt(e),candidate=point&&moveCandidate(d.id,{x:point.x+d.dx,y:point.y+d.dy});
  if(!commitMove(candidate)){if(!d.mode)cancelMove();else{movePreview=candidate;paintMovePreview()}}
  return true;
 }
 function selectWire(i){
  if(!wires[i])return;
  if(wireSelected===i&&!wireEditing){openWireConfirm(i);return}
  wireSelected=i;wireEditing=false;selected=null;pending=null;wirePoints=[];movePreview=null;boardMode="wire";updateWorkspace();
 }
 function openWireConfirm(i){
  if(!wires[i])return;confirmWire=i;const dialog=$("#wire-confirm-dialog");
  if(dialog&&typeof dialog.showModal==="function"){if(!dialog.open){dialog.showModal();dialog.querySelector("[data-action=wire-cancel]")?.focus()}return}
  if(typeof window.confirm==="function"&&window.confirm("この導線を外しますか？"))removeConfirmedWire();else confirmWire=null;
 }
 function closeWireConfirm(){confirmWire=null;const d=$("#wire-confirm-dialog");if(d?.open)d.close()}
 function removeConfirmedWire(){
  const i=confirmWire;if(i===null||!wires[i]){closeWireConfirm();return false}
  closeWireConfirm();checkpoint();wires.splice(i,1);wireSelected=null;wireEditing=false;pending=null;wirePoints=[];updateWorkspace();return true;
 }
 function wireConfirmHTML(){return '<dialog id="wire-confirm-dialog" class="wire-confirm-dialog" aria-labelledby="wire-confirm-title"><h2 id="wire-confirm-title">導線を外しますか？</h2><p>選んだ導線だけを外すよ。部品はそのまま残るよ。</p><div class="dialog-actions"><button class="secondary" data-action="wire-cancel" autofocus>キャンセル</button><button class="danger confirm-remove" data-action="wire-confirm">OK　外す</button></div></dialog>'}
 function wireMeta(i,points,style){const w=wires[i];if(!w)return;w[2]={...(w[2]||{}),style:style||w[2]?.style||wireStyle,points:points??w[2]?.points??[]}}
 function addWirePoint(i,p){const w=wires[i],a=coords(w[0]),b=coords(w[1]);if(!a||!b)return;const old=clone(w[2]?.points||[]);const at=Routing.closestSegment([a,...old,b],p);old.splice(at,0,p);wireMeta(i,old)}
 function wireGeometry(wire){return Routing.geometry(parts,wire,wireStyle,fixedObstacles())}
 function wirePath(w){return Routing.path(wireGeometry(w))}
 function wireSvgFor(w,i){const geo=wireGeometry(w);if(!geo)return "";const d=Routing.path(geo),active=wireSelected===i;return `<g data-wire="${i}" class="wire-group ${active?"wire-selected":""} ${geo.fallback?"wire-unrouted":""}" role="button" tabindex="0" aria-label="電線${i+1}を選択"><path d="${d}" class="wire-hit"/><path d="${d}" class="wire"/>${active?geo.way.map((p,j)=>`<circle class="wire-bend" data-bend="${j}" data-bend-wire="${i}" cx="${p.x}" cy="${p.y}" r="6" aria-label="曲げ点${j+1}"/>`).join(""):""}</g>`}
 function pendingPath(){if(!pending||!wirePoints.length)return "";const a=coords(pending);if(!a)return "";const pts=[a,{x:a.x+a.dir*12,y:a.y},...wirePoints];return `<path d="${Routing.path({points:pts,style:wireStyle})}" class="wire-preview"/>${wirePoints.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="4.5" class="wire-preview-point"/>`).join("")}`}
 const attachedIronCount=strength=>Math.min(4,Math.round(strength*4));
 const attachedIronLabel=count=>count+" / 4 個がくっついた";
 function coilState(p,result){
  const turns=Math.max(20,Math.min(200,Number(p.turns)||80)),core=p.core!==false,object=["nail","clip","none"].includes(p.magneticObject)?p.magneticObject:"clip";
  const current=Number(result?.current)||0,energized=Math.abs(current)>.001;
  const strength=energized?Math.min(1,Math.abs(current)*turns/40*(core?1:.07)):0;
  const count=object==="none"?0:attachedIronCount(strength);
  return {turns,core,object,current,energized,strength,count};
 }
 function ironObject(kind){
  return kind==="nail"?'<path d="M0-7V7l-1.6-2" stroke="#6f828c" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M-3.5-7H3.5" stroke="#7c909a" stroke-width="2.6" stroke-linecap="round"/>':'<path d="M-2 5V-4q0-4 3-4t3 4V4q0 4-3 4t-3-3V-3q0-2 1.5-2t1.5 2V4" fill="none" stroke="#738994" stroke-width="1.45" stroke-linecap="round"/>';
 }
 function coilObjects(state){
  if(state.object==="none")return "";
  return Array.from({length:4},(_,i)=>{
   const x=[-38,38,-22,22][i],attached=i<state.count,targetX=[-35,35,-26,26][i];
   const dx=attached?targetX-x:0,dy=attached?-13:0;
   return `<g transform="translate(${x} 24)"><g class="magnetic-object ${attached?"is-attached":""}" style="--pull-x:${dx}px;--pull-y:${dy}px;--pull-angle:${attached?(x<0?-16:16):0}deg">${ironObject(state.object)}</g></g>`;
  }).join("");
 }
 function coilVisual(z){
  const loops=Math.round(4+z.turns/23),left=z.current>=0?"N":"S",right=z.current>=0?"S":"N";
  const base=z.core?'<rect x="-34" y="-5" width="68" height="10" rx="2" fill="#849aa4" stroke="#516e7b"/><path d="M-31-3H31" stroke="#c0d1d5" stroke-width="1.6"/>':'<rect x="-28" y="-8" width="56" height="16" rx="3" fill="#e7e4d7" stroke="#b2b9af"/>';
  return `<path class="leadwire" d="M-42 0H-24M24 0H42"/>${base}${Array.from({length:loops},(_,i)=>`<ellipse cx="${-23+i*46/Math.max(1,loops-1)}" cy="0" rx="4.5" ry="14" fill="none" stroke="#b47b3c" stroke-width="3"/>`).join("")}${z.energized?`<g opacity="${.25+z.strength*.65}" fill="none" stroke="#4c97b0" stroke-width="1.1" stroke-dasharray="3 2"><path d="M-32-3Q0-38 32-3M-32-6Q0-48 32-6"/><path d="M-32 4Q0 35 32 4"/></g>${[left,right].map((pole,i)=>`<circle cx="${i?34:-34}" cy="-20" r="8" fill="${pole==="N"?"#ba4339":"#3b789e"}"/><text class="coil-pole" x="${i?34:-34}" y="-16.5" fill="#fff" font-size="10" font-weight="bold" text-anchor="middle">${pole}</text>`).join("")}`:""}${coilObjects(z)}`;
 }
 function polarCompass(parts,results){
  const {x,y}=compassPosition,coil=parts.find(p=>p.id==="c"&&p.type==="coil");
  let angle=0;
  if(coil){
   const state=coilState(coil,results[coil.id]),dx=x-coil.x,dy=y-coil.y;
   const distance=Math.hypot(dx,dy),ux=dx/(distance||1),uy=dy/(distance||1);
   // The coil's dipole field weakens with distance. Add a northward background field.
   const moment=-Math.sign(state.current)*state.strength*(120/Math.max(42,distance))**3;
   const east=moment*(3*ux*ux-1),north=.08-3*moment*ux*uy;
   angle=Math.round(Math.atan2(east,north)*1800/Math.PI)/10;
  }
  const direction=angle===0?"北":`北から${angle>0?"時計回り":"反時計回り"}に${num(Math.abs(angle),1)}度`;
  return `<g class="polar-compass" transform="translate(${x} ${y})" role="img" aria-label="方位磁針のN極は${direction}" pointer-events="none">
   <circle class="compass-face" r="32"/>
   <circle class="compass-ring" r="26"/>
   <path class="compass-ticks" d="M-24 0h4m40 0h4M0 20v4M-17-17l3 3m28 28 3 3m-34 0 3-3m28-28 3-3"/>
   <text class="compass-label" y="-37" text-anchor="middle">北</text>
   <g class="compass-needle" data-angle="${angle}" style="transform:rotate(${angle}deg)">
    <path d="M0-24L7 0H-7Z" fill="#ba4339"/><path d="M0 24L-7 0H7Z" fill="#3b789e"/>
    <text class="compass-pole" y="-7" text-anchor="middle">N</text>
    <text class="compass-pole" y="13" text-anchor="middle">S</text>
   </g>
   <circle class="compass-hub" r="2.8"/>
   <text class="compass-label" y="50" text-anchor="middle">方位磁針</text>
  </g>`;
 }
 function coilPreviewHTML(z){
  return `<svg viewBox="-48 -42 96 80" aria-hidden="true">${coilVisual(z)}</svg><p class="coil-readout ${z.energized?"energized":""}">電流 ${num(Math.abs(z.current),3)} A<br><strong>${z.object==="none"?"鉄を選んでみよう":attachedIronLabel(z.count)}</strong></p>`;
 }
 function coilControls(p,result){
  const z=coilState(p,result);
  return `<section class="coil-settings"><h4>電磁石の実験</h4><div class="coil-preview">${coilPreviewHTML(z)}</div><label>コイルの巻き数 <output>${z.turns} 回</output><input id="coil-turns" type="range" min="20" max="200" step="20" value="${z.turns}"></label><h4>鉄心</h4><div class="seg coil-options"><button data-coil-core="yes" class="${z.core?"active":""}" aria-pressed="${z.core}">あり</button><button data-coil-core="no" class="${!z.core?"active":""}" aria-pressed="${!z.core}">なし</button></div><h4>近づけるもの</h4><div class="seg coil-options objects"><button data-coil-object="clip" class="${z.object==="clip"?"active":""}">鉄クリップ</button><button data-coil-object="nail" class="${z.object==="nail"?"active":""}">鉄のくぎ</button><button data-coil-object="none" class="${z.object==="none"?"active":""}">なし</button></div><p class="tiny">巻き数・電流・鉄心による磁力の変化を表した簡易モデルだよ。くっつく数は目安です。</p></section>`;
 }
 // The visual scales use the solved load power and voltage of the simplified DC model.
 const brightness=r=>r.power>0?r.power/(r.power+.4):0;
 const motorSpeed=r=>Math.abs(r.current)>.003?Math.abs(r.voltage)*34:0;
 function bulbHalo(bright,y){
  if(!bright)return "";
  return `<g class="bulb-halo" transform="translate(0 ${y})" pointer-events="none" aria-hidden="true">
   <circle class="bulb-halo-outer" r="${27+bright*58}" fill="color-mix(in srgb, #ffeab3, #f3a528 ${bright*100}%)" fill-opacity="${bright*.52}" stroke="#e49b22" stroke-opacity="${bright*.55}"/>
   <circle class="bulb-halo-inner" r="${23+bright*22}" fill="color-mix(in srgb, #fff0bf, #ffc243 ${bright*100}%)" fill-opacity="${Math.min(.9,bright*1.28)}"/>
  </g>`;
 }
 function loadReading(type,r){
  if(type==="bulb"){
   const light=brightness(r);
   return light?"明るさの目安 "+Math.max(1,Math.round(light*100))+"%":"消灯中";
  }
  if(type==="motor"){
   const rpm=motorSpeed(r);
   return rpm?"約 "+num(rpm,1)+" 回/分":"停止中";
  }
  return "";
 }
 function shape(p,result){
  const lit=Math.abs(result.current)>.003;
  const lab=esc(partLabel(p));
  let svg="";
  const lead='<path class="leadwire" d="M-42 0H-23M23 0H42"/>';
  switch(p.type){
   case "battery":svg=schematic?'<path class="partline" d="M-42 0H-10M10 0H42M-10 -21V21M10 -12V12"/><text x="-17" y="-25" class="mark">+</text><text x="16" y="-20" class="mark">−</text>':'<path d="M-42 0H-32M32 0H42" class="leadwire"/><rect x="-34" y="-15" width="68" height="30" rx="5" fill="#d9a144" stroke="#9c772f" stroke-width="1"/><path d="M-30-11H12" stroke="#f9d58b" stroke-width="3" opacity=".8"/><rect x="14" y="-15" width="20" height="30" rx="4" fill="#64747b"/><rect x="-41" y="-7" width="9" height="14" rx="2" fill="#c5d1d5" stroke="#77888c"/><rect x="33" y="-11" width="7" height="22" rx="2" fill="#c5d1d5" stroke="#77888c"/><text x="-23" y="5" font-size="13" font-weight="bold" fill="#3b3020">+</text><text x="22" y="5" font-size="13" font-weight="bold" fill="white">−</text>';break;
   case "bulb":{const bright=brightness(result);if(!schematic){svg=`${bulbHalo(bright,-24)}<path class="leadwire" d="M-42 0H-26M26 0H42"/><rect x="-27" y="-5" width="54" height="12" rx="4" fill="#334b56" stroke="#233843"/><path d="M-10-8C-10-15-22-17-22-30A22 22 0 0 1 22-30C22-17 10-15 10-8Z" fill="color-mix(in srgb, #e9f4f3, #ffcd55 ${bright*100}%)" stroke="#718f9a" stroke-width="1.6"/><path d="M-13-35q-6 7-3 13" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" opacity=".85"/><path d="M-8-11V-24L-3-29L3-24L8-29V-11" stroke="color-mix(in srgb, #758992, #d78b27 ${bright*100}%)" stroke-width="1.7" fill="none"/><rect x="-12" y="-12" width="24" height="14" rx="3" fill="#b9c6cb" stroke="#607981"/><path d="M-10-8H10M-10-4H10" stroke="#71848c"/><circle cx="-22" cy="1" r="3" fill="#d7b360"/><circle cx="22" cy="1" r="3" fill="#d7b360"/>`;break;}svg=bulbHalo(bright,0)+lead+`<circle r="23" fill="color-mix(in srgb, #f7f5ee, #ffcd55 ${bright*100}%)" stroke="#536d79" stroke-width="2"/><path d="M-15 -15L15 15M15 -15L-15 15" class="partline"/>`;break;}
   case "motor":{const rpm=motorSpeed(result);svg=lead+`<circle r="24" fill="#e0e6e8" stroke="#536d79" stroke-width="2"/>${schematic?'<text y="5" class="mark" text-anchor="middle">M</text>':`<g class="${rpm?"spin":""}"${rpm?` style="animation-duration:${60/rpm}s;animation-direction:${result.current>=0?"normal":"reverse"}"`:""}><path d="M0 0C-30-8-30-28-10-19L0 0C8-30 28-30 19-10L0 0C30 8 30 28 10 19L0 0C-8 30-28 30-19 10Z" fill="#70a7a8"/><circle r="5" fill="#3d6270"/></g>`}`;break;}
   case "switch":svg=schematic?lead+`<circle cx="-25" r="4" fill="#526e79"/><circle cx="25" r="4" fill="#526e79"/><path class="partline" d="M-25 0L25 ${p.closed?0:-24}"/>`:`<path class="leadwire" d="M-42 0H-24M24 0H42"/><rect x="-29" y="-8" width="58" height="16" rx="5" fill="#536d79" stroke="#374f5a"/><circle cx="-24" r="5" fill="#d5b46b" stroke="#94783c"/><circle cx="24" r="5" fill="#d5b46b" stroke="#94783c"/><path d="M-24 0L24 ${p.closed?0:-24}" stroke="#c47a49" stroke-width="5" stroke-linecap="round"/><circle cx="-24" r="2.5" fill="#e9c87b"/>`;break;
   case "resistor":svg=lead+(schematic?'<rect x="-26" y="-10" width="52" height="20" fill="#fffaf2" stroke="#536d79" stroke-width="2"/>':'<rect x="-26" y="-12" width="52" height="24" rx="8" fill="#ceb795"/><path d="M-15-12V12M-4-12V12M10-12V12" stroke="#875843" stroke-width="4"/>');break;
   case "led":svg='<path class="leadwire" d="M-42 0H-15M15 0H42"/>'+(lit?'<circle r="31" fill="#eb7659" opacity=".24"/>':"")+`<path d="M-15 0L15 -15V15Z" transform="rotate(180)" fill="${lit?"#ef755e":"#f2d2ca"}" stroke="#536d79" stroke-width="2"/><path d="M15-17V17" class="partline"/><path d="M0-19l7-9m-1 5 1-5-5 2M12-18l7-9m-1 5 1-5-5 2" stroke="#bd674b" fill="none"/>`;break;
   case "ammeter":case "voltmeter":svg=lead+`<circle r="23" fill="#fffdf6" stroke="#536d79" stroke-width="2"/><text y="6" class="mark" text-anchor="middle">${p.type==="ammeter"?"A":"V"}</text>`;break;
   case "conductor":svg=lead+`<rect x="-26" y="-13" width="52" height="26" rx="3" fill="${materialOf(p).color}" stroke="#7f8990"/>`;break;
   case "coil":svg=schematic?lead+'<path class="partline" d="M-26 0q5-22 10 0t10 0t10 0t10 0t10 0"/>':`<g class="coil-visual">${coilVisual(coilState(p,result))}</g>`;break;
  }
  return `<g class="component ${selected===p.id?"selected":""}" transform="translate(${p.x} ${p.y})" data-part="${p.id}" role="button" tabindex="0" aria-label="${lab}${p.type==="switch"?(p.closed?"を切る":"を入れる"):"を選択"}" ${p.type==="switch"?`aria-pressed="${!!p.closed}"`:""}><rect class="hit" x="-38" y="-34" width="76" height="68" rx="7"/><g transform="${p.flipped?"scale(-1 1)":""}">${svg}</g><text text-anchor="middle" y="43" class="partlabel">${esc(rubyEnabled()?Ruby.decorateText(lab,"kana"):lab)}</text>${(!isSchool()||p.type==="battery"||p.type==="ammeter"||p.type==="voltmeter")?`<text text-anchor="middle" y="58" class="partvalue">${p.type==="battery"?num(p.value)+"V":p.type==="ammeter"?num(Math.abs(result.current),3)+"A":p.type==="voltmeter"?num(Math.abs(result.voltage))+"V":p.type==="resistor"?num(p.value)+"Ω":""}</text>`:""}</g>${["a","b"].map((t,i)=>`<g data-terminal="${p.id}:${t}" role="button" tabindex="0" aria-label="${lab} ${Routing.terminal(p,t).dir<0?"左":"右"}端子" transform="translate(${Routing.terminal(p,t).x} ${Routing.terminal(p,t).y})"><circle r="16" fill="transparent"/><circle r="6.5" class="terminal ${pending===p.id+":"+t?"pending":""} ${wires.some(w=>w[0]===p.id+":"+t||w[1]===p.id+":"+t)?"connected":""}"/><circle r="2.6" fill="${wires.some(w=>w[0]===p.id+":"+t||w[1]===p.id+":"+t)?"#b85e46":"#fff"}"/>${(p.type==="battery"||p.type==="led")?`<text y="-13" text-anchor="middle" class="terminal-polarity">${t==="a"?"+":"−"}</text>`:""}</g>`).join("")}`;
 }
 function palette(){return course==="g3"?["battery","bulb","switch","conductor"]:course==="g4"?["battery","bulb","motor","switch","ammeter"]:Object.keys(specs)}
 const materials=[
  {id:"aluminum",name:"アルミニウム",value:1,color:"#c6cdd1",detail:"金属"},
  {id:"iron",name:"鉄",value:1,color:"#87969e",detail:"金属"},
  {id:"copper",name:"銅",value:1,color:"#c88b65",detail:"金属"},
  {id:"wood",name:"木",value:0,color:"#c6a176",detail:"木"},
  {id:"plastic",name:"プラスチック",value:0,color:"#a0bcd4",detail:"プラスチック"},
  {id:"paper",name:"紙",value:0,color:"#f0ead8",detail:"紙"},
  {id:"glass",name:"ガラス",value:0,color:"#b6d9dd",detail:"ガラス"},
  {id:"rubber",name:"ゴム",value:0,color:"#535d64",detail:"ゴム"}
 ];
 function materialOf(p){return materials.find(m=>m.id===p.material)||materials.find(m=>m.id===(p.value?"aluminum":"wood"))}
 function materialButtons(p){return `<div class="material-picker"><h4>調べるものを選ぼう</h4><div class="material-grid">${materials.map(m=>`<button class="material-choice ${materialOf(p).id===m.id?"is-selected":""}" data-material="${m.id}" aria-pressed="${materialOf(p).id===m.id}"><span class="material-swatch" style="--sample:${m.color}" aria-hidden="true"></span><span>${m.name}</span></button>`).join("")}</div><p class="tiny">同じ回路で、いろいろなものを調べよう。</p></div>`}
 function selectMaterial(id){const p=parts.find(p=>p.id===selected&&p.type==="conductor"),m=materials.find(m=>m.id===id);if(!p||!m||materialOf(p).id===id)return;checkpoint();p.material=m.id;p.value=m.value;updateWorkspace()}
 function partLabel(p){return p.type==="conductor"?materialOf(p).name:specs[p.type].name}
 function paletteArt(type){
  const art={
   battery:'<rect x="7" y="10" width="43" height="17" rx="4" fill="#d7a64d" stroke="#947336"/><rect x="39" y="10" width="11" height="17" rx="2" fill="#657980"/><rect x="2" y="14" width="6" height="9" rx="1" fill="#bccbd0"/><path d="M15 18h8m-4-4v8M41 18h7" stroke="#fff" stroke-width="1.6"/>',
   bulb:'<rect x="13" y="28" width="30" height="7" rx="3" fill="#526d79"/><path d="M22 28c0-6-10-8-10-18a16 13 0 0 1 32 0c0 10-10 12-10 18Z" fill="#f8e7b4" stroke="#7e99a2" stroke-width="1.4"/><path d="M23 26V14l5 4 5-4v12" stroke="#ad8248" fill="none"/><rect x="21" y="25" width="14" height="6" rx="2" fill="#a9b9c0"/>',
   switch:'<rect x="7" y="25" width="42" height="8" rx="4" fill="#4e6977"/><circle cx="12" cy="23" r="4" fill="#d5af69"/><circle cx="44" cy="23" r="4" fill="#d5af69"/><path d="M12 23 44 8" stroke="#bb7147" stroke-width="4" stroke-linecap="round"/>',
   motor:'<circle cx="28" cy="18" r="16" fill="#dfe8e9" stroke="#647f8a"/><path d="M28 18c-19-12-15-19-5-11l5 11c12-19 19-15 11-5l-11 5c19 12 15 19 5 11l-5-11C16 37 9 33 17 23Z" fill="#6da6a9"/><circle cx="28" cy="18" r="3" fill="#4b6673"/>',
   conductor:'<rect x="8" y="10" width="40" height="16" rx="3" fill="#b7c7cb" stroke="#718b95"/><path d="M14 13h28" stroke="#edf4f4" stroke-width="2"/>',
   resistor:'<path d="M0 18h12m32 0h12" stroke="#758d98" stroke-width="2"/><rect x="10" y="10" width="36" height="16" rx="7" fill="#cfb58e" stroke="#9b815d"/><path d="M18 10v16m8-16v16m10-16v16" stroke="#875943" stroke-width="3"/>',
   led:'<path d="M18 23V13a10 10 0 0 1 20 0v10Z" fill="#e98b79" stroke="#a75b4d"/><path d="M15 23h26m-18 1v13m10-13v10" stroke="#647f8a" stroke-width="2"/>',
   ammeter:'<rect x="8" y="2" width="40" height="32" rx="4" fill="#f6faf8" stroke="#647f8a"/><path d="M15 19a14 14 0 0 1 26 0M28 19l7-10" fill="none" stroke="#536c77" stroke-width="1.6"/><text x="28" y="29" text-anchor="middle" font-size="11" fill="#385664">A</text>',
   voltmeter:'<rect x="8" y="2" width="40" height="32" rx="4" fill="#f6faf8" stroke="#647f8a"/><path d="M15 19a14 14 0 0 1 26 0M28 19l7-10" fill="none" stroke="#536c77" stroke-width="1.6"/><text x="28" y="29" text-anchor="middle" font-size="11" fill="#385664">V</text>',
   coil:'<path d="M2 18h8m36 0h8" stroke="#657980" stroke-width="2"/><rect x="9" y="13" width="38" height="10" rx="2" fill="#899da6"/><g fill="none" stroke="#b67d42" stroke-width="2.5"><ellipse cx="15" cy="18" rx="4" ry="13"/><ellipse cx="22" cy="18" rx="4" ry="13"/><ellipse cx="29" cy="18" rx="4" ry="13"/><ellipse cx="36" cy="18" rx="4" ry="13"/><ellipse cx="43" cy="18" rx="4" ry="13"/></g>'
  };
  return `<svg class="palette-art" viewBox="0 0 56 38" aria-hidden="true" focusable="false">${art[type]||""}</svg>`;
 }
 function boardMeasurements(results){
  const batteries=parts.filter(p=>p.type==="battery");
  const loads=parts.filter(p=>p.type==="bulb"||p.type==="motor");
  if(!loads.length)return "";
  const connection=batteries.length===2?batteryConnection(...batteries):null;
  const label=connection==="series"?"直列つなぎ":connection==="parallel"?"並列つなぎ":"";
  const note=connection==="series"?"電池の電圧が足し合わさり、つながった部品にかかる電圧が大きくなるよ。"
   :connection==="parallel"&&batteries[0].value===batteries[1].value?"同じ電池なら電圧はほぼ1個分。部品に流れる電流を2個の電池で分けて送るよ。":"";
  const reading=(p,heading)=>{
   const r=results[p.id],effect=loadReading(p.type,r);
   return `<div class="board-reading" data-reading="${p.id}"><dt>${heading}</dt><dd><span>電圧 <b>${num(Math.abs(r.voltage))} V</b></span><span>電流 <b>${num(Math.abs(r.current),3)} A</b></span>${effect?`<small>${effect}</small>`:""}</dd></div>`;
  };
  return `<section class="board-measurements"><h3>回路の測定${label?` <span class="battery-connection">${label}</span>`:""}</h3><dl>${batteries.map((p,i)=>reading(p,`電池 ${i+1}`)).join("")}${loads.map(p=>reading(p,partLabel(p))).join("")}</dl>${note?`<p class="tiny">${note}</p>`:""}</section>`;
 }
 function polarityReadings(results){
  const coil=parts.find(p=>p.id==="c"&&p.type==="coil");
  if(!coil)return "<span>コイルを置こう</span>";
  const state=coilState(coil,results[coil.id]);
  const poles=state.current>0?"左がN・右がS":"左がS・右がN";
  const objects=state.object==="nail"?"くぎ":"クリップ";
  return `<span>電流 <strong>${num(Math.abs(state.current),3)} A</strong></span>
   <span>${state.energized?poles:"電磁石は停止中"}</span>
   ${state.object==="none"?"":`<span>${objects} <strong>${state.count} / 4個</strong></span>`}`;
 }
 function polarityPanel(results){
  const switchPart=parts.find(p=>p.id==="s"),battery=parts.find(p=>p.id==="b");
  return `<div class="polarity-panel">
   <div class="polarity-controls">
    <button class="primary" data-action="toggle-switch" data-target="s" data-keep="polarity-switch" ${switchPart?"":"disabled"}>スイッチを${switchPart?.closed?"切る":"入れる"}</button>
    <button class="secondary" data-action="flip" data-target="b" data-keep="polarity-battery" ${battery?"":"disabled"}>電池の向きを反転</button>
   </div>
   <div class="polarity-readings" id="polarity-readings" aria-live="polite">${polarityReadings(results)}</div>
  </div>`;
 }
 function boardHTML(){
  const result=Circuit.solve(parts,wires), p=parts.find(x=>x.id===selected), r=p&&result.results[p.id];
  const wireSvg=wires.map(wireSvgFor).join("");
  const activeWire=wireSelected!==null&&wires[wireSelected];
  const style=activeWire?.[2]?.style||wireStyle;
  const blocked=wires.some(w=>wireGeometry(w)?.fallback);
  return `<div class="circuit-layout"><aside class="circuit-sidebar" aria-label="回路の操作パネル"><div class="sidebar-header"><strong>実験道具</strong><span>TOOLBOX</span></div><section class="tool-section palette-section"><div class="tool-title"><h3>部品を追加</h3><span class="tiny">＋</span></div><div class="parts palette-grid">${palette().map(t=>`<button class="palette-tile" data-add="${t}" aria-label="${specs[t].name}を追加">${paletteArt(t)}<span>${specs[t].name}</span></button>`).join("")}</div><p class="tiny palette-help">部品をボードへ引っぱろう。押すだけでも置けるよ。</p></section><div class="inspector tool-section">${p?`<h3>選んだ部品</h3><div class="selected-part-heading">${paletteArt(p.type)}<strong>${esc(partLabel(p))}</strong></div>${p.type==="switch"?`<button class="primary" data-action="toggle-switch">${p.closed?"入 → 切":"切 → 入"}</button>`:p.type==="conductor"?`${materialButtons(p)}`:p.type==="coil"?coilControls(p,r):specs[p.type].unit&&!((course==="g3"||course==="g4")&&p.type!=="battery")?`<label>${specs[p.type].unit==="Ω"?"抵抗値":p.type==="led"?"順方向電圧":"電池の起電力"} <output>${p.value} ${specs[p.type].unit}</output><input id="partvalue" type="range" min="${isSchool()&&p.type==="battery"?1.5:specs[p.type].min}" max="${isSchool()&&p.type==="battery"?1.5:specs[p.type].max}" step="${p.type==="battery"?.5:p.type==="led"?.1:1}" value="${p.value}"></label>`:""}${!isSchool()||course==="g4"||p.type==="ammeter"||p.type==="voltmeter"?`<div class="measure"><span>電圧 <b>${num(r.voltage)} V</b></span><span>電流 <b>${num(r.current,3)} A</b></span><span>電力 <b>${num(r.power,3)} W</b></span></div>`:`<p>${loadReading(p.type,r)||"部品を選択中"}</p>`}<div class="actions"><button class="secondary move-button ${boardMode==="move"?"move-active":""}" data-action="move" aria-pressed="${boardMode==="move"}">${boardMode==="move"?"移動をやめる":"部品を移動"}</button>${["battery","led"].includes(p.type)?'<button class="secondary" data-action="flip">＋／− の向きを反転</button>':""}<button class="danger" data-action="delete">取り外す</button></div>`:'<h3>選んだ部品</h3><p class="empty-selection">ボード上の部品を押すと、ここで設定できるよ。</p>'}</div><section class="tool-section wire-section"><div class="wire-controls"><h3>電線の形</h3><div class="seg" aria-label="電線の形"><button data-wire-style="line" class="${style==="line"?"active":""}"><svg viewBox="0 0 34 20" aria-hidden="true"><path d="M3 16L31 4"/></svg><span>直線・斜め</span></button><button data-wire-style="corner" class="${style==="corner"?"active":""}"><svg viewBox="0 0 34 20" aria-hidden="true"><path d="M3 4H17V16H31"/></svg><span>折れ線</span></button><button data-wire-style="curve" class="${style==="curve"?"active":""}"><svg viewBox="0 0 34 20" aria-hidden="true"><path d="M3 4C19 4 15 16 31 16"/></svg><span>曲線</span></button></div>${activeWire?`<button class="secondary" data-action="wire-bend">${wireEditing?"曲げ点の追加を終了":"＋ 曲げ点を追加"}</button><button class="secondary" data-action="wire-straight">曲げ点を消す</button><button class="danger" data-action="wire-delete">電線を外す</button>`:""}</div></section><details class="tool-section part-list"><summary>置いた部品（${parts.length}）</summary><div class="placed-list">${parts.map((item,i)=>`<button class="placed-button ${selected===item.id?"is-selected":""}" data-part="${item.id}" aria-pressed="${selected===item.id}">${paletteArt(item.type)}<span>${i+1}. ${esc(partLabel(item))}</span></button>`).join("")||'<p class="tiny">まだ部品がないよ。</p>'}</div></details><details class="tool-section wire-list"><summary>つないだ電線（${wires.length}）</summary><div class="placed-list">${wires.map((w,i)=>`<button class="placed-button ${wireSelected===i?"is-selected":""}" data-wire-pick="${i}" aria-pressed="${wireSelected===i}">⌁ <span>電線 ${i+1}</span></button>`).join("")||'<p class="tiny">まだ電線がないよ。</p>'}</div></details><section class="tool-section board-commands"><h3>操作</h3><div class="board-tools"><div class="seg"><button data-action="real" class="${!schematic?"active":""}">実物</button><button data-action="schematic" class="${schematic?"active":""}">回路図</button></div><button class="secondary" data-action="undo" ${undoStack.length?"":"disabled"}>↶ 戻す</button><button class="secondary" data-action="reset">最初から</button><button class="secondary" data-action="save">📒 保存</button></div></section></aside><div class="circuit-main"><div class="circuit-stage-title"><h2>回路実験ボード</h2><span class="tiny">${schematic?"回路図":"実物"}</span></div>${lesson.id==="5-3"?polarityPanel(result.results):""}<p class="guide" role="status">${pending?"空いている場所を押すと曲げ点ができるよ。最後に接続先の端子を選ぼう。":wireEditing?"電線を通したい場所を押して曲げ点を追加しよう。":boardMode==="move"?"部品の影を置きたい場所に動かして、押すと移動できるよ。":activeWire?"電線をもう一度押すと外す確認ができるよ。曲げたいときはドラッグしよう。":"端子（青い丸）を引っぱって、別の端子につなごう。2つの端子を順に押してもつながるよ。"} </p><p id="move-status" class="move-status" ${boardMode==="move"?"":"hidden"}>${movePreview&&!movePreview.valid?"ほかの部品と重なっているよ。":"置きたい場所に動かそう。"}</p><div class="board"><svg id="circuit" class="${boardMode==="move"?"is-moving ":""}${lesson.id==="5-3"?"polarity-board":""}" viewBox="0 0 480 310" aria-label="回路実験ボード"><defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#bdcdd0" opacity=".45"/></pattern></defs><rect width="480" height="310" fill="url(#grid)" data-board-bg="1"/>${wireSvg}${pendingPath()}${lesson.id==="5-3"?`<g id="polarity-compass">${polarCompass(parts,result.results)}</g>`:""}${parts.map(p=>`<g class="part-instance ${boardMode==="move"&&selected===p.id?"is-moving-part":""}" data-part-instance="${p.id}">${shape(p,result.results[p.id])}</g>`).join("")}<g id="terminal-drag-layer" pointer-events="none"></g><g id="palette-ghost-layer" pointer-events="none"></g><g id="move-ghost-layer" pointer-events="none">${boardMode==="move"?ghostMarkup(movePreview,result):""}</g></svg></div><p id="palette-drop-status" class="palette-drop-status" role="status" hidden></p><div id="palette-drag-preview" class="palette-drag-preview" aria-hidden="true" hidden></div>${quickBoardControls()}<div class="board-status">${blocked?'<p class="warning">配線が部品と重なっています。部品や曲げ点を移動してください。</p>':""}${result.warning?`<p class="warning" role="alert">${esc(result.warning)}</p>`:`<p class="tiny">${parts.length} 部品 / ${wires.length} 本の電線　${schematic?"回路図モード":"実物風モード"}</p>`}</div>${diagnosisHTML(result)}${course==="g4"||course==="free"?boardMeasurements(result.results):""}${course==="mid"&&lesson.id==="m-1"?ohmGraph(result):""}<details><summary>実験モデルと安全について</summary><p>電池は内部抵抗0.15Ω、導線は理想導線。豆電球・モーターは固定抵抗の簡易モデルです。明るさは豆電球の電力、回転の速さはモーターの電圧をもとに表示します。LEDは簡易ダイオードです。選んだ部品の電流の正負は、端子aから端子bへ流れる向きを基準にします。電池の並列は同じ電池のみ。実物でショートや過負荷を起こさないでください。</p></details></div>${wireConfirmHTML()}</div>`;
 }
 function ohmGraph(result){
  const r=parts.find(p=>p.type==="resistor");if(!r)return "";const v=Math.abs(result.results[r.id].voltage),i=Math.abs(result.results[r.id].current),max=Math.max(.6,12/r.value);
  const X=x=>36+Math.min(x,12)/12*310,Y=y=>150-Math.min(y,max)/max*118;
  return `<section class="graph-panel"><h3>電圧と電流の関係（抵抗器）</h3><svg viewBox="0 0 370 184" class="graph"><path d="M36 15V150H346" class="axis"/><path d="M36 150L346 ${Y(12/r.value)}" stroke="#287a99" stroke-width="3"/><circle cx="${X(v)}" cy="${Y(i)}" r="6" fill="#e3a64b"/><text x="36" y="12">電流 A</text><text x="302" y="178">電圧 V</text><text x="5" y="33">${num(max,2)}</text><text x="30" y="164">0</text><text x="333" y="164">12</text></svg><p>現在：${num(v)}V、${num(i,3)}A　I = V ÷ R</p></section>`;
 }
 function showInspector(){const panel=$("#workspace")?.querySelector?.(".circuit-sidebar"),ins=panel?.querySelector?.(".inspector");if(!panel||!ins||!panel.clientHeight||panel.scrollHeight<=panel.clientHeight)return;const p=panel.getBoundingClientRect(),r=ins.getBoundingClientRect();if(r.top<p.top+8||r.top>p.bottom-100)panel.scrollTop+=r.top-p.top-10}
 function polarityMovingParts(){
  return [...app.querySelectorAll("#circuit .compass-needle, #circuit [data-part='c'] .magnetic-object")];
 }
 function capturePolarityMotion(){
  if(lesson.id!=="5-3"||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return [];
  return polarityMovingParts().map(node=>getComputedStyle(node).transform);
 }
 function animatePolarityMotion(before){
  if(!before.length)return;
  const moving=polarityMovingParts();
  if(moving.length!==before.length)return;
  moving.forEach((node,i)=>{
   const transform=getComputedStyle(node).transform;
   if(transform!==before[i])node.animate([{transform:before[i]},{transform}],{duration:280,easing:"ease-out"});
  });
 }
 function updateWorkspace(){
  const node=$("#workspace");
  if(!node)return;
  const focus=document.activeElement?.dataset?.keep;
  const before=capturePolarityMotion();
  const panel=node.querySelector(".circuit-sidebar"),scroll=panel?.scrollTop||0;
  const openLists=[...panel?.querySelectorAll("details[open]")??[]].map(d=>d.classList.contains("part-list")?"part-list":"wire-list");
  node.innerHTML=annotate(lesson.kind==="board"?boardHTML():lesson.kind==="lab"?labHTML():programHTML());DenkiVisual.hydrate(node);
  const next=node.querySelector(".circuit-sidebar");
  if(next){
   for(const name of openLists){const el=next.querySelector("."+name);if(el)el.open=true}
   next.scrollTop=scroll;
  }
  if(focus)node.querySelector(`[data-keep="${focus}"]`)?.focus({preventScroll:true});
  animatePolarityMotion(before);
  if(lesson.kind==="program")updateProgram();
  refreshMissionGoal();
 }
 function connected(a,b){const stack=[a],seen=new Set();while(stack.length){const x=stack.pop();if(x===b)return true;if(seen.has(x))continue;seen.add(x);for(const [s,t] of wires){if(s===x)stack.push(t);if(t===x)stack.push(s)}}return false}
 function across(a,b){return connected(a+":a",b+":a")&&connected(a+":b",b+":b")||connected(a+":a",b+":b")&&connected(a+":b",b+":a")}
 function batteryConnection(first,second){
  const a=first.id+":a",b=first.id+":b",c=second.id+":a",d=second.id+":b";
  if(connected(a,b)||connected(c,d))return null;
  const positive=connected(a,c),negative=connected(b,d),forward=connected(a,d),backward=connected(b,c);
  if(positive&&negative)return "parallel";
  if(forward!==backward)return "series";
  return null;
 }
 function batteryGoal(goal,results){
  const first=parts.find(p=>p.id==="b"&&p.type==="battery"),second=parts.find(p=>p.id==="b2"&&p.type==="battery");
  const load=parts.find(p=>p.id===goal.id&&p.type==="bulb");
  if(!first||!second||!load)return false;
  if(batteryConnection(first,second)!==goal.type)return false;
  const voltage=Math.abs(results[load.id].voltage),current=Math.abs(results[load.id].current);
  const firstSupply=-results[first.id].current,secondSupply=-results[second.id].current;
  if(current<goal.min||firstSupply<=.01||secondSupply<=.01)return false;
  if(goal.type==="series"){
   return voltage>Math.max(first.value,second.value)&&Math.abs(firstSupply-current)<.003&&Math.abs(secondSupply-current)<.003;
  }
  return across(first.id,load.id)&&first.value===second.value&&Math.abs(voltage-first.value)<.1;
 }
 function boardGoal(solved=Circuit.solve(parts,wires)){
  const {results,warning}=solved,g=lesson.goal;if(!g||warning)return false;
  const i=id=>Math.abs(results[id]?.current??0),v=id=>Math.abs(results[id]?.voltage??0),near=(a,b,d=.01)=>Math.abs(a-b)<d;
  const R=parts.find(p=>p.id==="r"),S=parts.find(p=>p.id==="r2");
  switch(g.type){
   case "current":return i(g.id)>=g.min;
   case "off":return !!results[g.id]&&i(g.id)<=g.max&&parts.find(p=>p.id===g.part)?.value===g.value;
   case "reverse":return (results[g.id]?.current??0)<-.05;
   case "target":return near(i(g.id),g.target,g.tolerance);
   case "series":case "parallel":return batteryGoal(g,results);
   case "seriesMeter":{const load=results.r?"r":"l";return i("a")>.01&&near(i("a"),i(load),.001)&&!across("a",load)}
   case "voltageMeter":return across("r","v")&&v("v")>1&&near(v("r"),v("v"),.01)&&i("r")>.01;
   case "seriesRes":return i("r")>.01&&near(i("r"),i("r2"),.001)&&near(i("r"),.2,.015)&&!across("r","r2")&&R?.value===10&&S?.value===20;
   case "parallelRes":return across("b","r")&&across("b","r2")&&i("r")>.01&&near(i("r"),i("r2"),.001)&&R?.value===20&&S?.value===20;
   case "kirchhoff":return across("b","r")&&across("b","r2")&&i("r")>.01&&i("r2")>.01&&near(i("b"),i("r")+i("r2"),.001)&&R?.value===10&&S?.value===20;
  }return false;
 }
 // Stable physical axes across trials and markers calculated from the active model.
 function labGraphView(id,s,z){
  if(id==="charge")return {yMin:0,yMax:3,marker:{x:s.t,y:z.value,label:"現在の電圧"}};
  if(id==="ac")return {yMin:-10,yMax:10};
  if(id==="rc")return {yMin:0,yMax:5,marker:{x:z.value,y:5*(1-Math.exp(-1)),label:"時定数 τ"}};
  if(id==="rlc")return {yMin:0,yMax:1,marker:{x:s.f,y:z.value,label:"現在の電流"}};
  return {};
 }
 function graph(g,view={}){
  const pts=g.points,xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=view.yMin??Math.min(0,...ys),maxY=view.yMax??Math.max(.0001,...ys),X=x=>60+(x-minX)/(maxX-minX||1)*440,Y=y=>224-(y-minY)/(maxY-minY||1)*192;
  const m=view.marker,show=!!m&&m.x>=minX&&m.x<=maxX&&m.y>=minY&&m.y<=maxY;
  const marker=show?`<g class="lab-graph-marker" data-marker-x="${m.x}" data-marker-y="${m.y}"><path d="M${X(m.x)} 224V${Y(m.y)}H60" stroke="#a46c32" stroke-width="1.6" stroke-dasharray="4 4" fill="none"/><circle cx="${X(m.x)}" cy="${Y(m.y)}" r="5.5" fill="#ba793b" stroke="white" stroke-width="1.5"/></g>`:"";
  return `<div class="graph-panel dv-full-graph" data-graph-y-min="${minY}" data-graph-y-max="${maxY}"><h3>${esc(g.label)}</h3><svg class="graph dv-chart" viewBox="0 0 530 270" role="img" aria-label="${esc(g.label+"："+g.x+" と "+g.y+(show?"、"+m.label+" "+num(m.x,3)+" / "+num(m.y,3):""))}"><rect x="60" y="32" width="440" height="192" rx="4" fill="#fff"/>${[0,.25,.5,.75,1].map(t=>{const y=minY+(maxY-minY)*t,x=minX+(maxX-minX)*t;return `<path d="M60 ${Y(y)}H500M${X(x)} 32V224" class="dv-gridline"/><text x="49" y="${Y(y)+5}" text-anchor="end">${num(y,3)}</text><text x="${X(x)}" y="245" text-anchor="middle">${num(x,2)}</text>`}).join("")}<path d="M60 32V224H500M60 ${Y(0)}H500" class="dv-axis"/><path d="${pts.map(([x,y],i)=>`${i?"L":"M"}${X(x)} ${Y(y)}`).join(" ")}" class="dv-plot"/>${marker}<text x="10" y="18">${esc(kana(g.y))}</text><text x="500" y="263" text-anchor="end">${esc(kana(g.x))}</text></svg>${show?`<p class="lab-graph-key"><span aria-hidden="true">●</span> ${esc(m.label)}：${num(m.x,3)}（${esc(g.x)}） / ${num(m.y,3)}（${esc(g.y)}）</p>`:""}</div>`;
 }
 function labArt(kind,z,clipCount){
  const s=labState,ratio=Math.max(0,Math.min(1,z.ratio??0));let body="";
  if(kind==="coil"||kind==="transformer"){
   const turns=Math.round(4+Math.min(10,(s.n??s.n1??100)/20)),rev=(s.i??s.speed??1)<0;
   body=`<rect x="85" y="80" width="230" height="25" rx="6" fill="#788a94"/><rect x="85" y="80" width="35" height="25" fill="${rev?"#5698bb":"#c66f5d"}"/><rect x="280" y="80" width="35" height="25" fill="${rev?"#c66f5d":"#5698bb"}"/><text x="102" y="98" fill="white" text-anchor="middle">${rev?"S":"N"}</text><text x="298" y="98" fill="white" text-anchor="middle">${rev?"N":"S"}</text>${Array.from({length:turns},(_,i)=>`<ellipse cx="${130+i*140/Math.max(1,turns-1)}" cy="92" rx="11" ry="40" stroke="#b78548" stroke-width="4" fill="none"/>`).join("")}${[0,1,2].map(i=>`<path d="M100 82Q200 ${18-i*12} 300 82M100 104Q200 ${163+i*10} 300 104" fill="none" stroke="#5d9bad" opacity="${.2+ratio*.6}" stroke-width="1.5"/>`).join("")}`;
   if(clipCount!==null){body+=Array.from({length:4},(_,i)=>{const x=[95,305,112,288][i],attached=i<clipCount,dy=attached?-35:0;return `<g transform="translate(${x} 152)"><g class="magnetic-object ${attached?"is-attached":""}" style="--pull-y:${dy}px"><g transform="scale(1.65)">${ironObject("clip")}</g></g></g>`}).join("")}
  }else if(kind==="generator"){body=`<g transform="translate(200 95)"><circle r="54" fill="#e3e9e6" stroke="#718c98" stroke-width="3"/><g class="${ratio>0?"spin":""}" style="animation-duration:${Math.max(.25,2/(ratio+.1))}s"><path d="M0 0H57V-25" fill="none" stroke="#486777" stroke-width="8" stroke-linecap="round"/><circle cx="57" cy="-25" r="9" fill="#d4a24c"/><circle r="10" fill="#486777"/></g></g>`}
  else if(kind==="solar"){body=`<circle cx="75" cy="48" r="${18+ratio*13}" fill="#edbd5e"/>${[0,1,2,3].map(i=>`<path d="M${95+i*28} 62l60 64" stroke="#e1b14c" opacity="${.2+ratio*.7}" stroke-width="3" stroke-dasharray="6 4"/>`).join("")}<g transform="translate(180 70) skewX(-17)"><rect width="140" height="80" rx="4" fill="#315a7e"/>${[1,2,3].map(i=>`<path d="M${35*i} 0V80M0 ${20*i}H140" stroke="#9db8c6"/>`).join("")}</g>`}
  else if(kind==="charges"){const d=65+(s.d??20)*2.1,q1=s.q1,q2=s.q2;body=`<circle cx="${200-d/2}" cy="92" r="25" fill="${q1>=0?"#cb7462":"#588eae"}"/><circle cx="${200+d/2}" cy="92" r="25" fill="${q2>=0?"#cb7462":"#588eae"}"/><text x="${200-d/2}" y="98" text-anchor="middle" fill="white" font-size="20">${q1>0?"+":q1<0?"−":"0"}</text><text x="${200+d/2}" y="98" text-anchor="middle" fill="white" font-size="20">${q2>0?"+":q2<0?"−":"0"}</text><text x="200" y="152" text-anchor="middle" fill="#4a626e">${esc(z.extra)}</text>`}
  else if(kind==="field"||kind==="capacitor"){const d=45+Math.min(100,(s.d??5)*9);body=`<rect x="${200-d/2-12}" y="32" width="12" height="116" fill="#c67a6d"/><rect x="${200+d/2}" y="32" width="12" height="116" fill="#5a93b5"/>${[45,65,85,105,125].map(y=>`<text x="${200-d/2-6}" y="${y+4}" fill="white" text-anchor="middle">+</text><text x="${200+d/2+6}" y="${y+4}" fill="white" text-anchor="middle">−</text><path d="M${200-d/2+5} ${y}H${200+d/2-5}l-8-4m8 4-8 4" fill="none" stroke="#d49d55" opacity="${.35+ratio*.65}"/>`).join("")}`}
  else if(kind==="magnet"){body=`<circle cx="200" cy="92" r="16" fill="#9babb0"/><circle cx="200" cy="92" r="5" fill="#354c5a"/>${[30,49,68].map(r=>`<circle cx="200" cy="92" r="${r}" stroke="#4b92ab" stroke-width="2" opacity="${.3+ratio*.6}" fill="none"/><path d="M${200+r} 92l-5 8m5-8 5 8" stroke="#4b92ab" fill="none"/>`).join("")}<text x="200" y="177" text-anchor="middle" font-size="12" fill="#486877">電流：手前向き（⊙）</text>`}
  else if(kind==="energy"){body=`<rect x="100" y="70" width="185" height="50" rx="8" stroke="#5c7680" stroke-width="3" fill="none"/><rect x="285" y="83" width="10" height="24" rx="2" fill="#5c7680"/><rect x="108" y="78" width="${169*ratio}" height="34" rx="4" fill="#e6b15c"/><text x="192" y="101" text-anchor="middle" font-weight="bold" fill="#344b57">ENERGY</text>`}
  return body?`<svg class="lab-art" viewBox="0 0 400 180" aria-label="実験の模式図">${body}</svg>`:"";
 }
 // Touch-first controls: use the exact existing experiment state for buttons and sliders.
 const labPresetValues={
  coil:{n:[40,100,160,200]},coilCurrent:{i:[.1,.2,.5,1]},generator:{rpm:[0,60,120,180]},solar:{sun:[0,25,75,100]},
  charge:{t:[0,2,6,10],mode:[0,1]},energy:{energy:[1,3,6,10]},power:{v:[1,3,6,12],i:[.1,.5,1,2],t:[1,10,30,60]},
  magnet:{i:[.1,1,2,5],d:[1,2,5,10]},induction:{speed:[-10,-5,0,5,10]},ac:{f:[0,1,3,10],v:[1,5,10]},
  coulomb:{q1:[-5,-1,0,1,5],q2:[-5,-1,0,1,5],d:[5,10,20,50]},field:{v:[1,20,50,100],d:[1,2,5,10]},
  capacitor:{s:[10,30,60,100],d:[1,2,5,10]},rc:{r:[1,2,5,10],cap:[100,200,500,1000]},
  rlc:{f:[10,30,50,100,200],r:[5,10,25,50]},transformer:{n1:[100,200,300,500],n2:[100,200,400,1000]},
  lorentz:{v:[1,2,5,10],b:[.1,.5,1,2],angle:[0,30,60,90]}
 };
 function labSnap(c,value){
  if(!c||typeof value!=="number"||!Number.isFinite(value))return null;
  const n=Math.max(0,Math.min(Math.round((c.max-c.min)/c.step),Math.round((value-c.min)/c.step)));
  return +(c.min+n*c.step).toFixed(8);
 }
 function labPresets(experiment,c){
  return [...new Set((labPresetValues[experiment]?.[c.key]??[c.min,(c.min+c.max)/2,c.max]).map(v=>labSnap(c,v)).filter(v=>v!==null))];
 }
 function labChoiceLabel(experiment,c,v){
  if(c.key==="mode")return v?"放電":"充電";
  if(experiment==="induction"&&c.key==="speed")return v===0?"止める":v<0?"逆向き "+Math.abs(v):"正向き "+v;
  if(experiment==="ac"&&c.key==="f"&&v===0)return "直流";
  if(experiment==="generator"&&v===0)return "止める";
  if(experiment==="solar"&&v===0)return "光なし";
  return String(v)+(c.unit?" "+c.unit:"");
 }
 function labControlHTML(c){
  const experiment=lesson.experiment,value=labState[c.key],binary=c.key==="mode";
  const title=c.key==="t"&&experiment==="charge"?"時間":c.label;
  const options=labPresets(experiment,c).map(v=>`<button type="button" data-action="lab-preset" data-target="${c.key}:${v}" data-lab-choice="${c.key}" data-lab-value="${v}" aria-pressed="${v===value}">${esc(labChoiceLabel(experiment,c,v))}</button>`).join("");
  const stepButton=(dir,symbol)=>`<button type="button" class="lab-step" data-action="lab-step" data-target="${c.key}:${dir}" aria-label="${esc(title)}を${dir<0?"小さく":"大きく"}する" data-lab-step="${c.key}" data-lab-dir="${dir}" ${dir<0?value<=c.min?"disabled":"":value>=c.max?"disabled":""}>${symbol}</button>`;
  return `<section class="lab-control-card" data-lab-control="${c.key}"><div class="lab-control-head"><label ${binary?"":'for="lab-range-'+c.key+'"'}>${esc(title)}</label><output id="out-${c.key}">${esc(binary?labChoiceLabel(experiment,c,value):String(value)+(c.unit?" "+c.unit:""))}</output></div><div class="lab-choices" role="group" aria-label="${esc(title)}の条件を選ぶ">${options}</div>${binary?"":`<div class="lab-fine-control">${stepButton(-1,"−")}<input type="range" id="lab-range-${c.key}" data-lab="${c.key}" min="${c.min}" max="${c.max}" step="${c.step}" value="${value}">${stepButton(1,"＋")}</div>`}</section>`;
 }
 function applyLabValue(key,raw){
  if(lesson?.kind!=="lab")return;
  const ex=Experiments[lesson.experiment],c=ex.controls.find(c=>c.key===key),value=labSnap(c,raw);
  if(value===null)return;
  if(lesson.experiment==="charge"&&chargeClock&&!chargeTicking)stopChargeClock();
  if(labState[key]===value)return;
  if(lesson.experiment==="energy")resetLampTrial(false);
  labState[key]=value;
  const out=$("#out-"+key),range=$("#lab-range-"+key),card=app.querySelector('[data-lab-control="'+key+'"]');
  if(out)out.innerHTML=rubyText(key==="mode"?labChoiceLabel(lesson.experiment,c,value):String(value)+(c.unit?" "+c.unit:""));
  if(range)range.value=String(value);
  card?.querySelectorAll("[data-lab-choice]").forEach(el=>el.setAttribute("aria-pressed",String(Number(el.dataset.labValue)===value)));
  card?.querySelectorAll("[data-lab-step]").forEach(el=>{el.disabled=Number(el.dataset.labDir)<0?value<=c.min:value>=c.max});
  const result=$("#lab-result");if(result){result.innerHTML=annotate(labResult(ex,ex.calc(labState)));DenkiVisual.hydrate(result)}
  paintApparatus();paintChargePanel();paintCranePanel();paintLampPanel();syncLabSupport();refreshMissionGoal();
 }
 function labButtonAction(name,target){
  if(lesson?.kind!=="lab")return;
  const [key,raw,...rest]=String(target).split(":");
  if(rest.length||raw===undefined||raw.trim()==="")return;
  const c=Experiments[lesson.experiment].controls.find(c=>c.key===key),v=Number(raw);
  if(!c||!Number.isFinite(v))return;
  if(name==="lab-preset"&&labPresets(lesson.experiment,c).includes(v))applyLabValue(key,v);
  if(name==="lab-step"&&c.key!=="mode"&&[-1,1].includes(v))applyLabValue(key,labState[key]+v*c.step);
 }
 // Direct manipulation of the apparatus; gestures set conditions in the existing lab model.
 const directLabKinds=["generator","induction","solar"];
 function apparatusValue(kind,delta,elapsed){
  if(!Number.isFinite(delta)||!Number.isFinite(elapsed)||elapsed<=0)return null;
  if(kind==="generator")return labSnap(Experiments.generator.controls[0],Math.abs(delta)/(2*Math.PI)*60000/elapsed);
  if(kind==="induction")return labSnap(Experiments.induction.controls[0],delta/elapsed*50);
  return null;
 }
 function apparatusSolar(x){return labSnap(Experiments.solar.controls[0],(x-40)/240*100)}
 function angleDelta(a,b){return Math.atan2(Math.sin(b-a),Math.cos(b-a))}
 function directLabMarkup(kind){
  if(!directLabKinds.includes(kind))return "";
  const generator=kind==="generator",solar=kind==="solar",key=generator?"rpm":solar?"sun":"speed",value=labState[key];
  const title=generator?"ハンドルを回そう":solar?"光を強くしてみよう":"磁石を動かそう";
  const instruction=generator?"つまみを円に沿って回す":solar?"光のつまみを左右に動かす":"磁石を左右に動かす";
  const body=generator?`<rect x="24" y="31" width="174" height="114" rx="13" fill="#dbe7e9" stroke="#718b96" stroke-width="2"/><rect x="38" y="44" width="146" height="88" rx="10" fill="#f9fbfa"/><circle cx="111" cy="88" r="47" stroke="#93aab2" fill="#edf4f3" stroke-width="2" stroke-dasharray="4 4"/><g id="lab-crank" transform="rotate(${apparatusPose.angle*180/Math.PI} 111 88)"><path d="M111 88H158" stroke="#547886" stroke-width="10" stroke-linecap="round"/><circle cx="111" cy="88" r="9" fill="#587b89"/><circle cx="158" cy="88" r="26" fill="#dcecee" stroke="#438599" stroke-width="2" data-apparatus-drag="1"/><circle cx="158" cy="88" r="13" fill="#dfa650" stroke="#a77537" stroke-width="2" pointer-events="none"/></g><path d="M204 67H282V121H204" fill="none" stroke="#7898a5" stroke-width="2" stroke-dasharray="5 4"/><circle cx="265" cy="94" r="23" fill="#fff" stroke="#7d9aa5" stroke-width="2"/><text x="265" y="99" text-anchor="middle" font-size="16" fill="#315466" font-weight="bold">V</text><text x="111" y="167" text-anchor="middle" font-size="13" fill="#315466">回す</text>`:solar?`<g id="lab-light-beam" fill="#e8b44b" opacity="${value/100}"><path d="M139 37H181L238 121H82Z"/><circle cx="160" cy="28" r="13"/></g><rect x="83" y="98" width="154" height="38" rx="5" fill="#2f6881" stroke="#214b61" stroke-width="2"/><g stroke="#a6c5d2" stroke-width="1.4">${[113,144,175,206].map(x=>'<path d="M'+x+' 99V135"/>').join("")}<path d="M83 117H237"/></g><path d="M40 157H280" stroke="#91a9b2" stroke-width="6" stroke-linecap="round"/><rect x="15" y="137" width="290" height="40" fill="transparent" data-apparatus-drag="1"/><g id="lab-sun-knob" transform="translate(${40+value*2.4} 157)" data-apparatus-drag="1"><circle r="20" fill="#fff1c4" stroke="#b98532" stroke-width="2"/><circle r="8" fill="#dda544"/><path d="M0-14V-11M0 11V14M-14 0H-11M11 0H14" stroke="#b98532" stroke-width="2"/></g>`:`<path d="M36 89H191" fill="none" stroke="#9fb5bd" stroke-width="3" stroke-dasharray="5 5"/><g transform="translate(250 88)"><rect x="-39" y="-26" width="78" height="52" rx="6" fill="#ecf3f3" stroke="#7d9aa5"/>${Array.from({length:8},(_,i)=>'<ellipse cx="'+(-31+i*9)+'" rx="6" ry="34" fill="none" stroke="#b47a43" stroke-width="3"/>').join("")}</g><g id="lab-magnet-handle" transform="translate(${apparatusPose.magnetX} 88)" data-apparatus-drag="1"><rect x="-48" y="-29" width="96" height="58" rx="9" fill="#e8f1f1" stroke="#88a8b1"/><rect x="-42" y="-20" width="42" height="40" rx="4" fill="#5286ad"/><rect x="0" y="-20" width="42" height="40" rx="4" fill="#c66d5b"/><g fill="#fff" font-size="19" font-weight="bold" text-anchor="middle"><text x="-21" y="7">S</text><text x="21" y="7">N</text></g></g><text x="250" y="153" text-anchor="middle" font-size="13" fill="#315466">コイル</text><path d="M53 39H167M53 39l9-6m-9 6 9 6M167 39l-9-6m9 6-9 6" fill="none" stroke="#42899d" stroke-width="2.5" stroke-linecap="round"/>`;
  const z=Experiments[kind].calc(labState);
  return `<section class="lab-apparatus" id="lab-apparatus" data-apparatus="${kind}"><div class="lab-apparatus-heading"><h3>${title}</h3><p>${instruction}</p></div><div class="lab-apparatus-body"><svg id="lab-apparatus-svg" viewBox="0 0 320 180" role="img" aria-label="${title}。下の条件ボタンでも操作できる。"><rect x="1" y="1" width="318" height="178" rx="10" fill="#f4f9f8" stroke="#bccfd1"/>${body}</svg><div class="lab-apparatus-readout"><span>${generator?"発生する電圧":solar?"発電電力":"誘導起電力"}</span><strong id="lab-apparatus-result">${num(z.value,3)} ${z.unit}</strong><span id="lab-apparatus-condition">${value} ${generator?"回/分":solar?"%":"（相対値）"}</span>${solar?"":'<button type="button" class="secondary" data-action="lab-apparatus-stop">止める</button>'}</div></div><p class="tiny">${solar?"光の強さを設定する模式操作。光源との距離の実測ではない。":"動かした速さで条件を選ぶ。手を離すと最後の条件を保持するモデルだよ。「止める」で0になる。"}</p></section>`;
 }
 function paintApparatus(){
  const node=$("#lab-apparatus");if(!node||lesson?.kind!=="lab")return;
  const kind=lesson.experiment;if(!directLabKinds.includes(kind))return;
  const key=kind==="generator"?"rpm":kind==="solar"?"sun":"speed",value=labState[key],z=Experiments[kind].calc(labState);
  const output=$("#lab-apparatus-result"),condition=$("#lab-apparatus-condition");
  if(output)output.textContent=num(z.value,3)+" "+z.unit;
  if(condition)condition.textContent=value+" "+(kind==="generator"?"回/分":kind==="solar"?"%":"（相対値）");
  $("#lab-crank")?.setAttribute("transform","rotate("+apparatusPose.angle*180/Math.PI+" 111 88)");
  $("#lab-magnet-handle")?.setAttribute("transform","translate("+apparatusPose.magnetX+" 88)");
  $("#lab-sun-knob")?.setAttribute("transform","translate("+(40+value*2.4)+" 157)");
  $("#lab-light-beam")?.setAttribute("opacity",String(value/100));
 }
 function apparatusPoint(e,svg){
  const m=svg.getScreenCTM();if(!m)return null;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(m.inverse());
 }
 function beginApparatusPointer(e){
  if(lesson?.kind!=="lab"||!directLabKinds.includes(lesson.experiment)||apparatusDrag||e.button>0||e.isPrimary===false)return false;
  const hit=e.target.closest("[data-apparatus-drag]"),svg=hit?.closest("#lab-apparatus-svg");if(!svg)return false;
  const kind=lesson.experiment,p=apparatusPoint(e,svg);if(!p)return false;
  const key=kind==="generator"?"rpm":kind==="solar"?"sun":"speed",angle=Math.atan2(p.y-88,p.x-111);
  apparatusDrag={kind,key,svg,pointer:e.pointerId,initial:labState[key],initialPose:{...apparatusPose},x:apparatusPose.magnetX,gripOffset:apparatusPose.magnetX-p.x,angle,time:e.timeStamp};
  try{svg.setPointerCapture(e.pointerId)}catch{}
  e.preventDefault();if(kind==="solar")applyLabValue(key,apparatusSolar(p.x));return true;
 }
 function trackApparatusPointer(e){
  const d=apparatusDrag;if(!d||e.pointerId!==d.pointer)return false;
  const p=apparatusPoint(e,d.svg);if(!p)return true;e.preventDefault();
  if(d.kind==="solar"){applyLabValue(d.key,apparatusSolar(p.x));return true;}
  const dt=e.timeStamp-d.time;
  if(d.kind==="generator"){
   if(Math.hypot(p.x-111,p.y-88)<15)return true;
   const next=Math.atan2(p.y-88,p.x-111),delta=angleDelta(d.angle,next);
   if(dt>=20){apparatusPose.angle+=delta;const v=apparatusValue(d.kind,delta,dt);if(v!==null)applyLabValue(d.key,v);d.angle=next;d.time=e.timeStamp;}
  }else{
   const x=Math.max(54,Math.min(155,Math.round((p.x+d.gripOffset)*100)/100)),delta=x-d.x;
   if(dt>=20){apparatusPose.magnetX=x;const v=apparatusValue(d.kind,delta,dt);if(v!==null)applyLabValue(d.key,v);d.x=x;d.time=e.timeStamp;}
  }
  paintApparatus();return true;
 }
 function finishApparatusPointer(e,cancel=false){
  const d=apparatusDrag;if(!d||d.pointer!==e.pointerId)return false;
  apparatusDrag=null;try{if(d.svg.hasPointerCapture(e.pointerId))d.svg.releasePointerCapture(e.pointerId)}catch{}
  if(cancel){apparatusPose=d.initialPose;applyLabValue(d.key,d.initial);paintApparatus()}
  return true;
 }
 function stopApparatus(){if(lesson?.kind==="lab"&&["generator","induction"].includes(lesson.experiment))applyLabValue(lesson.experiment==="generator"?"rpm":"speed",0)}
 // The clock advances the existing independent charge/discharge model in 0.5 s steps.
 function chargeElapsed(start,elapsed){
  return Math.max(0,Math.min(10,Math.floor((start+Math.max(0,elapsed)/1000+1e-9)*2)/2));
 }
 function stopChargeClock(paint=true){
  if(chargeClock){clearInterval(chargeClock.timer);chargeClock=null}
  if(paint)paintChargePanel();
 }
 function startChargeClock(){
  if(lesson?.experiment!=="charge"||chargeClock||labState.t>=10)return;
  const clock={lesson,start:labState.t,at:Date.now(),timer:null};chargeClock=clock;
  clock.timer=setInterval(()=>{
   if(chargeClock!==clock)return;
   if(lesson!==clock.lesson||!$("#lab-charge-panel")){stopChargeClock(false);return}
   const t=chargeElapsed(clock.start,Date.now()-clock.at);
   chargeTicking=true;try{applyLabValue("t",t)}finally{chargeTicking=false}
   if(t>=10)stopChargeClock();
  },100);
  paintChargePanel();
 }
 function chargeAction(target){
  if(lesson?.experiment!=="charge")return;
  if(target==="toggle"){if(chargeClock)stopChargeClock();else startChargeClock();return}
  if(!["charge","discharge","reset"].includes(target))return;
  stopChargeClock(false);
  if(target!=="reset")applyLabValue("mode",target==="charge"?0:1);
  applyLabValue("t",0);
  if(target==="reset")paintChargePanel();else startChargeClock();
 }
 function chargePanel(){
  const z=Experiments.charge.calc(labState),mode=labState.mode?"放電":"充電";
  return `<section class="lab-apparatus" id="lab-charge-panel"><div class="lab-apparatus-heading"><h3>電気をためる・使う</h3><p>ボタンを押して、電圧の変化を見よう</p></div><div class="lab-apparatus-body"><svg id="lab-charge-svg" viewBox="0 0 320 176" role="img" aria-label="コンデンサーの電極と電圧の目安"><rect x="1" y="1" width="318" height="174" rx="10" fill="#f4f9f8" stroke="#bccfd1"/><path d="M32 51H111M209 51H288" fill="none" stroke="#587b89" stroke-width="3"/><rect x="110" y="29" width="18" height="75" rx="3" fill="#be7565" stroke="#9b574a"/><rect x="192" y="29" width="18" height="75" rx="3" fill="#5687a4" stroke="#416c88"/><rect x="150" y="29" width="20" height="75" fill="#e7e3d7" stroke="#c1b7a2" stroke-dasharray="3 3"/><g id="lab-charge-signs" opacity="${z.ratio}"><g fill="#fff" font-size="15" font-weight="bold" text-anchor="middle">${[45,65,85].map(y=>'<text x="119" y="'+y+'">+</text><text x="201" y="'+y+'">−</text>').join("")}</g></g><text x="160" y="119" font-size="11" text-anchor="middle" fill="#315466">電極に分かれて蓄えられる電荷（模式図）</text><rect x="30" y="131" width="260" height="19" rx="6" fill="#dce7e8"/><rect id="lab-charge-fill" x="30" y="131" width="${260*z.ratio}" height="19" rx="6" fill="#33899a"/><text x="30" y="165" font-size="11" fill="#315466">0 V</text><text x="290" y="165" font-size="11" text-anchor="end" fill="#315466">3 V</text></svg><div class="lab-apparatus-readout"><span id="lab-charge-mode">${mode}</span><strong id="lab-charge-voltage">${num(z.value,3)} V</strong><span id="lab-charge-time">${labState.t.toFixed(1)} 秒</span><span id="lab-charge-status" role="status">${chargeClock?"実験中":labState.t>=10?"終了":"停止中"}</span><button class="secondary" type="button" data-action="lab-charge-play" data-target="toggle" ${labState.t>=10?"disabled":""}>${chargeClock?"一時停止":"再開"}</button></div></div><div class="lab-play-controls"><button class="primary" type="button" data-action="lab-charge-play" data-target="charge">＋ 充電を始める</button><button class="secondary" type="button" data-action="lab-charge-play" data-target="discharge">− 放電を始める</button><button class="secondary" type="button" data-action="lab-charge-play" data-target="reset">↶ 最初に戻す</button></div><p class="tiny">充電は0 V、放電は3 Vから始まる別々の実験。10秒まで進むモデルで、実物の安全な放電を保証する数値ではないよ。</p></section>`;
 }
 function paintChargePanel(){
  if(lesson?.experiment!=="charge"||!$("#lab-charge-panel"))return;
  const z=Experiments.charge.calc(labState);
  $("#lab-charge-voltage").textContent=num(z.value,3)+" V";
  $("#lab-charge-mode").innerHTML=rubyText(labState.mode?"放電":"充電");
  $("#lab-charge-time").innerHTML=rubyText(labState.t.toFixed(1)+" 秒");
  const status=$("#lab-charge-status"),statusText=chargeClock?"実験中":labState.t>=10?"終了":"停止中";
  if(status.dataset.state!==statusText){status.dataset.state=statusText;status.innerHTML=rubyText(statusText)}
  $("#lab-charge-fill").setAttribute("width",String(260*z.ratio));$("#lab-charge-signs").setAttribute("opacity",String(z.ratio));
  const button=$("#lab-charge-panel [data-target='toggle']");
  if(button){button.disabled=labState.t>=10;button.innerHTML=rubyText(chargeClock?"一時停止":"再開")}
 }
 // The tray only supplies new clips when the magnet is lowered.
 function craneNext(state,y,capacity){
  const nextY=Math.max(55,Math.min(113,Math.round(y))),max=Math.max(0,Math.min(4,Math.round(capacity)));
  const attached=nextY>=110||state.y>=110?max:Math.min(state.attached,max);
  return {y:nextY,attached};
 }
 function craneCapacity(){return attachedIronCount(Experiments[lesson.experiment].calc(labState).ratio)}
 function craneSet(y){
  if(!["coil","coilCurrent"].includes(lesson?.experiment)||!Number.isFinite(y))return;
  craneState=craneNext(craneState,y,craneCapacity());paintCranePanel();
 }
 function craneClips(){
  return Array.from({length:4},(_,i)=>{const x=120+i*27,y=i<craneState.attached?craneState.y+29:150;return `<g class="crane-clip" data-crane-clip="${i}" transform="translate(${x} ${y})"><rect x="-5" y="-9" width="10" height="20" rx="5" stroke="#536d79" stroke-width="2" fill="none"/><path d="M0 7V-4Q0-8 2-4V4" stroke="#536d79" stroke-width="1.5" fill="none"/></g>`}).join("");
 }
 function craneWindings(){
  const n=lesson.experiment==="coil"?labState.n:100,count=Math.max(3,Math.round(n/12));
  return Array.from({length:count},(_,i)=>'<ellipse cx="'+(-47+94*i/(count-1))+'" cy="0" rx="4" ry="17" fill="none" stroke="#b47a43" stroke-width="2.5"/>').join("");
 }
 function cranePanel(){
  const key=lesson.experiment==="coil"?"n":"i",capacity=craneCapacity(),z=Experiments[lesson.experiment].calc(labState);
  return `<section class="lab-apparatus" id="lab-crane-panel"><div class="lab-apparatus-heading"><h3>電磁石クレーン</h3><p>下ろして、鉄クリップを持ち上げよう</p></div><div class="lab-apparatus-body"><svg id="lab-crane-svg" viewBox="0 0 320 180" role="img" aria-label="電磁石を上下に動かす。下のボタンでも操作できる。"><rect x="1" y="1" width="318" height="178" rx="10" fill="#f4f9f8" stroke="#bccfd1"/><path d="M34 22H269V39" fill="none" stroke="#758d98" stroke-width="7" stroke-linejoin="round"/><path d="M34 22V157" stroke="#758d98" stroke-width="9"/><rect x="20" y="155" width="28" height="9" rx="3" fill="#647d88"/><path id="lab-crane-rope" d="M160 22V${craneState.y-19}" stroke="#6c7d85" stroke-width="4"/><g id="lab-crane-magnet" transform="translate(160 ${craneState.y})" data-crane-drag="1"><rect x="-60" y="-24" width="120" height="50" rx="9" fill="#e1eeee" stroke="#86a8b0"/><rect x="-53" y="-9" width="106" height="18" rx="4" fill="#8299a5" stroke="#597582"/><g id="lab-crane-windings">${craneWindings()}</g></g><rect x="99" y="163" width="124" height="6" rx="3" fill="#8ca1aa"/><g id="lab-crane-clips">${craneClips()}</g><path d="M289 57V115M282 64L289 57L296 64M282 108L289 115L296 108" fill="none" stroke="#42899d" stroke-width="2.5" stroke-linecap="round"/></svg><div class="lab-apparatus-readout"><span>拾ったクリップ</span><strong id="lab-crane-count">${craneState.attached} / 4</strong><span id="lab-crane-capacity">くっつく数の目安 ${capacity} 個</span><span id="lab-crane-condition">${labState[key]} ${key==="n"?"回":"A"} ／ ${num(z.value)}（相対値）</span></div></div><div class="lab-play-controls"><button class="primary" data-action="lab-crane-move" data-target="lower" type="button">↓ 下ろす</button><button class="secondary" data-action="lab-crane-move" data-target="lift" type="button">↑ 持ち上げる</button><button class="secondary" data-action="lab-crane-move" data-target="reset" type="button">↶ 戻す</button></div><p class="tiny">巻き数と電流は一つずつ変えよう。クリップの個数は磁力の相対モデルから計算した目安で、実物の吸着力・距離を測るものではないよ。</p></section>`;
 }
 function paintCranePanel(){
  if(!["coil","coilCurrent"].includes(lesson?.experiment)||!$("#lab-crane-panel"))return;
  const key=lesson.experiment==="coil"?"n":"i",z=Experiments[lesson.experiment].calc(labState),capacity=craneCapacity();
  craneState=craneNext(craneState,craneState.y,capacity);
  $("#lab-crane-rope").setAttribute("d","M160 22V"+(craneState.y-19));
  $("#lab-crane-magnet").setAttribute("transform","translate(160 "+craneState.y+")");
  $("#lab-crane-windings").innerHTML=craneWindings();
  $("#lab-crane-clips").innerHTML=craneClips();
  $("#lab-crane-count").textContent=craneState.attached+" / 4";
  $("#lab-crane-capacity").innerHTML=rubyText("くっつく数の目安 "+capacity+" 個");
  $("#lab-crane-condition").innerHTML=rubyText(labState[key]+" "+(key==="n"?"回":"A")+" ／ "+num(z.value)+"（相対値）");
 }
 function craneAction(target){
  if(!["coil","coilCurrent"].includes(lesson?.experiment))return;
  if(target==="lower")craneSet(113);else if(target==="lift")craneSet(55);
  else if(target==="reset"){craneState={y:55,attached:0};paintCranePanel()}
 }
 function beginCranePointer(e){
  if(!["coil","coilCurrent"].includes(lesson?.experiment)||craneDrag||e.button>0||e.isPrimary===false)return false;
  const hit=e.target.closest("[data-crane-drag]"),svg=hit?.closest("#lab-crane-svg");if(!svg)return false;
  const p=apparatusPoint(e,svg);if(!p)return false;
  craneDrag={svg,pointer:e.pointerId,offset:craneState.y-p.y,initial:{...craneState}};
  try{svg.setPointerCapture(e.pointerId)}catch{}e.preventDefault();return true;
 }
 function trackCranePointer(e){
  const d=craneDrag;if(!d||d.pointer!==e.pointerId)return false;
  const p=apparatusPoint(e,d.svg);if(p){e.preventDefault();craneSet(p.y+d.offset)}return true;
 }
 function finishCranePointer(e,cancel=false){
  const d=craneDrag;if(!d||d.pointer!==e.pointerId)return false;
  craneDrag=null;try{if(d.svg.hasPointerCapture(e.pointerId))d.svg.releasePointerCapture(e.pointerId)}catch{}
  if(cancel){craneState=d.initial;paintCranePanel()}return true;
 }
 // Equal independent energy budgets, using the exact duration model of lesson 6-4.
 function lampComparison(energy,t,started=true){
  const durations=Experiments.energy.calc({energy}).bars;
  const time=Math.max(0,t);
  return durations.map(([name,duration],i)=>{
   const power=energy/duration,remaining=Math.max(0,energy-power*time);
   return {id:i===0?"led":"bulb",name,power,duration,remaining,ratio:remaining/energy,on:started&&time<duration};
  });
 }
 function lampElapsed(start,ms,speed,end){
  return Math.min(end,Math.max(0,start+Math.max(0,ms)/1000*speed));
 }
 function lampEnd(){return Math.max(...Experiments.energy.calc(labState).bars.map(b=>b[1]))}
 function stopLampClock(paint=true){
  if(lampClock){clearInterval(lampClock.timer);lampClock=null}
  if(paint)paintLampPanel();
 }
 function resetLampTrial(paint=true,resetSpeed=false){
  stopLampClock(false);lampTrial={t:0,started:false,speed:resetSpeed?10:lampTrial.speed};
  if(paint)paintLampPanel();
 }
 function startLampClock(){
  if(lesson?.experiment!=="energy"||lampClock||lampTrial.t>=lampEnd())return;
  lampTrial.started=true;
  const clock={lesson,start:lampTrial.t,speed:lampTrial.speed,at:Date.now(),timer:null};lampClock=clock;
  clock.timer=setInterval(()=>{
   if(lampClock!==clock)return;
   if(lesson!==clock.lesson||!$("#lab-lamp-panel")){stopLampClock(false);return}
   const end=lampEnd();lampTrial.t=lampElapsed(clock.start,Date.now()-clock.at,clock.speed,end);
   if(lampTrial.t>=end)stopLampClock();else paintLampPanel();
  },80);
  paintLampPanel();
 }
 function lampAction(target){
  if(lesson?.experiment!=="energy")return;
  if(target==="reset"){resetLampTrial();return}
  if(target==="start"){resetLampTrial(false);startLampClock();return}
  if(target==="toggle"){if(lampClock)stopLampClock();else startLampClock();return}
  if(target==="1"||target==="10"){
   const running=!!lampClock;stopLampClock(false);lampTrial.speed=Number(target);
   if(running)startLampClock();else paintLampPanel();
  }
 }
 function lampIcon(id,on){
  const led=id==="led";
  return `<svg class="lab-lamp-icon" viewBox="0 0 150 112" role="img" aria-label="${led?"LED":"豆電球"}"><g data-lamp-glow="${id}" opacity="${on?1:0}" fill="#f9d475">${Array.from({length:8},(_,i)=>'<path d="M75 7V20" stroke="#edbb48" stroke-width="3" stroke-linecap="round" transform="rotate('+(i*45)+' 75 51)"/>').join("")}<circle cx="75" cy="51" r="36" opacity=".3"/></g>${led?'<path d="M57 77V45a18 18 0 0 1 36 0v32Z" fill="#dce7e9" stroke="#638591" stroke-width="2"/><path d="M53 77H97V83H53Z" fill="#a1b4bc"/><path d="M63 83V106M87 83V99" stroke="#536d79" stroke-width="3"/><path d="M65 70V54L85 54V70" fill="none" stroke="#80959f" stroke-width="2"/><path data-lamp-lit="'+id+'" d="M59 73V45a16 16 0 0 1 32 0v28Z" fill="#f6d26a" opacity="'+(on?".85":"0")+'"/>':'<path d="M61 84V76C61 66 45 64 45 46A30 30 0 1 1 105 46C105 64 89 66 89 76V84Z" fill="#e7edef" stroke="#748d97" stroke-width="2"/><path d="M61 84H89V100H61Z" fill="#8296a2"/><path d="M61 89H89M61 94H89" stroke="#cfdbdf" stroke-width="2"/><path d="M71 83V53L66 45H84L79 53V83" fill="none" stroke="#8199a4" stroke-width="2"/><path data-lamp-lit="'+id+'" d="M61 79V76C61 66 47 64 47 46A28 28 0 1 1 103 46C103 64 89 66 89 76V79Z" fill="#f6d26a" opacity="'+(on?".85":"0")+'"/>'}</svg>`;
 }
 function lampStatus(z){return !lampTrial.started?"準備完了":z.on?"点灯中":"消灯"}
 function lampPanel(){
  const cases=lampComparison(labState.energy,lampTrial.t,lampTrial.started),done=lampTrial.t>=lampEnd();
  return `<section class="lab-apparatus" id="lab-lamp-panel"><div class="lab-apparatus-heading"><h3>どちらが長く光るかな？</h3><p>同じエネルギーで、同時にスタート！</p></div><div class="lab-lamp-time"><span>経過時間</span><strong id="lab-lamp-time">${lampTrial.t.toFixed(1)} 秒</strong><span id="lab-lamp-state" role="status">${lampClock?"実験中":done?"実験終了":lampTrial.started?"一時停止中":"準備完了"}</span></div><div class="lab-lamp-pair">${cases.map(z=>`<section class="lab-lamp-card" data-lamp-card="${z.id}" data-on="${z.on}"><h4>${z.name}</h4>${lampIcon(z.id,z.on)}<strong data-lamp-status="${z.id}">${lampStatus(z)}</strong><div class="lab-lamp-energy"><span>残りのエネルギー</span><b data-lamp-energy="${z.id}">${z.remaining.toFixed(2)} J</b></div><div class="lab-lamp-track"><div data-lamp-bar="${z.id}" style="width:${z.ratio*100}%"></div></div><p>消費電力 ${z.power.toFixed(2)} W</p><p data-lamp-duration="${z.id}" ${lampTrial.started&&!z.on?"":"hidden"}>消灯：${num(z.duration,1)} 秒</p></section>`).join("")}</div><div class="lab-play-controls"><button type="button" class="primary" data-action="lab-energy-play" data-target="start">▶ 同時に点灯</button><button type="button" class="secondary" data-action="lab-energy-play" data-target="toggle" ${!lampTrial.started||done?"disabled":""}>${lampClock?"一時停止":"再開"}</button><button type="button" class="secondary" data-action="lab-energy-play" data-target="reset">↶ 戻す</button></div><div class="lab-lamp-speeds" role="group" aria-label="時間の進み方"><span>時間の進み方</span>${[1,10].map(v=>`<button type="button" class="secondary" data-action="lab-energy-play" data-target="${v}" aria-pressed="${lampTrial.speed===v}">${v===1?"実時間":"10倍速"}</button>`).join("")}</div><p class="tiny">LEDと豆電球にそれぞれ同じ量のエネルギーを与え、同じ明るさ・一定の消費電力を仮定したモデル。10倍速でも表示は実験内の経過秒数。実物の点灯時間や明るさは器具によって異なる。</p></section>`;
 }
 function paintLampPanel(){
  if(lesson?.experiment!=="energy"||!$("#lab-lamp-panel"))return;
  const cases=lampComparison(labState.energy,lampTrial.t,lampTrial.started),done=lampTrial.t>=lampEnd();
  $("#lab-lamp-time").innerHTML=rubyText(lampTrial.t.toFixed(1)+" 秒");
  const state=$("#lab-lamp-state"),status=lampClock?"実験中":done?"実験終了":lampTrial.started?"一時停止中":"準備完了";
  if(state.dataset.state!==status){state.dataset.state=status;state.innerHTML=rubyText(status)}
  for(const z of cases){
   const card=$('[data-lamp-card="'+z.id+'"]');card.dataset.on=String(z.on);
   $('[data-lamp-glow="'+z.id+'"]').setAttribute("opacity",z.on?"1":"0");
   $('[data-lamp-lit="'+z.id+'"]').setAttribute("opacity",z.on?".85":"0");
   const label=$('[data-lamp-status="'+z.id+'"]'),value=lampStatus(z);
   if(label.dataset.state!==value){label.dataset.state=value;label.innerHTML=rubyText(value)}
   $('[data-lamp-energy="'+z.id+'"]').textContent=z.remaining.toFixed(2)+" J";
   $('[data-lamp-bar="'+z.id+'"]').style.width=(z.ratio*100)+"%";
   const duration=$('[data-lamp-duration="'+z.id+'"]');duration.hidden=!lampTrial.started||z.on;duration.innerHTML=rubyText("消灯："+num(z.duration,1)+" 秒");
  }
  const button=$("#lab-lamp-panel [data-target='toggle']");button.disabled=!lampTrial.started||done;button.innerHTML=rubyText(lampClock?"一時停止":"再開");
  for(const v of [1,10])$("#lab-lamp-panel [data-target='"+v+"']").setAttribute("aria-pressed",String(lampTrial.speed===v));
 }
 // Keep the apparatus and its conditions together; optional supporting art is loaded on demand.
 function hasDirectLab(id){return [...directLabKinds,"charge","coil","coilCurrent","energy"].includes(id)}
 function labSupportHTML(ex,z){
  const clipCount=["coil","coilCurrent"].includes(lesson.experiment)?attachedIronCount(z.ratio):null;
  return DenkiVisual.labVisual(lesson.experiment,labState,z,labArt(ex.kind,z,clipCount))+(z.graph?graph(z.graph,labGraphView(lesson.experiment,labState,z)):"");
 }
 function labResult(ex,z){
  const direct=hasDirectLab(lesson.experiment),clipCount=["coil","coilCurrent"].includes(lesson.experiment)?attachedIronCount(z.ratio):null;
  const reading=`<div class="readout"><span>${esc(z.label)}</span><strong>${typeof z.value==="number"?num(z.value,4):esc(z.value)} <small>${esc(z.unit)}</small></strong>${z.extra?`<p>${esc(z.extra)}</p>`:""}${clipCount===null?"":`<p>くっつく数の目安：${clipCount} / 4 個</p>`}</div>`;
  const bars=z.bars?`<div class="bars">${z.bars.map(([k,v])=>`<div><span>${k} ${num(v)}秒</span><i style="width:${v/Math.max(...z.bars.map(b=>b[1]))*100}%"></i></div>`).join("")}</div>`:"";
  return direct?reading+bars:reading+labSupportHTML(ex,z)+bars;
 }
 function syncLabSupport(){
  const detail=$("#lab-support"),body=$("#lab-support-content");
  if(!detail||!body||lesson?.kind!=="lab"||!hasDirectLab(lesson.experiment))return;
  if(!detail.open){if(body.innerHTML)body.innerHTML="";return}
  const ex=Experiments[lesson.experiment];
  body.innerHTML=annotate(labSupportHTML(ex,ex.calc(labState)));DenkiVisual.hydrate(body);
 }
 function labHTML(){
  const ex=Experiments[lesson.experiment],z=ex.calc(labState),direct=hasDirectLab(lesson.experiment);
  const apparatus=directLabMarkup(lesson.experiment)||(lesson.experiment==="charge"?chargePanel():["coil","coilCurrent"].includes(lesson.experiment)?cranePanel():lesson.experiment==="energy"?lampPanel():"");
  const controls=`<div class="lab-touch-controls"><h3>条件をえらぶ</h3><div class="controls">${ex.controls.map(labControlHTML).join("")}</div></div>`;
  const result=`<div id="lab-result">${labResult(ex,z)}</div>`;
  const stage=direct?`<div class="lab-direct-stage"><div class="lab-stage-apparatus">${apparatus}</div>${controls}${result}</div>`:`<div class="lab-touch-layout">${controls}${result}</div>`;
  const support=direct?`<details id="lab-support" class="lab-disclosure"><summary>${z.graph?"グラフ・器具の写真と解説":"器具の写真・くわしい解説"}</summary><div id="lab-support-content"></div></details>`:"";
  return `<div class="experiment lab-touch-experiment ${direct?"has-direct-stage":""}"><p class="goal-line"><span class="lab-goal-tag">めあて</span> ${esc(labTargets[lesson.id]??"条件を変えて観察しよう")}</p>${stage}<div class="lab-record-actions"><button class="primary" data-action="record">＋ 今の条件を記録</button><button class="secondary" data-action="clear-record" ${observations.length?"":"disabled"}>記録を消す</button><span class="lab-record-count" id="lab-record-count">${observations.length} 件</span></div><div id="observations">${observationHTML()}</div>${support}<details class="lab-disclosure"><summary>実験のヒント</summary><p>まず予想して、条件を一つだけ変えよう。変える前と後を記録して比べてみよう。</p></details></div><details class="lab-disclosure"><summary>しくみと計算モデル</summary><p>${esc(ex.model)}</p></details>`;
 }
 function paintLabRecords(){
  const box=$("#observations"),count=$("#lab-record-count"),clear=$("#workspace [data-action='clear-record']");
  if(box)box.innerHTML=annotate(observationHTML());
  if(count)count.innerHTML=rubyText(observations.length+" 件");
  if(clear)clear.disabled=!observations.length;
 }
 function comparisonHTML(){
  const ex=Experiments[lesson.experiment],last=observations.slice(-2),r=LearningNav.compare(ex.controls,last[0],last[1]);
  if(r.kind==="missing")return observations.length?'<p class="compare-tip">条件を一つ変えて、もう一度記録しよう。</p>':"";
  const label=r.changed.map(c=>c.label).join("・");
  const msg=r.kind==="controlled"?`変えた条件は「${label}」だけ。結果A：${last[0].result} → 結果B：${last[1].result}。どんな変化があったかな？`:r.kind==="same"?"2回とも同じ条件だよ。一つだけ条件を変えて記録しよう。":`変えた条件が複数（${label}）あるよ。一つずつ変えて、結果をくらべよう。`;
  return `<p class="compare-result" role="status">${esc(msg)}</p>`;
 }
 function observationHTML(){return comparisonHTML()+(observations.length?`<div class="table-scroll"><table><thead><tr>${Experiments[lesson.experiment].controls.map(c=>`<th>${esc(c.label)}</th>`).join("")}<th>結果</th></tr></thead><tbody>${observations.map(o=>`<tr>${Experiments[lesson.experiment].controls.map(c=>`<td>${esc(o.state[c.key])} ${c.unit}</td>`).join("")}<td>${esc(o.result)}</td></tr>`).join("")}</tbody></table></div>`:'' )}
 const video={light:"https://microbit.org/ja/projects/make-it-code-it/nightlight/",temp:"https://microbit.org/ja/get-started/features/sensors/",sound:"https://microbit.org/ja/projects/make-it-code-it/clap-lights/",button:"https://microbit.org/ja/projects/make-it-code-it/",blink:"https://microbit.org/ja/projects/make-it-code-it/"};
 function config(){const p=lesson.program;return {light:["明るさ",0,255,"input.lightLevel()"],temp:["温度",0,50,"input.temperature()"],sound:["音の大きさ",0,255,"input.soundLevel()"],button:["ボタンA",0,1,"input.buttonIsPressed(Button.A)"],blink:["待ち時間",100,2000,""]}[p]}
 function programOn(value=progState.sensor){return ElectricityBook.programLEDOn(lesson.program,progState,value,Date.now()-blinkStart)}
 function codeText(){
  const p=lesson.program,st=progState,display="basic.showLeds(`\\n    # # # # #\\n    # # # # #\\n    # # # # #\\n    # # # # #\\n    # # # # #\\n    `)";
  if(p==="blink")return `basic.forever(function () {\n    ${display.replaceAll("\\n","\n")}\n    basic.pause(${st.delay})\n    basic.clearScreen()\n    basic.pause(${st.delay})\n})`;
  const cfg=config(),condition=p==="button"?(st.op===">"?"sensor":"!sensor"):`sensor ${st.op} ${st.threshold}`;
  return `basic.forever(function () {\n    let sensor = ${cfg[3]}\n    if (${condition}) {\n        ${display.replaceAll("\\n","\n")}\n    } else {\n        basic.clearScreen()\n    }\n    serial.writeValue("sensor", ${p==="button"?"sensor ? 1 : 0":"sensor"})\n    basic.pause(100)\n})`;
 }
 // Direct virtual input choices and branch trace share the same model as sliders and exported code.
 const programSamples={
  light:{input:[[0,"◐","暗い"],[100,"◒","中くらい"],[255,"☀","明るい"]],threshold:[50,100,150,200],unit:""},
  temp:{input:[[15,"❄","低い温度"],[28,"◐","中くらい"],[40,"☀","高い温度"]],threshold:[15,20,28,35],unit:"℃"},
  sound:{input:[[10,"·","静か"],[100,"♫","中くらい"],[240,"♪","大きい音"]],threshold:[50,100,150,200],unit:""},
  button:{input:[[0,"○","離す"],[1,"●","押す"]],threshold:[],unit:""},
  blink:{input:[],threshold:[],unit:"ms"}
 };
 function programTrace(program,state,elapsed=0){
  const on=ElectricityBook.programLEDOn(program,state,state.sensor,elapsed);
  if(program==="blink"){const cycle=2*state.delay;return {on,branch:!state.enabled?"stopped":on?"on":"off",cycle,phase:state.enabled&&cycle>0?Math.max(0,elapsed)%cycle:0,relation:""};}
  const relation=program==="button"?(state.sensor===1?"押している":"離している"):(state.sensor<state.threshold?"<":state.sensor>state.threshold?">":"=");
  return {on,branch:on?"on":"off",relation,cycle:0,phase:0};
 }
 function programChoiceRow(key,values,value){
  return `<div class="program-choice-row" role="group" aria-label="${key==="sensor"?"センサーの条件":key==="threshold"?"基準値":"待ち時間"}">${values.map(([n,icon,label])=>`<button type="button" class="program-choice" data-action="program-value" data-target="${key}:${n}" data-program-key="${key}" data-program-value="${n}" aria-pressed="${value===n}" ${key==="sensor"&&serialActive?"disabled":""}>${icon?`<span class="program-choice-symbol" aria-hidden="true">${esc(icon)}</span>`:""}<strong>${esc(label)}</strong>${key==="sensor"&&lesson.program!=="button"?`<small>${n}${programSamples[lesson.program].unit}</small>`:""}</button>`).join("")}</div>`;
 }
 function programInputControls(){
  const p=lesson.program,st=progState,cfg=config(),sample=programSamples[p];
  if(p==="blink")return `<button type="button" class="primary program-run" data-action="blink" data-keep="program-run" aria-pressed="${st.enabled}">${st.enabled?"■ 停止":"▶ 実行"}</button>`;
  return `<section class="program-input"><h4>${p==="button"?"ボタンAを操作":"センサーをためす"}</h4>${programChoiceRow("sensor",sample.input,st.sensor)}${p==="button"?'<p class="tiny">押す・離すで状態を選ぶよ。本体のAボタンでも切り替えられる。</p>':`<button type="button" class="secondary program-boundary" data-action="program-boundary" ${serialActive?"disabled":""}>基準と同じ値をためす</button>`}<label for="sensor">${cfg[0]}（仮想センサー） <output id="sensorout">${st.sensor}</output></label><input type="range" id="sensor" min="${cfg[1]}" max="${cfg[2]}" step="1" value="${st.sensor}" ${serialActive?"disabled":""}>${p==="light"||p==="sound"?'<p class="tiny">画面内の0〜255の相対値。実際の照度・音量を測っているわけではないよ。</p>':""}</section>`;
 }
 function programThresholdControls(){
  const p=lesson.program,st=progState,cfg=config();
  if(p==="button")return "";
  return `<div class="program-threshold"><label for="threshold">基準 <output id="threshold-out">${st.threshold}</output></label>${programChoiceRow("threshold",programSamples[p].threshold.map(n=>[n,"",String(n)+programSamples[p].unit]),st.threshold)}<input type="range" id="threshold" min="${cfg[1]}" max="${cfg[2]}" step="1" value="${st.threshold}"></div>`;
 }
 function programDelayControls(){
  return `<label for="delay">待つ <output id="delay-out">${progState.delay}ms</output></label>${programChoiceRow("delay",[200,500,1000,2000].map(n=>[n,"",num(n/1000,1)+"秒"]),progState.delay)}<input id="delay" type="range" min="100" max="2000" step="100" value="${progState.delay}">`;
 }
 function programFlowMarkup(){
  if(lesson.program==="blink")return `<section class="program-trace" id="program-trace"><h3>今の実行場所</h3><div class="program-trace-cycle"><span data-program-branch="on">点灯して待つ</span><span aria-hidden="true">→</span><span data-program-branch="off">消灯して待つ</span></div><p class="program-trace-summary" id="program-trace-summary"></p><p class="tiny">点灯・消灯を1組としてくり返すよ。</p></section>`;
  return `<section class="program-trace" id="program-trace"><h3>今の条件と実行結果</h3><div class="program-trace-equation"><span id="program-trace-input"></span><span id="program-trace-relation"></span><span id="program-trace-threshold"></span></div><p class="program-trace-summary" id="program-trace-summary"></p><div class="program-trace-branches"><div data-program-branch="on"><strong>条件に合う</strong><span>LEDをつける</span></div><div data-program-branch="off"><strong>条件に合わない</strong><span>LEDをけす</span></div></div></section>`;
 }
 function setProgramValue(key,raw){
  if(lesson?.kind!=="program"||!Number.isFinite(raw))return false;
  const p=lesson.program,cfg=config();
  if(key==="sensor"||key==="threshold"){
   if(p==="blink"||key==="threshold"&&p==="button"||key==="sensor"&&serialActive)return false;
   progState[key]=Math.max(cfg[1],Math.min(cfg[2],Math.round(raw)));
  }else if(key==="delay"&&p==="blink"){
   progState.delay=Math.max(100,Math.min(2000,Math.round(raw/100)*100));blinkStart=Date.now();
  }else return false;
  updateProgram();return true;
 }
 function programValueAction(target){
  const [key,raw,...rest]=String(target).split(":");if(rest.length||raw===undefined||raw.trim()==="")return;
  setProgramValue(key,Number(raw));
 }
 function paintProgramTrace(trace){
  const box=$("#program-trace");if(!box)return;
  if(box.dataset.programBranch!==trace.branch){
   box.dataset.programBranch=trace.branch;
   for(const el of app.querySelectorAll("[data-program-branch],[data-program-output]")){
    const active=(el.dataset.programBranch??el.dataset.programOutput)===trace.branch;el.classList.toggle("is-active",active);
    if(active)el.setAttribute("aria-current","step");else el.removeAttribute("aria-current");
   }
  }
  const p=lesson.program,st=progState,summary=$("#program-trace-summary");
  let message;
  if(p==="blink")message=(st.enabled?trace.on?"点灯して待つ":"消灯して待つ":"停止中")+" ／ 1周期 "+trace.cycle+" ms";
  else{
   const a=$("#program-trace-input"),r=$("#program-trace-relation"),b=$("#program-trace-threshold");
   if(p==="button"){a.textContent=trace.relation;r.textContent="→";b.textContent=st.op===">"?"押したとき":"離したとき";}
   else{a.textContent=st.sensor;r.textContent=trace.relation;b.textContent=st.threshold;}
   message=trace.on?"条件に合う → 点灯":"条件に合わない → 消灯";
   if(p!=="button"&&trace.relation==="=")message="基準と同じ値 → 消灯";
  }
  if(summary&&summary.dataset.message!==message){summary.dataset.message=message;summary.innerHTML=rubyText(message)}
 }
 function programHTML(){
  const cfg=config(),p=lesson.program,st=progState;
  return `<div class="program-grid"><div class="device-pane"><p class="tiny">バーチャル micro:bit ${p==="sound"?"V2":""}</p><svg id="microbit" viewBox="0 0 280 210" aria-label="microbit LED表示"><rect x="20" y="25" width="240" height="155" rx="15" fill="#263641"/><path d="M25 55H255" stroke="#435563" stroke-width="2"/><rect x="119" y="15" width="42" height="15" rx="4" fill="#8b9fa8"/><g ${p==="button"?`data-action="button-a" role="button" tabindex="0" aria-label="仮想ボタンAの状態を切り替える" aria-pressed="${st.sensor===1}"`:'aria-hidden="true"'}><rect x="38" y="78" width="38" height="38" rx="8" fill="#98a9ad"/><text x="57" y="102" text-anchor="middle" fill="#25343d">A</text></g><rect x="204" y="78" width="38" height="38" rx="8" fill="#98a9ad"/><text x="223" y="102" text-anchor="middle" fill="#25343d">B</text>${Array.from({length:25},(_,i)=>`<rect class="micro-led" x="${99+i%5*18}" y="${52+Math.floor(i/5)*18}" width="12" height="12" rx="2" fill="#4c5358"/>`).join("")}${[53,97,140,183,227].map(x=>`<circle cx="${x}" cy="169" r="12" fill="#d6b16b"/><circle cx="${x}" cy="169" r="6" fill="#263641"/>`).join("")}</svg><p id="program-status" role="status"></p>${programInputControls()}<p class="tiny" id="serial-status">${serialActive?"実機データ受信中":"仮想センサー"}</p></div><div class="block-pane"><h3>プログラムを組み立てる</h3><div class="block forever">ずっと くり返す<div class="block inner">${p==="blink"?`<div class="block output" data-program-output="on">LEDをつける</div>${programDelayControls()}</label><div class="block output" data-program-output="off">LEDをけす</div><p>同じ時間だけ待つ</p>`:`<label>もし ${cfg[0]} </label><div class="program-operator" role="group" aria-label="条件を選ぶ"><button type="button" data-action="program-operator" data-target="lt" data-keep="operator-lt" aria-pressed="${st.op==="<"}">${p==="button"?"押していない":"より小さい"}</button><button type="button" data-action="program-operator" data-target="gt" data-keep="operator-gt" aria-pressed="${st.op===">"}">${p==="button"?"押した":"より大きい"}</button></div>${programThresholdControls()}<div class="block output" data-program-output="on">LEDをつける</div><p>そうでなければ</p><div class="block output" data-program-output="off">LEDをけす</div>`}</div></div></div>${programFlowMarkup()}</div>
  <section class="transfer"><h3>公式動画で学ぼう</h3><p class="tiny">micro:bit Educational Foundation の公式教材。再生する場合のみ外部動画を読み込みます。</p><div id="video-container"><button class="secondary" data-action="video">▶ ${esc(embeddedVideos[p][1])}を見る</button></div><h3 style="margin-top:20px">本物のmicro:bitで試そう</h3><p>MakeCodeを開いて「JavaScript」に切り替え、下のコードを貼り付けよう。USBで接続してダウンロードすれば実機で試せるよ。</p><div class="actions"><button class="secondary" data-action="copy-code">コードをコピー</button><a class="primary" href="https://makecode.microbit.org/" target="_blank" rel="noopener">MakeCodeを開く ↗</a><a class="secondary" href="${video[p]}" target="_blank" rel="noopener">公式の動画・教材 ↗</a></div><details><summary>JavaScriptコードを見る</summary><pre id="code">${esc(codeText())}</pre></details>${p==="blink"?"":'<p>実機に転送後、対応するChromeでUSBシリアルを開くとセンサー値を表示できます。MakeCode側の接続・シリアルを閉じてから試してください。</p><button class="secondary" data-action="serial">'+(serialActive?"実機データ接続を終了":"USBセンサー接続（実験機能）")+'</button>'}<p><a href="https://makecode.microbit.org/device/usb" target="_blank" rel="noopener">USB転送の公式手順 ↗</a></p><p class="tiny">Chromebookの管理設定・機種によってUSB接続できない場合があります。アプリからの直接書き込みは未対応。実機操作には先生・保護者の確認が必要です。</p></section>`;
 }
 function updateProgram(){
  if(lesson?.kind!=="program")return;
  const trace=programTrace(lesson.program,progState,Date.now()-blinkStart),on=trace.on,status=$("#program-status");
  if(status&&status.dataset.on!==String(on)){
   status.dataset.on=String(on);app.querySelectorAll(".micro-led").forEach(e=>e.setAttribute("fill",on?"#f75c5c":"#4c5358"));status.innerHTML=rubyText(on?"● LED 点灯":"○ LED 消灯");
  }
  for(const key of ["sensor","threshold","delay"]){
   const input=$("#"+key),out=$(key==="sensor"?"#sensorout":"#"+key+"-out"),v=progState[key];
   if(input&&input.value!==String(v))input.value=String(v);
   const shown=key==="delay"?v+"ms":String(v);if(out&&out.textContent!==shown)out.textContent=shown;
  }
  app.querySelectorAll("[data-program-key]").forEach(el=>{const pressed=String(Number(el.dataset.programValue)===progState[el.dataset.programKey]);if(el.getAttribute("aria-pressed")!==pressed)el.setAttribute("aria-pressed",pressed)});
  const button=$("#microbit [data-action='button-a']");if(button)button.setAttribute("aria-pressed",String(progState.sensor===1));
  const code=$("#code");if(code){const s=codeText();if(code.textContent!==s)code.textContent=s}
  paintProgramTrace(trace);refreshMissionGoal();
 }
 function programGoal(){const p=lesson.program,s=progState;return p==="blink"?s.enabled:p==="button"?programOn(1)&&!programOn(0):p==="light"?programOn(0)&&!programOn(255):p==="temp"?!programOn(15)&&programOn(40):!programOn(10)&&programOn(240)}
 async function closeSerial(){
  serialActive=false;const reader=serialReader,port=serialPort;serialReader=null;serialPort=null;
  try{await reader?.cancel()}catch{}try{await port?.close()}catch{}
 }
 async function connectSerial(){
  if(serialActive){await closeSerial();updateWorkspace();return}
  if(!navigator.serial){notify("このブラウザはWeb Serialに対応していません。MakeCodeのシリアル表示を使ってね。");return}
  const activeLesson=lesson;
  try{const port=await navigator.serial.requestPort();if(lesson!==activeLesson)return;await port.open({baudRate:115200});if(lesson!==activeLesson){await port.close();return}serialPort=port;serialActive=true;updateWorkspace();const reader=port.readable.getReader();serialReader=reader;let textBuffer="",decoder=new TextDecoder();
   try{while(serialActive&&lesson===activeLesson){const {value,done}=await reader.read();if(done)break;textBuffer+=decoder.decode(value,{stream:true});const lines=textBuffer.split(/\r?\n/);textBuffer=lines.pop().slice(-500);for(const line of lines){const m=line.match(/sensor\s*:\s*(-?\d+(?:\.\d+)?)/);if(m){const cfg=config();progState.sensor=Math.round(Math.max(cfg[1],Math.min(cfg[2],Number(m[1]))));updateProgram()}}}}finally{reader.releaseLock();if(serialReader===reader)serialReader=null}
  }catch(e){if(lesson===activeLesson)notify("USB接続できませんでした。接続許可とMakeCodeの使用状況を確認してください。")}
  finally{await closeSerial();if(lesson===activeLesson)updateWorkspace()}
 }
 function notify(msg){const node=$("#toast");node.innerHTML=rubyText(esc(msg));node.classList.add("show");clearTimeout(notify.timer);notify.timer=setTimeout(()=>node.classList.remove("show"),4500)}
 function album(){
  resetNav();course=null;setPage(`${homeLink()}<header class="lesson-head"><h1>発明アルバム</h1><p>このブラウザに保存した回路</p></header>${albums.length?albums.map((a,i)=>`<div class="album-row"><span><b>${esc(a.name)}</b><small>${esc(a.date)}・${a.parts.length}部品</small></span><button class="secondary" data-album="${i}">開く</button><button class="danger" data-delete-album="${i}">削除</button></div>`).join(""):"<p>まだ回路がないよ。実験室で保存しよう。</p>"}`);
 }
 function save(){if(albums.length>=80){notify("回路作品が80件あります。既存の作品は削除しません。バックアップを保存して、不要な作品を自分で整理してね。");return}const name=prompt(rubyEnabled()?"かいろの なまえ":"回路の名前",lesson.title);if(!name?.trim())return;const a={name:name.trim().slice(0,60),date:new Date().toLocaleDateString("ja-JP"),parts:clone(parts),wires:clone(wires)};const next=[a,...albums];if(write("albums",next)){albums=next;notify("発明アルバムに保存したよ！")}else notify("保存できません。別の画面で記録を変更していないか、保存設定を確認してください。既存の記録は上書きしません。")}
 function check(){if(!lesson||lesson.id==="free")return;const ok=missionGoalState()==="ready";if(!ok)feedback="まだ実験の目標に届いていないよ。ヒントを見て条件を見直そう。";else if(quiz!==lesson.answer)feedback="実験は成功！ 理解チェックの答えも考えてみよう。";else {completed[lesson.id]={date:new Date().toISOString(),memo:pred??""};const stored=write("completed",completed);feedback=stored?"🎉 ミッションクリア！ 研究記録に追加したよ。":"ミッションクリア！ このブラウザには保存できなかったよ。"}refreshFooter()}
 function refreshFooter(){const r=$(".reflection");if(r){const memoOpen=!!r.querySelector?.(".reflection-memo")?.open;r.outerHTML=annotate(footer());const m=$(".reflection-memo");if(m&&memoOpen)m.open=true}}
 function action(name,target=selected){
  switch(name){
   case "mission-reflect":jumpToReflection();break;
   case "mission-preview-open":openMissionPreview(target);break;
   case "mission-preview-replay":openMissionPreview(target,true);break;
   case "mission-preview-close":closeMissionPreview();break;
   case "lab-preset":case "lab-step":labButtonAction(name,target);break;
   case "lab-apparatus-stop":stopApparatus();break;
   case "lab-charge-play":chargeAction(target);break;
   case "lab-crane-move":craneAction(target);break;
   case "lab-energy-play":lampAction(target);break;
   case "program-value":programValueAction(target);break;
   case "program-boundary":if(lesson?.kind==="program"&&["light","temp","sound"].includes(lesson.program))setProgramValue("sensor",progState.threshold);break;
   case "program-operator":if(lesson?.kind==="program"&&["lt","gt"].includes(target)){progState.op=target==="lt"?"<":">";updateWorkspace()}break;
    case "visual-demo-step":visualDemoStep(target);break;
    case "mini-inquiry-predict":miniInquiryAction("predict",target);break;
    case "mini-inquiry-reveal":miniInquiryAction("reveal",target);break;
    case "mini-inquiry-reset":miniInquiryAction("reset",target);break;
    case "finder-open":finderOpen();break;
    case "finder-grade":finderUpdate({grade:target,page:0});break;
    case "finder-kind":finderUpdate({kind:target,page:0});break;
    case "finder-keyword":finderUpdate({query:target,page:0});break;
    case "finder-page":finderUpdate({page:Number(target)},true);break;
    case "finder-clear":finderUpdate({query:"",grade:"all",kind:"all",page:0});$("#finder-query")?.focus();break;
    case "finder-result":finderSelect(target);break;
    case "work-page":workPage();break;
    case "draft-export":draftExport();break;
    case "draft-apply":draftApply();break;
    case "draft-cancel":draftCancel();break;
    case "support-page":supportPage();break;
    case "asset-review":assetReviewPage(target);break;
    case "share-material":shareMaterial();break;
    case "backup-page":backupPage();break;
    case "backup-export":backupExport();break;
    case "backup-raw-export":backupExport(true);break;
    case "backup-apply":backupApply();break;
    case "backup-cancel":backupCancel();break;
    case "invent-list":inventList();break;
    case "invent-open":inventOpen(target);break;
    case "invent-op":{const [sid,op]=String(target).split(":");inventChange(sid+":op",op,name,target);break}
    case "invent-value":{const [sid,v]=String(target).split(":");inventChange(sid+":value",Number(v),name,target);break}
    case "invent-pattern":inventChange("pattern",target,name,target);break;
    case "invent-free-sensor":if(inventState)inventUpdate(InventionLab.toggleFreeSensor(inventState,target),name,target);break;
    case "invent-free-pixel":if(inventState&&/^([0-9]|1[0-9]|2[0-4])$/.test(String(target)))inventUpdate(InventionLab.editFreePixel(inventState,Number(target)),name,target);break;
    case "invent-free-clear":if(inventState)inventUpdate(InventionLab.clearFreePixels(inventState),name,target);break;
    case "invent-join":inventChange("join",target,name,target);break;
    case "invent-case":if(inventState)inventUpdate(InventionLab.selectCase(inventState,Number(target)),name,target);break;
    case "invent-trial":if(inventState)inventUpdate(InventionLab.selectTrial(inventState),name,target);break;
    case "invent-condition-scene":if(inventState)inventUpdate(InventionLab.selectConditionScene(inventState,target),name,target);break;
    case "invent-trial-value":if(inventState){const [sid,v,...rest]=String(target).split(":");if(!rest.length&&v!==undefined&&v.trim()!=="")inventUpdate(InventionLab.changeTrial(inventState,sid,Number(v)),name,target)}break;
    case "invent-test":if(inventState&&inventState.id!==InventionLab.freeId)inventUpdate({...inventState,tested:true},name);break;
    case "invent-save":inventSave();break;
    case "book-open":bookList(target,"all");break;
    case "book-grade":case "book-category":bookFilter(name,target);break;
    case "book-topic":bookDetail(target);break;
    case "book-back":bookList();break;
    case "book-answer":bookAnswer(target);break;
    case "appliance-open":applianceList();break;
    case "home-energy-open":homeEnergyPage();break;
    case "worksheet-list":worksheetListPage();break;
    case "worksheet-batch-open":worksheetBatchPage();break;
    case "worksheet-guide":worksheetGuidePage(target);break;
    case "worksheet-prep":worksheetPrepPage(target);break;
    case "worksheet-prep-preview":worksheetPrepPreview(target);break;
    case "worksheet-bridge":worksheetBridgePage(target);break;
    case "worksheet-guide-add":worksheetGuideAdd(target);break;
    case "worksheet-batch-all":worksheetBatchChange("all");break;
    case "worksheet-batch-clear":worksheetBatchChange("clear");break;
    case "worksheet-batch-group":worksheetBatchChange("group",target);break;
    case "worksheet-batch-item":worksheetBatchChange("item",target);break;
    case "worksheet-batch-preview":worksheetBatchPreview(target);break;
    case "worksheet-batch-print":if($("#ea-batch-preview")?.querySelector(".ea-batch-sheet,.ea-observation-batch-sheet"))window.print();break;
    case "worksheet-open":worksheetOpen(target);break;
    case "worksheet-lab":{const l=lessons.find(x=>x.id===target&&["lab","board","program"].includes(x.kind));if(l&&ElectricityBook.worksheetLessonLink(target))begin(l,false);break}
    case "worksheet-key":worksheetKey();break;
    case "worksheet-key-print":worksheetPrintKey();break;
    case "home-energy-time":case "home-energy-rate":case "home-energy-reset":homeEnergyAction(name,target);break;
    case "appliance-topic":applianceDetail(target);break;
    case "appliance-answer":applianceAnswer(target);break;
    case "appliance-flow-step":applianceFlowAction(target);break;
    case "appliance-part-open":appliancePartOpen(target);break;
    case "ev-speed":evLabAction("speed",target);break;
    case "ev-rate":evLabAction("rate",target);break;
    case "hp-mode":heatPumpAction("mode",target);break;
    case "hp-absorbed":heatPumpAction("absorbed",target);break;
    case "rgb-channel":rgbLabAction("channel",target);break;
    case "rgb-preset":rgbLabAction("preset",target);break;
    case "kettle-water":case "kettle-power":case "lamp-hours":case "lamp-count":case "lamp-rate":householdEnergyAction(name,target);break;
    case "classroom-list":classroomList(target);break;
    case "classroom-open":classroomOpen(target);break;
    case "classroom-project":if(classroomState)classroomUpdate(ClassroomLab.mode(classroomState,true),null,undefined,"#tc-prompt");break;
    case "classroom-prepare":case "classroom-return":if(classroomState)classroomUpdate(ClassroomLab.mode(classroomState,false),"classroom-project");break;
    case "classroom-step":if(classroomState)classroomUpdate(ClassroomLab.move(classroomState,+target),name,target);break;
    case "classroom-prev":case "classroom-next":if(classroomState?.project)classroomUpdate(ClassroomLab.move(classroomState,classroomState.step+(name==="classroom-next"?1:-1)),null,undefined,"#tc-prompt");break;
    case "classroom-reveal":case "classroom-hide":if(classroomState?.project)classroomUpdate(ClassroomLab.reveal(classroomState,name==="classroom-reveal"),name==="classroom-reveal"?"classroom-hide":"classroom-reveal",undefined,name==="classroom-reveal"?"#tc-result":undefined);break;
    case "classroom-print":classroomPrint();break;
    case "research-list":researchList(target);break;
    case "research-open":researchOpen(target);break;
    case "research-choice":if(researchState)researchUpdate(ResearchLab.toggle(researchState,+target),name,target);break;
    case "research-predict":if(researchState)researchUpdate(ResearchLab.predict(researchState,target),name,target);break;
    case "research-measure":if(researchState)researchUpdate(ResearchLab.measure(researchState,+target),name,target,"#rs-results");break;
    case "research-save":researchSave();break;
    case "research-export":researchExport();break;
    case "research-print":researchPrint();break;
    case "research-return":researchReturn();break;
    case "research-restart-request":case "research-delete-request":if(researchState){researchConfirm=name==="research-restart-request"?"restart":"delete";researchUpdate(researchState,name,target,"#rs-confirm")}break;
    case "research-cancel":researchConfirm=null;researchUpdate(researchState,"research-save");break;
    case "research-confirm":researchConfirmAction();break;
    case "inquiry-list":inquiryList(target);break;
    case "inquiry-open":inquiryOpen(target);break;
    case "inquiry-toggle":if(inquiryState&&["a","b"].includes(target)){const side=target;inquiryUpdate(InquiryLab.choose(inquiryState,side,1-inquiryState.rounds[inquiryState.round][side]),name,target)}break;
    case "inquiry-choice":if(inquiryState){const [side,value]=String(target).split(":");inquiryUpdate(InquiryLab.choose(inquiryState,side,+value),name,target)}break;
    case "inquiry-predict":if(inquiryState)inquiryUpdate(InquiryLab.predict(inquiryState,target),name,target);break;
    case "inquiry-measure":if(inquiryState)inquiryUpdate(InquiryLab.measure(inquiryState),name,target,"#iq-results");break;
    case "inquiry-answer":if(inquiryState)inquiryUpdate(InquiryLab.answer(inquiryState,target),name,target,"#iq-feedback");break;
    case "inquiry-hint":if(inquiryState){inquiryHintOpen=!inquiryHintOpen;inquiryUpdate(inquiryHintOpen?InquiryLab.hint(inquiryState):inquiryState,name)}break;
    case "inquiry-next":if(inquiryState){inquiryHintOpen=false;inquiryUpdate(InquiryLab.next(inquiryState),name);focusPageTitle();window.scrollTo(0,0)}break;
    case "inquiry-save":inquirySave();break;
    case "inquiry-export":inquiryExport();break;
    case "inquiry-print-preview":inquiryPrintPreview();break;
    case "inquiry-return":inquiryReturn();break;
    case "inquiry-restart-request":case "inquiry-delete-request":if(inquiryState){inquiryConfirm=name==="inquiry-delete-request"?"delete":"restart";inquiryUpdate(inquiryState,name,target,"#iq-confirm")}break;
    case "inquiry-confirm-cancel":inquiryConfirm=null;inquiryUpdate(inquiryState,"inquiry-save");break;
    case "inquiry-delete":inquiryDelete();break;
    case "inquiry-restart":if(inquiryState&&inquiryConfirm==="restart"){inquiryHintOpen=false;inquiryUpdate(InquiryLab.restart(inquiryState));focusPageTitle();window.scrollTo(0,0)}break;
    case "compare-open":comparePage(target);break;
    case "compare-choice":{if(compareState){const [side,n]=String(target).split(":");updateCompare(ComparisonLab.choose(compareState,side,+n),name,target)}break}
    case "compare-predict":if(compareState)updateCompare(ComparisonLab.predict(compareState,target),name,target);break;
    case "compare-measure":if(compareState)updateCompare(ComparisonLab.reveal(compareState),name);break;
    case "compare-retry":if(compareState)updateCompare({...compareState,prediction:null,measured:false},"compare-predict","a");break;
    case "nav-clear":saveNavigation({course:null});home();break;
    case "browse-courses":{const target=$("#all-courses");target?.focus({preventScroll:true});target?.scrollIntoView({block:"start"});break;}
    case "print":window.print();break;case "video":{const v=embeddedVideos[lesson.program];const target=$("#video-container");if(v&&target)target.innerHTML=annotate(`<iframe title="${esc(v[1])}" src="https://www.youtube-nocookie.com/embed/${v[0]}?cc_load_policy=1&rel=0" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0;border-radius:8px"></iframe><p class="tiny">再生できない場合は下の公式教材リンクから見よう。</p>`);break;}case "course-motion":{
    courseMotion=!courseMotion;
    write("course-motion",courseMotion);
    $("#course-motion-stage")?.classList.toggle("motion-paused",!courseMotion);
    if($(".motion-toggle"))$(".motion-toggle").innerHTML=annotate(motionLabel());
    break;
   }case "home":home();break;case "back":course==="free"?home():coursePage(course);break;case "free":free();break;case "album":album();break;
   case "real":schematic=false;updateWorkspace();break;case "schematic":schematic=true;updateWorkspace();break;
   case "undo":{movePreview=null;boardMode="wire";const a=undoStack.pop();if(a){parts=a.parts;wires=a.wires;selected=null;pending=null;wireSelected=null;wirePoints=[];wireEditing=false;updateWorkspace()}break}
   case "wire-bend":wireEditing=!wireEditing;pending=null;wirePoints=[];updateWorkspace();break;
   case "wire-straight":if(wireSelected!==null){checkpoint();wireMeta(wireSelected,[]);wireEditing=false;updateWorkspace()}break;
   case "wire-delete":if(wireSelected!==null)openWireConfirm(wireSelected);break;
   case "wire-cancel":closeWireConfirm();break;
   case "wire-confirm":removeConfirmedWire();break;
   case "reset":begin(lesson);break;case "save":save();break;
   case "board-switch":if(lesson?.kind==="board"&&parts.some(p=>p.id===target&&p.type==="switch")){const p=parts.find(p=>p.id===target);checkpoint();p.closed=!p.closed;updateWorkspace()}break;
   case "board-cancel-wire":if(lesson?.kind==="board")clearBoardConnection();break;
   case "toggle-switch":{const p=parts.find(p=>p.id===target&&p.type==="switch");if(p){checkpoint();p.closed=!p.closed;updateWorkspace()}break}
   case "delete":movePreview=null;boardMode="wire";checkpoint();parts=parts.filter(p=>p.id!==selected);wires=wires.filter(w=>!w.slice(0,2).some(t=>t.split(":")[0]===selected));selected=null;pending=null;wireSelected=null;wirePoints=[];wireEditing=false;updateWorkspace();break;
   case "flip":{
    const p=parts.find(x=>x.id===target);
    if(p&&["battery","led"].includes(p.type)){
     checkpoint();
     p.flipped=!p.flipped;
     if(lesson.id==="5-3"&&p.id==="b"){
      // Turn the cell around while the wire ends stay in the same physical positions.
      const a=p.id+":a",b=p.id+":b",opposite=terminal=>terminal===a?b:terminal===b?a:terminal;
      wires=wires.map(([from,to,...geometry])=>[opposite(from),opposite(to),...geometry]);
     }
     pending=null;
     wirePoints=[];
     updateWorkspace();
    }
    break;
   }
   case "move":if(boardMode==="move"){cancelMove()}else if(startMove(selected)){updateWorkspace()}break;
   case "hint":hint=!hint;refreshFooter();break;case "check":check();break;
   case "next":{const next=learning.after(lesson.id,completed);next?begin(learning.lesson(next)):coursePage(course);break}
   case "record":{const z=Experiments[lesson.experiment].calc(labState);observations.push({state:{...labState},result:(typeof z.value==="number"?num(z.value,4):z.value)+" "+z.unit});if(observations.length>30)observations.shift();paintLabRecords();break}
   case "clear-record":if(observations.length&&!confirm("比較の記録を消しますか？"))break;observations=[];paintLabRecords();break;
   case "blink":progState.enabled=!progState.enabled;blinkStart=Date.now();stopBlink();if(progState.enabled)blinkTimer=setInterval(updateProgram,60);updateWorkspace();break;
   case "button-a":if(lesson?.program==="button")setProgramValue("sensor",progState.sensor?0:1);break;
   case "copy-code":if(navigator.clipboard)navigator.clipboard.writeText(codeText()).then(()=>notify("コードをコピーしたよ！"),()=>notify("コード欄から手動でコピーしてね。"));else notify("コード欄から手動でコピーしてね。");break;
   case "serial":connectSerial();break;
  }
 }
 app.addEventListener("click",e=>{
  if((Date.now()<ignorePartClickUntil||Date.now()<ignoreTerminalClickUntil)&&e.target.closest("#circuit")&&e.detail!==0)return;
  const t=e.target.closest("[data-action],[data-course],[data-lesson],[data-add],[data-material],[data-coil-core],[data-coil-object],[data-terminal],[data-wire],[data-wire-pick],[data-wire-style],[data-part],[data-quiz],[data-board-bg],[data-album],[data-delete-album]");if(!t)return;
  const d=t.dataset;
  if(d.material){selectMaterial(d.material);return}
  if(d.coilCore||d.coilObject){const p=parts.find(x=>x.id===selected&&x.type==="coil");if(p){checkpoint();if(d.coilCore)p.core=d.coilCore==="yes";if(d.coilObject)p.magneticObject=d.coilObject;updateWorkspace()}return}
  if(d.wirePick!==undefined){selectWire(+d.wirePick);return}
  if(d.wireStyle){if(wireSelected!==null){checkpoint();wireMeta(wireSelected,undefined,d.wireStyle)}else wireStyle=d.wireStyle;updateWorkspace();return}
  if(d.action){action(d.action,d.target);if(["home","back","free","album","next","nav-clear","finder-open","work-page","support-page","asset-review","classroom-list","classroom-open","classroom-print","research-list","research-open","research-print","research-return","inquiry-list","inquiry-open","inquiry-return","inquiry-print-preview","compare-open","book-open","book-topic","book-back","appliance-open","appliance-topic","home-energy-open","worksheet-list","worksheet-open","worksheet-lab","worksheet-batch-open","worksheet-batch-preview","worksheet-guide","worksheet-guide-add","worksheet-bridge","worksheet-prep","worksheet-prep-preview","invent-list","invent-open","backup-page"].includes(d.action))focusPageTitle();return}if(d.course){coursePage(d.course);focusPageTitle();return}if(d.lesson){begin(lessons.find(l=>l.id===d.lesson));focusPageTitle();return}
  if(d.album!==undefined){const a=albums[+d.album];free();parts=clone(a.parts);wires=clone(a.wires);updateWorkspace();return}
  if(d.deleteAlbum!==undefined){if(confirm("このかいろを けしますか？")){const next=albums.filter((_,i)=>i!==+d.deleteAlbum);if(write("albums",next)){albums=next;album()}else notify("削除できません。別の画面で記録が変更されたか、保存領域を確認してください。")}return}
  if(d.quiz!==undefined){quiz=+d.quiz;feedback="";refreshFooter();return}
  if(d.add){if(Date.now()<ignorePaletteClickUntil&&e.detail!==0)return;addBoardPart(d.add);return}
  if(d.terminal){const key=d.terminal;wireSelected=null;wireEditing=false;selected=null;if(!pending||pending===key){pending=pending===key?null:key;wirePoints=[]}else{connectBoardTerminals(pending,key,wirePoints);pending=null;wirePoints=[]}boardMode="wire";updateWorkspace();return}
  if(d.wire!==undefined){if(Date.now()<ignoreWireClickUntil||e.target.closest("[data-bend]"))return;selectWire(+d.wire);return}
  if(d.part){selectBoardPart(d.part,!!t.closest("#circuit"));return}
  if(d.boardBg&&pending){const p=pointAt(e);if(p&&wirePoints.length<12&&!wireBlockedAt(p)){wirePoints.push(p);updateWorkspace()}return}
  if(d.boardBg&&wireEditing&&wireSelected!==null){const p=pointAt(e);if(p&&!wireBlockedAt(p)){checkpoint();addWirePoint(wireSelected,p);updateWorkspace()}return}
  if(d.boardBg&&wireSelected!==null){wireSelected=null;wireEditing=false;updateWorkspace();return}
  if(d.boardBg&&boardMode==="move"&&selected){const candidate=moveCandidate(selected,pointAt(e));if(!commitMove(candidate)){movePreview=candidate;paintMovePreview()}return}
 });
 app.addEventListener("pointerdown",e=>{
  if(beginPalettePointer(e)||beginCranePointer(e)||beginApparatusPointer(e)||beginTerminalPointer(e)||beginPartPointer(e))return;
  const group=e.target.closest("[data-wire]");if(!group||e.button>0||lesson?.kind!=="board"||confirmWire!==null)return;
  const p=pointAt(e);if(!p)return;const i=+group.dataset.wire,bend=e.target.dataset.bend;const w=wires[i];if(!w)return;
  wireDrag={i,bend:bend===undefined?null:+bend,start:p,startClient:[e.clientX,e.clientY],pointer:e.pointerId,group,original:clone(w),draft:null,moved:false};
  try{group.setPointerCapture(e.pointerId)}catch{}
 });
 app.addEventListener("pointermove",e=>{
  if(trackPalettePointer(e)||trackCranePointer(e)||trackApparatusPointer(e)||trackTerminalPointer(e)||trackPartPointer(e))return;
  const d=wireDrag;if(!d||e.pointerId!==d.pointer)return;
  if(!d.moved&&Math.hypot(e.clientX-d.startClient[0],e.clientY-d.startClient[1])<5)return;
  const p=pointAt(e);if(!p||wireBlockedAt(p))return;d.moved=true;e.preventDefault();
  const w=clone(d.original),pts=clone(w[2]?.points||[]);
  if(d.bend!==null&&pts[d.bend])pts[d.bend]=p;
  else{const a=coords(w[0]),b=coords(w[1]);if(!a||!b)return;const at=Routing.closestSegment([a,...pts,b],d.start);pts.splice(at,0,p)}
  w[2]={...w[2],style:w[2]?.style||wireStyle,points:pts};d.draft=w;
  const path=wirePath(w);d.group.querySelectorAll("path").forEach(el=>el.setAttribute("d",path));const handle=d.bend===null?null:d.group.querySelector('[data-bend="'+d.bend+'"]');if(handle){handle.setAttribute("cx",p.x);handle.setAttribute("cy",p.y)}
 });
 function finishWireDrag(e,cancel=false){
  const d=wireDrag;if(!d||d.pointer!==e.pointerId)return;wireDrag=null;
  try{d.group.releasePointerCapture(e.pointerId)}catch{}
  if(d.moved){ignoreWireClickUntil=Date.now()+400;if(!cancel&&d.draft){checkpoint();wires[d.i]=d.draft;wireSelected=d.i;wireEditing=false;selected=null;pending=null;wirePoints=[];boardMode="wire"}updateWorkspace()}
 }
 app.addEventListener("pointerup",e=>{if(!finishPalettePointer(e)&&!finishCranePointer(e)&&!finishApparatusPointer(e)&&!finishTerminalPointer(e)&&!finishPartPointer(e))finishWireDrag(e)});
 app.addEventListener("pointercancel",e=>{if(!finishPalettePointer(e,true)&&!finishCranePointer(e,true)&&!finishApparatusPointer(e,true)&&!finishTerminalPointer(e,true)&&!finishPartPointer(e,true))finishWireDrag(e,true)});
 document.addEventListener?.("keydown",e=>{if(e.key==="Escape"){if(paletteDrag){e.preventDefault();finishPalettePointer({pointerId:paletteDrag.pointer},true)}else if(craneDrag){e.preventDefault();finishCranePointer({pointerId:craneDrag.pointer},true)}else if(apparatusDrag){e.preventDefault();finishApparatusPointer({pointerId:apparatusDrag.pointer},true)}else if(confirmWire!==null){e.preventDefault();closeWireConfirm()}else if(boardMode==="move"){e.preventDefault();cancelMove()}else if(terminalDrag){e.preventDefault();finishTerminalPointer({pointerId:terminalDrag.pointer},true)}else if(lesson?.kind==="board"&&pending){e.preventDefault();clearBoardConnection()}}});
 app.addEventListener("toggle",e=>{if(e.target.id==="lab-support"&&e.target===$("#lab-support"))syncLabSupport()},true);
 // The print snapshot includes optional support without permanently expanding the screen UI.
 let printSupport=null;
 window.addEventListener?.("beforeprint",()=>{const d=$("#lab-support");if(d&&!d.open){printSupport=d;d.open=true;syncLabSupport()}});
 window.addEventListener?.("afterprint",()=>{if(printSupport&&printSupport===$("#lab-support")){printSupport.open=false;syncLabSupport()}printSupport=null});
 app.addEventListener("cancel",e=>{if(e.target.id==="mission-preview-dialog"){e.preventDefault();closeMissionPreview()}else if(e.target.id==="wire-confirm-dialog"){e.preventDefault();closeWireConfirm()}},true);
 app.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("svg [role='button']")){e.preventDefault();e.target.dispatchEvent(new MouseEvent("click",{bubbles:true}))}});
 app.addEventListener("compositionstart",e=>{if(e.target.id==="finder-query")finderComposing=true});
 app.addEventListener("compositionend",e=>{if(e.target.id==="finder-query"){finderComposing=false;finderUpdate({query:e.target.value,page:0})}});
 app.addEventListener("input",e=>{
  const t=e.target;if(t.id==="finder-query"){if(!finderComposing&&!e.isComposing)finderUpdate({query:t.value,page:0});return}if(t.dataset.researchNote){researchNote(t.dataset.researchNote,t.value);return}if(t.id==="iq-reason"||t.id==="iq-question"){inquiryText(t.id.slice(3),t.value);return}if(t.id==="iv-note"||t.id==="iv-prediction"||t.id==="iv-name"){inventText(t.id.slice(3),t.value);return}if(t.dataset.inventRange){inventRange(t.dataset.inventRange,+t.value);return}if(t.dataset.ivTrialRange){inventTrialRange(t.dataset.ivTrialRange,+t.value);return}if(t.id==="compare-note"&&compareState){compareState.note=t.value.slice(0,2000);const output=$("#compare-print-note");if(output)output.textContent=compareState.note;return}if(t.id==="memo"){pred=t.value;return}
  if(t.dataset.lab){applyLabValue(t.dataset.lab,Number(t.value));return}
  if(["sensor","threshold","delay"].includes(t.id)){setProgramValue(t.id,+t.value);return}
  if(t.id==="coil-turns"){
   const p=parts.find(p=>p.id===selected&&p.type==="coil");
   if(!p)return;
   if(!t.dataset.started){checkpoint();t.dataset.started="1"}
   p.turns=+t.value;
   const before=capturePolarityMotion();
   const {results}=Circuit.solve(parts,wires),state=coilState(p,results[p.id]);
   t.closest("label").querySelector("output").innerHTML=rubyText(t.value+" 回");
   $(".coil-preview").innerHTML=annotate(coilPreviewHTML(state));
   const boardCoil=$("#circuit .component.selected .coil-visual");
   if(boardCoil)boardCoil.innerHTML=coilVisual(state);
   if(lesson.id==="5-3"){
    $("#polarity-compass").innerHTML=polarCompass(parts,results);
    $("#polarity-readings").innerHTML=annotate(polarityReadings(results));
    animatePolarityMotion(before);
   }
   return;
  }
  if(t.id==="partvalue"){const p=parts.find(p=>p.id===selected);if(p){if(!t.dataset.started){checkpoint();t.dataset.started="1"}p.value=+t.value;const output=t.closest("label").querySelector("output");output.textContent=t.value+" "+specs[p.type].unit}}
 });
 app.addEventListener("change",e=>{const t=e.target;if(t.id==="rc-draft-file"){draftImport(t.files?.[0]);return}if(t.id==="backup-file"){backupImport(t.files?.[0]);return}if(t.id==="operator"){progState.op=t.value;updateProgram()}if(t.id==="partvalue"){updateWorkspace()}if(t.id==="coil-turns"){
  const p=parts.find(p=>p.id===selected&&p.type==="coil");
  if(p&&p.turns!==+t.value){checkpoint();p.turns=+t.value}
  delete t.dataset.started;
  const undo=$(".board-tools [data-action='undo']");
  if(undo)undo.disabled=!undoStack.length;
 }});
 home();
})();
