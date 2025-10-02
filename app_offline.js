(function(){
  const {mapImageUrl,imageWidth,imageHeight,storageKey}=window.BOTW_CONFIG;
  const DATA=window.BOTW_DATA||{shrines:[],towers:[],koroks:[]};
  const progress = (()=>{try{return JSON.parse(localStorage.getItem(storageKey)||"{}")}catch(e){return {}}})();
  const save = (o)=>localStorage.setItem(storageKey, JSON.stringify(o));

  const map = L.map('map',{crs:L.CRS.Simple,minZoom:-2,maxZoom:2,zoomControl:true});
  const bounds=[[0,0],[imageHeight,imageWidth]];
  L.imageOverlay(mapImageUrl,bounds).addTo(map);
  map.fitBounds(bounds);

  const icon=(url,done)=>L.icon({iconUrl:url,iconSize:[28,28],iconAnchor:[14,28],className:done?'marker-done':''});
  const urls={shrine:'assets/shrine.svg',tower:'assets/tower.svg',korok:'assets/korok.svg'};
  const groups={shrine:L.layerGroup().addTo(map),tower:L.layerGroup().addTo(map),korok:L.layerGroup().addTo(map)};
  const all=[];
  [...DATA.shrines,...DATA.towers,...DATA.koroks].forEach(it=>{
    const done=!!progress[it.id];
    const m=L.marker([it.y,it.x],{icon:icon(urls[it.type],done)});
    const html=`<div><strong>${it.name||'(名称未設定)'}</strong><br/><small>${it.type}</small><br/><button class="toggle">${done?'未達に戻す':'達成にする'}</button></div>`;
    m.bindPopup(html);
    m.on('popupopen',e=>{
      e.popup._contentNode.querySelector('.toggle').addEventListener('click',()=>{
        if(progress[it.id]){ delete progress[it.id]; } else { progress[it.id]=true; }
        save(progress);
        m.setIcon(icon(urls[it.type],!!progress[it.id]));
        const p=m.getPopup();
        p.setContent(`<div><strong>${it.name||'(名称未設定)'}</strong><br/><small>${it.type}</small><br/><button class="toggle">${progress[it.id]?'未達に戻す':'達成にする'}</button></div>`);
      });
    });
    m.addTo(groups[it.type]); all.push(it);
  });
  const boxes=document.querySelectorAll('.filter');
  const apply=()=>boxes.forEach(b=>{ const t=b.dataset.type; if(b.checked) map.addLayer(groups[t]); else map.removeLayer(groups[t]); });
  boxes.forEach(b=>b.addEventListener('change',apply)); apply();

  const prog=()=>{ const total=all.length, done=Object.keys(progress).length; document.getElementById('progress').textContent=`進捗: ${done} / ${total}（${total?Math.round(done*100/total):0}%）`; };
  prog();
  document.getElementById('exportBtn').addEventListener('click',()=>{
    const blob=new Blob([JSON.stringify(progress,null,2)],{type:'application/json'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='botw_progress_export.json'; a.click(); URL.revokeObjectURL(a.href);
  });
  document.getElementById('importInput').addEventListener('change',ev=>{
    const f=ev.target.files[0]; if(!f) return;
    f.text().then(t=>{ try{ const o=JSON.parse(t); localStorage.setItem(storageKey,JSON.stringify(o)); location.reload(); }catch(e){ alert('読み込み失敗: JSON形式を確認してください'); } });
  });
  document.getElementById('resetBtn').addEventListener('click',()=>{ if(confirm('本当に進捗をリセットしますか？')){ localStorage.removeItem(storageKey); location.reload(); } });
})();