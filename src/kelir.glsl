uniform sampler2D shadowMap;
uniform sampler2D cloth;
uniform sampler2D lands;
uniform sampler2D border;
uniform sampler2D bolt;
uniform sampler2D atmosphere;
uniform vec2 pixel;
uniform vec2 size;
uniform vec2 lamp;
uniform float time;
uniform float flash;
uniform float backstage;
uniform float flame;
uniform float focal;
uniform float zoom;
uniform float rise;
varying vec2 vUv;

// A small flock in the painted sky. The tips of the wings beat faster than the body.
float swallows(vec2 sky) {
  float mask=0.;
  if (abs(sky.y)>.16 || abs(sky.x)>.63) return mask;
  for (int i=0; i<5; i++) {
    float n=float(i);
    float x=mod(.58+time*.033-n*.041,1.48)-.74;
    float y=.012+.034*sin(n*2.2)+.047*sin(x*8.+n*.3);
    vec2 v=(sky-vec2(x,y))*vec2(58.+n*6.,74.);
    v.y+=v.x*.18;
    float wing=abs(v.x);
    float h=wing*(.66+sin(time*4.+n*7.44)*.26)-wing*wing*.39;
    mask=max(mask,1.-smoothstep(.05,.22,abs(v.y-h)+wing*.217));
  }
  return mask;
}

vec4 shadow(vec2 p, float softness) {
  vec4 center=texture2D(shadowMap,p);
  // Keep pinholes resolved even as the rod lifts away from the cloth.
  vec4 fringe=texture2D(shadowMap,p,1.4+softness);
  return mix(center, fringe, .105+.28*softness);
}

