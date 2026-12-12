/* Explicit raster illustrations; technical graphs are data-derived. */
const DenkiVisual=(function visualFactory(){
 const source="./assets/course-illustrations.png?v=1.0.0-rc.1",W=1774,H=887;
 const courseIds=["g3","g4","g5","g6","code","mid","high","free"],names=["豆電球と乾電池","乾電池とモーター","電磁石","発電・蓄電","micro:bit","電流・電圧の計器","交流・電磁気","回路の部品"],crops={},courseNames={};
 courseIds.forEach((id,i)=>{crops[id]=[i%4*443.5,Math.floor(i/4)*443.5,443.5,443.5];courseNames[id]=names[i]});
 Object.assign(crops,{battery:[48,270,359,129],bulb:[202,38,219,237],wire:[4,142,190,245],switch:[1455,651,207,172],motor:[627,50,252,339],coil:[906,108,403,154],generator:[1460,4,310,270],solar:[1332,202,216,201],capacitor:[1552,257,100,159],led:[1646,247,123,172],resistor:[532,708,311,147],microbit:[9,467,418,344]});
 Object.assign(crops,{"feature-book":[1331,482,443,332.25],"feature-compare":[0,56,443,332.25],"feature-invent":[0,480,443,332.25]});
 const bookCrops={battery:"battery",bulb:"bulb",wire:"wire",switch:"switch",motor:"motor",coil:"coil",electromagnet:"g5",generator:"generator",solar:"solar",capacitor:"capacitor",led:"led",resistor:"resistor",microbit:"microbit"};
 const concept={materials:["金属","通しやすい","樹脂・ガラス","通しにくい"],"cell-wiring":["直列","起電力が加わる","並列","同じ極同士"],compass:["磁針","N・S","磁界","向きを知る"],ammeter:["A","電流","直列","通り道に入れる"],voltmeter:["V","電圧","並列","両端につなぐ"],galvanometer:["0","電流なし","＋ / −","向きの違い"],induction:["磁束の変化","原因","誘導起電力","結果"],ohm:["V = IR","抵抗一定","I = V ÷ R","電流を求める"],power:["P = VI","電力（W）","E = Pt","電力量（J）"],ac:["DC","向きが一定","AC","向きが交替"],"light-sensor":["明るさ","入力","基準と比較","LED出力"],"temperature-sensor":["温度","入力","基準と比較","注意表示"],"sound-sensor":["音","入力","基準と比較","合図"],"button-loop":["ボタン","入力","条件・反復","出力"]};
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]),pc=(n,d)=>Number((n/d*100).toFixed(5))+"%";

 // Only register actually generated, reviewed, locally packaged WebP images.
 // Keep an empty registry until the corresponding binary and scientific review exist.
 const reviewedBookAssets=[];
 const bookAssetKinds={exterior:"外観",detail:"拡大",cutaway:"内部のしくみ"};
 function validBookAsset(a){
  if(!a||typeof a!=="object"||a.review!=="approved"||a.creator!=="GPT Images")return false;
  if(typeof a.id!=="string"||!/^[a-z][a-z0-9-]*$/.test(a.id)||!Object.prototype.hasOwnProperty.call(bookAssetKinds,a.kind))return false;
  if(!Number.isInteger(a.revision)||a.revision<1||a.revision>999)return false;
  if(a.path!==`./assets/book/${a.id}-${a.kind}-r${a.revision}.webp`)return false;
  if(!Number.isInteger(a.width)||!Number.isInteger(a.height)||Math.min(a.width,a.height)<600||Math.max(a.width,a.height)<1200||Math.max(a.width,a.height)>4096)return false;
  if(!Number.isInteger(a.bytes)||a.bytes<1||a.bytes>1500000||typeof a.sha256!=="string"||!/^[a-f0-9]{64}$/.test(a.sha256))return false;
  if(!["alt","scope","reference","reviewedAt"].every(k=>typeof a[k]==="string"&&a[k].trim()&&a[k].length<=1200))return false;
  return /^https:\/\//.test(a.reference)&&/^\d{4}-\d{2}-\d{2}$/.test(a.reviewedAt)&&validBookRegions(a);
 }

 // Optional component focus regions are authored only after reviewing the exact image revision.
 const bookZoomLevels=[1,1.5,2,3];
 function validBookRegions(a){
  if(a.regions===undefined)return true;
  if(!Array.isArray(a.regions)||a.regions.length>20||!["cutaway","detail"].includes(a.kind))return false;
  const seen=new Set();
  for(const r of a.regions){
   if(!r||!Number.isInteger(r.part)||r.part<0||r.part>99||seen.has(r.part)||![r.x,r.y].every(n=>typeof n==="number"&&Number.isFinite(n)&&n>=0&&n<=1)||!bookZoomLevels.slice(1).includes(r.zoom))return false;
   seen.add(r.part);
  }return true;
 }
 function normalizeBookZoom(value){return bookZoomLevels.includes(value)?value:1}
 function bookViewer(a,item){
  return validBookAsset(a)?renderBookViewer(a,item,bookImage(a),false):"";
 }

 // Visual triage notes are bound to exact draft bytes, not scientific approvals.
 const draftReviewNotes={
  "wire":{"kind":"detail","sha256":"e01f917de3cb5855b740edd75c65be804697c85a863451655ed6b40879ac228c","labels":{"0":"露出している銅色のより線の表現","1":"赤い絶縁被覆の外形","2":"露出した接続部の先端（導通は未確認）"},"note":"一般化した被覆付きより線の外観拡大試作。赤い被覆と露出した銅色のより線が見える。実際の芯線の本数、材質、被覆の絶縁性能、接続部の導通、定格・寸法は未確認。赤色は極性や定格を保証しない。電流が流れるのは導体の部分で、被覆は意図しない接触を防ぐ。画像は被覆の取り外しや実物の加工・配線を指示するものではない。"},
  "resistor":{"kind":"exterior","sha256":"62b0afc23f447359067ad48d0ac2d378b07fda5774b0148c6f7bb8ed6534e863","labels":{"1":"金属のリード端子（導通は未確認）","2":"茶・黒・赤・金の色帯の表現"},"note":"一般化した4本色帯のリード抵抗器の外観試作。両端のリードと茶・黒・赤・金の色帯を観察できる。色帯は1 kΩ、許容差±5%の例を意図しているが、生成画像から実物の抵抗値、定格電力、内部抵抗体、材質、接続性能は保証できない。内部抵抗体の位置候補は設定しない。抵抗値の学習には別の正確な模式図を使用する。"},
  "coil":{"kind":"exterior","sha256":"66ca62b2c552728481fad46f82aaf878065f24048c7fca58c22b01b0cadac5e5","labels":{"0":"銅色の巻線の表現","1":"透明な巻枠の空洞の表現","2":"引き出し線の先端（接続性能は未確認）"},"note":"透明な巻枠に銅色の導線を巻いた空芯コイルの一般化した外観例。巻線、中心の空洞、引き出し線の先端が見える。巻数・導線の連続性・絶縁皮膜・材質・寸法・定格・端末処理は未確認。画像から電流の向き、磁極、磁力を断定しない。実物の製作・配線指示ではない。"},
  "compass":{"kind":"exterior","sha256":"b54aaf32931919d8b30de9411ab43deeb872138ca52eafc8b93a9195132caac4","labels":{"0":"赤白の磁針の外形（極性は未確認）","1":"中央のキャップ（支点付近の外形、内部は未確認）","2":"無数値の目盛りの表現"},"note":"透明ケース入りの方位磁針の一般化した外観例。赤白の磁針、中央の金属キャップ、無数値の目盛りが見える。色だけで実物のN極を特定しない。中央のキャップは支点付近の外形であり、実際の軸受け・支持機構は未確認。目盛りの校正、材質、寸法、磁針の磁化方向は保証しない。画像から方位を読み取らない。"},
  "galvanometer":{"kind":"exterior","sha256":"5c69fcb26be47d43f1a4f895701b7c0af73dd9a2f6cb6d1140df055308cff6e0","labels":{"0":"外部端子の外形（極性・測定範囲は未確認）","2":"中央付近の指針と無数値目盛り（測定値は読み取れない）"},"note":"中央ゼロ型検流計を意図した一般化した外観例。指針と左右の無数値目盛り、外部端子、下部の銅色巻線の表現が見える。目盛りの校正、実際のゼロ位置、検出部の構造・導通・極性・定格・寸法は未確認。内部検出部は位置候補を設定しない。画像から電流値や端子の向きを断定しない。実物は先生指定の低電圧回路で使用し、電源の両端へ直接つながない。"},
  "voltmeter":{"kind":"exterior","sha256":"c3697f4a28b5a2e88fde6f24197d92eb40a8fb2117f55c451672edb30df948b5","labels":{"0":"測定端子の外形（測定範囲・極性は未確認）","2":"指針と無数値目盛りの表現（測定値は読み取れない）"},"note":"アナログ電圧計として制作した一般化した外観例。指針、数値のない目盛り、赤黒の測定端子、ケースが見える。外観だけでは電流計と区別できず、目盛り間隔・測定範囲・極性・内部抵抗・内部方式・定格・寸法は未確認。内部測定回路の位置候補は設定しない。画像から測定値を読み取らない。実物の測定は先生が指定した低電圧器具で行い、家庭用電源は測定しない。"},
  "ammeter":{"kind":"exterior","sha256":"3963191766e7db967156121df7ab80c74fff0050c954c092e1dafaceea9ea9c5","labels":{"0":"測定端子の外形（定格・極性は未確認）","2":"指針と無数値の目盛りの表現（値を読み取る教材ではない）"},"note":"アナログ電流計を表した一般化した外観例。指針、目盛りの線、赤黒の端子、ケース下部に銅色巻線の表現が見える。目盛り間隔・測定範囲・極性・内部方式・磁石やコイルの接続・定格・寸法は未確認。測定回路の位置候補は設定しない。画像から数値を読み取らない。実際の測定は先生が指定した低電圧器具で行い、家庭用電源につながない。"},
  "solar":{"kind":"exterior","sha256":"68c8af2626bbe7760c59b3583e3b247e7ee59ab4b4b343ad6523c83246a1d20b","labels":{"0":"受光面とセルの外形の表現","2":"受光面上の銀色の集電線の表現（導通は未確認）"},"note":"結晶シリコン系光電池モジュールの一般化した外観例。受光面、セルを表した青色領域、銀色の集電線、外枠、赤黒の出力線が見える。半導体内部のpn接合・保護膜の厚さ・封止層・裏面電極・セル接続・出力線の導通や極性は画像で確定できない。半導体内部の位置候補は設定しない。実物の機種・定格・発電効率は示さない。分解・集光や家庭用電源への接続はしない。"},
  "switch":{"kind":"exterior","sha256":"e52bf97514a46bbb4b0388afe3d926581d4444b3cb67471b46e773b6fb592357","labels":{"0":"離れている固定接点の外形","1":"操作用レバーの持ち手","2":"絶縁台を表した黒い台座"},"note":"開いた状態の単極ナイフスイッチを表す一般化した外観例。金属の可動レバーと固定接点の間にすき間が見える。操作部の持ち手と台座の外形も観察できる。実際の材質・絶縁性能・定格・接触抵抗・閉じたときの機械的な適合や端子内部の導通は未確認。端子の赤黒は固定の極性を示すものではない。実物は学校指定器具を先生の指示で扱い、家庭用電源では使わない。"},
  "led":{"kind":"detail","sha256":"a64013e7facb73826f56e13f94b5b905592ccd1a1aee2072f2340f65cf803d21","labels":{"0":"発光チップを表した小さな領域","1":"外部のリード端子2本（極性は未確認）","2":"透明な封止樹脂・レンズの外形"},"note":"透明樹脂越しに、発光チップの表現、カップ状のリードフレーム、細い接続ワイヤ、二本の外部端子が見える一般化した砲弾型LEDの構造例。チップ内の接合部、実際の接続・材質・極性・発光色・定格・寸法は未確認。端子の長さや画像の見た目から極性を断定しない。非点灯時の観察イメージで、実物の分解・配線手順ではない。"},
  "capacitor":{"kind":"cutaway","sha256":"cb2d9d459e4d50bd3e2b8c995bc6b9d7b2343bb0503248f7d1c307e4e1ef52ae","labels":{"0":"巻回されたアルミ箔の表現（陽極・陰極箔は個別に特定しない）","2":"外部のリード端子2本（極性は未確認）"},"note":"リード形アルミ電解コンデンサーの一般化した切り欠き例。巻回された銀色の箔と淡褐色の電解紙を表した層、ケース、外部端子が見える。誘電体は陽極箔表面の極薄い酸化皮膜であり、紙の層とは異なるため画像上では特定しない。電解液、陽極・陰極箔の区別、箔と端子の接続、極性・定格・寸法・封止構造は未確認。層の厚さは実寸比ではない。実物は分解しない。"},
  "generator":{"kind":"detail","sha256":"2e26bdd2d9c0f080eafd2bdec5fc0079ad8aa918debff27ce18eb7ca898fdd4a","labels":{"0":"回転を入力するハンドル","1":"銅色巻線と磁石を表した発電部","2":"赤・黒の外部接続端子の外形"},"note":"透明ケースを通してハンドル、歯車、銅色巻線と磁石を表した発電部、外部接続端子が見える一般化した構造例。歯車の正確なかみ合い・歯数・増速比、磁極、回転子と固定子の具体的な関係、整流子・ブラシ、端子への導通・極性・定格は未確認。特定の実機の断面・配線・分解手順ではない。"},
  "electromagnet":{"kind":"exterior","sha256":"fbe91a5e7c40ef307bc81eb1d325329d62c107f5640ee201eded5ab55e8802d3","labels":{"0":"銅色のコイル巻線の表現","1":"露出した鉄心の外形"},"note":"コイルの巻線を表した銅色の領域と、露出した鉄心の外形の2候補。画像は通電状態や磁極を示さない。N極・S極の位置候補は設定しない。巻線の連続性、絶縁被膜、材質・寸法・定格・端末処理は未確認。実物の製作・配線指示ではない。"},
  "motor":{kind:"cutaway",sha256:"45f5a2ba1b3ddfa9b5d1e62a215c2db20a251c54571c9af0be9783ba9b557e81",labels:{0:"固定磁石を表した領域",1:"回転子の銅色巻線",2:"回転軸"},note:"小型ブラシ付き直流モーターの機能的な切り欠き例。固定磁石・巻線・軸を観察できる。整流子とブラシの正確な接触関係、巻線の接続、材質・寸法・定格は未確認。実物を分解しない。"},
  "bulb":{kind:"exterior",sha256:"a101605dee0c233aade1141d50dd049c9c098d107378cd0279fa24a8d55a46ba",labels:{0:"フィラメント",1:"ガラス球",2:"底部接点（ねじ状の口金とは別）"},note:"ガラス越しのフィラメント、ねじ状口金、底部接点を観察できる。口金内の配線は見えない。寸法・定格・材質・機種は特定しない。"},
  "battery":{kind:"exterior",sha256:"1bcb25bbabb1c426de9c834d7adac518a387dbf51092221ce849466900f1ed26",labels:{0:"突起のあるプラス端子の表現（反対側端子の面は見えない）",2:"外装"},note:"一般的な円筒形乾電池の外観イメージ。反対側の端子面と内部の電極・電解質は確認できない。実物の極性は表示で確かめる。定格・寸法・実機を特定しない。分解・短絡をしない。"},
  "appliance-fan": {
    "sha256": "93c95676ffa4c28d1f0f6bc112251138e07c60fe786812e5fc2dee155b964fb0",
    "labels": {
      "0": "モーター外形・巻線",
      "1": "回転軸",
      "2": "羽根",
      "3": "前面ガード",
      "4": "操作ボタン（内部制御部は未特定）"
    },
    "note": "ガード上端が画面外。巻線・回転子・ギアの正確な形状は未確認。操作ボタンは内部の制御回路とは区別する。"
  },
  "appliance-dryer": {
    "sha256": "d10ff57e8831f6810780fdd3a0412156db8482e6ec1ba59a5c81a4e09c335b6f",
    "labels": {
      "0": "吸込口",
      "1": "モーター・ファン付近",
      "2": "発熱体の表現",
      "4": "吹出口"
    },
    "note": "温度保護部は特定しない。発熱線が赤く見えることだけで材質や実際の運転温度は判断できない。"
  },
  "appliance-vacuum": {
    "sha256": "aac9e53aec5cd36a3aa11bee2ee697d12044f53720b8267a8cda5834be9953ea",
    "labels": {
      "1": "本体側のホース",
      "2": "紙パック",
      "3": "モーター・ファン付近",
      "4": "排気側フィルターの表現"
    },
    "note": "床側の吸込口は写っていない。ファンの正確な構造・空気経路の連続性は未確認。"
  },
  "appliance-fridge": {
    "sha256": "aa396f9c72afb39e44de2775d45cb48372489d94925c973f38fa7c8205097d04",
    "labels": {
      "0": "圧縮機の外形",
      "1": "放熱器を表した領域",
      "3": "冷却器を表した領域",
      "4": "断熱材のみ（温度制御部は未特定）"
    },
    "note": "減圧部と配管の連続性は確認できない。熱交換器の具体的な配置は実機の配管図ではなく機能例として扱う。"
  },
  "appliance-rice-cooker": {
    "sha256": "9dcc0121ef5bd4943af60e0f2ecc55ed63141b9d73c031a79ee63244f27fc08a",
    "labels": {
      "0": "内釜と米の領域",
      "1": "IHコイルを表した領域",
      "4": "ふたの内側"
    },
    "note": "IHコイルの銅色を赤熱と混同しない。内釜自体が発熱する。温度センサー・制御部、ふた構造の方式は未特定。"
  },
  "appliance-washer": {
    "sha256": "dfd821efd62dfacc075944aa04c5275d4a74154687d12adb1272428fabc97adf",
    "labels": {
      "0": "回転ドラム",
      "1": "駆動部の外形",
      "3": "排水部の外形"
    },
    "note": "回転ドラムと外槽を区別する。駆動形式、ポンプ・給水部・制御安全部の詳細は未確認。"
  },
  "appliance-led-lamp": {
    "sha256": "3fddec4f4af9e481bacce1b9316256f97a5bc40b1b55dc9e73f8281bc383aa7c",
    "labels": {
      "0": "電源部の外形",
      "3": "拡散カバー",
      "4": "放熱部"
    },
    "note": "中央の青色発光部と黄色のパッケージは実機のチップ・蛍光体の厳密な構造と同一視しない。チップ・蛍光体の位置を特定しない。"
  },
  "appliance-kettle": {
    "sha256": "3c70e7b079faccb331ff1214e1fafef9b1ad3493e879bb0f4e46cb06d9f1cbd8",
    "labels": {
      "0": "底部発熱体の表現",
      "1": "容器・底面",
      "4": "取っ手付近"
    },
    "note": "蒸気経路や沸騰検知部・保護部の位置は未特定。実際の加熱中の断面ではない。"
  },
  "appliance-ev": {
    "sha256": "e857d42c52d3acdba7cdbac2edf83bf7419a01b3ee5ebd7ac4d288d6fe4f80a1",
    "labels": {
      "0": "床下電池パックの外形",
      "2": "駆動ユニットの外形（モーター内部は未特定）",
      "3": "車輪のみ（減速機は未特定）"
    },
    "note": "銀色モジュールの役割・インバーター・充電器、駆動ユニット内部の構造は未特定。高電圧部の分解・整備図ではない。"
  },
  "appliance-aircon": {
    "sha256": "a7157d9b84476b7ff153566e123537ec50f7625154c42cfb86ee691f88d3a689",
    "labels": {
      "0": "室内熱交換器の表現",
      "1": "圧縮機の外形",
      "2": "室外熱交換器の表現",
      "4": "室内送風ファンのみ（制御部は未特定）"
    },
    "note": "冷暖房で吸熱と放熱の役割は入れ替わる。減圧部、制御部、実際の冷媒配管は未確認。"
  },
  "appliance-tv": {
    "sha256": "d4c955f756575ca8cc51f3c01ca566d76522c42b154ec2787276b27eb610bf3e",
    "labels": {
      "0": "LEDバックライトの表現",
      "3": "RGBフィルターを表した領域",
      "4": "電子基板（具体的な役割は未特定）"
    },
    "note": "層間隔と画素の大きさは誇張した分解展示。偏光板・液晶層の正確な順序と基板の具体的な機能は確定しない。"
  },
  "appliance-microwave": {
    "sha256": "ba3dc0f4a699db95e650976310911331d4b7019af59f7e1671df5a4127f99ab2",
    "labels": {
      "1": "加熱室",
      "2": "回転皿",
      "3": "扉のメッシュを表した領域"
    },
    "note": "カバー内の電波発生部・電源・制御部・安全装置は特定しない。メッシュの外観だけで遮蔽性能を判断できない。"
  }
};
 function draftReviewNote(asset){
  if(!asset||asset.review!=="draft"||asset.revision!==1||!Object.prototype.hasOwnProperty.call(draftReviewNotes,asset.id))return null;
  const note=draftReviewNotes[asset.id];
  return note.sha256===asset.sha256&&asset.kind===(note.kind||"cutaway")?note:null;
 }
 function draftRegionLabel(asset,item,part){
  const original=item?.parts?.[part]?.[0]||"部位";
  const review=draftReviewNote(asset);
  return (review?.labels?.[part]||original)+"（候補）";
 }
 function draftReviewHTML(asset,item){
  const review=draftReviewNote(asset);
  const located=new Set((asset.regions||[]).map(r=>r.part));
  const missing=item.parts.filter((_,i)=>!located.has(i)).map(p=>p[0]);
  return `<section class="ea-draft-review-note" data-draft-review-note><h4>画像の目視確認メモ（承認前）</h4><p>${review?esc(review.note):"この画像の版・ハッシュに一致する個別の目視確認メモはありません。候補の位置・名称は未確認です。"}</p><p><strong>位置候補を設定していない部品：</strong> ${missing.length?esc(missing.join("、")):"なし（全候補とも未承認）"}</p><p class="tiny">位置候補は確認用です。部品の科学的な機能は下の解説と区別し、専門確認が済むまで正式画像には登録しません。</p></section>`;
 }
 function renderBookViewer(a,item,imageHTML,draft=false){
  const regions=(a.regions||[]).filter(r=>Array.isArray(item?.parts?.[r.part])&&typeof item.parts[r.part][0]==="string");
  return `<div class="eb-image-viewer" data-book-viewer><div class="eb-image-viewport" tabindex="0" role="region" aria-label="画像の観察範囲。拡大後はスクロールして移動できます" data-zoom="1" style="--book-view-ratio:${a.width}/${a.height}">${imageHTML}</div><div class="eb-viewer-controls"><div class="eb-zoom-options" role="group" aria-label="画像の拡大率">${bookZoomLevels.map(z=>`<button type="button" class="secondary" data-book-zoom="${z}" aria-pressed="${z===1}">${z===1?"全体":z===1.5?"1.5倍":z+"倍"}</button>`).join("")}</div><p class="eb-zoom-status" role="status">全体表示</p><div class="eb-pan-options" role="group" aria-label="画像の観察位置">${[["left","← 左"],["up","↑ 上"],["down","↓ 下"],["right","右 →"]].map(([k,label])=>`<button type="button" class="secondary" data-book-pan="${k}" disabled>${label}</button>`).join("")}</div>${regions.length?`<p><strong>${draft?"部位の位置候補（未確認）":"部分を選んで拡大"}</strong></p><div class="eb-focus-options">${regions.map(r=>`<button type="button" class="secondary" data-book-focus-x="${r.x}" data-book-focus-y="${r.y}" data-book-focus-zoom="${r.zoom}">${esc(draft?draftRegionLabel(a,item,r.part):item.parts[r.part][0])}</button>`).join("")}</div>`:""}<p class="tiny">拡大して移動し、細部を観察しよう。全体を選ぶと元に戻ります。拡大は表示倍率で、原本の解像度は変わりません。</p></div></div>`;
 }
 function hydrateBookViewers(root){
  for(const viewer of root.querySelectorAll("[data-book-viewer]")){
   if(viewer.dataset.viewerBound)continue;
   const viewport=viewer.querySelector(".eb-image-viewport"),frame=viewport?.querySelector(".dv-dedicated"),status=viewer.querySelector(".eb-zoom-status");
   if(!viewport||!frame||!status)continue;viewer.dataset.viewerBound="1";
   let zoom=1;
   const clamp=n=>Math.max(0,Math.min(1,n));
   function show(next,focusX,focusY){
    if(!frame.classList.contains("dv-ready"))return;
    const cx=Number.isFinite(focusX)?clamp(focusX):zoom===1?.5:clamp((viewport.scrollLeft+viewport.clientWidth/2)/Math.max(1,frame.offsetWidth));
    const cy=Number.isFinite(focusY)?clamp(focusY):zoom===1?.5:clamp((viewport.scrollTop+viewport.clientHeight/2)/Math.max(1,frame.offsetHeight));
    zoom=normalizeBookZoom(next);viewport.dataset.zoom=String(zoom);frame.style.width=(zoom*100)+"%";
    viewport.scrollLeft=zoom===1?0:cx*frame.offsetWidth-viewport.clientWidth/2;
    viewport.scrollTop=zoom===1?0:cy*frame.offsetHeight-viewport.clientHeight/2;
    for(const button of viewer.querySelectorAll("[data-book-zoom]"))button.setAttribute("aria-pressed",String(Number(button.dataset.bookZoom)===zoom));
    for(const button of viewer.querySelectorAll("[data-book-pan]"))button.disabled=zoom===1;
    status.textContent=zoom===1?"全体表示":zoom+"倍で表示中";
   }
   viewer.addEventListener("click",e=>{
    const button=e.target.closest("button");if(!button||!viewer.contains(button)||button.disabled||!frame.classList.contains("dv-ready"))return;
    if(button.hasAttribute("data-book-zoom"))show(Number(button.dataset.bookZoom));
    else if(button.hasAttribute("data-book-focus-x"))show(Number(button.dataset.bookFocusZoom),Number(button.dataset.bookFocusX),Number(button.dataset.bookFocusY));
    else if(button.hasAttribute("data-book-pan")&&zoom>1){
     const dx=viewport.clientWidth*.4,dy=viewport.clientHeight*.4,direction=button.dataset.bookPan;
     if(direction==="left")viewport.scrollLeft-=dx;else if(direction==="right")viewport.scrollLeft+=dx;else if(direction==="up")viewport.scrollTop-=dy;else if(direction==="down")viewport.scrollTop+=dy;
    }
   });
  }
 }
 function bookAssetsFor(id,entries=reviewedBookAssets){
  if(!Array.isArray(entries))return [];
  const found=new Map();
  for(const a of entries)if(validBookAsset(a)&&a.id===id&&(!found.has(a.kind)||a.revision>found.get(a.kind).revision))found.set(a.kind,a);
  return Object.keys(bookAssetKinds).map(k=>found.get(k)).filter(Boolean);
 }
 function bookImage(a,thumbnail=false){
  return validBookAsset(a)?renderBookImage(a,a.path,thumbnail):"";
 }
 function renderBookImage(a,src,thumbnail=false){
  return `<span class="dv-dedicated ${thumbnail?"dv-dedicated-thumb":""}" data-visual-kind="dedicated" data-visual-id="${esc(a.id)}" data-book-kind="${esc(a.kind)}" style="--book-image-ratio:${a.width}/${a.height}"><span class="dv-book-fallback">${esc(a.alt)}<small>画像を読み込み中</small></span><img src="${esc(src)}" width="${a.width}" height="${a.height}" alt="${thumbnail?"":esc(a.alt)}" decoding="async" draggable="false" data-book-image></span>`;
 }
 function bookCardArt(item){
  const a=bookAssetsFor(item.id).find(x=>x.kind==="exterior");
  return a?bookImage(a,true):bookArt(item);
 }
 function bookGallery(item,entries=reviewedBookAssets){
  const assets=bookAssetsFor(item.id,entries);
  if(!assets.length)return "";
  return `<section class="eb-panel eb-image-gallery" aria-label="器具の専用画像"><h2>外観・内部をじっくり観察</h2><p>生成イラストです。配線指示や実物分解の手順ではありません。</p><div class="eb-image-grid">${assets.map(a=>`<figure class="eb-image-figure">${bookViewer(a,item)}<figcaption><strong>${bookAssetKinds[a.kind]}</strong><p>${esc(a.scope)}</p><a href="${esc(a.path)}" target="_blank" rel="noopener noreferrer" class="eb-open-image">画像を大きく見る（別タブ）</a><small>生成：GPT Images ・ 内容確認：${esc(a.reviewedAt)} ・ <a href="${esc(a.reference)}" target="_blank" rel="noopener noreferrer">参照資料</a></small></figcaption></figure>`).join("")}</div></section>`;
 }
 function hydrateDedicated(root){
  for(const img of root.querySelectorAll("img[data-book-image]")){
   if(img.dataset.bookBound)continue;img.dataset.bookBound="1";
   const update=()=>{
    const frame=img.closest(".dv-dedicated"),ready=img.complete&&img.naturalWidth===Number(img.getAttribute("width"))&&img.naturalHeight===Number(img.getAttribute("height"));
    const missing=img.complete&&!ready;
    frame?.classList.toggle("dv-ready",ready);frame?.classList.toggle("dv-missing",missing);
    frame?.closest(".eb-image-figure")?.classList.toggle("dv-ready",ready);
    if(missing){const msg=frame?.querySelector(".dv-book-fallback small");if(msg)msg.textContent="画像を表示できません。下の説明を読んでね。";}
   };
   img.addEventListener("load",update);img.addEventListener("error",update);update();
  }
 }

 // Local draft preview packs never enter reviewedBookAssets, storage, or the PWA cache.
 const draftIds=["appliance-fan","appliance-dryer","appliance-vacuum","appliance-fridge","appliance-rice-cooker","appliance-washer","appliance-microwave","appliance-aircon","appliance-tv","appliance-kettle","appliance-led-lamp","appliance-ev"];
 const maxDraftPackEntries=6;
 const draftFileLimit=16_000_000;
 const draftRequire=(ok,msg)=>{if(!ok)throw Error(msg)};
 function parseDraftPack(raw,lookup,scope="appliance"){
  draftRequire(scope==="appliance"||scope==="apparatus","試作画像の区分が不正です。");
  const apparatus=scope==="apparatus";
  draftRequire(raw&&raw.schemaVersion===1&&raw.kind===(apparatus?"denki-local-apparatus-preview":"denki-local-draft-preview")&&raw.review==="draft","試作画像パックの形式が違います。");
  draftRequire(Array.isArray(raw.entries)&&raw.entries.length>=1&&raw.entries.length<=maxDraftPackEntries,"画像の件数が不正です。");
  let total=0;const seen=new Set();
  return raw.entries.map(a=>{
   draftRequire(a&&typeof a.id==="string"&&(apparatus?/^[a-z][a-z0-9-]*$/.test(a.id)&&!a.id.startsWith("appliance-"):draftIds.includes(a.id))&&!seen.has(a.id)&&lookup(a.id),"製品IDが不正、または重複しています。");seen.add(a.id);
   draftRequire(a.review==="draft"&&(apparatus?["exterior","detail","cutaway"].includes(a.kind):a.kind==="cutaway")&&a.creator==="GPT Images","試作画像だけを読み込めます。");
   draftRequire(Number.isInteger(a.revision)&&a.revision>=1&&a.revision<=999,"画像の版が不正です。");
   draftRequire(Number.isInteger(a.width)&&Number.isInteger(a.height)&&Math.min(a.width,a.height)>=600&&Math.max(a.width,a.height)>=1200&&Math.max(a.width,a.height)<=4096,"画像の寸法が範囲外です。");
   draftRequire(Number.isInteger(a.bytes)&&a.bytes>=30&&a.bytes<=1_500_000&&typeof a.sha256==="string"&&/^[a-f0-9]{64}$/.test(a.sha256),"画像のサイズまたはハッシュが不正です。");
   total+=a.bytes;draftRequire(total<=9_000_000,"画像全体の容量が大きすぎます。");
   draftRequire(typeof a.webp==="string"&&a.webp.length===4*Math.ceil(a.bytes/3)&&/^[A-Za-z0-9+/]+={0,2}$/.test(a.webp),"画像データの形式が不正です。");
   draftRequire(Array.isArray(a.regions)&&validBookRegions(apparatus&&a.kind==="exterior"?{...a,kind:"detail"}:a)&&a.regions.every(r=>r.part<lookup(a.id).parts.length),"部位の位置候補が不正です。");
   return {id:a.id,kind:a.kind,revision:a.revision,width:a.width,height:a.height,bytes:a.bytes,sha256:a.sha256,review:"draft",regions:a.regions.map(r=>({part:r.part,x:r.x,y:r.y,zoom:r.zoom})),webp:a.webp,alt:lookup(a.id).name+"の生成による"+(a.kind==="exterior"?"外観":a.kind==="detail"?"拡大":"内部構造")+"の試作画像"};
  });
 }
 // Each input file retains its six-image contract; two distinct packs can be viewed together.
 function parseDraftPacks(rawPacks,lookup,scope="appliance"){
  draftRequire(Array.isArray(rawPacks)&&rawPacks.length>=1&&rawPacks.length<=2,"JSONファイルは1〜2個選んでください。");
  const seen=new Set(),rows=[];let total=0;
  for(const raw of rawPacks)for(const a of parseDraftPack(raw,lookup,scope)){
   draftRequire(!seen.has(a.id),"同じ製品の試作画像が複数のファイルにあります。");
   seen.add(a.id);total+=a.bytes;
   draftRequire(rows.length<12&&total<=18_000_000,"試作画像全体の容量が大きすぎます。");
   rows.push(a);
  }
  return rows;
 }
 async function verifyDraftPack(raw,lookup,scope="appliance"){return verifyDraftPacks([raw],lookup,scope)}
 async function verifyDraftPacks(rawPacks,lookup,scope="appliance"){
  const rows=parseDraftPacks(rawPacks,lookup,scope);
  draftRequire(typeof crypto!=="undefined"&&crypto.subtle,"安全な画像検証にはHTTPSまたはlocalhostが必要です。");
  for(const a of rows){
   const bytes=Uint8Array.from(atob(a.webp),c=>c.charCodeAt(0));
   draftRequire(bytes.length===a.bytes&&String.fromCharCode(...bytes.slice(0,4))==="RIFF"&&String.fromCharCode(...bytes.slice(8,12))==="WEBP","WebP画像のデータが不正です。");
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
   draftRequire(digest===a.sha256,"画像のハッシュが一致しません。");
   const img=new Image();img.src="data:image/webp;base64,"+a.webp;
   try{await img.decode()}catch{throw Error("画像を読み込めません。")}
   draftRequire(img.naturalWidth===a.width&&img.naturalHeight===a.height,"画像の実寸が記録と違います。");
  }
  return rows;
 }
 function draftPreviewPanel(scope="appliance"){
  if(scope==="apparatus")return '<details class="eb-panel ea-draft-preview" data-draft-preview="apparatus"><summary>先生・制作者用：器具の試作画像を端末から読み込む</summary><p><strong>レビュー専用・未確認の生成イラスト</strong>。外観・拡大・断面の試作を観察します。公開教材や配線・分解の指示ではありません。</p><label class="ea-draft-file-label">器具用プレビューパック（JSON・最大2ファイル）<input type="file" accept=".json,application/json" multiple data-draft-file></label><button type="button" class="secondary" data-draft-clear disabled>読み込んだ画像を消す</button><p data-draft-status role="status" aria-live="polite">最大12項目。家電用のJSONとは別形式です。</p><div data-draft-content></div><p class="tiny">このページ内のメモリだけに保持します。外部送信、学習記録への保存、正式登録は行いません。</p></details>';
  return '<details class="eb-panel ea-draft-preview" data-draft-preview><summary>先生・制作者用：試作画像を端末から読み込む</summary><p><strong>レビュー専用・未確認の生成イラスト</strong>。公開教材ではありません。実際の機種の断面・修理手順ではなく、部位の位置も候補です。</p><label class="ea-draft-file-label">試作プレビューパック（JSON・最大2ファイル）<input type="file" accept=".json,application/json" multiple data-draft-file></label><button type="button" class="secondary" data-draft-clear disabled>読み込んだ画像を消す</button><p data-draft-status role="status" aria-live="polite">第1弾と第2弾は2ファイルを同時に選ぶと、最大12製品をまとめて見られます。</p><div data-draft-content></div><p class="tiny">画像はこのページ内だけに保持します。外部送信、学習記録への保存、公開・承認への変更は行いません。</p></details>';
 }
 // Review coordinates are an independent, unapproved session object.
 // Never mutate the imported preview or attach edited positions to prior visual triage notes.
 function draftRegionCandidate(item,part,x,y,zoom){
  if(!Array.isArray(item?.parts)||!Number.isInteger(part)||part<0||part>=item.parts.length||![x,y].every(v=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=1)||![1.5,2,3].includes(zoom))return null;
  return {part,x:Math.round(x*10000)/10000,y:Math.round(y*10000)/10000,zoom};
 }
 function draftRegionEdit(asset,item,regions,action,part,x,y,zoom){
  if(!asset||asset.review!=="draft"||!Array.isArray(item?.parts)||asset.id!==item.id)return null;
  const map=new Map();
  for(const r of Array.isArray(regions)?regions:[]){const candidate=draftRegionCandidate(item,r?.part,r?.x,r?.y,r?.zoom);if(candidate)map.set(candidate.part,candidate)}
  if(action==="reset"){map.clear();for(const r of asset.regions||[]){const candidate=draftRegionCandidate(item,r.part,r.x,r.y,r.zoom);if(candidate)map.set(candidate.part,candidate)}}
  else if(action==="set"){const candidate=draftRegionCandidate(item,part,x,y,zoom);if(!candidate)return null;map.set(part,candidate)}
  else if(action==="remove"){if(!Number.isInteger(part)||part<0||part>=item.parts.length)return null;map.delete(part)}
  else if(action!=="read")return null;
  return [...map.values()].sort((a,b)=>a.part-b.part);
 }
 function draftRegionExport(asset,item,regions){
  if(!asset||asset.review!=="draft"||asset.id!==item?.id||!Number.isInteger(asset.revision)||asset.revision<1||asset.revision>999||!["exterior","detail","cutaway"].includes(asset.kind)||typeof asset.sha256!=="string"||!/^[a-f0-9]{64}$/.test(asset.sha256))return null;
  if(!Array.isArray(regions)||regions.some(r=>!draftRegionCandidate(item,r?.part,r?.x,r?.y,r?.zoom))||new Set(regions.map(r=>r.part)).size!==regions.length)return null;
  const clean=draftRegionEdit(asset,item,regions,"read");if(!clean)return null;
  return {schemaVersion:1,kind:"denki-local-apparatus-region-candidates",review:"draft",entry:{id:asset.id,kind:asset.kind,revision:asset.revision,sha256:asset.sha256,regions:clean}};
 }
 function draftRegionEditorHTML(asset,item,regions,part=0){
  const saved=regions.find(r=>r.part===part),x=saved?.x??.5,y=saved?.y??.5,zoom=saved?.zoom??2;
  return `<section class="ea-region-editor" data-region-editor><h4>部位の位置候補を編集（承認ではありません）</h4><p>部位を選び、上の画像の位置をクリックするか、横・縦の位置を調整してください。見えない部位は無理に設定せず削除してください。</p><div class="ea-region-parts" role="group" aria-label="編集する部位">${item.parts.map(([name],i)=>`<button type="button" class="secondary" data-region-part="${i}" aria-pressed="${i===part}">${regions.some(r=>r.part===i)?"✓":"○"} ${esc(name)}</button>`).join("")}</div><p><strong>選択中：</strong>${esc(item.parts[part][0])}</p><div class="ea-region-controls"><label>横位置（左0・右100%） <output data-region-value="x">${Math.round(x*1000)/10}%</output><input type="range" data-region-coordinate="x" min="0" max="1000" step="1" value="${Math.round(x*1000)}"></label><label>縦位置（上0・下100%） <output data-region-value="y">${Math.round(y*1000)/10}%</output><input type="range" data-region-coordinate="y" min="0" max="1000" step="1" value="${Math.round(y*1000)}"></label></div><div class="ea-region-zoom" role="group" aria-label="候補の拡大率">${[1.5,2,3].map(z=>`<button type="button" class="secondary" data-region-zoom="${z}" aria-pressed="${z===zoom}">${z}倍</button>`).join("")}</div><div class="ea-region-actions"><button type="button" class="primary" data-region-action="set">この位置を候補にする</button><button type="button" class="secondary" data-region-action="remove" ${saved?"":"disabled"}>選択部位の候補を削除</button><button type="button" class="secondary" data-region-action="reset">読み込み時の候補に戻す</button><button type="button" class="secondary" data-region-action="export">この画像の候補JSONを保存</button></div><p data-region-status role="status">${regions.length} / ${item.parts.length} 部位に候補あり（未承認）</p><p class="tiny">保存するJSONは画像ID・種類・版・SHA-256と候補座標だけです。画像本体・学習記録は含めず、元の画像パックを上書きしません。別の画像への流用・正式承認はできません。</p></section>`;
 }
 function bindDraftRegionEditor(content,asset,item,regions,onChange){
  const slot=content.querySelector("[data-region-slot]"),frame=content.querySelector(".eb-image-viewport .dv-dedicated"),image=frame?.querySelector("img[data-book-image]");
  if(!slot||!frame||!image)return;
  const marker=document.createElement("span");marker.className="ea-region-marker";marker.setAttribute("aria-hidden","true");frame.append(marker);
  let current=regions,part=0,x=.5,y=.5,zoom=2;
  function paint(){
   marker.style.left=(x*100)+"%";marker.style.top=(y*100)+"%";marker.textContent=String(part+1);
   for(const axis of ["x","y"]){const v=axis==="x"?x:y,range=slot.querySelector('[data-region-coordinate="'+axis+'"]'),out=slot.querySelector('[data-region-value="'+axis+'"]');if(range)range.value=String(Math.round(v*1000));if(out)out.textContent=(Math.round(v*1000)/10)+"%";}
   for(const btn of slot.querySelectorAll("[data-region-zoom]"))btn.setAttribute("aria-pressed",String(Number(btn.dataset.regionZoom)===zoom));
  }
  function render(message){
   const saved=current.find(r=>r.part===part);x=saved?.x??.5;y=saved?.y??.5;zoom=saved?.zoom??2;
   slot.innerHTML=draftRegionEditorHTML(asset,item,current,part);
   if(message)slot.querySelector("[data-region-status]").textContent=message+"・"+current.length+" / "+item.parts.length+" 部位（未承認）";
   paint();
  }
  image.addEventListener("click",e=>{
   if(!frame.classList.contains("dv-ready"))return;
   const rect=image.getBoundingClientRect();if(!rect.width||!rect.height)return;
   const pos=draftRegionCandidate(item,part,(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height,zoom);
   if(!pos)return;x=pos.x;y=pos.y;paint();
   slot.querySelector("[data-region-status]").textContent="位置を選びました。「この位置を候補にする」で記録します（未承認）。";
  });
  slot.addEventListener("input",e=>{const axis=e.target.dataset.regionCoordinate;if(!["x","y"].includes(axis))return;const v=Number(e.target.value)/1000;if(!Number.isFinite(v)||v<0||v>1)return;if(axis==="x")x=v;else y=v;paint();});
  slot.addEventListener("click",e=>{
   const button=e.target.closest("button");if(!button||button.disabled||!slot.contains(button))return;
   if(button.hasAttribute("data-region-part")){const next=Number(button.dataset.regionPart);if(!Number.isInteger(next)||next<0||next>=item.parts.length)return;part=next;render();slot.querySelector('[data-region-part][aria-pressed="true"]')?.focus({preventScroll:true});return}
   if(button.hasAttribute("data-region-zoom")){const z=Number(button.dataset.regionZoom);if([1.5,2,3].includes(z)){zoom=z;paint()}return}
   const action=button.dataset.regionAction;
   if(action==="export"){
    const data=draftRegionExport(asset,item,current);if(!data)return;
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+"\n"],{type:"application/json"}));
    const link=document.createElement("a");link.href=url;link.download="denki-"+asset.id+"-"+asset.kind+"-r"+asset.revision+"-region-candidates.json";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    slot.querySelector("[data-region-status]").textContent="未承認の候補JSONをダウンロードしました。";return;
   }
   if(!["set","remove","reset"].includes(action))return;
   const next=draftRegionEdit(asset,item,current,action,part,x,y,zoom);if(!next)return;
   current=next;onChange(next);render(action==="set"?"位置候補を記録しました":action==="remove"?"位置候補を削除しました":"元の候補に戻しました");
   const focused=slot.querySelector('[data-region-action="'+action+'"]');(focused&&!focused.disabled?focused:slot.querySelector('[data-region-part][aria-pressed="true"]'))?.focus({preventScroll:true});
  });
  render();
 }
 function hydrateDraftPreview(root){
  for(const panel of root.querySelectorAll("[data-draft-preview]")){
   if(panel.dataset.draftBound)continue;
   const input=panel.querySelector("[data-draft-file]"),clear=panel.querySelector("[data-draft-clear]"),status=panel.querySelector("[data-draft-status]"),content=panel.querySelector("[data-draft-content]");
   if(!input||!clear||!status||!content)continue;
   panel.dataset.draftBound="1";let ticket=0,rows=[],selected=null;const regionEdits=new Map();
   const scope=panel.dataset.draftPreview==="apparatus"?"apparatus":"appliance";
   const lookup=id=>scope==="apparatus"?ElectricityBook.get(id):ElectricityBook.getAppliance(id);
   function show(id){
    const a=rows.find(x=>x.id===id),item=lookup(id);if(!a||!item)return;
    selected=id;
    content.innerHTML=`<div class="ea-draft-switch" role="group" aria-label="試作画像の製品選択">${rows.map(x=>`<button type="button" class="secondary" data-draft-topic="${esc(x.id)}" aria-pressed="${x.id===selected}">${esc(lookup(x.id).name)}</button>`).join("")}</div><section class="ea-draft-view"><h3>${esc(item.name)} <small>試作・未確認</small></h3><p>${esc(item.summary)}</p><figure class="eb-image-figure">${renderBookViewer(a,item,renderBookImage(a,"data:image/webp;base64,"+a.webp),true)}<figcaption>実寸 ${a.width} × ${a.height}px ・ 画像の版 r${a.revision} ・ ${bookAssetKinds[a.kind]} ・ 部位候補 ${a.regions.length}/${item.parts.length}</figcaption></figure>${draftReviewHTML(a,item)}${scope==="apparatus"?'<div data-region-slot></div>':""}<details><summary>部品の機能解説（画像位置とは別）</summary><dl>${item.parts.map(([name,desc])=>`<dt><strong>${esc(name)}</strong></dt><dd>${esc(desc)}</dd>`).join("")}</dl></details></section>`;
    hydrateDedicated(content);hydrateBookViewers(content);
    if(scope==="apparatus"){const candidates=regionEdits.get(id)||draftRegionEdit(a,item,a.regions,"read");bindDraftRegionEditor(content,a,item,candidates,next=>regionEdits.set(id,next));}
   }
   input.addEventListener("change",async()=>{
    const files=Array.from(input.files||[]);if(!files.length)return;
    const current=++ticket;input.value="";status.textContent="画像データを検証しています…";panel.setAttribute("aria-busy","true");
    try{
     draftRequire(files.length<=2,"JSONファイルは1〜2個選んでください。");
     const rawPacks=[];
     for(const file of files){
      draftRequire(file.size>0&&file.size<=draftFileLimit,"ファイルが空か容量が大きすぎます。");
      rawPacks.push(JSON.parse(await file.text()));
      if(current!==ticket||!panel.isConnected)return;
     }
     const result=await verifyDraftPacks(rawPacks,lookup,scope);
     if(current!==ticket||!panel.isConnected)return;
     rows=result;regionEdits.clear();clear.disabled=false;show(rows[0].id);status.textContent=rows.length+(scope==="apparatus"?"項目":"製品")+"の試作画像を読み込みました（未確認）。";
    }catch(e){if(current===ticket&&panel.isConnected)status.textContent="読み込みできませんでした。 "+(e instanceof SyntaxError?"JSONの形式を確認してください。":e.message);}
    finally{if(current===ticket)panel.removeAttribute("aria-busy");}
   });
   clear.addEventListener("click",()=>{ticket++;rows=[];selected=null;regionEdits.clear();content.replaceChildren();clear.disabled=true;input.value="";panel.removeAttribute("aria-busy");status.textContent="試作画像を消しました。";input.focus();});
   content.addEventListener("click",e=>{const b=e.target.closest("[data-draft-topic]");if(b&&content.contains(b)){show(b.dataset.draftTopic);content.querySelector('[data-draft-topic][aria-pressed="true"]')?.focus({preventScroll:true});}});
  }
 }
 function photo(id,label,extra=""){
  const c=crops[id]||crops.g3,[x,y,w,h]=c;
  return `<span class="dv-art ${extra}" data-visual-kind="raster" data-visual-id="${esc(id)}" style="--dv-ratio:${w}/${h};--dv-aspect:${w/h};--dv-w:${pc(W,w)};--dv-h:${pc(H,h)};--dv-x:${pc(-x,w)};--dv-y:${pc(-y,h)}"><span class="dv-fallback">${esc(label||courseNames[id]||id)}<small>器具イメージ</small></span><img src="${source}" width="${W}" height="${H}" alt="" decoding="async" draggable="false" data-dv-image data-crop="${c.join(",")}"></span>`;
 }
 function hydrate(root){
  hydrateDedicated(root);hydrateBookViewers(root);hydrateDraftPreview(root);
  for(const img of root.querySelectorAll("img[data-dv-image]")){
   if(img.dataset.dvBound)continue;img.dataset.dvBound="1";
   const update=()=>{const loaded=img.complete&&img.naturalWidth>0;img.classList.toggle("dv-loaded",loaded);const parent=img.closest(".dv-art");parent?.classList.toggle("dv-missing",img.complete&&!img.naturalWidth);parent?.classList.toggle("dv-ready",loaded)};
   img.addEventListener("load",update);img.addEventListener("error",update);update();
  }
 }
 function featureArt(id){return photo(id==="book"?"feature-book":id==="compare"?"feature-compare":"feature-invent",id==="book"?"電気の道具":id==="compare"?"回路をくらべる":"プログラミング","dv-feature-art")}
 function conceptArt(values,id){return `<span class="dv-concept" data-visual-kind="concept" data-visual-id="${esc(id)}"><span class="dv-concept-cell"><strong>${esc(values[0])}</strong><small>${esc(values[1])}</small></span><span class="dv-concept-arrow" aria-hidden="true">·</span><span class="dv-concept-cell"><strong>${esc(values[2])}</strong><small>${esc(values[3])}</small></span></span>`}
 function meterDiagram(id){
 const voltage=id==="voltmeter";
 const wires=voltage?'M32 65H92M145 65H268V138H166M134 138H32V65M68 65V105H99M137 105H180V65':'M32 65H92M145 65H179M215 65H268V138H166M134 138H32V65';
 return `<svg viewBox="0 0 300 178" role="img" aria-label="${voltage?"抵抗器の両端に電圧計を並列につなぐ。左側がプラス、右側がマイナス。":"電流計を抵抗器と直列につなぐ。左側がプラス、右側がマイナス。"}" class="dv-meter-graph"><g stroke="#416877" stroke-width="2.7" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${wires}"/><rect x="92" y="55" width="53" height="20" rx="2"/><path d="M134 138H146M154 138H166M146 121V155M154 128V148"/>${voltage?'<circle cx="118" cy="105" r="19" fill="#fffdf8"/><circle cx="68" cy="65" r="2.4" fill="#416877"/><circle cx="180" cy="65" r="2.4" fill="#416877"/>':'<circle cx="197" cy="65" r="18" fill="#fffdf8"/>'}</g><g fill="#254c5c" font-size="13" font-family="system-ui,sans-serif" text-anchor="middle"><text x="119" y="45">抵抗器</text><text x="${voltage?118:197}" y="${voltage?110:70}" font-size="20" font-weight="700">${voltage?"V":"A"}</text><text data-battery-polarity="positive" x="124" y="156" font-size="13">＋</text><text data-battery-polarity="negative" x="176" y="156" font-size="13">−</text><text data-meter-polarity="positive" x="${voltage?91:170}" y="${voltage?96:51}" font-size="12">＋</text><text data-meter-polarity="negative" x="${voltage?145:224}" y="${voltage?96:51}" font-size="12">−</text><text x="150" y="172">${voltage?"電圧計は並列":"電流計は直列"}</text></g></svg>`;
}
 function bookArt(item){
 const id=item.id;
 if(id==="ohm"||id==="ac"||id==="cell-wiring"||id==="ammeter"||id==="voltmeter"){
  let inner;
  if(id==="ohm")inner=chart("mid",1);
  else if(id==="ac")inner=chart("high",1);
  else if(id==="cell-wiring")inner=`<span class="dv-book-pair"><span><strong>直列</strong>${ComparisonLab.diagram("cell-connection",0)}</span><span><strong>並列</strong>${ComparisonLab.diagram("cell-connection",1)}</span></span>`;
  else inner=meterDiagram(id);
  return `<span class="dv-book-technical" data-visual-kind="technical" data-visual-id="${esc(id)}">${inner}</span>`;
 }
 return bookCrops[id]?photo(bookCrops[id],item.name,"dv-book-art"):conceptArt(concept[id]||[item.name,"しくみ","実験","確かめる"],id);
}
 function bookCaption(item){return bookCrops[item.id]?"器具の外観イメージ（生成イラスト・配線指示ではありません）":"働き・関係を表す学習図（実物の断面ではありません）"}
 const tasks={streetlight:["明るさ","暗いとき","ライト","点灯"],temperature:["温度","高いとき","注意","表示"],"sound-indicator":["音","大きいとき","合図","表示"],"button-signal":["ボタン","押したとき","合図","表示"],"eco-light":["暗さ ＋ 利用中","AND","ライト","点灯"],"manual-assist":["暗さ ＋ ボタン","OR","ライト","点灯"],"dual-signal":["音 ＋ ボタン","OR","合図","表示"],"warm-use":["温度 ＋ 利用中","AND","注意","表示"],"quiet-reading":["暗さ ＋ 静か","AND","合図","表示"],"study-light":["暗さ・静か・利用中","3条件","ライト","点灯"]};
 function taskArt(id){return conceptArt(tasks[id]||tasks.streetlight,id)}
 const demos={
  g3:{title:"スイッチで電気の通り道を変える",choices:["切（開く）","入（閉じる）"],lesson:"3-3",note:"画面内の簡易回路。電球の明るさは電力を目安にしているよ。"},
  g4:{title:"同じ豆電球で乾電池のつなぎ方を比べる",choices:["1個","2個・直列","2個・並列"],lesson:"4-1",note:"同じ種類・状態の1.5V電池、豆電球10Ω、電池の内部抵抗を含むモデル。"},
  g5:{title:"巻き数だけを変えて磁力の目安を調べる",choices:["40回","120回","200回"],lesson:"5-1",note:"電流0.5A一定の相対モデル。実物では鉄心、形、距離などにも左右されるよ。"},
  g6:{title:"発電機を回す速さと電圧を比べる",choices:["60回/分","120回/分","180回/分"],lesson:"6-1",note:"同じ発電機の無負荷電圧の簡易モデル（60回/分で1Vと仮定）。"},
  code:{title:"明るさによってLEDの表示を変える",choices:["暗い 20","境界 100","明るい 200"],lesson:"p-1",note:"仮想明るさの値。100より小さいときに点灯する例。100ちょうどでは消灯するよ。実際の照度（lx）ではないよ。"},
  mid:{title:"オームの法則：抵抗10Ωで電圧を変える",choices:["1 V","3 V","6 V"],lesson:"m-1",note:"抵抗器の両端の電圧を指定する理想的なモデル。I=V÷R。"},
  high:{title:"交流：1秒間の波の数を変える",choices:["1 Hz","2 Hz","3 Hz"],lesson:"m-9",note:"最大電圧5Vの正弦波の例。周波数は1秒あたりの周期の回数。"},
  free:{title:"回路の通り道がつながるとどうなる？",choices:["開いた回路","閉じた回路"],lesson:"3-1",note:"回路の途中を開閉する例。実物の短絡や家庭用電源で実験しないこと。"}
 };
 const fmt=(v,n=2)=>Number(v.toFixed(n)).toString();
 const metric=(label,value,unit="")=>`<span class="dv-metric"><small>${esc(label)}</small><strong>${esc(value)}<small>${esc(unit)}</small></strong></span>`;
 function chart(kind,selection){
  const ohm=kind==="mid",v=ohm?[1,3,6][selection]:5,f=[1,2,3][selection],L=60,R=500,T=26,B=224;
  const X=x=>L+x/(ohm?6:1)*(R-L),Y=y=>B-(y-(ohm?0:-5))/(ohm?.6:10)*(B-T);
  const xs=ohm?[0,1,2,3,4,5,6]:[0,.25,.5,.75,1],ys=ohm?[0,.1,.2,.3,.4,.5,.6]:[-5,-2.5,0,2.5,5];
  const path=ohm?`M${X(0)} ${Y(0)}L${X(6)} ${Y(.6)}`:Array.from({length:181},(_,i)=>`${i?"L":"M"}${fmt(X(i/180),3)} ${fmt(Y(5*Math.sin(2*Math.PI*f*i/180)),3)}`).join(" ");
  return `<svg viewBox="0 0 530 270" role="img" aria-label="${ohm?`電圧と電流のグラフ、${v}Vで${v/10}A`:`${f}ヘルツの交流の電圧波形`}" class="dv-chart"><rect x="60" y="26" width="440" height="198" rx="4" fill="#fff"/>${xs.map(x=>`<path d="M${X(x)} ${T}V${B}" class="dv-gridline"/><text x="${X(x)}" y="245" text-anchor="middle">${x}</text>`).join("")}${ys.map(y=>`<path d="M${L} ${Y(y)}H${R}" class="${y===0?"dv-axis":"dv-gridline"}"/><text x="48" y="${Y(y)+5}" text-anchor="end">${y}</text>`).join("")}<path d="M${L} ${T}V${B}H${R}" class="dv-axis"/><path d="${path}" class="dv-plot"/>${ohm?`<path d="M${X(v)} ${B}V${Y(v/10)}H${L}" stroke="#bf8134" stroke-width="2" stroke-dasharray="5 4" fill="none"/><circle cx="${X(v)}" cy="${Y(v/10)}" r="7" fill="#b97224" stroke="white" stroke-width="2"/>`:""}<text x="10" y="16">${ohm?"電流（A）":"電圧（V）"}</text><text x="500" y="263" text-anchor="end">${ohm?"電圧（V）":"時間（秒）"}</text></svg>`;
 }
 function model(id,selection){
  const d=demos[id];if(!d)return null;const i=Number.isInteger(selection)&&selection>=0&&selection<d.choices.length?selection:0;
  if(id==="g3"||id==="free"||id==="g4"){
   const scene=id==="g4"?(i===2?"cell-connection":"cell-count"):"switch",choice=id==="g4"?(i===2?1:i):i,z=ComparisonLab.measure(scene,choice);
   return {i,comparisonValue:id==="g4"?z.power:z.current,art:ComparisonLab.diagram(scene,choice,true,z),metrics:metric("電流",fmt(z.current,3)," A")+metric("豆電球の電力",fmt(z.power,3)," W"),observation:z.current<1e-6?"電気の通り道が切れているよ。":id==="g4"?["電池1個のときの値を基準に、2個の直列・並列とくらべよう。","同じ電池2個を直列につなぐと起電力が加わるよ。並列ともくらべよう。","同じ電池2個を並列につなぐと起電力は1個分。直列と電流・電力をくらべよう。"][i]:"閉じた回路になって電流が流れるよ。"};
  }
  if(id==="mid"){const v=[1,3,6][i];return {i,comparisonValue:v/10,art:chart("mid",i),metrics:metric("抵抗",10," Ω")+metric("電圧",v," V")+metric("電流",fmt(v/10)," A"),observation:"電圧を増やすと電流も同じ割合で増えるよ。"}}
  if(id==="high"){const f=[1,2,3][i],z=Experiments.ac.calc({f,v:5});return {i,comparisonValue:f,art:chart("high",i),metrics:metric("周波数",f," Hz")+metric("最大電圧",5," V")+metric("実効値",fmt(z.value)," V"),observation:"1秒の範囲で山と谷を数えてみよう。"}}
  if(id==="g5"||id==="g6"){const x=id==="g5"?[40,120,200][i]:[60,120,180][i],z=id==="g5"?Experiments.coil.calc({n:x}):Experiments.generator.calc({rpm:x}),max=id==="g5"?100:3;return {i,comparisonValue:z.value,art:`<div class="dv-real-demo"><div>${photo(id==="g5"?"g5":"generator",courseNames[id])}<p class="tiny">器具の外観イメージ（固定画像）</p></div><div class="dv-real-measure"><span>${esc(z.label)}</span><strong>${fmt(z.value)} <small>${esc(z.unit)}</small></strong><div class="dv-scale" role="img" aria-label="${esc(z.label)} ${fmt(z.value)} ${esc(z.unit)}"><span style="width:${100*z.value/max}%"></span></div><div class="dv-scale-label"><span>0</span><span>${max} ${esc(z.unit)}</span></div></div></div>`,metrics:metric(id==="g5"?"巻き数":"回す速さ",x,id==="g5"?" 回":" 回/分")+metric(z.label,fmt(z.value)," "+z.unit),observation:id==="g5"?"巻き数が多いほど、磁力の目安が大きくなるよ。":"回す速さが2倍になると、このモデルの電圧も2倍になるよ。"}}
  const value=[20,100,200][i],on=value<100;
  return {i,comparisonValue:on?1:0,art:`<div class="dv-control-demo"><div>${photo("microbit","micro:bit")}<p>器具イメージ</p></div><div class="dv-led-display"><span>仮想LED表示</span><span class="dv-led-grid">${Array.from({length:25},()=>`<i class="${on?"lit":""}"></i>`).join("")}</span><strong>${on?"点灯":"消灯"}</strong></div></div>`,metrics:metric("明るさ",value)+metric("条件","100より小さい")+metric("結果",on?"点灯":"消灯"),observation:on?"暗さの条件が成り立つので点灯。":"暗さの条件が成り立たないので消灯。"};
 }
 function demoLinks(id,i){
  if(id==="g4")return [{id:["3-1","4-1","4-2"][i],label:["小3の復習：豆電球を光らせる","乾電池の直列つなぎを作る","乾電池の並列つなぎを作る"][i]}];
  if(id==="high")return [{id:"m-9",label:"中学の復習：交流の波形を調べる"},{id:"h-5",label:"高校の発展：RLC交流回路を調べる"}];
  return [{id:demos[id].lesson,label:"自分で実験する"}];
 }

 // Optional guided inquiry. Results use the same model as the ordinary mini-lab.
 const inquiries={
  g3:{a:0,b:1,quantity:"電流の大きさ",fixed:"同じ乾電池・豆電球",reason:"スイッチを閉じると電気の通り道が一つの輪になるよ。",prompt:"スイッチのはたらきを「電気の通り道」という言葉を使って説明しよう。"},
  g4:{a:1,b:2,quantity:"豆電球の電力（明るさの目安）",fixed:"同じ乾電池2個・同じ豆電球",reason:"同方向の直列では起電力が加わる。並列では起電力は1個分で、このモデルでは豆電球の電力も直列より小さい。",prompt:"電池の数を2個のままにしたのはなぜかな？"},
  g5:{a:0,b:1,quantity:"磁力の目安",fixed:"電流0.5 A・同じ形のモデル",reason:"同じ電流なら巻き数を増やすと、この相対モデルでは磁力の目安も大きくなる。",prompt:"巻き数のはたらきを調べるとき、電流を変えないのはなぜかな？"},
  g6:{a:0,b:1,quantity:"発生する電圧",fixed:"同じ発電機・無負荷のモデル",reason:"このモデルでは回転数が2倍になると無負荷電圧も2倍になる。",prompt:"回す速さと電圧の関係を、AとBの数値を使って説明しよう。"},
  code:{a:0,b:1,quantity:"LEDの表示",fixed:"点灯の条件（明るさ100より小さい）",reason:"100ちょうどは100より小さくない。条件が成り立たないのでLEDは消灯する。",prompt:"「100より小さい」と「100以下」の違いを説明しよう。"},
  mid:{a:0,b:1,quantity:"抵抗器に流れる電流",fixed:"抵抗10 Ω",reason:"抵抗が一定なら I=V/R。電圧を3倍にすると電流も3倍になる。",prompt:"測定した電流が何倍になったか、式と数値で説明しよう。"},
  high:{a:0,b:2,quantity:"1秒間の周期の回数",fixed:"最大電圧5 V・観察時間1秒",reason:"周波数は1秒あたりの周期の回数。最大電圧を一定にしても波の数は増える。",prompt:"周波数と最大電圧は、それぞれグラフのどこに表れる？"},
  free:{a:0,b:1,quantity:"電流の大きさ",fixed:"同じ乾電池・豆電球",reason:"通り道が途中で開いていると流れず、閉じた回路にすると流れる。",prompt:"自由実験室で、豆電球が光る回路と光らない回路を作って比べよう。"}
 };
 function inquiryChoices(id){return id==="code"?[["on","点灯する"],["off","消灯する"]]:[["more","大きくなる"],["same","変わらない"],["less","小さくなる"]]}
 function inquiryState(id,raw){
  if(!Object.prototype.hasOwnProperty.call(inquiries,id))return null;
  const prediction=inquiryChoices(id).some(([k])=>k===raw?.prediction)?raw.prediction:null;
  return {prediction,revealed:raw?.revealed===true};
 }
 function inquiryResult(id){
  if(!Object.prototype.hasOwnProperty.call(inquiries,id))return null;
  const q=inquiries[id],a=model(id,q.a),b=model(id,q.b);
  const delta=b.comparisonValue-a.comparisonValue;
  return {a,b,answer:id==="code"?(b.comparisonValue?"on":"off"):(Math.abs(delta)<1e-9?"same":delta>0?"more":"less")};
 }
 function inquiryStep(id,raw,action,value){
  const s=inquiryState(id,raw);if(!s)return null;
  if(action==="reset")return inquiryState(id,null);
  if(action==="reveal")return {...s,revealed:true};
  if(action==="predict"&&!s.revealed&&inquiryChoices(id).some(([k])=>k===value))return {...s,prediction:value};
  return s;
 }
 function inquiryHTML(id,raw){
  const s=inquiryState(id,raw);if(!s)return "";
  const q=inquiries[id],d=demos[id],options=inquiryChoices(id);
  const labels=Object.fromEntries(options),result=s.revealed?inquiryResult(id):null;
  return `<section id="mini-inquiry" class="dv-inquiry" aria-labelledby="mini-inquiry-title"><header><p class="eyebrow">PREDICT / COMPARE / EXPLAIN</p><h3 id="mini-inquiry-title">予想して、くらべて、考えよう</h3><p>ミニ実験で確かめるチャレンジ。結果を見てからふり返ってもいいよ。</p></header><div class="dv-inquiry-conditions"><div><small>条件A</small><strong>${esc(d.choices[q.a])}</strong></div><div><small>条件B</small><strong>${esc(d.choices[q.b])}</strong></div></div><p class="dv-inquiry-fixed"><strong>同じにする条件：</strong>${esc(q.fixed)}</p><p><strong>1. 予想：</strong>${esc(q.quantity)}は、AからBへ変えるとどうなる？</p><div class="dv-inquiry-options" role="group" aria-label="結果の予想">${options.map(([k,label])=>`<button class="secondary" data-action="mini-inquiry-predict" data-target="${id}:${k}" aria-pressed="${s.prediction===k}" ${s.revealed?"disabled":""}>${esc(label)}</button>`).join("")}</div>${!s.revealed?`<button class="primary dv-inquiry-reveal" data-action="mini-inquiry-reveal" data-target="${id}">${s.prediction?"2. 結果をくらべる":"予想をとばして結果を見る"} →</button>`:`<section class="dv-inquiry-result" aria-labelledby="mini-inquiry-result-title"><h4 id="mini-inquiry-result-title" tabindex="-1">2. 結果をくらべる</h4><div class="dv-inquiry-results"><div><strong>A：${esc(d.choices[q.a])}</strong><div class="dv-metrics">${result.a.metrics}</div></div><div><strong>B：${esc(d.choices[q.b])}</strong><div class="dv-metrics">${result.b.metrics}</div></div></div><p class="dv-inquiry-feedback" role="status">${s.prediction===null?"結果を確認しよう。":s.prediction===result.answer?"予想と結果が一致したね。":"予想と違っても、結果をもとに考えれば大丈夫。"} <strong>結果：${esc(labels[result.answer])}</strong></p><p>${esc(q.reason)}</p><h4>3. 自分の言葉で説明しよう</h4><p>${esc(q.prompt)}</p><button class="secondary" data-action="mini-inquiry-reset" data-target="${id}">もう一度予想する</button></section>`}<p class="tiny">このチャレンジの予想・結果は画面内だけで保持し、学習記録には加えません。</p></section>`;
 }
 function demo(id,selection=0,inquiry=null){
  const d=demos[id],m=model(id,selection);if(!d||!m)return "";
  return `<section class="dv-demo lab-demo" id="visual-demo" data-demo-id="${id}" aria-labelledby="lab-demo-title"><div class="dv-demo-head"><p class="eyebrow">さわってわかる / MINI LAB</p><h2 id="lab-demo-title">${d.title}</h2><p>条件を選んで、結果がどう変わるか確かめよう。</p></div><div class="dv-demo-options" role="group" aria-label="実験条件">${d.choices.map((v,i)=>`<button data-action="visual-demo-step" data-target="${id}:${i}" aria-pressed="${m.i===i}">${esc(v)}</button>`).join("")}</div><div class="dv-demo-content"><div class="dv-demo-visual">${m.art}</div><div class="dv-demo-info"><div class="dv-metrics">${m.metrics}</div><p class="dv-observation" role="status">${esc(m.observation)}</p><p class="tiny">${esc(d.note)}</p>${demoLinks(id,m.i).map(link=>`<button class="secondary" data-lesson="${esc(link.id)}">${esc(link.label)} →</button>`).join("")}</div></div>${inquiryHTML(id,inquiry)}</section>`;
 }
 function labVisual(id,s,z,legacy){
 const n=v=>Number(v.toFixed(3)),ratio=Math.max(0,Math.min(1,z.ratio??0));
 const captions={coil:"電流を一定にした巻き数の比較",coilCurrent:"巻き数を一定にした電流の比較",generator:"回転運動から電気へ",solar:"光から電気へ",charge:"充電と放電は別の条件から始める",energy:"同じ蓄電エネルギーで点灯時間を比較",power:"電力と電力量は別の量",magnet:"電流のまわりに生じる磁界",induction:"磁束の変化で起電力が生じる",ac:"1秒間の電圧の変化",coulomb:"電荷の符号と力の関係",field:"平行板間の電場",capacitor:"極板の面積と間隔",rc:"抵抗・容量で充電曲線が変わる",rlc:"周波数によって電流が変わる",transformer:"一次・二次の巻き数の比",lorentz:"速度と磁界の角度と磁気力"};
 let content=legacy,art={coil:"g5",coilCurrent:"g5",generator:"generator",solar:"solar",charge:"capacitor",capacitor:"capacitor",rc:"capacitor"}[id];
 if(id==="induction"){
  const direction=s.speed===0?"止まっている":s.speed>0?"近づく向きの例":"遠ざかる向きの例";
  content=`<div class="dv-relation"><span><strong>磁石</strong><small>${direction}</small></span><b aria-hidden="true">${s.speed===0?"｜":s.speed>0?"→":"←"}</b><span><strong>コイル</strong><small>誘導起電力 ${n(z.value)} V</small></span></div><p class="tiny">このモデルは同じ位置で速度の符号と起電力の符号を対応させた例。極・巻き方によって向きは変わる。</p>`;art="coil";
 }else if(id==="transformer"){
  content=`<svg class="dv-technical" viewBox="0 0 420 240" role="img" aria-label="一次${s.n1}回と二次${s.n2}回の変圧器のモデル"><rect x="100" y="35" width="220" height="154" rx="15" fill="none" stroke="#71858d" stroke-width="24"/><rect x="100" y="35" width="220" height="154" rx="15" fill="none" stroke="#9eafb5" stroke-width="3"/><g stroke="#a06b38" stroke-width="3.5" fill="none">${Array.from({length:Math.max(3,Math.round(s.n1/50))},(_,i,a)=>{const y=58+110*i/Math.max(1,Math.max(3,Math.round(s.n1/50))-1);return `<ellipse cx="100" cy="${y}" rx="33" ry="8"/>`}).join("")}${Array.from({length:Math.max(3,Math.round(s.n2/75))},(_,i)=>{const y=58+110*i/Math.max(1,Math.max(3,Math.round(s.n2/75))-1);return `<ellipse cx="320" cy="${y}" rx="33" ry="8"/>`}).join("")}</g><g font-size="14" text-anchor="middle" fill="#244859"><text x="57" y="20">一次側</text><text x="357" y="20">二次側</text><text x="210" y="112">共通の鉄心</text><text x="80" y="218">${s.n1} 回・6 V</text><text x="340" y="218">${s.n2} 回・${n(z.value)} V</text></g></svg><p class="tiny">巻線の描画本数は目安。電圧は実効値の理想モデル。家庭用電源で試さない。</p>`;
 }else if(id==="lorentz"){
  const a=s.angle*Math.PI/180,x=112*Math.cos(a),y=112*Math.sin(a);
  content=`<svg class="dv-technical" viewBox="0 0 420 220" role="img" aria-label="磁界と速度の角度 ${s.angle}度、磁気力 ${n(z.value)} ×10⁻¹⁴ N"><g stroke="#b6cdd2" stroke-width="2" fill="none">${[36,75,114,153,192].map(y=>`<path d="M40 ${y}H370m0 0-9-5m9 5-9 5"/>`).join("")}</g><circle cx="120" cy="165" r="10" fill="#ce8a3c" stroke="white" stroke-width="2"/><path d="M120 165H232" stroke="#387c95" stroke-width="4"/><path d="M232 165l-12-6m12 6-12 6" stroke="#387c95" stroke-width="3"/><path d="M120 165L${120+x} ${165-y}" stroke="#b46e32" stroke-width="4"/><circle cx="${120+x}" cy="${165-y}" r="5" fill="#b46e32"/><text x="240" y="155" fill="#387c95">B</text><text x="${120+x+8}" y="${165-y-8}" fill="#9c5428">v</text><text x="20" y="20" fill="#244859">角度 ${s.angle}°</text><text x="360" y="207" text-anchor="end" fill="#244859">${s.angle===0?"磁気力 0":"力は図の面に垂直"}</text></svg>`;
 }else if(id==="power"){
  content=`<div class="dv-relation"><span><strong>${s.v} V × ${s.i} A</strong><small>電圧 × 電流</small></span><b>＝</b><span><strong>${n(z.value)} W</strong><small>電力</small></span></div><p>使用時間 ${s.t} 分 → ${esc(z.extra||"")}</p>`;
 }else if(id==="energy"){
  content=`<div class="dv-energy-pair">${[["led","LED"],["bulb","豆電球"]].map(([key,label])=>`<div>${photo(key,label)}<strong>${label}</strong><p>点灯時間 ${n(z.bars.find(b=>b[0]===label)[1])} 秒</p></div>`).join("")}</div><p class="tiny">器具の外観イメージ。実物の点灯時間を保証しない。</p>`;
 }else if(id==="charge"){
  content=`<div class="dv-charge"><p><strong>${s.mode?"放電":"充電"}</strong> ${s.t} 秒</p><div class="dv-scale"><span style="width:${ratio*100}%"></span></div><div class="dv-scale-label"><span>0 V</span><span>3 V</span></div><p>コンデンサーの電圧 ${n(z.value)} V</p></div>`;
 }
 if(!content&&!art)return `<div class="dv-lab-caption"><strong>${esc(captions[id]||"条件を変えて調べる")}</strong><p>次のグラフの変化に注目しよう。</p></div>`;
 return `<section class="dv-lab-panel"><h3>${esc(captions[id]||"条件を変えて調べる")}</h3><div class="dv-lab-media ${art&&content?"has-photo":""}">${art?`<div class="dv-lab-photo">${photo(art,courseNames[art]||"実験器具")}<p class="tiny">器具の外観イメージ・配線図ではありません</p></div>`:""}${content?`<div class="dv-lab-model">${content}<p class="tiny">画面内のモデル・模式図</p></div>`:""}</div></section>`;
}
 return {courseIds,courseNames,crops,source,photo,hydrate,featureArt,bookArt,bookCaption,taskArt,demos,model,demo,labVisual,reviewedBookAssets,validBookAsset,validBookRegions,bookZoomLevels,normalizeBookZoom,bookAssetsFor,bookImage,bookViewer,bookCardArt,bookGallery,hydrateDedicated,hydrateBookViewers,draftPreviewPanel,draftReviewNote,draftRegionLabel,draftReviewHTML,draftRegionCandidate,draftRegionEdit,draftRegionExport,parseDraftPack,parseDraftPacks,verifyDraftPack,verifyDraftPacks,hydrateDraftPreview,inquiries,inquiryChoices,inquiryState,inquiryResult,inquiryStep,inquiryHTML};
})();
if(typeof module!=="undefined")module.exports=DenkiVisual;
