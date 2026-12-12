/* Guided comparisons share one circuit model. No storage, grading diagnosis or network. */
const InquiryLab=(function inquiryFactory(){
 const comparison=typeof ComparisonLab!=="undefined"?ComparisonLab:require("./comparison-lab.js");
 const solver=typeof Circuit!=="undefined"?Circuit:require("./circuit.js");

 const experiments=typeof Experiments!=="undefined"?Experiments:require("./experiments.js");
 const extraScenes=[
 {
  "id": "coil-turns",
  "course": "g5",
  "title": "コイルをたくさん巻くと？",
  "variable": "コイルの巻き数",
  "experiment": "coil",
  "related": "5-1",
  "metric": "磁力の目安",
  "unit": "相対値",
  "options": [
   [
    "40回",
    "120回"
   ],
   [
    "80回",
    "160回"
   ]
  ],
  "inputs": [
   [
    {
     "n": 40
    },
    {
     "n": 120
    }
   ],
   [
    {
     "n": 80
    },
    {
     "n": 160
    }
   ]
  ],
  "fixed": [
   "電流0.5 A・同じ形のモデル",
   "電流0.5 A・同じ形のモデル"
  ],
  "context": [
   "40回と120回",
   "80回と160回"
  ],
  "explain": "同じ電流なら、このモデルでは巻き数が多いほど磁力の目安が大きくなる。実物では鉄心・形・距離にも左右される。",
  "intro": "先生が選んだコイル、鉄心、鉄クリップ、低電圧電源と計器。",
  "art": "coil"
 },
 {
  "id": "coil-current",
  "course": "g5",
  "title": "電流を大きくすると？",
  "variable": "コイルを流れる電流",
  "experiment": "coilCurrent",
  "related": "5-2",
  "metric": "磁力の目安",
  "unit": "相対値",
  "options": [
   [
    "0.2 A",
    "0.6 A"
   ],
   [
    "0.4 A",
    "0.8 A"
   ]
  ],
  "inputs": [
   [
    {
     "i": 0.2
    },
    {
     "i": 0.6
    }
   ],
   [
    {
     "i": 0.4
    },
    {
     "i": 0.8
    }
   ]
  ],
  "fixed": [
   "巻き数100回・同じ形のモデル",
   "巻き数100回・同じ形のモデル"
  ],
  "context": [
   "0.2 Aと0.6 A",
   "0.4 Aと0.8 A"
  ],
  "explain": "巻き数が同じなら、このモデルでは電流が大きいほど磁力の目安が大きくなる。実物では定格を超えないようにする。",
  "intro": "先生が選んだコイル、鉄心、鉄クリップ、低電圧電源と計器。",
  "art": "coil"
 },
 {
  "id": "generator-speed",
  "course": "g6",
  "title": "発電機を速く回すと？",
  "variable": "発電機を回す速さ",
  "experiment": "generator",
  "related": "6-1",
  "metric": "無負荷の電圧",
  "unit": "V",
  "options": [
   [
    "60回/分",
    "120回/分"
   ],
   [
    "90回/分",
    "180回/分"
   ]
  ],
  "inputs": [
   [
    {
     "rpm": 60
    },
    {
     "rpm": 120
    }
   ],
   [
    {
     "rpm": 90
    },
    {
     "rpm": 180
    }
   ]
  ],
  "fixed": [
   "同じ発電機・無負荷モデル",
   "同じ発電機・無負荷モデル"
  ],
  "context": [
   "60回/分と120回/分",
   "90回/分と180回/分"
  ],
  "explain": "このモデルでは回す速さが2倍になると無負荷電圧も2倍。電圧だけでは発電した電力量は分からない。",
  "intro": "先生が指定した手回し発電機と適合する測定器。",
  "art": "generator"
 },
 {
  "id": "solar-light",
  "course": "g6",
  "title": "光の強さを変えると？",
  "variable": "光の強さ",
  "experiment": "solar",
  "related": "6-2",
  "metric": "発電電力",
  "unit": "W",
  "options": [
   [
    "25%",
    "75%"
   ],
   [
    "20%",
    "80%"
   ]
  ],
  "inputs": [
   [
    {
     "sun": 25
    },
    {
     "sun": 75
    }
   ],
   [
    {
     "sun": 20
    },
    {
     "sun": 80
    }
   ]
  ],
  "fixed": [
   "同じ光電池・負荷・温度（モデル）",
   "同じ光電池・負荷・温度（モデル）"
  ],
  "context": [
   "25%と75%",
   "20%と80%"
  ],
  "explain": "このモデルでは光が強いほど発電電力が大きい。光の強さは相対的な設定で実際の照度・効率ではない。",
  "intro": "先生が指定した光電池、光源と測定器。光を集める器具は使わない。",
  "art": "solar"
 },
 {
  "id": "charge-time",
  "course": "g6",
  "title": "充電する時間を変えると？",
  "variable": "充電時間",
  "experiment": "charge",
  "related": "6-3",
  "metric": "コンデンサーの電圧",
  "unit": "V",
  "options": [
   [
    "2秒",
    "6秒"
   ],
   [
    "1秒",
    "4秒"
   ]
  ],
  "inputs": [
   [
    {
     "t": 2,
     "mode": 0
    },
    {
     "t": 6,
     "mode": 0
    }
   ],
   [
    {
     "t": 1,
     "mode": 0
    },
    {
     "t": 4,
     "mode": 0
    }
   ]
  ],
  "fixed": [
   "0 Vから充電・上限3 V・時定数2秒",
   "0 Vから充電・上限3 V・時定数2秒"
  ],
  "context": [
   "2秒と6秒",
   "1秒と4秒"
  ],
  "explain": "時間が長いほど、このモデルの電圧は3 Vに近づく。時間を2倍にしても電圧が必ず2倍になるわけではない。",
  "intro": "先生が指定した低電圧器具。実物の残留電荷、極性、定格は先生が確認する。",
  "art": "capacitor"
 },
 {
  "id": "lamp-duration",
  "course": "g6",
  "title": "同じ電気で長く光るのは？",
  "variable": "点灯する器具",
  "experiment": "energy",
  "related": "6-4",
  "metric": "点灯時間",
  "unit": "秒",
  "options": [
   [
    "LED",
    "豆電球"
   ],
   [
    "LED",
    "豆電球"
   ]
  ],
  "inputs": [
   [
    {
     "energy": 2,
     "device": "LED"
    },
    {
     "energy": 2,
     "device": "豆電球"
    }
   ],
   [
    {
     "energy": 6,
     "device": "LED"
    },
    {
     "energy": 6,
     "device": "豆電球"
    }
   ]
  ],
  "fixed": [
   "各器具に独立して2 J・同じ明るさを仮定",
   "各器具に独立して6 J・同じ明るさを仮定"
  ],
  "context": [
   "それぞれ2 J",
   "それぞれ6 J"
  ],
  "explain": "同じ明るさを仮定した一定電力モデルでは、使う電力が小さいLEDの点灯時間が長い。実物の点灯時間や同じ明るさを保証しない。",
  "intro": "先生が指定したLED、豆電球と適合する低電圧器具。定格と安全な接続は先生が確認する。",
  "art": "energy"
 },
 {
  "id": "power-voltage",
  "course": "mid",
  "title": "電圧を変えると電力は？",
  "variable": "電圧",
  "experiment": "power",
  "related": "m-6",
  "metric": "電力",
  "unit": "W",
  "options": [
   [
    "3 V",
    "6 V"
   ],
   [
    "4 V",
    "8 V"
   ]
  ],
  "inputs": [
   [
    {
     "i": 0.5,
     "t": 10,
     "v": 3
    },
    {
     "i": 0.5,
     "t": 10,
     "v": 6
    }
   ],
   [
    {
     "i": 0.5,
     "t": 10,
     "v": 4
    },
    {
     "i": 0.5,
     "t": 10,
     "v": 8
    }
   ]
  ],
  "fixed": [
   "電流0.5 A・使用時間10分を固定した理想比較",
   "電流0.5 A・使用時間10分を固定した理想比較"
  ],
  "context": [
   "3 V と 6 V",
   "4 V と 8 V"
  ],
  "explain": "P=VI。電流を一定に保つモデルでは、電圧を2倍にすると電力も2倍。抵抗が一定の回路とは異なる条件です。",
  "intro": "このテーマは画面内の理想モデルで比較します。実物・通電実験は先生が選んだ安全な器具と指導計画に従ってください。",
  "art": "power"
 },
 {
  "id": "magnet-distance",
  "course": "mid",
  "title": "導線から離れると磁界は？",
  "variable": "導線からの距離",
  "experiment": "magnet",
  "related": "m-7",
  "metric": "磁束密度",
  "unit": "μT",
  "options": [
   [
    "2 cm",
    "4 cm"
   ],
   [
    "3 cm",
    "6 cm"
   ]
  ],
  "inputs": [
   [
    {
     "i": 2,
     "d": 2
    },
    {
     "i": 2,
     "d": 4
    }
   ],
   [
    {
     "i": 2,
     "d": 3
    },
    {
     "i": 2,
     "d": 6
    }
   ]
  ],
  "fixed": [
   "電流2 A・十分長い直線導線・空気中の近似",
   "電流2 A・十分長い直線導線・空気中の近似"
  ],
  "context": [
   "2 cm と 4 cm",
   "3 cm と 6 cm"
  ],
  "explain": "同じ電流ならB=μ₀I/(2πr)。距離が2倍になると磁束密度は半分。実物の磁界には周囲の影響もあります。",
  "intro": "このテーマは画面内の理想モデルで比較します。実物・通電実験は先生が選んだ安全な器具と指導計画に従ってください。",
  "art": "distance"
 },
 {
  "id": "induction-speed",
  "course": "mid",
  "title": "磁石を速く動かすと？",
  "variable": "同じ向きに動かす速さ",
  "experiment": "induction",
  "related": "m-8",
  "metric": "誘導起電力",
  "unit": "V",
  "options": [
   [
    "2（相対）",
    "6（相対）"
   ],
   [
    "4（相対）",
    "8（相対）"
   ]
  ],
  "inputs": [
   [
    {
     "speed": 2
    },
    {
     "speed": 6
    }
   ],
   [
    {
     "speed": 4
    },
    {
     "speed": 8
    }
   ]
  ],
  "fixed": [
   "同じ位置・コイル・磁石・動く向きの近似",
   "同じ位置・コイル・磁石・動く向きの近似"
  ],
  "context": [
   "2（相対） と 6（相対）",
   "4（相対） と 8（相対）"
  ],
  "explain": "このモデルでは速さが大きいほど誘導起電力が大きい。同じ位置での磁束変化率を近似しており、実機の出力を保証しません。",
  "intro": "このテーマは画面内の理想モデルで比較します。実物・通電実験は先生が選んだ安全な器具と指導計画に従ってください。",
  "art": "induction"
 },
 {
  "id": "ac-amplitude",
  "course": "mid",
  "title": "交流の最大電圧を変えると？",
  "variable": "最大電圧",
  "experiment": "ac",
  "related": "m-9",
  "metric": "実効値",
  "unit": "V",
  "options": [
   [
    "2 V",
    "4 V"
   ],
   [
    "3 V",
    "6 V"
   ]
  ],
  "inputs": [
   [
    {
     "f": 2,
     "v": 2
    },
    {
     "f": 2,
     "v": 4
    }
   ],
   [
    {
     "f": 2,
     "v": 3
    },
    {
     "f": 2,
     "v": 6
    }
   ]
  ],
  "fixed": [
   "周波数2 Hz・正弦波・同じ観察時間",
   "周波数2 Hz・正弦波・同じ観察時間"
  ],
  "context": [
   "2 V と 4 V",
   "3 V と 6 V"
  ],
  "explain": "正弦波では実効値=最大電圧÷√2。周波数を固定し最大電圧だけを変えています。家庭用電源の実験ではありません。",
  "intro": "このテーマは画面内の理想モデルで比較します。実物・通電実験は先生が選んだ安全な器具と指導計画に従ってください。",
  "art": "wave"
 },
 {
  "id": "coulomb-distance",
  "course": "high",
  "title": "電荷の距離と静電気力",
  "variable": "電荷間の距離",
  "experiment": "coulomb",
  "related": "h-1",
  "metric": "静電気力の大きさ",
  "unit": "N",
  "options": [
   [
    "10 cm",
    "20 cm"
   ],
   [
    "15 cm",
    "30 cm"
   ]
  ],
  "inputs": [
   [
    {
     "q1": 2,
     "q2": 2,
     "d": 10
    },
    {
     "q1": 2,
     "q2": 2,
     "d": 20
    }
   ],
   [
    {
     "q1": 2,
     "q2": 2,
     "d": 15
    },
    {
     "q1": 2,
     "q2": 2,
     "d": 30
    }
   ]
  ],
  "fixed": [
   "点電荷+2 μCずつ・真空中",
   "点電荷+2 μCずつ・真空中"
  ],
  "context": [
   "10 cm と 20 cm",
   "15 cm と 30 cm"
  ],
  "explain": "クーロンの法則 F=k|q₁q₂|/r²。距離を2倍にすると力の大きさは1/4。ここでは同符号なので斥力。",
  "intro": "このテーマは画面内の理想モデルで比較します。実物・通電実験は先生が選んだ安全な器具と指導計画に従ってください。",
  "art": "charges"
 },
 {
  "id": "field-gap",
  "course": "high",
  "title": "極板間隔と電場の強さ",
  "variable": "極板間距離",
  "experiment": "field",
  "related": "h-2",
  "metric": "電場の強さ",
  "unit": "V/m",
  "options": [
   [
    "2 cm",
    "4 cm"
   ],
   [
    "3 cm",
    "6 cm"
   ]
  ],
  "inputs": [
   [
    {
     "v": 60,
     "d": 2
    },
    {
     "v": 60,
     "d": 4
    }
   ],
   [
    {
     "v": 60,
     "d": 3
    },
    {
     "v": 60,
     "d": 6
    }
   ]
  ],
  "fixed": [
   "電位差60 V・端効果を無視した平行板",
   "電位差60 V・端効果を無視した平行板"
  ],
  "context": [
   "2 cm と 4 cm",
   "3 cm と 6 cm"
  ],
  "explain": "E=V/d。電位差が同じなら間隔を2倍にすると電場の強さは半分。理想モデルの比較です。",
  "intro": "このテーマは画面内の理想モデルで比較します。実物・通電実験は先生が選んだ安全な器具と指導計画に従ってください。",
  "art": "plates"
 },
 {
  "id": "cap-gap",
  "course": "high",
  "title": "極板間隔と静電容量",
  "variable": "極板間隔",
  "experiment": "capacitor",
  "related": "h-3",
  "metric": "静電容量",
  "unit": "pF",
  "options": [
   [
    "2 mm",
    "4 mm"
   ],
   [
    "3 mm",
    "6 mm"
   ]
  ],
  "inputs": [
   [
    {
     "s": 60,
     "d": 2
    },
    {
     "s": 60,
     "d": 4
    }
   ],
   [
    {
     "s": 60,
     "d": 3
    },
    {
     "s": 60,
     "d": 6
    }
   ]
  ],
  "fixed": [
   "極板面積60 cm²・真空中・端効果なし",
   "極板面積60 cm²・真空中・端効果なし"
  ],
  "context": [
   "2 mm と 4 mm",
   "3 mm と 6 mm"
  ],
  "explain": "C=ε₀S/d。面積が一定なら間隔を2倍にすると静電容量は半分。",
  "intro": "このテーマは画面内の理想モデルで比較します。実物・通電実験は先生が選んだ安全な器具と指導計画に従ってください。",
  "art": "plates"
 },
 {
  "id": "rc-resistance",
  "course": "high",
  "title": "抵抗と充電の時定数",
  "variable": "抵抗",
  "experiment": "rc",
  "related": "h-4",
  "metric": "時定数",
  "unit": "s",
  "options": [
   [
    "2 kΩ",
    "4 kΩ"
   ],
   [
    "3 kΩ",
    "6 kΩ"
   ]
  ],
  "inputs": [
   [
    {
     "cap": 500,
     "r": 2
    },
    {
     "cap": 500,
     "r": 4
    }
   ],
   [
    {
     "cap": 500,
     "r": 3
    },
    {
     "cap": 500,
     "r": 6
    }
   ]
  ],
  "fixed": [
   "静電容量500 μF・理想電源5 V",
   "静電容量500 μF・理想電源5 V"
  ],
  "context": [
   "2 kΩ と 4 kΩ",
   "3 kΩ と 6 kΩ"
  ],
  "explain": "τ=RC。容量が一定なら抵抗を2倍にすると時定数は2倍。一定の割合まで充電する時間も2倍になります。",
  "intro": "このテーマは画面内の理想モデルで比較します。実物・通電実験は先生が選んだ安全な器具と指導計画に従ってください。",
  "art": "rc"
 },
 {
  "id": "rlc-frequency",
  "course": "high",
  "title": "周波数とRLC回路の電流",
  "variable": "周波数",
  "experiment": "rlc",
  "related": "h-5",
  "metric": "電流（実効値）",
  "unit": "A",
  "options": [
   [
    "20 Hz",
    "50 Hz"
   ],
   [
    "50 Hz",
    "100 Hz"
   ]
  ],
  "inputs": [
   [
    {
     "r": 10,
     "f": 20
    },
    {
     "r": 10,
     "f": 50
    }
   ],
   [
    {
     "r": 10,
     "f": 50
    },
    {
     "r": 10,
     "f": 100
    }
   ]
  ],
  "fixed": [
   "直列RLC・R=10 Ω・L=0.1 H・C=100 μF・実効電圧5 V",
   "直列RLC・R=10 Ω・L=0.1 H・C=100 μF・実効電圧5 V"
  ],
  "context": [
   "20 Hz と 50 Hz",
   "50 Hz と 100 Hz"
  ],
  "explain": "電流は5/Z。共振周波数付近（約50.3 Hz）で大きくなり、周波数を上げ続けても電流が増え続けるわけではありません。",
  "intro": "このテーマは画面内の理想モデルで比較します。実物・通電実験は先生が選んだ安全な器具と指導計画に従ってください。",
  "art": "rlc"
 },
 {
  "id": "transformer-turns",
  "course": "high",
  "title": "二次巻き数と二次電圧",
  "variable": "二次巻き数",
  "experiment": "transformer",
  "related": "h-6",
  "metric": "二次電圧（実効値）",
  "unit": "V",
  "options": [
   [
    "100 回",
    "200 回"
   ],
   [
    "300 回",
    "600 回"
   ]
  ],
  "inputs": [
   [
    {
     "n1": 200,
     "n2": 100
    },
    {
     "n1": 200,
     "n2": 200
    }
   ],
   [
    {
     "n1": 200,
     "n2": 300
    },
    {
     "n1": 200,
     "n2": 600
    }
   ]
  ],
  "fixed": [
   "一次巻き数200回・一次交流6 V（実効値）・理想変圧器",
   "一次巻き数200回・一次交流6 V（実効値）・理想変圧器"
  ],
  "context": [
   "100 回 と 200 回",
   "300 回 と 600 回"
  ],
  "explain": "V₂/V₁=N₂/N₁。一次条件が一定なら二次巻き数を2倍にすると二次電圧も2倍。実物の損失や安全性は別です。",
  "intro": "このテーマは画面内の理想モデルで比較します。実物・通電実験は先生が選んだ安全な器具と指導計画に従ってください。",
  "art": "transformer"
 },
 {
  "id": "lorentz-angle",
  "course": "high",
  "title": "速度と磁界の角度を変えると？",
  "variable": "速度と磁界の角度",
  "experiment": "lorentz",
  "related": "h-7",
  "metric": "磁気力の大きさ",
  "unit": "×10⁻¹⁴ N",
  "options": [
   [
    "0°",
    "90°"
   ],
   [
    "30°",
    "90°"
   ]
  ],
  "inputs": [
   [
    {
     "v": 2,
     "b": 0.5,
     "angle": 0
    },
    {
     "v": 2,
     "b": 0.5,
     "angle": 90
    }
   ],
   [
    {
     "v": 2,
     "b": 0.5,
     "angle": 30
    },
    {
     "v": 2,
     "b": 0.5,
     "angle": 90
    }
   ]
  ],
  "fixed": [
   "素電荷の大きさ・速さ2×10⁵ m/s・磁束密度0.5 T",
   "素電荷の大きさ・速さ2×10⁵ m/s・磁束密度0.5 T"
  ],
  "context": [
   "0° と 90°",
   "30° と 90°"
  ],
  "explain": "F=|q|vB sinθ。平行では0、直交では最大。ここでは力の大きさだけを比較しています。",
  "intro": "このテーマは画面内の理想モデルで比較します。実物・通電実験は先生が選んだ安全な器具と指導計画に従ってください。",
  "art": "angle"
 }
];
 const scene=(id,round=0)=>{
  if(![0,1].includes(round))return null;
  const old=comparison.scene(id);
  if(old)return {...old,circuit:true,context:"電池1個 "+(round===0?"1.5":"1.2")+" V",fixedLabel:old.fixed+"・電池1個は"+(round===0?"1.5":"1.2")+" V",model:"豆電球は固定抵抗10 Ω、電池1個の内部抵抗は0.15 Ω。電力は明るさの目安で、実物の明るさ・温度・電池の寿命を再現するものではありません。"};
  const item=extraScenes.find(s=>s.id===id);if(!item||![0,1].includes(round))return null;
  return {...item,circuit:false,key:"value",options:item.options[round],fixed:item.fixed[round],fixedLabel:item.fixed[round],context:item.context[round],inputs:item.inputs[round],model:experiments[item.experiment].model};
 };
 const scenes=[...comparison.scenes.map(s=>scene(s.id)),...extraScenes.map(s=>scene(s.id))];
 function labMeasure(s,choice){
  const input=s.inputs[choice],result=experiments[s.experiment].calc(input);
  return {value:s.experiment==="energy"?result.bars.find(b=>b[0]===input.device)[1]:result.value};
 }
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
 function diagram(s,choice,measured=false,result=null,settings={}){
  if(s.circuit)return comparison.diagram(s.id,choice,measured,result,settings);
  const label=s.options[choice],art=s.art,input=s.inputs[choice];
  let shape="";

  // Input diagrams depict settings, not the unrevealed measurement.
  if(art==="coil"){
   const turns=s.experiment==="coil"?input.n:100,loops=Math.round(turns/20),left=74,right=246;
   shape='<path d="M42 77H278" stroke="#7d929d" stroke-width="21" stroke-linecap="round"/><g stroke="#a2662d" stroke-width="4" fill="none" data-iq-coil-turns="'+turns+'">'+Array.from({length:loops},(_,i)=>'<ellipse cx="'+(left+(right-left)*i/Math.max(1,loops-1))+'" cy="77" rx="10" ry="35"/>').join("")+'</g><path d="M74 111V128H43M246 111V128H277" stroke="#a2662d" stroke-width="4" fill="none"/><text x="160" y="27" text-anchor="middle" style="font-size:13px" fill="#36576c">'+(s.experiment==="coil"?"電流 0.5 A":"巻き数 100 回")+'</text>';
   if(s.experiment==="coilCurrent"){
    const w=190*input.i;
    shape+='<rect x="65" y="130" width="190" height="7" rx="3" fill="#d8e3e8"/><rect x="65" y="130" width="'+w+'" height="7" rx="3" fill="#36576c" data-iq-current-setting="'+input.i+'"/>';
   }
  }
  if(art==="generator"){
   const ticks=Math.round(input.rpm/30);
   shape='<rect x="83" y="36" width="154" height="82" rx="12" fill="#e0e9ed" stroke="#36576c" stroke-width="3"/><circle cx="160" cy="77" r="25" fill="#fff" stroke="#36576c" stroke-width="3"/><path d="M160 77L182 59H207V44" stroke="#36576c" fill="none" stroke-width="6" stroke-linecap="round"/><circle cx="207" cy="44" r="6" fill="#a2662d"/><g stroke="#a2662d" stroke-width="3" fill="none" data-iq-crank-setting="'+input.rpm+'">'+Array.from({length:ticks},(_,i)=>'<path d="M'+(36+i*8)+' 52v45" stroke-dasharray="8 6"/>').join("")+'</g><text x="160" y="132" text-anchor="middle" style="font-size:12px" fill="#435a68">回す速さの目安</text>';
  }
  if(art==="solar"){
   const rays=Math.round(input.sun/10);
   shape='<g fill="none" stroke="#a2662d" stroke-width="3"><circle cx="51" cy="43" r="17"/><path d="M51 15V6M23 43H14M79 43H88M31 23L23 15M71 23L79 15M51 71V80"/></g><g data-iq-light-setting="'+input.sun+'" stroke="#b47b26" stroke-width="3" fill="none">'+Array.from({length:rays},(_,i)=>{const y=35+90*i/Math.max(1,rays-1);return '<path d="M88 '+y+'H137m0 0-7-4m7 4-7 4"/>'}).join("")+'</g><rect x="148" y="35" width="115" height="90" rx="4" fill="#36576c" stroke="#203d4d" stroke-width="3"/><path d="M148 65H263M148 95H263M177 35V125M206 35V125M235 35V125" stroke="#d6e6ed" fill="none" stroke-width="2"/>';
  }
  if(art==="capacitor"){
   const angle=input.t/10*2*Math.PI,x=211+28*Math.sin(angle),y=77-28*Math.cos(angle);
   shape='<path d="M40 77H79M79 42V112M94 42V112M94 77H133" stroke="#36576c" fill="none" stroke-width="5"/><circle cx="211" cy="77" r="39" fill="#fff" stroke="#36576c" stroke-width="3"/><g stroke="#627c88" stroke-width="2">'+Array.from({length:10},(_,i)=>{const a=i*Math.PI/5;return '<path d="M'+(211+32*Math.sin(a))+' '+(77-32*Math.cos(a))+'L'+(211+37*Math.sin(a))+' '+(77-37*Math.cos(a))+'"/>'}).join("")+'</g><path d="M211 77L'+x+' '+y+'" stroke="#a2662d" stroke-width="4" stroke-linecap="round" data-iq-charge-setting="'+input.t+'"/><circle cx="211" cy="77" r="4" fill="#36576c"/><text x="211" y="128" text-anchor="middle" style="font-size:12px" fill="#435a68">一周10秒</text>';
  }
  if(art==="energy")shape=label==="LED"?'<path d="M65 80H127M127 52V108L182 80ZM182 52V108M182 80H250M192 46L213 25M213 25L202 27M213 25L211 36M216 55L237 34M237 34L226 36M237 34L235 45" stroke="#36576c" stroke-width="4" fill="none"/>':'<path d="M65 80H119M201 80H255" stroke="#36576c" stroke-width="4"/><circle cx="160" cy="80" r="41" fill="#fff" stroke="#36576c" stroke-width="3"/><path d="M136 56L184 104M184 56L136 104" stroke="#36576c" stroke-width="4"/>';

  if(art==="power")shape='<rect x="28" y="47" width="95" height="64" rx="9" fill="#e7eef2" stroke="#36576c" stroke-width="3"/><text x="75" y="75" text-anchor="middle" style="font-size:14px" fill="#36576c">電圧</text><text x="75" y="96" text-anchor="middle" style="font-size:20px;font-weight:bold" fill="#36576c">'+input.v+' V</text><path d="M124 79H194" stroke="#36576c" stroke-width="3"/><rect x="195" y="62" width="94" height="34" rx="5" fill="#fff" stroke="#36576c" stroke-width="3"/><text x="242" y="84" text-anchor="middle" style="font-size:16px" fill="#36576c">0.5 A</text>';
  if(art==="distance"||art==="charges"){
   const x=63+input.d*(art==="charges"?6.2:31);
   shape='<circle cx="63" cy="72" r="23" fill="#e6eff4" stroke="#36576c" stroke-width="3"/><text x="63" y="78" text-anchor="middle" style="font-size:20px;font-weight:bold" fill="#36576c">'+(art==="charges"?"+":"⊙")+'</text><circle cx="'+x+'" cy="72" r="'+(art==="charges"?23:8)+'" fill="'+(art==="charges"?"#e6eff4":"#b67e20")+'" stroke="#36576c" stroke-width="3"/>'+(art==="charges"?'<text x="'+x+'" y="78" text-anchor="middle" style="font-size:20px;font-weight:bold" fill="#36576c">+</text>':'')+'<path d="M63 106V120M'+x+' 106V120M63 115H'+x+'" stroke="#627c88" stroke-width="2"/>';
  }
  if(art==="induction"){
   shape='<rect x="36" y="54" width="78" height="42" rx="4" fill="#f0d6b6" stroke="#36576c" stroke-width="3"/><text x="55" y="81" text-anchor="middle" style="font-size:17px;font-weight:bold" fill="#36576c">N</text><text x="95" y="81" text-anchor="middle" style="font-size:17px;font-weight:bold" fill="#36576c">S</text><path d="M126 75H'+(146+input.speed*7)+'m0 0-9-6m9 6-9 6" fill="none" stroke="#a2662d" stroke-width="4"/><g stroke="#36576c" fill="none" stroke-width="3">'+Array.from({length:4},(_,i)=>'<ellipse cx="'+(232+i*17)+'" cy="75" rx="11" ry="33"/>').join("")+'</g>';
  }
  if(art==="wave"){
   const y=x=>76-input.v*7*Math.sin(4*Math.PI*x/240);
   shape='<path d="M40 26V126M40 76H280" fill="none" stroke="#a5bac4" stroke-width="2"/><polyline points="'+Array.from({length:121},(_,i)=>(40+i*2)+','+y(i*2).toFixed(2)).join(' ')+'" fill="none" stroke="#36576c" stroke-width="3"/><text x="280" y="125" text-anchor="end" style="font-size:12px" fill="#36576c">1秒・2 Hz</text>';
  }
  if(art==="plates"){
   const gap=input.d*22,x1=160-gap/2,x2=160+gap/2;
   shape='<path d="M'+x1+' 35V115M'+x2+' 35V115" stroke="#36576c" stroke-width="8"/><path d="M'+x1+' 126H'+x2+'" stroke="#a2662d" stroke-width="2"/><text x="'+(x1-13)+'" y="27" text-anchor="middle" style="font-size:15px" fill="#36576c">＋</text><text x="'+(x2+13)+'" y="27" text-anchor="middle" style="font-size:15px" fill="#36576c">−</text>';
  }
  if(art==="rc"||art==="rlc"){
   shape='<path d="M28 76H69M141 76H168M190 76H222M269 76H292" fill="none" stroke="#36576c" stroke-width="3"/><rect x="69" y="61" width="72" height="30" rx="3" fill="#fff" stroke="#36576c" stroke-width="3"/><path d="M168 52V100M190 52V100" stroke="#36576c" stroke-width="3"/>'+(art==="rlc"?'<path d="M222 76q0 -25 12 0q0 -25 12 0q0 -25 12 0q0 -25 11 0" fill="none" stroke="#a2662d" stroke-width="3"/>':'<path d="M222 76H269" stroke="#36576c" stroke-width="3"/>')+'<text x="105" y="50" text-anchor="middle" style="font-size:14px" fill="#36576c">'+(art==="rc"?input.r+" kΩ":"10 Ω")+'</text><text x="179" y="117" text-anchor="middle" style="font-size:14px" fill="#36576c">'+(art==="rc"?"500 μF":"100 μF")+'</text>';
  }
  if(art==="transformer"){
   const loops=Math.max(2,Math.round(input.n2/50));
   shape='<rect x="100" y="35" width="120" height="78" rx="9" fill="none" stroke="#9aadb4" stroke-width="16"/><g fill="none" stroke="#a2662d" stroke-width="3">'+Array.from({length:4},(_,i)=>'<ellipse cx="100" cy="'+(43+i*20)+'" rx="20" ry="6"/>').join("")+Array.from({length:loops},(_,i)=>'<ellipse cx="220" cy="'+(38+i*70/(loops-1))+'" rx="20" ry="4"/>').join("")+'</g><text x="100" y="132" text-anchor="middle" style="font-size:13px" fill="#36576c">一次200回</text>';
  }
  if(art==="angle"){
   const a=input.angle*Math.PI/180,x=78+93*Math.cos(a),y=114-93*Math.sin(a);
   shape='<path d="M78 114H250m0 0-10-6m10 6-10 6" stroke="#36576c" stroke-width="3" fill="none"/><path d="M78 114L'+x+' '+y+'" stroke="#a2662d" stroke-width="4"/><circle cx="'+x+'" cy="'+y+'" r="4" fill="#a2662d"/><text x="255" y="108" style="font-size:16px" fill="#36576c">B</text><text x="'+(x+5)+'" y="'+(y-8)+'" style="font-size:16px" fill="#a2662d">v</text>';
  }
  return '<svg class="cl-diagram" viewBox="0 0 320 204" role="img" aria-label="'+esc(s.title+" "+label+"・条件の模式図")+'"><rect x="8" y="8" width="304" height="188" rx="12" fill="#fffdf8" stroke="#a5bac4"/>'+shape+'<text x="160" y="151" text-anchor="middle" style="font-size:19px;font-weight:bold" fill="#254c5c">'+esc(label)+'</text><text x="160" y="178" text-anchor="middle" style="font-size:13px" fill="#435a68">条件の模式図（実物・実測ではない）</text></svg>';
 }
 const ids=scenes.map(s=>s.id),choices=["a","b","same"],predictions=[...choices,"unsure"];
 const maxAttempts=12,maxNoteChars=1000;
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const clone=v=>JSON.parse(JSON.stringify(v));
 const check=(ok,message)=>{if(!ok)throw Error("実験ノートの保存形式を確認してください："+message)};
 function plain(v){
  if(!v||typeof v!=="object"||Array.isArray(v))return false;
  const p=Object.getPrototypeOf(v);
  return p===null||p===Object.prototype||(Object.getPrototypeOf(p)===null&&own(p,"constructor")&&typeof p.constructor==="function"&&p.constructor.name==="Object");
 }
 const fields=(v,keys)=>plain(v)&&Object.keys(v).length===keys.length&&keys.every(k=>own(v,k));
 const roundFields=["a","b","prediction","measured","evidence","attempts","hintUsed","reason","question"];
 const freshRound=n=>({a:n===0?0:1,b:n===0?1:0,prediction:null,measured:false,evidence:null,attempts:[],hintUsed:false,reason:"",question:""});
 function validateRound(r){
  check(fields(r,roundFields),"活動の項目");
  check([0,1].includes(r.a)&&[0,1].includes(r.b),"比較する条件");
  check(r.prediction===null||predictions.includes(r.prediction),"予想");
  check(typeof r.measured==="boolean"&&typeof r.hintUsed==="boolean","測定・支援の記録");
  check(r.evidence===null||choices.includes(r.evidence),"根拠");
  check(Array.isArray(r.attempts)&&r.attempts.length<=maxAttempts,"確かめた回数");
  check(typeof r.reason==="string"&&r.reason.length<=maxNoteChars&&typeof r.question==="string"&&r.question.length<=maxNoteChars,"記入した文");
  check(!r.measured||r.prediction!==null,"測定前の予想");
  check(r.measured||(!r.attempts.length&&r.evidence===null),"測定前の根拠");
  let supported=false;
  for(const attempt of r.attempts){
   check(fields(attempt,["answer","hintUsed"])&&choices.includes(attempt.answer)&&typeof attempt.hintUsed==="boolean","根拠の履歴");
   check(!supported||attempt.hintUsed,"支援の履歴");
   supported=supported||attempt.hintUsed;
  }
  check(!supported||r.hintUsed,"支援の状態");
  check(r.attempts.length?r.evidence===r.attempts.at(-1).answer:r.evidence===null,"根拠と履歴の一致");
  return r;
 }
 function validateState(state){
  check(fields(state,["schemaVersion","id","round","rounds"])&&state.schemaVersion===1&&ids.includes(state.id),"活動の版・ID");
  check([0,1].includes(state.round)&&Array.isArray(state.rounds)&&state.rounds.length===2,"活動の順序");
  state.rounds.forEach(validateRound);
  if(state.round===0){
   const r=state.rounds[1],f=freshRound(1);
   check(roundFields.every(k=>k==="attempts"?r.attempts.length===0:r[k]===f[k]),"未実施の活動");
  }else check(state.rounds[0].measured&&state.rounds[0].attempts.length>0,"最初の活動の記録");
  return state;
 }
 function start(id){return ids.includes(id)?{schemaVersion:1,id,round:0,rounds:[freshRound(0),freshRound(1)]}:null}
 function update(state,fn){
  validateState(state);
  const next=clone(state),r=next.rounds[next.round];
  if(fn(r,next)===false)return state;
  return validateState(next);
 }
 function choose(state,side,choice){
  return update(state,r=>{
   if(!["a","b"].includes(side)||![0,1].includes(choice)||r[side]===choice)return false;
   r[side]=choice;r.prediction=null;r.measured=false;r.evidence=null;r.attempts=[];
   // A hint already seen remains part of the current activity's support history.
  });
 }
 function predict(state,value){
  return update(state,r=>{if(r.measured||!predictions.includes(value)||r.prediction===value)return false;r.prediction=value});
 }
 function measure(state){return update(state,r=>{if(r.measured||r.prediction===null)return false;r.measured=true})}
 function answer(state,value){
  return update(state,r=>{
   if(!r.measured||!choices.includes(value)||r.attempts.length>=maxAttempts)return false;
   const last=r.attempts.at(-1);if(last?.answer===value&&last.hintUsed===r.hintUsed)return false;
   r.evidence=value;r.attempts.push({answer:value,hintUsed:r.hintUsed});
  });
 }
 function hint(state){return update(state,r=>{if(r.hintUsed)return false;r.hintUsed=true})}
 function note(state,text,field="reason"){
  return update(state,r=>{if(!["reason","question"].includes(field)||typeof text!=="string")return false;const value=text.slice(0,maxNoteChars);if(r[field]===value)return false;r[field]=value});
 }
 function next(state){
  return update(state,(r,s)=>{if(s.round!==0||!r.measured||!r.attempts.length)return false;s.round=1});
 }
 function restart(state){validateState(state);return start(state.id)}
 function progress(state){
  validateState(state);const current=state.rounds[state.round],checkedRounds=state.rounds.filter(r=>r.measured&&r.attempts.length>0).length;
  return {round:state.round,totalRounds:2,checkedRounds,completed:state.round===1&&checkedRounds===2,stage:current.attempts.length?"complete":current.measured?"explain":current.prediction!==null?"observe":"predict"};
 }
 function derive(state,roundIndex=state?.round){
  validateState(state);
  check([0,1].includes(roundIndex)&&roundIndex<=state.round,"表示する活動");
  const topic=scene(state.id,roundIndex),current=state.rounds[roundIndex],cellVoltage=topic.circuit?(roundIndex===0?1.5:1.2):null,settings=topic.circuit?{cellVoltage}:{};
  const circuits=topic.circuit?{a:comparison.build(state.id,current.a,settings),b:comparison.build(state.id,current.b,settings)}:null;
  const measurements=topic.circuit?{a:comparison.measure(state.id,current.a,solver,settings),b:comparison.measure(state.id,current.b,solver,settings)}:{a:labMeasure(topic,current.a),b:labMeasure(topic,current.b)};
  const difference=measurements.a[topic.key]-measurements.b[topic.key],winner=Math.abs(difference)<1e-7?"same":difference>0?"a":"b";
  const first=current.attempts[0];
  return {scene:topic,current,cellVoltage,settings,circuits,measurements,winner,controlled:current.a!==current.b,
   predictionCorrect:current.prediction===null||current.prediction==="unsure"?null:current.prediction===winner,
   evidenceCorrect:current.evidence===null?null:current.evidence===winner,
   firstEvidenceCorrect:first?first.answer===winner:null,supportUsed:current.hintUsed,
   independentEvidence:!!first&&first.answer===winner&&current.attempts.length===1&&!current.hintUsed,
   ...progress(state),round:roundIndex,stage:current.attempts.length?"complete":current.measured?"explain":current.prediction!==null?"observe":"predict"};
 }

 // Observation playback is derived from a measured round only. It has no storage or grading.
 function observationConfig(d){
  if(!d?.current?.measured||!["charge-time","lamp-duration"].includes(d.scene?.id))return null;
  const kind=d.scene.id==="charge-time"?"charge":"lamp";
  const tracks=["a","b"].map(side=>{
   const choice=d.current[side],input=d.scene.inputs[choice],end=kind==="charge"?input.t:d.measurements[side].value;
   return {side,label:d.scene.options[choice],end,energy:kind==="lamp"?input.energy:null,final:d.measurements[side].value};
  });
  return {kind,tracks,maxTime:Math.max(...tracks.map(t=>t.end))};
 }
 function observationFrame(config,time){
  if(!config||!["charge","lamp"].includes(config.kind)||!Number.isFinite(time)||!Number.isFinite(config.maxTime)||config.maxTime<=0)return null;
  const elapsed=Math.max(0,Math.min(config.maxTime,time));
  const tracks=config.tracks.map(track=>{
   const t=Math.min(track.end,elapsed),ended=elapsed>=track.end;
   if(config.kind==="charge"){
    const value=ended?track.final:experiments.charge.calc({t,mode:0}).value;
    return {...track,time:t,ended,value,fraction:value/3,unit:"V"};
   }
   const value=ended?0:Math.max(0,track.energy*(1-t/track.end));
   return {...track,time:t,ended,value,fraction:value/track.energy,unit:"J"};
  });
  return {kind:config.kind,elapsed,maxTime:config.maxTime,tracks};
 }

 const emptyStore=()=>({schemaVersion:1,entries:{}});
 function validDate(value){
  return typeof value==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString()===value;
 }
 function validateStore(store){
  check(fields(store,["schemaVersion","entries"])&&store.schemaVersion===1&&plain(store.entries),"ノートの版・一覧");
  check(Object.keys(store.entries).length<=ids.length,"ノートの件数");
  for(const [id,entry] of Object.entries(store.entries)){
   check(ids.includes(id)&&fields(entry,["state","savedAt"]),"ノートのID・項目");
   validateState(entry.state);check(entry.state.id===id&&validDate(entry.savedAt),"ノートのID・保存日時");
  }
  return store;
 }
 function save(store,state,savedAt){
  validateStore(store);validateState(state);check(validDate(savedAt),"保存日時");
  const result=clone(store);result.entries[state.id]={state:clone(state),savedAt};return validateStore(result);
 }
 function resume(store,id){validateStore(store);return own(store.entries,id)?clone(store.entries[id].state):null}
 function remove(store,id){validateStore(store);const result=clone(store);if(ids.includes(id))delete result.entries[id];return result}
 return {ids,scenes,scene,diagram,observationConfig,observationFrame,maxAttempts,maxNoteChars,start,choose,predict,measure,answer,hint,note,next,restart,derive,progress,validateState,emptyStore,validateStore,save,resume,remove};
})();
if(typeof module!=="undefined")module.exports=InquiryLab;
