/* The approved Cinderwake ship and ocean are retained in heritage-*.
   This scene connects them to the new endless-combat simulation. */
(() => {
  const C=window.CW,T=window.THREE,canvas=document.getElementById('sea');
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  const scene=new T.Scene();
  scene.fog=new T.FogExp2('#a8c5cc',.00061);
  scene.add(new T.HemisphereLight('#b9d5fd','#6e8f82',2.1));
  const sunDirection=new T.Vector3(-.55,.51,.64).normalize();
  const sun=new T.DirectionalLight('#ffe6bb',3.15);
  sun.position.copy(sunDirection).multiplyScalar(650);scene.add(sun);
  const fill=new T.DirectionalLight('#84bcd5',.64);fill.position.set(-200,60,-180);scene.add(fill);
  const camera=new T.PerspectiveCamera(51,innerWidth/innerHeight,1,3800);
  const sky=C.makeSky();sky.renderOrder=-9;scene.add(sky);
  const water=C.makeWater();water.mesh.renderOrder=-1;scene.add(water.mesh);
  const boundary=new T.Mesh(new T.RingGeometry(.998,1.003,256),new T.MeshBasicMaterial({color:0x8ae9df,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));
  boundary.rotation.x=-Math.PI/2;boundary.position.y=.8;scene.add(boundary);
  const boundaryGlow=new T.Mesh(new T.RingGeometry(.985,1.02,256),new T.MeshBasicMaterial({color:0x7adccc,transparent:true,opacity:.12,side:T.DoubleSide,depthWrite:false}));
  boundaryGlow.rotation.x=-Math.PI/2;boundaryGlow.position.y=.65;scene.add(boundaryGlow);
  let player=C.buildShip('player'),playerTier=1;scene.add(player.g);
  const enemyModels=[C.buildShip('cutter'),C.buildShip('flagship')];
  const enemyTiers=[1,1];
  enemyModels.forEach(m=>scene.add(m.g));
  const islands=[];
  C.ports.forEach((p,i)=>{
    const model=C.makeIsland({x:p.x,y:p.z,radius:p.r,style:i,dockX:p.x+p.r*.7,dockY:p.z+p.r*.65});
    scene.add(model);islands.push(model);
  });
  const labelData=[];
  function makeLabel(position,className=''){
    const el=document.createElement('div');el.className='worldLabel '+className;
    document.getElementById('labels').appendChild(el);labelData.push({el,position});return el;
  }
  C.ports.forEach(p=>makeLabel(()=>({x:p.x,y:19,z:p.z,text:C.localPort?C.localPort(p.name):p.name.toUpperCase()})));
  [0,1].forEach(i=>makeLabel(()=>{
    const e=C.s.enemies[i];if(!e||e.hull<=0)return null;
    const growth=C.scaleForLevel(e.shipLevel||1);
    return {x:e.x,y:(i?93:64)*growth,z:e.z,text:(C.localEnemy?C.localEnemy(e.name):e.name)+` · ${Math.round(C.dist(C.s,e))} m`,enemy:e};
  },'enemy'));
  const lockReticle=document.createElement('div');lockReticle.id='lockReticle';
  lockReticle.innerHTML='<i></i><span></span>';
  document.getElementById('labels').appendChild(lockReticle);
  C.camera={azimuth:C.s.heading,manual:false,pitch:0,zoom:1};
  C.resetCamera=()=>{C.camera={azimuth:C.s.heading,manual:false,pitch:0,zoom:1};};
  const raycaster=new T.Raycaster();
  C.pickTarget=(clientX,clientY)=>{
    if(!C.s.started||C.s.modal||C.s.result)return;
    const bounds=canvas.getBoundingClientRect();
    const pointer=new T.Vector2((clientX-bounds.left)/bounds.width*2-1,1-(clientY-bounds.top)/bounds.height*2);
    raycaster.setFromCamera(pointer,camera);
    let selected=null,nearest=Infinity;
    enemyModels.forEach((model,i)=>{
      const e=C.s.enemies[i];if(!e||e.hull<=0)return;
      const intersections=raycaster.intersectObject(model.g,true);
      if(intersections.length&&intersections[0].distance<nearest){nearest=intersections[0].distance;selected=e;}
    });
    // The label above a ship is also a generous target, so distant sails remain selectable.
    if(!selected){
      let closest=70;
      C.s.enemies.forEach((e,i)=>{
        if(e.hull<=0)return;
        const projected=new T.Vector3(e.x,i?93:64,e.z).project(camera);
        const x=(projected.x*.5+.5)*bounds.width+bounds.left,y=(-projected.y*.5+.5)*bounds.height+bounds.top;
        const distance=Math.hypot(x-clientX,y-clientY);
        if(projected.z<1&&distance<closest){closest=distance;selected=e;}
      });
    }
    if(selected){C.lock(selected);return;}
    const point=new T.Vector3();
    if(raycaster.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),point)){
      C.s.aim={x:point.x,z:point.z};C.s.locked=null;C.emit('aim');
    }
  };
  const arcGroup=new T.Group();scene.add(arcGroup);
  const aimSlots=[];
  function updateArcs(){
    const s=C.s,target=s.aim;
    arcGroup.visible=!!target&&s.started&&!s.result&&!s.modal;
    if(!arcGroup.visible)return;
    const angle=Math.atan2(target.x-s.x,-(target.z-s.z)),side=C.wrap(angle-s.heading)>0?1:0;
    const count=C.cannons(s),fireable=C.dist(s,target)<=C.range();
    for(let i=0;i<count;i++){
      if(!aimSlots[i]){
        const geometry=new T.BufferGeometry().setFromPoints(Array.from({length:61},()=>new T.Vector3()));
        const material=new T.LineDashedMaterial({color:0xffe2a0,dashSize:4,gapSize:4,transparent:true,opacity:.82});
        const line=new T.Line(geometry,material);arcGroup.add(line);
        const ring=new T.Mesh(new T.RingGeometry(3.5,4.3,40),new T.MeshBasicMaterial({color:0xffe2a0,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false}));
        ring.rotation.x=-Math.PI/2;arcGroup.add(ring);aimSlots[i]={line,ring};
      }
      const {line,ring}=aimSlots[i],path=C.trajectory(s,target,s.heading,side,i,count);
      line.visible=ring.visible=true;line.material.color.set(fireable?0xffe2a0:0xe88b72);ring.material.color.copy(line.material.color);
      const attr=line.geometry.attributes.position;
      for(let j=0;j<attr.count;j++){
        const f=j/(attr.count-1);
        attr.setXYZ(j,path.from.x+(path.to.x-path.from.x)*f,(path.from.y||7)*(1-f)+Math.sin(f*Math.PI)*path.loft,path.from.z+(path.to.z-path.from.z)*f);
      }
      attr.needsUpdate=true;line.computeLineDistances();ring.position.set(path.to.x,.6,path.to.z);
    }
    for(let i=count;i<aimSlots.length;i++)aimSlots[i].line.visible=aimSlots[i].ring.visible=false;
  }
  const particleGeo=new T.SphereGeometry(1,8,5),particles=[],balls=[],lootModels=new Map();
  const cannonMaterial=new T.MeshStandardMaterial({color:0x292a25,metalness:.7,roughness:.55});
  const ballGeometry=new T.SphereGeometry(1.05,10,8);
  let seed=1921;
  const random=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};
  function burst(x,z,color,smoke=false,height=5){
    for(let i=0;i<(smoke?16:20);i++){
      const material=new T.MeshBasicMaterial({color,transparent:true,opacity:.85,depthWrite:false});
      const model=new T.Mesh(particleGeo,material);model.position.set(x,height,z);scene.add(model);
      particles.push({model,age:0,life:smoke?3:1.4,smoke,velocity:new T.Vector3((random()-.5)*20,smoke?2+random()*5:5+random()*16,(random()-.5)*20)});
    }
  }
  const flashes=[],damageLabels=[];
  const shardGeometry=new T.BoxGeometry(.45,.3,2.2),sprayGeometry=new T.CylinderGeometry(.16,.38,2.5,5);
  function muzzleFlash(x,z,height=8){
    const light=new T.PointLight(0xffa744,90,65,1.5);light.position.set(x,height,z);scene.add(light);
    const flare=new T.Mesh(new T.SphereGeometry(1,10,6),new T.MeshBasicMaterial({color:0xffe5a6,transparent:true,opacity:.9,depthWrite:false}));
    flare.position.copy(light.position);scene.add(flare);flashes.push({light,flare,age:0});
  }
  function splinters(x,z){
    for(let i=0;i<15;i++){
      const model=new T.Mesh(shardGeometry,new T.MeshStandardMaterial({color:i%3?0x8b603b:0xe5b366,roughness:.85,transparent:true}));
      model.position.set(x,7,z);model.rotation.set(random()*3,random()*3,random()*3);scene.add(model);
      particles.push({model,age:0,life:1.7,smoke:false,kind:'shard',velocity:new T.Vector3((random()-.5)*27,8+random()*16,(random()-.5)*27)});
    }
  }
  function waterSplash(x,z){
    for(let i=0;i<12;i++){
      const model=new T.Mesh(sprayGeometry,new T.MeshBasicMaterial({color:0xd8f0e9,transparent:true,opacity:.9}));
      model.position.set(x,.8,z);scene.add(model);
      particles.push({model,age:0,life:1.6,smoke:false,kind:'spray',velocity:new T.Vector3((random()-.5)*12,12+random()*12,(random()-.5)*12)});
    }
  }
  function floatingDamage(data){
    const el=document.createElement('div');el.className='damageNumber'+(!data.friendly?' damageTaken':'');
    const shielded=data.absorbed>0&&data.value<.1;
    if(shielded)el.classList.add('shieldHit');
    el.textContent=shielded?(C.lang==='zh'?'光盾 −':'SHIELD −')+Math.round(data.absorbed):'−'+Math.max(1,Math.round(data.value));
    document.getElementById('labels').appendChild(el);damageLabels.push({el,x:data.x,z:data.z,age:0});
  }
  const trajectorySlots=[];
  function trajectorySlot(index){
    if(trajectorySlots[index])return trajectorySlots[index];
    const material=new T.LineDashedMaterial({color:0xee866c,dashSize:4,gapSize:3,transparent:true,opacity:.9});
    const geometry=new T.BufferGeometry().setFromPoints(Array.from({length:61},()=>new T.Vector3()));
    const line=new T.Line(geometry,material);scene.add(line);
    const ring=new T.Mesh(new T.RingGeometry(9,10.5,40),new T.MeshBasicMaterial({color:0xf28b73,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;scene.add(ring);
    const label=document.createElement('div');label.className='worldLabel incomingLabel';document.getElementById('labels').appendChild(label);
    const result={line,ring,label};trajectorySlots[index]=result;return result;
  }
  function showTrajectories(){
    const paths=[];
    for(const enemy of C.s.enemies){
      if(enemy.hull<=0||!enemy.pending)continue;
      const bearing=Math.atan2(enemy.pending.to.x-enemy.x,-(enemy.pending.to.z-enemy.z));
      const side=C.wrap(bearing-enemy.heading)>0?1:0;
      const count=C.cannons(enemy);
      for(let barrel=0;barrel<count;barrel++)paths.push({...C.trajectory(enemy,enemy.pending.to,enemy.heading,side,barrel,count),friendly:false,barrelIndex:barrel,remaining:enemy.pending.charge+.85+C.dist(enemy,enemy.pending.to)/230,charging:true});
    }
    for(const shot of C.s.shots)paths.push({...shot,remaining:shot.duration-shot.t});
    paths.forEach((path,i)=>{
      const slot=trajectorySlot(i),color=path.friendly?0xffdfa0:0xee866c;
      slot.line.visible=true;slot.ring.visible=!path.friendly;
      slot.line.material.color.set(color);slot.ring.position.set(path.to.x,.7,path.to.z);
      slot.ring.material.opacity=.45+Math.sin(visualTime*10)*.2;
      const positions=slot.line.geometry.attributes.position;
      for(let j=0;j<positions.count;j++){
        const f=j/(positions.count-1);
        positions.setXYZ(j,path.from.x+(path.to.x-path.from.x)*f,(path.from.y||7)*(1-f)+Math.sin(f*Math.PI)*path.loft,path.from.z+(path.to.z-path.from.z)*f);
      }
      positions.needsUpdate=true;slot.line.computeLineDistances();
      const projected=new T.Vector3(path.to.x,2,path.to.z).project(camera);
      slot.label.style.display=!path.friendly&&(!path.barrelIndex)&&projected.z<1&&Math.abs(projected.x)<.94&&Math.abs(projected.y)<.8?'block':'none';
      slot.label.style.left=(projected.x*.5+.5)*innerWidth+'px';slot.label.style.top=(-projected.y*.5+.5)*innerHeight+'px';
      slot.label.textContent=(C.lang==='zh'?'来袭炮击 · ':'INCOMING · ')+path.remaining.toFixed(1)+(C.lang==='zh'?'秒':'s');
    });
    for(let i=paths.length;i<trajectorySlots.length;i++){const slot=trajectorySlots[i];slot.line.visible=false;slot.ring.visible=false;slot.label.style.display='none';}
  }
  let shake=0;
  C.listeners.push((type,data)=>{
    if(type==='cannon'){
      player.recoil?.(data.side,data.index);burst(data.x,data.z,0xffc15c,false,data.y);
      burst(data.x,data.z,0xd4c4a7,true,data.y);muzzleFlash(data.x,data.z,data.y);shake=.35;
    }
    if(type==='enemyCannon'){enemyModels[C.s.enemies.indexOf(data.enemy)]?.recoil?.(data.side,data.index);burst(data.x,data.z,0xd7c2a2,true,data.y);muzzleFlash(data.x,data.z,data.y);}
    if(type==='impact'){
      if(data.hit){burst(data.x,data.z,0xffac4f);burst(data.x,data.z,0x514d46,true);splinters(data.x,data.z);muzzleFlash(data.x,data.z);}
      else{burst(data.x,data.z,0xc9e8e5);waterSplash(data.x,data.z);}
    }
    if(type==='sunk')burst(data.enemy.x,data.enemy.z,0x70665a,true);
    if(type==='hit')shake=1;
    if(type==='pickup')burst(data.item.x,data.item.z,0xbfe9c5);
    if(type==='damage')floatingDamage(data);
  });
  const pickupColors={repair:0x8ce3b5,weapon:0xe9bd69,shield:0x86cbff,armor:0xd7a1ff,powder:0xffb68a};
  function createLoot(item){
    const group=new T.Group(),color=pickupColors[item.kind];
    const glow=new T.MeshBasicMaterial({color,transparent:true,opacity:.75,depthWrite:false});
    const ring=new T.Mesh(new T.TorusGeometry(7,.23,6,40),glow);ring.rotation.x=Math.PI/2;group.add(ring);
    const crate=new T.Mesh(new T.BoxGeometry(4,3,4),new T.MeshStandardMaterial({color:0x66513b,roughness:.8}));crate.position.y=2;group.add(crate);
    const emblem=new T.Mesh(new T.OctahedronGeometry(2.2),new T.MeshBasicMaterial({color}));emblem.position.y=7;group.add(emblem);
    const beam=new T.Mesh(new T.CylinderGeometry(.55,2.7,24,10,1,true),new T.MeshBasicMaterial({color,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide}));beam.position.y=13;group.add(beam);
    const label=makeLabel(()=>{
      if(!C.s.pickups?.includes(item))return null;
      return {x:item.x,y:16,z:item.z,text:C.pickupName?C.pickupName(item):item.kind.toUpperCase()};
    },'pickup');
    group.position.set(item.x,.6,item.z);scene.add(group);return {group,emblem,ring,label};
  }
  const shield=new T.Mesh(new T.SphereGeometry(40,32,16),new T.MeshBasicMaterial({color:0x8fcfff,transparent:true,opacity:.07,side:T.DoubleSide,depthWrite:false,wireframe:true}));
  shield.scale.set(.49,.6,1.2);scene.add(shield);
  let last=performance.now(),visualTime=0,frame=0,orbit=-.3;
  function synchronizeShip(model,ship,t){
    model.update({x:ship.x,y:ship.z,h:Math.PI-ship.heading,sail:ship.sails===undefined?2:ship.sails>.8?2:ship.sails>.1?1:0,sails:ship.canvas,dead:false},t,.65);
    model.g.visible=ship.hull>0||(ship.sinking||0)<9;
    if(ship.hull<=0){model.g.position.y=-Math.min(30,(ship.sinking||0)*3);model.g.rotation.z+=(ship.sinking||0)*.07;}
  }
  function rebuildShip(model,kind,ship){
    scene.remove(model.g);
    model.g.traverse(node=>{if(node.isMesh)node.geometry.dispose();});
    const rebuilt=C.buildShip(kind,{cannons:C.cannons(ship),growth:C.scaleForLevel(ship.shipLevel||1)});
    scene.add(rebuilt.g);return rebuilt;
  }
  function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
  addEventListener('resize',resize);resize();
  function render(now){
    requestAnimationFrame(render);const dt=Math.min(.05,(now-last)/1000);last=now;
    C.update(dt);if(!C.s.paused&&!C.s.modal)visualTime+=dt;
    const s=C.s,t=visualTime;
    const tier=Math.min(36,s.shipLevel);
    if(playerTier!==tier){player=rebuildShip(player,'player',s);playerTier=tier;}
    synchronizeShip(player,s,t);
    enemyModels.forEach((m,i)=>{
      const e=s.enemies[i];if(!e){m.g.visible=false;return;}
      const level=Math.min(36,e.shipLevel||1);
      if(enemyTiers[i]!==level){enemyModels[i]=rebuildShip(m,i?'flagship':'cutter',e);enemyTiers[i]=level;}
      synchronizeShip(enemyModels[i],e,t);
    });
    if(C.camera.manual)orbit=C.camera.azimuth;
    else{orbit+=C.wrap(s.heading-orbit)*Math.min(1,dt*2.7);C.camera.azimuth=orbit;}
    const forward={x:Math.sin(orbit),z:-Math.cos(orbit)},right={x:Math.cos(orbit),z:Math.sin(orbit)};
    const panorama=C.view===1,zoom=C.camera.zoom*(1+(C.scaleForLevel(s.shipLevel)-1)*.3),lateral=(panorama?130:106)*zoom,trail=(panorama?-95:153)*zoom;
    const height=Math.max(12,(panorama?22:63)*zoom+C.camera.pitch*150);
    const goal=new T.Vector3(s.x-forward.x*trail+right.x*lateral,height,s.z-forward.z*trail+right.z*lateral);
    camera.position.lerp(goal,frame===0?1:1-Math.exp(-dt*3));
    if(shake>0){camera.position.x+=Math.sin(now*.09)*shake*.65;shake=Math.max(0,shake-dt);}
    const lead=C.camera.manual?0:panorama?4:80;
    camera.lookAt(s.x+forward.x*lead+(C.camera.manual?0:right.x*9),C.camera.manual?24:panorama?30:28,s.z+forward.z*lead+(C.camera.manual?0:right.z*9));
    sky.position.copy(camera.position);water.mesh.position.set(s.x,-.18,s.z);
    water.uniforms.time.value=t;water.uniforms.boat.value.set(s.x,0,s.z);
    water.uniforms.direction.value.set(forward.x,forward.z);water.uniforms.speed.value=s.speed;
    boundary.scale.setScalar(s.arenaRadius);boundaryGlow.scale.setScalar(s.arenaRadius);
    boundary.material.opacity=.65+Math.sin(t*1.4)*.15;
    updateArcs();
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i];p.age+=dt;p.model.position.addScaledVector(p.velocity,dt);
      if(!p.smoke)p.velocity.y-=18*dt;
      const f=p.age/p.life;
      if(p.kind==='shard'){p.model.rotation.x+=dt*7;p.model.rotation.z+=dt*5;}
      else if(p.kind==='spray')p.model.scale.setScalar(1-f*.65);
      else p.model.scale.setScalar(p.smoke?1+f*5:.5+f);
      p.model.material.opacity=(1-f)*.7;
      if(f>=1){scene.remove(p.model);p.model.material.dispose();particles.splice(i,1);}
    }
    while(balls.length>s.shots.length){scene.remove(balls.pop());}
    s.shots.forEach((shot,i)=>{
      if(!balls[i]){balls[i]=new T.Mesh(ballGeometry,cannonMaterial);scene.add(balls[i]);}
      const f=shot.t/shot.duration;
      balls[i].position.set(shot.from.x+(shot.to.x-shot.from.x)*f,(shot.from.y||7)*(1-f)+Math.sin(f*Math.PI)*shot.loft,shot.from.z+(shot.to.z-shot.from.z)*f);
    });
    showTrajectories();
    for(let i=flashes.length-1;i>=0;i--){
      const flash=flashes[i];flash.age+=dt;const f=flash.age/.22;
      flash.light.intensity=Math.max(0,90*(1-f));flash.flare.scale.setScalar(1+f*4);flash.flare.material.opacity=Math.max(0,.9*(1-f));
      if(f>=1){scene.remove(flash.light);scene.remove(flash.flare);flash.flare.geometry.dispose();flash.flare.material.dispose();flashes.splice(i,1);}
    }
    for(let i=damageLabels.length-1;i>=0;i--){
      const damage=damageLabels[i];damage.age+=dt;
      const projected=new T.Vector3(damage.x,18+damage.age*12,damage.z).project(camera);
      damage.el.style.display=projected.z<1?'block':'none';damage.el.style.left=(projected.x*.5+.5)*innerWidth+'px';damage.el.style.top=(-projected.y*.5+.5)*innerHeight+'px';damage.el.style.opacity=String(Math.max(0,1-damage.age/1.8));
      if(damage.age>1.8){damage.el.remove();damageLabels.splice(i,1);}
    }
    const current=new Set(s.pickups||[]);
    for(const [item,m] of lootModels)if(!current.has(item)){
      scene.remove(m.group);m.group.traverse(n=>{if(n.isMesh){n.geometry.dispose();n.material.dispose();}});m.label.remove();
      const index=labelData.findIndex(l=>l.el===m.label);if(index>=0)labelData.splice(index,1);lootModels.delete(item);
    }
    for(const item of current){
      if(!lootModels.has(item))lootModels.set(item,createLoot(item));
      const m=lootModels.get(item);m.group.position.y=1+Math.sin(t*2+item.x)*.7;
      m.emblem.rotation.y=t*.7;m.ring.scale.setScalar(1+Math.sin(t*2)*.08);
    }
    shield.visible=(s.shield||0)>0;const shieldScale=C.scaleForLevel(s.shipLevel);shield.scale.set(.49*shieldScale,.6*shieldScale,1.2*shieldScale);shield.position.set(s.x,13*shieldScale,s.z);shield.rotation.y=-s.heading;
    shield.material.opacity=.045+Math.sin(t*3)*.015+(shake>0?.09:0);
    if(frame%3===0){
      for(const label of labelData){const p=label.position();if(!p){label.el.style.display='none';continue;}
        const point=new T.Vector3(p.x,p.y,p.z),range=point.distanceTo(camera.position),ndc=point.project(camera);
        const visible=range<1000&&ndc.z<1&&Math.abs(ndc.x)<.94&&ndc.y>-.88&&ndc.y<.63;
        label.el.style.display=visible?'block':'none';if(visible){
          label.el.style.left=(ndc.x*.5+.5)*innerWidth+'px';label.el.style.top=(-ndc.y*.5+.5)*innerHeight+'px';
          if(p.enemy){
            const ratio=Math.max(0,p.enemy.hull/(p.enemy.maxHull||138));
            label.el.innerHTML=`<b>${p.text}</b><div class="enemyHealth"><i style="width:${ratio*100}%"></i></div><small>${Math.ceil(p.enemy.hull)} / ${p.enemy.maxHull||138}</small>`;
            label.el.classList.toggle('locked',s.locked===p.enemy);
          }else label.el.textContent=p.text;
        }
      }
      const locked=s.aim;
      if(locked){
        const p=new T.Vector3(locked.x,1,locked.z).project(camera);
        lockReticle.hidden=p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1;
        lockReticle.style.left=(p.x*.5+.5)*innerWidth+'px';lockReticle.style.top=(-p.y*.5+.5)*innerHeight+'px';
        const inRange=C.dist(s,locked)<=C.range();
        lockReticle.classList.toggle('outOfRange',!inRange);
        lockReticle.querySelector('span').textContent=C.lang==='zh'?(!inRange?'超出射程':'预判落点 · 空格开炮'):(!inRange?'OUT OF RANGE':'AIM POINT · SPACE TO FIRE');
      }else lockReticle.hidden=true;
    }
    renderer.render(scene,camera);if(C.drawHUD&&frame%6===0)C.drawHUD();frame++;
  }
  requestAnimationFrame(render);C.renderer=renderer;
})();