void main(){
  vec2 uv=vUv;
  vec2 scene=(uv-.5-vec2(0.,-rise))/zoom+.5;
  vec2 q=vec2(scene.x,1.-scene.y);
  float ratio=size.x/size.y;
  vec2 aspect=vec2(clamp(ratio,.74,2.2),1.);
  vec2 d=(uv-lamp)*aspect/zoom;
  vec2 pos=q*size;
  float dist=length(d);
  float fall=length((q-.5)*vec2(1.04,1.34));
  float hotspot=exp(-dist*dist*5.6);
  vec3 weave=texture2D(cloth,pos*.0025).rgb-.5;
  float lint=dot(weave.yz,vec2(.16,.079));
  lint+=.011*sin(pos.x*3.13)*cos(pos.y*1.9)+.007*sin(pos.y*3.19);
  vec4 air=texture2D(atmosphere,uv);
  float cloud=air.r-.5;
  float rays=air.g-.5;
  float grains=lint+cloud;

  // The kelir carries a vermilion wash over the lamp's soft amber falloff.
  float light=flame*(.59*hotspot+.34*exp(-2.6*dist*dist));
  light+=.45-.70*fall*fall+(grains+rays)*.75;
  vec3 clothColor=mix(vec3(.153,.035,.074),vec3(.85,.212,.08),smoothstep(.07,.52,light));
  clothColor=mix(clothColor,vec3(1.,.587,.136),smoothstep(.36,.845,light));
  clothColor=mix(clothColor,vec3(1.,.864,.46),smoothstep(.735,1.42,light));
  clothColor*=1.+grains*.54+rays*.43;

  float portrait=1.-smoothstep(.69,1.24,ratio);
  vec2 sky=(scene-vec2(.5,.711+.014*portrait))*vec2(ratio,1.);
  sky/=mix(.89,min(1.,ratio*1.49),portrait);
  float r=length(sky);
  float disc=1.-smoothstep(.105,.108,r+cloud*.009);
  float halo=exp(-abs(r-.105)*14.);
  float veil=smoothstep(-.069,.08,cloud+.035);
  vec3 radiance=vec3(3.4,2.0,.68)*(1.+cloud*5.+lint*1.75)*flame;
  vec3 sun=sRGBTransferOETF(vec4(toneMapping(radiance),1.)).rgb;
  clothColor+=vec3(.12,.086,.09)*halo;
  clothColor=mix(clothColor,sun*(1.+lint*.56),disc*(.53+.47*veil));
  clothColor*=1.-swallows(sky)*.68;

  // The painted river reflects the lit windows. Displace only the reflection.
  float river=smoothstep(.74,.755,q.y)*(1.-smoothstep(.786,.812,q.y));
  float ripple=sin(q.y*611.+time*2.3+cloud*39.);
  river*=1.-smoothstep(.17,.29,abs(scene.x-.5));
  vec2 water=vec2(.013*cloud+.0018*ripple,.004*ripple)*river;
  vec3 flatColor=texture2D(lands,scene+water).rgb;
  float landscape=mix(flatColor.r,sqrt(flatColor.r),.5*smoothstep(.49,.84,q.y));
  float windowLight=flatColor.g-flatColor.r;
  clothColor*=pow(vec3(landscape),vec3(.97,1.41,1.43));
  clothColor+=vec3(1.,.74,.25)*(windowLight*1.88*flame+
     river*exp(-abs(d.x)*15.)*smoothstep(.71,1.,ripple)*.49);
  if(flash>0.) {
    float arc=texture2D(bolt,scene).a;
    clothColor=mix(clothColor,vec3(.71,.8,1.)*(.44+light*.63)*landscape,flash*.86);
    clothColor+=flash*(vec3(arc)*1.8+.13);
  }

  float elevation=focal*(.91+.23*sin(2.*time));
  vec2 fromLight=uv-(uv-lamp)*(.007+elevation*.022);
  vec4 puppet=shadow(fromLight,elevation);
  vec3 leather=puppet.rgb/max(puppet.a,.01);
  // Amber, cinnabar and jade dyes transmit different parts of the lamplight.
  vec3 transmittance=pow(max(leather,vec3(0.)),vec3(2.8,2.7,2.65))*vec3(.48,.47,.49);
  vec3 projection=mix(clothColor,vec3(.039,.013,.026)+clothColor*transmittance,puppet.a);
  float spill=1.-texture2D(shadowMap,fromLight,3.1).a;
  projection+=.154*spill*puppet.a*clothColor*clothColor;
  float drift=air.b*2.;
  projection+=vec3(.25,.172,.099)*drift*(1.-puppet.a*.72);

  if(backstage>.0){
    vec3 backstageLight=mix(vec3(.23,.045,.045),vec3(1.,.64,.217),light*.77);
    float castMask=texture2D(shadowMap,uv-(uv-lamp)*.12,4.1).a;
    vec4 paint=texture2D(shadowMap,uv);
    float contact=texture2D(shadowMap,uv+pixel*vec2(-1.5,3.),1.7).a;
    vec3 behind=backstageLight*(1.-castMask*.56)*(1.-contact*.28);
    behind*=.57+.43*landscape;
    // Shallow bevel on the edges of the cuts and glints on the gold leaf.
    float relief=paint.a+dot(paint.rgb,vec3(.18,.28,.07));
    float edge=clamp(dot(vec2(dFdx(relief),dFdy(relief)),vec2(.65,-.85)),-.6,.7);
    float gold=smoothstep(.38,.75,paint.r-paint.b)*smoothstep(.16,.58,paint.g);
    float sheen=pow(max(0.,1.-abs(d.x+d.y*.46+weave.r*.043)),8.);
    vec3 dyes=paint.rgb*(vec3(1.,.92,.82)*(.74+hotspot*.49)+weave.r*.094+lint*1.46+edge*.43);
    dyes+=vec3(1.,.78,.34)*(gold*sheen*.68+max(edge,0.)*.26*paint.a);
    behind+=vec3(.38,.32,.26)*air.a*2.+vec3(.32,.22,.12)*drift;
    projection=mix(projection,behind*(1.-paint.a)+dyes+flash*.25,backstage);
  }
  vec4 frame=texture2D(border,scene);
  float woodLight=(.69+flame*.29+(grains+rays)*1.35)*(1.-.31*backstage);
  float occlusion=texture2D(border,scene+(scene-.5)*.031,3.7).a;
  projection*=1.-occlusion*.63;
  vec3 col=mix(projection,frame.rgb*woodLight,frame.a);
  col*=1.-.57*smoothstep(.79,.957,uv.y)*frame.a;
  float vignette=1.-.43*smoothstep(.4,.78,fall);
  col*=vignette;
  float edges=max(1.-smoothstep(.008,.192,1.-uv.y),smoothstep(.78,.966,1.-uv.y));
  col=mix(col,vec3(.055,.02,.031),edges*.92);
  gl_FragColor=vec4(col,1.);
}
