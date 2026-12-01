/* Local challenge history. No account, analytics or network service is used. */
(() => {
  const C=window.CW,key='cinderwake.challenge-history.v1';
  let records=[],savingAvailable=true;
  function read(){
    try{const value=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value.filter(r=>r&&r.id&&Number.isFinite(r.score)):[];}
    catch{return [];}
  }
  records=read();
  const box=document.createElement('div');box.id='homeRecords';
  document.querySelector('#intro section').appendChild(box);
  const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const time=seconds=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
  C.archiveRun=status=>{
    const s=C.s;if(!s.started)return;
    if(!s.runId){s.runId=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);s.startedAt=new Date().toISOString();}
    const record={id:s.runId,startedAt:s.startedAt,updatedAt:new Date().toISOString(),
      status:s.result||status,score:C.score(),goldEarned:s.goldEarned,goldHeld:s.gold,
      kills:s.kills,seconds:Math.floor(s.elapsed),wave:s.wave,shipLevel:s.shipLevel,
      weapon:s.weapon.kind,weaponLevel:s.weapon.level,hits:s.hits,misses:s.misses,
      pickups:s.pickupsCollected,arenaRadius:Math.round(s.arenaRadius)};
    const latest=read(),map=new Map([...records,...latest].map(row=>[row.id,row]));
    map.set(record.id,record);records=[...map.values()].sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
    try{localStorage.setItem(key,JSON.stringify(records));savingAvailable=true;}catch{savingAvailable=false;}
    C.renderRecords();
  };
  C.renderRecords=()=>{
    const zh=C.lang==='zh',last=records[0];
    const labels=zh?{title:'船长挑战档案',last:'上一局',score:'得分',gold:'获得金币',kills:'击沉',time:'时长',wave:'波次',level:'船体等级',empty:'你的第一段传奇将在这里存档。',saved:'挑战数据仅保存在这台设备的浏览器中。',error:'本浏览器无法保存数据，请允许本地存储。'}:
      {title:'CAPTAIN’S CHALLENGE LOG',last:'LAST VOYAGE',score:'SCORE',gold:'CROWNS EARNED',kills:'SHIPS SUNK',time:'TIME',wave:'WAVE',level:'SHIP LEVEL',empty:'Your first voyage will be recorded here.',saved:'Saved in this browser on this device. No network required.',error:'Local saving is unavailable. Please allow browser storage.'};
    const summary=last?`<div class="lastRun"><h3>${labels.last}</h3><div class="recordStats"><div><b>${last.score.toLocaleString()}</b><small>${labels.score}</small></div><div><b>${last.goldEarned}</b><small>${labels.gold}</small></div><div><b>${last.kills}</b><small>${labels.kills}</small></div><div><b>${time(last.seconds)}</b><small>${labels.time}</small></div></div></div>`:`<p class="emptyRecords">${labels.empty}</p>`;
    const rows=records.map(r=>`<tr><td>${escape(r.startedAt.slice(0,16).replace('T',' '))} UTC</td><td>${r.score}</td><td>${r.goldEarned}</td><td>${r.kills}</td><td>${time(r.seconds)}</td><td>${r.wave}</td><td>${r.shipLevel}/36</td></tr>`).join('');
    box.innerHTML=`<div class="recordTitle"><h3>${labels.title}</h3><span>${records.length} ${zh?'次挑战':'VOYAGES'}</span></div>${summary}${rows?`<div class="recordTable"><table><thead><tr><th>${zh?'开始时间':'STARTED'}</th><th>${labels.score}</th><th>${labels.gold}</th><th>${labels.kills}</th><th>${labels.time}</th><th>${labels.wave}</th><th>${labels.level}</th></tr></thead><tbody>${rows}</tbody></table></div>`:''}<small class="storageNote">${savingAvailable?labels.saved:labels.error}</small>`;
  };
  C.goHome=()=>{
    if(C.s.started)C.archiveRun(C.s.result||'retired');
    C.s=C.createState();C.keys={};C.seedSupplies();C.resetCamera?.();
    document.getElementById('intro').hidden=false;
    C.emit('modal');C.drawHUD();C.renderRecords();
  };
  C.listeners.push(type=>{if(type==='language')C.renderRecords();});
  addEventListener('pagehide',()=>{if(C.s.started)C.archiveRun(C.s.result||'in_progress');});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&C.s.started)C.archiveRun(C.s.result||'in_progress');});
  C.renderRecords();
})();
