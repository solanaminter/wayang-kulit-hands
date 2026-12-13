uniform sampler2D shadowMap;
uniform sampler2D cloth;
uniform vec2 size;
uniform vec2 lamp;
uniform float time;
uniform float zoom;
uniform float rise;
varying vec2 vUv;

float noise(vec2 xy){ return texture2D(cloth,(xy+.5)/512.).r-.5; }
float haze(vec2 xy) {
  return noise(xy)*.48+noise(xy*2.11)*.27+noise(xy*4.41)*.16+noise(xy*8.21)*.09;
}
// Advected translucent wisps. Each stream widens and disperses as it rises.
float smoke(vec2 p,float phase){
  if(p.y<0. || p.y>1. || abs(p.x)>.44)return 0.;
  float advect=p.y*9.-time*1.41+phase;
  float turbulent=noise(vec2(advect,6.*p.x+time*.45));
  float x=p.x-.076*sin(advect)*p.y-.047*sin(2.1*advect)*p.y-turbulent*p.y*.14;
  float width=.006+.054*p.y;
  float opacity=exp(-abs(x)/width);
  opacity+=.48*exp(-abs(x-.09*p.y*cos(advect*1.67))/(width*.46));
  return opacity*smoothstep(.0,.16,p.y)*(1.-smoothstep(.14,1.,p.y));
}

// Integrate shafts through suspended oil haze toward the moving wick.
float shafts(vec2 uv){
  vec2 stepToSource=(lamp-uv)*.118;
  float energy=.0;
  for(int i=1;i<=6;i++){
    float coverage=textureLod(shadowMap,uv+stepToSource*float(i),3.25).a;
    energy+=1.-coverage;
  }
  return energy/6.;
}
void main(){
  vec2 uv=vUv;
  vec2 aspect=vec2(clamp(size.x/size.y,.85,2.),1.);
  vec2 d=(uv-lamp)*aspect;
  float dist=length(d);
  vec2 scene=(uv-.5+vec2(0.,rise))/zoom+.5;
  vec2 pos=vec2(scene.x,1.-scene.y)*size;
  float cloud=haze(pos*.017)*.105+haze(pos*.083)*.063;
  cloud+=haze(scene*vec2(aspect.x*6.,49.)+vec2(time*.087,0.))*.21;
  float a=atan(d.y,d.x);
  float beam=haze(vec2(a*5.,time*.26))*.22;
  beam+=(shafts(uv)-.8)*.16;
  float rays=(beam+.014*sin(55.*a+time*.8))*smoothstep(.03,.4,dist);
  float drift=smoke(vec2((uv.x-.164)*aspect.x,(uv.y-.125)*1.9),.0);
  drift+=smoke(vec2((uv.x-.824)*aspect.x,(uv.y-.128)*2.02),13.2);
  float plume=smoke(vec2((uv.x-lamp.x)*aspect.x*2.,(scene.y-.695)*3.62),5.);
  gl_FragColor=vec4(vec2(cloud,rays)+.5,drift*.5,plume*.5);
}
