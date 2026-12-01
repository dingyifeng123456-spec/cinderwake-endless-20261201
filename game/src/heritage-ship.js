(()=>{
const T=window.THREE, batchMeshes=window.CW.batchMeshes;

const V=(x,y,z)=>new T.Vector3(x,y,z);
const smooth=(n)=>.5-.5*Math.cos(Math.PI*n);
const hash=(a,b)=>{const t=Math.sin(a*37.48+b*17.83)*18425.3;return t-Math.floor(t);};
const makeMat=(color,roughness=.75,extra={})=>new T.MeshStandardMaterial({color,roughness,...extra});
const brass=makeMat('#b59154',.50,{metalness:.45});
const iron=makeMat('#26303a',.69,{metalness:.47});
const rope=makeMat('#664c30',.95);
const glass=makeMat('#e49a51',.44,{emissive:'#a64a1c',emissiveIntensity:.26});
const dark=makeMat('#250f10',.78);
const hullTexture=wood(false), deckTexture=wood(true);
const ebony=makeMat('#755448',.85,{map:hullTexture});
const deck=makeMat('#c1a17c',.89,{map:deckTexture,side:T.DoubleSide});

function canvasTexture(canvas) {
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
  return texture;
}
function wood(isDeck) {
  const c=document.createElement('canvas');c.width=1024;c.height=256;
  const x=c.getContext('2d'), rows=isDeck?15:13, h=c.height/rows;
  for(let j=0;j<rows;j++){
    const b=Math.round(87+hash(j,6)*49+(isDeck?16:0));
    x.fillStyle=`rgb(${b+29},${b-2},${b-28})`;
    x.fillRect(0,j*h,c.width,h);
    x.fillStyle='#30170de8';x.fillRect(0,j*h,c.width,1.3);
    x.fillStyle='#ebc69652';x.fillRect(0,j*h+1.4,c.width,1);
    for(let i=0;i<125;i++){
      const sx=hash(i,j)*1024, sy=j*h+hash(i,j+50)*(h-3)+2;
      x.strokeStyle=i%5===0?'#311a153f':'#f2c09b20';x.lineWidth=.5+hash(i,55);
      x.beginPath();x.moveTo(sx,sy);x.bezierCurveTo(sx+28,sy+1.6,sx+64,sy-1.2,sx+98,sy+.2);x.stroke();
    }
    for(let k=0;k<7;k++){
      const sx=(k*160+j*68)%1024;
      x.fillStyle='#210d0e8a';x.fillRect(sx,j*h,1.5,h);
      x.fillRect(sx+5,j*h+5,2,2);x.fillRect(sx-6,j*h+5,2,2);
    }
  }
  return canvasTexture(c);
}

function cloth(color, trim, sigil=false, aged=true) {
  const c=document.createElement('canvas');c.width=512;c.height=448;
  const x=c.getContext('2d');
  x.fillStyle=color;x.fillRect(0,0,c.width,c.height);
  for(let j=0;j<8;j++){
    const left=j*64, g=x.createLinearGradient(left,0,left+64,0);
    g.addColorStop(0,'#231b2844');g.addColorStop(.28,'#ffffff25');g.addColorStop(1,'#382c3829');
    x.fillStyle=g;x.fillRect(left,0,64,c.height);
    x.strokeStyle='#50362e78';x.lineWidth=1;x.setLineDash([3,2]);x.beginPath();x.moveTo(left+2,0);x.lineTo(left+2,c.height);x.stroke();x.setLineDash([]);
  }
  x.fillStyle=trim;x.fillRect(0,0,13,448);x.fillRect(499,0,13,448);x.fillRect(0,0,512,9);x.fillRect(0,431,512,10);
  if(sigil==='skull'){
    x.save();x.translate(256,224);x.fillStyle=trim;x.strokeStyle=trim;x.lineWidth=13;
    for(const sign of [-1,1]){x.beginPath();x.moveTo(-94,sign*69);x.lineTo(94,-sign*69);x.stroke();}
    x.beginPath();x.ellipse(0,-10,58,65,0,0,Math.PI*2);x.fill();x.fillRect(-35,28,70,39);
    x.fillStyle=color;for(const sign of [-1,1]){x.beginPath();x.ellipse(sign*23,-20,13,17,0,0,Math.PI*2);x.fill();}
    x.fillRect(-5,13,10,16);for(let j=-2;j<=2;j++)x.fillRect(j*12-3,48,5,22);x.restore();
  }else if(sigil==='stripes'){
    x.strokeStyle=trim;x.lineWidth=24;
    for(let j=-2;j<=2;j++){x.beginPath();x.moveTo(j*130-100,0);x.lineTo(j*130+250,448);x.stroke();}
  }else if(sigil){
    x.save();x.translate(256,229);
    x.strokeStyle=trim;x.fillStyle=trim;x.lineWidth=6;
    x.beginPath();x.arc(0,0,66,0,Math.PI*2);x.stroke();
    for(let i=0;i<8;i++){
      x.save();x.rotate(i*Math.PI/4);
      x.beginPath();x.moveTo(0,-115);x.lineTo(-9,-61);x.lineTo(0,-73);x.lineTo(9,-61);x.closePath();x.fill();x.restore();
    }
    x.beginPath();x.moveTo(1,-48);x.bezierCurveTo(40,-4,-5,6,14,40);x.bezierCurveTo(-46,32,-33,-3,1,-48);x.fill();
    x.restore();
  }
  if(aged){
    for(let i=0;i<2200;i++){
      x.fillStyle=i%2?'#f5d9aa13':'#29223014';
      x.fillRect(hash(i,1)*512,hash(i,4)*448,1+hash(i,8)*4,.7);
    }
    x.globalCompositeOperation='destination-out';
    for(let i=0;i<18;i++){
      const a=i*30+hash(i,19)*12,b=440-hash(i,4)*19;
      x.beginPath();x.moveTo(a,448);x.lineTo(a+12,b);x.lineTo(a+22,448);x.fill();
    }
    for(let i=0;i<5;i++){
      const a=60+hash(i,12)*390,b=95+hash(i,78)*295;
      x.beginPath();x.moveTo(a,b);x.lineTo(a+9,b-12);x.lineTo(a+14,b+20);x.lineTo(a-2,b+13);x.fill();
    }
  }
  return canvasTexture(c);
}

function mesh(group, shape, mat, x=0,y=0,z=0) {
  const o=new T.Mesh(shape,mat);o.position.set(x,y,z);group.add(o);return o;
}
const box=(g,m,x,y,z,w,h,l)=>mesh(g,new T.BoxGeometry(w,h,l),m,x,y,z);
function bar(g,m,from,to,r,rTip=r,segments=7) {
  const a=V(...from), b=V(...to), d=b.clone().sub(a);
  const o=mesh(g,new T.CylinderGeometry(rTip,r,d.length(),segments),m);
  o.position.copy(a).addScaledVector(d,.5);
  o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;
}
const sections=[
  [-35,5.0,5.8],[-31,8.6,7.1],[-24,10.6,6.4],[-12,11.9,5.2],[0,12.6,4.7],
  [11,11.5,4.9],[22,9.1,6.2],[30,5.5,8.1],[35,1.0,10.3],
];
function hullSide() {
  const pos=[],uv=[],idx=[], bands=12, across=44;
  for(let a=0;a<=across;a++){
    const n=a/across*(sections.length-1),i=Math.min(Math.floor(n),sections.length-2),t=n-i;
    const blend=sections[i].map((w,k)=>w+(sections[i+1][k]-w)*smooth(t));
    const [z,w,h]=blend;
    for(let j=0;j<=bands;j++){
      const t=j/bands, ang=t*2*Math.PI;
      const y=(Math.cos(ang)*.5+.50)*(h+5.2)-5.2;
      pos.push(Math.sin(ang)*w, y,z);uv.push(a/across,t);
      if(a&&j){const q=a*(bands+1)+j;idx.push(q,q-1,q-bands-2,q,q-bands-2,q-bands-1);}
    }
  }
  // Close the transom and bow. Their end-grain shares the wooden hull material.
  for(const [end,z,h] of [[0,-35,5.8],[across,35,10.3]]){
    const center=pos.length/3;
    pos.push(0,(h-5.2)*.5,z);
    uv.push(end/across,.5);
    const rim=end*(bands+1);
    for(let j=0;j<bands;j++){
      if(end===0)idx.push(center,rim+j,rim+j+1);
      else idx.push(center,rim+j+1,rim+j);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);geo.computeVertexNormals();return geo;
}
function deckPlate(g,mat,w=.84,z0=-36,z1=36) {
  const s=new T.Shape();
  const ps=sections.filter(([z])=>z>=z0&&z<=z1);
  ps.forEach(([z,b],i)=>i?s.lineTo(b*w,z):s.moveTo(b*w,z));
  [...ps].reverse().forEach(([z,b])=>s.lineTo(-b*w,z));s.closePath();
  const geom=new T.ShapeGeometry(s);
  const uv=geom.getAttribute('uv');const p=geom.getAttribute('position');
  for(let i=0;i<uv.count;i++)uv.setXY(i,(p.getY(i)+35)/70,(p.getX(i)+14)/28);
  const o=mesh(g,geom,mat,0,5.6);o.rotation.x=Math.PI/2;
}
function rail(g,mat,points,r) {
  const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));
  mesh(g,new T.TubeGeometry(curve,points.length*5,r,5,false),mat);
}
function makeSail(g,mat,span,height,bulge) {
  const geo=new T.PlaneGeometry(span,height,24,14);
  const attr=geo.getAttribute('position'), originals=attr.array.slice();
  const m=mesh(g,geo,mat);
  const set=(time,effort)=>{
    for(let i=0;i<attr.count;i++){
      const x=originals[i*3],y=originals[i*3+1];
      const u=x/span+.5, v=y/height+.5, stretch=Math.sin(Math.PI*u)*Math.sin(Math.PI*(v*.93+.025));
      const wave=Math.sin(u*32+v*3+time*2)*.32*Math.sin(v*Math.PI);
      attr.setXYZ(i,x,y-effort*(1-v)*1.05,bulge*stretch*(.65+effort*.39)+wave);
    }
    attr.needsUpdate=true;geo.computeVertexNormals();
  };
  set(0,.8);
  return {m,set};
}

function buildShip(kind,options={}) {
  const g=new T.Group(), mine=kind==='player', admiral=kind==='flagship';
  const gunCount=options.cannons||3,growth=options.growth||1,cannons=[];
  const flagColor=mine?'#a73539':admiral?'#142a3c':'#172b26';
  const flagTrim=mine?'#edc477':admiral?'#e4e5d9':'#b8d6bc';
  const emblem=mine?true:admiral?'skull':'stripes';
  const accent=makeMat(mine?'#8f342a':admiral?'#702826':'#344b54',.83,{map:hullTexture});
  const full=makeMat('#806a58',.81,{map:hullTexture,side:T.DoubleSide});
  const clothMain=makeMat('#ffffff',.95,{map:cloth(mine?'#822c3c':admiral?'#27394b':'#b9c6b7',mine?'#dcb778':'#d4c9aa',emblem),side:T.DoubleSide,alphaTest:.5});
  const clothTop=makeMat('#ffffff',.95,{map:cloth(mine?'#cfbe98':admiral?'#813640':'#b6a384',mine?'#873c37':'#765040',false),side:T.DoubleSide,alphaTest:.5});
  const hull=mesh(g,hullSide(),full);
  hull.castShadow=true;
  deckPlate(g,deck);
  for(const sign of [-1,1]){
    const p=sections.map(([z,b,h])=>[sign*b*.92,h*.70+.42,z]);
    rail(g,brass,p,.28);rail(g,accent,p.map(([x,y,z])=>[x,y-.85,z]),.49);
    rail(g,brass,p.map(([x,y,z])=>[x,y-1.7,z]),.19);
    rail(g,ebony,p.map(([x,y,z])=>[x*.95,y+2.5,z]),.42);
    for(let i=0;i<21;i++){
      const z=-31+i*3.13,n=sections.findIndex(s=>s[0]>z),a=sections[n-1],b=sections[n],t=(z-a[0])/(b[0]-a[0]),w=a[1]+(b[1]-a[1])*t;
      if(i%3!==1)bar(g,ebony,[sign*w*.88,5.5,z],[sign*w*.87,7.4,z],.18,.26);
    }
    for(let i=0;i<7;i++){
      const z=-25+i*7.2,w=10.4+Math.sin(i*Math.PI/7)*.85;
      box(g,brass,sign*w,2.42,z,.52,1.62,1.80);
      box(g,iron,sign*(w+.27),2.43,z,.22,1.04,1.31);
    }
    for(let gun=0;gun<gunCount;gun++){
      const z=-18+36*gun/Math.max(1,gunCount-1);
      box(g,accent,sign*7.4,6.1,z,2.1,1.1,2.4);
      const barrel=bar(g,iron,[sign*6.7,7.12,z],[sign*13,7.7,z],.7,.48);
      cannons.push({barrel,origin:barrel.position.clone(),sign,index:gun,kick:0});
    }
  }
  box(g,accent,0,7.4,-25,15.4,4.4,15.8);
  box(g,deck,0,10,-24.7,16.35,.68,15.75);
  box(g,ebony,0,7.5,-33.8,13,4.0,1.5);
  for(let k=0;k<5;k++){
    const x=(k-2)*2.45;box(g,brass,x,8.1,-34.6,1.8,2.35,.28);
    box(g,glass,x,8.1,-34.8,1.41,1.93,.16);
    box(g,ebony,x,8.1,-34.93,.15,1.82,.09);
  }
  for(const sign of [-1,1]){
    for(let z=-31;z<-18;z+=2.1)bar(g,ebony,[sign*7.65,10.2,z],[sign*7.65,12.5,z],.18);
    bar(g,brass,[sign*7.65,12.5,-32],[sign*7.65,12.5,-17],.24);
    bar(g,ebony,[sign*5.8,6.0,-12],[sign*5.8,10.1,-17],.45);
    for(let i=0;i<7;i++)box(g,deck,sign*5.8,6.1+i*.55,-12-i*.70,3.1,.24,.78);
  }
  for(const x of [-5.4,5.4]){
    bar(g,ebony,[x,10.5,-32],[x,14.7,-32],.35);
    box(g,glass,x,14.2,-32,1.4,1.31,1.4);
    box(g,brass,x,15.0,-32,1.55,.24,1.55);
  }
  const wheel=mesh(g,new T.TorusGeometry(1.5,.15,5,16),brass,0,12.2,-21);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;bar(g,ebony,[0,12.2,-21],[Math.sin(a)*1.9,12.2+Math.cos(a)*1.9,-21],.10);
  }
  wheel.rotation.z=.2;
  bar(g,ebony,[0,7.8,24],[0,20,51],.75,.26);
  bar(g,brass,[0,9.1,27],[0,20.2,51],.16,.11);
  bar(g,rope,[0,18.3,49],[0,39,18],.085);
  bar(g,rope,[0,18.3,49],[0,9,30],.11);
  for(let i=0;i<10;i++){
    box(g,deck,(i%3-1)*3,6.45,-6+Math.floor(i/3)*4,1.5,.6,1.5);
  }
  const rigs=[];
  const masts=mine||admiral?[[-17,42],[1,62],[20,51]]:[[-12,45],[13,48]];
  for(let i=0;i<masts.length;i++){
    const [z,h]=masts[i];
    bar(g,ebony,[0,6,z],[0,h+8,z-1],.85,.25);
    bar(g,brass,[0,h+5,z-1],[0,h+10,z-1],.17,.10);
    for(const s of [-1,1]){
      for(let r=0;r<4;r++)bar(g,rope,[s*10,6,z-7+r*3],[0,h-15,z-.7],.073);
      for(let r=0;r<6;r++) {
        const t=(r+1)/9, x=s*10*(1-t),y=7+(h-20)*t;
        bar(g,rope,[x,y,z-6*(1-t)],[x,y,z+2*(1-t)],.053);
      }
    }
    if(i===1){
      const basket=mesh(g,new T.CylinderGeometry(2.35,1.8,1.9,12),ebony,0,h+1,z-.85);
      basket.scale.z=.88;
      mesh(g,new T.TorusGeometry(2.33,.17,6,14),brass,0,h+2,z-.84).rotation.x=Math.PI/2;
    }
    if(i>0)bar(g,rope,[0,h+2,z],[0,masts[i-1][1]-4,masts[i-1][0]],.10);
    const rows=i===1?3:2;
    for(let j=0;j<rows;j++){
      const y=h-j*14,span=(i===1?18:15)+j*4,height=j===0?10:13;
      const rack=new T.Group();rack.position.set(0,y,z);g.add(rack);
      bar(rack,ebony,[-span*.56,1,0],[span*.56,1,0],.30,.26);
      for(const side of [-1,1]){
        bar(rack,rope,[side*span*.5,1,0],[0,8,-.23],.065);
        bar(rack,rope,[side*span*.5,-height,2],[side*8,6-y,3],.073);
        bar(rack,brass,[side*span*.54,1,0],[side*span*.57,1,0],.345);
      }
      const sail=makeSail(rack,j===0?clothTop:clothMain,span,height,4.3+j*.56);
      sail.m.position.y=-height*.44;
      rigs.push({rack,sail,offset:i*2+j});
    }
  }
  const pennant=makeSail(g,makeMat('#ffffff',.8,{map:cloth(flagColor,flagTrim,emblem,false),side:T.DoubleSide}),11,6,2.1);
  pennant.m.position.set(0,masts[1][1]+10,masts[1][0]-5);pennant.m.rotation.y=Math.PI*.5;
  batchMeshes(g,new Set(rigs.map(r=>r.rack).concat(pennant.m,cannons.map(c=>c.barrel))));
  g.scale.setScalar((mine?1.07:admiral?1.18:.76)*growth);
  function update(s,time,wind) {
    g.position.set(s.x,Math.sin(time*1.6+s.x*.08)*.55-.14,s.y);
    g.rotation.set(Math.cos(time*1.05+s.x*.03)*.038,s.h,Math.sin(time*1.4+s.y*.02)*.086);
    g.visible=!s.dead;
    const trim=Math.atan2(Math.sin(wind-s.h),Math.cos(wind-s.h));
    const effort=s.sail===0?.38:s.sail===1?.75:1;
    for(const {rack,sail,offset} of rigs){
      rack.rotation.y=Math.max(-.66,Math.min(.66,trim*.38));
      sail.m.scale.y=effort*(s.sails<35?.70:1);
      sail.set(time+offset*.19,effort);
    }
    pennant.set(time*2,1);
    for(const cannon of cannons){cannon.kick=Math.max(0,cannon.kick-.055);cannon.barrel.position.copy(cannon.origin);cannon.barrel.position.x-=cannon.sign*cannon.kick*.9;}
  }
  return {g,update,recoil(side,index){const cannon=cannons.find(c=>c.sign===(side?-1:1)&&c.index===index);if(cannon)cannon.kick=1;}};
}

window.CW.buildShip=buildShip;
})();
