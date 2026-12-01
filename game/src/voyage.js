/* Cinderwake's deterministic voyage rules. All simulation is local. */
(() => {
  const ports = [
    {name:'Ashfall Cay',x:-115,z:-95,r:45,prices:[14,17,25,7],blurb:'A free harbor under a stolen Crown flag.'},
    {name:'Cinder Gate',x:-310,z:-505,r:60,prices:[9,25,30,13],blurb:'Timber is cheap; the customs house is not.'},
    {name:'Widow’s Ward',x:245,z:-365,r:55,prices:[20,12,36,11],blurb:'Spice boats shelter beneath the old watchtower.'},
    {name:'Glasswater',x:440,z:150,r:50,prices:[24,22,18,16],blurb:'The silk exchange buys iron at a premium.'},
    {name:'Amberhaven',x:-210,z:365,r:55,prices:[18,31,21,6],blurb:'A quiet anchorage on the southern passage.'}
  ];
  const goods = ['Ship timber','Clove & saffron','Silk bolts','Salvaged iron'];
  const dist = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
  const wrap = n => Math.atan2(Math.sin(n),Math.cos(n));
  function createState() {
    return {x:0,z:0,heading:-.3,speed:0,sails:0,vx:0,vz:0,yawRate:0,hull:100,canvas:100,gold:35,powder:30,
      boostRemaining:0,boostCooldown:0,boostReady:true,
      crew:[3,3,2],cargo:[1,2,0,0],capacity:12,elapsed:0,seals:0,raided:[],kills:0,
      reload:[0,0],shot:0,waypoint:0,autopilot:false,started:false,paused:false,modal:null,
      result:null,log:[],event:null,eventTime:0,collision:0,shots:[],effects:[],
      wave:1,waveKills:0,waveDelay:0,supplyTimer:12,pickups:[],pickupId:0,
      rng:(Date.now()%2147483646)+1,shield:0,shieldMax:0,armor:0,
      weapon:{kind:'culverin',level:1},shipLevel:1,maxHull:100,bestWave:1,locked:null,aim:null,hits:0,misses:0,
      arenaRadius:850,goldEarned:0,pickupsCollected:0,lastSave:0,
      enemies:[
        {name:'RED WREN',x:-30,z:-190,heading:-.6,hull:255,maxHull:255,requiredTier:1,shipLevel:1,canvas:100,crew:8,cooldown:10,seal:true},
        {name:'ADMIRAL VOSS',x:-210,z:-390,heading:1.7,hull:272,maxHull:272,requiredTier:1,shipLevel:1,canvas:100,crew:10,cooldown:14,seal:true}
      ]};
  }
  const C = window.CW = {ports,goods,dist,wrap,createState,s:createState(),keys:{},listeners:[],view:0,sound:false};
  C.emit = (type,data={}) => { for (const f of C.listeners) f(type,data); };
  C.note = text => {
    C.s.log.unshift(`${Math.floor(C.s.elapsed/60)}:${String(Math.floor(C.s.elapsed%60)).padStart(2,'0')}  ${text}`);
    C.s.log.length=Math.min(9,C.s.log.length); C.emit('notice',{text});
  };
  C.load = () => C.s.cargo.reduce((a,b)=>a+b,0);
  C.random = () => {
    C.s.rng=(C.s.rng*16807)%2147483647;
    return (C.s.rng-1)/2147483646;
  };
  C.weaponTypes = {
    culverin:{name:'Long culverin',power:1,reload:1,range:380},
    carronade:{name:'Heavy carronade',power:1.45,reload:1.15,range:280},
    repeater:{name:'Repeating cannon',power:.84,reload:.62,range:330}
  };
  C.range = () => C.weaponTypes[C.s.weapon.kind].range;
  C.maxLevel=36;
  C.scaleForLevel = level => 1+Math.min(35,Math.max(0,level-1))*.022;
  C.gunsForLevel = level => Math.min(12,3+Math.ceil(Math.max(0,level-1)/4));
  C.cannons = ship => C.gunsForLevel(ship.shipLevel||1);
  C.refreshShipLevel = () => {
    const s=C.s,tier=Math.min(C.maxLevel,Math.max(s.weapon.level,s.armor,1));
    if(tier<=s.shipLevel)return;
    const previous=s.maxHull;
    s.shipLevel=tier;s.maxHull=100+(tier-1)*20;
    s.hull+=s.maxHull-previous;
    C.emit('shipUpgrade',{level:tier,cannons:C.cannons(s)});
  };
  C.power = () => (25+C.s.crew[1]*3)*(1+(C.s.weapon.level-1)*.38)*C.weaponTypes[C.s.weapon.kind].power;
  C.volleyPower = () => C.power()*(1+.12*(C.cannons(C.s)-3));
  C.stageVolleyPower = wave => {const tier=Math.min(36,wave);return 34*(1+(tier-1)*.38)*(1+.12*(C.gunsForLevel(tier)-3))*(1+Math.max(0,wave-36)*.06);};
  C.arenaTarget = () => 850*C.scaleForLevel(C.s.shipLevel)+(C.s.wave-1)*80;
  C.score = () => Math.floor(C.s.kills*150+(C.s.wave-1)*300+C.s.elapsed*2+C.s.goldEarned*3+C.s.pickupsCollected*20);
  C.reloadTime = () => Math.max(1.1,5.2-C.s.crew[1]*.65)*C.weaponTypes[C.s.weapon.kind].reload;
  C.safePosition = (angle,radius) => {
    const s=C.s;
    for(let i=0;i<30;i++){
      const a=angle+i*.47;
      const point={x:s.x+Math.sin(a)*radius,z:s.z-Math.cos(a)*radius};
      if(Math.hypot(point.x,point.z)<C.s.arenaRadius-65&&ports.every(p=>dist(point,p)>p.r+28))return point;
    }
    return {x:s.x+Math.cos(s.heading)*55,z:s.z+Math.sin(s.heading)*55};
  };
  C.spawnPickup = (kind,position=null,level=null) => {
    const s=C.s;
    const where=position||C.safePosition(C.random()*Math.PI*2,70+C.random()*130);
    const tier=Math.min(C.maxLevel,level||Math.max(1,s.wave+(C.random()>.75?1:0)));
    const item={id:++s.pickupId,kind,x:where.x,z:where.z,level:tier,age:0};
    if(kind==='weapon')item.weaponKind=['culverin','carronade','repeater'][Math.floor(C.random()*3)];
    s.pickups.push(item);
    if(s.pickups.length>14)s.pickups.shift();
    C.emit('supply',{item});
    return item;
  };
  C.collect = item => {
    const s=C.s,index=s.pickups.indexOf(item);
    if(index<0)return false;
    s.pickups.splice(index,1);s.pickupsCollected++;
    if(item.kind==='repair'){
      const before=s.hull;
      s.hull=Math.min(s.maxHull,s.hull+35+item.level*4);
      s.canvas=Math.min(100,s.canvas+20);
      C.note(`Repair supplies recovered. Hull +${Math.ceil(s.hull-before)}.`);
    }
    if(item.kind==='powder'){
      s.powder+=16+item.level*2;
      C.note(`Powder recovered. +${16+item.level*2} shots.`);
    }
    if(item.kind==='shield'){
      s.shieldMax=Math.max(s.shieldMax,35+item.level*18);
      s.shield=s.shieldMax;
      C.note(`Aegis shield Mk ${item.level} recovered. ${s.shield} protection.`);
    }
    if(item.kind==='armor'){
      s.armor=Math.max(s.armor,Math.min(item.level,s.armor+1));
      C.note(`Hull armor Mk ${s.armor} fitted. ${Math.round(C.armorReduction()*100)}% damage reduction.`);
    }
    if(item.kind==='weapon'){
      if(item.level>=s.weapon.level){
        s.weapon={kind:item.weaponKind,level:Math.min(item.level,s.weapon.level+1)};
        s.powder+=8;
        C.note(`${C.weaponTypes[item.weaponKind].name} Mk ${s.weapon.level} fitted. +8 powder.`);
      } else {
        s.gold+=8;s.powder+=5;
        C.note('Lower-tier weapon salvaged. +8 crowns and +5 powder.');
      }
    }
    C.refreshShipLevel();C.emit('pickup',{item});C.emit('update');
    return true;
  };
  C.armorReduction = () => Math.min(.62,C.s.armor*.065);
  C.takeDamage = raw => {
    const s=C.s;
    let damage=raw*(1-C.armorReduction());
    const absorbed=Math.min(s.shield,damage);
    s.shield-=absorbed;damage-=absorbed;
    s.hull=Math.max(0,s.hull-damage);
    C.emit('hit',{damage,absorbed});
    return {damage,absorbed};
  };
  C.nextWave = () => {
    const s=C.s;
    s.wave++;s.waveKills=0;s.waveDelay=0;s.locked=null;s.bestWave=Math.max(s.bestWave,s.wave);
    const captainNames=['RED WREN','GREY CORMORANT','IRON KESTREL','ADMIRAL VOSS','BLACK PETREL','ASHEN MARLIN'];
    s.enemies=[0,1].map(i=>{
      const angle=s.heading+(i?-.95:1.1)+(C.random()-.5)*.5;
      const point=C.safePosition(angle,300+C.random()*150);
      const hull=Math.ceil(C.stageVolleyPower(s.wave)*(i?6.5:5.5));
      return {...point,name:captainNames[Math.floor(C.random()*captainNames.length)],heading:angle+Math.PI,shipLevel:1+Math.floor((s.wave-1)/2),
        hull,maxHull:hull,requiredTier:Math.min(36,s.wave),canvas:100,crew:7+Math.floor(s.wave*.8),cooldown:7+i*4,seal:true};
    });
    const supply=C.safePosition(s.heading,80);
    C.spawnPickup('repair',supply);
    C.spawnPickup('weapon',C.safePosition(s.heading+.55,110));
    C.spawnPickup('shield',C.safePosition(s.heading-.55,115));
    C.spawnPickup('armor');
    s.event={title:`WAVE ${s.wave} · NEW SAILS`,detail:'STRONGER ENEMIES · HIGHER-TIER SALVAGE'};
    s.eventTime=5;
    C.note(`Wave ${s.wave} approaching. Repair and upgrade before you engage.`);
    C.emit('wave',{wave:s.wave});
    try{localStorage.setItem('cinderwake.endless.best',String(s.bestWave));}catch{}
  };
  C.updateSupplies = dt => {
    const s=C.s;
    s.supplyTimer-=dt;
    if(s.supplyTimer<=0){
      s.supplyTimer=15+C.random()*9;
      const choices=['repair','repair','weapon','shield','armor','powder'];
      C.spawnPickup(choices[Math.floor(C.random()*choices.length)]);
    }
    for(const item of [...s.pickups]){
      item.age+=dt;
      if(dist(s,item)<23)C.collect(item);
      else if(item.age>180)s.pickups.splice(s.pickups.indexOf(item),1);
    }
    if(s.waveDelay>0){
      s.waveDelay-=dt;
      if(s.waveDelay<=0)C.nextWave();
    }
  };
  C.nearestPort = () => ports.reduce((a,b)=>dist(C.s,a)<dist(C.s,b)?a:b);
  C.dockable = () => dist(C.s,C.nearestPort()) < C.nearestPort().r+75*C.scaleForLevel(C.s.shipLevel);
  C.assign = (role,delta) => {
    const s=C.s;if(delta<0 && s.crew[role]>0){s.crew[role]--;s.crew[(role+1)%3]++;}
    if(delta>0){let donor=(role+2)%3;if(!s.crew[donor])donor=(role+1)%3;
      if(s.crew[donor]>0){s.crew[donor]--;s.crew[role]++;}}
    C.emit('update');
  };
  C.trade = (kind,sign) => {
    const s=C.s,p=ports[s.modal?.port]; if(!p||s.modal.type!=='port')return false;
    const price=p.prices[kind];
    if(sign>0){if(C.load()>=s.capacity){C.note('The hold is full. Sell cargo first.');return false;}
      if(s.gold<price){C.note('Not enough crowns.');return false;}
      s.gold-=price;s.cargo[kind]++;C.note(`Loaded 1 t of ${goods[kind].toLowerCase()} for ${price} crowns.`);
    } else {if(!s.cargo[kind])return false;s.gold+=price-3;s.goldEarned+=price-3;s.cargo[kind]--;C.note(`Sold 1 t of ${goods[kind].toLowerCase()} for ${price-3} crowns.`);}
    C.emit('update');return true;
  };
  C.service = action => {
    const s=C.s,p=ports[s.modal?.port];if(!p)return;
    if(action==='raid'){
      if(s.raided.includes(s.modal.port))return;
      if(s.crew[1]<2){C.note('Assign at least two hands to guns before raiding.');return;}
      s.raided.push(s.modal.port);s.seals=Math.min(3,s.seals+1);s.gold+=18;s.goldEarned+=18;
      const free=s.capacity-C.load();s.cargo[3]+=Math.min(2,free);
      s.hull=Math.max(1,s.hull-8);C.note(`Secured the warrant seal at ${p.name}. +18 crowns.`);
    }
    if(action==='repair'){
      if(s.gold<14){C.note('Repairs cost 14 crowns.');return;}
      s.gold-=14;s.hull=s.maxHull;s.canvas=100;s.powder=Math.max(s.powder,24);C.note('Hull repaired, canvas patched, powder resupplied.');
    }
    if(action==='hire'){
      if(s.gold<12||s.crew.reduce((a,b)=>a+b,0)>=12){C.note('Hiring needs 12 crowns and room in a crew of twelve.');return;}
      s.gold-=12;s.crew[0]++;C.note('A new hand signed aboard.');
    }
    if(action==='sell'){
      let value=0;s.cargo.forEach((n,i)=>value+=n*(p.prices[i]-3));s.gold+=value;s.goldEarned+=value;s.cargo=[0,0,0,0];C.note(`Sold the hold for ${value} crowns.`);
    }
    if(action==='leave'){s.modal=null;s.sails=.6;C.emit('modal');C.checkEnd();return;}
    if(action==='claim'){C.checkEnd();return;}
    C.emit('update');
  };
  C.openPort = () => {
    if(!C.s.started||C.s.result)return;
    if(!C.dockable()){C.note('Sail within 75 m of a harbor shore to dock.');return;}
    const p=C.nearestPort();C.s.speed=0;C.s.sails=0;C.s.autopilot=false;
    C.s.modal={type:'port',port:ports.indexOf(p)};C.note(`Made port at ${p.name}.`);C.emit('modal');
  };
  C.setCourse = i => {C.s.waypoint=i;C.s.autopilot=true;C.s.autoBraking=false;C.s.sails=1;C.s.modal=null;C.note(`Course plotted for ${ports[i].name}. A/D takes the helm.`);C.emit('modal');};
  C.checkEnd = () => {
    const s=C.s;if(s.result)return;
    if(s.hull<=0)s.result='sunk';
    if(s.result){C.archiveRun?.('sunk');s.modal={type:'result'};C.emit('modal');}
  };
  C.lock = enemy => {
    if(!enemy||enemy.hull<=0)return false;
    C.s.locked=enemy;C.s.aim={x:enemy.x,z:enemy.z};
    C.note(`Aim set at ${enemy.name}. Lead the target; Space fires one shot.`);
    C.emit('lock',{enemy});return true;
  };
  C.fireLocked = () => {
    const s=C.s,aim=s.aim;
    if(!s.started||s.modal||s.result)return false;
    if(!aim){C.note('Left click the sea to set a cannon landing point.');return false;}
    const bearing=Math.atan2(aim.x-s.x,-(aim.z-s.z));
    const angle=wrap(bearing-s.heading),side=angle<0?0:1;
    if(dist(s,aim)>C.range()){C.note('Target out of range. Close the distance.');return false;}
    return C.fire(side,null,aim);
  };
  C.trajectory = (from,to,heading,side,index=0,count=1) => {
    const sign=side?1:-1;
    const base=from===C.s?1.07:from===C.s.enemies[1]?1.18:.76;
    const growth=C.scaleForLevel(from.shipLevel||1)*base,station=count>1?(-18+36*index/(count-1))*growth:0;
    const muzzle={x:from.x+Math.cos(heading)*sign*13*growth+Math.sin(heading)*station,y:7.7*growth,z:from.z+Math.sin(heading)*sign*13*growth-Math.cos(heading)*station};
    const bearing=Math.atan2(to.x-from.x,-(to.z-from.z));
    const dispersion=(2+dist(from,to)*.025)/(1+.012*((from.shipLevel||1)-1));
    const spread=count>1?(index-(count-1)/2)*dispersion:0;
    const end={x:to.x+Math.cos(bearing)*spread,z:to.z+Math.sin(bearing)*spread};
    const duration=.85+dist(muzzle,end)/230;
    return {from:muzzle,to:end,duration,loft:duration*20};
  };
  C.hitsHull = (point,ship,large=false) => {
    const dx=point.x-ship.x,dz=point.z-ship.z;
    const along=dx*Math.sin(ship.heading)-dz*Math.cos(ship.heading);
    const across=dx*Math.cos(ship.heading)+dz*Math.sin(ship.heading);
    const growth=C.scaleForLevel(ship.shipLevel||1);
    return (along/((large?43:29)*growth))**2+(across/((large?16:12)*growth))**2<=1;
  };
  C.fire = (side,locked=null,aim=null) => {
    const s=C.s;if(!s.started||s.paused||s.modal||s.result)return false;
    if(s.reload[side]>0){C.note('Guns are still reloading.');return false;}
    const barrels=C.cannons(s);
    if(s.powder<barrels||!s.crew[1]){C.note(s.powder<barrels?'Out of powder. Resupply at a port.':'Assign hands to the guns.');return false;}
    s.powder-=barrels;s.reload[side]=C.reloadTime();
    const direction=s.heading+(side===0?-Math.PI/2:Math.PI/2);
    let target=null,best=Infinity;
    for(const enemy of (locked?[locked]:s.enemies)){if(enemy.hull<=0)continue;const d=dist(s,enemy),angle=Math.atan2(enemy.x-s.x,-(enemy.z-s.z));
      if(d<C.range()&&Math.abs(wrap(angle-direction))<.48&&d<best){target=enemy;best=d;}}
    const range=target?best:C.range()*.85,angle=target?Math.atan2(target.x-s.x,-(target.z-s.z)):direction;
    const end=aim||{x:s.x+Math.sin(angle)*range,z:s.z-Math.cos(angle)*range};
    for(let i=0;i<barrels;i++){
      const path=C.trajectory(s,end,s.heading,side,i,barrels);
      s.shots.push({...path,t:0,barrelIndex:i,kind:s.shot,power:C.volleyPower()/barrels,weaponTier:s.weapon.level,friendly:true});
      C.emit('cannon',{...path.from,side,index:i,heading:s.heading,secondary:i>0});
    }
    s.event={title:side?'STARBOARD BROADSIDE':'PORT BROADSIDE',detail:`${barrels} CANNONS · ${barrels} SHELLS LAUNCHED · ${['ROUND SHOT','CHAIN SHOT','GRAPE SHOT'][s.shot]} · RELOAD ${C.reloadTime().toFixed(1)}s`};s.eventTime=3;
    return true;
  };
  C.impact = shot => {
    const s=C.s;
    if(!shot.friendly){
      const hit=C.hitsHull(shot.to,s,true);
      C.emit('impact',{...shot.to,hit,friendly:false});
      if(!hit){C.emit('dodged');return;}
      const damage=shot.power||7+s.wave*2.2;
      const impact=C.takeDamage(damage);
      C.emit('damage',{...shot.to,value:impact.damage,absorbed:impact.absorbed,friendly:false});
      if(impact.damage>0)s.canvas=Math.max(25,s.canvas-1.5);
      if(s.elapsed-(s.lastHitNotice||-10)>5){C.note(impact.absorbed>0?'Shield absorbed the incoming broadside.':'Hull struck. Sail through green repair supplies to recover.');s.lastHitNotice=s.elapsed;}
      return;
    }
    const e=s.enemies.find((enemy,i)=>enemy.hull>0&&C.hitsHull(shot.to,enemy,i===1));
    C.emit('impact',{...shot.to,hit:!!e,friendly:true});
    if(!e){s.misses++;s.event={title:'SPLASH · MISSED',detail:'LEAD THE MOVING TARGET'};s.eventTime=2;return;}
    s.hits++;
    const tierGap=Math.max(0,(e.requiredTier||1)-(shot.weaponTier||s.weapon.level));
    const penetration=1/(1+tierGap*.8);
    const force=(shot.power||C.power())*penetration,before=e.hull;
    if(shot.kind===0)e.hull=Math.max(0,e.hull-force);
    if(shot.kind===1){e.canvas=Math.max(10,e.canvas-35);e.hull=Math.max(0,e.hull-force*.45);}
    if(shot.kind===2){e.crew=Math.max(0,e.crew-3);e.hull=Math.max(0,e.hull-force*.4);}
    if(e.crew<=0)e.hull=0;
    C.emit('damage',{...shot.to,value:before-e.hull,absorbed:0,friendly:true});
    if(e.hull<=0){
      s.kills++;s.waveKills++;s.gold+=30+s.wave*5;s.goldEarned+=30+s.wave*5;s.seals=Math.min(3,s.seals+1);
      C.note(`${e.name} struck her colors. Salvage is afloat at her last position.`);
      C.spawnPickup('repair',{x:e.x+15,z:e.z});
      C.spawnPickup('powder',{x:e.x-15,z:e.z+10});
      C.spawnPickup(C.random()>.5?'weapon':'shield',{x:e.x,z:e.z-18});
      C.emit('sunk',{enemy:e});
      if(s.locked===e)s.locked=null;
      if(s.waveKills>=2){s.waveDelay=6;s.event={title:'BLOCKADE BROKEN',detail:'NEXT WAVE IN 6 SECONDS · RECOVER THE SALVAGE'};s.eventTime=6;}
    }
    else {s.event={title:'SHOT FOUND HER',detail:`${e.name} · HULL ${Math.ceil(e.hull)} · CANVAS ${e.canvas}% · ${e.crew} HANDS`};s.eventTime=3;}
  };
  C.update = dt => {
    const s=C.s;if(!s.started||s.paused||s.modal||s.result)return;
    s.elapsed+=dt;s.eventTime=Math.max(0,s.eventTime-dt);s.collision=Math.max(0,s.collision-dt);
    s.arenaRadius+=(C.arenaTarget()-s.arenaRadius)*(1-Math.exp(-dt*.2));
    if(s.elapsed-s.lastSave>=5){s.lastSave=s.elapsed;C.archiveRun?.('in_progress');}
    C.updateSupplies(dt);
    s.reload=s.reload.map(t=>Math.max(0,t-dt));
    C.updatePropulsion(dt);
    const turn=(C.keys.KeyD?1:0)-(C.keys.KeyA?1:0);
    if(turn)s.autopilot=false;
    const steerAuthority=Math.min(1,s.speed/(30*.514444));
    const mass=1+C.load()*.025;
    let desiredYaw=turn*(.28+s.crew[0]*.025)*steerAuthority/mass;
    if(s.autopilot){const p=ports[s.waypoint];const bearing=Math.atan2(p.x-s.x,-(p.z-s.z));
      desiredYaw=Math.max(-.35,Math.min(.35,wrap(bearing-s.heading)*1.2))*steerAuthority;
      if(dist(s,p)<p.r+90*C.scaleForLevel(s.shipLevel)){s.autoBraking=true;}
      if(dist(s,p)<p.r+55*C.scaleForLevel(s.shipLevel)){s.autopilot=false;s.autoBraking=true;C.note(`Approaching ${p.name}. Press F to make port.`);}}
    s.yawRate+=(desiredYaw-s.yawRate)*(1-Math.exp(-dt*2.5/mass));
    s.heading=wrap(s.heading+s.yawRate*dt);
    const alignment=1-Math.exp(-dt*2/mass);
    s.vx+=(Math.sin(s.heading)*s.speed-s.vx)*alignment;
    s.vz+=(-Math.cos(s.heading)*s.speed-s.vz)*alignment;
    s.x+=s.vx*dt;s.z+=s.vz*dt;
    C.resolveShore(dt);
    const radius=Math.hypot(s.x,s.z);
    if(radius>s.arenaRadius){
      const nx=s.x/radius,nz=s.z/radius;
      s.x=nx*s.arenaRadius;s.z=nz*s.arenaRadius;
      s.heading=wrap(Math.atan2(-nx,nz));s.autopilot=false;
      const inward=s.vx*nx+s.vz*nz;
      if(inward>0){s.vx-=2*inward*nx;s.vz-=2*inward*nz;}
      C.note('Charted reach boundary. The glowing ring expands with your level and wave.');
    }
    if(s.hull>0&&s.hull<s.maxHull)s.hull=Math.min(s.maxHull,s.hull+s.crew[2]*.065*dt);
    for(const e of s.enemies){
      if(e.hull<=0){e.sinking=(e.sinking||0)+dt;continue;}
      const d=dist(s,e),desired=Math.atan2(s.x-e.x,-(s.z-e.z));
      const evade=d<95?Math.PI/2:0;e.heading=wrap(e.heading+Math.max(-.24*dt,Math.min(.24*dt,wrap(desired+evade-e.heading))));
      if(d<650){const v=(d<130?7:12+Math.min(s.wave,12))*(e.canvas/100);e.x+=Math.sin(e.heading)*v*dt;e.z-=Math.cos(e.heading)*v*dt;}
      for(const p of ports){const ed=dist(e,p);if(ed<p.r+18){e.x=p.x+(e.x-p.x)/ed*(p.r+18);e.z=p.z+(e.z-p.z)/ed*(p.r+18);}}
      if(e.pending){
        e.pending.charge-=dt;
        if(e.pending.charge<=0){
          const bearing=Math.atan2(e.pending.to.x-e.x,-(e.pending.to.z-e.z));
          const side=wrap(bearing-e.heading)>0?1:0;
          const barrels=C.cannons(e);
          for(let i=0;i<barrels;i++){
            const trajectory=C.trajectory(e,e.pending.to,e.heading,side,i,barrels);
            s.shots.push({...trajectory,t:0,barrelIndex:i,kind:0,power:(7+s.wave*2.2)/barrels,friendly:false});
            C.emit('enemyCannon',{enemy:e,...trajectory.from,side,index:i,secondary:i>0});
          }
          e.pending=null;e.cooldown=Math.max(4,11-s.wave*.45);
        }
      }else{
        e.cooldown-=dt;
        if(d<320&&e.cooldown<=0&&e.crew>0){
          // The warning fixes the landing point; subsequent movement can evade it.
          const lead=(2.1+d/230)*(.4+Math.min(12,s.wave)*.045);
          e.pending={to:{x:s.x+s.vx*lead,z:s.z+s.vz*lead},charge:1.25};
          C.emit('incoming',{enemy:e,point:e.pending.to});
        }
      }
    }
    C.resolveFleet();
    for(let i=s.shots.length-1;i>=0;i--){const shot=s.shots[i];shot.t+=dt;if(shot.t>=shot.duration){C.impact(shot);s.shots.splice(i,1);}}
    C.checkEnd();
  };
  C.resolveFleet = () => {
    const s=C.s;
    for(let i=0;i<s.enemies.length;i++){
      const enemy=s.enemies[i];if(enemy.hull<=0)continue;
      const distance=dist(enemy,s),safe=43*C.scaleForLevel(s.shipLevel)+(i?48:32)*C.scaleForLevel(enemy.shipLevel||1)+12;
      if(distance<safe){const nx=distance>.01?(enemy.x-s.x)/distance:1,nz=distance>.01?(enemy.z-s.z)/distance:0;enemy.x=s.x+nx*safe;enemy.z=s.z+nz*safe;}
    }
    const [a,b]=s.enemies;
    if(a&&b&&a.hull>0&&b.hull>0){
      const distance=dist(a,b),safe=45*(C.scaleForLevel(a.shipLevel||1)+C.scaleForLevel(b.shipLevel||1));
      if(distance<safe){const nx=distance>.01?(b.x-a.x)/distance:1,nz=distance>.01?(b.z-a.z)/distance:0;b.x=a.x+nx*safe;b.z=a.z+nz*safe;}
    }
  };
  C.resolveShore = dt => {
    const s=C.s,growth=C.scaleForLevel(s.shipLevel),forward={x:Math.sin(s.heading),z:-Math.cos(s.heading)};
    for(const port of ports){
      const distance=dist(s,port);
      const nx=distance>.01?(s.x-port.x)/distance:-forward.x;
      const nz=distance>.01?(s.z-port.z)/distance:-forward.z;
      const along=nx*forward.x+nz*forward.z,across=nx*Math.cos(s.heading)+nz*Math.sin(s.heading);
      const support=Math.sqrt((along*38*growth)**2+(across*14*growth)**2);
      const safe=port.r+support+7;
      if(distance>=safe)continue;
      s.x=port.x+nx*(safe+2);s.z=port.z+nz*(safe+2);
      const inward=s.vx*nx+s.vz*nz;
      if(inward<0){s.vx-=nx*inward;s.vz-=nz*inward;}
      // A small outward recovery avoids the zero-speed/zero-rudder deadlock.
      s.vx+=nx*1.4;s.vz+=nz*1.4;
      s.autopilot=false;s.autoBraking=false;
      if((forward.x*nx+forward.z*nz)<.15){
        const escape=Math.atan2(nx,-nz),difference=wrap(escape-s.heading);
        s.heading=wrap(s.heading+Math.sign(difference)*Math.min(Math.abs(difference),dt*.95));
      }
      if(!s.collision){
        if(-inward>4)C.takeDamage(Math.min(7,-inward*.4));
        s.collision=2;
        C.note('Shoal ahead. Sliding clear of the shore; W to sail away, F to dock.');
      }
    }
  };
  C.updatePropulsion = dt => {
    const s=C.s,knots=.514444,cruise=30*knots,boost=45*knots;
    const forward=!!C.keys.KeyW,braking=!!C.keys.KeyS||!!s.autoBraking;
    const shift=!!C.keys.ShiftLeft||!!C.keys.ShiftRight;
    s.boostCooldown=Math.max(0,s.boostCooldown-dt);
    if(forward&&shift&&!braking&&s.boostCooldown<=0&&s.boostRemaining<=0){
      s.boostRemaining=2;
      C.note('Full sail burst: 45 knots for 2 seconds.');C.emit('boost');
    }
    if(s.boostRemaining>0){
      s.boostRemaining=Math.max(0,s.boostRemaining-dt);
      if(braking)s.boostRemaining=0;
      if(s.boostRemaining<=0)s.boostCooldown=30;
    }
    if(braking){
      s.speed=Math.max(0,s.speed-10*knots*dt);
      if(s.speed===0){s.autoBraking=false;s.vx=0;s.vz=0;}
    }else if(s.boostRemaining>0){
      s.speed=Math.min(boost,s.speed+45*knots*dt);
    }else if(forward||s.autopilot){
      if(s.speed<cruise)s.speed=Math.min(cruise,s.speed+10*knots*dt);
      else s.speed=Math.max(cruise,s.speed-15*knots*dt);
    }else{
      // Releasing the throttle keeps momentum; S is the deliberate slow stop.
      s.speed=Math.max(0,s.speed-(s.speed>cruise?12*knots:.12)*dt);
    }
    s.sails=braking?Math.max(0,s.sails-dt):Math.min(1,s.speed/cruise);
  };
  C.seedSupplies = () => {
    const s=C.s;
    C.spawnPickup('repair',C.safePosition(s.heading-.65,95),1);
    C.spawnPickup('weapon',C.safePosition(s.heading+.1,130),2);
    C.spawnPickup('shield',C.safePosition(s.heading+.7,105),1);
    C.spawnPickup('armor',C.safePosition(s.heading+1.2,145),1);
    try{s.bestWave=Math.max(1,Number(localStorage.getItem('cinderwake.endless.best'))||1);}catch{}
  };
  C.restart = () => {
    C.s=C.createState();C.keys={};C.s.started=true;C.seedSupplies();
    C.note('Endless voyage underway. Defeat two captains to draw the next wave.');
    C.emit('restart');C.emit('modal');
  };
  C.seedSupplies();
})();
