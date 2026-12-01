(()=>{
const T=window.THREE,batchMeshes=window.CW.batchMeshes;
const hash=(a,b)=>{const t=Math.sin(a*41.13+b*83.8)*13446.2;return t-Math.floor(t);};
const mat=(c,r=.86,extra={})=>new T.MeshStandardMaterial({color:c,roughness:r,...extra});
const stone=mat('#777c73'), bark=mat('#78614d'), palm=mat('#4f6c47',.96,{side:T.DoubleSide}), ribs=mat('#857051');
const plank=mat('#938069'), walls=mat('#ad9781'), roof=mat('#874b38');
const rock=new T.IcosahedronGeometry(1,1);
function add(g,geometry,material,x=0,y=0,z=0) {
  const o=new T.Mesh(geometry,material);o.position.set(x,y,z);g.add(o);return o;
}
const box=(g,m,x,y,z,a,b,d)=>add(g,new T.BoxGeometry(a,b,d),m,x,y,z);
function tree(g,x,z,h) {
  const base=new T.Vector3(x,0,z);
  const top=base.clone().add(new T.Vector3(h*.18,h,h*.07));
  const bend=new T.CatmullRomCurve3([base,base.clone().lerp(top,.44).add(new T.Vector3(-1,0,0)),top]);
  add(g,new T.TubeGeometry(bend,7,.35,6,false),bark);
  for(let i=0;i<9;i++){
    const a=i*2.4,len=3.8+(i%4)*.74,w=1+(i%3)*.13;
    const p=[],idx=[];
    for(let j=0;j<=7;j++){
      const t=j/7,y=Math.sin(t*Math.PI)*1.9-t*t*2;
      const x=Math.sin(a)*len*t,z=Math.cos(a)*len*t, wing=Math.sin(t*Math.PI)*w;
      p.push(x+Math.cos(a)*wing,y,z-Math.sin(a)*wing,x,y+.21,z,x-Math.cos(a)*wing,y,z+Math.sin(a)*wing);
      if(j){const u=j*3;idx.push(u-3,u-2,u,u,u-2,u+1,u-2,u-1,u+1,u+1,u-1,u+2);}
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();
    add(g,geo,palm,top.x,top.y,top.z);
  }
}
function building(g,x,y,z,i) {
  const a=8+(i%2)*1.3,h=5+i%3,b=9.5;
  box(g,walls,x,y+h*.5,z,a,h,b);
  const r=add(g,new T.CylinderGeometry(a*.77,a*.77,b+1.3,3),roof,x,y+h+2,z);
  r.rotation.x=Math.PI/2;r.rotation.y=Math.PI;
  box(g,ribs,x,y+2,z+b*.51,1.8,3.1,.28);
  box(g,ribs,x+a*.5,y+3.4,z-1.6,.22,1.4,1.6);
}
function island(o) {
  const g=new T.Group();g.position.set(o.x,0,o.y);
  const geo=new T.PlaneGeometry(o.radius*2.25,o.radius*2.25,33,33);geo.rotateX(-Math.PI/2);
  const p=geo.getAttribute('position'),colors=[];
  function terrain(x,z){
    const r=Math.hypot(x,z)/o.radius, a=Math.atan2(z,x);
    const ridge=r*(.91+.083*Math.sin(a*5+o.style)+.073*Math.sin(a*9));
    if(ridge>.96)return -2;
    const hill=Math.pow(1-ridge,1.14)*(25+o.style*2);
    return hill+Math.max(0,.85-ridge)*(Math.sin(x*.10)*Math.cos(z*.097)*6+3)-1.4;
  }
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),y=terrain(x,z);p.setY(i,y);
    const col=new T.Color(y<1.1?'#d9c39a':y<3.8?'#c3ad8b':y<10?'#7a8151':y<23?'#5f7146':'#6c7659');
    col.multiplyScalar(.88+hash(i,o.style)*.25);colors.push(col.r,col.g,col.b);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  add(g,geo,mat('#ffffff',.94,{vertexColors:true}));
  for(let i=0;i<19;i++){
    const a=hash(i,o.style)*6.28, radius=(.36+hash(i,2)*.52)*o.radius;
    const x=Math.sin(a)*radius,z=Math.cos(a)*radius,y=terrain(x,z);
    if(y<-.8)continue;
    const s=(i%4===0?10:4)+hash(i,74)*6;
    const boulder=add(g,rock,stone,x,y+s*.27,z);
    boulder.scale.set(s,s*.83,s*.68);boulder.rotation.y=a;
  }
  for(let i=0;i<24;i++){
    const a=hash(i,30+o.style)*6.28, radius=(.22+hash(i,17)*.62)*o.radius;
    const x=Math.sin(a)*radius,z=Math.cos(a)*radius,y=terrain(x,z);
    if(y<1.5)continue;
    const t=new T.Group();t.position.y=y-.3;tree(t,x,z,8+hash(i,36)*10);g.add(t);
  }
  for(let i=0;i<6;i++){
    const x=(i%3-1)*12.1,z=(Math.floor(i/3)-.35)*19;
    building(g,x,terrain(x,z)-.4,z,i);
  }
  const dock = new T.Group();
  const dx=o.dockX-o.x,dz=o.dockY-o.y;
  dock.position.set(dx,0,dz);dock.rotation.y=Math.atan2(-dx,-dz);
  box(dock,plank,0,1.3,15,7,.58,34);
  for(const s of [-1,1])for(let j=0;j<6;j++)box(dock,ribs,s*2.8,-.7,2+j*5.6,.53,5.0,.53);
  g.add(dock);
  if(o.style>=3){
    const y=terrain(-7,-8);
    add(g,new T.CylinderGeometry(2.1,3.5,24,9),walls,-7,y+11,-8);
    add(g,new T.CylinderGeometry(3.85,3.7,1.4,9),roof,-7,y+24,-8);
    add(g,new T.CylinderGeometry(1.1,3,3.4,7),roof,-7,y+28,-8);
    add(g,new T.SphereGeometry(1.75,10,6),mat('#ffc786',.5,{emissive:'#ffa04b',emissiveIntensity:1.2}),-7,y+25.6,-8);
  }
  batchMeshes(g);
  return g;
}


window.CW.makeIsland=island;
})();
