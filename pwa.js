/* Browser-specific installation remains in the browser's menu. */
(function(){
 const target=document.getElementById("pwa-status");
 if(!target)return;
 if(!("serviceWorker" in navigator)||!window.isSecureContext){target.textContent="オフライン：この環境では未対応（HTTPS対応ブラウザが必要）";return}
 let ready=false,waiting=false,failed=false;
 const ownController=()=>{const worker=navigator.serviceWorker.controller;return !!worker&&worker.scriptURL===new URL("./sw.js",document.baseURI).href};
 const update=()=>{
  if(failed)target.textContent="オフライン：準備できませんでした。通信・端末設定を確認してください。";
  else if(waiting)target.textContent="新しい版を準備しました。必要な研究・設計を保存または書き出し、全画面を閉じて開き直してください。";
  else if(ownController())target.textContent=navigator.onLine===false?"オフラインで利用中":"オフライン対応済み（端末の保存設定によります）";
  else if(ready)target.textContent="オフライン準備済み。次に開くと有効になります。";
  else target.textContent="オフライン用のデータを準備中…";
 };
 navigator.serviceWorker.addEventListener("controllerchange",()=>{ready=true;waiting=false;update()});
 window.addEventListener("online",update);window.addEventListener("offline",update);update();
 navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"}).then(reg=>{
  const watch=()=>{waiting=!!reg.waiting;update();const worker=reg.installing;if(worker)worker.addEventListener("statechange",()=>{waiting=!!reg.waiting;if(worker.state==="installed")ready=true;if(worker.state==="redundant"&&!ownController())failed=true;update()})};
  reg.addEventListener("updatefound",watch);watch();return navigator.serviceWorker.ready;
 }).then(reg=>{if(reg.scope===new URL("./",document.baseURI).href)ready=true;update()}).catch(()=>{failed=true;update()});
})();
