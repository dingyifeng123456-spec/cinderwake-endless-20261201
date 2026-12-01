(()=>{
const T=window.THREE;
const W=1280,H=800;
const vs=`varying vec3 world; void main(){vec4 p=modelMatrix*vec4(position,1.0);world=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
const noise=`
float hash(vec2 a){return fract(sin(dot(a,vec2(123.3,57.7)))*43758.5453);}
float val(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float clouds(vec2 p) {float n=0., a=.51;for(int i=0;i<5;i++){ n+=val(p)*a;p=p*2.07+vec2(3.1,-2.6); a*=.50;}return n;}
`;
const sunlight=new T.Vector3(-.55,.51,.64).normalize();
const skyAtmo=`
vec3 zenith=vec3(.018,.169,.422), fogColor=vec3(.54,.73,.77);
vec3 atmosphere(vec3 ray) {
  float height=max(ray.y,0.);
  vec3 sky=mix(fogColor,zenith,pow(height,.56));
  float sun=max(dot(sunDir,ray),0.);
  sky+=vec3(.48,.29,.13)*pow(sun,9.)*.5;
  sky+=vec3(1.0,.86,.62)*smoothstep(.99945,.99976,sun)*2.;
  return sky;
}
`;
function skyDome() {
  return new T.Mesh(new T.SphereGeometry(3350,24,14),new T.ShaderMaterial({
    uniforms:{sunDir:{value:sunlight}},
    vertexShader:vs, side:T.BackSide,depthWrite:false,
    fragmentShader:`uniform vec3 sunDir; varying vec3 world;
${noise}
${skyAtmo}
void main(){
 vec3 ray=normalize(world-cameraPosition);
 vec3 base=atmosphere(ray);
 float h=max(.025,ray.y);
 vec2 land=ray.xz/(.23+h)*3.4;
 float density=clouds(land+vec2(4.2,1.7));
 float detail=clouds(land*2.04+vec2(-3.,1.));
 float alpha=smoothstep(.49,.70,density+detail*.14)*smoothstep(.02,.21,ray.y);
 float high=smoothstep(.48,.74,density+.025);
 vec3 bright=mix(vec3(.39,.49,.62),vec3(.92,.88,.77),high);
 base=mix(base,bright,alpha*.96);
 gl_FragColor=vec4(base,1.);
 #include <colorspace_fragment>
}`
  }));
}

function waves() {
  const plane=new T.PlaneGeometry(5600,5600,1,1);
  plane.rotateX(-Math.PI/2);
  const uniforms={time:{value:0},sunDir:{value:sunlight},boat:{value:new T.Vector3()},direction:{value:new T.Vector2()},speed:{value:0}};
  const mat=new T.ShaderMaterial({uniforms,vertexShader:vs,
    fragmentShader:`uniform float time,speed; uniform vec3 sunDir,boat; uniform vec2 direction; varying vec3 world;
${noise}
${skyAtmo}
vec2 waves(vec2 p){
 p+=vec2(sin(p.y*.028+time*.43),sin(p.x*.025-time*.32))*6.7;
 vec2 a=vec2(1.,.36), b=vec2(-.46,.89), c=vec2(.74,.68), d=vec2(-.72,.3);
 vec2 grad=cos(dot(p,a)*.11+time*1.8)*a*.20;
 grad+=cos(dot(p,b)*.215+time*2.3)*b*.15;
 grad+=sin(dot(p,c)*.38-time*3.11)*c*.095;
 grad+=sin(dot(p,d)*.81+time*3.)*d*.083;
 grad+=sin(dot(p,a*vec2(.6,1.3))*1.4-time*3.5)*a*.041;
 return grad;
}
void main(){
 vec2 p=world.xz;
 float range=distance(world,cameraPosition);
 vec2 wav=waves(p)*mix(1.,.36,smoothstep(200.,1300.,range));
 vec3 n=normalize(vec3(wav.x,1.,wav.y));
 vec3 eye=normalize(cameraPosition-world), reflected=reflect(-eye,n);
 float grazing=pow(1.-clamp(dot(n,eye),0.,1.),3.7);
 vec3 subsurface=mix(vec3(.002,.055,.111),vec3(.013,.196,.221),.27+.38*val(p*.021)+wav.x*.38);
 vec3 refl=atmosphere(reflected);
 float soft=pow(max(dot(reflected,sunDir),0.0),24.);
 float glint=pow(max(dot(reflected,sunDir),0.0),86.);
 vec3 color=mix(subsurface,refl,.11+grazing*.65);
 color+=vec3(.77,.56,.33)*soft*.20+vec3(1.,.94,.78)*glint*.74;
 vec2 rel=p-boat.xz;
 float along=dot(rel,direction);
 float axis=abs(dot(rel,vec2(direction.y,-direction.x)));
 float bulge=max(0.,1.-pow(along/41.,2.));
 float edge=axis-(12.5*sqrt(bulge)+1.2);
 float surf=val(p*.75+vec2(time*.6,time*-.2));
 float sprayNoise=val(p*.87-vec2(time*2.4,time*.5));
 float bow=exp(-abs(edge+surf*3.2)*.73)*smoothstep(-39.,4.,along)*(1.-smoothstep(33.,43.,along));
 float trail=-along-17.;
 float arms=exp(-abs(axis-6.-trail*.16)*.76)*smoothstep(0.,16.,trail)*(1.-smoothstep(41.,112.,trail));
 float churn=exp(-axis*.075)*(1.-smoothstep(14.,53.,trail))*smoothstep(-15.,6.,trail);
 float crests=smoothstep(.71,.90,surf+wav.x*.34)*(.06+.13*max(0.,-wav.y));
 float foam=min(1.,(bow*.84+arms*.70+churn*.23)*(.25+sprayNoise*.92)*(.39+min(speed/35.,.7))+crests);
 color=mix(color,vec3(.77,.90,.86),foam);
 color=mix(color,vec3(.35,.58,.63),smoothstep(730.,2250.,range)*.75);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
}`});
  return {mesh:new T.Mesh(plane,mat), uniforms};
}


window.CW.makeWater=waves;window.CW.makeSky=skyDome;
})();
