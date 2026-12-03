# ⚡ でんきのほし
まなびたね理科シリーズの電気学習アプリ。v0.1.0

## コース
小3（5）、小4（5）、小5（3）、小6（4）、プログラミング（5）、中学（9）、高校（8）の39ミッションと自由実験室。回路16、独立実験18、プログラミング5。

- 部品・端子選択で配線、回路図と実物風表示の切り替え、測定値、断線と過負荷警告。
- 直流回路は節点解析。電池の内部抵抗0.15Ω、豆電球・モーター・コイルは抵抗近似、LEDは簡易ダイオード。交流・コンデンサー等は個別の理想化実験であり、自由回路の時間解析は未対応。
- 実験条件のスライダー、グラフ、比較記録、理解クイズ、達成状況、発明アルバム、印刷/PDF。
- micro:bit仮想センサー、条件ブロック、MakeCode用JavaScript出力、公式動画、Web Serialの実験的受信。
- 学習記録と回路はブラウザのlocalStorageに保存。サーバー送信・アカウント作成なし。ブラウザのデータ消去には注意。

## 起動・公開
外部ライブラリやビルドなし。index.htmlをWebサーバーから配信する。
ローカルでは python -m http.server 8000 を実行し http://localhost:8000/ を開く。
GitHub Pages: Settings → Pages → Deploy from a branch → main → / (root) → Save。
公開先候補 https://kou-no1.github.io/denki-no-hoshi/
まなびたね本体のリンク追加は別作業。

## micro:bit
1. ミッションで仮想センサーを試し、コードをコピー。
2. https://makecode.microbit.org/ を開き、JavaScript表示に貼り付ける。
3. データ対応USBケーブルでmicro:bitを接続しMakeCodeから転送。WebUSBが制限される場合はHEXをダウンロードしMICROBITドライブへ転送。
4. シリアル受信はMakeCodeの接続・シリアルを閉じたうえで、対応Chromeから試す。ブラウザの許可が必要。音センサーはV2。
5. 実機での動作・学校管理Chromebookのポリシーは未検証。アプリ内の直接フラッシュ機能は未対応。

公式参考: https://microbit.org/ja/get-started/getting-started/get-coding/ 、https://makecode.microbit.org/device/usb 、https://microbit.org/ja/get-started/features/sensors/
動画はmicro:bit Educational Foundationの公式教材へリンクし、選択したときだけ公式埋め込みを読み込む。

## 検証
Node.js 18以上: node tests.cjs
回路計算、教材データ、実験モデルの全スライダー範囲、簡易DOMによる39画面生成と全ミッションの達成条件を検証する。実ブラウザ、実機、動画再生のE2Eは別途必要。

## 安全
低電圧教育用の仮想実験。モデルの結果は実物の保証ではない。家庭用電源・危険な配線・短絡を実物で試さないこと。外部のモーターやセンサーの接続は先生や保護者の確認のもとで適切な駆動回路を使うこと。
