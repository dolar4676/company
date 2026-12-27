// نار المجلس: لهب وشرر فوق جمر الصورة. الموضع محسوب على نقاط الصورة نفسها، فيثبت مع كل مقاس.
const PLATES = { tall: { w: 1350, h: 2150, x: 360, y: 940 }, wide: { w: 3350, h: 1560, x: 1360, y: 610 } }, BOX = { w: 604, h: 480 };
const FRAG = `precision mediump float;uniform float t;uniform vec2 r;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec3 tongue(vec2 p,float w,float s){
  float n=fbm(vec2(p.x*2.6+s,p.y*2.3-t*1.55-s)),n2=fbm(vec2(p.x*6.+s*3.,p.y*4.8-t*2.7));
  p.x+=(n-.48)*.70*p.y+(n2-.5)*.13;float e=w*pow(max(1.-p.y,0.),.80)*smoothstep(-.10,.12,p.y)+.0001;
  float b=(1.-smoothstep(e*.10,e,abs(p.x)))*(1.-smoothstep(.22,1.02,p.y+(n-.36)*1.05))*smoothstep(-.09,.03,p.y);
  vec3 c=mix(vec3(.80,.10,.015),vec3(1.,.40,.07),smoothstep(.10,.60,b));c=mix(c,vec3(1.,.80,.42),smoothstep(.55,1.,b)*(1.-smoothstep(.02,.62,p.y)));return c*pow(b,.8)*1.15;}
void main(){
  vec2 u=gl_FragCoord.xy/r;vec2 p=vec2((u.x-.497)*604.,(u.y)*480.-88.);
  float k=.88+.09*sin(t*9.7)*sin(t*3.7)+.06*sin(t*15.1+1.);vec3 c=vec3(0.);
  c+=tongue((p-vec2(4.,0.))/vec2(270.,330.),.34,0.)*1.1;
  c+=tongue((p-vec2(-62.,4.))/vec2(240.,215.),.24,7.3)*.85;c+=tongue((p-vec2(68.,-2.))/vec2(240.,195.),.24,13.7)*.85;
  float d=length((p-vec2(4.,60.))/vec2(1.12,1.));c+=vec3(1.,.36,.09)*pow(max(1.-d/290.,0.),2.8)*.34*k;
  for(int i=0;i<16;i++){float f=float(i),l=fract(t*(.13+.11*hash(vec2(f,1.)))+hash(vec2(f,2.)));
    vec2 q=vec2((hash(vec2(f,3.))-.5)*150.+sin(t*1.3+f*4.)*26.*l+(hash(vec2(f,5.))-.5)*150.*l,18.+l*(210.+170.*hash(vec2(f,4.))));
    float a=smoothstep(0.,.10,l)*pow(1.-l,1.5);c+=vec3(1.,.50,.16)*a*(1.-smoothstep(.4,3.6,length(p-q)))*1.7;}
  c*=smoothstep(0.,.10,u.x)*(1.-smoothstep(.90,1.,u.x))*(1.-smoothstep(.90,1.,u.y))*smoothstep(0.,.06,u.y);
  gl_FragColor=vec4(c,max(c.r,max(c.g,c.b))*.30);
}`;

export function startFire(calm) {
  const cv = document.querySelector('#fire'), scene = cv.parentElement, img = scene.querySelector('img');
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return cv.remove();                      // بلا رسوميات: يبقى الجمر المضيء في الصورة نفسها
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return cv.remove();
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const T = gl.getUniformLocation(pr, 't'), R = gl.getUniformLocation(pr, 'r');
  let seen = true, last = 0, time = 3, id = 0;
  const draw = () => { gl.uniform1f(T, time); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const place = () => {
    const P = img.currentSrc.includes('wide') ? PLATES.wide : PLATES.tall, W = scene.clientWidth, H = scene.clientHeight, s = Math.max(W / P.w, H / P.h);   // مثل object-fit: cover من الوسط
    cv.style.cssText = `left:${(W - P.w * s) / 2 + P.x * s}px;top:${(H - P.h * s) / 2 + P.y * s}px;width:${BOX.w * s}px;height:${BOX.h * s}px`;
    const d = Math.min(devicePixelRatio, 2); cv.width = Math.round(BOX.w * s * d); cv.height = Math.round(BOX.h * s * d); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(R, cv.width, cv.height); draw();
  };
  const loop = now => { id = requestAnimationFrame(loop); if (now - last < 30) return; time += Math.min(.05, (now - last) / 1000); last = now; draw(); };
  const run = () => { cancelAnimationFrame(id); if (seen && !document.hidden && !calm) id = requestAnimationFrame(loop); };
  new ResizeObserver(place).observe(scene); img.addEventListener('load', place); if (img.complete) place();
  new IntersectionObserver(e => { seen = e[0].isIntersecting; run(); }).observe(cv); document.addEventListener('visibilitychange', run);
  cv.addEventListener('webglcontextlost', () => { cancelAnimationFrame(id); cv.remove(); });
}
