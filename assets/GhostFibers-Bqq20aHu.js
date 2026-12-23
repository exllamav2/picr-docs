import{n as e,t}from"./index-CqWvwzPv.js";var n=e(),r=t(),i=2400,a=5,o=2.6,s=7.5,c=.56,l=24,u={focus:0,part:1,none:2},d={dots:0,dashes:.45,lines:1},f={depth:0,along:1,across:2},p=[0,.75,.35],m=[[0,0,0,0],[1.9,-4.6,-.08,2.4],[-1.05,2,.12,4.1]],h=[1,.5,.55],g=Math.PI/180,_=1/(2*Math.tan(c/2)),v=`#version 300 es
precision highp float;
`,y=`${v}

uniform float uTime;
uniform float uTwist;
uniform float uRoll;
uniform float uWaves;
uniform float uWidth;
uniform float uRibbon;
uniform mat3 uOrient;
uniform float uScale;
uniform vec4 uPlace;
uniform float uVolume;

float hash11(float n) {
  return fract(sin(n * 91.3458) * 47453.5453);
}

vec3 centerLocal(float s) {
  float t = uTime;
  float ph = uPlace.w;
  float x = s * ${l.toFixed(1)};
  float y = uWaves * (0.52 * sin(x * 0.43 + t * 0.31 + ph) + 0.26 * sin(x * 0.79 - t * 0.23 + 1.3 + ph * 0.7)) + uPlace.x + x * uPlace.z;
  float z = uWaves * 0.65 * sin(x * 0.33 + t * 0.19 + 0.7 + ph * 1.3) + uPlace.y;
  return vec3(x, y, z);
}

float twistAt(float s, float layer) {
  float x = s * ${l.toFixed(1)};
  return uTwist * 0.483 * x + uRoll + uPlace.w * 0.6 + layer * uVolume * 0.42 + 0.5 * sin(x * 0.26 + uTime * 0.27 + uPlace.w);
}

vec3 ribbonPoint(float s, float v, float n, float layer, out vec3 normal) {
  vec3 c0 = centerLocal(s);
  vec3 c1 = centerLocal(s + 0.004);
  vec3 tangent = normalize(c1 - c0);
  vec3 up = vec3(0.0, 1.0, 0.0);
  vec3 n0 = normalize(up - tangent * dot(up, tangent));
  vec3 b0 = cross(tangent, n0);
  float th = twistAt(s, layer);
  vec3 across = cos(th) * n0 + sin(th) * b0;
  vec3 sheet = -sin(th) * n0 + cos(th) * b0;
  float halfWidth = uWidth * (0.78 + 0.22 * cos(s * 3.14159));
  vec3 local = c0 + across * v * halfWidth + sheet * (n + layer * uVolume * 0.16) * halfWidth;
  normal = uOrient * sheet;
  return uOrient * (local * uScale);
}

uniform mat4 uViewProj;
uniform vec3 uEye;
uniform vec2 uViewport;
uniform float uDpr;
uniform float uFibers;
uniform float uDots;
uniform float uFlow;
uniform float uSize;
uniform float uFocus;
uniform float uDof;
uniform float uMaxCoc;
uniform float uFocal;
uniform float uIntro;
uniform vec4 uPulse;
uniform vec4 uHover;
uniform float uPart;
uniform float uDotLength;
uniform float uSparkle;
uniform float uDepthSpread;
uniform float uGain;
uniform float uTips;
uniform float uTint;
uniform float uGradient;
uniform float uFold;

out vec2 vLocal;
out float vRadius;
out float vSegment;
out vec3 vLight;
out float vTint;

vec3 project(vec3 world, out float depth) {
  vec4 clip = uViewProj * vec4(world, 1.0);
  depth = clip.w;
  vec2 ndc = clip.xy / clip.w;
  return vec3((ndc * 0.5 + 0.5) * uViewport, clip.w);
}

vec2 part(vec2 px) {
  if (uPart <= 0.0 || uHover.w <= 0.0) return px;
  vec2 away = px - uHover.xy;
  float dist = length(away);
  float radius = uHover.z;
  float push = uPart * uHover.w * radius * 0.55 * exp(-dist * dist / (radius * radius));
  return px + away / max(dist, 1e-3) * push * smoothstep(0.0, radius * 0.25, dist);
}

void main() {
  int perFiber = int(uDots);
  int fiber = gl_InstanceID / perFiber;
  int bead = gl_InstanceID - fiber * perFiber;
  float fi = float(fiber);
  float fk = float(bead);

  float seed = hash11(fi * 1.731 + uRibbon * 17.0);
  float s = fract((fk + uFlow + seed * uDots) / uDots) - 0.5;
  float sNext = s + 1.0 / uDots;
  float layer = mod(fi, 3.0) - 1.0;
  float slot = floor(fi / 3.0);
  float perLayer = max(floor(uFibers / 3.0), 1.0);
  float v = ((slot + 0.5) / perLayer) * 2.0 - 1.0 + (hash11(fi * 3.113 + 4.0) - 0.5) * (1.6 / perLayer) + layer * 0.12 / perLayer;
  float depthOffset = (hash11(fi * 7.919 + 2.0) - 0.5) * uDepthSpread * (0.35 + 6.0 * s * s);

  vec3 normal;
  vec3 world = ribbonPoint(s, v, depthOffset, layer, normal);
  vec3 nextNormal;
  vec3 nextWorld = ribbonPoint(sNext, v, depthOffset, layer, nextNormal);

  float depth;
  vec3 p0 = project(world, depth);
  float nextDepth;
  vec3 p1 = project(nextWorld, nextDepth);
  vec2 px = part(p0.xy);
  vec2 pxNext = part(p1.xy);

  float baseRadius = max(0.5 * uSize * uDpr * uFocal / max(depth, 0.1), 0.45);
  float coc = min(uDof * abs(1.0 - uFocus / max(depth, 0.1)) * uViewport.y * 0.035, uMaxCoc * uDpr);
  float radius = baseRadius + coc;
  float spill = max(10.0 * uDpr, baseRadius);
  float energy = pow(baseRadius / min(radius, spill), 1.25) * pow(min(1.0, spill / radius), 2.0);

  vec3 toEye = normalize(uEye - world);
  float facing = abs(dot(normalize(normal), toEye));
  float focalPx = uViewport.y * ${_.toFixed(5)} / max(depth, 0.1);
  float widthPx = 2.0 * uWidth * uScale * focalPx;
  float stack = (widthPx * facing + 2.0 * baseRadius) / (widthPx + 2.0 * baseRadius);
  float spacingFace = length(nextWorld - world) * focalPx;
  float trail = (length(p1.xy - p0.xy) + 2.0 * baseRadius) / (spacingFace + 2.0 * baseRadius);
  float crowd = sqrt(clamp(stack * trail, 0.002, 1.0));
  float fold = pow(1.0 - facing, 6.0) * uFold;
  float endFade = smoothstep(0.5, 0.4, abs(s)) * smoothstep(1.6, 4.2, depth);
  float tipEnd = mix(0.6, 0.06 + 0.26 * hash11(fi * 9.137 + uPlace.w * 3.0), uTips);
  float tip = exp(-pow((s - tipEnd) / 0.0065, 2.0)) * uTips;
  endFade *= smoothstep(tipEnd + 0.003, tipEnd - 0.001, s);
  float appear = smoothstep(0.0, 0.12, uIntro * 1.3 - (s + 0.5) - seed * 0.12);
  float twinklePhase = hash11(fi * 13.7 + fk * 0.917 + uRibbon * 3.0);
  float twinkle = pow(max(sin(uTime * (1.2 + 2.6 * twinklePhase) * 3.0 + twinklePhase * 61.0), 0.0), 36.0) * uSparkle * (1.0 - 0.85 * uDotLength);
  float pulseGap = abs(s - uPulse.x) - uPulse.y * 0.42;
  float pulse = uPulse.z * exp(-pulseGap * pulseGap / 0.0018) * (abs(uPulse.w - uRibbon) < 0.5 ? 1.0 : 0.35);
  float strength = mix(0.45, 1.0, hash11(fi * 5.37 + 1.0)) * mix(1.0, 0.72, abs(layer) * uVolume);
  float intensity = energy * crowd * strength * endFade * appear * 0.8 * uGain * (1.0 + fold * 7.0 + twinkle * 5.0 + pulse * 4.0 + tip * 7.0);
  float highlight = clamp(fold * 0.55 + twinkle + pulse + tip, 0.0, 1.0);

  vec2 segment = (pxNext - px) * uDotLength;
  float segmentLength = length(segment);
  intensity *= mix(1.0, (2.0 * radius) / (segmentLength + 2.0 * radius) * 1.6, uDotLength);
  vec2 axis = segmentLength > 1e-3 ? segment / segmentLength : vec2(1.0, 0.0);
  vec2 perp = vec2(-axis.y, axis.x);
  vec2 corner = vec2(gl_VertexID == 1 || gl_VertexID == 3 ? 1.0 : 0.0, gl_VertexID >= 2 ? 1.0 : 0.0);
  float along = mix(-radius, segmentLength + radius, corner.x);
  float across = mix(-radius, radius, corner.y);
  vec2 position = px + axis * along + perp * across;

  vLocal = vec2(along, across);
  vRadius = radius;
  vSegment = segmentLength;
  vLight = vec3(intensity, highlight, coc / max(radius, 1e-3));
  float depthTint = clamp(uTint + smoothstep(uFocus, uFocus + 5.0, depth) * 0.5, 0.0, 1.0);
  vTint = uGradient < 0.5 ? depthTint : uGradient < 1.5 ? smoothstep(-0.42, 0.42, s) : clamp(v * 0.5 + 0.5, 0.0, 1.0);
  if (intensity < 0.0005) position = vec2(-1e4);
  gl_Position = vec4(position / uViewport * 2.0 - 1.0, 0.0, 1.0);
}`,ee=`${v}
uniform mat4 uViewProj;
uniform vec2 uViewport;
uniform float uDpr;
uniform float uTime;
uniform float uSize;
uniform float uFocus;
uniform float uDof;
uniform float uMaxCoc;
uniform float uFocal;
uniform float uIntro;
uniform float uSparkle;
uniform float uScale;
uniform float uGradient;
uniform float uGain;

out vec2 vLocal;
out float vRadius;
out float vSegment;
out vec3 vLight;
out float vTint;

float hash11(float n) {
  return fract(sin(n * 91.3458) * 47453.5453);
}

void main() {
  float id = float(gl_InstanceID);
  vec3 seed = vec3(hash11(id * 1.37 + 0.3), hash11(id * 2.91 + 1.7), hash11(id * 4.17 + 2.9));
  vec3 box = vec3(9.0, 5.4, 6.0);
  vec3 p = (seed - 0.5) * box;
  p.z -= 0.6;
  p += 0.18 * vec3(sin(uTime * 0.21 + seed.x * 40.0), sin(uTime * 0.17 + seed.y * 40.0), sin(uTime * 0.13 + seed.z * 40.0));
  p *= mix(1.0, uScale, 0.5);
  vec4 clip = uViewProj * vec4(p, 1.0);
  float depth = clip.w;
  vec2 px = (clip.xy / clip.w * 0.5 + 0.5) * uViewport;
  float size = uSize * mix(0.5, 1.4, hash11(id * 7.7));
  float baseRadius = max(0.5 * size * uDpr * uFocal / max(depth, 0.1), 0.45);
  float coc = min(uDof * abs(1.0 - uFocus / max(depth, 0.1)) * uViewport.y * 0.035, uMaxCoc * uDpr * 1.6);
  float radius = baseRadius + coc;
  float spill = max(10.0 * uDpr, baseRadius);
  float energy = pow(baseRadius / min(radius, spill), 0.9) * pow(min(1.0, spill / radius), 2.0);
  float twinkle = pow(max(sin(uTime * (0.8 + 1.6 * seed.y) * 2.0 + seed.z * 50.0), 0.0), 8.0);
  float intensity = energy * (0.35 + 0.65 * twinkle) * mix(0.4, 1.0, seed.x) * smoothstep(0.3, 1.0, uIntro) * (depth > 0.2 ? 1.0 : 0.0);
  vec2 corner = vec2(gl_VertexID == 1 || gl_VertexID == 3 ? 1.0 : 0.0, gl_VertexID >= 2 ? 1.0 : 0.0) * 2.0 - 1.0;
  vec2 position = px + corner * radius;
  vLocal = corner * radius;
  vRadius = radius;
  vSegment = 0.0;
  vLight = vec3(intensity * 0.8 * uGain, 0.3 + 0.6 * twinkle * uSparkle, coc / max(radius, 1e-3));
  vTint = uGradient < 0.5 ? 0.45 + 0.55 * seed.y : seed.y;
  gl_Position = vec4(position / uViewport * 2.0 - 1.0, 0.0, 1.0);
}`,te=`${v}
uniform vec3 uGlowColor;
uniform vec3 uLineColor;
uniform vec3 uSecondaryColor;
in vec2 vLocal;
in float vRadius;
in float vSegment;
in vec3 vLight;
in float vTint;
out vec4 outColor;
void main() {
  float along = clamp(vLocal.x, 0.0, vSegment);
  float d = length(vec2(vLocal.x - along, vLocal.y));
  float rho = d / max(vRadius, 1e-3);
  if (rho > 1.0) discard;
  float soft = clamp(2.6 / max(vRadius, 1e-3), 0.14, 1.0);
  float disk = 1.0 - smoothstep(1.0 - soft, 1.0, rho);
  float bokeh = disk * (0.94 + 0.08 * smoothstep(0.55, 0.95, rho));
  float core = exp(-rho * rho * 3.2);
  float shape = mix(core, bokeh, smoothstep(0.25, 0.7, vLight.z));
  vec3 color = mix(mix(uGlowColor, uSecondaryColor, vTint), uLineColor, vLight.y);
  outColor = vec4(color * shape * vLight.x, shape * vLight.x);
}`,b=`${v}
out vec2 vUv;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`,x=`${v}
uniform sampler2D uSource;
uniform vec2 uTexel;
in vec2 vUv;
out vec4 outColor;
vec3 pick(vec2 uv) {
  vec3 c = texture(uSource, uv).rgb;
  float peak = max(max(c.r, c.g), c.b);
  return c * smoothstep(0.35, 1.2, peak);
}
void main() {
  vec2 o = uTexel;
  vec3 c = pick(vUv + vec2(-o.x, -o.y)) + pick(vUv + vec2(o.x, -o.y)) + pick(vUv + vec2(-o.x, o.y)) + pick(vUv + vec2(o.x, o.y));
  outColor = vec4(c * 0.25, 1.0);
}`,S=`${v}
uniform sampler2D uSource;
uniform vec2 uTexel;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 o = uTexel;
  vec3 c = texture(uSource, vUv).rgb * 4.0;
  c += texture(uSource, vUv + vec2(-o.x, -o.y)).rgb;
  c += texture(uSource, vUv + vec2(o.x, -o.y)).rgb;
  c += texture(uSource, vUv + vec2(-o.x, o.y)).rgb;
  c += texture(uSource, vUv + vec2(o.x, o.y)).rgb;
  outColor = vec4(c / 8.0, 1.0);
}`,C=`${v}
uniform sampler2D uSource;
uniform vec2 uTexel;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 o = uTexel;
  vec3 c = texture(uSource, vUv + vec2(-o.x * 2.0, 0.0)).rgb;
  c += texture(uSource, vUv + vec2(-o.x, o.y)).rgb * 2.0;
  c += texture(uSource, vUv + vec2(0.0, o.y * 2.0)).rgb;
  c += texture(uSource, vUv + vec2(o.x, o.y)).rgb * 2.0;
  c += texture(uSource, vUv + vec2(o.x * 2.0, 0.0)).rgb;
  c += texture(uSource, vUv + vec2(o.x, -o.y)).rgb * 2.0;
  c += texture(uSource, vUv + vec2(0.0, -o.y * 2.0)).rgb;
  c += texture(uSource, vUv + vec2(-o.x, -o.y)).rgb * 2.0;
  outColor = vec4(c / 12.0, 1.0);
}`,w=`${v}
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform float uGlow;
uniform float uBrightness;
uniform float uLightMode;
uniform float uGrain;
uniform float uVignette;
uniform float uFrame;
uniform vec2 uView;
uniform float uDpr;
in vec2 vUv;
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float smoother(float x) {
  x = clamp(x, 0.0, 1.0);
  return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
}

void main() {
  vec4 scene = texture(uScene, vUv);
  vec3 bloom = texture(uBloom, vUv).rgb;
  vec3 light = (scene.rgb + bloom * uGlow) * uBrightness;
  float reach = max(uVignette * 0.3, 1e-4);
  float mask = uVignette > 0.0 ? smoother(vUv.x / reach) * smoother((1.0 - vUv.x) / reach) * smoother(vUv.y / reach) * smoother((1.0 - vUv.y) / reach) : 1.0;
  vec2 cell = floor(vUv * uView / max(uDpr, 1.0));
  float grain = hash(cell + uFrame * 17.31) + hash(cell * 1.31 + uFrame * 3.7 + 9.1) - 1.0;
  if (uLightMode > 0.5) {
    float amount = scene.a * uBrightness;
    float ink = (1.0 - exp(-amount * 1.5)) * mask;
    ink = clamp(ink * (1.0 + grain * uGrain * 2.0), 0.0, 1.0);
    vec3 hue = clamp(scene.rgb / max(scene.a, 1e-4), 0.0, 1.0);
    vec3 tone = hue * mix(1.0, 0.72, clamp(amount * 0.35, 0.0, 1.0));
    outColor = vec4(tone * ink, ink);
    return;
  }
  vec3 color = (1.0 - exp(-light * 1.25)) * mask;
  float peak = max(color.r, max(color.g, color.b));
  color = max(color + grain * uGrain * (0.25 + 0.75 * sqrt(peak)), 0.0);
  outColor = vec4(color, max(color.r, max(color.g, color.b)));
}`,ne=`uTime.uTwist.uRoll.uWaves.uWidth.uRibbon.uOrient.uScale.uPlace.uVolume.uViewProj.uEye.uViewport.uDpr.uFibers.uDots.uFlow.uSize.uFocus.uDof.uMaxCoc.uFocal.uIntro.uPulse.uHover.uPart.uDotLength.uSparkle.uDepthSpread.uGain.uTips.uTint.uGradient.uFold.uGlowColor.uLineColor.uSecondaryColor`.split(`.`),re=[`uViewProj`,`uViewport`,`uDpr`,`uTime`,`uSize`,`uFocus`,`uDof`,`uMaxCoc`,`uFocal`,`uIntro`,`uSparkle`,`uScale`,`uGradient`,`uGain`,`uGlowColor`,`uLineColor`,`uSecondaryColor`],T=[`uSource`,`uTexel`],ie=[`uScene`,`uBloom`,`uGlow`,`uBrightness`,`uLightMode`,`uGrain`,`uVignette`,`uFrame`,`uView`,`uDpr`],E=(e,t,n)=>Math.min(n,Math.max(t,e)),D=(e,t,n)=>{let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(e.deleteShader(r),null)):null},O=(e,t,n,r)=>{let i=D(e,e.VERTEX_SHADER,t),a=D(e,e.FRAGMENT_SHADER,n),o=e.createProgram();if(!i||!a||!o)return null;if(e.attachShader(o,i),e.attachShader(o,a),e.linkProgram(o),e.deleteShader(i),e.deleteShader(a),!e.getProgramParameter(o,e.LINK_STATUS))return e.deleteProgram(o),null;let s={};for(let t of r)s[t]=e.getUniformLocation(o,t);return{program:o,uniforms:s}},ae=(e,t,n,r)=>{let i=1/Math.tan(e/2),a=1/(n-r);return[i/t,0,0,0,0,i,0,0,0,0,(r+n)*a,-1,0,0,2*r*n*a,0]},oe=(e,t)=>{let n=Array(16);for(let r=0;r<4;r+=1)for(let i=0;i<4;i+=1)n[r*4+i]=e[i]*t[r*4]+e[4+i]*t[r*4+1]+e[8+i]*t[r*4+2]+e[12+i]*t[r*4+3];return n},se=(e,t,n)=>{let r=Math.cos(e),i=Math.sin(e),a=Math.cos(t),o=Math.sin(t),s=Math.cos(n),c=Math.sin(n),l=[r,0,-i,0,1,0,i,0,r],u=[1,0,0,0,a,o,0,-o,a],d=[s,c,0,-c,s,0,0,0,1],f=(e,t)=>{let n=Array(9);for(let r=0;r<3;r+=1)for(let i=0;i<3;i+=1)n[r*3+i]=e[i]*t[r*3]+e[3+i]*t[r*3+1]+e[6+i]*t[r*3+2];return n};return f(d,f(u,l))},ce=(e,t)=>[e[0]*t[0]+e[3]*t[1]+e[6]*t[2],e[1]*t[0]+e[4]*t[1]+e[7]*t[2],e[2]*t[0]+e[5]*t[1]+e[8]*t[2]],k=({glowColor:e=`#8b5cf6`,lineColor:t,secondaryColor:_,gradient:v=`depth`,speed:D=.5,scale:k=1,rotation:A=18,rollSpeed:j=.15,layers:M=3,waves:N=1,twist:P=1.2,threads:F=72,volume:I=.7,spread:L=1,density:R=1,thickness:z=1,flow:B=.4,fiberStyle:V=`dots`,tips:H=0,foldGlow:le=1,perspective:ue=.65,depthOfField:de=.85,focusDepth:et=0,particles:U=.5,sparkle:W=.5,glow:G=.8,brightness:K=1,vignette:q=.3,grain:J=.06,mouseInteraction:Y=!0,hoverEffect:X=`focus`,mouseStrength:tt=1,pulseOnClick:nt=!0,intro:rt=!0,lightMode:Z=!1,paused:it=!1,dpr:at,...ot})=>{let st=n.useRef(null),ct=n.useRef(null),Q=n.useRef(null),lt={glowColor:String(e),lineColor:t?String(t):``,secondaryColor:_?String(_):``,gradient:f[v]??0,speed:Math.max(0,D),scale:E(k,.3,3),rotation:A*g,rollSpeed:j,layers:E(Math.round(M),1,3),waves:Math.max(0,N),twist:Math.max(0,P),threads:E(Math.round(F),6,180),volume:E(I,0,2),spread:E(L,.2,3),density:E(R,.2,3),thickness:E(z,.2,4),flow:B,dotLength:d[V]??0,tips:E(H,0,1),foldGlow:E(le,0,3),perspective:E(ue,0,1),depthOfField:E(de,0,2),focusDepth:E(et,-1,1),particles:E(U,0,2),sparkle:E(W,0,2),glow:Math.max(0,G),brightness:Math.max(0,K),vignette:E(q,0,1),grain:Math.max(0,J),mouseInteraction:Y,hover:u[X]??0,mouseStrength:Math.max(0,tt),pulseOnClick:nt,intro:rt,lightMode:Z,paused:it,dpr:at},$=n.useRef(lt);$.current=lt,n.useEffect(()=>{let e=st.current,t=ct.current,n=t?.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!e||!t||!n)return;let r=!!n.getExtension(`EXT_color_buffer_float`),u=O(n,y,te,ne),d=O(n,ee,te,re),f=O(n,b,x,T),g=O(n,b,S,T),_=O(n,b,C,T),v=O(n,b,w,ie);if(!u||!d||!f||!g||!_||!v)return;let D=r?n.RGBA16F:n.RGBA8,k=()=>({texture:null,framebuffer:n.createFramebuffer(),width:0,height:0}),A=(e,t,r)=>{if(e.texture&&e.width===t&&e.height===r)return;e.texture&&n.deleteTexture(e.texture);let i=n.createTexture();n.bindTexture(n.TEXTURE_2D,i),n.texStorage2D(n.TEXTURE_2D,1,D,t,r),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),n.bindFramebuffer(n.FRAMEBUFFER,e.framebuffer),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,i,0),e.texture=i,e.width=t,e.height=r},j=k(),M=Array.from({length:a},k),N=n.createVertexArray(),P=document.createElement(`canvas`);P.width=1,P.height=1;let F=P.getContext(`2d`,{willReadFrequently:!0}),I=window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches??!1,L={time:0,roll:0,flow:0,frame:0,intro:$.current.intro&&!I?0:o,width:1,height:1,fit:1,colorKey:``,glow:[.55,.36,.96],line:[1,.85,.98],secondary:[.44,.29,.77],pointer:{x:0,y:0,inside:!1},hover:{x:0,y:0,presence:0,placed:!1},look:{x:0,y:0,vx:0,vy:0},focus:s+$.current.focusDepth*3,pulse:{s:0,age:9,strength:0,ribbon:0},camera:null},R=0,z=0,B=!0,V=!0,H=(e,t)=>{if(!F||!e)return t;let n=/^[0-9a-f]{3,8}$/i.test(e)?`#${e}`:e;F.clearRect(0,0,1,1),F.fillStyle=`#000000`,F.fillStyle=n,F.fillRect(0,0,1,1);let[r,i,a]=F.getImageData(0,0,1,1).data;return[r/255,i/255,a/255]},le=e=>{let t=`${e.glowColor}|${e.lineColor}|${e.secondaryColor}|${e.lightMode}`;t!==L.colorKey&&(L.colorKey=t,L.glow=H(e.glowColor,[.55,.36,.96]),L.secondary=e.secondaryColor?H(e.secondaryColor,L.glow):L.glow.map(e=>e*.8),e.lineColor?L.line=H(e.lineColor,L.glow):L.line=e.lightMode?L.glow:L.glow.map(e=>e+(1-e)*.72))},ue=(e,t,n,r)=>{let i=m[n],a=i[3],o=e*l;return[o,r*(.52*Math.sin(o*.43+t*.31+a)+.26*Math.sin(o*.79-t*.23+1.3+a*.7))+i[0]+o*i[2],r*.65*Math.sin(o*.33+t*.19+.7+a*1.3)+i[1]]},de=e=>{let t=L.width/Math.max(L.height,1),n=[0,0,s],r=ae(c,t,.1,60),i=[1,0,0,0,0,1,0,0,0,0,1,0,-n[0],-n[1],-n[2],1],a=se(e.perspective*.85+L.look.x*.22,.12-L.look.y*.14,e.rotation);return{eye:n,viewProj:oe(r,i),orient:a}},et=(e,t)=>{let n=e.viewProj,r=n[0]*t[0]+n[4]*t[1]+n[8]*t[2]+n[12],i=n[1]*t[0]+n[5]*t[1]+n[9]*t[2]+n[13],a=n[3]*t[0]+n[7]*t[1]+n[11]*t[2]+n[15];return{x:(r/a*.5+.5)*L.width,y:(.5-i/a*.5)*L.height,depth:a}},U=(e,t,n)=>{let r=L.camera;if(!r)return null;let i=null;for(let a=0;a<e.layers;a+=1)for(let o=0;o<=96;o+=1){let s=o/96-.5,c=ue(s,L.time,a,e.waves).map(t=>t*e.scale*L.fit),l=ce(r.orient,c),u=et(r,l),d=Math.hypot(u.x-t,u.y-n);(!i||d<i.gap)&&(i={gap:d,s,ribbon:a,depth:u.depth})}return i},W=()=>{let n=$.current,r=Math.max(1,e.clientWidth),a=Math.max(1,e.clientHeight),o=Math.min(n.dpr||window.devicePixelRatio||1,2),s=Math.max(r,a)*o,c=s>i?o*i/s:o,l=Math.max(1,Math.round(r*c)),u=Math.max(1,Math.round(a*c));(t.width!==l||t.height!==u)&&(t.width=l,t.height=u),L.width=r,L.height=a,L.fit=E(r/a/1.5,.6,1),K()},G=(e,t,r,i)=>{n.bindFramebuffer(n.FRAMEBUFFER,t.framebuffer),n.viewport(0,0,t.width,t.height),n.useProgram(e.program),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,r.texture),n.uniform1i(e.uniforms.uSource,0),n.uniform2f(e.uniforms.uTexel,i[0],i[1]),n.drawArrays(n.TRIANGLES,0,3)},K=()=>{let e=$.current;le(e);let r=de(e);L.camera=r;let i=t.height/Math.max(L.height,1),c=e.paused||I?1:E(L.intro/o,0,1),l=1-(1-c)*(1-c)*(1-c);A(j,t.width,t.height),n.bindVertexArray(N),n.bindFramebuffer(n.FRAMEBUFFER,j.framebuffer),n.viewport(0,0,t.width,t.height),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE);let y=Math.round(260*e.density),ee=22*E(Math.sqrt(56e3/(e.threads*y*e.layers)),.45,1),te=Math.max(.8*e.thickness,.45)**2/.64,b=(e.threads/72*e.density*te)**-.75;n.useProgram(u.program);let x=u.uniforms;n.uniform1f(x.uTime,L.time),n.uniform1f(x.uTwist,e.twist),n.uniform1f(x.uRoll,L.roll),n.uniform1f(x.uWaves,e.waves),n.uniform1f(x.uWidth,.62*e.spread),n.uniformMatrix3fv(x.uOrient,!1,r.orient),n.uniform1f(x.uScale,e.scale*L.fit),n.uniformMatrix4fv(x.uViewProj,!1,r.viewProj),n.uniform3f(x.uEye,r.eye[0],r.eye[1],r.eye[2]),n.uniform2f(x.uViewport,t.width,t.height),n.uniform1f(x.uDpr,i),n.uniform1f(x.uFibers,e.threads),n.uniform1f(x.uDots,y),n.uniform1f(x.uFlow,L.flow),n.uniform1f(x.uSize,1.6*e.thickness),n.uniform1f(x.uFocus,L.focus),n.uniform1f(x.uDof,e.depthOfField),n.uniform1f(x.uMaxCoc,ee),n.uniform1f(x.uFocal,s),n.uniform1f(x.uIntro,l),n.uniform4f(x.uPulse,L.pulse.s,L.pulse.age,L.pulse.strength,L.pulse.ribbon),n.uniform4f(x.uHover,L.hover.x*i,(L.height-L.hover.y)*i,140*i,L.hover.presence*e.mouseStrength),n.uniform1f(x.uPart,+(e.hover===1)),n.uniform1f(x.uDotLength,e.dotLength),n.uniform1f(x.uSparkle,e.sparkle),n.uniform1f(x.uDepthSpread,.12),n.uniform1f(x.uVolume,e.volume),n.uniform3f(x.uGlowColor,L.glow[0],L.glow[1],L.glow[2]),n.uniform3f(x.uLineColor,L.line[0],L.line[1],L.line[2]),n.uniform3f(x.uSecondaryColor,L.secondary[0],L.secondary[1],L.secondary[2]),n.uniform1f(x.uTips,e.tips),n.uniform1f(x.uGradient,e.gradient),n.uniform1f(x.uFold,e.foldGlow);for(let t=0;t<e.layers;t+=1){let r=m[t];n.uniform1f(x.uRibbon,t),n.uniform4f(x.uPlace,r[0],r[1],r[2],r[3]),n.uniform1f(x.uGain,h[t]*b),n.uniform1f(x.uTint,p[t]),n.drawArraysInstanced(n.TRIANGLE_STRIP,0,4,e.threads*y)}let S=Math.round(420*e.particles);if(S>0){n.useProgram(d.program);let a=d.uniforms;n.uniformMatrix4fv(a.uViewProj,!1,r.viewProj),n.uniform2f(a.uViewport,t.width,t.height),n.uniform1f(a.uDpr,i),n.uniform1f(a.uTime,L.time),n.uniform1f(a.uSize,2.2*e.thickness),n.uniform1f(a.uFocus,L.focus),n.uniform1f(a.uDof,e.depthOfField),n.uniform1f(a.uMaxCoc,22),n.uniform1f(a.uFocal,s),n.uniform1f(a.uIntro,l),n.uniform1f(a.uSparkle,e.sparkle),n.uniform1f(a.uScale,e.scale*L.fit),n.uniform1f(a.uGradient,e.gradient),n.uniform1f(a.uGain,1/e.thickness),n.uniform3f(a.uGlowColor,L.glow[0],L.glow[1],L.glow[2]),n.uniform3f(a.uLineColor,L.line[0],L.line[1],L.line[2]),n.uniform3f(a.uSecondaryColor,L.secondary[0],L.secondary[1],L.secondary[2]),n.drawArraysInstanced(n.TRIANGLE_STRIP,0,4,S)}n.disable(n.BLEND);let C=e.glow>.001&&!e.lightMode;if(n.bindVertexArray(N),C){M.forEach((e,n)=>{A(e,Math.max(1,Math.round(t.width/2**(n+1))),Math.max(1,Math.round(t.height/2**(n+1))))}),G(f,M[0],j,[.5/j.width,.5/j.height]);for(let e=1;e<a;e+=1)G(g,M[e],M[e-1],[1/M[e-1].width,1/M[e-1].height]);n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE);for(let e=4;e>0;--e)G(_,M[e-1],M[e],[.5/M[e].width,.5/M[e].height]);n.disable(n.BLEND)}n.bindFramebuffer(n.FRAMEBUFFER,null),n.viewport(0,0,t.width,t.height),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT),n.useProgram(v.program);let w=v.uniforms;n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,j.texture),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,C?M[0].texture:j.texture),n.uniform1i(w.uScene,0),n.uniform1i(w.uBloom,1),n.uniform1f(w.uGlow,C?e.glow:0),n.uniform1f(w.uBrightness,e.brightness),n.uniform1f(w.uLightMode,+!!e.lightMode),n.uniform1f(w.uGrain,e.grain),n.uniform1f(w.uVignette,e.vignette),n.uniform1f(w.uFrame,L.frame%977),n.uniform2f(w.uView,t.width,t.height),n.uniform1f(w.uDpr,i),n.drawArrays(n.TRIANGLES,0,3),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,null),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,null),n.bindVertexArray(null)},q=e=>{if(R=0,!V||!B||document.hidden)return;let t=$.current,n=z?(e-z)/1e3:1/60,r=Math.min(.05,n);z=e;let i=!t.paused&&!I;i?(L.frame+=1,L.time+=r*t.speed,L.roll+=r*t.speed*t.rollSpeed,L.flow+=r*t.flow*12,L.intro+=Math.min(n,1)):L.intro<o&&(L.intro=o),L.pulse.age+=r,L.pulse.strength=Math.max(0,1-L.pulse.age/1.8)**2;let{pointer:a,hover:c,look:l}=L,u=t.mouseInteraction&&a.inside&&!I;u&&!c.placed&&(c.x=a.x,c.y=a.y,c.placed=!0),c.x+=(a.x-c.x)*(1-Math.exp(-r/.08)),c.y+=(a.y-c.y)*(1-Math.exp(-r/.08));let d=+!!u;c.presence+=(d-c.presence)*(1-Math.exp(-r/(d>c.presence?.3:.6))),!u&&c.presence<.001&&(c.placed=!1);let f=u?(a.x/L.width-.5)*.5:0,p=u?(.5-a.y/L.height)*.5:0;l.vx+=(30*(f-l.x)-11*l.vx)*r,l.vy+=(30*(p-l.y)-11*l.vy)*r,l.x+=l.vx*r,l.y+=l.vy*r;let m=s+t.focusDepth*3,h=m;if(u&&t.hover===0){let e=U(t,c.x,c.y);e&&(h=m+(e.depth-m)*c.presence*Math.min(1,t.mouseStrength))}L.focus+=(h-L.focus)*(1-Math.exp(-r/.35)),K();let g=Math.abs(d-c.presence)>.002||Math.abs(f-l.x)>2e-4||Math.abs(p-l.y)>2e-4||Math.abs(h-L.focus)>.001||L.pulse.strength>.001;i||g?R=requestAnimationFrame(q):z=0},J=()=>{!R&&V&&B&&!document.hidden&&(R=requestAnimationFrame(q))},Y=t=>{let n=e.getBoundingClientRect(),r=t.clientX-n.left,i=t.clientY-n.top;L.pointer.x=r,L.pointer.y=i,L.pointer.inside=r>=0&&i>=0&&r<=n.width&&i<=n.height,J()},X=t=>{let n=$.current;if(!n.mouseInteraction||!n.pulseOnClick||t.button!==0||I||t.target instanceof Element&&t.target.closest(`a, button, input, textarea, select, label, [role="button"]`))return;let r=e.getBoundingClientRect(),i=t.clientX-r.left,a=t.clientY-r.top;if(i<0||a<0||i>r.width||a>r.height)return;let o=U(n,i,a);o&&(L.pulse={s:o.s,age:0,strength:1,ribbon:o.ribbon}),J()},tt=()=>{L.pointer.inside=!1,J()},nt=()=>{z=0,J()},rt=new ResizeObserver(W);rt.observe(e);let Z=new IntersectionObserver(e=>{(B=e.some(e=>e.isIntersecting))&&(z=0,J())});return Z.observe(e),window.addEventListener(`pointermove`,Y,{passive:!0}),window.addEventListener(`pointerdown`,X),document.documentElement.addEventListener(`pointerleave`,tt),document.addEventListener(`visibilitychange`,nt),W(),J(),Q.current=()=>{R||K(),J()},()=>{V=!1,cancelAnimationFrame(R),Q.current=null,rt.disconnect(),Z.disconnect(),window.removeEventListener(`pointermove`,Y),window.removeEventListener(`pointerdown`,X),document.documentElement.removeEventListener(`pointerleave`,tt),document.removeEventListener(`visibilitychange`,nt),n.deleteVertexArray(N),[j,...M].forEach(e=>{e.texture&&n.deleteTexture(e.texture),n.deleteFramebuffer(e.framebuffer)}),[u,d,f,g,_,v].forEach(e=>n.deleteProgram(e.program))}},[]),n.useEffect(()=>{Q.current?.()});let{className:ut=``,...dt}=ot;return r.jsx(`div`,{ref:st,className:`ghost-fibers-container${ut?` ${ut}`:``}`,...dt,children:r.jsx(`canvas`,{ref:ct,className:`ghost-fibers-canvas`,"aria-hidden":`true`})})};export{k as default};