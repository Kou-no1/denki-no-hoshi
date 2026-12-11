/* でんきのほし — encyclopedia data, grade filters, original quiz and mission links. */
const ElectricityBook=(function bookFactory(){
 const sources={
  curriculum:{label:"文部科学省 小学校学習指導要領（平成29年告示）解説 理科編・図1（小・中の内容構成）",url:"https://www.mext.go.jp/content/20211020-mxt_kyoiku02-100002607_05.pdf#page=27",kind:"学年・単元の参照"},
  circuit:{label:"OpenStax College Physics 2e 20.2 / 20章まとめ",url:"https://openstax.org/books/college-physics-2e/pages/20-section-summary",kind:"電流・抵抗・電力の参照"},
  series:{label:"OpenStax College Physics 2e 21.1",url:"https://openstax.org/books/college-physics-2e/pages/21-1-resistors-in-series-and-parallel",kind:"回路のつなぎ方の参照"},
  bit:{label:"micro:bit Educational Foundation 公式・機能の概要",url:"https://microbit.org/ja/get-started/features/overview/",kind:"機器の仕様の参照"},
  sensors:{label:"micro:bit Educational Foundation 公式・センサー",url:"https://microbit.org/ja/get-started/features/sensors/",kind:"機器の仕様の参照"},
  buttons:{label:"micro:bit Educational Foundation 公式・LEDとボタン",url:"https://microbit.org/ja/get-started/features/leds-and-buttons/",kind:"機器の仕様の参照"}
 };
 const categories={source:"電気をつくる",load:"電気を使う",path:"電気の通り道",measure:"電気を測る",magnet:"電気と磁力",storage:"電気をためる",control:"プログラミング",advanced:"電気の法則・発展"};
 const grades={g3:"小3",g4:"小4",g5:"小5",g6:"小6",mid:"中学・主に中2",high:"高校・発展",code:"プログラミング・発展"};
 const tile={g3:0,g4:1,g5:2,g6:3,code:4,mid:5,high:6};
 // Original explanations. "Structure" describes functional parts, not a disassembly instruction.
 const rows=[
 ["battery","乾電池","かんでんち","source",["g3","g4","g6"],"g3","battery","化学反応で、回路に電気エネルギーを送り出す。",[["＋極・−極","回路につなぐ二つの端子。"],["電極と電解質","電池内部の化学反応に関わる。"],["外装","中の材料を包み、保護する。"]],"乾電池は電流を使い切る容器ではない。化学反応で電位差を生み、回路にエネルギーを供給する。","電池の両端を導線だけで結ばない。分解・加熱・充電できない電池の充電をしない。","豆電球が光るために、電池の端子はいくつ必要？",["片方だけ","両方","どちらも使わない"],1,"両端と豆電球をつないで閉じた回路を作る。",["3-1","4-1","4-2"],"乾電池1個と2個で明るさはどう違う？","cell-count",["curriculum","circuit"]],
 ["bulb","豆電球","まめでんきゅう","load",["g3","g4","g6"],"g3","bulb","細い金属の線が熱くなり、光を出す。",[["フィラメント","電流が流れると高温になる細い金属線。"],["ガラス球","フィラメントを保護する。"],["口金と底の接点","電気が出入りする二つの接点。"]],"口金と底の接点は別々。ガラスに導線を触れさせても回路にならない。アプリは固定抵抗で近似する。","実物の電球は熱くなることがある。割れた球や定格を超える電源は使わない。","豆電球を光らせるには？",["ガラスだけにつなぐ","一方の接点だけにつなぐ","二つの接点を回路につなぐ"],2,"二つの接点を通る閉じた回路が必要。",["3-1","3-2","6-4"],"切れた回路を直して光らせよう。","switch",["curriculum","circuit"]],
 ["wire","導線","どうせん","path",["g3","g4","mid"],"g3",null,"電気の通り道をつなぐ。",[["金属の芯","銅など電流が流れやすい材料。"],["被覆","外側の絶縁材。"],["接続部","部品の端子に触れるところ。"]],"導線の外側の被覆は電気を通しにくい。回路図で線が交差しても接続点がなければつながらない。","家庭用電源やコンセントには絶対につながない。","導線の被覆の役割は？",["意図しない接触を防ぐ","電池になる","光をためる"],0,"金属の芯を覆う絶縁材は意図しない接触を防ぐ。",["3-2","3-4"],"導線を1本外したときの変化を調べよう。","switch",["curriculum","circuit"]],
 ["switch","スイッチ","すいっち","path",["g3","g4","g6"],"g3","switch","電気の通り道をつないだり切ったりする。",[["接点","接触すると電流の通り道ができる。"],["操作部","接点を動かす。"],["絶縁部","触れる部分などを保護する。"]],"スイッチは電気を作らない。閉じたスイッチと閉じた回路は同じ意味ではなく、回路全体もつながる必要がある。","壊れた器具や家庭用の配線を操作・分解しない。","スイッチを開くと、ほかに通り道がない回路の電流は？",["流れ続ける","ほぼ流れなくなる","2倍になる"],1,"回路が切れ、電流が流れる道がなくなる。",["3-3"],"開いているときと閉じているときを比べよう。","switch",["curriculum","circuit"]],
 ["materials","導体と絶縁体","どうたいとぜつえんたい","path",["g3","mid"],"g3","conductor","物によって電気の通しやすさが違う。",[["導体","銅・アルミニウムなど電流が流れやすい材料。"],["絶縁体","乾いたガラスや樹脂など流れにくい材料。"],["試料","同じ回路に入れ替えて比べる対象。"]],"通しやすさは材料だけでなく水分・温度などにも左右される。すべての物が完全に通すか完全に通さないかの二択ではない。","人体・液体・コンセントを試料にしない。学校用の安全な乾いた試料だけ扱う。","乾いた銅とプラスチックを比べると？",["どちらも必ず同じ","プラスチックのほうが通しやすい","銅のほうが通しやすい"],2,"一般に銅は導体、乾いたプラスチックは絶縁体。",["3-4","3-5"],"試料だけを入れ替えて結果を記録しよう。",null,["curriculum","circuit"]],
 ["cell-wiring","乾電池の直列・並列","かんでんちのちょくれつ・へいれつ","path",["g4","mid"],"g4",null,"電池のつなぎ方によって、回路の働きが変わる。",[["直列","同じ向きの電池の起電力が加わる。"],["並列","同じ電池を同じ極同士でつなぐモデルでは、起電力は1個分。"],["負荷","豆電球など電気エネルギーを使う部品。"]],"電池2個なら必ず同じ明るさになるわけではない。並列では内部抵抗が小さくなることもある。","実際の電池の並列使用は指定された実験器具・同種同状態の電池で先生が管理する。逆向きや異なる電池の混用をしない。","同じ1.5 Vの乾電池2個の同方向直列の起電力は？",["約3 V","約1.5 V","約0 V"],0,"同じ向きの直列では起電力が加わる。",["4-1","4-2"],"同じ豆電球で電流と電力を測ろう。","cell-connection",["curriculum","series"]],
 ["motor","モーター","もーたー","load",["g4","g6","mid"],"g4","motor","電気エネルギーを回転運動に変える。",[["磁石","磁界をつくる。"],["コイル","電流が流れ磁界との作用で力を受ける。"],["回転軸","回る力を外へ伝える。"]],"学習対象の単純な直流モーターでは電流の向きを変えると回転方向が変わる。すべてのモーターが同じ構造ではない。","回転部分に指や髪を近づけない。適合する電源と実験器具を使う。","単純な直流モーターの回転方向を変える方法は？",["電線を長くする","電流の向きを反対にする","磁石を遠くに置くだけ"],1,"同じ磁界で電流を逆にすると力の向きが変わる。",["4-3","4-4"],"電池の向きを変えたときの回転を観察しよう。",null,["curriculum"]],
 ["coil","コイル","こいる","magnet",["g5","mid","high"],"g5","coil","導線を何回も巻いた部品。",[["巻線","絶縁された導線を巻いた部分。"],["中心部","空気や鉄心などを入れる部分。"],["端子","電流を流すための接点。"]],"巻き数だけで強さは決まらない。電流、形、鉄心なども関係する。実際に巻き数を変えると抵抗も変わり得る。","長時間の通電や定格を超えた電流は発熱の原因になる。学校用の器具を先生の指示で使う。","同じ電流・同じ形などで巻き数を増やすと？",["必ず磁界が消える","必ず逆向きになる","一般に磁界が強くなる"],2,"同じ条件なら巻き数が多いほど磁界を強められる。",["5-1","5-2"],"電流を一定にして巻き数だけ変えよう。",null,["curriculum"]],
 ["electromagnet","電磁石","でんじしゃく","magnet",["g5","mid"],"g5","coil","電流を利用して磁力を生み出す。",[["コイル","電流による磁界をつくる。"],["鉄心","磁化され、磁界を強める。"],["極","電流の向きと巻き方に応じてN極・S極ができる。"]],"電池の向きを変えると磁極が入れ替わる。電流を切ると磁力は大きく弱まるが、鉄心に磁化が残る場合もある。","通電は先生が指示した時間・電流で行う。熱くなった部品に触らない。","同じコイルで電流の向きを反対にすると？",["N極とS極が入れ替わる","両方がN極になる","極が必ずなくなる"],0,"電流の向きが逆になり、磁界の向きも逆になる。",["5-1","5-2","5-3"],"鉄を引き寄せる力と極の変化を観察しよう。",null,["curriculum"]],
 ["compass","方位磁針","ほういじしん","magnet",["g5","mid"],"g5",null,"磁界の向きを調べるための道具。",[["磁針","自由に回転できる小さな磁石。"],["支点","磁針を回りやすくする。"],["目盛り","方向の目安を示す。"]],"地球の磁界だけでなく、近くの磁石や電流の影響も受ける。針のN側はその場所の磁界に沿う。","強い磁石や機器にむやみに近づけない。","コイルの電流の向きを逆にしたら？",["磁針が溶ける","コイルの磁界の向きも逆になる","必ず真北を向く"],1,"電流がつくる磁界の向きが逆になる。磁針は地球の磁界との合成にも影響される。",["5-3","m-7"],"電磁石の極と磁針の向きをくらべよう。",null,["curriculum"]],
 ["generator","手回し発電機","てまわしはつでんき","source",["g6","mid"],"g6",null,"回す運動から電気エネルギーを取り出す。",[["ハンドル","回転運動を入力する。"],["磁石・コイル","相対的な動きで磁束を変化させる。"],["端子","発生した電圧を外へ取り出す。"]],"電気が無から生まれるのではなく運動のエネルギーが変換される。発電機の種類や負荷でも結果は変わる。","指定回転数・定格を守る。コンセントや別の電源とつながない。","発電機のエネルギー変換は？",["光→音","熱→重力","運動→電気"],2,"手で回す運動から電気エネルギーを得る。",["6-1","m-8"],"回す速さと電圧の関係を調べよう。",null,["curriculum"]],
 ["solar","光電池","こうでんち","source",["g6","mid"],"g6",null,"光のエネルギーを電気に変える。",[["受光面","光を取り込む。"],["半導体","光によって電荷が分かれ、電圧が生じる仕組みを持つ。"],["電極","外部の回路に電気を取り出す。"]],"明るさだけで出力が決まるわけではない。光の角度、温度、負荷なども関係する。電気をためる部品とは別。","強い光を目に当てたり、集光レンズで器具を過熱したりしない。","光電池が電気に変換するエネルギーは？",["光","音","磁針の向き"],0,"光電池は光エネルギーを電気エネルギーに変換する。",["6-2"],"光の強さだけを変えて発電量を比べよう。",null,["curriculum"]],
 ["capacitor","コンデンサー","こんでんさー","storage",["g6","high"],"g6",null,"電荷を分けて蓄え、電気エネルギーを利用できる。",[["二つの電極","正負の電荷が分かれてたまる。"],["絶縁体（誘電体）","電極同士を隔てる。"],["端子","充電・放電で回路につなぐ。"]],"電池と同じ仕組みではない。放電すると電圧が変わる。容量や電圧の定格がある。","高電圧・大型のコンデンサーには触れない。学校指定の低電圧用器具だけを先生が扱う。","コンデンサーを放電すると？",["永久に同じ電圧を保つ","蓄えたエネルギーを回路へ渡す","無限に発電する"],1,"蓄えていたエネルギーを放出し、電圧は変化する。",["6-3","6-4","h-3","h-4"],"充電と放電のグラフを観察しよう。",null,["curriculum"]],
 ["led","LED（発光ダイオード）","えるいーでぃー（はっこうだいおーど）","load",["g6","mid","code"],"g6","led","電流によって半導体が光を出す。",[["発光部","半導体の接合部で発光する。"],["端子","アノード・カソードという向きがある。"],["外装","発光部を保護し光を取り出す。"]],"豆電球と違い電流の向きが重要。LEDを点灯するには電圧だけでなく適切な電流制限が必要。","裸のLEDを定格外の電源に直接つながない。器具の説明書と先生の指示を守る。","LEDと豆電球で同じエネルギーを使うとき、消費電力が小さい方は？",["必ず短時間で消える","発電する","長い時間使える場合がある"],2,"消費電力が一定で同じエネルギーなら、電力が小さいほど時間は長くなる。",["6-4","p-1"],"同じエネルギーで点灯時間をくらべよう。",null,["curriculum","circuit"]],
 ["ammeter","電流計","でんりゅうけい","measure",["g4","mid"],"mid","ammeter","回路の電流をアンペア（A）で測る。",[["測定端子","測定する経路に直列に入れる接点。"],["測定回路","内部抵抗を小さく設計する。"],["表示部","針や数字で電流の大きさを示す。"]],"電圧計とは接続方法が異なる。電流計を電源の両端に直接つなぐと大電流が流れる危険がある。","実物は電源を切って先生が端子・測定範囲を確認する。家庭用電源を測定しない。","電流計を測りたい部品につなぐ方法は？",["直列","並列に直接電源へ","端子を一方だけ"],0,"測りたい経路と同じ電流が流れるように直列に入れる。",["4-5","m-2"],"画面内で電流計を回路の途中に入れよう。",null,["curriculum","circuit"]],
 ["voltmeter","電圧計","でんあつけい","measure",["mid"],"mid","voltmeter","二点間の電位差をボルト（V）で測る。",[["測定端子","調べたい部品の両端につなぐ。"],["測定回路","内部抵抗を大きく設計する。"],["表示部","電圧を針や数字で示す。"]],"電圧は電流と異なる量。電圧計を回路に直列に入れると、電流を大きく変えてしまう。","実物は測定範囲と極性を先生が確認する。家庭用電源は測らない。","抵抗器の電圧を測るには？",["片端だけ","抵抗器の両端に並列","電流計で置き換える"],1,"電圧は二点間の差なので両端に接続する。",["m-3"],"抵抗器の両端に電圧計をつないでみよう。",null,["curriculum","circuit"]],
 ["galvanometer","検流計","けんりゅうけい","measure",["g4","g5","mid"],"g4","ammeter","小さな電流の有無や向きを調べる道具。",[["端子","調べたい電流が通るように接続する。"],["検出部","電流による作用を検出する。"],["表示部","針などで電流の向き・大きさの目安を示す。"]],"学校用検流計と一般の電流計は測定範囲や構造が異なる。このアプリでは電流計のモデルを代用している。","定格や測定範囲を守る。電源の両端へ直接つながない。","検流計で調べられるものは？",["物の重さ","光の色だけ","電流の有無や向き"],2,"検流計は電流を検出するための計器。",["4-5","5-3","m-2"],"電流の向きと大きさを観察しよう。",null,["curriculum"]],
 ["resistor","抵抗器","ていこうき","path",["mid","high"],"mid","resistor","電流の流れにくさを調節する部品。",[["抵抗体","電気抵抗をもつ材料。"],["端子","回路に接続する。"],["表示","色帯や数字で抵抗値などを示すことがある。"]],"抵抗値の単位はΩ。抵抗一定のモデルでは I=V/R。実物では温度や材料によって抵抗値が変わる場合もある。","定格電力を超えると発熱する。実験は指定器具で行う。","同じ端子電圧で抵抗値が2倍になると電流は？",["半分","2倍","同じ"],0,"抵抗一定のオームの法則 I=V/R から半分になる。",["m-1","m-4","m-5"],"抵抗値だけを変え、電流を比較しよう。","resistance",["curriculum","circuit","series"]],
 ["induction","電磁誘導","でんじゆうどう","magnet",["mid","high"],"mid",null,"磁束が変化すると起電力が生じる現象。",[["磁石や磁界","磁束をつくる。"],["コイル","磁束の変化に応じ起電力が生じる。"],["回路","閉じている場合は誘導電流が流れ得る。"]],"磁石があるだけでは発電し続けない。磁束が変化することが重要。回路が開いていても起電力は生じ得る。","強い磁石・高電圧装置を個人で組み立てない。","磁束が一定のままなら誘導起電力は？",["最大","生じない","無限に増える"],1,"誘導起電力は磁束の時間変化に対応する。",["m-8","6-1"],"磁石の移動を速くしたり向きを変えたりしよう。",null,["curriculum"]],
 ["ohm","オームの法則","おーむのほうそく","advanced",["mid","high"],"mid",null,"電圧・電流・抵抗の関係を式で表す。",[["V（電圧）","二点間の電位差。"],["I（電流）","単位時間あたりに断面を通過する電荷の量。"],["R（抵抗）","電流の流れにくさを表す。"]],"V=IR は抵抗が一定の範囲で使える。LEDや温度で抵抗が変わる豆電球などは単純な一定抵抗モデルとは異なる。","計算結果は実機の安全な電流値を保証しない。","10 Ωの抵抗に2 Vがかかる場合の電流は？",["20 A","5 A","0.2 A"],2,"2 V÷10 Ω＝0.2 A。",["m-1","m-4"],"電圧と抵抗を変え、グラフの関係を確かめよう。","resistance",["curriculum","circuit"]],
 ["power","電力と電力量","でんりょくとでんりょくりょう","advanced",["g6","mid","high"],"mid",null,"電気エネルギーを使う速さと量を区別する。",[["電力 P","エネルギーを変換する速さ。単位W。"],["時間 t","電気を使った時間。"],["電力量 E","使ったエネルギー。J、Whなどで表す。"]],"WとWhは異なる。電力一定なら E=Pt、直流では P=VI。1 Wh=3600 J。","家電の定格は外から表示を確認する。家庭用配線を調べたり分解したりしない。","2 Wで3秒使った電力量は？",["6 J","6 W","0.6 J"],0,"電力量＝2 W×3 s＝6 J。",["m-6","6-4"],"電力と時間を変えて電力量を比べよう。",null,["curriculum","circuit"]],
 ["ac","直流と交流","ちょくりゅうとこうりゅう","advanced",["mid","high"],"high",null,"電流の向きが一定か、時間とともに交替するかの違い。",[["直流","向きが一定の電流。大きさは変化する場合もある。"],["交流","向きが時間とともに交替する電流。"],["周波数","周期的な変化の1秒あたりの回数。"]],"直流が常に一定の大きさとは限らない。アプリの正弦波は交流の一例。","家庭の交流電源を使った実験は行わない。画面内のモデルで学ぶ。","周波数の単位は？",["Ω","Hz","V"],1,"Hz（ヘルツ）は1秒あたりの周期の回数。",["m-9","h-5","h-6"],"波形を比べ、1秒間の山の数を観察しよう。",null,["curriculum"]],
 ["microbit","micro:bit","まいくろびっと","control",["g6","code"],"code",null,"センサーの入力をプログラムで処理して出力する小型コンピューター。",[["入力","ボタン・光・温度などを読み取る。"],["プロセッサー","命令に従ってデータを処理する。"],["出力","5×5のLEDなどで結果を知らせる。"]],"音センサーやスピーカーは機種により異なる。アプリは仮想センサーであり実物の測定ではない。","実機接続は先生・保護者の確認のもと、指定の電源・USBケーブルと公式手順で行う。","LED表示はどの役割？",["電池","入力だけ","出力"],2,"表示はプログラムの結果を外へ伝える出力。",["p-1","p-4","p-5"],"ボタンや明るさを入力してLEDを制御しよう。",null,["bit","buttons"]],
 ["light-sensor","光センサー","ひかりせんさー","control",["g6","code"],"code",null,"周りの明るさの変化を入力する。",[["受光する部分","光に応じた変化を検出する。"],["測定回路","変化を数値にする。"],["プログラム","基準値と比べて出力を決める。"]],"micro:bitではLEDを使って光のレベルを検出する。アプリの0〜255は明るさの目安で、照度lxではない。","太陽や強い光を直接見ない。実機は先生・保護者と使う。","暗いときだけLEDをつけるには？",["明るさが基準より小さいか比べる","いつも電源を切る","温度だけを測る"],0,"明るさを入力し、基準より小さい条件で点灯する。",["p-1"],"明るさの基準を変えて点灯する条件を調べよう。",null,["sensors","bit"]],
 ["temperature-sensor","温度センサー","おんどせんさー","control",["g6","code"],"code",null,"温度の変化を数値として読み取る。",[["感温部","温度の影響を受ける部分。"],["プロセッサー","micro:bitでは内部温度から近似的な温度を得る。"],["出力","基準値との比較結果を知らせる。"]],"micro:bitが測るのはプロセッサーの温度で、周囲の気温の近似。正確な体温計・気温計の代わりにはならない。","火・熱湯などに実機を近づけない。医療判断に使わない。","micro:bitの温度の値は？",["必ず正確な体温","プロセッサーの温度から得る近似値","周囲の光の強さ"],1,"プロセッサー内部の温度が周囲温度の目安になる。",["p-2"],"温度の基準を変えてアラームが動く条件を調べよう。",null,["sensors"]],
 ["sound-sensor","音センサー","おとせんさー","control",["g6","code"],"code",null,"音の大きさの変化を入力する。",[["マイク","音の振動を電気信号に変える。"],["測定回路","音の変化を数値にする。"],["プログラム","基準値を超えたときなどに出力する。"]],"内蔵マイクはmicro:bit V2の機能。アプリの値は音量レベルの目安で、校正済みデシベル測定ではない。","大音量を耳元で出さない。実機のマイク機能は先生・保護者の許可を得て使う。","micro:bit V2で音の入力に使う部品は？",["電圧計","豆電球","マイク"],2,"V2には音を検出するマイクがある。",["p-3"],"音の仮想レベルと基準を変えて動作を確かめよう。",null,["sensors","bit"]],
 ["button-loop","ボタンとくり返し","ぼたんとくりかえし","control",["g6","code"],"code",null,"入力や時間を条件にして出力を制御する。",[["ボタン","押した状態を入力する。"],["条件分岐","条件が真かどうかで命令を変える。"],["くり返し","一定時間待つなどの命令を繰り返す。"]],"ボタン入力とLED出力は別の役割。条件分岐とくり返しは組み合わせることができる。","実機は公式手順で接続し、激しい点滅を避ける。","点灯・待つ・消灯・待つを何度も行う仕組みは？",["くり返し","測定範囲","絶縁"],0,"同じ命令を何度も実行するのがくり返し。",["p-4","p-5"],"待ち時間を変え、点滅の周期を比べよう。",null,["buttons","bit"]]
 ];
 const items=rows.map(r=>{const [id,name,reading,category,gradeBands,artCourse,icon,summary,parts,misconception,safety,question,options,answer,explanation,lessons,prompt,compare,refs]=r;return {id,name,reading,category,gradeBands,artCourse,icon,summary,parts,misconception,safety,quiz:{question,options,answer,explanation},lessons,prompt,compare,refs,version:1}});
 const byId=new Map(items.map(x=>[x.id,x]));
 const get=id=>byId.get(id)||null;
 const validGrade=g=>Object.prototype.hasOwnProperty.call(grades,g)?g:"all";
 const validCategory=c=>Object.prototype.hasOwnProperty.call(categories,c)?c:"all";
 const select=(grade="all",category="all")=>items.filter(x=>(validGrade(grade)==="all"||x.gradeBands.includes(grade))&&(validCategory(category)==="all"||x.category===category));
 function normalize(raw){
  const mastered={};for(const item of items)if(raw?.schemaVersion===1&&raw.mastered?.[item.id]===true)mastered[item.id]=true;
  return {schemaVersion:1,mastered};
 }
 function record(progress,id,answer){
  const x=get(id),p=normalize(progress);if(!x||!Number.isInteger(answer)||answer<0||answer>=x.quiz.options.length)return {valid:false,correct:false,progress:p};
  const correct=x.quiz.answer===answer;if(correct)p.mastered[id]=true;
  return {valid:true,correct,progress:p};
 }
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 function art(c,small=false){const i=tile[c]??0;return `<span class="eb-art ${small?"eb-art-small":""}" aria-hidden="true" style="--eb-x:${i%4/3*100}%;--eb-y:${Math.floor(i/4)*100}%"></span>`}
 function entry(grade="all"){
  const g=validGrade(grade);
  if(!select(g).length)return "";
  return `<button class="eb-entry" data-action="book-open" data-target="${g}">${DenkiVisual.featureArt("book")}<span><small>電気のしくみ図鑑 ・ ${select(g).length}項目</small><strong>器具のしくみを調べる →</strong><span>はたらき・つくり・クイズから実験へ。</span></span></button>`;
 }

 // Everyday appliances are supplementary topics, not new mastery IDs.
 const appliances=[
  {
    "id": "appliance-fan",
    "name": "扇風機",
    "reading": "せんぷうき",
    "scope": "羽根がある一般的な家庭用扇風機の例",
    "category": "動かす",
    "summary": "モーターの回転で羽根が空気を押し、風をつくる。",
    "energy": "電気 → 回転 → 空気の流れ",
    "flow": [
      [
        "電気を使う",
        "モーターが回る"
      ],
      [
        "回転を伝える",
        "軸についた羽根が回る"
      ],
      [
        "風を送る",
        "空気が動く"
      ]
    ],
    "parts": [
      [
        "モーター",
        "電気エネルギーを回転運動に変える。"
      ],
      [
        "回転軸",
        "モーターの回転を羽根へ伝える。"
      ],
      [
        "羽根",
        "回転し、空気を送り出す。"
      ],
      [
        "ガード",
        "回転している羽根への接触を防ぐ。"
      ],
      [
        "操作・制御部",
        "風量や運転時間などを調整する。方式は機種による。"
      ]
    ],
    "concept": "部屋の空気を動かすことと、空気そのものを冷やすことは違う。",
    "prompt": "モーターの回転方向を変えるとどうなる？",
    "topics": [
      "motor",
      "ac",
      "power"
    ],
    "lessons": [
      "4-3",
      "4-4"
    ],
    "source": [
      "日本電機工業会「扇風機の歴史」",
      "https://www.jema-net.or.jp/living/senpu-ki/rekishi.html"
    ],
    "q": [
      "羽根を回転させる主な部品は？",
      [
        "ガード",
        "モーター",
        "台座"
      ],
      1,
      "電気を回転に変えるモーターが羽根を回す。"
    ]
  },
  {
    "id": "appliance-dryer",
    "name": "ヘアドライヤー",
    "reading": "へあどらいやー",
    "scope": "送風ファンと電熱ヒーターを持つ標準型の例",
    "category": "熱・風",
    "summary": "風をつくる部分と、空気を温める部分が協力する。",
    "energy": "電気 → 回転・熱 → 温風",
    "flow": [
      [
        "空気を取り込む",
        "吸込口から空気が入る"
      ],
      [
        "風をつくる",
        "モーターとファンが空気を送る"
      ],
      [
        "空気を温める",
        "温風運転時は発熱体から熱が伝わる"
      ],
      [
        "外へ送る",
        "吹出口から風が出る"
      ]
    ],
    "parts": [
      [
        "吸込口",
        "空気が入るところ。"
      ],
      [
        "モーター・ファン",
        "回転により空気の流れをつくる。"
      ],
      [
        "ヒーター",
        "電気エネルギーを熱に変える発熱体。"
      ],
      [
        "温度制御・保護部",
        "製品に応じて加熱を調整し、異常な過熱を防ぐための部品がある。"
      ],
      [
        "吹出口",
        "空気を外に送り出す。"
      ]
    ],
    "concept": "風の働きと加熱の働きは別。冷風運転では加熱を止めて風を送る機種がある。",
    "prompt": "同じ電力で時間を変えると、使う電力量はどうなる？",
    "topics": [
      "motor",
      "resistor",
      "power"
    ],
    "lessons": [
      "4-3",
      "m-6"
    ],
    "source": [
      "国民生活センター「ヘアドライヤーの取り扱いに注意」",
      "https://www.kokusen.go.jp/news/data/n-20161208_1.html?nt=1"
    ],
    "q": [
      "温風で空気を温める主な部品は？",
      [
        "ヒーター",
        "ガード",
        "ファンの羽根だけ"
      ],
      0,
      "ヒーターが熱を生み、空気に熱が伝わる。"
    ]
  },
  {
    "id": "appliance-vacuum",
    "name": "掃除機",
    "reading": "そうじき",
    "scope": "紙パック式の家庭用掃除機の機能的な例",
    "category": "動かす",
    "summary": "ファンが空気を流し、空気と一緒に運ばれたごみを集める。",
    "energy": "電気 → 回転 → 空気の流れ・集じん",
    "flow": [
      [
        "吸い込む",
        "空気がごみを運ぶ"
      ],
      [
        "集じんする",
        "紙パックにごみが残る"
      ],
      [
        "空気を送る",
        "モーターでファンが回る"
      ],
      [
        "排気する",
        "空気が外へ出る"
      ]
    ],
    "parts": [
      [
        "吸込口",
        "床などから空気とごみを取り込む。"
      ],
      [
        "ホース・流路",
        "空気とごみが本体まで移動する通り道。"
      ],
      [
        "紙パック",
        "空気を通しながらごみを集める。"
      ],
      [
        "モーター・ファン",
        "圧力差をつくって空気を流す。"
      ],
      [
        "排気部・フィルター",
        "空気を外へ戻す。フィルターの構成は機種による。"
      ]
    ],
    "concept": "ごみと空気を分ける方法は紙パック式とサイクロン式などで異なる。",
    "prompt": "扇風機と掃除機に共通する電気部品は何だろう？",
    "topics": [
      "motor",
      "power"
    ],
    "lessons": [
      "4-3",
      "m-6"
    ],
    "source": [
      "東芝ライフスタイル「クリーナーの構造と吸い込むしくみを知りたい」",
      "https://faq-toshiba-lifestyle.dga.jp/faq_detail.html?category=123&id=424&page=1"
    ],
    "q": [
      "紙パックの主な役割は？",
      [
        "電気を発生させる",
        "空気を温める",
        "ごみを集める"
      ],
      2,
      "空気を通しながらごみを捕らえる。"
    ]
  },
  {
    "id": "appliance-fridge",
    "name": "冷蔵庫",
    "reading": "れいぞうこ",
    "scope": "蒸気圧縮式の家庭用冷蔵庫の機能的な例。配管の位置は機種によって異なる。",
    "category": "熱を運ぶ",
    "summary": "電気で冷媒を循環させ、庫内の熱を外へ運ぶ。",
    "energy": "電気 → 圧縮機の運動 → 熱の移動",
    "flow": [
      [
        "圧縮",
        "冷媒を圧縮して高温・高圧にする"
      ],
      [
        "放熱",
        "外側へ熱を渡す"
      ],
      [
        "減圧",
        "冷媒の圧力を下げる"
      ],
      [
        "吸熱",
        "庫内側の熱を受け取る"
      ],
      [
        "循環",
        "冷媒が圧縮機へ戻る"
      ]
    ],
    "parts": [
      [
        "圧縮機（コンプレッサー）",
        "モーターの力で冷媒を圧縮する。"
      ],
      [
        "放熱器（凝縮器）",
        "冷媒から外側へ熱を移す。"
      ],
      [
        "減圧部",
        "冷媒の圧力を下げる。"
      ],
      [
        "冷却器（蒸発器）",
        "冷媒が蒸発するときに庫内側から熱を受け取る。"
      ],
      [
        "断熱材・温度制御",
        "熱が入りにくくする断熱材と、運転を調整する制御部がある。"
      ]
    ],
    "concept": "冷たさをつくって足すというより、熱を外へ運ぶ機械。冷媒には触れない。",
    "prompt": "電気で動く圧縮機とモーターの役割を説明しよう。",
    "topics": [
      "motor",
      "power",
      "temperature-sensor"
    ],
    "lessons": [
      "4-3",
      "p-2"
    ],
    "source": [
      "東芝ライフスタイル「冷蔵庫が冷えるしくみ」",
      "https://faq-toshiba-lifestyle.dga.jp/faq_detail.html?id=96"
    ],
    "q": [
      "冷蔵庫が庫内を冷やすためにしていることは？",
      [
        "庫内側の熱を外へ運ぶ",
        "熱を永久に消す",
        "電気を食べ物に変える"
      ],
      0,
      "冷媒の循環を使い、庫内側から外側へ熱を移す。"
    ]
  },
  {
    "id": "appliance-rice-cooker",
    "name": "IH炊飯器",
    "reading": "あいえいちすいはんき",
    "scope": "非圧力式IH炊飯器の機能的な例。ヒーター式とは区別する。",
    "category": "熱・磁界",
    "summary": "コイルがつくる変化する磁界を使い、内釜自体を発熱させる。",
    "energy": "電気 → 変化する磁界 → 内釜の発熱",
    "flow": [
      [
        "磁界をつくる",
        "IHコイルに交流電流を流す"
      ],
      [
        "電流が生じる",
        "変化する磁界で内釜に誘導電流が生じる"
      ],
      [
        "内釜が温まる",
        "内釜の電気抵抗などによって発熱する"
      ],
      [
        "加熱を調整する",
        "温度情報などで制御する"
      ]
    ],
    "parts": [
      [
        "内釜",
        "米と水を入れる器。IH方式では内釜が発熱する。"
      ],
      [
        "IHコイル",
        "時間とともに変わる磁界をつくる。"
      ],
      [
        "温度センサー",
        "温度を測り、制御に利用する。"
      ],
      [
        "制御部",
        "炊飯の段階に合わせて加熱を調整する。"
      ],
      [
        "ふた・本体",
        "熱や蒸気を扱うための構造を持つ。"
      ]
    ],
    "concept": "IHでは、変化する磁界で内釜に電流が生じ、内釜自体が発熱する。コイルを赤熱させて、その熱を内釜に伝える方式とは異なる。",
    "prompt": "磁石とコイルの間で磁界が変化すると、何が生じる？",
    "topics": [
      "coil",
      "induction",
      "temperature-sensor"
    ],
    "lessons": [
      "m-8",
      "p-2"
    ],
    "source": [
      "日本電機工業会「炊飯器の仕組み」",
      "https://www.jema-net.or.jp/living/suihanki/about.html"
    ],
    "q": [
      "IH炊飯器で内釜が発熱するのに関係する現象は？",
      [
        "静電気だけ",
        "電磁誘導",
        "光の反射"
      ],
      1,
      "時間とともに変わる磁界によって内釜に誘導電流が生じ、発熱する。"
    ]
  },
  {
    "id": "appliance-washer",
    "name": "ドラム式洗濯機",
    "reading": "どらむしきせんたくき",
    "scope": "洗濯・脱水を行うドラム式の機能的な例。乾燥方式は扱わない。",
    "category": "動かす・制御",
    "summary": "モーターの回転と水の流れを制御し、洗い・すすぎ・脱水を行う。",
    "energy": "電気 → 回転・制御 → 洗濯",
    "flow": [
      [
        "洗い",
        "ドラムをゆっくり回し、衣類を持ち上げて落とす動きと水・洗剤で洗う"
      ],
      [
        "すすぎ",
        "水を入れ替えながら洗剤を落とす"
      ],
      [
        "脱水",
        "ドラムを速く回し、水分をドラムの穴から外槽へ出す"
      ]
    ],
    "parts": [
      [
        "ドラム",
        "衣類を入れる穴あきの回転槽。外側には水をためる外槽がある。"
      ],
      [
        "モーター・駆動部",
        "ドラムを回す。ベルト式や直接駆動式などがあり、洗いと脱水で回転を調整する。"
      ],
      [
        "給水部",
        "水を取り入れる。"
      ],
      [
        "排水部",
        "外槽に集まった使い終わった水を機外へ出す。ポンプなどを使う機種がある。"
      ],
      [
        "制御・安全部",
        "運転の順序や回転を調整し、扉の状態などを確認する。"
      ]
    ],
    "concept": "脱水では高速回転で衣類から水が分離し、ドラムの穴を通って外槽に移る。水を蒸発させる乾燥とは異なる。ばねやダンパーで外槽の振動を抑える構造もある。",
    "prompt": "ゆっくり回す場合と速く回す場合で、運動はどう変わる？",
    "topics": [
      "motor",
      "power",
      "button-loop"
    ],
    "lessons": [
      "4-3",
      "p-5"
    ],
    "source": [
      "東芝ライフスタイル「洗浄技術・DDモーター」",
      "https://www.toshiba-lifestyle.com/jp/corporate/rd/research/development/laundries/"
    ],
    "q": [
      "脱水で衣類から水を分けるために行うことは？",
      [
        "光を当てる",
        "ドラムを速く回す",
        "モーターを取り外す"
      ],
      1,
      "ドラムの高速回転で衣類と水を分け、水は小さな穴を通って外槽へ移る。"
    ]
  },
  {
    "id": "appliance-microwave",
    "name": "電子レンジ",
    "reading": "でんしれんじ",
    "scope": "マグネトロンを用いるターンテーブル式単機能レンジの機能例。オーブン加熱は対象外。",
    "category": "熱・電波",
    "summary": "電気でマイクロ波を発生させ、食品に吸収された電波のエネルギーを熱に変える。",
    "energy": "電気 → マイクロ波 → 食品の熱",
    "flow": [
      [
        "電波をつくる",
        "マグネトロンがマイクロ波を発生させる"
      ],
      [
        "庫内に広がる",
        "電波が金属の庫内で反射する"
      ],
      [
        "食品が温まる",
        "食品中の水などが電波のエネルギーを吸収し、温度が上がる"
      ],
      [
        "加熱を調整",
        "回転皿で加熱むらを減らし、制御部が運転を管理する"
      ]
    ],
    "parts": [
      [
        "マグネトロン",
        "マイクロ波を発生させる部品。"
      ],
      [
        "加熱室",
        "電波を利用して食品を加熱する空間。金属の壁が電波を反射する。"
      ],
      [
        "ターンテーブル",
        "食品を回転させ、加熱むらを減らす。回転皿がない方式もある。"
      ],
      [
        "扉・遮蔽部",
        "電波が外に漏れにくくなる構造や、扉が開いたときに運転を止める安全装置を備える。"
      ],
      [
        "電源・制御部",
        "電波の発生や加熱時間を調整する。内部には危険な高電圧部分がある。"
      ]
    ],
    "concept": "食品の内部だけが必ず均一に温まるわけではない。食品の形や厚さなどで加熱むらが生じる。実物の分解や安全装置への細工は絶対にしない。",
    "prompt": "電子レンジと電気ケトルでは、どちらも電気を利用するが、食品や水に熱が伝わる仕組みはどう違う？",
    "topics": [
      "ac",
      "power"
    ],
    "lessons": [
      "m-6",
      "m-9"
    ],
    "source": [
      "日本電機工業会「電子レンジの仕組み」",
      "https://www.jema-net.or.jp/living/renji/mechanism.html"
    ],
    "q": [
      "電子レンジの加熱で食品に吸収されるものは？",
      [
        "磁石の重さ",
        "マイクロ波のエネルギー",
        "モーターの回転だけ"
      ],
      1,
      "マイクロ波のエネルギーが食品に吸収され、熱へ変わる。"
    ]
  },
  {
    "id": "appliance-aircon",
    "name": "エアコン",
    "reading": "えあこん",
    "scope": "室内機・室外機を持つヒートポンプ式エアコンの冷房運転の機能例。",
    "category": "熱を運ぶ",
    "summary": "冷媒で部屋の熱を外に運び、ファンで空気を循環させる。",
    "energy": "電気 → 圧縮機・ファンの運動 → 熱の移動",
    "flow": [
      [
        "室内で吸熱",
        "室内側の熱交換器で冷媒が空気から熱を受け取る"
      ],
      [
        "圧縮する",
        "圧縮機が冷媒の圧力と温度を上げる"
      ],
      [
        "室外で放熱",
        "室外側の熱交換器で外気へ熱を渡す"
      ],
      [
        "減圧する",
        "冷媒の圧力を下げ、再び室内側で熱を受け取れる状態にする"
      ]
    ],
    "parts": [
      [
        "室内熱交換器",
        "冷房時は室内の熱を受け取る。暖房時は冷媒から室内へ熱を渡す。"
      ],
      [
        "圧縮機",
        "モーターの力で冷媒を圧縮する。"
      ],
      [
        "室外熱交換器",
        "冷房時は室外へ熱を渡す。暖房時は室外の空気から熱を受け取る。"
      ],
      [
        "減圧部",
        "冷媒の圧力を下げる。"
      ],
      [
        "ファン・制御部",
        "空気を送り、温度などの情報に応じて運転を調整する。"
      ]
    ],
    "concept": "冷房は冷たい空気を無からつくるのではなく、部屋の熱を外へ運ぶ。暖房では熱を運ぶ向きを逆にする方式がある。実物の冷媒や配管に触れない。",
    "prompt": "冷蔵庫と冷房運転中のエアコンに共通する熱の運び方を説明しよう。",
    "topics": [
      "motor",
      "temperature-sensor",
      "power"
    ],
    "lessons": [
      "4-3",
      "p-2",
      "m-6"
    ],
    "source": [
      "ダイキン工業「ヒートポンプは熱をどう運ぶ？」",
      "https://www.daikin.co.jp/air/technology/our-technology/heatpump/mechanism"
    ],
    "q": [
      "冷房運転で室内の熱は主にどこへ運ばれる？",
      [
        "床の中",
        "冷媒の中に永久に残る",
        "室外"
      ],
      2,
      "冷媒が室内の熱を受け取り、室外側の熱交換器で外へ渡す。"
    ]
  },
  {
    "id": "appliance-tv",
    "name": "液晶テレビ",
    "reading": "えきしょうてれび",
    "scope": "LEDバックライト付きカラー液晶テレビの表示機構。OLED方式は対象外。",
    "category": "光・情報",
    "summary": "バックライトの光を液晶とカラーフィルターで調節し、画面に色や形を表示する。",
    "energy": "電気 → 光 ＋ 電気信号による光の制御 → 映像",
    "flow": [
      [
        "光をつくる",
        "背面のLEDバックライトが光を出す"
      ],
      [
        "明るさを調節",
        "液晶の状態を電気信号で変え、偏光板と組み合わせて通過する光を調節する"
      ],
      [
        "色を分ける",
        "赤・緑・青のフィルターで通る光の色を選ぶ"
      ],
      [
        "映像になる",
        "多数の細かな画素の光を組み合わせて映像を表示する"
      ]
    ],
    "parts": [
      [
        "LEDバックライト",
        "液晶パネルを背面から照らす光源。"
      ],
      [
        "偏光板",
        "特定の偏光方向の光を通す。液晶層とともに明暗の調節に関わる。"
      ],
      [
        "液晶層・透明電極",
        "電気信号で液晶分子の向きなどを変え、光の通り方を調節する。"
      ],
      [
        "カラーフィルター",
        "赤・緑・青などの光を選択し、サブピクセルごとの色をつくる。"
      ],
      [
        "表示制御部",
        "映像情報に合わせて各画素を制御する。"
      ]
    ],
    "concept": "液晶そのものが光るのではなく、背面の光を調節する方式。赤・緑・青の光の強さを変えて多様な色をつくる。",
    "prompt": "LEDの点灯と液晶による光の調節は、どのように役割が違う？",
    "topics": [
      "led",
      "microbit"
    ],
    "lessons": [
      "6-4",
      "p-5"
    ],
    "source": [
      "京セラ「液晶ディスプレイの構造」",
      "https://www.kyocera.co.jp/prdct/display/technical/detail/knowledge_structure.html"
    ],
    "q": [
      "この液晶テレビで画面を照らす光源は？",
      [
        "LEDバックライト",
        "液晶そのもの",
        "回転モーター"
      ],
      0,
      "液晶は光を調節する。光源は背面のLEDバックライト。"
    ]
  },
  {
    "id": "appliance-kettle",
    "name": "電気ケトル",
    "reading": "でんきけとる",
    "scope": "底面ヒーターと沸騰検知による自動停止を備える一般的なケトルの機能例。",
    "category": "熱・制御",
    "summary": "電気を熱に変えて水を温め、沸騰を検知すると加熱を止める。",
    "energy": "電気 → 発熱体の熱 → 水の温度上昇",
    "flow": [
      [
        "電気を使う",
        "制御部が加熱を開始する"
      ],
      [
        "熱をつくる",
        "電熱ヒーターが発熱する"
      ],
      [
        "水が温まる",
        "底面などから水に熱が伝わる"
      ],
      [
        "沸騰を検知",
        "温度や蒸気などを検知して加熱を自動停止する"
      ]
    ],
    "parts": [
      [
        "電熱ヒーター",
        "電気エネルギーを熱に変える。"
      ],
      [
        "容器・底面",
        "水を入れ、発熱体の熱を水へ伝える。"
      ],
      [
        "沸騰検知部",
        "温度や蒸気を利用して沸騰を検知する。方式は機種によって異なる。"
      ],
      [
        "スイッチ・保護部",
        "加熱の開始や停止を管理する。異常な加熱を防ぐ機能も備える。"
      ],
      [
        "ふた・取っ手",
        "水や蒸気を扱い、持ち運びや注水を助ける。"
      ]
    ],
    "concept": "電気ケトルは底面の発熱体などから熱を水に伝える。熱湯や蒸気はやけどの危険があるので、子どもだけで実物を操作しない。",
    "prompt": "同じ時間でも使う電力が大きいと電力量はどうなる？ 温度を検知して止める意味は何だろう？",
    "topics": [
      "resistor",
      "power",
      "temperature-sensor"
    ],
    "lessons": [
      "m-6",
      "p-2"
    ],
    "source": [
      "カインズ「電気ケトルの使用時にスイッチ部や底面から水が出てくるのは故障ですか？」",
      "https://customer.cainz.com/support/faq/0000000058/0000000116/000017517"
    ],
    "q": [
      "沸騰を検知する部品の主な役割は？",
      [
        "風を出す",
        "加熱を止める判断に使う",
        "光を発電する"
      ],
      1,
      "沸騰を検知し、不要な加熱を続けないよう制御する。"
    ]
  },
  {
    "id": "appliance-led-lamp",
    "name": "LED電球",
    "reading": "えるいーでぃーでんきゅう",
    "scope": "青色LEDと蛍光体で白色光を得る一般的な交流入力のLED電球。",
    "category": "光・省エネ",
    "summary": "半導体の発光を利用し、蛍光体で色を整えて照明にする。",
    "energy": "電気 → 光 ＋ 熱",
    "flow": [
      [
        "電気を調整",
        "電源回路がLEDに適した電気を供給する"
      ],
      [
        "光を出す",
        "LEDチップ内で電子と正孔が再結合し光が生じる"
      ],
      [
        "白色に整える",
        "青色光の一部を蛍光体で別の色の光に変えて混ぜる"
      ],
      [
        "光を広げる",
        "カバーで光を広げ、放熱部で生じた熱を逃がす"
      ]
    ],
    "parts": [
      [
        "電源回路",
        "LEDに適した電流などを供給する。"
      ],
      [
        "LEDチップ",
        "半導体の働きで電気エネルギーの一部を光に変える。"
      ],
      [
        "蛍光体",
        "光の一部を別の波長に変換し、白色光をつくる。"
      ],
      [
        "拡散カバー",
        "光を広い範囲に分布させる。"
      ],
      [
        "放熱部",
        "LEDや電源回路で発生した熱を外へ逃がす。"
      ]
    ],
    "concept": "LEDは白熱電球のようにフィラメントを高温にして光らせる方式ではない。ただし電気エネルギーのすべてが光になるわけではなく、熱も生じる。",
    "prompt": "同じ蓄電エネルギーで消費電力を変えると、点灯できる時間はどう変わる？",
    "topics": [
      "led",
      "bulb",
      "power"
    ],
    "lessons": [
      "6-4",
      "m-6"
    ],
    "source": [
      "パナソニック「LEDの発光原理と白色LEDの仕組み」",
      "https://www2.panasonic.biz/jp/lighting/led/basics/principle.html"
    ],
    "q": [
      "LED電球の放熱部は何のためにある？",
      [
        "電気を発電する",
        "必ず白熱させる",
        "部品に生じた熱を逃がす"
      ],
      2,
      "LEDや電源回路にも熱が生じるので、放熱する必要がある。"
    ]
  },
  {
    "id": "appliance-ev",
    "name": "電気自動車（EV）",
    "reading": "でんきじどうしゃ",
    "scope": "駆動用電池と交流駆動モーターを搭載するバッテリー電気自動車の機能例。",
    "category": "運動・発電",
    "summary": "電池のエネルギーでモーターを回し、減速時には運動エネルギーの一部を電気として回収する。",
    "energy": "走行：蓄えた電気エネルギー → 運動 ／ 回生：運動 → 電気エネルギー",
    "flow": [
      [
        "電気を蓄える",
        "駆動用電池に走行のためのエネルギーを蓄える"
      ],
      [
        "電気を調整",
        "インバーターがモーターの駆動を制御する"
      ],
      [
        "車輪を回す",
        "モーターが回転し、駆動機構を介して車輪に力を伝える"
      ],
      [
        "減速して回生",
        "条件に応じてモーターを発電機として働かせ、電池にエネルギーの一部を戻す"
      ]
    ],
    "parts": [
      [
        "駆動用電池",
        "走行用のエネルギーを蓄える。高電圧部分には触れない。"
      ],
      [
        "インバーター",
        "直流と交流の変換などを行い、モーターの駆動と回生を制御する。"
      ],
      [
        "駆動モーター",
        "走行時に回転運動を生み、回生時には発電機として働く。"
      ],
      [
        "減速機・車輪",
        "モーターの回転を調整して車輪に伝える。"
      ],
      [
        "車載充電器・制御部",
        "充電や電気エネルギーの供給を管理する。"
      ]
    ],
    "concept": "回生で回収できるエネルギーは運動エネルギーの一部。損失や電池の状態などによる制限があり、永久に走り続けられるわけではない。車両や電池を分解しない。",
    "prompt": "モーターと手回し発電機の学習を思い出し、走行時と減速時のエネルギーの向きを比べよう。",
    "topics": [
      "battery",
      "motor",
      "generator",
      "induction",
      "ac"
    ],
    "lessons": [
      "4-3",
      "6-1",
      "m-8"
    ],
    "source": [
      "日産自動車「EVパワートレイン」",
      "https://www.nissan-global.com/JP/INNOVATION/TECHNOLOGY/ARCHIVE/E_POWERTRAIN_ZE1/"
    ],
    "q": [
      "回生ブレーキでは何を電気エネルギーの一部として回収する？",
      [
        "車の運動エネルギー",
        "ガソリンの熱だけ",
        "タイヤの重さそのもの"
      ],
      0,
      "減速時にモーターを発電機として利用し、運動エネルギーの一部を回収する。"
    ]
  }
];
 const applianceById=new Map(appliances.map(x=>[x.id,x]));
 const getAppliance=id=>applianceById.get(id)||null;

 // Hypothetical daily schedules; this is a subtotal of six selected loads, never a household bill.
 const homeLoads=[
  {id:"appliance-aircon",name:"エアコン",watts:600,options:[0,120,240,480],base:240,note:"運転中の平均電力を600 Wと仮定。実際は変動する。"},
  {id:"appliance-tv",name:"液晶テレビ",watts:100,options:[0,60,120,240],base:120,note:"視聴中の一定電力を仮定。"},
  {id:"appliance-fan",name:"扇風機",watts:40,options:[0,120,240,480],base:240,note:"一定の風量で運転する例。"},
  {id:"appliance-kettle",name:"電気ケトル",watts:1200,options:[0,5,10,20],base:10,note:"1日の合計加熱時間を仮定。"},
  {id:"appliance-dryer",name:"ドライヤー",watts:1200,options:[0,5,10,20],base:10,note:"1日の合計温風運転時間を仮定。"},
  {id:"appliance-led-lamp",name:"LED電球3個",watts:21.9,options:[0,120,240,480],base:240,note:"7.3 Wの電球3個を同じ時間だけ点灯。"}
 ];
 const homeRates=[20,31,40];
 function homeEnergyDefault(){
  return {rate:31,minutes:Object.fromEntries(homeLoads.map(x=>[x.id,x.base]))};
 }
 function homeEnergy(state=homeEnergyDefault()){
  if(!state||typeof state!=="object"||!homeRates.includes(state.rate)||!state.minutes||typeof state.minutes!=="object"||Array.isArray(state.minutes))return null;
  const keys=Object.keys(state.minutes);
  if(keys.length!==homeLoads.length||!homeLoads.every(x=>Object.prototype.hasOwnProperty.call(state.minutes,x.id)&&x.options.includes(state.minutes[x.id])))return null;
  // Calculate in integer units of 0.1 watt-minute, then convert once for exact subtotal consistency.
  const rows=homeLoads.map(x=>{
   const minutes=state.minutes[x.id],units=Math.round(x.watts*10)*minutes,baseUnits=Math.round(x.watts*10)*x.base;
   return {...x,minutes,units,baseUnits,dayKwh:units/600000,monthKwh:units/20000,monthCost:units/20000*state.rate};
  });
  const total=rows.reduce((s,x)=>s+x.units,0),baseline=rows.reduce((s,x)=>s+x.baseUnits,0),delta=total-baseline;
  return {rate:state.rate,rows,dayKwh:total/600000,monthKwh:total/20000,monthCost:total/20000*state.rate,baseMonthKwh:baseline/20000,deltaMonthKwh:delta/20000,deltaMonthCost:delta/20000*state.rate,maxMonthKwh:Math.max(...rows.map(x=>x.monthKwh))};
 }
 function homeEnergyChoose(state,action,target){
  if(!homeEnergy(state))return null;
  if(action==="home-energy-reset")return homeEnergyDefault();
  if(action==="home-energy-rate"){
   if(!["20","31","40"].includes(String(target)))return null;
   return {rate:Number(target),minutes:{...state.minutes}};
  }
  if(action==="home-energy-time"){
   const [id,raw,extra]=String(target??"").split(":"),load=homeLoads.find(x=>x.id===id);
   if(!load||extra!==undefined||!load.options.map(String).includes(raw))return null;
   return {rate:state.rate,minutes:{...state.minutes,[id]:Number(raw)}};
  }
  return null;
 }
 function homeEnergyEntry(){
  return '<button class="ea-entry ea-home-entry" data-action="home-energy-open"><span><small>暮らしの電気 / 6つの家電モデル</small><strong>おうちの電気実験室</strong><span>使う時間を変えて、電力量と電気代をくらべよう。</span></span><span aria-hidden="true">→</span></button>';
 }
 function homeTime(m){return m===0?"使わない":m%60===0?m/60+"時間":m+"分"}
 function homeEnergyLab(state=homeEnergyDefault()){
  const x=homeEnergy(state)||homeEnergy(),fmt=n=>n.toFixed(3),money=n=>Math.round(n).toLocaleString("ja-JP"),delta=x.deltaMonthKwh;
  const deltaLabel=delta===0?"基準と同じ":delta<0?"基準より少ない":"基準より多い";
  const signed=n=>n===0?"0.000":(n>0?"+":"−")+fmt(Math.abs(n));
  return `<article id="ea-home-energy" class="eb-shell ea-shell ea-energy-lab ea-home-energy"><header class="lesson-head"><p class="eyebrow">HOME ENERGY LAB</p><h1>おうちの電気実験室</h1><p>6つの家電の1日の使用時間を選んで、30日分の電力量を比べよう。最初に表示される使い方を基準にするよ。</p><p class="tiny">すべて仮想の電力・使用時間です。冷蔵庫など、ここにない機器も使うため、家庭全体の実測値や請求額ではありません。</p>${worksheetLink(null)}</header><section class="eb-panel"><h2>使う時間を決めよう</h2><div class="ea-home-loads">${x.rows.map(row=>`<section class="ea-home-load" data-home-load="${esc(row.id)}"><h3>${esc(row.name)}</h3><p><strong>${row.watts} W</strong>（モデル）・基準：${homeTime(row.base)}/日</p><div class="ea-home-time" role="group" aria-label="${esc(row.name)}の1日の使用時間">${row.options.map(m=>`<button class="secondary" type="button" data-action="home-energy-time" data-target="${row.id}:${m}" aria-pressed="${m===row.minutes}">${homeTime(m)}</button>`).join("")}</div><p class="tiny">${esc(row.note)}</p><p class="ea-home-item-value"><strong data-home-kwh="${row.id}">${fmt(row.monthKwh)} kWh</strong><span>30日 / 約${money(row.monthCost)}円</span></p></section>`).join("")}</div><h3>仮の電気料金単価</h3>${energyButtons("home-energy-rate",homeRates,x.rate,"仮の料金単価",v=>v+"円/kWh")}<button type="button" class="secondary ea-home-reset" data-action="home-energy-reset">基準の使い方にもどす</button></section><section class="eb-panel ea-home-results" aria-labelledby="ea-home-result-title"><h2 id="ea-home-result-title">電力量と電気代の結果</h2><div class="ea-energy-result" role="status" aria-live="polite"><div class="ea-energy-hero"><small>選んだ6家電の30日合計</small><strong data-home-total>${fmt(x.monthKwh)} kWh</strong><span>約<span data-home-cost>${money(x.monthCost)}</span>円（1日 ${fmt(x.dayKwh)} kWh）</span></div><div class="ea-energy-metrics"><div><small>基準の電力量（30日）</small><strong data-home-base>${fmt(x.baseMonthKwh)} kWh</strong></div><div><small>${deltaLabel}</small><strong data-home-delta>${signed(delta)} kWh</strong><span>料金の差：約${money(Math.abs(x.deltaMonthCost))}円${delta===0?"":delta<0?"減":"増"}</span></div></div><h3>どの家電が多く電気を使う？</h3><div class="ea-energy-bars">${x.rows.map(row=>`<div class="ea-home-bar"><span>${esc(row.name)}</span><div class="ea-energy-track" aria-hidden="true"><span style="width:${x.maxMonthKwh?row.monthKwh/x.maxMonthKwh*100:0}%"></span></div><strong>${fmt(row.monthKwh)} kWh</strong></div>`).join("")}</div></div><h3>考えてみよう</h3><p>電力が大きくても使う時間が短い家電と、電力が小さくても長く使う家電では、どちらが多くの電力量を使うかな？ 1つの条件だけ変えて確かめよう。</p><details class="ea-ev-formula"><summary>計算のしかたとモデルの条件</summary><p>1日の電力量（kWh）＝ 電力（W）÷1000 × 使用時間（分）÷60。30日分は30倍。選んだ6家電の合計に仮の単価をかけると、料金の目安になる。</p><p>小数第3位まで表示。内訳と合計の円はそれぞれ四捨五入するため、表示値の和は一致しないことがある。基本料金・調整額・賦課金・待機電力などは計算外。実際の料金は契約や使用条件による。</p></details><p class="tiny">省エネのために必要な冷暖房・照明などを無理に止める必要はありません。実物を操作せず、画面内で比べる実験です。</p><div class="ea-links"><button class="secondary" data-action="appliance-topic" data-target="appliance-kettle">ケトルの加熱実験 →</button><button class="secondary" data-action="appliance-topic" data-target="appliance-led-lamp">照明の省エネ実験 →</button></div></section></article>`;
 }

 // Printable inquiry sheets. The teacher key is derived from the same calculation models as the labs.
 
 function circuitWorksheetRows(id){
  const a=ComparisonLab.measure(id,0),b=ComparisonLab.measure(id,1);
  const observation=z=>z.power>1e-6?"光る":"光らない";
  return [["豆電球のようす",observation(a),observation(b)],["電力（W・参考）",a.power.toFixed(3),b.power.toFixed(3)]];
 }
 const elementaryLabSpecs=[{"id":"lab-coil","lesson":"5-1","experiment":"coil","key":"n","values":[40,120],"states":[{"n":40},{"n":120}],"title":"コイルの巻き数と電磁石","level":"小5・電流がつくる磁力","question":"電流を同じにしてコイルの巻き数を増やすと、電磁石の強さはどうなる？","fixed":"電流0.5 A、同じ形のモデル","variable":"コイルの巻き数だけ","labels":["40回","120回"],"metric":"磁力の目安（相対値）","art":"coil","answer":"巻き数を増やすと磁力の目安は大きくなる。電流が同じなので、巻き数の違いを比べられる。","hint":"電流を一緒に変えると巻き数だけのはたらきを調べられない。数値は磁力の相対的な目安で実物の磁力ではない。"},{"id":"lab-coil-current","lesson":"5-2","experiment":"coilCurrent","key":"i","values":[0.2,0.8],"states":[{"i":0.2},{"i":0.8}],"title":"電流の大きさと電磁石","level":"小5・電流がつくる磁力","question":"巻き数を同じにして電流を大きくすると、電磁石の強さはどうなる？","fixed":"巻き数100回、同じ形のモデル","variable":"電流の大きさだけ","labels":["0.2 A","0.8 A"],"metric":"磁力の目安（相対値）","art":"coil","answer":"巻き数が同じなら、電流を大きくすると磁力の目安も大きくなる。","hint":"電流の向きを変えると極の向きが変わる。今回は向きではなく大きさだけを変える。実物でこの電流を流す指示ではない。"},{"id":"lab-generator","lesson":"6-1","experiment":"generator","key":"rpm","values":[60,120],"states":[{"rpm":60},{"rpm":120}],"title":"手回し発電機と回す速さ","level":"小6・電気の利用","question":"同じ手回し発電機を速く回すと、発生する電圧はどうなる？","fixed":"同じ発電機、無負荷のモデル","variable":"回す速さだけ","labels":["60回/分","120回/分"],"metric":"発生する電圧（V）","art":"generator","answer":"速く回すと発生する電圧が大きくなる。この簡易モデルでは回転数に比例する。運動のエネルギーを電気に変えている。","hint":"電圧と発電電力量は別の量。無負荷のモデルの電圧を比べており、取り出せる電力量を測っているのではない。"},{"id":"lab-solar","lesson":"6-2","experiment":"solar","key":"sun","values":[25,75],"states":[{"sun":25},{"sun":75}],"title":"光の強さと光電池","level":"小6・電気の利用","question":"同じ光電池に当たる光を強くすると、発電する電力はどうなる？","fixed":"同じ光電池・負荷・温度のモデル","variable":"光の強さだけ","labels":["25%","75%"],"metric":"発電電力（W）","art":"solar","answer":"このモデルでは光を強くすると発電する電力も大きくなる。光のエネルギーを電気に変えている。","hint":"実物は光の角度や温度にも影響される。光を強くするために太陽を直接見たり集光したりしない。"},{"id":"lab-charge","lesson":"6-3","experiment":"charge","key":"t","values":[2,6],"states":[{"t":2,"mode":0},{"t":6,"mode":0}],"title":"電気をためる時間と電圧","level":"小6・電気の利用","question":"同じコンデンサーを長く充電すると、電圧はどうなる？","fixed":"充電モード、同じコンデンサー・3 V電源のモデル","variable":"充電時間だけ","labels":["2秒","6秒"],"metric":"コンデンサーの電圧（V）","art":"charge","answer":"充電時間が長い方が電圧は高くなる。ただし電圧は電源の3 Vに近づき、時間に比例して増え続けるわけではない。","hint":"充電時間が3倍でも電圧は3倍にならない。電圧と蓄えたエネルギーの量は区別する。実物のコンデンサーの扱いは先生の指示に従う。"}];
 elementaryLabSpecs.push({"id":"lab-energy","lesson":"6-4","experiment":"energy","states":[{"energy":6},{"energy":6}],"title":"LEDと豆電球の点灯時間","level":"小6・電気の利用","question":"同じ量の電気エネルギーを使うとき、豆電球とLEDではどちらが長く光る？","fixed":"蓄えた電気エネルギー6 J、同じ明るさの仮定","variable":"使う器具だけ","labels":["豆電球","LED"],"metric":"点灯時間（秒）","art":"energy","steps":["LEDと豆電球の実験を開く。","蓄えた電気エネルギーを6 Jにする。","両方の点灯時間を記録して比べる。"],"answer":"同じエネルギーなら消費電力の小さいLEDの方が長く点灯する。この例では豆電球20秒、LED120秒となる。","hint":"LEDの点灯時間がいつも6倍になるわけではない。0.3 Wと0.05 Wの仮定による比較。実物では電圧や回路の効率なども影響する。"});
 const elementaryBoardSpecs=[{"id":"board-material","lesson":"3-4","board":true,"title":"電気を通すもの・通さないもの","level":"小3・電気の通り道","question":"アルミニウムと乾いた木では、豆電球のようすはどうちがう？","fixed":"同じ乾電池・豆電球・導線","variable":"調べるものだけ","a":"アルミニウム","b":"乾いた木","steps":["金属を調べようの実験を開く。","調べるものをアルミニウムにして、結果を記録する。","乾いた木に変えて、結果を記録する。"],"prompt":"どんなものが電気を通すか、結果をもとに説明しよう。","answer":"このモデルではアルミニウムは電気を通し、乾いた木は電気を通さない。金属は一般に電気を通しやすい。","hint":"ぬれた木や汚れたものなどは条件が異なる。コンセントや家庭用電源で試さない。"},{"id":"board-motor","lesson":"4-4","board":true,"title":"電流の向きとモーター","level":"小4・電流の働き","question":"モーターにつなぐ2本の導線を入れかえると、回る向きはどうなる？","fixed":"同じ乾電池・同じ直流モーター","variable":"モーターへのつなぎ方だけ","a":"最初のつなぎ方","b":"導線2本を入れかえる","steps":["反対向きに回そうの実験を開き、回る向きを記録する。","モーター側の導線2本を入れかえる。","回る向きを記録し、AとBを比べる。"],"prompt":"電流の向きとモーターの回る向きの関係を説明しよう。","answer":"電流の向きが反対になると、この直流モーターの回転方向も反対になる。","hint":"すべてのモーターが同じしくみではない。今回は固定磁界の直流モーターの簡易モデル。速さと向きは別の観察項目。"},{"id":"board-poles","lesson":"5-3","board":true,"title":"電磁石のN極とS極","level":"小5・電流がつくる磁力","question":"電池の向きを反対にすると、電磁石のN極とS極はどうなる？","fixed":"同じ電池・コイル・巻き数・鉄心","variable":"電流の向きだけ","a":"最初の電池の向き","b":"電池を反対向きにする","steps":["電磁石の極の実験を開き、スイッチを入れて両端の極を記録する。","いったん切り、電池の向きを反転する。","もう一度入れ、両端の極を記録する。"],"prompt":"電流の向きを反対にすると、極はどのように変わったかな？","answer":"電流の向きを反対にすると、電磁石のN極とS極が入れかわる。","hint":"方位磁針の向きと電磁石そのものの極を混同しない。極の位置は巻き方と電流の向きに依存する。この図はアプリ内のモデルを表す。"}];
 const worksheetBoardSpec=id=>elementaryBoardSpecs.find(s=>s.id===id)||null;
 // Reuse the mission parts and signed DC solver; never infer direction from an absolute reading.
 function worksheetBoardModel(id,i){
  const spec=worksheetBoardSpec(id);
  if(!spec||![0,1].includes(i))return null;
  const mission=Curriculum.lessons.find(x=>x.id===spec.lesson);
  const parts=mission.parts.map(p=>({...p})),wires=mission.wires.map(w=>w.slice());
  if(id==="board-material"){
   const sample=parts.find(p=>p.id==="m");sample.value=i===0?1:0;sample.material=i===0?"aluminum":"wood";
  }
  if(id==="board-poles")parts.find(p=>p.id==="s").closed=true;
  const reverse=id==="board-motor"?"m":id==="board-poles"?"b":null;
  if(i===1&&reverse){
   for(const w of wires)for(let k=0;k<2;k++){
    if(w[k]===reverse+":a")w[k]=reverse+":b";else if(w[k]===reverse+":b")w[k]=reverse+":a";
   }
   if(id==="board-poles")parts.find(p=>p.id==="b").flipped=!parts.find(p=>p.id==="b").flipped;
  }
  const solved=Circuit.solve(parts,wires),load=id==="board-material"?"l":id==="board-motor"?"m":"c",current=solved.results[load].current;
  return {parts,wires,current,warning:solved.warning};
 }
 function worksheetBoardRows(s){
  const models=[0,1].map(i=>worksheetBoardModel(s.id,i)),currents=models.map(x=>x.current);
  if(s.id==="board-material")return [["豆電球のようす",...currents.map(i=>Math.abs(i)>.003?"光る":"光らない")],["電気を通すか",...currents.map(i=>Math.abs(i)>.003?"通す":"通さない")]];
  if(s.id==="board-motor")return [["画面で見た回転の向き",...currents.map(i=>i>=0?"時計回り":"反時計回り")],["電流の向き（モーター）",...currents.map(i=>i>=0?"左から右":"右から左")]];
  return [["左端の極",...currents.map(i=>i>=0?"N極":"S極")],["右端の極",...currents.map(i=>i>=0?"S極":"N極")]];
 }
 const programSheetSpecs=[{"id":"program-light","lesson":"p-1","program":"light","title":"暗くなると光る自動街灯","level":"小6・電気の利用／プログラミング","question":"明るさが100より小さいときに光る街灯は、99と100でどう変わる？","fixed":"条件は明るさが100より小さいとき点灯","variable":"明るさの値だけ","a":"明るさ99","b":"明るさ100","state":{"op":"<","threshold":100},"values":[99,100],"steps":["自動街灯の実験を開く。","「より小さい」を選び、基準を100にする。","明るさ99と100で、LEDのようすを記録する。"],"prompt":"100ちょうどでどうなるか、条件の言葉を使って説明しよう。","answer":"99は100より小さいので点灯。100ちょうどは条件に合わず消灯する。「より小さい」は基準と同じ値を含まない。","hint":"「より小さい」と「以下」は違う。発明工房には以下もあるが、この実験の条件は「より小さい」。明るさの数値は仮想の相対値で、照度の単位ではない。"},{"id":"program-temperature","lesson":"p-2","program":"temp","title":"温度を知らせるプログラム","level":"小6・プログラミング（発展）","question":"28℃より大きいときに光る装置は、28℃と29℃でどう変わる？","fixed":"条件は温度が28℃より大きいとき点灯","variable":"仮想温度だけ","a":"28℃","b":"29℃","state":{"op":">","threshold":28},"values":[28,29],"steps":["温度アラームの実験を開く。","「より大きい」を選び、基準を28にする。","温度28℃と29℃で、LEDのようすを記録する。"],"prompt":"基準と同じ温度をふくむか、条件の言葉で説明しよう。","answer":"28℃は条件に合わず消灯。29℃は28℃より大きいので点灯する。","hint":"28℃は安全・健康の基準ではない。仮想の条件設定を学ぶ教材であり、実際のmicro:bitの温度センサー値は周囲の気温と一致しないことがある。"},{"id":"program-sound","lesson":"p-3","program":"sound","title":"音に反応するライト","level":"小6・プログラミング（発展）","question":"音の値が100より大きいときに光るライトは、100と101でどう変わる？","fixed":"条件は音の値が100より大きいとき点灯","variable":"音の仮想値だけ","a":"音の値100","b":"音の値101","state":{"op":">","threshold":100},"values":[100,101],"steps":["音に反応するライトの実験を開く。","「より大きい」を選び、基準を100にする。","音の値100と101で、LEDのようすを記録する。"],"prompt":"100と101で結果がちがう理由を説明しよう。","answer":"100ちょうどは条件に合わず消灯。101は100より大きいため点灯する。","hint":"値はデシベルではなく0〜255の仮想値。実物の音センサーはmicro:bit V2が必要。大きな音を出して試す必要はない。"},{"id":"program-button","lesson":"p-4","program":"button","title":"ボタンを使った合図","level":"小6・電気の利用／プログラミング","question":"ボタンAを押したときだけ光るようにすると、LEDはどう変わる？","fixed":"条件はボタンAを押したとき点灯","variable":"ボタンAの状態だけ","a":"押していない（0）","b":"押している（1）","state":{"op":">","threshold":100},"values":[0,1],"steps":["ボタンで合図の実験を開く。","条件を「押した」にする。","仮想センサーを0、1に変え、LEDのようすを記録する。"],"prompt":"入力と出力がどうつながっているか説明しよう。","answer":"入力が0なら消灯、1なら点灯する。ボタンの状態を条件としてLEDの出力を変えている。","hint":"仮想ボタンはクリックで状態を切り替える。実機では押している間の状態を読み取る。1を押した回数と混同しない。"},{"id":"program-blink","lesson":"p-5","program":"blink","title":"点滅するライトと待ち時間","level":"小6・プログラミング（発展）","question":"LEDをつけて待ち、消して待つ時間を長くすると、点滅の速さはどうなる？","fixed":"点灯と消灯は同じ時間、ずっとくり返す","variable":"1回の待ち時間だけ","a":"200 ms","b":"800 ms","state":{"enabled":true},"values":[200,800],"steps":["点滅ライトの実験を開く。","待ち時間200msで実行し、点滅の速さを観察する。","停止して800msに変え、再実行して比べる。"],"prompt":"点灯と消灯の1組にかかる時間から、速さのちがいを説明しよう。","answer":"点灯と消灯の1組は待ち時間の2倍。200msなら400ms、800msなら1600msなので、後者の点滅はゆっくりになる。","hint":"待ち時間と点滅周期を区別する。1000ms＝1秒。実機の処理時間や観察時のずれはこの理想モデルに含まない。光の点滅が苦手な人は図だけで考えてよい。"}];
 const worksheetProgramSpec=id=>programSheetSpecs.find(x=>x.id===id)||null;
 // Same rule used by the virtual micro:bit and paper answer keys.
 function programCycleMs(delay){return Number.isFinite(delay)&&delay>0?delay*2:0}
 function programLEDOn(program,state,value=state?.sensor,elapsed=0){
  if(!state)return false;
  if(program==="blink"){const cycle=programCycleMs(state.delay);return Boolean(state.enabled&&cycle>0&&elapsed>=0&&elapsed%cycle<state.delay)}
  if(program==="button")return state.op===">"?value===1:value===0;
  if(!["light","temp","sound"].includes(program))return false;
  return state.op==="<"?value<state.threshold:value>state.threshold;
 }
 function worksheetProgramRows(s){
  if(s.program==="blink")return [["点灯する時間（ms）",...s.values.map(String)],["点滅1組の時間（ms）",...s.values.map(v=>String(programCycleMs(v)))]];
  const states=s.values.map(v=>programLEDOn(s.program,s.state,v));
  return [["条件に合うか",...states.map(on=>on?"合う":"合わない")],["LEDのようす",...states.map(on=>on?"点灯":"消灯")]];
 }
 const worksheetLabSpec=id=>elementaryLabSpecs.find(s=>s.id===id)||null;
 const worksheetLabRows=s=>{const vals=s.experiment==="energy"?s.labels.map(label=>Experiments.energy.calc(s.states[0]).bars.find(row=>row[0]===label)[1]):s.states.map(st=>Experiments[s.experiment].calc(st).value);return [[s.metric,...vals.map(v=>Number(v.toFixed(4)).toString())]]};
 const sheetSpecs=[
  {id:"kettle",topic:"appliance-kettle",title:"水を温める時間と電力",level:"小6〜中学・発展",question:"同じ量の水を温めるとき、電力を2倍にすると時間と電力量はどう変わる？",fixed:"水500 mL、20℃から100℃、熱効率80%（仮定）",variable:"消費電力だけ",a:"600 W",b:"1,200 W",steps:["電気ケトルの加熱実験室を開く。","水500 mL、電力600 Wにして結果を記録する。","水量は変えず電力1,200 Wにして、結果を記録する。"],rows:()=>{const a=kettleModel(500,600),b=kettleModel(500,1200);return [["加熱時間（秒）",String(Math.round(a.seconds)),String(Math.round(b.seconds))],["消費電力量（kWh）",a.kwh.toFixed(4),b.kwh.toFixed(4)]]},prompt:"加熱時間と電力量について、電力・水量・熱量の言葉を使って説明しよう。",answer:"加熱時間は約半分。必要な熱量と熱効率が同じなので、消費電力量はこのモデルでは変わらない。"},
  {id:"lamp",topic:"appliance-led-lamp",title:"照明の種類と電力量",level:"小6〜中学",question:"60形クラスの照明で、白熱電球とLED電球の電力量はどれほど違う？",fixed:"1日3時間、1個、30日、仮単価31円/kWh、60形相当の比較例",variable:"電球の種類（モデル電力）だけ",a:"白熱電球 54 W",b:"LED電球 7.3 W",steps:["LED電球の省エネ実験室を開く。","時間3時間、個数1個、単価31円/kWhを選ぶ。","白熱電球とLED電球の30日分の表示を記録する。"],rows:()=>{const x=lampEnergy(3,1,31);return [["電力量（kWh）",x.bulbKwh.toFixed(3),x.ledKwh.toFixed(3)],["料金の目安（円）",String(Math.round(x.bulbCost)),String(Math.round(x.ledCost))]]},prompt:"同じ時間使ったときに電力量が違う理由を、電力と時間の関係で説明しよう。",answer:"同じ点灯時間なら電力の小さいLEDの方が電力量も小さい。明るさや料金は実際の製品・契約によって異なる。"},
  {id:"ev",topic:"appliance-ev",title:"速度と回生エネルギー",level:"中学〜高校・発展",question:"同じ車の速度を2倍にすると、停止前の運動エネルギーと回収量は何倍になる？",fixed:"質量1,500 kg、水平面、完全停止、回収割合50%（仮定）",variable:"停止前の速さだけ",a:"20 km/h",b:"40 km/h",steps:["EVエネルギー実験室を開く。","回収割合50%、速度20 km/hの結果を記録する。","割合は変えず速度40 km/hの結果を記録する。"],rows:()=>{const a=evEnergy(20,50),b=evEnergy(40,50);return [["運動エネルギー（kJ）",a.kinetic.toFixed(1),b.kinetic.toFixed(1)],["電池への回収量（kJ）",a.recovered.toFixed(1),b.recovered.toFixed(1)]]},prompt:"速度を2倍にしたとき、どちらの値が何倍になるか説明しよう。",answer:"運動エネルギーは速さの2乗に比例するため4倍。回収割合が同じなら回収量も4倍。実車の回収割合とは異なる仮定である。"},
  {id:"heat-pump",topic:"appliance-aircon",title:"冷房・暖房と熱の移動",level:"小6〜中学・発展",question:"冷房と暖房を切り替えると、熱を集める場所と渡す場所はどう変わる？",fixed:"吸熱3 kJ、投入電気1 kJ、定常状態の仮想モデル",variable:"運転モードだけ",a:"冷房",b:"暖房",steps:["ヒートポンプ実験室を開く。","吸熱3 kJ、冷房を選び、熱を運ぶ向きと量を記録する。","吸熱量は変えず暖房へ切り替えて記録する。"],rows:()=>{const a=heatPumpEnergy("cool",3),b=heatPumpEnergy("heat",3);return [["熱を集める場所",a.from,b.from],["熱を渡す場所",a.to,b.to],["渡す熱（kJ）",String(a.delivered),String(b.delivered)]]},prompt:"暖房で使う電気エネルギーより多くの熱を渡せる理由を説明しよう。",answer:"冷房は室内から室外、暖房は室外から室内へ熱を運ぶ。渡す熱4 kJは集めた熱3 kJと投入電気1 kJの和であり、熱が無から生まれるわけではない。"},
  {id:"rgb",topic:"appliance-tv",title:"光の三原色と混色",level:"小学校〜中学・発展",question:"赤の光に緑の光を加えると、画面の色はどう変わる？",fixed:"R=255、B=0、同じ表示モデル",variable:"緑（G）の表示レベルだけ",a:"G=0",b:"G=255",steps:["光の三原色実験室を開く。","R=255、G=0、B=0の色を記録する。","R・Bはそのまま、G=255にして結果を記録する。"],rows:()=>{const a=rgbModel(255,0,0),b=rgbModel(255,255,0);return [["見えた色",a.name,b.name],["RGBカラーコード",a.hex,b.hex]]},prompt:"赤・緑・青の表示レベルを変えると色が変わることを、自分の言葉で説明しよう。",answer:"赤と緑の光を加法混色すると黄になる。表示値はデジタルの値で、光量の割合そのものではない。"},
  {id:"home",topic:null,title:"使う時間と家電の電力量",level:"小6〜中学・家庭科の発展",question:"6家電のうちテレビの使用時間だけを半分にすると、30日分の電力量はどう変わる？",fixed:"基準の6家電、テレビ100 W、他5家電は基準のまま、仮単価31円/kWh",variable:"テレビの1日の使用時間だけ",a:"120分",b:"60分",steps:["おうちの電気実験室を開き、基準に戻す。","テレビ2時間の合計電力量とテレビ分を記録する。","他の家電は変えずテレビ1時間にし、記録する。"],rows:()=>{const s=homeEnergyDefault(),a=homeEnergy(s),b=homeEnergy(homeEnergyChoose(s,"home-energy-time","appliance-tv:60")),get=x=>x.rows.find(r=>r.id==="appliance-tv").monthKwh.toFixed(3);return [["テレビの30日電力量（kWh）",get(a),get(b)],["6家電の30日合計（kWh）",a.monthKwh.toFixed(3),b.monthKwh.toFixed(3)]]},prompt:"テレビ分が半分になっても、6家電合計が半分にならない理由を説明しよう。",answer:"テレビ分は6 kWhから3 kWhへ減る。他の5家電は同じなので合計は3 kWhだけ減る。対象6家電のモデルであり、家庭全体の請求額ではない。"}
,
  {id:"circuit-switch",compare:"switch",title:"豆電球が光るのはいつ？",level:"小3・電気の通り道",question:"スイッチを入れる前と入れた後で、豆電球はどうなる？",fixed:"同じ乾電池1個・豆電球・導線",variable:"スイッチだけ",a:"切（開く）",b:"入（閉じる）",steps:["比較実験室を開く。","Aを「開いている」、Bを「閉じている」にする。","予想を選んで同時に測る。結果を記録する。"],rows:()=>circuitWorksheetRows("switch"),prompt:"電気の通り道は、どんなときに輪になるかな？",answer:"スイッチを閉じると電気の通り道が輪になり、豆電球に電流が流れて光る。開くと通り道が切れて光らない。"},
  {id:"circuit-cell-count",compare:"cell-count",title:"乾電池の数と豆電球",level:"小4・電流の働き（発展）",question:"乾電池を1個から2個にすると、豆電球の明るさはどう変わる？",fixed:"同じ種類の乾電池・同じ豆電球",variable:"乾電池の数だけ（2個は直列）",a:"1個",b:"2個（直列）",steps:["比較実験室を開く。","Aを1個、Bを2個（直列）にする。","予想を選んで同時に測る。結果を記録する。"],rows:()=>circuitWorksheetRows("cell-count"),prompt:"明るさのちがいを乾電池の数とつなぎ方から考えよう。",answer:"同じ向きに直列につないだ2個の乾電池では、1個より電流が大きくなる。このモデルでは豆電球の電力が大きく、明るさの目安も大きい。"},
  {id:"circuit-cell-connection",compare:"cell-connection",title:"直列つなぎと並列つなぎ",level:"小4・電流の働き（発展）",question:"同じ乾電池2個でも、つなぎ方で豆電球の明るさは変わる？",fixed:"同じ乾電池2個・同じ豆電球",variable:"乾電池のつなぎ方だけ",a:"直列つなぎ",b:"並列つなぎ",steps:["比較実験室を開く。","Aを直列、Bを並列にする。","予想を選んで同時に測る。結果を記録する。"],rows:()=>circuitWorksheetRows("cell-connection"),prompt:"乾電池の数が同じでも、結果がちがう理由を考えよう。",answer:"直列では2個分の起電力が加わる。並列の起電力は1個分と同じ。このモデルでは直列の方が豆電球の電力が大きい。"}
,...elementaryLabSpecs.map(s=>({...s,a:s.labels[0],b:s.labels[1],steps:s.steps||["対応する実験を開く。",`条件A（${s.labels[0]}）にして結果を記録する。`,`ほかの条件を変えず条件B（${s.labels[1]}）にして結果を記録する。`],rows:()=>worksheetLabRows(s),prompt:"変えた条件と結果のちがいから、分かったことを説明しよう。"})),...elementaryBoardSpecs.map(s=>({...s,rows:()=>worksheetBoardRows(s)})),...programSheetSpecs.map(s=>({...s,rows:()=>worksheetProgramRows(s)}))
 ];
 function worksheetSpec(id){return sheetSpecs.find(s=>s.id===id)||null}
 function worksheetData(id){
  const s=worksheetSpec(id);if(!s)return null;
  return {id:s.id,topic:s.topic,compare:s.compare||null,lesson:s.lesson||null,board:!!s.board,program:s.program||null,title:s.title,level:s.level,question:s.question,fixed:s.fixed,variable:s.variable,a:s.a,b:s.b,steps:s.steps.slice(),rows:s.rows(),prompt:s.prompt,answer:s.answer};
 }
 function worksheetEntry(){
  return '<button class="ea-entry ea-sheet-entry" data-action="worksheet-list"><span><small>授業用 / A4印刷・教師用解答</small><strong>予想・実験・考察ワークシート</strong><span>小3〜小6の電気・プログラミング・家電の実験を、紙に記録しながら学ぼう。</span></span><span aria-hidden="true">→</span></button>';
 }
 function worksheetLink(topic){
  const s=sheetSpecs.find(s=>!s.compare&&!s.lesson&&s.topic===topic);return s?`<button class="secondary ea-sheet-link" data-action="worksheet-open" data-target="${s.id}">授業用ワークシート →</button>`:"";
 }
 function worksheetLessonLink(lessonId){const s=sheetSpecs.find(x=>x.lesson===lessonId);return s?`<button class="secondary ea-sheet-link" data-action="worksheet-open" data-target="${s.id}">授業用ワークシート →</button>`:"";}
 // Stable curriculum order, independent of the order of individual selection.
 const worksheetGroups=[["g3","小3・電気の通り道",["circuit-switch","board-material"]],["g4","小4・電流の働き",["circuit-cell-count","circuit-cell-connection","board-motor"]],["g5","小5・電磁石",["lab-coil","lab-coil-current","board-poles"]],["g6","小6・電気の利用",["lab-generator","lab-solar","lab-charge","lab-energy"]],["code","小6〜・プログラミング",["program-light","program-temperature","program-sound","program-button","program-blink"]],["advanced","家電・発展実験",["kettle","lamp","ev","heat-pump","rgb","home"]]];
 function worksheetBatchIds(raw){
  const selected=new Set(Array.isArray(raw)?raw:[]);
  return worksheetGroups.flatMap(g=>g[2]).filter(id=>selected.has(id)&&worksheetSpec(id));
 }
 function worksheetBatchChange(raw,action,target){
  const selected=new Set(worksheetBatchIds(raw));
  if(action==="all")return worksheetBatchIds(worksheetGroups.flatMap(g=>g[2]));
  if(action==="clear")return [];
  if(action==="group"||action==="add-group"){
   const group=worksheetGroups.find(g=>g[0]===target);if(!group)return [...selected];
   const remove=action==="group"&&group[2].every(id=>selected.has(id));for(const id of group[2])remove?selected.delete(id):selected.add(id);
  }else if(action==="item"&&worksheetSpec(target)){selected.has(target)?selected.delete(target):selected.add(target);}
  return worksheetBatchIds([...selected]);
 }
 function worksheetBatchEntry(){return '<button class="ea-entry ea-sheet-entry" data-action="worksheet-batch-open"><span><small>先生向け / まとめてA4印刷</small><strong>学年別に教材をまとめて印刷 →</strong><span>必要な教材だけ選んで、児童用・教師用を別々に印刷する。</span></span><span aria-hidden="true">→</span></button>';}
 function worksheetBatchSelect(raw){
  const selected=new Set(worksheetBatchIds(raw)),n=selected.size;
  return `<section id="ea-batch-select" class="eb-shell ea-batch-select"><header class="lesson-head"><p class="eyebrow">CLASSROOM PRINT PACK</p><h1>学年別ワークシート一括印刷</h1><p>学年のボタンでまとめて選ぶか、必要な教材を一枚ずつ選ぼう。学年順に並べて印刷します。</p></header><div class="ea-batch-controls"><p id="ea-batch-count" role="status"><strong>${n} / ${worksheetBatchIds(worksheetGroups.flatMap(g=>g[2])).length} 教材選択中</strong>（各教材A4一枚）</p><div class="ea-batch-actions"><button class="secondary" data-action="worksheet-batch-all">全教材を選ぶ</button><button class="secondary" data-action="worksheet-batch-clear" ${n?"":"disabled"}>選択を解除</button><button class="primary" data-action="worksheet-batch-preview" data-target="student" ${n?"":"disabled"}>児童用 ${n}枚を確認する</button><button class="secondary" data-action="worksheet-batch-preview" data-target="teacher" ${n?"":"disabled"}>教師用 ${n}枚を確認する</button><button class="secondary ea-bridge-pack-button" data-action="worksheet-batch-preview" data-target="observation" ${n?"":"disabled"}>観察ガイド（先生用）${n}枚を確認する</button></div></div><div class="ea-batch-groups">${worksheetGroups.map(([key,label,ids])=>{const count=ids.filter(id=>selected.has(id)).length;return `<section class="ea-batch-group" aria-label="${esc(label)}"><button class="ea-batch-group-toggle" data-action="worksheet-batch-group" data-target="${key}" aria-pressed="${count===ids.length}"><strong>${esc(label)}</strong><span>${count} / ${ids.length} 枚・${count===ids.length?"選択解除":"まとめて選ぶ"}</span></button><div class="ea-batch-items">${ids.map(id=>`<button class="ea-batch-item" data-action="worksheet-batch-item" data-target="${esc(id)}" aria-pressed="${selected.has(id)}"><span aria-hidden="true">${selected.has(id)?"✓":"○"}</span><span>${esc(worksheetSpec(id).title)}</span></button>`).join("")}</div></section>`;}).join("")}</div><p class="tiny">児童用には解答を含めません。選択状態はこのページのセッション内だけで、学習記録には保存しません。</p></section>`;
 }
 // One 45-minute lesson example per group, not a claim of complete unit coverage.
 const worksheetGuides=[{"group":"g3","theme":"豆電球が光る条件と電気を通すもの","goal":"回路が輪になることと、電気を通すものがあることを、観察を根拠に説明する。","preparation":"乾電池・対応する豆電球とソケット・導線・スイッチ・乾いたアルミニウムと木など。先生が器具の定格と状態を確認。","focus":"circuit-switch","intro":"豆電球はどんなつなぎ方で光るのか、切れた通り道を見せて問いを立てる。","predict":"条件AとBの回路図を見て、光るか予想と理由を記入。","experiment":"デジタル比較で開閉を観察し、条件をそろえた学校用器具で確認する。材料の比較は次時にもつなげる。","discuss":"光るときの共通点を導線でたどり、輪になっていることを説明する。","reflect":"別の回路でも光るか、通り道を指でたどって説明する。","check":"同じ条件・変えた条件を区別し、点灯の有無から理由を説明できるか。","support":"回路図だけで難しい場合は実物の端子を指さし、導線を順にたどる。","safety":"乾電池の両端を導線だけでつながない。家庭用電源を使わない。乾いた試料のみ、実験器具の扱いは先生の指示で。"},{"group":"g4","theme":"乾電池のつなぎ方とモーターの動き","goal":"乾電池の数・つなぎ方・電流の向きによる変化を区別し、結果を説明する。","preparation":"同じ種類・状態の乾電池、学校指定の豆電球・モーター・導線・簡易検流計など。器具の定格に合わせる。","focus":"circuit-cell-connection","intro":"電池の数が同じなら明るさや回り方はいつも同じか問いかける。","predict":"直列と並列の回路図で、同じ部分と異なる部分を見つけて予想する。","experiment":"デジタルのA/B比較でつなぎ方だけを変える。実物では先生が安全な回路を確認して観察する。","discuss":"電池の個数とつなぎ方を区別して結果を整理する。モーターの向きは別時の課題にする。","reflect":"回路図を見てどの条件を変えたか言葉で説明する。","check":"電池の数が同じでもつなぎ方で結果が異なることを根拠とともに説明できるか。","support":"＋極と−極、直列と並列の接続を図と実物で対応させる。Wの計算は求めない。","safety":"異なる種類・状態の電池を混ぜない。実物の過負荷や短絡を試さない。回転部分に触れない。"},{"group":"g5","theme":"電磁石の強さを変える条件","goal":"巻き数、電流の大きさ、電流の向きをそれぞれ分けて調べ、電磁石の性質を説明する。","preparation":"学校用電磁石セット・鉄心・クリップ・方位磁針・指定の電源。授業前に通電時間と器具の定格を確認。","focus":"lab-coil","intro":"電磁石で鉄を引きつける様子を見せ、強さを変えるにはどうしたらよいか問う。","predict":"電流を同じにして巻き数だけを変える場合を予想する。","experiment":"デジタルで40回と120回を比較。実物は学校の実験条件で観察する。数値モデルと実測値を区別する。","discuss":"条件制御と結果の関係を説明。電流の大きさ・N極S極は別時に調べる。","reflect":"別の条件を調べるなら何を固定するか考える。","check":"一つだけ条件を変える理由と、結果から言えることを説明できるか。","support":"同じにする条件と変える条件を図や色だけでなく言葉でも確認。相対値をクリップの個数と同一視しない。","safety":"通電は短時間。コイルの発熱に注意し、配線変更は通電を止めてから。表示された電流値は実物の指示ではない。"},{"group":"g6","theme":"電気をつくる・ためる・使う","goal":"発電・蓄電・電気の利用をエネルギーの変換と関連付け、条件をそろえて比較する。","preparation":"学校指定の手回し発電機・光電池・対応する蓄電器・LEDや豆電球。各器具の説明書を確認。","focus":"lab-energy","intro":"蓄えた電気を長く使うにはどうすればよいか考える。","predict":"同じ蓄電エネルギーで豆電球とLEDの点灯時間を予想する。","experiment":"デジタルで6 Jを選んで比較する。学校用器具を使う実物実験では同じ条件の範囲で観察する。","discuss":"点灯時間と電力の関係を整理し、実物ではモデルと同じ倍率とは限らないことを確認する。","reflect":"発電・蓄電・利用のつながりを言葉や矢印で表す。","check":"電気をつくる、ためる、使うの違いと、比較した条件を説明できるか。","support":"発電電圧・電力・電力量を区別する。必要に応じて発電や充電の教材を別時に扱う。","safety":"蓄電器の極性・定格・放電の扱いは先生の指示に従う。家庭用電源や集光した強い光を使わない。"},{"group":"code","theme":"入力・条件・出力をつなぐ","goal":"センサーの入力に応じて出力を変える仕組みを理解し、境界値でプログラムを確かめる。","preparation":"仮想micro:bitの画面。実機を使う場合は学校の許可、対応USBケーブル、MakeCode。音センサーはV2。","focus":"program-light","intro":"暗いときにだけ光る街灯の仕組みを考える。","predict":"100より小さいという条件で99と100の点灯を予想する。","experiment":"仮想センサーの値を変え、99・100・101で結果を確認する。希望者は同じ考え方で実機を試す。","discuss":"より小さいと以下の違いを確認。入力→条件判定→出力を説明する。","reflect":"別のセンサーでも同じ考え方を使えるか考える。","check":"境界値と入力の変化を根拠に、条件分岐の結果を説明できるか。","support":"まず条件を言葉と図で理解し、コードは発展として扱う。点滅が苦手な児童は静止図で学ぶ。","safety":"仮想温度・音の値を安全基準としない。大きな音や強い点滅を無理に試さない。実機は公式手順で扱う。"},{"group":"advanced","theme":"身近な家電と電気エネルギー","goal":"同じ条件をそろえて家電の働きを比較し、仮定したモデルと実際の機器の違いを説明する。","preparation":"家電図鑑、電力量比較の仮想実験、ワークシート。家庭の請求額や個人情報は不要。","focus":"lamp","intro":"同じ時間使う照明でも電力量は異なるのか問いかける。","predict":"白熱電球とLED電球を同じ時間使った場合を予想する。","experiment":"仮想モデルで時間・個数・単価を固定し、電力量を比較する。","discuss":"電力と使用時間、電力量の関係を説明。モデルの仮定と実物の条件を区別する。","reflect":"身近な家電の別の条件で何を比較できるか考える。","check":"一つだけ変えた条件と、数値の根拠を説明できるか。","support":"EV・ヒートポンプなどは発展として扱う。家庭の実際の料金や省エネ率を断定しない。","safety":"実物の家電は分解しない。家庭用電源や高温部・高電圧部には触れない。"}];
 function worksheetGuideData(group){return worksheetGuides.find(g=>g.group===group)||null}
 function worksheetGuideHTML(group="g3"){
  const g=worksheetGuideData(group)||worksheetGuides[0],section=worksheetGroups.find(x=>x[0]===g.group);
  const stages=[["5分","問題をつかむ",g.intro],["8分","予想する",g.predict],["17分","実験・観察",g.experiment],["10分","結果を考察",g.discuss],["5分","ふり返る",g.reflect]];
  return `<article id="ea-teacher-guide" class="eb-shell ea-teacher-guide" data-guide-group="${esc(g.group)}"><header class="lesson-head"><p class="eyebrow">TEACHER'S LESSON GUIDE</p><h1>先生のための授業展開ガイド</h1><p>学年・単元を選んで授業の準備をする。45分の授業例は、学級や学校の計画に応じて調整してください。</p><button class="secondary ea-guide-print" data-action="print">この授業ガイドをA4印刷 / PDF</button></header><div class="ea-guide-tabs" role="group" aria-label="学年・単元を選ぶ">${worksheetGroups.map(([key,label])=>`<button data-action="worksheet-guide" data-target="${key}" aria-pressed="${key===g.group}">${esc(label)}</button>`).join("")}</div><section class="ea-guide-panel"><p class="eyebrow">${esc(section[1])} / 45分の授業例</p><h2>${esc(g.theme)}</h2><p><strong>ねらい：</strong>${esc(g.goal)}</p><h3>準備するもの</h3><p>${esc(g.preparation)}</p><h3>中心となる教材</h3><button class="primary ea-guide-focus" data-action="worksheet-open" data-target="${esc(g.focus)}">${esc(worksheetSpec(g.focus).title)}を開く →</button><p class="ea-guide-paper-only">${esc(worksheetSpec(g.focus).title)}</p><h3>授業の流れ（例）</h3><div class="ea-guide-stages">${stages.map(([time,title,detail],i)=>`<div class="ea-guide-stage"><span class="ea-guide-stage-num">${i+1}</span><div><strong>${esc(title)} <small>${time}</small></strong><p>${esc(detail)}</p></div></div>`).join("")}</div><h3>見取り・評価の観点</h3><p>${esc(g.check)}</p><h3>つまずきへの支援</h3><p>${esc(g.support)}</p><h3>安全上の注意</h3><p class="notice">${esc(g.safety)}</p><h3>関連ワークシート（${section[2].length}種）</h3><div class="ea-guide-related">${section[2].map(id=>`<button class="secondary" data-action="worksheet-open" data-target="${esc(id)}">${esc(worksheetSpec(id).title)} →</button>`).join("")}</div><p class="ea-guide-paper-only">${section[2].map(id=>esc(worksheetSpec(id).title)).join(" ／ ")}</p><div class="ea-guide-screen-only">${worksheetBridgeEntry(g.focus)}</div><button class="primary ea-guide-focus" data-action="worksheet-guide-add" data-target="${g.group}">この単元の教材を追加して一括印刷へ →</button><p class="tiny ea-guide-disclaimer"><span class="ea-guide-screen-only">既に選んだ教材は解除しません。</span>全テーマを1時間で扱うものではありません。授業例は独自の参考案で、学習効果・公式の指導案としての監修を保証しません。</p></section></article>`;
 }
 function worksheetGuideEntry(){return '<button class="ea-entry ea-sheet-entry" data-action="worksheet-guide" data-target="g3"><span><small>先生向け / 45分の授業例</small><strong>授業展開ガイド →</strong><span>ねらい・準備・実験・考察・支援・安全を学年別に確認する。</span></span><span aria-hidden="true">→</span></button>';}
 // Teacher-facing links between the digital models and safe real-world observations.
 const worksheetBridgeCards=[["circuit-switch","学校用の乾電池、豆電球とソケット、導線、スイッチ。","同じ回路の開閉で、点灯の有無を比べる。","先生が確認した回路でスイッチを操作し、豆電球の光と導線の通り道を見比べる。","実物で光らないときは電池や接点なども確かめる。モデルの電力値と実測の明るさは別。","点灯したとき、どこからどこまで通り道がつながったか図で示せるか。","短絡・家庭用電源は不可。器具の定格を先生が確認する。"],["board-material","学校用の導通実験器具、乾いたアルミニウムと木。","回路はそのまま、試料だけを変えて点灯の有無を比べる。","先生が選んだ乾いた試料の結果を記録し、金属かどうかと関連付ける。","試料の表面、接点、湿り気で結果が異なる。乾いた木についてのモデルを、あらゆる木に一般化しない。","材料の名前と実験結果を対応させて説明できるか。","家庭用電源、ぬれた物、危険な試料は使わない。"],["circuit-cell-count","学校用器具、同じ種類・状態の乾電池、定格に合う負荷。","1個と2個直列のモデルで明るさの目安を比べる。","先生が器具の定格に適合する回路を準備できる場合に限り、明るさや動きを比較する。","乾電池の状態、負荷の特性で変化の大きさが異なる。モデルのWは明るさそのものではない。","個数以外に何を固定したか説明できるか。","電池2個に対応しない豆電球を使わない。異なる種類・状態の電池を混ぜない。"],["circuit-cell-connection","学校用乾電池・豆電球またはモーター・導線。","同じ電池2個の直列・並列を比べる。","先生が安全を確認した回路で、電池の向き・つなぎ方と負荷の様子を対応させる。","電池2個だから必ず同じ結果ではない。実物の差は内部抵抗・負荷の種類などにもよる。","同じ電池の数でも接続の違いが結果に関係すると説明できるか。","短絡・逆向き電池の混在・過負荷は不可。定格の適合を事前に確認する。"],["board-motor","学校指定の直流モーター、回転方向を安全に観察できる目印。","モーターへの電流の向きを反転して、画面での回転方向を比較する。","先生が確認した器具で同じ側から回転方向を観察する。配線変更は通電を止めて行う。","見る側が反対なら時計回りと反時計回りの表現は逆になる。比較中は観察する側を変えない。","回転の速さではなく向きが変わったことを説明できるか。","回転部分に指や髪を近づけない。過負荷・家庭用電源は不可。"],["lab-coil","学校用電磁石セット、指定の電源、鉄心、同じ種類の鉄クリップ。","電流を固定した巻き数40回・120回の相対モデルを比べる。","学校の器具で巻き数以外の条件をそろえられる範囲で、引きつける物の様子を比べる。","巻き数を変えると実物の抵抗や電流も変わる場合がある。相対値をクリップ個数と読み替えない。","巻き数の効果を調べるため固定する条件を挙げられるか。","通電時間と電流は学校用器具の指定に従い、発熱に注意する。"],["lab-coil-current","学校用電磁石セット、同じ巻き数・鉄心、指定の電源と観察用の鉄片。","同じ巻き数で電流を変え、磁力の目安を比べる。","先生が用意した器具の許容範囲内で、電流の違いと鉄を引きつける様子を記録する。","モデルでの0.2A・0.8Aは実物に流す指定値ではない。鉄心や距離でも結果は変わる。","巻き数と電流を同時に変えなかった理由を説明できるか。","定格・通電時間を守る。発熱が疑われる場合は停止し先生に知らせる。"],["board-poles","学校用電磁石セット、方位磁針、指定の電源。","同じコイルで電流の向きを反転し、左右の磁極を観察する。","先生が確認した器具で同じ位置から方位磁針を観察する。反転前後の針の向きを記録する。","方位磁針のN極が示す向きと電磁石そのものの極は区別する。周囲の磁石・鉄にも影響される。","電流を逆にするとN極とS極が入れ替わることを根拠付きで説明できるか。","配線変更前に通電を止め、短時間の通電と発熱に注意する。"],["lab-generator","学校用手回し発電機、対応する測定器。","同じ無負荷モデルで回転速度と電圧の関係を比べる。","指定の器具の範囲で回し方の違いによる表示や電圧の変化を観察する。","実物は回転が一定でないことがあり、負荷がつながると電圧も変わる。無負荷電圧と発電量を混同しない。","運動のエネルギーが電気へ変わることを説明できるか。","発電機の定格・説明書を守り、無理に高速で回さない。"],["lab-solar","学校用光電池、対応する負荷または測定器、先生が選んだ光源。","負荷・温度を固定した光の強さ25%・75%のモデルを比べる。","同じ光電池の受光条件を安全な範囲で変え、測定器や負荷の様子を記録する。","光の角度、温度、負荷でも変化する。相対値の%を照度の単位と混同しない。","光を変えたとき発電の様子がどう変わるか説明できるか。","太陽や強い光を直接見ない。集光や高温になる光源は使わない。"],["lab-charge","学校指定の蓄電器、対応する電源・測定器。","充電モードを固定し、2秒と6秒の電圧を比べる。","先生が説明書に従って準備した器具で、充電する時間と表示の変化を観察する。","充電時間と電圧は一般に単純比例しない。モデルの3Vや時定数は器具の指定値ではない。","電気をためる時間と表示値の関係を図や言葉で説明できるか。","極性・定格・充放電は先生の指示に従う。短絡しない。"],["lab-energy","学校用蓄電器、対応する豆電球・LED、時間を記録する道具。","同じエネルギー6Jを仮定した点灯時間を比べる。","学校の実験器具で充電条件をそろえ、消灯の判定基準も決めて点灯時間を記録する。","同じ充電時間で同じ蓄電量になるとは限らない。LEDの点灯時間が常に6倍ではなく、明るさ・回路にも左右される。","そろえた条件と点灯時間の違いを説明できるか。","器具の極性・定格を確認し、蓄電器を短絡しない。"],["program-light","仮想micro:bit。実機は学校の許可と対応するUSBケーブル・MakeCode。","明るさ99・100の境界で条件判定とLEDの出力を比べる。","実機を使う場合は安全な明るさの範囲で入力値とLEDの変化を確認する。","実機の値は周囲の光や機種などで変わり、照度の値ではない。仮想99・100の再現を必須にしない。","入力・条件・出力を順に示し、境界の意味を説明できるか。","公式の転送手順を守る。強い光や集光は不要。"],["program-temperature","仮想micro:bit。実機は学校の許可と対応機器。","28℃より大きい条件で28と29の出力を比較する。","実機は室内の通常の範囲で表示されたセンサー値を観察する。条件を試すだけなら仮想値でよい。","実機のセンサー表示は周囲の気温と同じとは限らない。28℃は安全基準ではない。","基準と同じ入力が条件を満たすか言葉で説明できるか。","実機を加熱・冷却したり水にぬらしたりしない。健康管理装置として使わない。"],["program-sound","仮想micro:bit。実機の音センサーはV2。","音の相対値100と101の境界で出力を比べる。","通常の会話程度の音や環境音で入力の変化を観察できる。境界値の検証は仮想センサーで行う。","センサーの相対値はデシベルではない。周囲の音や距離で変わる。","音の入力値と条件による出力を区別できるか。","大きな音を出す必要はない。実機は公式手順で扱う。"],["program-button","仮想micro:bit。実機は学校の許可と対応機器。","押していない0と押している1を比べる。","実機ではボタンを押す・離す動作とLEDの出力を確認する。","仮想ボタンはクリックで状態を切り替えるが、実機では押している間の状態を読む。","0・1が押した回数でなく状態であると説明できるか。","端子を短絡せず、実機の扱いは先生の指示に従う。"],["program-blink","仮想micro:bitまたは印刷した点滅時間図。実機は任意。","待ち200ms・800msを比べ、1組の時間を確認する。","点滅の様子を見ることが苦手でない場合だけ、先生の判断で観察する。静止図だけでも学べる。","モデルの周期は待ち時間の2倍。実機の表示・処理時間でずれる場合がある。","点灯と消灯の2つの時間を合わせた周期を説明できるか。","点滅が苦手な児童には静止図を使う。点滅を無理に見せない。"],["kettle","仮想実験と一般的な製品の仕様表示（観察のみ）。","水量・温度差・熱効率を固定して電力を比較する。","教師が用意した製品仕様の消費電力を読む。児童が実物を加熱したり分解したりする必要はない。","実物の効率、熱損失、制御で時間と電力量が変わる。モデルの条件は製品仕様ではない。","電力だけでなく使用時間も電力量に関係することを説明できるか。","熱湯・高温部・家庭用電源・分解には触れない。"],["lamp","仮想照明実験と電球の仕様表示・商品パッケージ。","同じ時間・個数で2種類の電球の電力量を比較する。","電球の消費電力と明るさを示す仕様の違いを読む。通電させる必要はない。","同じ60形クラスでも実際の光束・電力・料金は製品や条件で異なる。","WとkWhの意味を区別し、使用時間をそろえた理由を説明できるか。","点灯中や消灯直後の電球に触れない。家庭用電源を扱わない。"],["ev","仮想回生実験と一般向けの車両紹介資料。","質量と回収割合を固定し、速度2倍でエネルギーを比較する。","車が運動のエネルギーを電気へ変えるという仕組みを資料で確認する。実車走行実験は行わない。","回収割合はモデルの仮定。車種、状況、制御で変わる。","速度の違いと運動エネルギー・回収量の関係を説明できるか。","実車・高電圧機器・バッテリーに触れず、走行で検証しない。"],["heat-pump","仮想熱移動実験と一般向け空調機器の仕組み資料。","冷房と暖房で熱を集める場所・渡す場所を比べる。","室内機・室外機があることを資料で確かめ、熱の移動を矢印で整理する。","定常モデルの3kJ・1kJは仮定。実際の熱効率は温度などで変わる。","熱を移すことと電気を使うことの関係を説明できるか。","室外機、配管、高温部、電源に触れず、分解しない。"],["rgb","仮想RGB実験と通常の画面表示。","RとBを固定してGの値だけを変え、色の変化を比べる。","画面上の色の変化を観察し、色名と表示コードを対応させる。色が見分けにくければ文字情報を使う。","RGBの表示値は光の量の百分率ではない。画面の特性で色の見え方も変わる。","光の混色と絵の具の混色が異なることを説明できるか。","強い光や点滅を見せない。画面を分解しない。"],["home","仮想6家電のモデルと架空の使用時間表。","テレビの使用時間だけを変え、テレビ分と6家電合計の電力量を比較する。","身近な使用例を架空の表で考え、どの項目が変わりどれが変わらないか確認する。","実際の家庭の料金は契約や使用状況で変わる。対象6家電の計算は家庭全体の請求額ではない。","テレビの時間を半分にしても合計が半分にならない理由を説明できるか。","家庭の請求書・住所・家族の生活時間などの個人情報は集めない。電源を扱わない。"]];
 function worksheetBridgeData(id){
  const row=worksheetBridgeCards.find(x=>x[0]===id),group=worksheetGroups.find(g=>g[2].includes(id)),sheet=worksheetSpec(id);
  if(!row||!group||!sheet)return null;
  const [,preparation,digital,real,limit,assessment,safety]=row;
  return {id,group:group[0],groupLabel:group[1],title:sheet.title,level:sheet.level,preparation,digital,real,limit,assessment,safety,mode:group[0]==="advanced"?"資料・表示の観察":group[0]==="code"?"仮想実験・実機は任意":"学校用器具での観察"};
 }
 function worksheetBridgeEntry(id=null){
  const data=id?worksheetBridgeData(id):null;if(id&&!data)return "";
  return `<button class="${data?"secondary ea-bridge-link":"ea-entry ea-sheet-entry"}" data-action="worksheet-bridge" data-target="${data?esc(id):"circuit-switch"}">${data?"先生向け：実物・デジタルの観察ガイド →":'<span><small>先生向け / 全23テーマ</small><strong>実物とデジタルをつなぐ観察ガイド →</strong><span>実際に観察できること・モデルの限界・安全・見取りを確認する。</span></span><span aria-hidden="true">→</span>'}</button>`;
 }
 function worksheetBridgeHTML(id,batch=false){
  const card=worksheetBridgeData(id);if(!card)return "";
  const section=worksheetGroups.find(g=>g[0]===card.group),sheet=worksheetSpec(id);
  const lab=sheet.lesson?`data-action="worksheet-lab" data-target="${esc(sheet.lesson)}"`:sheet.compare?`data-action="compare-open" data-target="${esc(sheet.compare)}"`:sheet.topic?`data-action="appliance-topic" data-target="${esc(sheet.topic)}"`:'data-action="home-energy-open"';
  return `<article ${batch?'class="eb-shell ea-observation-guide ea-observation-batch-sheet"':'id="ea-observation-guide" class="eb-shell ea-observation-guide"'} data-observation-id="${esc(id)}"><header class="lesson-head"><p class="eyebrow">DIGITAL TO REAL / TEACHER GUIDE</p><h1>実物とデジタルをつなぐ観察ガイド</h1><p>先生向け：モデルで分かったことと、実際に観察できることを区別する。実物実験は必須ではありません。</p>${batch?"":'<button class="secondary ea-bridge-print" data-action="print">この観察ガイドをA4印刷 / PDF</button>'}</header>${batch?"":`<div class="ea-guide-tabs" role="group" aria-label="学年・単元">${worksheetGroups.map(([key,label,ids])=>`<button data-action="worksheet-bridge" data-target="${esc(ids[0])}" aria-pressed="${key===card.group}">${esc(label)}</button>`).join("")}</div><div class="ea-bridge-themes" role="group" aria-label="観察テーマ">${section[2].map(key=>`<button data-action="worksheet-bridge" data-target="${esc(key)}" aria-pressed="${key===id}">${esc(worksheetSpec(key).title)}</button>`).join("")}</div>`}<section class="ea-guide-panel ea-bridge-panel"><p class="eyebrow">${esc(card.groupLabel)} / ${esc(card.mode)}</p><h2>${esc(card.title)}</h2><h3>準備・観察の条件</h3><p>${esc(card.preparation)}</p><dl class="ea-sheet-conditions"><dt>同じにする条件（モデル）</dt><dd>${esc(sheet.fixed)}</dd><dt>変える条件（モデル）</dt><dd>${esc(sheet.variable)}</dd></dl><div class="ea-bridge-flow"><section class="ea-bridge-stage"><span class="ea-bridge-index">1</span><div><h3>デジタルで比較</h3><p>${esc(card.digital)}</p>${batch?"":`<button class="secondary ea-bridge-screen-only" ${lab}>対応するデジタル実験 →</button>`}</div></section><section class="ea-bridge-stage"><span class="ea-bridge-index">2</span><div><h3>${card.group==="advanced"?"資料・表示で観察":"実物・実機で観察（任意）"}</h3><p>${esc(card.real)}</p></div></section><section class="ea-bridge-stage"><span class="ea-bridge-index">3</span><div><h3>結果を比べて考察</h3><p>${esc(card.limit)}</p></div></section></div><h3>見取り・評価</h3><p>${esc(card.assessment)}</p><h3>安全・配慮</h3><p class="notice">${esc(card.safety)}</p><p class="tiny">学校の実験器具・説明書・指導計画を優先してください。画面の数値は学習用モデルであり、実物の指定条件や実測値ではありません。</p>${batch?"":`<div class="ea-batch-actions ea-bridge-screen-only"><button class="primary" data-action="worksheet-open" data-target="${esc(id)}">ワークシートを開く →</button><button class="secondary" data-action="worksheet-guide" data-target="${esc(card.group)}">45分授業展開ガイドへ →</button></div>`}</section></article>`;
 }
 // Quick unit packets are independent of the custom packet selection.
 function worksheetPrepData(group){
  const row=worksheetGroups.find(g=>g[0]===group),guide=worksheetGuideData(group);
  if(!row||!guide)return null;
  return {group:row[0],label:row[1],ids:worksheetBatchIds(row[2]),focus:guide.focus,theme:guide.theme,goal:guide.goal};
 }
 function worksheetPrepEntry(group="g3",compact=false){
  if(!worksheetPrepData(group))return "";
  return compact?`<button class="secondary ea-prep-course" data-action="worksheet-prep" data-target="${esc(group)}">先生向け：この単元の授業準備 →</button>`:`<button class="ea-entry ea-sheet-entry ea-prep-entry" data-action="worksheet-prep" data-target="${esc(group)}"><span><small>先生向け / 学年別の教材をまとめる</small><strong>授業準備室 →</strong><span>授業展開・実験・ワークシート・印刷を一つの画面から。</span></span><span aria-hidden="true">→</span></button>`;
 }
 function worksheetPrepHTML(group,rawSelection=[]){
  const d=worksheetPrepData(group);if(!d)return "";
  const selected=new Set(worksheetBatchIds(rawSelection)),n=d.ids.length,count=d.ids.filter(id=>selected.has(id)).length;
  return `<article id="ea-teacher-prep" class="eb-shell ea-teacher-prep" data-prep-group="${esc(group)}"><header class="lesson-head"><p class="eyebrow">TEACHER PREPARATION ROOM</p><h1>先生のための授業準備室</h1><p>学年を選び、授業の流れ・必要な教材・配布資料を確認する。</p></header><div class="ea-guide-tabs" role="group" aria-label="学年・単元を選ぶ">${worksheetGroups.map(([key,label])=>`<button data-action="worksheet-prep" data-target="${esc(key)}" aria-pressed="${key===group}">${esc(label)}</button>`).join("")}</div><section class="ea-prep-panel"><p class="eyebrow">${esc(d.label)} / ${n}テーマ</p><h2>1　授業の流れを確認</h2><p><strong>${esc(d.theme)}</strong></p><p>${esc(d.goal)}</p><div class="ea-prep-actions"><button class="primary" data-action="worksheet-guide" data-target="${esc(group)}">45分の授業展開ガイド →</button><button class="secondary" data-action="worksheet-bridge" data-target="${esc(d.focus)}">中心教材の観察・安全ガイド →</button></div></section><section class="ea-prep-panel"><h2>2　テーマ別の教材を確認</h2><div class="ea-prep-themes">${d.ids.map(id=>{const sheet=worksheetSpec(id),card=worksheetBridgeData(id),lab=sheet.lesson?`data-action="worksheet-lab" data-target="${esc(sheet.lesson)}"`:sheet.compare?`data-action="compare-open" data-target="${esc(sheet.compare)}"`:sheet.topic?`data-action="appliance-topic" data-target="${esc(sheet.topic)}"`:'data-action="home-energy-open"';return `<section class="ea-prep-theme" data-prep-id="${esc(id)}"><p class="eyebrow">${esc(sheet.level)}${id===d.focus?" / 中心教材":""}</p><h3>${esc(sheet.title)}</h3><p>${esc(sheet.question)}</p><p class="tiny">${esc(card.mode)}</p><div class="ea-prep-actions"><button class="secondary" data-action="worksheet-open" data-target="${esc(id)}">児童用・教師用教材</button><button class="secondary" ${lab}>デジタル実験</button><button class="secondary" data-action="worksheet-bridge" data-target="${esc(id)}">観察・安全ガイド</button></div></section>`;}).join("")}</div></section><section class="ea-prep-panel"><h2>3　配布資料・先生用資料を印刷</h2><p>この単元の${n}テーマを、用途ごとにA4でまとめて印刷できます。児童用には解答を含めません。</p><div class="ea-prep-print">${[["student","児童用ワークシート"],["teacher","教師用解答"],["observation","先生用観察ガイド"]].map(([mode,label])=>`<button class="${mode==="student"?"primary":"secondary"}" data-action="worksheet-prep-preview" data-target="${esc(group+":"+mode)}"><strong>${label}</strong><span>${n}枚・この単元のみ →</span></button>`).join("")}</div><p class="tiny">上の3つのプレビューは、別に選択済みの教材を変更しません。</p><div class="ea-prep-custom"><p>自由に組み合わせる一括印刷：全${selected.size}テーマ選択中（この単元 ${count}/${n}）</p><div class="ea-prep-actions"><button class="secondary" data-action="worksheet-guide-add" data-target="${esc(group)}">この単元を選択に追加 →</button><button class="secondary" data-action="worksheet-batch-open">選択済み教材を編集 →</button></div></div></section><p class="tiny">授業例は独自の参考案です。実物・実機の利用は学校の器具、説明書、指導計画に合わせてください。選択状態はセッション内のみで、児童の学習記録を変更しません。</p></article>`;
 }
 function worksheetPrepPreview(group,mode){
  const data=worksheetPrepData(group);
  return data?worksheetBatchPreview(data.ids,mode,group):"";
 }
 function worksheetList(){
  return `<article class="eb-shell ea-shell"><header class="lesson-head"><p class="eyebrow">SCIENCE WORKSHEETS</p><h1>予想・実験・考察ワークシート</h1><p>実験前に予想を立て、条件を一つ変えて、結果を表に記録しよう。画面内のモデルを使う教材です。</p></header>${worksheetPrepEntry()}${worksheetBatchEntry()}${worksheetGuideEntry()}${worksheetBridgeEntry()}<h2>小3・小4の回路実験</h2><div class="ea-sheet-list">${sheetSpecs.filter(s=>s.compare||s.board&&["3-4","4-4"].includes(s.lesson)).map(s=>`<button class="ea-sheet-card" data-action="worksheet-open" data-target="${s.id}"><small>${esc(s.level)}</small><strong>${esc(s.title)}</strong><span>${esc(s.question)}</span><span>ワークシートを見る →</span></button>`).join("")}</div><h2>小5・小6の電気実験</h2><div class="ea-sheet-list">${sheetSpecs.filter(s=>s.lesson&&!s.program&&(!s.board||s.lesson==="5-3")).map(s=>`<button class="ea-sheet-card" data-action="worksheet-open" data-target="${s.id}"><small>${esc(s.level)}</small><strong>${esc(s.title)}</strong><span>${esc(s.question)}</span><span>ワークシートを見る →</span></button>`).join("")}</div><h2>小6〜 プログラミング</h2><div class="ea-sheet-list">${sheetSpecs.filter(s=>s.program).map(s=>`<button class="ea-sheet-card" data-action="worksheet-open" data-target="${s.id}"><small>${esc(s.level)}</small><strong>${esc(s.title)}</strong><span>${esc(s.question)}</span><span>ワークシートを見る →</span></button>`).join("")}</div><h2>家電・発展実験</h2><div class="ea-sheet-list">${sheetSpecs.filter(s=>!s.compare&&!s.lesson).map(s=>`<button class="ea-sheet-card" data-action="worksheet-open" data-target="${s.id}"><small>${esc(s.level)}</small><strong>${esc(s.title)}</strong><span>${esc(s.question)}</span><span>ワークシートを見る →</span></button>`).join("")}</div><p class="tiny">氏名・記録は印刷した紙に記入します。端末への入力や保存はありません。学年は目安で、発展内容を含みます。</p></article>`;
 }

 // Master v2.7: input-only diagrams on learner sheets; output visuals derive from teacher model values.
 const sheetVisualSpecs={
  kettle:{icon:"水",constant:"水量 500 mL",changed:"電力",context:"同じ水量・同じ温度差",metrics:[0,1],reason:"電力を変えても、必要な熱量と熱効率の仮定は同じ。"},
  lamp:{icon:"光",constant:"1個・1日3時間",changed:"照明の種類",context:"同じ60形クラスの比較例",metrics:[0,1],reason:"同じ時間なら電力量は電力に比例する。"},
  ev:{icon:"車",constant:"質量 1,500 kg",changed:"速さ",context:"回収割合50%・完全停止",metrics:[0,1],sharedScale:true,reason:"運動エネルギーは速さの2乗に比例する。"},
  "heat-pump":{icon:"熱",constant:"吸熱3 kJ・電気1 kJ",changed:"運転モード",context:"室内機・室外機は同じ",reason:"吸熱3 kJ ＋ 投入電気1 kJ ＝ 放熱4 kJ。"},
  rgb:{icon:"RGB",constant:"R=255・B=0",changed:"Gの表示値",context:"同じ表示モデル",reason:"光の加法混色。絵の具を混ぜる場合とは異なる。"},
  home:{icon:"家",constant:"他の5家電は同じ",changed:"テレビの使用時間",context:"テレビ100 W・30日",metrics:[0,1],sharedScale:true,reason:"テレビの電力量だけが変わり、他の5家電分は変わらない。"}
 };

 function worksheetSettingPicture(id,label){
  // The drawing shows settings, never the predicted output or a physical wiring diagram.
  if(id==="kettle")return '<div class="ws-pic ws-vessel" aria-hidden="true"><i></i><b>500 mL</b></div>';
  if(id==="lamp")return `<div class="ws-pic ws-lamp ws-lamp-${label.toLowerCase()}" aria-hidden="true"><i></i><b></b></div>`;
  if(id==="ev")return '<div class="ws-pic ws-car" aria-hidden="true"><i></i><b></b><em></em></div>';
  if(id==="heat-pump")return '<div class="ws-pic ws-heat" aria-hidden="true"><span>室内</span><b>？</b><span>室外</span></div>';
  if(id==="rgb")return `<div class="ws-pic ws-rgb" aria-label="入力値"><span>R<br>255</span><span>G<br>${label==="A"?0:255}</span><span>B<br>0</span></div>`;
  return `<div class="ws-pic ws-time" aria-label="テレビの使用時間"><i><b style="width:${label==="A"?100:50}%"></b></i><small>${label==="A"?120:60}分</small></div>`;
 }
 function elementaryLabPicture(s,i){
  const d=worksheetLabSpec(s.id);if(!d)return "";
  let body="";
  if(d.art==="coil"){
   const count=d.experiment==="coil"?(i===0?4:8):6;
   body=`<rect x="19" y="25" width="122" height="24" rx="4" fill="#ddd"/>${Array.from({length:count},(_,j)=>`<ellipse cx="${36+j*88/Math.max(1,count-1)}" cy="37" rx="7" ry="20" fill="none"/>`).join("")}`;
  }else if(d.art==="generator"){
   body='<rect x="62" y="19" width="67" height="47" rx="6" fill="#eee"/><circle cx="82" cy="43" r="12" fill="white"/><path d="M82 43H43V18H23" fill="none"/><circle cx="23" cy="18" r="5" fill="#fff"/>';
  }else if(d.art==="solar"){
   const rays=i===0?[47,79]:[31,55,79,103,127];
   body=`<rect x="30" y="42" width="100" height="29" fill="#ddd"/><path d="M55 42V71M80 42V71M105 42V71M30 56H130" fill="none"/>${rays.map(x=>`<path d="M${x} 8V32l-4 -5m4 5 4 -5" fill="none"/>`).join("")}`;
  }else if(d.art==="energy"){
   body=i===0?'<circle cx="80" cy="32" r="22" fill="#fff"/><path d="M68 20L92 44M92 20L68 44M69 54H91V65H69Z" fill="none"/>':'<path d="M61 46V29a19 19 0 0 1 38 0v17Z" fill="#eee"/><path d="M57 46H103M70 46V70M90 46V63" fill="none"/>';
  }else{
   body='<path d="M22 39H46M46 19V59M58 19V59M58 39H77" fill="none"/><circle cx="116" cy="39" r="23" fill="white"/><path d="M116 25V39L128 47" fill="none"/>';
  }
  return `<svg class="ea-lab-setting" viewBox="0 0 160 80" aria-hidden="true"><g fill="none" stroke="#263d48" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
 }
 function worksheetBoardPicture(s,i,result=false){
  const z=worksheetBoardModel(s.id,i),rows=result?worksheetBoardRows(s):null;
  let body="";
  if(s.id==="board-material"){
   body=`<rect x="12" y="30" width="66" height="22" rx="3" fill="${i===0?"#ddd":"#fff"}"/>${i===1?'<path d="M16 38q16-6 30 0t28 0M16 46q16-6 30 0t28 0" fill="none"/>':""}<circle cx="119" cy="41" r="18" fill="#fff"/><path d="M108 30L130 52M130 30L108 52"/>${result&&Math.abs(z.current)>.003?'<path d="M119 13V5M119 77V69M91 41H84M146 41H154M99 21L93 15M139 61L145 67M139 21L145 15M99 61L93 67"/>':""}`;
  }else if(s.id==="board-motor"){
   const plus=i===0?"＋":"−",minus=i===0?"−":"＋";
   body=`<circle cx="80" cy="40" r="19" fill="#eee"/><path d="M68 40H92M80 28V52M12 40H60M100 40H148"/>${result?(z.current>=0?'<path d="M80 9A31 31 0 0 1 111 40l-6-7m6 7 6-7"/>':'<path d="M80 9A31 31 0 0 0 49 40l-6-7m6 7 6-7"/>'):`<text x="18" y="29">${plus}</text><text x="136" y="29">${minus}</text>`}`;
  }else if(result){
   body=`<rect x="35" y="32" width="90" height="16" rx="2" fill="#ddd"/>${Array.from({length:6},(_,j)=>`<ellipse cx="${48+j*13}" cy="40" rx="5" ry="17"/>`).join("")}<text x="18" y="21">${rows[0][i+1]}</text><text x="142" y="21">${rows[1][i+1]}</text>`;
  }else{
   const cell=z.parts.find(p=>p.id==="b");
   body=`<rect x="34" y="23" width="92" height="34" rx="4" fill="#eee"/><rect x="${cell.flipped?126:26}" y="31" width="8" height="18" fill="#ddd"/><text x="53" y="46">${cell.flipped?"−":"＋"}</text><text x="107" y="46">${cell.flipped?"＋":"−"}</text>`;
  }
  return `<svg class="ea-lab-setting" viewBox="0 0 160 80" aria-hidden="true"><g fill="none" stroke="#263d48" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${body.replace(/<text /g,'<text font-size="13" font-weight="bold" fill="#263d48" stroke="none" text-anchor="middle" ')}</g></svg>`;
 }
 function worksheetProgramPicture(s,i,result=false){
  const d=worksheetProgramSpec(s.id);if(!d)return "";
  const val=d.values[i],on=result&&d.program!=="blink"&&programLEDOn(d.program,d.state,val);
  if(d.program==="blink"){
   if(!result)return `<svg class="ea-lab-setting ea-program-setting" viewBox="0 0 160 80" aria-hidden="true"><g stroke="#263d48" stroke-width="2" fill="white"><circle cx="80" cy="36" r="26"/><path d="M80 16V36L94 45" fill="none"/><circle cx="80" cy="36" r="2" fill="#263d48"/></g><text x="80" y="75" text-anchor="middle" font-size="13" fill="#263d48">待つ ${val}ms</text></svg>`;
   // Both rows share the 1600ms horizontal scale, and each cycle is labeled.
   const maxCycle=Math.max(...d.values.map(programCycleMs)),segment=136*val/maxCycle;
   return `<svg class="ea-lab-setting ea-program-setting" viewBox="0 0 160 80" data-cycle-ms="${programCycleMs(val)}" role="img" aria-label="点灯${val}ms、消灯${val}ms"><g stroke="#263d48" stroke-width="1.5"><rect x="12" y="14" width="${segment}" height="20" fill="#263d48"/><rect x="${12+segment}" y="14" width="${segment}" height="20" fill="#fff"/><path d="M12 45H148" fill="none"/></g><g text-anchor="middle" font-size="12" fill="#263d48"><text x="12" y="61" text-anchor="start">0</text><text x="148" y="61" text-anchor="end">${maxCycle}ms</text></g></svg>`;
  }
  return `<svg class="ea-lab-setting ea-program-setting" viewBox="0 0 160 80" ${result?'data-led-state="'+(on?"on":"off")+'" role="img" aria-label="'+(on?"LED点灯":"LED消灯")+'"':'aria-hidden="true"'}><rect x="32" y="4" width="96" height="72" rx="8" fill="#fff" stroke="#263d48" stroke-width="2"/><g stroke="#263d48" stroke-width="1"><rect x="40" y="30" width="13" height="13" rx="2" fill="${!result&&d.program==="button"&&val===1?"#aaa":"#fff"}"/><rect x="107" y="30" width="13" height="13" rx="2" fill="#fff"/>${Array.from({length:25},(_,j)=>`<rect x="${61+j%5*8}" y="${17+Math.floor(j/5)*8}" width="6" height="6" rx="1" fill="${on?"#263d48":"#fff"}"/>`).join("")}</g><g fill="#263d48" font-size="8" text-anchor="middle"><text x="46.5" y="26">A</text><text x="113.5" y="26">B</text></g>${result?"":'<rect x="59" y="15" width="42" height="42" fill="#fff" stroke="#263d48" stroke-dasharray="3 2"/><text x="80" y="44" font-size="23" font-weight="bold" fill="#263d48" text-anchor="middle">？</text>'}</svg>`;
 }
 function worksheetInputVisual(s){
  if(s.program)return `<figure class="ea-sheet-visual ea-sheet-input" data-sheet-visual="inputs"><figcaption>図1　条件AとBを見くらべる（設定の模式図）</figcaption><div class="ea-sheet-ab">${[s.a,s.b].map((label,i)=>`<div class="ea-sheet-circuit"><strong>${i===0?"A":"B"}：${esc(label)}</strong>${worksheetProgramPicture(s,i)}</div>`).join("")}</div><p class="ea-sheet-visual-note">結果は実験してから記録する。</p></figure>`;
  if(s.board)return `<figure class="ea-sheet-visual ea-sheet-input" data-sheet-visual="inputs"><figcaption>図1　条件AとBを見くらべる（設定の模式図）</figcaption><div class="ea-sheet-ab">${[s.a,s.b].map((label,i)=>`<div class="ea-sheet-circuit"><strong>${i===0?"A":"B"}：${esc(label)}</strong>${worksheetBoardPicture(s,i)}</div>`).join("")}</div><p class="ea-sheet-visual-note">絵は画面の設定を表す。結果は実験してから記録する。</p></figure>`;
  if(s.lesson)return `<figure class="ea-sheet-visual ea-sheet-input" data-sheet-visual="inputs"><figcaption>図1　条件AとBを見くらべる（設定の模式図）</figcaption><div class="ea-sheet-ab">${[s.a,s.b].map((label,i)=>`<div class="ea-sheet-circuit"><strong>${i===0?"A":"B"}：${esc(label)}</strong>${elementaryLabPicture(s,i)}</div>`).join("")}</div><p class="ea-sheet-visual-note">共通：${esc(s.fixed)}。絵は模式図。結果は実験してから記録する。</p></figure>`;
  if(s.compare)return `<figure class="ea-sheet-visual ea-sheet-input ea-sheet-circuits" data-sheet-visual="inputs"><figcaption>図1　条件AとBを見くらべる（回路の記号）</figcaption><div class="ea-sheet-ab">${[s.a,s.b].map((label,i)=>`<div class="ea-sheet-circuit"><strong>${i===0?"A":"B"}：${esc(label)}</strong>${ComparisonLab.diagram(s.compare,i,false)}</div>`).join("")}</div><p class="ea-sheet-visual-note">結果は実験してから記録する。電力の数値は発展・参考。</p></figure>`;
  const v=sheetVisualSpecs[s.id];if(!v)return "";
  return `<figure class="ea-sheet-visual ea-sheet-input" data-sheet-visual="inputs"><figcaption>図1　条件AとBを見くらべる（設定だけ）</figcaption><div class="ea-sheet-ab">${[["A",s.a],["B",s.b]].map(([label,condition])=>`<div class="ea-sheet-case"><strong class="ea-sheet-case-label">${label}</strong>${worksheetSettingPicture(s.id,label)}<div><small>${esc(v.constant)}</small><strong>${esc(v.changed)}：${esc(condition)}</strong></div></div>`).join("")}</div><p class="ea-sheet-visual-note">共通：${esc(v.context)} ／ 結果は実験してから記録する。</p></figure>`;
 }
 function worksheetAnswerVisual(s){
  if(s.program)return `<figure class="ea-sheet-visual ea-sheet-answer-visual" data-sheet-visual="outputs"><figcaption>図2　実験結果の比較・説明（モデル）</figcaption><div class="ea-sheet-ab">${[0,1].map(i=>`<div class="ea-sheet-circuit"><strong>${i===0?"A":"B"}</strong>${worksheetProgramPicture(s,i,true)}<span>${s.rows.map(row=>esc(row[i+1])).join(" ／ ")}</span></div>`).join("")}</div><p>${s.program==="blink"?"黒は点灯、白は消灯。同じ時間の目盛りで比べる。":"黒いLEDは点灯、白いLEDは消灯。条件の判定結果を図で示す。"}</p><p>仮想micro:bitのモデル。実機の動作は別途確認する。</p></figure>`;
  if(s.board)return `<figure class="ea-sheet-visual ea-sheet-answer-visual" data-sheet-visual="outputs"><figcaption>図2　実験結果の比較・説明（モデル）</figcaption><div class="ea-sheet-ab">${[0,1].map(i=>`<div class="ea-sheet-circuit"><strong>${i===0?"A":"B"}</strong>${worksheetBoardPicture(s,i,true)}<span>${s.rows.map(row=>esc(row[i+1])).join(" ／ ")}</span></div>`).join("")}</div><p>実験モデルの値と観察結果。実物で同じ結果になることを保証しない。</p></figure>`;
  if(s.lesson){const [label,a,b]=s.rows[0],max=Math.max(Number(a),Number(b),1e-9);return `<figure class="ea-sheet-visual ea-sheet-answer-visual" data-sheet-visual="outputs"><figcaption>図2　実験結果の比較・説明（モデル）</figcaption><div class="ea-sheet-bars"><p><strong>${esc(label)}</strong>（同じ0始まりの目盛り）</p>${[a,b].map((v,i)=>`<div class="ea-sheet-bar"><strong>${i===0?"A":"B"}</strong><div class="ea-sheet-bar-track"><span style="width:${Number(v)/max*100}%"></span></div><b>${esc(v)}</b></div>`).join("")}</div><p>実験モデルの値。実物で同じ結果になることを保証しない。</p></figure>`;}
  if(s.compare){
   const values=[0,1].map(i=>ComparisonLab.measure(s.compare,i)),max=Math.max(...values.map(z=>z.power),1e-9);
   return `<figure class="ea-sheet-visual ea-sheet-answer-visual ea-sheet-circuits" data-sheet-visual="outputs"><figcaption>図2　実験結果の比較・説明（モデル）</figcaption><div class="ea-sheet-ab">${values.map((z,i)=>`<div class="ea-sheet-circuit"><strong>${i===0?"A":"B"}：${esc(s.rows[0][i+1])}</strong>${ComparisonLab.diagram(s.compare,i,true,z)}<span>電力 ${esc(s.rows[1][i+1])} W</span><div class="ea-sheet-bar-track"><span style="width:${z.power/max*100}%"></span></div></div>`).join("")}</div><p>棒は同じ0始まりの目盛り。電力は明るさの目安で、実物の明るさを保証しない。</p></figure>`;
  }
  const v=sheetVisualSpecs[s.id];if(!v)return "";
  let body="";
  if(s.id==="heat-pump"){
   const rows=[["冷房",s.rows[0][1],s.rows[1][1]],["暖房",s.rows[0][2],s.rows[1][2]]];
   body=`<div class="ea-sheet-flows">${rows.map(([mode,from,to])=>`<div><strong>${mode}</strong><span>${esc(from)}で吸熱</span><b aria-hidden="true">→</b><span>${esc(to)}で放熱</span></div>`).join("")}</div>`;
  }else if(s.id==="rgb"){
   body=`<div class="ea-sheet-ab">${[1,2].map(i=>`<div class="ea-sheet-color"><span class="ea-sheet-swatch" style="background:${esc(s.rows[1][i])}"></span><strong>条件${i===1?"A":"B"}：${esc(s.rows[0][i])}</strong><small>${esc(s.rows[1][i])}</small></div>`).join("")}</div>`;
  }else{
   // Different units need separate scales; like units use a common zero-based scale.
   const metrics=v.metrics||[0],sharedMax=v.sharedScale?Math.max(...metrics.flatMap(i=>s.rows[i].slice(1).map(Number)),1e-9):null;
   body=`<div class="ea-sheet-metric-group" style="display:grid;gap:12px">${metrics.map(i=>{
    const row=s.rows[i],nums=[Number(row[1]),Number(row[2])],max=sharedMax??Math.max(...nums,1e-9);
    return `<div class="ea-sheet-bars" data-sheet-metric="${i}" aria-label="${esc(row[0])}の比較"><p><strong>${esc(row[0])}</strong>（0〜${esc(String(max))}、${v.sharedScale?"共通":"項目別"}の目盛り）</p>${nums.map((n,j)=>`<div class="ea-sheet-bar"><strong>${j===0?"A":"B"}</strong><div class="ea-sheet-bar-track"><span style="width:${n/max*100}%"></span></div><b>${esc(row[j+1])}</b></div>`).join("")}</div>`;
   }).join("")}</div>`;
  }
  return `<figure class="ea-sheet-visual ea-sheet-answer-visual" data-sheet-visual="outputs"><figcaption>図2　実験結果の比較・説明（モデル）</figcaption>${body}<p>${esc(v.reason)}</p></figure>`;
 }

 // Worksheet-only ruby: use checked full kanji runs, never automatic single-character readings inside compounds.
 const sheetReadings=Object.fromEntries(`理科:りか 小学校:しょうがっこう 中学:ちゅうがく 高校:こうこう 発展:はってん 日付:ひづけ 名前:なまえ 問題:もんだい 予想:よそう 理由:りゆう 条件:じょうけん 設定:せってい 実験:じっけん 実験室:じっけんしつ 加熱実験室:かねつじっけんしつ 省:しょう 方法:ほうほう 結果:けっか 実験結果:じっけんけっか 記録:きろく 考察:こうさつ 説明:せつめい 電力:でんりょく 消費電力:しょうひでんりょく 消費電力量:しょうひでんりょくりょう 電力量:でんりょくりょう 熱量:ねつりょう 熱効率:ねつこうりつ 温度差:おんどさ 水量:すいりょう 加熱時間:かねつじかん 点灯時間:てんとうじかん 白熱電球:はくねつでんきゅう 照明:しょうめい 仮単価:かたんか 電球:でんきゅう 回生:かいせい 速度:そくど 運動:うんどう 質量:しつりょう 完全停止:かんぜんていし 停止前:ていしまえ 回収量:かいしゅうりょう 回収割合:かいしゅうわりあい 冷房:れいぼう 暖房:だんぼう 熱:ねつ 移動:いどう 吸熱:きゅうねつ 放熱:ほうねつ 室内:しつない 室外:しつがい 室内機:しつないき 室外機:しつがいき 投入電気:とうにゅうでんき 定常状態:ていじょうじょうたい 仮想:かそう 仮定:かてい 運転:うんてん 三原色:さんげんしょく 混色:こんしょく 表示:ひょうじ 表示値:ひょうじち 使用時間:しようじかん 家電:かでん 基準:きじゅん 合計:ごうけい 家庭科:かていか 料金:りょうきん 目安:めやす 学習用:がくしゅうよう 実物:じつぶつ 分解:ぶんかい 危険:きけん 操作:そうさ 自分:じぶん 豆電球:まめでんきゅう 乾電池:かんでんち 導線:どうせん 電気:でんき 回路:かいろ 記号:きごう 直列:ちょくれつ 並列:へいれつ 電流:でんりゅう 比較実験室:ひかくじっけんしつ 同時:どうじ 参考:さんこう 電磁石:でんじしゃく 磁力:じりょく 電流:でんりゅう 発電機:はつでんき 発電:はつでん 光電池:こうでんち 電圧:でんあつ 充電:じゅうでん 充電時間:じゅうでんじかん 相対値:そうたいち 無負荷:むふか 模式図:もしきず 発電電力:はつでんでんりょく 電源:でんげん 金属:きんぞく 回転:かいてん 回転方向:かいてんほうこう 反転:はんてん 両端:りょうたん 鉄心:てっしん 左端:ひだりはし 右端:みぎはし 器具:きぐ 時計回:とけいまわ 反時計回:はんとけいまわ`.split(" ").map(s=>s.split(":")));
 function worksheetStudentRuby(html){
  return String(html).split(/(<svg\b[\s\S]*?<\/svg>|<[^>]+>)/g).map(part=>part.startsWith("<")?part:part.replace(/\p{Script=Han}+/gu,w=>Object.prototype.hasOwnProperty.call(sheetReadings,w)?`<ruby>${w}<rp>（</rp><rt>${sheetReadings[w]}</rt><rp>）</rp></ruby>`:w)).join("");
 }
 const sheetMisconceptions={
  "circuit-switch":"電気が片方の導線だけを通って豆電球に届くと考えがち。両端をつなぐ輪が必要なことを図で確認する。",
  "circuit-cell-count":"電池の個数だけでなく向き・つなぎ方も大切。小4では数値計算を求めず、変えた条件と観察を説明できればよい。",
  "circuit-cell-connection":"電池2個なら必ず同じ明るさと考えがち。つなぎ方を比較する。並列は電池の電圧を足すつなぎ方ではない。",
  kettle:"電力が大きいほど電力量も必ず大きい、とは限らない。今回は同じ水量・温度差・熱効率で、加熱時間が変わる。",
  lamp:"Wは電力、kWhは一定時間に使った電力量。料金と明るさの違いを混同しない。",
  ev:"速度2倍をエネルギー2倍と考えがち。質量一定なら速さの2乗で比較する。",
  "heat-pump":"冷房・暖房で熱を集める側が変わる。放熱4 kJを電気1 kJだけから生じたと考えない。",
  rgb:"光の混色は絵の具の混色とは異なる。表示値をそのまま光量の百分率として扱わない。",
  home:"テレビの使用時間が半分でも6家電全部の使用時間が半分になったわけではない。"
 };
 function worksheetLearnerHTML(s){return worksheetStudentRuby(`<div class="ea-sheet-paper"><header class="ea-sheet-header"><p class="eyebrow">でんきのほし / 理科ワークシート</p><h1>${esc(s.title)}</h1><p>${esc(s.level)}</p><div class="ea-sheet-name"><span>日付：　　　月　　　日</span><span>名前：</span></div></header><section><h2>1　問題と予想</h2><p>${esc(s.question)}</p>${worksheetInputVisual(s)}<p class="ea-sheet-label">自分の予想・その理由</p><div class="ea-sheet-lines" aria-label="紙に予想を書く欄"><span></span><span></span></div></section><section><h2>2　実験の条件と方法</h2><dl class="ea-sheet-conditions"><dt>同じにする条件</dt><dd>${esc(s.fixed)}</dd><dt>変える条件</dt><dd>${esc(s.variable)}</dd></dl><ol>${s.steps.map(step=>`<li>${esc(step)}</li>`).join("")}</ol></section><section><h2>3　実験結果</h2><table class="ea-sheet-table"><thead><tr><th scope="col">記録すること</th><th scope="col">条件A：${esc(s.a)}</th><th scope="col">条件B：${esc(s.b)}</th></tr></thead><tbody>${s.rows.map(([label])=>`<tr><th scope="row">${esc(label)}</th><td aria-label="紙に条件Aの結果を記録"></td><td aria-label="紙に条件Bの結果を記録"></td></tr>`).join("")}</tbody></table></section><section><h2>4　考察</h2><p>${esc(s.prompt)}</p><div class="ea-sheet-lines" aria-label="紙に考察を書く欄"><span></span><span></span><span></span></div></section><p class="ea-sheet-foot">${s.compare?"学習用の仮想モデル。実物の分解や危険な操作はしない。実物は先生と器具の定格を確認する。":"学習用の仮想モデルで調べる。実物の分解や危険な操作はしない。"}</p></div>`)}
 function worksheetTeacherHTML(s,batch=false){const id=s.id;return `<section class="eb-panel ea-sheet-key ${batch?"ea-batch-key":"ea-sheet-screen-only"}"${batch?"":' id="ea-worksheet-key"'}><header class="ea-sheet-header"><p class="eyebrow">でんきのほし / 教師用解答・解説</p><h2>${esc(s.title)}</h2><p>${esc(s.question)}</p></header><p><strong>同じにする条件：</strong>${esc(s.fixed)}</p><table><thead><tr><th>記録</th><th>条件A：${esc(s.a)}</th><th>条件B：${esc(s.b)}</th></tr></thead><tbody>${s.rows.map(([label,a,b])=>`<tr><th scope="row">${esc(label)}</th><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</tbody></table>${worksheetAnswerVisual(s)}<h3>考察の例</h3><p>${esc(s.answer)}</p><h3>つまずきのヒント</h3><p>${esc(worksheetProgramSpec(id)?.hint||worksheetBoardSpec(id)?.hint||worksheetLabSpec(id)?.hint||sheetMisconceptions[id])}</p><h3>指導のポイント</h3><p>条件を一つだけ変えたか、単位と数値を表から読み取れたか、結果を根拠に説明できたかを確認する。</p><p class="tiny">実験画面のモデルから計算しています。別の考察表現も認め、結果を根拠に説明できているかを確認する。</p></section>`}
 function worksheetBatchPreview(raw,mode,returnGroup=null){
  const ids=worksheetBatchIds(raw);if(!ids.length||!["student","teacher","observation"].includes(mode))return "";
  const back=worksheetPrepData(returnGroup)?`<button class="secondary" data-action="worksheet-prep" data-target="${esc(returnGroup)}">授業準備室にもどる</button>`:'<button class="secondary" data-action="worksheet-batch-open">教材の選択にもどる</button>';
  if(mode==="observation")return `<section id="ea-batch-preview" data-batch-mode="observation" aria-label="先生用観察ガイド印刷プレビュー"><header class="lesson-head ea-batch-preview-controls"><p class="eyebrow">TEACHER OBSERVATION PACK</p><h1>先生用観察ガイド 一括印刷プレビュー</h1><p>${ids.length}枚・A4縦・学年順。A4、倍率100%、ヘッダーとフッターなしを確認してください。</p><p class="ea-batch-mode-note">先生用の観察・安全資料です。児童用ワークシートや教師用解答とは別に印刷します。</p><div class="ea-batch-actions"><button class="primary" data-action="worksheet-batch-print">先生用観察ガイド ${ids.length}枚を印刷 / PDF</button>${back}</div></header><div class="ea-batch-pages">${ids.map(id=>worksheetBridgeHTML(id,true)).join("")}</div></section>`;
  const teacher=mode==="teacher",name=teacher?"教師用解答":"児童用";
  return `<section id="ea-batch-preview" data-batch-mode="${mode}" aria-label="${name}印刷プレビュー"><header class="lesson-head ea-batch-preview-controls"><p class="eyebrow">PRINT PREVIEW</p><h1>${name} 一括印刷プレビュー</h1><p>${ids.length}枚・A4縦・学年順。印刷設定でA4、倍率100%、ヘッダーとフッターなしを確認してください。</p><p class="ea-batch-mode-note">${teacher?"教師用解答のみです。児童への配布用とは分けて印刷してください。":"児童用のみです。教師用解答はこの画面に含めていません。"}</p><div class="ea-batch-actions"><button class="primary" data-action="worksheet-batch-print">${name} ${ids.length}枚を印刷 / PDF</button>${back}</div></header><div class="ea-batch-pages">${ids.map(id=>{const s=worksheetData(id);return `<article class="eb-shell ea-worksheet ea-batch-sheet" data-worksheet-id="${esc(id)}" ${s.compare?'data-sheet-kind="circuit"':s.lesson?'data-sheet-kind="lab"':""} ${teacher?'data-print-mode="teacher"':""}>${teacher?worksheetTeacherHTML(s,true):worksheetLearnerHTML(s)}</article>`;}).join("")}</div></section>`;
 }
 function worksheetPage(id,showKey=false){
  const s=worksheetData(id);if(!s)return "";
  const lab=s.lesson?`data-action="worksheet-lab" data-target="${esc(s.lesson)}"`:s.compare?`data-action="compare-open" data-target="${esc(s.compare)}"`:s.topic?`data-action="appliance-topic" data-target="${esc(s.topic)}"`:'data-action="home-energy-open"';
  return `<article id="ea-worksheet" class="eb-shell ea-worksheet" data-worksheet-id="${esc(id)}"${s.compare?' data-sheet-kind="circuit"':s.lesson?' data-sheet-kind="lab"':""}><div class="ea-sheet-toolbar ea-sheet-screen-only"><button class="primary" data-action="print">児童用を印刷（A4推奨）</button><button class="secondary" data-action="worksheet-key" aria-pressed="${showKey}">${showKey?"教師用解答を閉じる":"教師用解答を見る"}</button>${showKey?'<button class="secondary" data-action="worksheet-key-print">教師用解答を印刷</button>':""}<button class="secondary" ${lab}>実験画面を開く →</button>${worksheetBridgeEntry(id)}</div>${worksheetLearnerHTML(s)}${showKey?worksheetTeacherHTML(s):""}<p class="tiny ea-sheet-screen-only">児童用の印刷では解答と操作ボタンを非表示にします。印刷プレビューで用紙を確認してください。</p></article>`;
 }
 function applianceEntry(){return `<button class="ea-entry" data-action="appliance-open"><span><small>身近な電気 / ${appliances.length}製品</small><strong>電化製品のしくみ図鑑</strong><span>家電の中で、電気はどんな仕事をしている？</span></span><span aria-hidden="true">→</span></button>`;}
 function applianceList(){
  return `<article class="eb-shell ea-shell"><header class="lesson-head"><p class="eyebrow">EVERYDAY ELECTRICITY</p><h1>電化製品のしくみ図鑑</h1><p>モーター・熱・磁界・センサー。身近な家電にかくれている理科を見つけよう。</p><p class="tiny">一般的な方式の構造例。特定の市販機種の分解・修理・配線方法ではありません。</p></header>${homeEnergyEntry()}${worksheetEntry()}${DenkiVisual.draftPreviewPanel()}${[[1,"くらしの家電",appliances.slice(0,6)],[2,"熱・光・移動の技術",appliances.slice(6)]].map(([n,title,items])=>`<section class="ea-wave" aria-label="第${n}弾 ${title}"><h2>第${n}弾：${title}</h2><div class="ea-grid">${items.map(x=>{const image=DenkiVisual.bookAssetsFor(x.id).find(a=>a.kind==="cutaway")||DenkiVisual.bookAssetsFor(x.id).find(a=>a.kind==="exterior");return `<button class="ea-card" data-action="appliance-topic" data-target="${esc(x.id)}">${image?DenkiVisual.bookImage(image,true):""}<span class="ea-card-body"><small>${esc(x.category)}</small><strong>${esc(x.name)}</strong><span>${esc(x.summary)}</span><span class="ea-energy">${esc(x.energy)}</span><span class="ea-card-status">${image?"画像としくみを見る":"しくみを学ぶ・専用画像は準備中"} →</span></span></button>`}).join("")}</div></section>`).join("")}<p class="notice">家電を実物で分解しないでね。感電・発火・やけど・けがの危険があります。</p></article>`;
 }
 function applianceQuiz(id,answer=null){
  const x=getAppliance(id);if(!x)return "";
  const [question,options,correct,why]=x.q,answered=Number.isInteger(answer)&&answer>=0&&answer<options.length;
  return `<h2>しくみチェック</h2><p>${esc(question)}</p><div class="eb-answers" role="group" aria-label="しくみチェック">${options.map((s,i)=>`<button data-action="appliance-answer" data-target="${i}" aria-pressed="${answered&&answer===i}">${esc(s)}</button>`).join("")}</div>${answered?`<p class="eb-feedback ${answer===correct?"eb-correct":""}" id="appliance-feedback" role="status" tabindex="-1">${answer===correct?"正解！ "+esc(why):"もう一度、電気の働きや部品の説明を読んでみよう。"}</p>`:""}<p class="tiny">このチェックは端末に学習記録として保存しません。</p>`;
 }

 // Functional flow, independent of the optional cutaway image; never a wiring diagram.
 const applianceFlowParts={
  "appliance-fan":[[0],[1,2],[2,3]],
  "appliance-dryer":[[0],[1],[2,3],[4]],
  "appliance-vacuum":[[0,1],[2],[3],[4]],
  "appliance-fridge":[[0],[1],[2],[3],[0]],
  "appliance-rice-cooker":[[1],[1,0],[0],[2,3]],
  "appliance-washer":[[0,1,2],[0,2,3],[0,1,3]],
  "appliance-microwave":[[0,4],[1,3],[1],[2,4]],
  "appliance-aircon":[[0,4],[1],[2,4],[3]],
  "appliance-tv":[[0],[1,2,4],[3],[4]],
  "appliance-kettle":[[3],[0],[1],[2,3]],
  "appliance-led-lamp":[[0],[1],[2],[3,4]],
  "appliance-ev":[[0,4],[1],[2,3],[0,1,2]]
 };
 function applianceFlowIndex(id,step){
  const x=getAppliance(id);if(!x)return null;
  return Number.isInteger(step)&&step>=0&&step<x.flow.length?step:0;
 }
 function applianceFlow(id,step=0){
  const x=getAppliance(id),i=applianceFlowIndex(id,step);if(!x)return "";
  const [label,desc]=x.flow[i],partIds=applianceFlowParts[id]?.[i]||[],isCycle=["appliance-fridge","appliance-aircon"].includes(id);
  return `<section id="appliance-flow" class="eb-panel ea-flow-panel" aria-labelledby="appliance-flow-title"><h2 id="appliance-flow-title">電気が働く流れ</h2><p>順番に選んで、どの部分が働くのか調べよう。</p><ol class="ea-flow ea-flow-steps">${x.flow.map(([title],j)=>`<li><button class="ea-step" data-action="appliance-flow-step" data-target="${esc(id)}:${j}" aria-pressed="${i===j}"><small>STEP ${j+1}</small><strong>${esc(title)}</strong></button></li>`).join("")}</ol><div class="ea-flow-current" role="status"><p class="tiny">${i+1} / ${x.flow.length}</p><h3>${esc(label)}</h3><p>${esc(desc)}</p><p class="ea-flow-related-label"><strong>関係する部品</strong></p><div class="ea-links">${partIds.map(k=>`<button class="secondary" data-action="appliance-part-open" data-target="${esc(id)}:${k}">${esc(x.parts[k][0])}を調べる ↓</button>`).join("")}</div></div><div class="ea-flow-nav"><button class="secondary" data-action="appliance-flow-step" data-target="${esc(id)}:${i-1}" ${i===0?"disabled":""}>← 前の段階</button><button class="primary" data-action="appliance-flow-step" data-target="${esc(id)}:${i+1<x.flow.length?i+1:0}">${i+1<x.flow.length?"次の段階 →":isCycle?"循環をもう一度 →":"最初から見る →"}</button></div><p class="tiny">${isCycle?"冷媒が循環する機能の順番。実際の配管の位置や接続を示す図ではありません。":"働きの順番を学ぶ簡易モデルです。機種によって動作や構造は異なります。"}</p></section>`;
 }

 // Compare familiar appliances without implying that their designs or parts are interchangeable.
 const applianceConnections=[
  [
    "appliance-fan",
    "appliance-dryer",
    "モーターと空気の流れ",
    "どちらもモーターでファンを回して空気を動かす。",
    "ドライヤーはさらに発熱体で空気を温める。扇風機は主に送風する。"
  ],
  [
    "appliance-fan",
    "appliance-vacuum",
    "ファンの働き",
    "どちらもファンの回転で空気に力を加える。",
    "扇風機は風を送る。掃除機は圧力差で空気とごみを吸い込み、集じんする。"
  ],
  [
    "appliance-fridge",
    "appliance-aircon",
    "冷媒と熱の移動",
    "冷媒の循環で低温側から熱を受け取り、高温側へ渡す。",
    "冷蔵庫は庫内の熱を外へ運ぶ。冷房運転のエアコンは部屋の熱を室外へ運ぶ。"
  ],
  [
    "appliance-dryer",
    "appliance-kettle",
    "電気を熱に変える",
    "発熱体に電気を流し、熱を利用する。",
    "ドライヤーは空気を温め、ケトルは水を温める。"
  ],
  [
    "appliance-rice-cooker",
    "appliance-kettle",
    "水を温める技術",
    "電気を利用して水を温め、温度情報を運転の調整に使う。",
    "IH炊飯器は電磁誘導で内釜自体を発熱させ、一般的なケトルは発熱体から水へ熱を伝える。"
  ],
  [
    "appliance-microwave",
    "appliance-kettle",
    "加熱の方法",
    "どちらも電気エネルギーを使って温度を上げる。",
    "電子レンジは食品が電波のエネルギーを吸収する。ケトルは発熱体から水へ熱を伝える。"
  ],
  [
    "appliance-tv",
    "appliance-led-lamp",
    "LEDと光",
    "どちらもLEDを光源として使う方式がある。",
    "液晶テレビは光を画素ごとに調節して映像を表示し、LED電球は周囲を照らす。"
  ],
  [
    "appliance-washer",
    "appliance-ev",
    "モーターと制御",
    "モーターの回転を制御して目的の運動を生み出す。",
    "洗濯機はドラムを回し、EVは車輪を駆動する。EVでは減速時に回生する場合もある。"
  ]
];
 function applianceRelated(id){
  if(!getAppliance(id))return [];
  return applianceConnections.filter(row=>row[0]===id||row[1]===id).map(([a,b,title,common,difference])=>({id:a===id?b:a,title,common,difference}));
 }
 function applianceRelatedHTML(id){
  const related=applianceRelated(id);
  if(!related.length)return "";
  return `<section class="eb-panel ea-related" aria-label="家電のしくみをくらべる"><h2>ほかの家電とくらべよう</h2><p>同じ理科の原理を使っていても、役割やしくみが違うよ。</p><div class="ea-related-grid">${related.map(r=>`<article class="ea-related-card"><p class="eyebrow">${esc(r.title)}</p><h3>${esc(getAppliance(id).name)} と ${esc(getAppliance(r.id).name)}</h3><dl><dt>共通する働き</dt><dd>${esc(r.common)}</dd><dt>違うところ</dt><dd>${esc(r.difference)}</dd></dl><button class="secondary" data-action="appliance-topic" data-target="${esc(r.id)}">${esc(getAppliance(r.id).name)}のしくみを見る →</button></article>`).join("")}</div></section>`;
 }

 // Educational kinetic-energy balance for a hypothetical 1500 kg car stopping on a level surface.
 // Recovery shares are illustrative, not actual vehicle efficiencies or driving advice.
 const evSpeeds=[20,40,60],evRecoveryRates=[0,50,75],evMass=1500;
 function evEnergy(speed=40,rate=50){
  if(!evSpeeds.includes(speed)||!evRecoveryRates.includes(rate))return null;
  const kinetic=evMass*(speed/3.6)**2/2/1000,recovered=kinetic*rate/100;
  return {speed,rate,mass:evMass,kinetic,recovered,other:kinetic-recovered};
 }
 function evLab(speed=40,rate=50){
  const x=evEnergy(speed,rate)||evEnergy();
  const fmt=n=>n.toFixed(1);
  // Use a rounded total minus rounded recovered value so displayed values add exactly.
  const total=Math.round(x.kinetic*10)/10,recovered=Math.round(x.recovered*10)/10,other=(Math.round(total*10)-Math.round(recovered*10))/10;
  return `<section id="ea-ev-lab" class="eb-panel ea-ev-lab" aria-labelledby="ea-ev-title"><p class="eyebrow">ENERGY LAB / 発展</p><h2 id="ea-ev-title">回生ブレーキで、どれだけ電気を回収できる？</h2><p>同じ重さの仮想の車が止まるとき、速さと回収割合でエネルギーの内訳を比べよう。</p><p class="tiny">質量1,500 kg、平らな場所で完全に停止する簡易モデル。回収割合は説明のための仮定です。</p><h3>止まる前の速さ</h3><div class="ea-ev-options" role="group" aria-label="止まる前の速さ">${evSpeeds.map(v=>`<button class="secondary" data-action="ev-speed" data-target="${v}" aria-pressed="${v===x.speed}">${v} km/h</button>`).join("")}</div><h3>電池に回収する割合（仮定）</h3><div class="ea-ev-options" role="group" aria-label="仮定した回収割合">${evRecoveryRates.map(v=>`<button class="secondary" data-action="ev-rate" data-target="${v}" aria-pressed="${v===x.rate}">${v}%</button>`).join("")}</div><div class="ea-ev-result" role="status" aria-live="polite"><p>停止前の運動エネルギー：<strong data-ev-kinetic>${fmt(total)} kJ</strong></p><div class="ea-ev-bar" aria-hidden="true"><span class="ea-ev-recovered" style="width:${x.rate}%"></span><span class="ea-ev-other" style="width:${100-x.rate}%"></span></div><div class="ea-ev-metrics"><div><small>電池に回収</small><strong data-ev-recovered>${fmt(recovered)} kJ</strong><span>${x.rate}%</span></div><div><small>回収されない分</small><strong data-ev-other>${fmt(other)} kJ</strong><span>${100-x.rate}%</span></div></div></div><p>回収されない分は、ブレーキや機械・電気の損失による熱などに変わる。回生でエネルギーが新たに生まれるわけではないよ。</p><details class="ea-ev-formula"><summary>式でも確かめよう（中学・高校の発展）</summary><p>運動エネルギー E = 1/2 × 質量 × 速さの2乗。速さは m/s に直し、1 kJ = 1000 J とする。質量が同じなら、速さが2倍になると運動エネルギーは4倍になる。</p></details><p class="tiny">実車の回生割合は電池の充電状態・温度・車両や制動の条件で変わります。空気抵抗や車輪の回転エネルギーなどは省略。実際の運転・ブレーキ操作の目安ではありません。参考：<a href="https://manual.toyota.jp/bz4x/2510/bev/ja_JP/contents/vhch02se010401.php" target="_blank" rel="noopener noreferrer">トヨタ EVシステムの特徴</a></p></section>`;
 }

 // Reversible heat-pump energy balance, illustrative values and no actual installation parameters.
 function heatPumpEnergy(mode="cool",absorbed=3){
  if(!["cool","heat"].includes(mode)||![2,3,4].includes(absorbed))return null;
  const input=1,delivered=absorbed+input,cooling=mode==="cool";
  return {mode,absorbed,input,delivered,from:cooling?"室内":"室外",to:cooling?"室外":"室内",useful:cooling?absorbed:delivered};
 }
 function heatPumpLab(mode="cool",absorbed=3){
  const x=heatPumpEnergy(mode,absorbed)||heatPumpEnergy();
  const cooling=x.mode==="cool",roomRole=cooling?"吸熱":"放熱",outsideRole=cooling?"放熱":"吸熱";
  return `<section id="ea-heat-pump" class="eb-panel ea-heat-pump" aria-labelledby="ea-heat-title"><p class="eyebrow">HEAT PUMP LAB / 発展</p><h2 id="ea-heat-title">冷房と暖房で、熱はどちらへ運ばれる？</h2><p>運転を切り替えて、室内機・室外機の役割と熱エネルギーの収支を比べよう。</p><div class="ea-hp-modes" role="group" aria-label="運転モード">${[["cool","冷房"],["heat","暖房"]].map(([id,name])=>`<button class="secondary" data-action="hp-mode" data-target="${id}" aria-pressed="${id===x.mode}">${name}</button>`).join("")}</div><div class="ea-hp-diagram" data-hp-mode="${x.mode}" aria-label="熱の移動：${x.from}から${x.to}"><div class="ea-hp-unit"><strong>室内機</strong><span data-hp-room-role>${roomRole}</span><small>${cooling?"部屋の熱を受け取る":"部屋に熱を渡す"}</small></div><div class="ea-hp-direction" aria-hidden="true"><strong>${cooling?"→":"←"}</strong><small>熱の移動</small></div><div class="ea-hp-unit"><strong>室外機</strong><span data-hp-outside-role>${outsideRole}</span><small>${cooling?"外気に熱を渡す":"外気から熱を受け取る"}</small></div></div><p><strong>${x.from} → ${x.to}</strong> に熱を運ぶ。圧縮機には電気エネルギーが必要だよ。</p><h3>吸熱する量（仮定）</h3><div class="ea-ev-options" role="group" aria-label="仮定した吸熱量">${[2,3,4].map(n=>`<button class="secondary" data-action="hp-absorbed" data-target="${n}" aria-pressed="${x.absorbed===n}">${n} kJ</button>`).join("")}</div><div class="ea-hp-balance" role="status" aria-live="polite"><div><small>${x.from}から受け取る熱</small><strong data-hp-absorbed>${x.absorbed} kJ</strong></div><span aria-hidden="true">＋</span><div><small>投入した電気</small><strong data-hp-input>${x.input} kJ</strong></div><span aria-hidden="true">＝</span><div><small>${x.to}に渡す熱</small><strong data-hp-delivered>${x.delivered} kJ</strong></div></div><p>このモデルでの${cooling?"冷房":"暖房"}の効果は <strong data-hp-useful>${x.useful} kJ</strong>。暖房で電気の量より多くの熱を渡せるのは、外から熱を集めているから。熱が無から生まれるわけではないよ。</p><p class="tiny">一定時間内のエネルギーを表す簡易モデル。投入電気1 kJと吸熱2〜4 kJは説明用の仮定で、実機の効率・消費電力ではない。定常状態とし、機器外への損失や蓄熱は省略。実際の配管接続図ではありません。</p></section>`;
 }

 // Additive color mixing model for an LCD pixel. Values are simplified digital RGB levels.
 const rgbLevels=[0,128,255];
 const rgbPresets=[["black","黒",0,0,0],["red","赤",255,0,0],["green","緑",0,255,0],["blue","青",0,0,255],["yellow","黄",255,255,0],["cyan","シアン",0,255,255],["magenta","マゼンタ",255,0,255],["white","白",255,255,255]];
 function rgbModel(r=255,g=0,b=0){
  if(![r,g,b].every(v=>rgbLevels.includes(v)))return null;
  const preset=rgbPresets.find(p=>p[2]===r&&p[3]===g&&p[4]===b);
  const hex="#"+[r,g,b].map(v=>v.toString(16).padStart(2,"0")).join("").toUpperCase();
  return {r,g,b,hex,name:preset?preset[1]:r===g&&g===b?"灰色":"混合色",preset:preset?preset[0]:null};
 }
 function rgbPreset(id){
  const p=rgbPresets.find(row=>row[0]===id);return p?rgbModel(p[2],p[3],p[4]):null;
 }
 function rgbLab(r=255,g=0,b=0){
  const x=rgbModel(r,g,b)||rgbModel();
  const channels=[["r","赤","R",x.r],["g","緑","G",x.g],["b","青","B",x.b]];
  return `<section id="ea-rgb-lab" class="eb-panel ea-rgb-lab" aria-labelledby="ea-rgb-title"><p class="eyebrow">LIGHT LAB / 発展</p><h2 id="ea-rgb-title">3色の光で、画面の色をつくろう</h2><p>液晶テレビでは、バックライトの光を各色の画素で調節するよ。赤・緑・青の表示レベルを変えて、見える色を比べよう。</p><div class="ea-rgb-visual"><div class="ea-rgb-pixel"><h3>1画素の拡大イメージ</h3><div class="ea-rgb-subpixels" aria-hidden="true">${channels.map(([key,label,letter,v],i)=>`<span style="background:rgb(${i===0?v:0},${i===1?v:0},${i===2?v:0})"></span>`).join("")}</div><div class="ea-rgb-labels">${channels.map(([key,label,letter,v])=>`<span>${letter} ${label}<small>${v}</small></span>`).join("")}</div></div><div class="ea-rgb-output"><h3>組み合わせた色</h3><div class="ea-rgb-swatch" data-rgb-swatch style="background:${x.hex}" role="img" aria-label="表示色 ${esc(x.name)}、RGB ${x.r}, ${x.g}, ${x.b}"></div><p data-rgb-name>${esc(x.name)}</p><strong data-rgb-hex>${x.hex}</strong></div></div><div class="ea-rgb-controls">${channels.map(([key,label,letter,v])=>`<div class="ea-rgb-channel"><h3>${letter}：${label}の表示レベル</h3><div class="ea-ev-options" role="group" aria-label="${label}の表示レベル">${rgbLevels.map(n=>`<button type="button" class="secondary" data-action="rgb-channel" data-target="${key}:${n}" aria-pressed="${n===v}">${n===0?"0（消灯）":n===128?"128（中）":"255（最大）"}</button>`).join("")}</div></div>`).join("")}</div><h3>色の見本から試す</h3><div class="ea-rgb-presets" role="group" aria-label="色の見本">${rgbPresets.map(([id,name,pr,pg,pb])=>`<button type="button" class="secondary" data-action="rgb-preset" data-target="${id}" aria-pressed="${x.preset===id}"><span aria-hidden="true" style="background:rgb(${pr},${pg},${pb})"></span>${name}</button>`).join("")}</div><p class="ea-rgb-status" role="status">RGB (${x.r}, ${x.g}, ${x.b}) → ${esc(x.name)}。3色すべて最大にすると白、すべて0にすると黒になるよ。</p><p class="tiny">光の加法混色を学ぶ簡易モデル。0〜255はデジタル表示値であり、実際の光量の割合とは一致しないことがあります。実機のサブピクセル形状・色再現・黒表示は方式や設定によって異なります。参考：<a href="https://www.sharp.co.jp/products/lcd/tech/s2_3.html" target="_blank" rel="noopener noreferrer">シャープ 液晶ディスプレイの構造</a>。</p></section>`;
 }

 // Constant-efficiency heating model, not instructions for using a real kettle.
 const waterAmounts=[250,500,1000],kettlePowers=[600,900,1200];
 function kettleModel(ml=500,watts=1200){
  if(!waterAmounts.includes(ml)||!kettlePowers.includes(watts))return null;
  const mass=ml/1000,initial=20,target=100,specificHeat=4186,efficiency=.8;
  const heatJ=mass*specificHeat*(target-initial),inputJ=heatJ/efficiency,seconds=inputJ/watts;
  return {ml,watts,mass,initial,target,specificHeat,efficiency,heatJ,inputJ,seconds,kwh:inputJ/3600000};
 }
 function kettleTime(seconds){const s=Math.round(seconds);return Math.floor(s/60)+"分"+String(s%60).padStart(2,"0")+"秒"}
 function energyButtons(action,values,value,label,format){
  return `<div class="ea-ev-options" role="group" aria-label="${esc(label)}">${values.map(v=>`<button type="button" class="secondary" data-action="${action}" data-target="${v}" aria-pressed="${v===value}">${esc(format(v))}</button>`).join("")}</div>`;
 }
 function kettleLab(ml=500,watts=1200){
  const x=kettleModel(ml,watts)||kettleModel(),slow=kettleModel(x.ml,600).seconds;
  return `<section id="ea-kettle-lab" class="eb-panel ea-energy-lab" aria-labelledby="ea-kettle-title"><p class="eyebrow">HEAT LAB / 発展</p><h2 id="ea-kettle-title">水が温まるまで、どれくらいかかる？</h2><p>水の量と消費電力を変えて、20℃から100℃まで温める時間を比べよう。</p><h3>水の量</h3>${energyButtons("kettle-water",waterAmounts,x.ml,"水の量",v=>v+" mL")}<h3>消費電力（仮定）</h3>${energyButtons("kettle-power",kettlePowers,x.watts,"消費電力",v=>v+" W")}<div class="ea-energy-result" role="status" aria-live="polite"><div class="ea-energy-hero"><small>加熱時間の目安（モデル）</small><strong data-kettle-time>${kettleTime(x.seconds)}</strong><span data-kettle-seconds>${Math.round(x.seconds)} 秒</span></div><div class="ea-energy-metrics"><div><small>水が受け取る熱</small><strong data-kettle-heat>${(x.heatJ/1000).toFixed(1)} kJ</strong></div><div><small>使う電力量</small><strong data-kettle-kwh>${x.kwh.toFixed(4)} kWh</strong><span>投入エネルギー ${(x.inputJ/1000).toFixed(1)} kJ</span></div></div><h3>同じ水量で電力だけを変えると</h3><div class="ea-energy-bars">${kettlePowers.map(p=>{const m=kettleModel(x.ml,p);return `<div class="ea-energy-bar-row"><span>${p} W</span><div class="ea-energy-track" aria-hidden="true"><span style="width:${100*m.seconds/slow}%"></span></div><strong>${kettleTime(m.seconds)}</strong></div>`}).join("")}</div></div><p>水の量が2倍なら必要な熱は2倍。水量と熱効率が同じなら、電力を2倍にすると加熱時間は半分になるけれど、必要な電力量はこのモデルでは変わらないよ。</p><details class="ea-ev-formula"><summary>計算式と条件</summary><p>熱量 Q = 水の質量 × 比熱 × 温度変化。水の密度を約1 kg/L、比熱を4,186 J/(kg·℃)とする。電力量（J）= Q ÷ 0.8、加熱時間（秒）= 電力量（J）÷ 電力（W）。1 kWh = 3,600,000 J。</p><p>水への熱移動の効率80%は説明用の仮定。標準気圧付近の100℃到達までを計算し、蒸発・実機の温度制御・機種ごとの損失は再現しない。参照：<a href="https://openstax.org/books/college-physics-2e/pages/14-2-temperature-change-and-heat-capacity" target="_blank" rel="noopener noreferrer">OpenStax 水の比熱と熱量</a>。</p></details><p class="tiny">実際の加熱時間、機器の定格や操作の目安ではありません。熱湯の実験・ケトルの分解を促す教材ではありません。</p></section>`;
 }
 // Comparable 60-type lamp examples; hypothetical usage and tariff, not a live tariff.
 const lampHours=[1,3,5],lampCounts=[1,3,5],lampRates=[20,31,40];
 function lampEnergy(hours=3,count=1,rate=31){
  if(!lampHours.includes(hours)||!lampCounts.includes(count)||!lampRates.includes(rate))return null;
  const days=30,ledWatts=7.3,bulbWatts=54,totalHours=hours*count*days;
  const ledKwh=ledWatts*totalHours/1000,bulbKwh=bulbWatts*totalHours/1000;
  const savingKwh=bulbKwh-ledKwh;
  return {hours,count,rate,days,ledWatts,bulbWatts,ledKwh,bulbKwh,savingKwh,ledCost:ledKwh*rate,bulbCost:bulbKwh*rate,savingCost:savingKwh*rate,savingPercent:100*(1-ledWatts/bulbWatts)};
 }
 function lampLab(hours=3,count=1,rate=31){
  const x=lampEnergy(hours,count,rate)||lampEnergy();
  const rows=[["白熱電球",x.bulbWatts,x.bulbKwh,x.bulbCost,"bulb"],["LED電球",x.ledWatts,x.ledKwh,x.ledCost,"led"]];
  return `<section id="ea-lamp-lab" class="eb-panel ea-energy-lab" aria-labelledby="ea-lamp-title"><p class="eyebrow">ENERGY LAB / 発展</p><h2 id="ea-lamp-title">同じ明るさの目安でも、使う電気は違う？</h2><p>一般電球60形クラス（810 lmが明るさの目安）の比較例：白熱電球54 W、LED電球7.3 W。点灯時間と個数をそろえて比べよう。</p><h3>1日の点灯時間</h3>${energyButtons("lamp-hours",lampHours,x.hours,"1日の点灯時間",v=>v+"時間")}<h3>電球の個数</h3>${energyButtons("lamp-count",lampCounts,x.count,"電球の個数",v=>v+"個")}<h3>電気料金単価（仮定）</h3>${energyButtons("lamp-rate",lampRates,x.rate,"電気料金単価",v=>v+"円/kWh")}<div class="ea-energy-result" role="status" aria-live="polite"><h3>30日間の比較</h3><div class="ea-lamp-compare">${rows.map(([name,w,kwh,cost,id])=>`<div class="ea-lamp-row"><h4>${name} <span>${w} W/個</span></h4><div class="ea-energy-track" aria-hidden="true"><span class="ea-lamp-${id}" style="width:${kwh/x.bulbKwh*100}%"></span></div><div class="ea-lamp-values"><strong data-lamp-${id}-kwh>${kwh.toFixed(3)} kWh</strong><span data-lamp-${id}-cost>約${Math.round(cost)}円</span></div></div>`).join("")}</div><div class="ea-energy-metrics"><div><small>減らせる電力量</small><strong data-lamp-saving-kwh>${x.savingKwh.toFixed(3)} kWh</strong><span>約${Math.round(x.savingPercent)}%少ない</span></div><div><small>電気代の差（30日）</small><strong data-lamp-saving-cost>約${Math.round(x.savingCost)}円</strong></div></div></div><p>電力が小さいほど、同じ時間に使う電力量は少ない。時間や個数が2倍なら電力量も2倍になるよ。</p><details class="ea-ev-formula"><summary>計算式と条件</summary><p>電力量（kWh）= 1個の電力（W）÷ 1,000 × 1日の点灯時間 × 個数 × 30日。電気代の目安 = 電力量 × 仮の料金単価。円表示は各値を独立して四捨五入する。</p><p>参照：<a href="https://panasonic.jp/lamp/products/LDA7WWGEW1/spec.html" target="_blank" rel="noopener noreferrer">LED電球7.3 W・810 lmの仕様</a>、<a href="https://panasonic.jp/life/housework/100088.html" target="_blank" rel="noopener noreferrer">一般電球60形・54 Wの表示例</a>。光色・配光・照明器具によって実際の見え方は異なる。</p></details><p class="tiny">単価は学習用の設定値で、契約料金ではありません。基本料金、調整額、賦課金、購入費などは別。実際の交換や接続の指示ではありません。</p></section>`;
 }
 function applianceDetail(id,lessonLookup,answer=null,flowStep=0,evState=null,hpState=null,rgbState=null,kettleState=null,lampState=null){
  const x=getAppliance(id);if(!x)return "";
  const assets=DenkiVisual.bookAssetsFor(id),hasCutaway=assets.some(a=>a.kind==="cutaway");
  return `<article class="eb-shell ea-shell" data-appliance-id="${esc(id)}"><header class="lesson-head"><p class="eyebrow">EVERYDAY ELECTRICITY / ${esc(x.category)}</p><h1><ruby>${esc(x.name)}<rt>${esc(x.reading)}</rt></ruby></h1><p>${esc(x.summary)}</p><p class="tiny">対象：${esc(x.scope)}</p>${worksheetLink(id)}</header><p class="ea-energy ea-hero-energy">${esc(x.energy)}</p>${DenkiVisual.bookGallery(x)}${hasCutaway?"":'<p class="ea-image-pending">専用の高精細内部構造図は準備中です。現在は下の機能解説を学習できます。</p>'}${applianceFlow(id,flowStep)}${id==="appliance-ev"?evLab(evState?.speed,evState?.rate):""}${id==="appliance-aircon"?heatPumpLab(hpState?.mode,hpState?.absorbed):""}${id==="appliance-tv"?rgbLab(rgbState?.r,rgbState?.g,rgbState?.b):""}${id==="appliance-kettle"?kettleLab(kettleState?.ml,kettleState?.watts):""}${id==="appliance-led-lamp"?lampLab(lampState?.hours,lampState?.count,lampState?.rate):""}<section class="eb-panel"><h2>中の部品と働き</h2><p>内部の働きの説明です。実物は分解しないでね。</p><div class="eb-observation-grid">${x.parts.map(([name,description],i)=>`<details class="eb-observation-card ea-part" data-appliance-part="${i}"><summary><span class="eb-observation-number" aria-hidden="true">${String(i+1).padStart(2,"0")}</span><strong>${esc(name)}</strong><span class="eb-observation-chevron" aria-hidden="true">＋</span></summary><p>${esc(description)}</p></details>`).join("")}</div></section><section class="eb-panel"><h2>なるほどポイント</h2><p>${esc(x.concept)}</p></section>${applianceRelatedHTML(id)}<section class="eb-panel" id="appliance-quiz">${applianceQuiz(id,answer)}</section><section class="eb-panel"><h2>理科の実験につなげよう</h2><p>${esc(x.prompt)}</p><div class="ea-links">${x.topics.map(k=>get(k)).filter(Boolean).map(t=>`<button class="secondary" data-action="book-topic" data-target="${esc(t.id)}">${esc(t.name)}の図鑑 →</button>`).join("")}${x.lessons.map(k=>lessonLookup(k)).filter(Boolean).map(l=>`<button class="secondary" data-lesson="${esc(l.id)}">${esc(l.title)} →</button>`).join("")}</div><p class="tiny">関連実験は原理を学ぶ低電圧・仮想モデルです。実際の家電の再現や接続は行いません。</p></section><section class="eb-safety"><h2>安全に学ぶために</h2><p>実物の家電を分解したり、内部に触れたり、家庭用電源で実験したりしないでね。電源を抜いても危険な場合があります。</p></section><details class="eb-panel"><summary>資料・モデルの範囲</summary><p>一般的な方式の機能を説明した独自の教材で、内部配置・形・数は製品によって異なります。画像の科学的照合・実機監修は別工程です。</p><p><a href="${esc(x.source[1])}" target="_blank" rel="noopener noreferrer">${esc(x.source[0])}</a></p><p><a href="https://www.jema-net.or.jp/living/productsafety/usage.html" target="_blank" rel="noopener noreferrer">日本電機工業会「家電製品の正しい使い方」</a></p></details></article>`;
 }
 function list(grade,category,progress,iconArt){
  const g=validGrade(grade),c=validCategory(category),p=normalize(progress),selected=select(g,c);
  const filter=(values,active,action,kind)=>`<div class="eb-filters" role="group" aria-label="${kind}"><button data-action="${action}" data-target="all" aria-pressed="${active==="all"}">すべて</button>${Object.entries(values).map(([id,label])=>`<button data-action="${action}" data-target="${id}" aria-pressed="${active===id}">${esc(label)}</button>`).join("")}</div>`;
  return `<div class="eb-shell"><header class="lesson-head"><p class="eyebrow">ELECTRICITY ENCYCLOPEDIA</p><h1>電気のしくみ図鑑</h1><p>何をする道具？ どんなしくみ？ 知って、ためして、説明しよう。</p><p class="eb-progress">理解チェック正解済み：${Object.keys(p.mastered).length} / ${items.length}項目</p></header>${applianceEntry()}${DenkiVisual.draftPreviewPanel("apparatus")}<section class="eb-filter-panel"><h2>学年からさがす</h2>${filter(grades,g,"book-grade","学年・学習段階")}<p class="tiny">学年は関連する学びの目安。発展の説明もあり、学校の全範囲を示すものではないよ。</p><h2>はたらきからさがす</h2>${filter(categories,c,"book-category","はたらき")}</section><p role="status"><strong>${selected.length}項目</strong> ・ 絵や名前からえらぼう。</p><div class="eb-grid">${selected.map(x=>`<button class="eb-card" data-action="book-topic" data-target="${x.id}"><span class="eb-card-visual">${DenkiVisual.bookCardArt(x)}</span><span class="eb-card-text"><small>${esc(categories[x.category])}</small><strong>${esc(x.name)}</strong><span>${esc(x.summary)}</span><span class="eb-card-status">${p.mastered[x.id]?"✓ 理解チェック正解済み":"しくみをみる →"}</span></span></button>`).join("")}</div>${!selected.length?'<p>この組み合わせの項目はまだないよ。学年かはたらきを「すべて」に戻してね。</p><button class="secondary" data-action="book-grade" data-target="all">学年のしぼりこみを解除</button>':""}<p class="tiny">器具の生成イラストと、働きを表す学習図を使用しています。実物写真や配線指示ではありません。</p></div>`;
 }
 function quiz(id,answer=null,saveFailed=false){
  const x=get(id);if(!x)return "";const q=x.quiz,answered=Number.isInteger(answer)&&answer>=0&&answer<q.options.length,correct=answered&&answer===q.answer;
  return `<h2>理解チェック</h2><p>${esc(q.question)}</p><div class="eb-answers" role="group" aria-label="理解チェック">${q.options.map((v,i)=>`<button data-action="book-answer" data-target="${i}" aria-pressed="${answered&&answer===i}">${i+1}. ${esc(v)}</button>`).join("")}</div>${answered?`<p id="book-feedback" tabindex="-1" role="status" class="eb-feedback ${correct?"eb-correct":""}"><strong>${correct?"正解！":"もう一度考えてみよう。"}</strong> ${correct?esc(q.explanation):"つくりやはたらきの説明をもう一度読んでみよう。"}${correct&&saveFailed?"（端末に記録を保存できませんでした。）":""}</p>`:""}`;
 }
 function status(id,progress){const x=get(id);return x?`${esc(x.gradeBands.map(g=>grades[g]).join("・"))}　${normalize(progress).mastered[id]?"✓ 正解済み":""}`:""}

 // Observation tags distinguish externally observable parts from internal functions and concepts.
 const observationTags={
  battery:["外側から","内部のしくみ","外側から"],bulb:["ガラス越し","外側から","外側から"],wire:["しくみ","外側から","外側から"],switch:["しくみ","外側から","しくみ"],
  materials:["材料の性質","材料の性質","実験で比較"],"cell-wiring":["回路図","回路図","回路図"],motor:["内部のしくみ","内部のしくみ","外側から"],
  coil:["外側から","器具による","外側から"],electromagnet:["外側から","器具による","実験で比較"],compass:["ケース越し","内部のしくみ","外側から"],
  generator:["外側から","内部のしくみ","外側から"],solar:["外側から","内部のしくみ","器具による"],capacitor:["内部のしくみ","内部のしくみ","外側から"],
  led:["内部のしくみ","外側から","外側から"],ammeter:["外側から","内部のしくみ","外側から"],voltmeter:["外側から","内部のしくみ","外側から"],
  galvanometer:["外側から","内部のしくみ","外側から"],resistor:["内部のしくみ","外側から","器具による"],
  induction:["現象の関係","現象の関係","回路図"],ohm:["量の意味","量の意味","量の意味"],power:["量の意味","量の意味","量の意味"],
  ac:["波形・向き","波形・向き","量の意味"],microbit:["入力の役割","処理の役割","出力の役割"],"light-sensor":["入力の役割","処理の役割","処理の役割"],
  "temperature-sensor":["入力の役割","処理の役割","出力の役割"],"sound-sensor":["入力の役割","処理の役割","処理の役割"],"button-loop":["入力の役割","処理の役割","処理の役割"]
 };
 function observationHTML(item){
  const tags=observationTags[item.id]||[];
  return `<section class="eb-panel eb-observation" aria-label="つくりとしくみの観察"><h2>つくり・しくみの観察ポイント</h2><p>気になる部分を選んで、はたらきを確認しよう。内部の部分は説明や学習図で学び、実物を分解しないでね。</p><div class="eb-observation-grid">${item.parts.map(([name,description],i)=>`<details class="eb-observation-card" data-observation-index="${i}"><summary><span class="eb-observation-number" aria-hidden="true">${String(i+1).padStart(2,"0")}</span><span><small>${esc(tags[i]||"しくみ")}</small><strong>${esc(name)}</strong></span><span class="eb-observation-chevron" aria-hidden="true">＋</span></summary><p>${esc(description)}</p></details>`).join("")}</div></section>`;
 }

 // Conceptual bridge: compare motor and electromagnet without inventing motor speed or magnetic strength.
 function magnetBridge(id){
  if(id!=="motor"&&id!=="electromagnet")return "";
  const isMotor=id==="motor",other=isMotor?"electromagnet":"motor";
  const title=isMotor?"モーターの中にも電磁石のはたらき":"電磁石のはたらきがモーターにつながる";
  const lead=isMotor?"ブラシ付き直流モーターでは、永久磁石の磁界の中で回転子のコイルに電流を流し、回転する力を生み出す。":"コイルに電流を流すと磁界が生まれる。このはたらきは、モーターの中でも利用されている。";
  const advanced=isMotor?'<details class="ea-magnet-prompt"><summary>発展：どうして回り続けるの？</summary><p>ブラシは回転する整流子に電気を伝え、整流子とブラシの組み合わせで回転に合わせてコイルに流れる電流の向きを切り替える。永久磁石の磁界と作用して回転を続ける。構造はモーターの方式によって異なる。</p></details>': '<details class="ea-magnet-prompt"><summary>発展：もっと強い磁界をつくるには？</summary><p>同じコイルの形や鉄心などの条件で、電流を大きくしたり巻き数を増やしたりすると磁界は一般に強まる。ただし実物の強さは鉄心や形状などにも依存する。通電の条件は先生の指示に従う。</p></details>';
  return `<section class="eb-panel ea-magnet-bridge" aria-labelledby="ea-magnet-bridge-title"><p class="eyebrow">電気と磁力 / 原理をつなぐ</p><h2 id="ea-magnet-bridge-title">${title}</h2><p>${lead}</p><p><strong>予想：</strong>同じ器具で、電流の向きだけを反対にするとどうなるかな？</p><div class="ea-magnet-compare"><details class="ea-magnet-prompt"><summary>モーターの結果を確かめる</summary><p>ここで扱う永久磁石式の単純な直流モーターでは、固定磁石の向きを変えず電源の極性を逆にすると、回転方向が逆になる。</p></details><details class="ea-magnet-prompt"><summary>電磁石の結果を確かめる</summary><p>同じ巻き方・鉄心で電流の向きを逆にすると、N極・S極が入れ替わる。磁極の絶対的な位置は巻き方と電流の向きで決まる。</p></details></div>${advanced}<p class="tiny">実験で確かめるときは、電流の向き以外の条件をそろえる。ここでは回転数や磁力の実測値を示していない。</p><div class="ea-links"><button class="secondary" data-action="book-topic" data-target="${other}">${isMotor?"電磁石":"モーター"}の図鑑へ →</button></div><p class="tiny">参照：<a href="https://solution.mabuchi-motor.com/blog/brushless-vs-brushed-dc-motor" target="_blank" rel="noopener noreferrer">マブチモーター・DCモータのしくみ</a>、<a href="https://r7-kagaku.gakuto-plus.jp/2-3/2-1/" target="_blank" rel="noopener noreferrer">学校図書・コイルと磁界</a>。</p></section>`;
 }
 // Distinguish the ideal capacitor taught in the lab from a real electrolytic structure.
 function capacitorStructure(id){
  if(id!=="capacitor")return "";
  return `<section class="eb-panel" aria-label="コンデンサーの種類と構造"><h2>発展：アルミ電解コンデンサーのしくみ</h2><p>実験では、二つの電極と、その間にある誘電体で電荷を蓄える基本モデルを扱うよ。実際のコンデンサーにはいろいろな種類がある。</p><p>液体の電解質を用いるアルミ電解コンデンサーでは、陽極のアルミ箔にできた極めて薄い酸化皮膜が誘電体になる。電解紙は電解液を保ち、電解液が陰極として働く。陰極箔は外部端子への接続を担う。箔と紙を重ねて巻いた構造にすることで、小さなケースに大きな電極面積を収められる。</p><p class="notice">電解紙と誘電体の酸化皮膜は別のもの。ふつうの有極性のアルミ電解コンデンサーは極性と定格があり、電源を外しても電荷が残ることがある。実物を分解したり端子を短絡したりしないこと。</p><p class="tiny">参考：<a href="https://www.chemi-con.co.jp/faq/detail.php?id=alStructure" target="_blank" rel="noopener noreferrer">日本ケミコン「アルミ電解コンデンサの構造」</a>（一般的な構造の資料。特定の生成画像を実機と照合したものではない。）</p></section>`;
 }
 // Distinguish a leaded LED's package from the actual light-emitting semiconductor.
 function ledStructure(id){
  if(id!=="led")return "";
  return `<section class="eb-panel" aria-label="LEDの種類と構造"><h2>発展：砲弾型LEDのしくみ</h2><p>発光するのは透明樹脂全体ではなく、その中の小さな半導体チップ。一般的なワイヤボンド方式の砲弾型LEDでは、チップをカップ状の金属部分に載せ、細い接続ワイヤで電極につなぐ。透明な封止樹脂は内部を守り、レンズとして光を取り出すはたらきも持つ。</p><p>LEDには表面実装型など別の構造もある。接続ワイヤが光るのではなく、半導体の発光部で光が生まれる。</p><p class="notice">端子の長さや生成画像の見た目だけで極性を決めない。実物は製品の仕様・表示と先生の指示で確認する。裸のLEDには適切な電流制限が必要で、定格外の電源につなげない。分解や強い光の直視はしない。</p><p class="tiny">参考：<a href="https://www.tlt.co.jp/tlt/lighting_design/proposal/led_basics/led_types.htm" target="_blank" rel="noopener noreferrer">東芝ライテック「LEDの種類と構造」</a>・<a href="https://www.hakkenseiko.jp/ledvision_knowledge/led_basic-structure" target="_blank" rel="noopener noreferrer">発研セイコー「LEDの基本構造」</a>（一般的な構造の資料。生成画像の実機照合ではない。）</p></section>`;
 }
 // Open/closed contact comparison: use the same circuit models as the experiment.
 function switchStructure(id){
  if(id!=="switch")return "";
  const rows=[0,1].map(i=>{const z=ComparisonLab.measure("switch",i);return `<section class="cl-side" data-switch-state="${i===0?"open":"closed"}"><h3>${i===0?"開いた状態（切）":"閉じた状態（入）"}</h3>${ComparisonLab.diagram("switch",i,true,z)}<p>${i===0?"接点が離れて通り道が切れている。":"接点が接触して通り道がつながる。"}</p><strong>${z.power>1e-6?"豆電球が光る":"豆電球が光らない"}</strong></section>`;}).join("");
  return `<section class="eb-panel ea-magnet-bridge" aria-label="スイッチの接点と回路"><h2>接点の開閉と電気の通り道</h2><p>ナイフスイッチはレバーの動きで接点をつないだり離したりする。スイッチは電気を作るものではないよ。</p><div class="ea-magnet-compare">${rows}</div><p>閉じたスイッチと閉じた回路は同じではない。電池から豆電球を通って電池に戻る通り道全体がつながっているかを確かめよう。</p><p class="notice">図は学習用の回路モデル。実物は学校指定器具を先生の指示で扱う。家庭用電源に接続したり、実物を分解したりしない。</p><div class="ea-links"><button class="primary" data-action="compare-open" data-target="switch">開閉の比較実験へ →</button><button class="secondary" data-action="worksheet-open" data-target="circuit-switch">授業用ワークシートへ →</button></div><p class="tiny">参考：<a href="https://ac-blog.panasonic.co.jp/ja/control/switch/switch/general/nyumon_switch" target="_blank" rel="noopener noreferrer">パナソニック「スイッチ入門」</a>・<a href="https://www.aratas.com/jp-ja/products/basic-knowledge/switches/basics" target="_blank" rel="noopener noreferrer">Aratas「スイッチの基礎知識」</a>（一般的な接点の説明。生成画像の特定製品との照合ではない。）</p></section>`;
 }
 // Distinguish the visible module surface from its microscopic photovoltaic junction.
 function solarStructure(id){
  if(id!=="solar")return "";
  const values=[25,75].map(sun=>({sun,power:Experiments.solar.calc({sun}).value}));
  return `<section class="eb-panel" aria-label="光電池の原理と構造"><h2>光が電気に変わるしくみ</h2><p>光電池は光のエネルギーを電気エネルギーに変える。電気を蓄える器具とは別のはたらきだよ。</p><div class="ea-magnet-compare"><section class="ea-magnet-prompt"><h3>外から観察できる部分</h3><p>受光面は光を取り込む。結晶シリコン型モジュールでは透明な保護層の内側に太陽電池セルがあり、金属の集電線などを通して電気を取り出す。構造は製品によって違う。</p></section><section class="ea-magnet-prompt"><h3>発展：半導体の中</h3><p>光を吸収すると、半導体の中で動ける電子と正孔が生じる。pn接合の電界でそれらが分けられ、電圧が生じる。外部回路をつなぐと電流を取り出せる。微細な接合部は外観から見分けられない。</p></section></div><h3>光の強さだけを変えると？</h3><p>負荷と温度を同じにした学習用モデルで比べよう。</p><figure class="ea-sheet-visual" aria-label="光の強さと発電電力の比較"><figcaption>発電電力（W）・0〜1 Wの共通の目盛り</figcaption><div class="ea-sheet-bars">${values.map(v=>`<div class="ea-sheet-bar" data-solar-strength="${v.sun}"><strong>${v.sun}%</strong><div class="ea-sheet-bar-track"><span style="width:${v.power*100}%"></span></div><b>${v.power.toFixed(2)} W</b></div>`).join("")}</div><p>100%で1 Wと仮定したモデル。実物の出力は光の角度・温度・負荷などにもよる。</p></figure><div class="ea-links"><button class="primary" data-lesson="6-2">光で発電する実験へ →</button><button class="secondary" data-action="worksheet-open" data-target="lab-solar">授業用ワークシートへ →</button></div><p class="notice">実物を分解したり、太陽を直接見たり、光を集めて器具を過熱したりしない。</p><p class="tiny">参考：<a href="https://unit.aist.go.jp/rp-envene2022/PV/ja/about_pv/principle/principle_3.html" target="_blank" rel="noopener noreferrer">産総研「太陽電池の原理3」</a>・<a href="https://www.sharp.co.jp/sunvista/solar/structure/" target="_blank" rel="noopener noreferrer">シャープ「太陽光発電の仕組み」</a>（一般的な原理資料。生成画像の特定製品との照合ではない。）</p></section>`;
 }
 // A precise, separate 0–500 mA scale. Generated apparatus art is never used to read a value.
 function ammeterReading(index){
  return Number.isInteger(index)&&index>=0&&index<=10?index*50:null;
 }
 function ammeterScale(index){
  const value=ammeterReading(index);if(value===null)return "";
  const xy=(n,r)=>{const a=(-150+n*12)*Math.PI/180;return [150+r*Math.cos(a),126+r*Math.sin(a)].map(v=>Number(v.toFixed(3)))};
  const line=(p,q,attrs)=>`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" ${attrs}/>`;
  const marks=Array.from({length:11},(_,i)=>{const major=i%2===0,p=xy(i,100),q=xy(i,major?88:93),label=xy(i,73);return line(p,q,`data-meter-division="${i}" stroke="#263d48" stroke-width="${major?2:1.4}"`)+(major?`<text x="${label[0]}" y="${label[1]+4}" text-anchor="middle" font-size="12" fill="#263d48">${ammeterReading(i)}</text>`:"")}).join("");
  const tip=xy(index,95);
  return `<svg class="ea-meter-scale" viewBox="0 0 300 150" role="img" aria-label="0から500mAの目盛り。指針は左端から${index}目盛り。" data-meter-index="${index}"><rect x="2" y="2" width="296" height="146" rx="9" fill="#fff" stroke="#a0b8c0"/>${marks}<text x="150" y="99" text-anchor="middle" font-size="15" font-weight="bold" fill="#263d48">mA</text>${line([150,126],tip,'stroke="#a2392e" stroke-width="2.8" stroke-linecap="round" data-meter-needle="true"')}<circle cx="150" cy="126" r="4.5" fill="#263d48"/></svg>`;
 }
 function ammeterStructure(id){
  if(id!=="ammeter")return "";
  const examples=[3,7].map((index,i)=>{const reading=ammeterReading(index);return `<figure class="ea-meter-exercise" data-meter-example="${i}"><figcaption><strong>問題${i+1}：何mAかな？</strong></figcaption>${ammeterScale(index)}<p class="tiny">左端の0から小さい目盛りを${index}つ進んだ位置。</p><details class="ea-magnet-prompt"><summary>答えと読み方</summary><p>1目盛りは50 mA。${index} × 50 ＝ <strong>${reading} mA</strong>（${(reading/1000).toFixed(2)} A）。</p></details></figure>`;}).join("");
  return `<section class="eb-panel" aria-label="電流計のしくみと目盛り"><h2>電流計のしくみと目盛りの読み方</h2><p>電流計は測りたい経路の途中に直列に入れる。そこを流れる電流を測るためだよ。内部抵抗は小さくして、回路への影響をできるだけ小さくする。</p><p>発展：直流の可動コイル形では、磁界の中のコイルに電流が流れると指針を動かす力が生まれる。実際の計器には別の方式もある。</p><h3>正確な目盛りで練習しよう</h3><p>0〜500 mAを10等分した学習用の目盛り。100 mAの間に小さい目盛りが1本あるので、1目盛りは50 mA。原画の目盛りとは別の正確な練習図だよ。</p><div class="ea-magnet-compare">${examples}</div><p>1 A＝1000 mA。目盛りを読むときは、選んだ測定範囲と1目盛りの値を確認し、指針を正面から見る。</p><div class="ea-links"><button class="primary" data-lesson="4-5">回路の途中で電流を測る実験へ →</button><button class="secondary" data-lesson="m-2">中学：電流計の実験へ →</button><button class="secondary" data-action="book-topic" data-target="voltmeter">電圧計との違いを学ぶ →</button></div><p class="notice">電流計を電源の両端に直接つないだり、測定する部品に並列につないだりしない。実物は電源を切って先生が測定範囲・端子・極性を確認する。家庭用電源は測定しない。</p><p class="tiny">参考：<a href="https://r7-kagaku.gakuto-plus.jp/2-3/2-2/2p248/" target="_blank" rel="noopener noreferrer">学校図書「電流計の使い方」</a>・<a href="https://www.jeea.or.jp/course/contents/12117/" target="_blank" rel="noopener noreferrer">日本電気技術者協会「アナログ計器の種類・構造・動作原理」</a>（生成画像の実機照合ではない。）</p></section>`;
 }
 // Uniform 0–3 V exercise; generated meter art has no readable calibration.
 function voltmeterReading(index){
  return Number.isInteger(index)&&index>=0&&index<=15?index/5:null;
 }
 function voltmeterScale(index){
  const value=voltmeterReading(index);if(value===null)return "";
  const xy=(n,r)=>{const a=(-150+n*8)*Math.PI/180;return [150+r*Math.cos(a),126+r*Math.sin(a)].map(v=>Number(v.toFixed(3)))};
  const line=(p,q,attrs)=>`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" ${attrs}/>`;
  const marks=Array.from({length:16},(_,i)=>{const major=i%5===0,p=xy(i,100),q=xy(i,major?86:93),label=xy(i,73);return line(p,q,`data-meter-division="${i}" stroke="#263d48" stroke-width="${major?2:1.4}"`)+(major?`<text x="${label[0]}" y="${label[1]+4}" text-anchor="middle" font-size="12" fill="#263d48">${voltmeterReading(i)}</text>`:"")}).join("");
  return `<svg class="ea-meter-scale" viewBox="0 0 300 150" role="img" aria-label="0から3Vの目盛り。指針は左端から${index}目盛り。" data-meter-index="${index}"><rect x="2" y="2" width="296" height="146" rx="9" fill="#fff" stroke="#a0b8c0"/>${marks}<text x="150" y="99" text-anchor="middle" font-size="15" font-weight="bold" fill="#263d48">V</text>${line([150,126],xy(index,95),'stroke="#a2392e" stroke-width="2.8" stroke-linecap="round" data-meter-needle="true"')}<circle cx="150" cy="126" r="4.5" fill="#263d48"/></svg>`;
 }
 // Identical source/resistor and existing DC solver; only the correct meter connection changes.
 function meterComparisonModel(kind){
  if(!["ammeter","voltmeter"].includes(kind))return null;
  const isA=kind==="ammeter",parts=[{id:"b",type:"battery",value:3},{id:"r",type:"resistor",value:20},{id:"meter",type:kind,value:0}];
  const wires=isA?[["b:a","r:a"],["r:b","meter:a"],["meter:b","b:b"]]:[["b:a","r:a"],["r:b","b:b"],["r:a","meter:a"],["r:b","meter:b"]];
  const solved=Circuit.solve(parts,wires),meter=solved.results.meter,load=solved.results.r;
  return {kind,parts,wires,warning:solved.warning,loadCurrent:Math.abs(load.current),loadVoltage:Math.abs(load.voltage),meterCurrent:Math.abs(meter.current),meterVoltage:Math.abs(meter.voltage),reading:Math.abs(isA?meter.current:meter.voltage),unit:isA?"A":"V"};
 }
 function meterComparison(id){
  if(!["ammeter","voltmeter"].includes(id))return "";
  const cases=["ammeter","voltmeter"].map(kind=>{const z=meterComparisonModel(kind),isA=kind==="ammeter";return `<section class="ea-meter-exercise" data-meter-comparison="${kind}"><h3>${isA?"電流計：直列":"電圧計：並列"}</h3>${DenkiVisual.bookArt(get(kind))}<p>${isA?"抵抗器を通る電流と同じ電流を測る。":"抵抗器の両端の電圧を測る。"}</p><p><strong>モデルの指示値：${z.reading.toFixed(3)} ${z.unit}</strong></p><p class="tiny">${isA?"抵抗器の電流":"抵抗器の電圧"}：${(isA?z.loadCurrent:z.loadVoltage).toFixed(3)} ${z.unit}</p></section>`;}).join("");
  return `<section class="eb-panel" aria-label="電流計と電圧計の比較"><h2>電流計と電圧計の違い</h2><p>同じ3 Vの電源モデルと20 Ωの抵抗器に、それぞれの計器を正しくつないで比べる。電流と電圧は別の量なので、数字の大きさをそのまま比べるものではない。</p><div class="ea-magnet-compare">${cases}</div><p class="tiny">電源・計器の内部抵抗を含む既存の簡易回路モデルの計算値。実物の定格・表示値を保証するものではない。</p><p class="notice">実物では先生の指示と器具の定格に従う。特に電流計を電源や測定対象の両端へ直接つながない。家庭用電源を測定しない。</p></section>`;
 }
 function voltmeterStructure(id){
  if(id!=="voltmeter")return "";
  const examples=[6,12].map((index,i)=>{const reading=voltmeterReading(index);return `<figure class="ea-meter-exercise" data-meter-example="${i}"><figcaption><strong>問題${i+1}：何Vかな？</strong></figcaption>${voltmeterScale(index)}<details class="ea-magnet-prompt"><summary>答えと読み方</summary><p>1目盛りは0.2 V。${index} × 0.2 ＝ <strong>${reading.toFixed(1)} V</strong>。</p></details></figure>`;}).join("");
  return `<section class="eb-panel" aria-label="電圧計のしくみと目盛り"><h2>電圧計のしくみと目盛りの読み方</h2><p>電圧計は調べたい部品の両端に並列につなぐ。二点間の電圧を測るためだよ。内部抵抗は大きくして、計器に流れる電流を小さくする。</p><p>発展：可動コイル形の直流電圧計は、計器に流れる小さな電流から電圧を指示する方式の一つ。実際の計器には他の方式もある。</p><h3>正確な目盛りで練習しよう</h3><p>この練習図では0〜3 Vを15等分する。1 Vの間は5等分なので、1目盛りは0.2 V。生成画像の目盛りではなく、学習用の正確な図だよ。</p><div class="ea-magnet-compare">${examples}</div><p>実物では使用する測定範囲と最小目盛りを確認し、指針を正面から読む。</p><div class="ea-links"><button class="primary" data-lesson="m-3">抵抗器の両端の電圧を測る実験へ →</button><button class="secondary" data-action="book-topic" data-target="ammeter">電流計との違いを学ぶ →</button></div><p class="notice">電圧計は直列につながない。実物では電源を切った状態で先生が測定範囲・端子・極性を確認する。家庭用電源は測定しない。</p><p class="tiny">参考：<a href="https://r7-kagaku.gakuto-plus.jp/2-3/1-1/2p249/" target="_blank" rel="noopener noreferrer">学校図書「電圧計の使い方」</a>・<a href="https://www.jeea.or.jp/course/contents/12117/" target="_blank" rel="noopener noreferrer">日本電気技術者協会「アナログ計器の種類・構造・動作原理」</a>（生成画像の実機照合ではない。）</p></section>`;
 }
 // Signed current from the existing DC model, not a new calibrated galvanometer model.
 function galvanometerModel(state){
  if(!["off","forward","reverse"].includes(state))return null;
  const parts=[{id:"b",type:"battery",value:1.5},{id:"m",type:"motor",value:8},{id:"s",type:"switch",value:0,closed:state!=="off"},{id:"g",type:"ammeter",value:0}];
  const wires=[["b:a","s:a"],["s:b","m:a"],["m:b","g:a"],["g:b","b:b"]].map(pair=>state==="reverse"?pair.map(k=>k==="b:a"?"b:b":k==="b:b"?"b:a":k):pair);
  const result=Circuit.solve(parts,wires),current=result.results.g.current;
  return {state,parts,wires,current,warning:result.warning,direction:Math.abs(current)<1e-6?"center":current>0?"right":"left"};
 }
 function galvanometerScale(state){
  const z=galvanometerModel(state);if(!z)return "";
  // The drawing shows signed direction only. No calibration/real-life sensitivity is claimed.
  const xy=(a,r)=>[150+r*Math.cos(a*Math.PI/180),126+r*Math.sin(a*Math.PI/180)].map(v=>Number(v.toFixed(3)));
  const needleAngle=-90+Math.max(-1,Math.min(1,z.current/.25))*60;
  const tip=xy(needleAngle,95);
  const direction=z.direction==="center"?"中央":z.direction==="right"?"右":"左";
  const marks=Array.from({length:11},(_,i)=>{const p=xy(-150+i*12,100),q=xy(-150+i*12,i===5?84:91);return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" data-galv-division="${i}" stroke="#263d48" stroke-width="${i===5?2.4:1.4}"/>`;}).join("");
  return `<svg class="ea-meter-scale" viewBox="0 0 300 150" role="img" aria-label="検流計の指針は${direction}" data-galv-state="${state}" data-galv-direction="${z.direction}"><rect x="2" y="2" width="296" height="146" rx="9" fill="#fff" stroke="#a0b8c0"/>${marks}<text x="150" y="54" text-anchor="middle" font-size="14" fill="#263d48">0</text><text x="59" y="85" font-size="12" fill="#263d48">左</text><text x="227" y="85" font-size="12" fill="#263d48">右</text><line x1="150" y1="126" x2="${tip[0]}" y2="${tip[1]}" stroke="#a2392e" stroke-width="2.8" stroke-linecap="round" data-galv-needle="true"/><circle cx="150" cy="126" r="4.5" fill="#263d48"/></svg>`;
 }
 function galvanometerStructure(id){
  if(id!=="galvanometer")return "";
  const labels={off:["切（電流なし）","針は中央にある。"],forward:["入（電池の向きA）","このモデルでは針は右に振れる。"],reverse:["入（電池の向きB）","電流の向きが逆になり、針は左に振れる。"]};
  const cases=["off","forward","reverse"].map(state=>{const [label,answer]=labels[state];return `<figure class="ea-meter-exercise" data-galv-case="${state}"><figcaption><strong>${label}</strong></figcaption><details class="ea-magnet-prompt"><summary>針の振れ方を確かめる</summary>${galvanometerScale(state)}<p>${answer}</p></details></figure>`;}).join("");
  return `<section class="eb-panel" aria-label="検流計と電流の向き"><h2>電流の向きと針の振れ</h2><p>中央ゼロ型の簡易検流計は、針の振れで電流の有無や向きが分かる。測りたい経路の途中に直列に入れるよ。</p><p>同じ乾電池・モーター・検流計を含む仮想回路で、スイッチの開閉と電池の向きだけを変える。まず針がどちらに動くか予想しよう。</p><div class="ea-magnet-compare">${cases}</div><p>電流がないときは中央。電流の向きが反対になると、針の振れも反対になる。実物での振れ方は器具の端子・方式に依存するので、先生と確認する。</p><p class="tiny">既存の電流計モデルを代用した方向比較。図の目盛りは相対的な表示であり、実物の感度・測定範囲や校正を示さない。</p><div class="ea-links"><button class="primary" data-lesson="4-4">モーターの回る向きを調べる →</button><button class="secondary" data-lesson="5-3">電磁石の極を調べる →</button><button class="secondary" data-action="worksheet-open" data-target="board-motor">授業用ワークシートへ →</button><button class="secondary" data-action="book-topic" data-target="ammeter">電流計の図鑑へ →</button></div><p class="notice">実物は先生指定の器具・測定範囲で使用する。乾電池と検流計だけを直接つないだり、家庭用電源を測定したりしない。配線変更前には通電を止める。</p><p class="tiny">参考：<a href="https://www.rika.com/web-app/picco-web-detail" target="_blank" rel="noopener noreferrer">ナリカ「PICCO-WEB」</a>・<a href="https://www.shinko-keirin.co.jp/keirinkan/rika/jikken/pdf/4_001.pdf" target="_blank" rel="noopener noreferrer">啓林館「検流計の使い方」</a>（一般的な使い方の資料。画像の実機照合ではない。）</p></section>`;
 }
 // Horizontal field superposition model: north is magnetic north, not geographic true north.
 function compassField(state,ratio=1){
  if(!["off","forward","reverse"].includes(state)||typeof ratio!=="number"||!Number.isFinite(ratio)||ratio<0||ratio>3)return null;
  const earthNorth=1,coilEast=state==="off"?0:state==="forward"?ratio:-ratio;
  const angle=Math.atan2(coilEast,earthNorth)*180/Math.PI;
  return {state,earthNorth,coilEast,angle,magnitude:Math.hypot(earthNorth,coilEast)};
 }
 function compassFieldDiagram(state,ratio=1){
  const z=compassField(state,ratio);if(!z)return "";
  const cx=120,cy=86,deg=Number(z.angle.toFixed(6)),rad=deg*Math.PI/180;
  const label=(dist)=>[cx+dist*Math.sin(rad),cy-dist*Math.cos(rad)].map(v=>Number(v.toFixed(3)));
  const n=label(47),s=label(-47),side=z.coilEast>0?"右":z.coilEast<0?"左":"なし";
  const arrow=(x1,y1,x2,y2,color)=>{const a=Math.atan2(y2-y1,x2-x1),p=[x2-7*Math.cos(a-.5),y2-7*Math.sin(a-.5)],q=[x2-7*Math.cos(a+.5),y2-7*Math.sin(a+.5)];return `<path d="M${x1} ${y1}L${x2} ${y2}M${p[0]} ${p[1]}L${x2} ${y2}L${q[0]} ${q[1]}" stroke="${color}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;};
  return `<svg class="ea-meter-scale ea-compass-field" viewBox="0 0 240 196" role="img" aria-label="地磁気の水平方向を上とする。磁針のN側は磁北から${Math.abs(deg).toFixed(1)}度${deg>0?"右":deg<0?"左":"、磁北方向"}。" data-compass-state="${state}" data-compass-angle="${deg}"><rect x="2" y="2" width="236" height="192" rx="9" fill="#fff" stroke="#a0b8c0"/><circle cx="120" cy="86" r="61" fill="#f5f9fa" stroke="#67818a" stroke-width="1.5"/><path d="M120 26V146M60 86H180" stroke="#bac9ce" stroke-dasharray="3 3"/><text x="120" y="18" text-anchor="middle" font-size="12" fill="#263d48">磁北</text><g transform="rotate(${deg} 120 86)" data-compass-needle="true"><path d="M120 47L110 86H130Z" fill="#b7463b" stroke="#263d48"/><path d="M120 125L110 86H130Z" fill="#fff" stroke="#263d48"/></g><circle cx="120" cy="86" r="3" fill="#263d48"/><text x="${n[0]}" y="${n[1]+4}" text-anchor="middle" font-size="13" font-weight="bold" fill="#263d48">N</text><text x="${s[0]}" y="${s[1]+4}" text-anchor="middle" font-size="13" fill="#263d48">S</text><g font-size="11" fill="#263d48"><text x="14" y="161">地磁気（水平）</text><text x="14" y="182">コイルの磁界</text></g>${arrow(170,164,170,150,"#263d48")}${z.coilEast===0?'<text x="170" y="183" text-anchor="middle" font-size="11" fill="#263d48">なし</text>':arrow(170,179,170+Math.sign(z.coilEast)*28,179,"#286278")}<text x="224" y="182" text-anchor="end" font-size="10" fill="#263d48">${side==="なし"?"":side}</text></svg>`;
 }
 function compassStructure(id){
  if(id!=="compass")return "";
  const labels={off:["切（電流なし）","磁針のN側は磁北を向く。"],forward:["入（電流の向きA）","地磁気とコイルの磁界が重なり、N側は右に傾く。"],reverse:["入（電流の向きB）","コイルの磁界が反対向きになり、N側は左に傾く。"]};
  const cards=["off","forward","reverse"].map(state=>{const [label,answer]=labels[state];return `<figure class="ea-meter-exercise" data-compass-case="${state}"><figcaption><strong>${label}</strong></figcaption><details class="ea-magnet-prompt"><summary>磁針の向きを確かめる</summary>${compassFieldDiagram(state)}<p>${answer}</p></details></figure>`;}).join("");
  return `<section class="eb-panel" aria-label="方位磁針と合成磁界"><h2>方位磁針はなぜ向きを変える？</h2><p>方位磁針のN側は、その場所の磁界の水平方向に沿う。近くに電流や磁石がないときは地球の磁界によって磁北を示す。磁北は地図の真北と一致するとは限らない。</p><p>この学習例では地磁気の水平成分を上、コイルの磁界をそれに直角な左右とする。通電時の二つの磁界の大きさを同じと仮定し、電流の向きだけを変える。まず磁針の向きを予想しよう。</p><div class="ea-magnet-compare">${cards}</div><p><strong>大切なこと：</strong>電流を逆にするとコイルの磁界は逆になる。しかし地磁気は変わらないので、磁針が必ず180度反転するとは限らない。</p><p class="tiny">この例は二つの水平な磁界の合成を表す相対モデル。45度は同じ強さ・直角という仮定から求めた例であり、実際の角度は器具の配置・電流・地磁気などで変わる。実物の校正や配線指示ではない。</p><div class="ea-links"><button class="primary" data-lesson="5-3">電磁石の極を調べる実験へ →</button><button class="secondary" data-lesson="m-7">電流と磁界の実験へ →</button><button class="secondary" data-action="worksheet-open" data-target="board-poles">小5のワークシートへ →</button><button class="secondary" data-action="book-topic" data-target="electromagnet">電磁石の図鑑へ →</button></div><p class="notice">実物は先生が指定した器具で、磁針を水平に置いて観察する。強い磁石や家庭用電源を使わない。コイルは発熱に注意し、配線を変える前に通電を止める。</p><p class="tiny">参考：<a href="https://r7-kagaku.gakuto-plus.jp/2-r/" target="_blank" rel="noopener noreferrer">学校図書「どうする，地磁気」</a>・<a href="https://r7-kagaku.gakuto-plus.jp/2-3/2-1/" target="_blank" rel="noopener noreferrer">学校図書「コイルと磁界」</a>・<a href="https://maps.gsi.go.jp/help/intro/school/houijihoku.html" target="_blank" rel="noopener noreferrer">国土地理院「方位や磁北を知る」</a>（一般的な原理の資料。生成画像の実機照合ではない。）</p></section>`;
 }
 // Use the same grade-5 experiment models for one-condition-at-a-time comparisons.
 function coilComparison(kind){
  if(kind!=="turns"&&kind!=="current")return null;
  const turns=kind==="turns",inputs=turns?[40,120]:[.2,.8],max=100;
  const cases=inputs.map(input=>{
   const value=turns?Experiments.coil.calc({n:input}).value:Experiments.coilCurrent.calc({i:input}).value;
   return {turns:turns?input:100,current:turns?.5:input,value,width:value/max*100};
  });
  return {kind,max,cases};
 }
 function coilStructure(id){
  if(!["coil","electromagnet"].includes(id))return "";
  const groups=[["turns","巻き数だけを変える","電流0.5 A・同じ形・鉄心などの条件を固定。","5-1"],["current","電流だけを変える","巻き数100回・同じ形・鉄心などの条件を固定。","5-2"]];
  const sections=groups.map(([kind,title,fixed,lesson])=>{
   const model=coilComparison(kind),cases=model.cases;
   return `<section class="ea-meter-exercise" data-coil-comparison="${kind}"><h3>${title}</h3><p>${fixed}</p><p><strong>A：</strong>${cases[0].turns}回・${cases[0].current.toFixed(1)} A　<strong>B：</strong>${cases[1].turns}回・${cases[1].current.toFixed(1)} A</p><details class="ea-magnet-prompt"><summary>予想してから結果を確かめる</summary><figure class="ea-sheet-visual" aria-label="磁力の目安の比較"><figcaption>磁力の目安（相対値）・共通の目盛り0〜100</figcaption><div class="ea-sheet-bars">${cases.map((c,i)=>`<div class="ea-sheet-bar" data-coil-case="${i}"><strong>${i===0?"A":"B"}</strong><div class="ea-sheet-bar-track"><span style="width:${c.width}%"></span></div><b>${c.value}</b></div>`).join("")}</div></figure><p>このモデルではBの方が磁力の目安が大きい。調べたい条件以外をそろえることが大切だよ。</p></details><div class="ea-links"><button class="primary" data-lesson="${lesson}">自分で条件を変えて実験 →</button></div></section>`;
  }).join("");
  const other=id==="coil"?"electromagnet":"coil";
  return `<section class="eb-panel" aria-label="コイルと電磁石の条件比較"><h2>コイルと電磁石の磁力を比べよう</h2><p>鉄心がない空芯コイルでも、電流を流すと磁界ができる。鉄心を入れた電磁石では、鉄心が磁化されることで磁界が強まる場合がある。</p><p>電磁石の強さに関係する条件を一つずつ変えて調べよう。巻き数と電流を同時に変えると、どちらが原因か分かりにくい。</p><div class="ea-magnet-compare">${sections}</div><p class="tiny">数値は既存の学習モデル（巻き数×電流）による相対的な目安。磁束密度や吸引力の実測値ではない。実物ではコイルの長さ、鉄心、抵抗、温度、磁気飽和なども影響する。同じ電圧にしても巻き数を変えると電流が変わる場合がある。</p><p class="notice">図中の電流値は仮想モデルの条件で、実物への通電指示ではない。先生指定の器具・電源・通電時間を守り、配線変更前に電源を切る。熱くなった部品に触れない。</p><div class="ea-links"><button class="secondary" data-action="worksheet-open" data-target="lab-coil">巻き数のワークシート →</button><button class="secondary" data-action="worksheet-open" data-target="lab-coil-current">電流のワークシート →</button><button class="secondary" data-action="book-topic" data-target="${other}">${other==="coil"?"コイル":"電磁石"}の図鑑へ →</button></div><p class="tiny">参考：<a href="https://www.nier.go.jp/edsc/edp/data/zenkokugakuryoku/kyoka_archive/surveys/2025/elementary/science/major-questions/2/questions/3/" target="_blank" rel="noopener noreferrer">国立教育政策研究所・令和7年度小学校理科［2］(3)</a>（巻き数と電流の条件制御に関する出題趣旨。生成画像の実機照合ではない。）</p></section>`;
 }
 // Four-band practice: separate exact color-code values from generated artwork.
 const resistorColors=[
  ["黒","#252b30"],["茶","#754522"],["赤","#be3838"],["橙","#dc751b"],["黄","#e6c841"],["緑","#397748"],["青","#2867ad"],["紫","#7952a5"],["灰","#858a90"],["白","#fffdf7"],["金","#bc9439"],["銀","#b9c1c8"]
 ];
 function resistorCode(bands){
  if(!Array.isArray(bands)||bands.length!==4||bands.some(x=>typeof x!=="string"))return null;
  const [a,b,m,t]=bands.map(name=>resistorColors.findIndex(c=>c[0]===name));
  const exponent=m>=0&&m<=7?m:m===10?-1:m===11?-2:null;
  const tolerance=({1:1,2:2,10:5,11:10})[t];
  if(a<1||a>9||b<0||b>9||exponent===null||tolerance===undefined)return null;
  const digits=a*10+b,ohms=Number((digits*Math.pow(10,exponent)).toPrecision(12));
  return {digits,exponent,ohms,tolerance,min:Number((ohms*(1-tolerance/100)).toPrecision(12)),max:Number((ohms*(1+tolerance/100)).toPrecision(12))};
 }
 function resistorCodeDiagram(bands){
  if(!resistorCode(bands))return "";
  const x=[90,123,156,213],width=14;
  return `<svg class="ea-meter-scale" viewBox="0 0 300 106" role="img" aria-label="4本色帯の模式図、左から${esc(bands.join("・"))}"><path d="M5 42H295" stroke="#75848a" stroke-width="5"/><rect x="61" y="20" width="178" height="44" rx="14" fill="#eddfbe" stroke="#927d59"/>${bands.map((name,i)=>`<rect x="${x[i]}" y="21" width="${width}" height="42" rx="2" fill="${resistorColors.find(c=>c[0]===name)[1]}" stroke="#263d48" stroke-width=".8" data-resistor-band="${i}"/><text x="${x[i]+width/2}" y="79" text-anchor="middle" font-size="13" fill="#263d48">${esc(name)}</text><text x="${x[i]+width/2}" y="96" text-anchor="middle" font-size="11" fill="#263d48">${i+1}</text>`).join("")}</svg>`;
 }
 function resistorCurrentComparison(){
  const voltage=3,values=[1000,2000],maxMilliamp=3;
  return {voltage,maxMilliamp,cases:values.map(ohms=>{const milliamp=voltage/ohms*1000;return {ohms,milliamp,width:milliamp/maxMilliamp*100}})};
 }
 function resistorStructure(id){
  if(id!=="resistor")return "";
  const questions=[["茶","黒","赤","金"],["赤","赤","茶","金"],["黄","紫","赤","金"]];
  const practice=questions.map((bands,i)=>{const z=resistorCode(bands);return `<figure class="ea-meter-exercise" data-resistor-question="${i}"><figcaption><strong>問題${i+1}：何Ωかな？</strong></figcaption>${resistorCodeDiagram(bands)}<details class="ea-magnet-prompt"><summary>答えと読み方</summary><p>${z.digits} × 10<sup>${z.exponent}</sup> ＝ <strong>${z.ohms} Ω</strong>、許容差±${z.tolerance}%（${z.min}〜${z.max} Ω）。</p></details></figure>`;}).join("");
  const m=resistorCurrentComparison();
  return `<section class="eb-panel" aria-label="抵抗器の色帯と電流"><h2>抵抗値を読み取ろう</h2><p>4本色帯の抵抗器では、1・2本目が有効数字、3本目が倍率、4本目が許容差を表す。色だけに頼らず、色の名前と順番も確認しよう。実物には5本色帯など、別の表示方法もある。</p><details class="ea-magnet-prompt"><summary>色と数字の対応表を開く</summary><p>有効数字：${resistorColors.slice(0,10).map((c,i)=>c[0]+" "+i).join(" ／ ")}</p><p>倍率：この練習では黒〜紫（10の0〜7乗）、金（0.1倍）、銀（0.01倍）。許容差：茶±1%、赤±2%、金±5%、銀±10%。</p></details><p>金の帯を最後とする例で、抵抗値と許容差を予想してから答えを開こう。</p><div class="ea-magnet-compare">${practice}</div><p>1 kΩ＝1000 Ω。許容差は公称値に対して許される抵抗値の範囲。実際の測定値は温度などにも影響される。</p><h3>抵抗が2倍になったら電流は？</h3><p>抵抗器の両端の電圧を3 Vに固定した理想抵抗の学習モデル。</p><details class="ea-magnet-prompt"><summary>予想してから結果を確かめる</summary><figure class="ea-sheet-visual" aria-label="同じ端子電圧での電流比較"><figcaption>電流（mA）・共通目盛り0〜3 mA</figcaption><div class="ea-sheet-bars">${m.cases.map(c=>`<div class="ea-sheet-bar"><strong>${c.ohms/1000} kΩ</strong><div class="ea-sheet-bar-track"><span style="width:${c.width}%"></span></div><b>${c.milliamp} mA</b></div>`).join("")}</div></figure><p>I＝V÷R。抵抗が2倍、端子電圧が同じなら、電流は半分になる。実際の電源には内部抵抗があり、既存の比較実験ではその影響も含める。</p></details><div class="ea-links"><button class="primary" data-action="compare-open" data-target="resistance">抵抗値を変えて比較する →</button><button class="secondary" data-lesson="m-1">抵抗の実験へ →</button><button class="secondary" data-action="book-topic" data-target="ohm">オームの法則の図鑑へ →</button></div><p class="notice">図は学習用。抵抗器には定格電力などの制限がある。実物は先生指定の器具・条件で扱い、家庭用電源につながない。生成画像の色帯だけから実物の抵抗値や定格を判断しない。</p><p class="tiny">参考：<a href="https://www.koaglobal.com/product/library/resistor/marking" target="_blank" rel="noopener noreferrer">KOA「抵抗器の表記」</a>（4本線の表示方法と色の対応。画像の実機照合ではない。）</p></section>`;
 }
 // Reuse the grade-3 binary conductor model, keeping the source, lamp and rest of the circuit identical.
 function wireContactModel(state){
  if(!["metal","cover"].includes(state))return null;
  const parts=[{id:"b",type:"battery",value:1.5},{id:"l",type:"bulb",value:10},{id:"m",type:"conductor",value:state==="metal"?1:0}];
  const wires=[["b:a","l:a"],["l:b","m:a"],["m:b","b:b"]];
  const z=Circuit.solve(parts,wires),current=Math.abs(z.results.l.current),lit=current>.003;
  return {state,parts,wires,current,lit,warning:z.warning};
 }
 function wireContactDiagram(state){
  const z=wireContactModel(state);if(!z)return "";
  const isMetal=state==="metal",contact=isMetal?"接触がつながる":"接触が切れる";
  return `<svg class="ea-meter-scale" viewBox="0 0 300 152" role="img" aria-label="仮想回路。金属芯または被覆への接触。${z.lit?"豆電球が光る":"豆電球が光らない"}" data-wire-state="${state}" data-wire-lit="${z.lit}"><rect x="2" y="2" width="296" height="148" rx="9" fill="#fff" stroke="#a0b8c0"/><g fill="none" stroke="#263d48" stroke-width="2.6" stroke-linecap="round"><path d="M26 40H132M168 40H274V111H174M126 111H26V40"/><path d="M126 111H137M137 98V124M157 103V119M157 111H174"/><circle cx="150" cy="40" r="18" fill="${z.lit?"#ffe292":"#fff"}"/><path d="M138 28L162 52M162 28L138 52"/></g>${z.lit?'<g stroke="#b98b27" stroke-width="2"><path d="M150 11V17M121 17L126 22M179 17L174 22"/></g>':""}<rect x="258" y="62" width="32" height="31" rx="4" fill="#fff"/><g stroke="#263d48" stroke-width="2.5" fill="none"><path d="M274 40V65M274 91V111"/><circle cx="274" cy="65" r="2.5" fill="#263d48"/><circle cx="274" cy="91" r="2.5" fill="#263d48"/>${isMetal?'<path d="M274 65V91"/>':'<path d="M274 65L262 86"/>'}</g><g fill="#263d48" font-size="12" text-anchor="middle"><text x="150" y="79">${z.lit?"光る":"光らない"}</text><text x="150" y="143">乾電池</text><text x="210" y="91">${contact}</text></g></svg>`;
 }
 function wireStructure(id){
  if(!["wire","materials"].includes(id))return "";
  const cases=[["metal","A：金属の芯","両方の接点が金属の芯とつながっている。"],["cover","B：外側の被覆","一方の接点が乾いた絶縁被覆だけに触れている。"]];
  const cards=cases.map(([state,title,condition])=>`<figure class="ea-meter-exercise" data-wire-case="${state}"><figcaption><strong>${title}</strong></figcaption><p>${condition}</p><details class="ea-magnet-prompt"><summary>予想してから結果を確かめる</summary>${wireContactDiagram(state)}<p>${state==="metal"?"金属の芯を通る経路がつながり、この回路では豆電球が光る。":"被覆に触れているだけでは金属の芯に電気の通り道がつながらず、この回路では豆電球が光らない。"}</p></details></figure>`).join("");
  const other=id==="wire"?"materials":"wire";
  return `<section class="eb-panel" aria-label="導線の芯と絶縁被覆"><h2>導線のどこを電気が通るの？</h2><p>被覆付き導線は、電気を通しやすい金属の芯を、電気を通しにくい絶縁材で覆ったもの。何本かの細い線をより合わせた芯もある。被覆は、別の導線などと意図せず接触することを防ぐ。</p><h3>触れる場所だけを変えて比べよう</h3><p>同じ乾電池・豆電球・それ以外の回路で、調べる接点が金属芯とつながっているかを変える仮想実験だよ。</p><div class="ea-magnet-compare">${cards}</div><p><strong>大切なこと：</strong>金属の芯があっても、接点に絶縁材があると回路がつながらない場合がある。乾いた被覆はこの低電圧の学習モデルでは電流を通さない。実物の絶縁性能は材質・厚さ・劣化・湿り気などによって異なる。</p><p class="tiny">既存の導体・絶縁体の二値モデルで計算した結果。回路図は接触が成立したかを示す模式図で、実物の配線・加工手順ではない。</p><div class="ea-links"><button class="primary" data-lesson="3-4">金属を調べる実験へ →</button><button class="secondary" data-lesson="3-5">電気を通さないものの実験へ →</button><button class="secondary" data-action="worksheet-open" data-target="board-material">小3のワークシートへ →</button><button class="secondary" data-action="book-topic" data-target="${other}">${other==="wire"?"導線":"導体と絶縁体"}の図鑑へ →</button></div><p class="notice">実物は先生が用意した安全な試料と低電圧器具だけを扱う。被覆を自分で切ったり、電線を加工したり、人体・液体・家庭用電源を試料にしたりしない。</p><p class="tiny">参考：<a href="https://www.ele-system.co.jp/tech_wire_basic.html" target="_blank" rel="noopener noreferrer">イー・エス製作所「電線の基本構造」</a>・<a href="https://wich.co.jp/rika/yogo/dosen/" target="_blank" rel="noopener noreferrer">うごく理科室「導線」</a>（一般的な構造・学習資料。画像の実機照合ではない。）</p></section>`;
 }
 // Compare three source configurations using the same existing ComparisonLab circuits and solver.
 function cellWiringModel(){
  const cases=[{id:"single",title:"A：乾電池1個",scene:"cell-count",choice:0,emf:1.5},{id:"series",title:"B：2個の直列つなぎ",scene:"cell-connection",choice:0,emf:3},{id:"parallel",title:"C：2個の並列つなぎ",scene:"cell-connection",choice:1,emf:1.5}].map(c=>({...c,...ComparisonLab.measure(c.scene,c.choice)}));
  const max=Math.max(...cases.map(c=>c.power));return cases.map(c=>({...c,width:100*c.power/max}));
 }
 function cellWiringStructure(id){
  if(!["battery","cell-wiring"].includes(id))return "";
  const cases=cellWiringModel(),fmt=n=>n.toFixed(3);
  const cards=cases.map(c=>`<figure class="ea-meter-exercise" data-cell-case="${c.id}"><figcaption><strong>${c.title}</strong></figcaption>${ComparisonLab.diagram(c.scene,c.choice)}<p class="tiny">同じ種類の乾電池・同じ豆電球の仮想回路</p></figure>`).join("");
  const rows=cases.map(c=>`<div class="ea-sheet-bar-row" data-cell-result="${c.id}"><strong>${c.title}</strong><div class="ea-sheet-bar-track" aria-hidden="true"><span style="width:${c.width}%"></span></div><span>電力 ${fmt(c.power)} W</span><p class="tiny">電流 ${fmt(c.current)} A ／ 豆電球の両端 ${fmt(c.voltage)} V</p></div>`).join("");
  const other=id==="battery"?"cell-wiring":"battery";
  return `<section class="eb-panel" aria-label="乾電池の数とつなぎ方の比較"><h2>同じ豆電球で、電池の数とつなぎ方をくらべよう</h2><p>次の3つは、同じ種類の乾電池（1個1.5 V）と同じ豆電球を使った仮想回路だよ。</p><div class="ea-magnet-compare">${cards}</div><h3>予想してみよう</h3><p>① AとB：電池の数だけを1個から2個の直列に変えると、どちらが明るいかな？</p><p>② BとC：電池の数を2個のまま、つなぎ方だけを変えると、どちらが明るいかな？</p><details class="ea-magnet-prompt" data-cell-reveal><summary>予想してからモデルの結果を確かめる</summary><h3>結果：豆電球の電力（明るさの目安）</h3><div class="ea-sheet-bars">${rows}</div><p class="tiny">棒は同じ0から最大値までの尺度。数値は小数第3位まで。</p><p><strong>① BはAより大きい。</strong> 同じ向きの直列つなぎでは電池2個の起電力（電流を流していないときの理想化した電圧）が加わる。</p><p><strong>② BはCより大きい。</strong> 同じ電池を同じ極同士で並列につなぐモデルでは、起電力は1個分。CはAに近い値になる。</p><details class="ea-magnet-prompt"><summary>発展：AとCの値が少し違うのはなぜ？</summary><p>このモデルは電池1個あたり0.15 Ωの内部抵抗を含む。並列2個では等価内部抵抗が0.075 Ωになり、同じ負荷で電圧降下が小さくなる。起電力はAとCが1.5 V、Bが3 V。表の豆電球両端の電圧は通電中の計算値なので起電力とは別だよ。</p></details><p class="tiny">10 Ωの固定抵抗で豆電球を近似した既存回路計算の結果。実物の明るさ・温度・寿命・電池の持ち時間を予測するものではない。</p></details><div class="ea-links"><button class="primary" data-action="compare-open" data-target="cell-connection">直列と並列の比較実験へ →</button><button class="secondary" data-action="compare-open" data-target="cell-count">電池の数の比較実験へ →</button><button class="secondary" data-action="worksheet-open" data-target="circuit-cell-connection">小4のワークシートへ →</button><button class="secondary" data-action="book-topic" data-target="${other}">${other==="battery"?"乾電池":"直列・並列"}の図鑑へ →</button></div><p class="notice">実物は先生が用意した指定の低電圧器具・同種同状態の電池だけを使う。電池の逆向き接続、異なる電池の混用、短絡、家庭用電源での実験はしない。</p></section>`;
 }
 // Direction is derived from the same signed motor current used in the board and worksheet.
 function motorInquiryModel(state){
  if(!["forward","reverse","off"].includes(state))return null;
  const z=worksheetBoardModel("board-motor",state==="reverse"?1:0);
  const parts=z.parts,wires=state==="off"?z.wires.slice(0,1):z.wires;
  const solved=Circuit.solve(parts,wires),r=solved.results.m;
  const direction=Math.abs(r.current)<=.003?"stop":r.current>0?"clockwise":"counterclockwise";
  return {state,parts,wires,current:r.current,voltage:r.voltage,direction,warning:solved.warning};
 }
 function motorInquiryDiagram(state){
  const z=motorInquiryModel(state);if(!z)return "";
  const dir=z.direction,label=dir==="stop"?"止まる":dir==="clockwise"?"時計回り":"反時計回り";
  const arrow=dir==="stop"?'<rect x="145" y="14" width="10" height="10" rx="1" fill="#4c6470"/>':dir==="clockwise"?'<path d="M150 19A46 46 0 0 1 196 65M187 55L196 65L203 53" stroke="#247287" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>':'<path d="M150 19A46 46 0 0 0 104 65M97 53L104 65L113 55" stroke="#247287" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>';
  return `<svg class="ea-meter-scale" viewBox="0 0 300 152" role="img" aria-label="同じ側から見たモーターの回転方向：${label}" data-motor-direction="${dir}"><rect x="2" y="2" width="296" height="148" rx="9" fill="#fff" stroke="#a0b8c0"/><circle cx="150" cy="65" r="31" fill="#edf3f4" stroke="#486e7d" stroke-width="2"/><path d="M150 65C121 56 121 40 137 44L150 65C159 36 175 36 171 52L150 65C179 74 179 90 163 86L150 65C141 94 125 94 129 78Z" fill="#709da5"/><circle cx="150" cy="65" r="5" fill="#345766"/>${arrow}<text x="150" y="122" text-anchor="middle" fill="#263d48" font-size="15" font-weight="bold">${label}</text><text x="150" y="138" text-anchor="middle" fill="#526b75" font-size="10">同じ側から見た模式図</text></svg>`;
 }
 function motorInquiryStructure(id){
  if(id!=="motor")return "";
  const cases=[["forward","A：最初のつなぎ方","乾電池とモーターをつないだ回路。"],["reverse","B：モーター側の2本を入れかえる","同じ電池・モーターで、電流の向きだけを逆にする。"],["off","C：回路を切る","Aの回路から導線を1本外した場合。"]];
  const cards=cases.map(([state,title,condition])=>{const z=motorInquiryModel(state),label=z.direction==="stop"?"電流が流れず、回転を続ける力を受けない。":z.direction==="clockwise"?"この画面の向きでは時計回り。":"この画面の向きでは反時計回り。";return `<figure class="ea-meter-exercise" data-motor-case="${state}"><figcaption><strong>${title}</strong></figcaption><p>${condition}</p><details class="ea-magnet-prompt"><summary>予想してから結果を確かめる</summary>${motorInquiryDiagram(state)}<p>${label}</p><p class="tiny">モーターを流れる電流の大きさ：${Math.abs(z.current).toFixed(3)} A</p></details></figure>`}).join("");
  return `<section class="eb-panel" aria-label="モーターと電流の向きの比較"><h2>モーターはどちらに回るの？</h2><p>磁界が一定の単純な直流モーターで調べよう。回転の向きは、いつも同じ側から観察するよ。</p><h3>AとB：電流の向きだけを変える</h3><p>同じ種類・同じ個数の乾電池、同じモーター、同じ観察位置。Cは通り道を切ったときの確認だよ。</p><div class="ea-magnet-compare">${cards}</div><details class="ea-magnet-prompt" data-motor-explanation><summary>AとBの結果から、理由を考えよう</summary><p>電流の向きが反対になると、一定の磁界の中でコイルに働く力の向きが変わり、この直流モーターでは回転の向きも反対になる。Cでは電流が流れないので、回転し続ける力を受けない。</p><p>反対側から見れば時計回りと反時計回りの呼び方は逆になる。実際の停止までの時間や回転速度はこの固定抵抗モデルでは計算しない。すべての種類のモーターが同じように逆転するわけではない。</p></details><div class="ea-links"><button class="primary" data-lesson="4-4">自分で配線を変えて実験 →</button><button class="secondary" data-lesson="4-3">モーターを回す実験 →</button><button class="secondary" data-action="worksheet-open" data-target="board-motor">小4のワークシートへ →</button><button class="secondary" data-action="book-topic" data-target="galvanometer">検流計の図鑑へ →</button></div><p class="notice">実物で配線を変えるときは通電を止め、先生が確認した低電圧器具を使う。回転部分に指や髪を近づけない。家庭用電源では試さない。</p><p class="tiny">既存の回路ミッション4-4・ワークシートと同一の電流計算。図は回転方向を説明する模式図で、実物の写真・内部構造図ではない。</p></section>`;
 }
 // Match the fixed winding and sign convention of mission 5-3 and its printed worksheet.
 function poleInquiryModel(state){
  if(!["forward","reverse","off"].includes(state))return null;
  const z=worksheetBoardModel("board-poles",state==="reverse"?1:0);
  if(state==="off")z.parts.find(p=>p.id==="s").closed=false;
  const solved=Circuit.solve(z.parts,z.wires),current=solved.results.c.current,energized=Math.abs(current)>.001;
  return {state,parts:z.parts,wires:z.wires,current,energized,left:energized?(current>0?"N":"S"):null,right:energized?(current>0?"S":"N"):null,warning:solved.warning};
 }
 function poleInquiryDiagram(state){
  const z=poleInquiryModel(state);if(!z)return "";
  const labels=z.energized?z.left+"極・"+z.right+"極":"通電による磁界なし（モデル）";
  // Outside field lines run from N to S. The coils below are a schematic symbol, not a winding-direction guide.
  const field=z.energized?(z.left==="N"?'<path d="M63 65C63 16 237 16 237 65M230 53L237 65L242 52M63 65C63 114 237 114 237 65M230 77L237 65L242 78"/>':'<path d="M237 65C237 16 63 16 63 65M70 53L63 65L58 52M237 65C237 114 63 114 63 65M70 77L63 65L58 78"/>'):"";
  return `<svg class="ea-meter-scale" viewBox="0 0 300 155" role="img" aria-label="電磁石の左端と右端：${labels}" data-pole-left="${z.left||"none"}" data-pole-right="${z.right||"none"}"><rect x="2" y="2" width="296" height="151" rx="9" fill="#fff" stroke="#a0b8c0"/><g fill="none" stroke="#4c8196" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${field}</g><rect x="61" y="59" width="178" height="12" rx="4" fill="#899da7" stroke="#4c6470"/>${Array.from({length:11},(_,i)=>`<ellipse cx="${95+i*11}" cy="65" rx="5" ry="18" fill="none" stroke="#ac7345" stroke-width="2.6"/>`).join("")}${z.energized?`<g font-size="18" font-weight="bold" text-anchor="middle"><rect x="30" y="54" width="32" height="23" rx="5" fill="#f4f4f4"/><text x="46" y="71" fill="#293e48">${z.left}</text><rect x="238" y="54" width="32" height="23" rx="5" fill="#f4f4f4"/><text x="254" y="71" fill="#293e48">${z.right}</text></g>`:""}<text x="150" y="130" text-anchor="middle" font-size="13" font-weight="bold" fill="#263d48">${labels}</text><text x="150" y="145" text-anchor="middle" font-size="10" fill="#526b75">同じ巻き方を仮定した模式図</text></svg>`;
 }
 // Challenge learners to identify a valid pair before interpreting the result.
 function coilFairTest(kind){
  if(!["turns","current"].includes(kind))return null;
  const cases=[{id:"A",turns:40,current:.5},{id:"B",turns:120,current:.5},{id:"C",turns:40,current:1}];
  const pairs=[["A","B"],["A","C"],["B","C"]].map(pair=>{
   const [a,b]=pair.map(id=>cases.find(c=>c.id===id));
   const changes=[a.turns!==b.turns?"turns":null,a.current!==b.current?"current":null].filter(Boolean);
   return {pair,changes,valid:changes.length===1&&changes[0]===kind};
  });
  return {kind,cases,pairs};
 }
 function coilFairTestStructure(id){
  if(!["coil","electromagnet"].includes(id))return "";
  const m=coilFairTest("turns");
  const questions=["turns","current"].map(kind=>{
   const test=coilFairTest(kind),label=kind==="turns"?"巻き数":"電流の大きさ";
   return `<section class="ea-meter-exercise" data-coil-fair="${kind}"><h3>${label}の影響を調べるには？</h3><p>AとB、AとC、BとCのどの組を比べるとよいかな。</p><details class="ea-magnet-prompt"><summary>答えと理由を確かめる</summary>${test.pairs.map(p=>`<p data-fair-pair="${p.pair.join("")}" data-fair-valid="${p.valid}"><strong>${p.pair.join("と")}：${p.valid?"適切":"この目的には不適切"}</strong> — ${p.changes.length===2?"巻き数と電流の両方が変わる。":p.changes[0]==="turns"?"電流は同じで、巻き数だけが変わる。":"巻き数は同じで、電流だけが変わる。"}</p>`).join("")}</details></section>`;
  }).join("");
  return `<section class="eb-panel" aria-label="電磁石の条件制御チャレンジ"><h2>どの条件を比べればよいかな？</h2><p>3つの仮想電磁石は、形・長さ・鉄心・観察する場所が同じ。次のうち、調べたい条件だけが変わる組を選ぼう。</p><div class="ea-magnet-compare">${m.cases.map(c=>`<div class="ea-meter-exercise" data-fair-case="${c.id}"><h3>条件 ${c.id}</h3><p>巻き数：<strong>${c.turns} 回</strong></p><p>電流：<strong>${c.current.toFixed(1)} A</strong></p></div>`).join("")}</div><div class="ea-magnet-compare">${questions}</div><p class="tiny">電流値は学習用の仮想条件。実際の通電設定を指定するものではない。巻き数が変わると実物の抵抗も変わり得るので、同じ電圧にすることと電流を一定にすることは区別する。</p><div class="ea-links"><button class="secondary" data-lesson="5-1">巻き数の実験へ →</button><button class="secondary" data-lesson="5-2">電流の実験へ →</button></div></section>`;
 }
 function poleInquiryStructure(id){
  if(id!=="electromagnet")return "";
  const cases=[["forward","A：最初の向きで通電"],["reverse","B：電流の向きを反対にして通電"],["off","C：Aの回路でスイッチを切る"]];
  const cards=cases.map(([state,title])=>{const z=poleInquiryModel(state);return `<figure class="ea-meter-exercise" data-pole-case="${state}"><figcaption><strong>${title}</strong></figcaption><details class="ea-magnet-prompt"><summary>予想してから極を確かめる</summary>${poleInquiryDiagram(state)}<p>${z.energized?"左："+z.left+"極 ／ 右："+z.right+"極":"通電による磁界はなくなるモデル。鉄心の磁化が残る場合は別だよ。"}</p><p class="tiny">電流の大きさ ${Math.abs(z.current).toFixed(3)} A（モデル）</p></details></figure>`;}).join("");
  return `<section class="eb-panel" aria-label="電磁石の極と電流の向き"><h2>電流を反対にすると極はどうなる？</h2><p>同じコイル・鉄心・巻き数で、A/Bは電流の向きだけを変える。Cは電流を止めたときの確認だよ。</p><div class="ea-magnet-compare">${cards}</div><details class="ea-magnet-prompt" data-pole-explanation><summary>磁力の強さと極の向きを区別しよう</summary><p>AとBは同じ大きさの電流を反対向きに流すので、このモデルでは磁力の目安は同じで極は入れ替わる。Cでは通電による磁界がなくなる。実物では鉄心に磁化が残ることがある。</p><p>左がN極になるかS極になるかは、コイルの巻き方と電流の向きで決まる。実物の端子や色だけで極を断定しない。方位磁針のN側が示すのはその場所の磁界の向きで、近くの電磁石の極名そのものではない。</p></details><div class="ea-links"><button class="primary" data-lesson="5-3">電磁石の極を実験する →</button><button class="secondary" data-action="worksheet-open" data-target="board-poles">極のワークシートへ →</button><button class="secondary" data-action="book-topic" data-target="compass">方位磁針の図鑑へ →</button><button class="secondary" data-action="book-topic" data-target="galvanometer">検流計の図鑑へ →</button></div><p class="tiny">既存の5-3回路と同じ符号付き電流・巻き方の規約に従う。図は磁界の向きの概念図であり、巻線構造や実測した磁界分布を表さない。</p><p class="notice">学校指定の器具を使用し、配線を変える前に通電を止める。長時間通電・短絡・過負荷・家庭用電源での実験はしない。</p></section>`;
 }
 // Use independent existing grade-6 models for the generation/storage/use learning path.
 function grade6EnergyModel(kind){
  if(kind==="generator")return [0,60,120].map(rpm=>({rpm,value:Experiments.generator.calc({rpm}).value,max:3}));
  if(kind==="charge")return [0,2,6,10].map(t=>({t,charge:Experiments.charge.calc({t,mode:0}).value,discharge:Experiments.charge.calc({t,mode:1}).value}));
  if(kind==="energy"){const energy=6,z=Experiments.energy.calc({energy});return {energy,items:z.bars.map(([name,seconds])=>({name,seconds,power:energy/seconds})),max:120};}
  return null;
 }
 function chargeComparisonDiagram(){
  const x=t=>46+t*23,y=v=>147-v*40;
  const curve=mode=>Experiments.charge.calc({t:0,mode}).graph.points.map(([t,v],i)=>(i?"L":"M")+x(t).toFixed(2)+" "+y(v).toFixed(2)).join(" ");
  return `<svg class="ea-meter-scale ea-energy-curve" viewBox="0 0 302 198" role="img" aria-label="充電と放電の電圧変化。別々の初期条件から開始し、充電は0から3 Vに近づき、放電は3から0 Vに近づく。"><rect x="1" y="1" width="300" height="196" rx="8" fill="#fff" stroke="#bfd0d6"/><g fill="none" stroke="#d8e4e7" stroke-width="1">${[0,1,2,3].map(v=>`<path d="M46 ${y(v)}H276"/>`).join("")}</g><g fill="#294958" font-size="11"><text x="9" y="16">電圧 (V)</text>${[0,1,2,3].map(v=>`<text x="37" y="${y(v)+4}" text-anchor="end">${v}</text>`).join("")}${[0,2,4,6,8,10].map(t=>`<text x="${x(t)}" y="161" text-anchor="middle">${t}</text>`).join("")}<text x="276" y="175" text-anchor="end">時間 (秒)</text></g><path d="M46 27V147H276" fill="none" stroke="#294958" stroke-width="1.5"/><path d="${curve(0)}" fill="none" stroke="#236d84" stroke-width="3" data-energy-curve="charge"/><path d="${curve(1)}" fill="none" stroke="#a55a28" stroke-dasharray="6 4" stroke-width="3" data-energy-curve="discharge"/><path d="M53 185H72" stroke="#236d84" stroke-width="3"/><text x="77" y="189" fill="#294958" font-size="11">充電</text><path d="M151 185H170" stroke="#a55a28" stroke-dasharray="6 4" stroke-width="3"/><text x="175" y="189" fill="#294958" font-size="11">放電</text></svg>`;
 }
 function grade6EnergyStructure(id){
  if(!["generator","solar","capacitor","led","bulb"].includes(id))return "";
  const stage=(title,desc,topic,icon)=>`<button class="ea-energy-stage" data-action="book-topic" data-target="${topic}" ${topic===id?'aria-current="page"':""}><span class="ea-energy-stage-icon" aria-hidden="true">${icon}</span><strong>${title}</strong><span>${desc}</span></button>`;
  const nav=`<section class="eb-panel" aria-label="電気をつくる・ためる・使う"><h2>電気のエネルギーをたどろう</h2><div class="ea-energy-stages">${stage("つくる","手回し発電機","generator","↻")}${stage("つくる","光電池","solar","☀")}${stage("ためる","コンデンサー","capacitor","▰")}${stage("使う","LED・豆電球","led","✦")}</div><p class="tiny">学習の順番を示すよ。各実験は別々のモデルで、ひとつの回路としてつなぐ指示ではない。</p></section>`;
  const link=(lesson,sheet)=>`<div class="ea-links"><button class="primary" data-lesson="${lesson}">自分で条件を変えて実験 →</button><button class="secondary" data-action="worksheet-open" data-target="${sheet}">授業用ワークシート →</button></div>`;
  const bar=(label,value,max,display,attr)=>`<div class="ea-grade6-bar-row" ${attr}><strong>${label}</strong><div class="ea-sheet-bar-track"><span style="width:${value/max*100}%"></span></div><b>${display}</b></div>`;
  let panel="";
  if(id==="generator"){
   const values=grade6EnergyModel("generator");
   panel=`<section class="eb-panel" aria-label="手回し発電の速さと電圧"><h2>速く回すと電圧はどうなる？</h2><p>同じ発電機で、回す速さだけを変える。</p><div class="ea-energy-cases">${values.map(c=>`<div class="ea-meter-exercise" data-generator-case="${c.rpm}"><strong>${c.rpm} 回/分</strong><span>${c.rpm===0?"止める":c.rpm===60?"ゆっくり回す":"速く回す"}</span></div>`).join("")}</div><details class="ea-magnet-prompt"><summary>予想してから電圧を確かめる</summary><figure class="ea-sheet-visual"><figcaption>無負荷電圧（V）・共通目盛り0〜3 V</figcaption><div class="ea-sheet-bars">${values.map(c=>bar(c.rpm+" 回/分",c.value,c.max,c.value.toFixed(1)+" V",'data-generator-result="'+c.rpm+'"')).join("")}</div></figure><p>このモデルでは回転数を2倍にすると無負荷電圧も2倍になる。電圧が高いことだけで電力や発電量が分かるわけではないよ。</p></details><p class="tiny">無負荷電圧が回転数に比例すると仮定したモデル。実物では構造・負荷・回転数の範囲によって変わる。</p>${link("6-1","lab-generator")}<p class="notice">先生指定の器具・回転数・定格を守る。家庭用電源や別の電源につながない。</p></section>`;
  }else if(id==="capacitor"){
   const cases=grade6EnergyModel("charge");
   panel=`<section class="eb-panel" aria-label="コンデンサーの充電と放電"><h2>電気をためるとき・使うとき</h2><div class="ea-magnet-compare"><div class="ea-meter-exercise"><h3>A：充電</h3><p>電圧0 Vから始める。</p></div><div class="ea-meter-exercise"><h3>B：放電</h3><p>最初に3 Vまで充電した状態から始める。</p></div></div><details class="ea-magnet-prompt"><summary>予想してからグラフを確かめる</summary>${chargeComparisonDiagram()}<div class="table-scroll"><table><thead><tr><th scope="col">時間</th><th scope="col">充電</th><th scope="col">放電</th></tr></thead><tbody>${cases.map(c=>`<tr data-charge-time="${c.t}"><th scope="row">${c.t} 秒</th><td>${c.charge.toFixed(2)} V</td><td>${c.discharge.toFixed(2)} V</td></tr>`).join("")}</tbody></table></div><p>充電では3 Vに近づき、放電では0 Vに近づく。別々の初期条件での比較だよ。</p><details class="ea-magnet-prompt"><summary>発展：蓄えたエネルギー</summary><p>容量Cが一定なら E = CV²/2。電圧が半分になると蓄えたエネルギーは4分の1。時定数2秒の理想モデルであり、実機の性能を指定しない。</p></details></details><p class="tiny">実物の放電完了や安全を判断する数値ではない。</p>${link("6-3","lab-charge")}<p class="notice">実物を分解・短絡したり家庭用電源につないだりしない。電源を外しても電荷が残ることがある。</p></section>`;
  }else if(id==="led"||id==="bulb"){
   const m=grade6EnergyModel("energy");
   panel=`<section class="eb-panel" aria-label="同じエネルギーで点灯時間を比較"><h2>同じ電気エネルギーで、長く使えるのは？</h2><p>同じ明るさを仮定し、両方に6 Jのエネルギーを使うモデル。</p><div class="ea-energy-cases">${m.items.map(c=>`<div class="ea-meter-exercise"><strong>${c.name}</strong><span>消費電力 ${c.power.toFixed(2)} W</span></div>`).join("")}</div><details class="ea-magnet-prompt"><summary>予想してから点灯時間を確かめる</summary><figure class="ea-sheet-visual"><figcaption>点灯時間（秒）・共通目盛り0〜120秒</figcaption><div class="ea-sheet-bars">${m.items.map(c=>bar(c.name,c.seconds,m.max,c.seconds+" 秒",'data-energy-duration="'+c.name+'"')).join("")}</div></figure><p>同じエネルギーなら、消費電力が小さい方を長い時間使える。点灯時間はエネルギーを消費電力で割って求める。</p></details><p class="tiny">LED 0.05 W・豆電球0.3 Wで明るさが同じと仮定した例。実際の明るさ・効率・電圧・駆動回路は製品によって異なる。</p>${link("6-4","lab-energy")}</section>`;
  }
  return nav+panel;
 }
 // Fixed terminal voltage for ideal Ohmic conductors, separate from the DC source model.
 function ohmComparisonModel(){
  const volts=[0,2,4,6];
  return [10,20].map(resistance=>({resistance,points:volts.map(voltage=>({voltage,current:voltage/resistance}))}));
 }
 function ohmComparisonDiagram(){
  const X=v=>47+v/6*237,Y=i=>146-i/.6*120,model=ohmComparisonModel();
  const line=(r,j)=>`<path d="${r.points.map((p,i)=>(i?"L":"M")+X(p.voltage)+" "+Y(p.current)).join(" ")}" stroke="${j?"#9d5b26":"#216c85"}" stroke-width="2.8" ${j?'stroke-dasharray="6 4"':""} fill="none" data-ohm-line="${r.resistance}"/>`;
  return `<svg class="ea-meter-scale" viewBox="0 0 310 198" role="img" aria-label="抵抗器の両端の電圧と電流。10 Ωと20 Ωの比較。10 Ωの直線の傾きは20 Ωの2倍。"><rect x="1" y="1" width="308" height="196" rx="8" fill="white" stroke="#b9cdd1"/><g stroke="#d9e3e5" fill="none">${[0,.1,.2,.3,.4,.5,.6].map(i=>`<path d="M47 ${Y(i)}H284"/>`).join("")}${[0,2,4,6].map(v=>`<path d="M${X(v)} 26V146"/>`).join("")}</g><path d="M47 26V146H284" stroke="#294958" fill="none" stroke-width="1.5"/><g fill="#294958" font-size="11"><text x="8" y="16">電流 (A)</text>${[0,.1,.2,.3,.4,.5,.6].map(i=>`<text x="39" y="${Y(i)+4}" text-anchor="end">${i.toFixed(1)}</text>`).join("")}${[0,2,4,6].map(v=>`<text x="${X(v)}" y="160" text-anchor="middle">${v}</text>`).join("")}<text x="284" y="174" text-anchor="end">両端の電圧 (V)</text></g>${model.map(line).join("")}<path d="M52 184H76" stroke="#216c85" stroke-width="3"/><text x="81" y="188" font-size="11" fill="#294958">10 Ω</text><path d="M160 184H184" stroke="#9d5b26" stroke-width="3" stroke-dasharray="6 4"/><text x="189" y="188" font-size="11" fill="#294958">20 Ω</text></svg>`;
 }
 // Compare the same two resistors and same source; only the topology differs.
 function resistorNetworkModel(kind){
  if(!["series","parallel"].includes(kind))return null;
  const parts=[{id:"b",type:"battery",value:6},{id:"r",type:"resistor",value:10},{id:"r2",type:"resistor",value:20}];
  const wires=kind==="series"?[["b:a","r:a"],["r:b","r2:a"],["r2:b","b:b"]]:[["b:a","r:a"],["b:a","r2:a"],["b:b","r:b"],["b:b","r2:b"]];
  const solved=Circuit.solve(parts,wires),r=solved.results;
  const load=parts.slice(1).map(p=>({resistance:p.value,current:Math.abs(r[p.id].current),voltage:Math.abs(r[p.id].voltage)}));
  const totalCurrent=Math.abs(r.b.current),terminalVoltage=Math.abs(r.b.voltage);
  return {kind,parts,wires,load,totalCurrent,terminalVoltage,equivalent:terminalVoltage/totalCurrent,warning:solved.warning};
 }
 function resistorNetworkDiagram(kind){
  if(!["series","parallel"].includes(kind))return "";
  const resistor=(x,y,n)=>`<rect x="${x-24}" y="${y-9}" width="48" height="18" rx="2" fill="#fff" stroke="#314e5b" stroke-width="2.5"/><text x="${x}" y="${y-16}" font-size="12" text-anchor="middle" fill="#294958">${n} Ω</text>`;
  const series=kind==="series";
  const paths=series?"M24 46H76M124 46H178M226 46H276V145H160M140 145H24V46":"M24 40H126M174 40H276V145H160M140 145H24V40M24 94H126M174 94H276";
  return `<svg class="ea-meter-scale" viewBox="0 0 300 176" role="img" aria-label="${series?"10 Ωと20 Ωの直列回路":"10 Ωと20 Ωの並列回路"}" data-network-diagram="${kind}"><rect x="2" y="2" width="296" height="172" rx="9" fill="#fff" stroke="#b9cdd1"/><path d="${paths}" stroke="#486e7d" stroke-width="2.5" fill="none" stroke-linejoin="round"/>${series?resistor(100,46,10)+resistor(202,46,20):resistor(150,40,10)+resistor(150,94,20)+'<circle cx="24" cy="94" r="3" fill="#486e7d"/><circle cx="276" cy="94" r="3" fill="#486e7d"/>'}<path d="M140 145H145M155 145H160M145 131V159M155 137V153" stroke="#314e5b" stroke-width="2.5" fill="none"/><g fill="#294958" font-size="11"><text x="130" y="137">＋</text><text x="162" y="137">−</text><text x="150" y="169" text-anchor="middle">起電力 6 V</text></g></svg>`;
 }
 function middleCircuitStructure(id){
  if(!["ohm","resistor"].includes(id))return "";
  const models=ohmComparisonModel();
  const rows=models[0].points.map((p,i)=>`<tr data-ohm-voltage="${p.voltage}"><th scope="row">${p.voltage} V</th><td>${p.current.toFixed(2)} A</td><td>${models[1].points[i].current.toFixed(2)} A</td></tr>`).join("");
  const fmt=n=>n.toFixed(3);
  const networks=["series","parallel"].map(kind=>{const z=resistorNetworkModel(kind);return `<figure class="ea-meter-exercise" data-network-case="${kind}"><figcaption><strong>${kind==="series"?"直列回路":"並列回路"}</strong></figcaption>${resistorNetworkDiagram(kind)}<details class="ea-magnet-prompt"><summary>予想してから測定値を確かめる</summary><p>合成抵抗：<strong data-network-equivalent="${kind}">${z.equivalent.toFixed(2)} Ω</strong></p><p>電源の端子電圧：${fmt(z.terminalVoltage)} V ／ 全電流：${fmt(z.totalCurrent)} A</p><div class="table-scroll"><table><thead><tr><th scope="col">抵抗</th><th scope="col">電流</th><th scope="col">両端の電圧</th></tr></thead><tbody>${z.load.map(r=>`<tr><th scope="row">${r.resistance} Ω</th><td>${fmt(r.current)} A</td><td>${fmt(r.voltage)} V</td></tr>`).join("")}</tbody></table></div><p>${kind==="series"?"同じ電流が2つを流れる。両端の電圧を足すと電源の端子電圧になる。":"両方の抵抗の両端の電圧は同じ。各枝の電流を足すと全電流になる。"}</p></details></figure>`;}).join("");
  return `<section class="eb-panel" aria-label="オームの法則のグラフ比較"><h2>電圧・電流・抵抗をグラフで考える</h2><p>10 Ωと20 Ωの理想抵抗を、同じ端子電圧0〜6 Vで比較する。電圧が2倍になった場合と抵抗が2倍になった場合を予想しよう。</p><details class="ea-magnet-prompt"><summary>予想してからグラフと数値を確かめる</summary>${ohmComparisonDiagram()}<div class="table-scroll"><table><thead><tr><th scope="col">両端の電圧</th><th scope="col">10 Ω</th><th scope="col">20 Ω</th></tr></thead><tbody>${rows}</tbody></table></div><p>I = V / R。同じ抵抗なら電流は電圧に比例する。同じ端子電圧なら20 Ωの電流は10 Ωの半分。グラフの傾きは1/Rだよ。</p><p class="tiny">一定抵抗の理想モデル。電源の起電力ではなく抵抗器の両端の電圧を固定している。</p></details><div class="ea-links"><button class="primary" data-lesson="m-1">自分で電圧・抵抗を変える実験 →</button><button class="secondary" data-action="book-topic" data-target="${id==="ohm"?"resistor":"ohm"}">${id==="ohm"?"抵抗器":"オームの法則"}の図鑑へ →</button></div></section><section class="eb-panel" aria-label="抵抗器の直列と並列の比較"><h2>直列と並列で電流・電圧はどう分かれる？</h2><p>同じ起電力6 Vの電源・同じ10 Ωと20 Ωの抵抗器で、接続だけを変える。</p><div class="ea-magnet-compare">${networks}</div><details class="ea-magnet-prompt"><summary>合成抵抗の求め方</summary><p>直列：10 + 20 = 30 Ω。並列：1/R = 1/10 + 1/20、R = 20/3 Ω ≒ 6.67 Ω。並列では枝が増え、合成抵抗は小さい方の抵抗より小さくなる。</p></details><p class="tiny">既存の回路計算（電源内部抵抗0.15 Ω）を使用。表は小数第3位までの計算値。端子電圧は起電力6 Vより少し低く、合成抵抗は外部抵抗だけを指す。実機の安全や定格は保証しない。</p><div class="ea-links"><button class="primary" data-lesson="m-4">直列回路を作る →</button><button class="secondary" data-lesson="m-5">並列回路を作る →</button><button class="secondary" data-action="compare-open" data-target="resistance">抵抗の比較実験 →</button><button class="secondary" data-action="book-topic" data-target="ammeter">電流計 →</button><button class="secondary" data-action="book-topic" data-target="voltmeter">電圧計 →</button></div><p class="notice">画面内の仮想回路。実物は先生指定の低電圧器具のみ使用し、短絡・過負荷・家庭用電源で試さない。</p></section>`;
 }
 // Middle-school quantitative inquiries, using the same existing experiment models.
 function middleEnergyModel(kind){
  if(kind==="power")return [{id:"A",v:3,i:.5,t:10},{id:"B",v:6,i:.5,t:10},{id:"C",v:3,i:.5,t:20}].map(c=>{const power=Experiments.power.calc(c).value;return {...c,power,joules:power*c.t*60,wh:power*c.t/60};});
  if(kind==="induction")return [-5,0,5,10].map(speed=>({speed,voltage:Experiments.induction.calc({speed}).value}));
  if(kind==="ac")return [0,1,3].map(f=>{const v=5,z=Experiments.ac.calc({f,v});return {f,v,rms:z.value,period:f?1/f:null,points:z.graph.points};});
  if(kind==="magnet")return [{id:"A",i:1,d:2},{id:"B",i:2,d:2},{id:"C",i:1,d:4}].map(c=>({...c,field:Experiments.magnet.calc(c).value}));
  return null;
 }
 function acInquiryDiagram(f){
  const z=middleEnergyModel("ac").find(c=>c.f===f);if(!z)return "";
  const X=t=>42+t*246,Y=v=>78-v*9;
  const path=z.points.map(([t,v],i)=>(i?"L":"M")+X(t).toFixed(2)+" "+Y(v).toFixed(2)).join(" ");
  return `<svg class="ea-meter-scale" viewBox="0 0 310 160" role="img" aria-label="${f?f+" Hzの交流、最大電圧5 V":"一定の直流電圧5 V"}" data-ac-wave="${f}"><rect x="1" y="1" width="308" height="158" rx="8" fill="#fff" stroke="#b9cdd1"/><g stroke="#d9e3e5" fill="none">${[-5,0,5].map(v=>`<path d="M42 ${Y(v)}H288"/>`).join("")}${[0,.25,.5,.75,1].map(t=>`<path d="M${X(t)} 24V123"/>`).join("")}</g><g stroke="#456372" stroke-width="1.4" fill="none"><path d="M42 24V123M42 78H288"/></g><path d="${path}" fill="none" stroke="#24778d" stroke-width="2.5" stroke-linejoin="round"/><g fill="#294958" font-size="11"><text x="8" y="15">電圧 (V)</text>${[-5,0,5].map(v=>`<text x="34" y="${Y(v)+4}" text-anchor="end">${v}</text>`).join("")}${[0,.25,.5,.75,1].map(t=>`<text x="${X(t)}" y="138" text-anchor="middle">${t}</text>`).join("")}<text x="288" y="153" text-anchor="end">時間 (s)</text></g></svg>`;
 }
 function inductionInquiryDiagram(speed){
  const z=middleEnergyModel("induction").find(c=>c.speed===speed);if(!z)return "";
  const x=150+z.voltage*54;
  return `<svg class="ea-meter-scale" viewBox="0 0 300 106" role="img" aria-label="誘導起電力 ${z.voltage.toFixed(1)} V、同じ端子の向きで測定" data-induction-voltage="${z.voltage}"><rect x="1" y="1" width="298" height="104" rx="8" fill="#fff" stroke="#b9cdd1"/><path d="M42 50H258" fill="none" stroke="#456372" stroke-width="2"/><path d="M150 50H${x}" stroke="#24778d" stroke-width="7" stroke-linecap="round"/><circle cx="${x}" cy="50" r="5" fill="#24778d" stroke="#fff"/><g fill="#294958" font-size="12" text-anchor="middle">${[-2,-1,0,1,2].map(v=>`<path d="M${150+v*54} 45V55" stroke="#456372"/><text x="${150+v*54}" y="73">${v}</text>`).join("")}<text x="150" y="22" font-weight="bold">${z.voltage>0?"+":""}${z.voltage.toFixed(1)} V</text><text x="150" y="95">誘導起電力 (V)</text></g></svg>`;
 }
 function middleEnergyStructure(id){
  const link=(lesson,text)=>`<button class="primary" data-lesson="${lesson}">${text} →</button>`;
  const topic=(id,text)=>`<button class="secondary" data-action="book-topic" data-target="${id}">${text} →</button>`;
  const bar=(label,value,max,display,attr)=>`<div class="eb-mid-bar" ${attr}><strong>${label}</strong><div class="ea-sheet-bar-track" aria-hidden="true"><span style="width:${value/max*100}%"></span></div><b>${display}</b></div>`;
  if(id==="power"){
   const cases=middleEnergyModel("power");
   return `<section class="eb-panel" aria-label="電力と電力量の条件比較"><h2>電力と電力量、何が違う？</h2><p>一定の電圧・電流で電気を使う3つの仮想条件を比べる。AとBは電圧だけ、AとCは時間だけを変えるよ。</p><div class="ea-energy-cases">${cases.map(c=>`<div class="ea-meter-exercise"><h3>条件 ${c.id}</h3><p>${c.v} V ／ ${c.i.toFixed(1)} A</p><p>${c.t} 分</p></div>`).join("")}</div><details class="ea-magnet-prompt"><summary>予想してから電力と電力量を確かめる</summary><figure class="ea-sheet-visual"><figcaption>電力 P（W）・共通目盛り0〜3 W</figcaption><div class="ea-sheet-bars">${cases.map(c=>bar(c.id,c.power,3,c.power.toFixed(1)+" W",'data-mid-power="'+c.id+'"')).join("")}</div></figure><figure class="ea-sheet-visual"><figcaption>電力量 E（Wh）・共通目盛り0〜0.5 Wh</figcaption><div class="ea-sheet-bars">${cases.map(c=>bar(c.id,c.wh,.5,c.wh.toFixed(2)+" Wh",'data-mid-wh="'+c.id+'"')).join("")}</div></figure><div class="table-scroll"><table><thead><tr><th scope="col">条件</th><th scope="col">電力</th><th scope="col">電力量</th></tr></thead><tbody>${cases.map(c=>`<tr data-mid-energy="${c.id}"><th scope="row">${c.id}</th><td>${c.power.toFixed(1)} W</td><td>${c.wh.toFixed(2)} Wh ／ ${c.joules} J</td></tr>`).join("")}</tbody></table></div><p>直流では P = VI、一定の電力なら E = Pt。AとCの電力は同じでも、Cは使用時間が2倍なので電力量は2倍。BとCの電力量は同じだよ。</p><p>1 W = 1 J/s、1 Wh = 3600 J、1 kWh = 1000 Wh。Whを求めるときは時間を時（h）に、Jでは秒（s）に直そう。</p></details><p class="tiny">電圧と電流を独立して設定した学習モデル。抵抗一定の器具を使っているという仮定ではない。実際の消費電力・料金を保証しない。</p><div class="ea-links">${link("m-6","電圧・電流・時間を変えて実験")}${topic("ohm","オームの法則")}${topic("led","LEDの利用")}</div><p class="notice">家庭用電源や器具の内部を測定しない。実物は先生指定の低電圧器具で行う。</p></section>`;
  }
  if(id==="induction"){
   const cases=middleEnergyModel("induction");
   return `<section class="eb-panel" aria-label="電磁誘導の速さと向き"><h2>磁石を動かす速さと向きで何が変わる？</h2><p>同じ磁石・コイル・比較する位置・端子の向きで、磁石の動きだけを変える。正負の符号はこのモデルで決めた基準方向だよ。</p><div class="ea-energy-cases">${cases.map(c=>`<figure class="ea-meter-exercise" data-induction-case="${c.speed}"><figcaption><strong>${c.speed===0?"止める":c.speed<0?"逆向きに動かす":c.speed===5?"基準の向きに動かす":"同じ向きに2倍の速さ"}</strong></figcaption><p>符号付き速さ：${c.speed}（相対値）</p><details class="ea-magnet-prompt"><summary>予想してから確かめる</summary>${inductionInquiryDiagram(c.speed)}</details></figure>`).join("")}</div><p>磁束が変化しないと起電力は0。磁束の変化が速いほど起電力の大きさは増え、同じ位置で変化の向きを逆にすれば符号も逆になる。</p><p class="tiny">既存モデルは誘導起電力を符号付き速さ×0.2 Vとする局所的な近似。実物の極性は磁石の極・巻き方・位置・測定端子に依存する。回路が開いていても起電力は生じ得るが、持続する誘導電流には閉じた経路が必要。</p><div class="ea-links">${link("m-8","磁石の速さと向きを変えて実験")}${topic("generator","手回し発電機")}${topic("ac","直流と交流")}</div><p class="notice">強い磁石や高電圧装置を自作しない。学校指定の器具で観察する。</p></section>`;
  }
  if(id==="ac"){
   const cases=middleEnergyModel("ac");
   return `<section class="eb-panel" aria-label="直流と交流の波形比較"><h2>1秒間の波をくらべよう</h2><p>最大電圧5 Vの正弦波を1 Hzと3 Hzで比較する。参考に、一定電圧5 Vの直流も表示するよ。</p><div class="ea-magnet-compare">${cases.map(c=>`<figure class="ea-meter-exercise" data-ac-case="${c.f}"><figcaption><strong>${c.f?c.f+" Hzの交流":"一定電圧の直流"}</strong></figcaption><details class="ea-magnet-prompt"><summary>波形を確かめる</summary>${acInquiryDiagram(c.f)}<p>${c.f?"1秒間に"+c.f+"周期 ／ 周期 "+(1/c.f).toFixed(3)+" s":"電圧の符号も大きさも一定"}</p></details></figure>`).join("")}</div><details class="ea-magnet-prompt"><summary>発展：最大電圧と実効値</summary><p>正弦波の実効値は最大電圧÷√2。どちらの交流も最大電圧5 Vなので、実効値は約${cases[1].rms.toFixed(2)} V。一定直流5 Vの実効値は5 V。周波数を変えても最大電圧が同じ正弦波の実効値は変わらない。</p></details><p class="tiny">グラフは電圧の時間変化。純抵抗では電流も同じ符号・波形で変化する。直流の電圧は変動する場合もあり、交流は正弦波に限らない。既存モデルの0 Hz設定は比較用の一定直流であり、正弦波の周波数を0にした式ではない。</p><div class="ea-links">${link("m-9","周波数と最大電圧を変えて実験")}${link("h-5","高校・RLC交流回路")}${link("h-6","高校・変圧器")}${topic("induction","電磁誘導")}</div><p class="notice">家庭用交流電源を使った実験は行わない。</p></section>`;
  }
  if(id==="compass"){
   const cases=middleEnergyModel("magnet");
   return `<section class="eb-panel" aria-label="直線電流と距離の磁界比較"><h2>電流と導線からの距離で磁界をくらべる</h2><p>十分長い直線導線の周りの磁束密度の大きさを比べる。A/Bは距離を、A/Cは電流を同じにする。</p><div class="ea-energy-cases">${cases.map(c=>`<div class="ea-meter-exercise"><h3>条件 ${c.id}</h3><p>電流 ${c.i} A</p><p>距離 ${c.d} cm</p></div>`).join("")}</div><details class="ea-magnet-prompt"><summary>予想してから磁束密度を確かめる</summary><figure class="ea-sheet-visual"><figcaption>磁束密度（μT）・共通目盛り0〜20 μT</figcaption><div class="ea-sheet-bars">${cases.map(c=>bar(c.id,c.field,20,c.field+" μT",'data-mid-field="'+c.id+'"')).join("")}</div></figure><p>同じ距離では電流を2倍にすると磁束密度も2倍。同じ電流では距離を2倍にすると半分になる。</p></details><p class="tiny">空気中の十分長い直線電流についての B = μ₀I/(2πr) の近似。地磁気や別の磁石の磁界は含めていないため、方位磁針の実際の角度とは異なる。仮想条件は実物の通電指示ではない。</p><div class="ea-links">${link("m-7","電流と距離を変えて実験")}${topic("electromagnet","電磁石")}</div><p class="notice">実物は先生指定の低電圧器具で、定格と通電時間を守る。</p></section>`;
  }
  return "";
 }
 function detail(id,answer,progress,lessonLookup,iconArt,saveFailed=false){
  const x=get(id);if(!x)return "";const p=normalize(progress),related=x.lessons.map(k=>lessonLookup(k)).filter(Boolean);
  return `<article class="eb-shell eb-detail"><header class="lesson-head"><p class="eyebrow">${esc(categories[x.category])}</p><h1><ruby>${esc(x.name)}<rt>${esc(x.reading)}</rt></ruby></h1><p id="book-topic-status">${status(id,p)}</p></header><div class="eb-feature"><div class="eb-feature-visual">${DenkiVisual.bookArt(x)}<p class="tiny">${DenkiVisual.bookCaption(x)}</p></div><div><p class="eyebrow">どんなはたらき？</p><h2>${esc(x.summary)}</h2>${x.icon&&iconArt?`<div class="eb-part-icon">${iconArt(x.icon)}<span>回路実験の部品アイコン</span></div>`:""}<p>しくみを読んで、次の実験で何が起こるか予想してみよう。</p></div></div>${DenkiVisual.bookGallery(x)}${observationHTML(x)}${magnetBridge(id)}${capacitorStructure(id)}${ledStructure(id)}${switchStructure(id)}${solarStructure(id)}${ammeterStructure(id)}${voltmeterStructure(id)}${meterComparison(id)}${galvanometerStructure(id)}${compassStructure(id)}${coilStructure(id)}${resistorStructure(id)}${wireStructure(id)}${cellWiringStructure(id)}${motorInquiryStructure(id)}${coilFairTestStructure(id)}${poleInquiryStructure(id)}${grade6EnergyStructure(id)}${middleCircuitStructure(id)}${middleEnergyStructure(id)}<section class="eb-panel"><h2>まちがえやすいポイント</h2><p>${esc(x.misconception)}</p></section><section class="eb-safety"><h2>安全に学ぶために</h2><p>${esc(x.safety)}</p><p>家庭用電源や危険な配線を実物で試さないこと。</p></section><section class="eb-panel" id="book-quiz">${quiz(id,answer,saveFailed)}</section><section class="eb-panel eb-experiments"><h2>実験でたしかめよう</h2><p>${esc(x.prompt)}</p><div class="eb-related">${x.compare?`<button class="primary" data-action="compare-open" data-target="${x.compare}">2つの回路をくらべる →</button>`:""}${related.map(l=>`<button class="secondary" data-lesson="${esc(l.id)}">${esc(l.title)} →</button>`).join("")}</div></section><details class="eb-panel"><summary>出典・教材の位置付け</summary><p>解説は独自に編集した学習用文章。学年は関連する学習の目安で、個別器具の構造を学習指導要領が指定しているという意味ではない。独自の発展内容を含む。</p><ul>${x.refs.map(k=>sources[k]).filter(Boolean).map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>（${esc(s.kind)}）</li>`).join("")}</ul><p class="tiny">参照確認：2026-12-09。詳細構造図と実機・専門家レビューは今後の確認対象。</p></details></article>`;
 }
 return {items,categories,grades,sources,get,select,normalize,record,validGrade,validCategory,entry,list,detail,quiz,status,observationTags,observationHTML,magnetBridge,appliances,getAppliance,applianceEntry,applianceList,applianceDetail,applianceQuiz,applianceFlow,applianceFlowIndex,applianceFlowParts,applianceConnections,applianceRelated,applianceRelatedHTML,evEnergy,evLab,heatPumpEnergy,heatPumpLab,rgbModel,rgbPreset,rgbLab,kettleModel,kettleTime,kettleLab,lampEnergy,lampLab,homeEnergyDefault,homeEnergy,homeEnergyChoose,homeEnergyEntry,homeEnergyLab,worksheetSpec,worksheetData,worksheetEntry,worksheetLink,worksheetLessonLink,worksheetBoardModel,programLEDOn,programCycleMs,worksheetList,worksheetPage,worksheetBatchIds,worksheetBatchChange,worksheetBatchSelect,worksheetBatchPreview,worksheetGuideData,worksheetGuideHTML,worksheetBridgeData,worksheetBridgeHTML,worksheetPrepData,worksheetPrepHTML,worksheetPrepPreview,worksheetPrepEntry,worksheetInputVisual,worksheetAnswerVisual,worksheetStudentRuby,ammeterReading,ammeterScale,voltmeterReading,voltmeterScale,meterComparisonModel,galvanometerModel,galvanometerScale,compassField,compassFieldDiagram,coilComparison,resistorCode,resistorCodeDiagram,resistorCurrentComparison,wireContactModel,wireContactDiagram,cellWiringModel,motorInquiryModel,motorInquiryDiagram,poleInquiryModel,poleInquiryDiagram,coilFairTest,grade6EnergyModel,chargeComparisonDiagram,ohmComparisonModel,ohmComparisonDiagram,resistorNetworkModel,resistorNetworkDiagram,middleEnergyModel,acInquiryDiagram,inductionInquiryDiagram};
})();
if(typeof module!=="undefined")module.exports=ElectricityBook;
