(() => {
  const C=window.CW,$=id=>document.getElementById(id),text=(id,value)=>$(id).textContent=C.translate?C.translate(String(value)):value;
  const markup=value=>C.markup?C.markup(value):value;
  const names=['Rigging','Guns','Pumps'];let noticeTimer,audio,ambience;
  function notify(message){text('notice',message);$('notice').style.opacity='1';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').style.opacity='0',3300);}
  function initAudio(){if(audio)return;audio=new (window.AudioContext||window.webkitAudioContext)();
    const buffer=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),arr=buffer.getChannelData(0);let prev=0;
    for(let i=0;i<arr.length;i++){prev=(prev+(Math.random()*2-1)*.05)/1.04;arr[i]=prev;}
    const src=audio.createBufferSource();src.buffer=buffer;src.loop=true;const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=600;
    ambience=audio.createGain();ambience.gain.value=0;src.connect(filter).connect(ambience).connect(audio.destination);src.start();
  }
  function tone(frequency,duration,kind='sine',volume=.08){if(!C.sound||!audio)return;const o=audio.createOscillator(),g=audio.createGain();o.type=kind;o.frequency.setValueAtTime(frequency,audio.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(20,frequency*.18),audio.currentTime+duration);g.gain.setValueAtTime(volume,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+duration);}
  C.listeners.push((type,data)=>{
    if(type==='notice')notify(C.translate?C.translate(data.text):data.text);
    if((type==='cannon'||type==='enemyCannon')&&!data.secondary)tone(95,.65,'sawtooth',type==='cannon'?.17:.07);
    if(type==='impact')tone(data.hit?135:380,.35,'triangle',.08);
    if(type==='sunk')tone(320,.8,'sine',.14);
    if(type==='update'){C.drawHUD();if(C.s.modal?.type==='port')renderPort();}
    if(type==='modal')renderModal();
    if(type==='language'){renderModal();C.drawHUD();}
  });
  function crewRows(){return names.map((name,i)=>`<div class="crewRow"><div><b>${name}</b><small>${i===0?`+${Math.round(C.s.crew[0]*2.5)}% helm response`:i===1?`${C.reloadTime().toFixed(1)}s reload · ${Math.round(C.power())} power`:`+${(C.s.crew[2]*.065).toFixed(2)} hull/s`}</small></div><button data-crew="${i}" data-delta="-1" aria-label="Move a hand from ${name}">−</button><span>${C.s.crew[i]}</span><button data-crew="${i}" data-delta="1" aria-label="Assign a hand to ${name}">+</button></div>`).join('');}
  let crewSignature='';
  function updateCrew(){const signature=JSON.stringify([C.s.crew,C.s.weapon,C.lang]);if(signature!==crewSignature){crewSignature=signature;$('crewRows').innerHTML=markup(crewRows());}}
  const gear=document.createElement('div');gear.id='equipment';$('crew').appendChild(gear);
  const shieldStats=document.createElement('div');shieldStats.id='shieldStats';$('ship').appendChild(shieldStats);
  document.querySelector('#intro small').textContent='AN ENDLESS PRIVATEER VOYAGE';
  document.querySelector('#intro h2').textContent='The Endless Reach';
  document.querySelector('#intro section > p').innerHTML='Break the blockade. Recover the salvage.<br>Every two fallen captains draw a stronger wave.';
  document.querySelector('#intro .introGrid div:last-child span').textContent='Salvage weapons. Raise your shields.';
  C.drawHUD=()=>{
    const s=C.s,p=C.ports[s.waypoint],nearest=C.nearestPort(),remaining=s.elapsed;
    text('knots',(s.speed/.514444).toFixed(1));text('canvasSetting',s.boostRemaining>0?'FULL SAIL BURST':s.sails>.8?'FULL CANVAS':s.sails>.1?'REEFED SAILS':'SAILS FURLED');
    text('hullText',Math.ceil(s.hull/s.maxHull*100)+'%');text('sailText',Math.ceil(s.canvas)+'%');$('hullBar').style.width=s.hull/s.maxHull*100+'%';$('sailBar').style.width=s.canvas+'%';
    text('heading',`${String(Math.round((s.heading*180/Math.PI+360)%360)).padStart(3,'0')}° N`);text('distance',Math.round(C.dist(s,p))+' m');
    text('clock',`${Math.floor(remaining/60)}:${String(Math.floor(remaining%60)).padStart(2,'0')}`);
    text('waveText',`Wave ${s.wave} · ${s.waveKills}/2 captains`);
    text('seals',Array.from({length:2},(_,i)=>i<s.waveKills?'◆':'◇').join(' '));
    $('equipment').innerHTML=markup(`<div class="rule"></div><div class="gearRow"><small>LEVEL ${s.shipLevel} / 36 · ${C.cannons(s)} guns per side</small><b>${C.weaponTypes[s.weapon.kind].name} · Mk ${s.weapon.level}</b><span>${Math.round(C.volleyPower())} volley power · ${C.range()} m range</span></div><div class="gearRow"><small>HULL ARMOR · Mk ${s.armor}</small><span>${Math.round(C.armorReduction()*100)}% damage reduction</span></div>`);
    $('shieldStats').innerHTML=markup(`<div class="rule"></div><div class="meterLabel">AEGIS SHIELD <span>${Math.ceil(s.shield)} / ${s.shieldMax}</span></div><div class="meter shieldMeter"><i style="width:${s.shieldMax?s.shield/s.shieldMax*100:0}%"></i></div><div class="boostStatus">${s.boostRemaining>0?`BURST ACTIVE · ${s.boostRemaining.toFixed(1)}s`:s.boostCooldown>0?`BURST COOLDOWN · ${Math.ceil(s.boostCooldown)}s`:`SHIFT + W · BURST READY`}</div>`);
    text('hands',String(s.crew.reduce((a,b)=>a+b,0)).padStart(2,'0')+' HANDS');updateCrew();
    $('hold').innerHTML=markup(`${C.load()} / ${s.capacity} T HOLD <span>−${Math.round(C.load()*2.5)}% HANDLING</span>`);
    $('holdBar').style.width=C.load()/s.capacity*100+'%';
    $('cargoRows').innerHTML=markup(C.goods.map((g,i)=>`<div class="cargoRow"><span><i></i>${g}</span><b>${s.cargo[i]}</b></div>`).join(''));
    text('gold',`✦ ${s.gold} crowns`);text('powder',`▪ ${s.powder} powder`);
    text('wind',s.autopilot?'◈ FOLLOWING CHART · AUTOPILOT':'◈ '+(Math.cos(s.heading-.65)>.6?'CLOSE HAULED':'REACHING')+' · WIND 16 KN');
    for(const [id,side] of [['portGun',0],['starboardGun',1]])$(id).querySelector('span').textContent=s.reload[side]>0?s.reload[side].toFixed(1)+(C.lang==='zh'?'秒':'s'):(C.lang==='zh'?'就绪':'READY');
    document.querySelectorAll('[data-shot]').forEach(b=>b.classList.toggle('selected',Number(b.dataset.shot)===s.shot));
    if(s.eventTime>0&&s.event){text('battleTitle',s.event.title);text('battleDetail',s.event.detail);}else{text('battleTitle','');text('battleDetail','');}
    const enemy=s.enemies.filter(e=>e.hull>0).sort((a,b)=>C.dist(s,a)-C.dist(s,b))[0];
    text('contact',enemy?`◇ CONTACT  ${enemy.name} · ${Math.round(C.dist(s,enemy))} m`:'◇ THE REACHES ARE CLEAR');
    if(s.waveDelay>0){text('orderTitle','Recover the floating salvage');text('orderDetail',`Next wave in ${Math.ceil(s.waveDelay)}s. Green repairs · blue shields · gold weapons.`);}
    else if(s.hull<s.maxHull*.45){text('orderTitle','Find green repair supplies');text('orderDetail','Sail through floating crates to repair. A harbor can refit for 14 crowns.');}
    else if(C.dockable()){text('orderTitle',`Make port at ${nearest.name}`);text('orderDetail','Press F to trade, repair and raid the customs house.');}
    else{text('orderTitle',s.autopilot?'Following your plotted course':'Salvage. Refit. Fight again.');text('orderDetail',`Wave ${s.wave} · ${s.kills} ships defeated. Sail through glowing supplies to collect.`);}
    drawChart($('miniChart'),false);
    if(s.modal?.type==='chart'&&$('bigChart'))drawChart($('bigChart'),true);
  };
  function drawChart(cv,big){const ctx=cv.getContext('2d'),w=cv.width,h=cv.height,scale=Math.min(w,h)/(C.s.arenaRadius*2.16),ox=w*.5,oz=h*.48;
    const xy=(x,z)=>[ox+x*scale,oz+z*scale];ctx.fillStyle='#294550';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#a5b9a51a';ctx.lineWidth=1;
    for(let x=ox% (100*scale);x<w;x+=100*scale){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
    for(let y=oz%(100*scale);y<h;y+=100*scale){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
    C.ports.forEach((p,i)=>{const [x,y]=xy(p.x,p.z);ctx.beginPath();
      for(let j=0;j<=40;j++){const a=j/40*Math.PI*2,r=p.r*scale*(1+Math.sin(a*5+i)*.12);const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(!j)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.closePath();ctx.fillStyle='#7a9170';ctx.fill();ctx.strokeStyle='#b7c5a2';ctx.stroke();
      ctx.fillStyle=C.s.raided.includes(i)?'#a0d6b8':'#e4c388';ctx.beginPath();ctx.arc(x,y,2,0,7);ctx.fill();
      ctx.font=(big?'bold 13px Georgia':'bold 9px Georgia');ctx.textAlign='center';ctx.fillStyle='#f3dfb3';ctx.fillText(C.localPort?C.localPort(p.name):p.name,x,y+(big?22:12));
      if(big){ctx.font='10px Arial';ctx.fillStyle='#b5d0c8';ctx.fillText(C.s.raided.includes(i)?'SEAL TAKEN':'CUSTOMS SEAL',x,y+35);}});
    ctx.strokeStyle='#8ae9df';ctx.lineWidth=big?2:1;ctx.beginPath();ctx.arc(ox,oz,C.s.arenaRadius*scale,0,Math.PI*2);ctx.stroke();
    const s=C.s,[sx,sy]=xy(s.x,s.z),p=C.ports[s.waypoint],[px,py]=xy(p.x,p.z);
    ctx.strokeStyle='#e7c58a';ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(px,py);ctx.stroke();ctx.setLineDash([]);
    ctx.save();ctx.translate(sx,sy);ctx.rotate(s.heading);ctx.fillStyle='#fff0bf';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(4,5);ctx.lineTo(0,3);ctx.lineTo(-4,5);ctx.closePath();ctx.fill();ctx.restore();
    for(const e of s.enemies){if(e.hull<=0)continue;const [x,y]=xy(e.x,e.z);ctx.fillStyle='#d98265';ctx.beginPath();ctx.arc(x,y,big?4:2.5,0,7);ctx.fill();if(big){ctx.font='10px Arial';ctx.fillText(C.localEnemy?C.localEnemy(e.name):e.name,x,y-9);}}
    for(const item of s.pickups){const [x,y]=xy(item.x,item.z);ctx.fillStyle={repair:'#8ce3b5',weapon:'#e9bd69',shield:'#86cbff',armor:'#d7a1ff',powder:'#ffb68a'}[item.kind];ctx.fillRect(x-2,y-2,big?5:3,big?5:3);if(big){ctx.font='10px Arial';ctx.fillText(C.pickupName?C.pickupName(item):item.kind,x,y+13);}}
    if(big){ctx.textAlign='left';ctx.fillStyle='#b8d0c8';ctx.font='11px Arial';ctx.fillText('N',w-25,25);ctx.fillText((C.lang==='zh'?'金：航线  红：敌舰  绿：印信  色块：补给':'GOLD · COURSE   RED · ENEMY   COLORED SQUARES · SALVAGE'),18,h-18);}
  }
  function chartClick(e){const cv=e.currentTarget,r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*cv.width,y=(e.clientY-r.top)/r.height*cv.height,scale=Math.min(cv.width,cv.height)/(C.s.arenaRadius*2.16);
    const world={x:(x-cv.width*.5)/scale,z:(y-cv.height*.48)/scale};let index=0,best=Infinity;C.ports.forEach((p,i)=>{const d=C.dist(p,world);if(d<best){best=d;index=i;}});C.setCourse(index);
  }
  function renderPort(){const s=C.s,p=C.ports[s.modal.port],raided=s.raided.includes(s.modal.port),free=s.capacity-C.load();
    $('modal').innerHTML=markup(`<div class="topline"><div><h3>HARBOR OFFICE</h3><h1>${p.name}</h1><p>${p.blurb}</p></div><b class="coins">${s.gold} crowns</b></div><div class="marketGrid"><div><h3>WHARF MARKET</h3><table><thead><tr><th>CARGO</th><th>BUY</th><th>SELL</th><th>ABOARD</th><th>TRADE 1 T</th></tr></thead><tbody>${C.goods.map((g,i)=>`<tr><td><b>${g}</b></td><td>${p.prices[i]}</td><td>${p.prices[i]-3}</td><td>${s.cargo[i]} t</td><td><button data-buy="${i}" ${!free||s.gold<p.prices[i]?'disabled':''}>BUY</button> <button data-sell="${i}" ${!s.cargo[i]?'disabled':''}>SELL</button></td></tr>`).join('')}</tbody></table><div class="ledger"><h3>CAPTAIN’S LEDGER</h3>${s.log.slice(0,4).map(l=>`<p>${l}</p>`).join('')}</div></div><div><h3>PORT SERVICES · ${C.load()}/${s.capacity} T HOLD</h3><button class="service" data-service="raid" ${raided?'disabled':''}>${raided?'Seal secured':'Raid customs'}<small>+1 seal · +18 crowns · −8 hull</small></button><button class="service" data-service="repair">Repair & resupply<small>14 crowns</small></button><button class="service" data-service="sell">Sell entire hold<small>Local market rate</small></button><button class="service" data-service="hire">Hire a hand<small>12 crowns</small></button><button class="service" data-service="leave">Cast off<small>Return to the helm</small></button><p class="hint">Harbor time is paused. Prices differ between ports. Carrying cargo slows your ship.</p></div></div>`);
  }
  function renderModal(){const s=C.s,m=s.modal;$('overlay').hidden=!m;if(!m)return;
    if(m.type==='port'){renderPort();return;}
    if(m.type==='chart'){$('modal').innerHTML=markup(`<div class="topline"><div><h3>THE CINDER REACHES</h3><h1>Captain’s chart</h1><p>Choose a harbor to plot a course. A/D returns the helm to you.</p></div><button data-close>CLOSE <kbd>M</kbd></button></div><div class="chartWrap"><canvas id="bigChart" width="800" height="560" aria-label="Interactive nautical chart"></canvas><div><h3>WARRANT SEALS · ${s.seals}/3</h3>${C.ports.map((p,i)=>`<button class="portChoice" data-course="${i}">${p.name}<small>${Math.round(C.dist(s,p))} m · ${s.raided.includes(i)?'SEAL TAKEN':'CUSTOMS HOUSE'}</small></button>`).join('')}<p>Defeat two captains to start the next wave. Green marks repair supplies; gold marks weapons; blue marks shields; purple marks armor.</p></div></div>`);drawChart($('bigChart'),true);$('bigChart').onclick=chartClick;return;}
    if(m.type==='result'){$('modal').innerHTML=markup(`<div class="result"><h3>THE ENDLESS REACH · VOYAGE COMPLETE</h3><h1>The sea keeps her own.</h1><p>Read the wind. Recover the salvage. Return stronger.</p><h2>Wave ${s.wave} · ${s.kills} ships defeated · ${s.gold} crowns</h2><p>Voyage time ${Math.floor(s.elapsed/60)}:${String(Math.floor(s.elapsed%60)).padStart(2,'0')} · Best wave ${s.bestWave}</p><p>${C.weaponTypes[s.weapon.kind].name} Mk ${s.weapon.level} · Armor Mk ${s.armor}</p><h2>${C.score()} SCORE · ${s.goldEarned} CROWNS EARNED</h2><button id="restart">SAIL AGAIN</button> <button data-home>HOME & RECORDS</button></div>`);return;}
    if(m.type==='help'){$('modal').innerHTML=markup(C.helpMarkup());return;}
    $('modal').innerHTML=markup('<div class="result"><h3>ALL HANDS STAND EASY</h3><h1>At anchor</h1><p>Your voyage is paused.</p><button data-close>RESUME VOYAGE</button><button id="help">CAPTAIN’S GUIDE</button> <button data-home>HOME & RECORDS</button></div>');
  }
  C.toggleChart=()=>{if(!C.s.started||C.s.result)return;C.s.modal=C.s.modal?.type==='chart'?null:{type:'chart'};renderModal();};
  function close(){if(C.s.result)return;C.s.modal=null;C.s.paused=false;renderModal();}
  function start(){C.s.started=true;C.archiveRun?.('in_progress');$('intro').hidden=true;C.note('Endless voyage underway. Green repairs, gold weapons, blue shields. Sail through to collect.');C.drawHUD();}
  $('begin').onclick=start;$('chartButton').onclick=C.toggleChart;$('miniChart').onclick=C.toggleChart;
  $('viewButton').onclick=()=>{C.view=1-C.view;notify(C.view?'Lookout: hull and waterline view':'Quarterdeck: sailing view');};
  $('pauseButton').onclick=()=>{if(!C.s.started||C.s.result)return;C.s.modal=C.s.modal?null:{type:'pause'};renderModal();};
  $('soundButton').onclick=()=>{initAudio();audio.resume();C.sound=!C.sound;ambience.gain.setTargetAtTime(C.sound?.08:0,audio.currentTime,.3);text('soundButton',C.sound?'SOUND ON':'SOUND OFF');};
  $('portGun').onclick=()=>C.fire(0);$('starboardGun').onclick=()=>C.fire(1);
  let cameraDrag=null;
  $('sea').oncontextmenu=e=>e.preventDefault();
  $('sea').onpointerdown=e=>{
    if(!C.s.started||C.s.modal||C.s.result)return;
    if(e.button===2){
      e.preventDefault();cameraDrag={x:e.clientX,y:e.clientY};
      $('sea').setPointerCapture(e.pointerId);
    }else if(e.button===0&&C.pickTarget)C.pickTarget(e.clientX,e.clientY);
  };
  $('sea').onpointermove=e=>{
    if(!cameraDrag)return;
    const dx=e.clientX-cameraDrag.x,dy=e.clientY-cameraDrag.y;
    C.camera.manual=true;
    C.camera.azimuth-=dx*.005;
    C.camera.pitch=Math.max(-.28,Math.min(.65,C.camera.pitch+dy*.003));
    cameraDrag={x:e.clientX,y:e.clientY};
  };
  $('sea').onpointerup=e=>{
    if(e.button!==2)return;
    cameraDrag=null;
    if($('sea').hasPointerCapture(e.pointerId))$('sea').releasePointerCapture(e.pointerId);
  };
  $('sea').onpointercancel=()=>cameraDrag=null;
  $('sea').addEventListener('wheel',e=>{
    e.preventDefault();if(!C.camera)return;
    C.camera.zoom=Math.max(.6,Math.min(1.75,C.camera.zoom*Math.exp(e.deltaY*.001)));
  },{passive:false});
  document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.crew!==undefined)C.assign(Number(b.dataset.crew),Number(b.dataset.delta));
    if(b.dataset.shot!==undefined){C.s.shot=Number(b.dataset.shot);C.drawHUD();}
    if(b.dataset.buy!==undefined)C.trade(Number(b.dataset.buy),1);
    if(b.dataset.sell!==undefined)C.trade(Number(b.dataset.sell),-1);
    if(b.dataset.service)C.service(b.dataset.service);
    if(b.dataset.course!==undefined)C.setCourse(Number(b.dataset.course));
    if(b.hasAttribute('data-close'))close();
    if(b.id==='restart'){C.restart();C.archiveRun?.('in_progress');$('intro').hidden=true;}
    if(b.hasAttribute('data-home'))C.goHome?.();
    if(b.id==='help'){C.s.modal={type:'help'};renderModal();}
  });
  addEventListener('keydown',e=>{
    if(['Space','ArrowUp','ArrowDown','KeyW','KeyS','KeyA','KeyD'].includes(e.code))e.preventDefault();
    C.keys[e.code]=true;if(e.repeat)return;
    if(!C.s.started){if(e.code==='Space'||e.code==='Enter')start();return;}
    if(e.code==='KeyM'){C.toggleChart();return;}
    if(e.code==='Escape'){if(C.s.modal)close();else{C.s.modal={type:'pause'};renderModal();}return;}
    if(e.code==='KeyH'){C.s.modal={type:'help'};renderModal();return;}
    if(e.code==='KeyV'){$('viewButton').click();return;}
    if(e.code==='KeyR'){C.resetCamera?.();return;}
    if(C.s.modal)return;
    if(e.code==='Space'){C.fireLocked();return;}
    if(e.code==='KeyF')C.openPort();if(e.code==='KeyQ')C.fire(0);if(e.code==='KeyE')C.fire(1);
    if(/^Digit[123]$/.test(e.code)){C.s.shot=Number(e.code.slice(-1))-1;C.drawHUD();}
  });
  addEventListener('keyup',e=>{C.keys[e.code]=false;});addEventListener('blur',()=>{C.keys={};cameraDrag=null;if(C.s.started&&!C.s.result&&!C.s.modal){C.s.modal={type:'pause'};renderModal();}});
  document.querySelector('footer').innerHTML='<kbd>A</kbd><kbd>D</kbd> Helm &nbsp; <kbd>W</kbd><kbd>S</kbd> Sails &nbsp; <b>RMB drag</b> Camera &nbsp; <b>LMB</b> Aim point &nbsp; <kbd>SPACE</kbd> Fire &nbsp; <kbd>F</kbd> Dock &nbsp; <kbd>R</kbd> Reset camera';
  document.querySelector('#intro .hint').innerHTML='RMB drag: camera · LMB: aim ahead · Space: fire<br>W/S sails · A/D helm · F port · M chart<br>Entirely offline. Headphones recommended.';
  C.drawHUD();
})();
