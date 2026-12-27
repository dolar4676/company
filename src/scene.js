import * as THREE from 'three';
import { leaf, plaster, sadu } from './door.js';

const lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp, smooth = THREE.MathUtils.smoothstep;
const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

/* ── الباب: مقاساته بالوحدات نفسها في المشهد كله ── */
const DW = 1.35, DH = 4.95, DC = new THREE.Vector2(0, 2.5);
const poly = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };

/* ── ارتفاع النفود، مستوٍ حول الباب ── */
const fr = x => x - Math.floor(x);
const h2 = (x, y) => fr(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
function vn(x, y) { const i = Math.floor(x), j = Math.floor(y), u = fr(x), v = fr(y), a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(h2(i, j), h2(i + 1, j), a), lerp(h2(i, j + 1), h2(i + 1, j + 1), a), b); }
function dune(x, z) {
  const w = vn(x * .05 + 7, z * .05) * 9;
  const r = 1 - Math.abs(2 * fr((z * .055 + x * .021) + w * .11) - 1);          // حروف الكثبان
  const big = Math.pow(r, 1.6) * 3.4 * (.45 + vn(x * .03, z * .03));
  const far = smooth(Math.hypot(x, z), 7, 30);
  return (big - .7) * far + vn(x * .22, z * .22) * .22 + smooth(-z, 40, 95) * 5 * vn(x * .035 + 3, 2);
}

export function createScene(canvas, video, posterURL) {
  const phone = matchMedia('(max-width: 760px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, .05, 400);
  const glow = new THREE.Color('#ff7a4d'), glowTo = glow.clone(), time = { value: 0 }, flick = { value: 1 };

  /* السماء: درب التبانة يُرسم مرة واحدة في صورة، والنجوم اللامعة نقاط تومض */
  const skyRT = new THREE.WebGLRenderTarget(phone ? 1536 : 2560, phone ? 768 : 1280, { type: THREE.HalfFloatType });
  {
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ defines: { OCT: 7 }, depthTest: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: NOISE + `
      varying vec2 v;
      void main(){
        vec3 zen=vec3(.0016,.0052,.0165),mid=vec3(.0045,.0165,.042),hor=vec3(.021,.047,.083);
        float y=clamp((v.y-.5)*2.,0.,1.);vec3 c=mix(mix(hor,mid,smoothstep(0.,.22,y)),zen,smoothstep(.12,.85,y));
        vec2 p=(v-vec2(.25,.70))*vec2(4.,2.);float a=-.98;p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
        float wob=fbm(p*2.2+4.)-.5;float d=p.y+wob*.26;
        float band=exp(-d*d*17.)*smoothstep(1.5,.2,abs(p.x));
        float cloud=fbm(p*vec2(6.,8.5)+9.);float dust=smoothstep(.40,.72,fbm(p*vec2(4.2,11.)+vec2(2.,31.)))*exp(-d*d*42.);
        vec3 mw=mix(vec3(.17,.25,.42),vec3(.66,.52,.50),smoothstep(.40,.78,cloud)*exp(-d*d*26.));
        c+=mw*band*(.10+cloud*cloud*1.9)*(1.-dust*.90)*.25;
        gl_FragColor=vec4(c,1.);
      }` }));
    const sc = new THREE.Scene(); sc.add(q); renderer.setRenderTarget(skyRT); renderer.render(sc, new THREE.Camera()); renderer.setRenderTarget(null);
    skyRT.texture.wrapS = THREE.RepeatWrapping;
  }
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { t: { value: skyRT.texture }, glow: { value: glow }, g: { value: .0 } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D t;uniform vec3 glow;uniform float g;varying vec3 d;
      void main(){vec3 n=normalize(d);float x=atan(n.x,-n.z)/6.2831853;vec2 u=vec2(.25+x,.5+asin(n.y)/3.1415926);
      vec3 c=texture2D(t,u).rgb;float e=max(n.y,0.);
      c+=glow*g*(exp(-e*10.)*exp(-x*x*60.)*.34+exp(-e*3.4)*exp(-x*x*22.)*.075);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }));
  scene.add(sky);
  {
    // النجوم أكثف على امتداد درب التبانة
    const n = phone ? 1100 : 2200, p = new Float32Array(n * 3), k = new Float32Array(n * 2);
    for (let i = 0, j = 0; i < n && j < n * 40; j++) {
      const x = h2(j, 1) - .5, v = .505 + Math.pow(h2(j, 2), .9) * .44, X = x * 4, Y = (v - .70) * 2, d = -Math.sin(-.98) * X + Math.cos(-.98) * Y;
      if (h2(j, 6) > .16 + .84 * Math.exp(-d * d * 9)) continue;
      const a = x * 6.2832, e = (v - .5) * Math.PI, m = Math.pow(h2(j, 3), 9);
      p.set([Math.sin(a) * Math.cos(e) * 280, Math.sin(e) * 280, -Math.cos(a) * Math.cos(e) * 280], i * 3); k.set([.55 + h2(j, 8) * .7 + m * 3.2, h2(j, 4) * 40], i * 2); i++;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('k', new THREE.BufferAttribute(k, 2));
    scene.add(new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time, px: { value: Math.min(devicePixelRatio, 2) } },
      vertexShader: 'attribute vec2 k;uniform float time,px;varying float b;void main(){b=(.62+.38*sin(time*(.6+fract(k.y))+k.y))*clamp(k.x*.75,.35,1.);gl_PointSize=(k.x+.9)*px;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying float b;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.85,.92,1.)*b,smoothstep(.5,.05,r)*b);}' })));
  }

  /* النفود */
  const FIRE = new THREE.Vector3(phone ? 1.5 : 3.2, .1, phone ? 2.6 : 2.2);
  {
    const N = phone ? 170 : 240, g = new THREE.PlaneGeometry(2, 2, N, N), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i), x = Math.sign(u) * Math.pow(Math.abs(u), 1.7) * 130, z = -Math.sign(v) * Math.pow(Math.abs(v), 1.7) * 130; p.setXYZ(i, x, dune(x, z), z); }
    g.computeVertexNormals();
    const m = new THREE.ShaderMaterial({ defines: { OCT: 3 }, uniforms: { time, flick, glow: { value: glow }, g: sky.material.uniforms.g, fire: { value: FIRE }, w: { value: 1 } },
      vertexShader: 'varying vec3 P,N;void main(){P=position;N=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: NOISE + `
      uniform float flick,g,w;uniform vec3 glow,fire;varying vec3 P,N;
      void main(){
        float D=distance(P,cameraPosition);vec3 n=normalize(N);
        float fade=smoothstep(34.,4.,D);vec2 q=P.xz;float wr=noise(q*.55)*2.6+noise(q*1.7)*.5;
        float ph=(q.y*5.2+q.x*1.3)+wr*3.2;n=normalize(n+vec3(.10,0.,.36)*cos(ph)*fade*(.45+.55*noise(q*.35)));
        float grain=hash(floor(P.xz*90.))*.10*smoothstep(16.,3.,D);
        vec3 sand=vec3(.40,.285,.205)*(.86+.28*fbm(q*.5)+grain);
        vec3 moon=normalize(vec3(-.62,.46,-.50));float md=max(dot(n,moon),0.);
        vec3 c=sand*(vec3(.012,.022,.044)+vec3(.24,.36,.60)*md*.40);
        vec3 L=fire+vec3(0.,.9,0.)-P;float r2=dot(L,L);L=normalize(L);
        c+=sand*vec3(1.,.40,.13)*max(dot(n,L)*.8+.2,0.)*flick*9.5/(1.+r2*.55)*w;
        float sh=smoothstep(1.5,.0,length(max(abs(P.xz-vec2(0.,-.1))-vec2(2.9,.4),0.)));c*=1.-.66*sh*w;
        float bz=P.z-.4;float beam=smoothstep(1.7+bz*.24,.75+bz*.10,abs(P.x))*smoothstep(-.2,.8,bz)*exp(-max(bz,0.)*.30);c+=sand*vec3(1.,.55,.24)*beam*1.15*w;
        vec3 G=normalize(vec3(0.,5.,-90.)-P);c+=sand*glow*g*max(dot(n,G)+.10,0.)*.62;
        vec3 fog=mix(vec3(.018,.040,.070),glow*.15+vec3(.010,.022,.040),g*exp(-pow(P.x*.02,2.)));
        c=mix(c,fog,smoothstep(30.,125.,D)*.94);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh);
    scene.userData.sand = m;
  }

  /* الباب النجدي: جدار طين، وجص محفور، وشُرَف، ومصراعان منقوشان */
  const gateway = new THREE.Group(), leaves = []; scene.add(gateway);
  {
    const aniso = renderer.capabilities.getMaxAnisotropy(), tex = (c, wrap) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, aniso); if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
    // سطح طيني غير مستوٍ
    const rough = (m, k, f) => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n#define OCT 4\nvarying vec3 vP;' + NOISE)
        .replace('#include <color_fragment>', `#include <color_fragment>\nvec2 mq=vP.xy+vP.z*vec2(.7,.3);diffuseColor.rgb*=.70+.62*fbm(mq*1.3+3.);diffuseColor.rgb*=1.-.22*smoothstep(.62,.8,noise(mq*vec2(26.,60.)));diffuseColor.rgb*=.62+.38*smoothstep(-.1,1.5,vP.y+noise(mq*2.)*.6);`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{vec2 e=vec2(.035,0.);vec2 u=mq*${f.toFixed(1)};float h=fbm(u);normal=normalize(normal-vec3(fbm(u+e.xy)-h,fbm(u+e.yx)-h,0.)*${k.toFixed(1)});}`); }; return m; };
    const mud = rough(new THREE.MeshStandardMaterial({ color: '#c79c6c', roughness: 1 }), 7, 2.2), white = rough(new THREE.MeshStandardMaterial({ color: '#e6d6ba', roughness: .95 }), 3, 2.6);
    const ext = (shape, d, z, m, bv = .05) => { const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 3 }); g.translate(0, 0, z); const o = new THREE.Mesh(g, m); gateway.add(o); return o; };
    const wall = poly([[-3.2, -.5], [-DW, -.5], [-DW, DH], [DW, DH], [DW, -.5], [3.2, -.5], [2.86, 7.1], [-2.86, 7.1]]);
    for (let i = -2; i <= 2; i++) { const x = i * .82; wall.holes.push(new THREE.Path([[x - .24, 5.68], [x + .24, 5.68], [x, 6.16]].map(p => new THREE.Vector2(...p)))); }
    ext(wall, 1.2, -.6, mud, .07);
    const lamp = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1), new THREE.MeshBasicMaterial({ color: '#ff9d4d' })); lamp.position.set(0, 5.95, -.3); gateway.add(lamp);
    // الشُّرَف المدرّجة
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 1.16, y = 7.04; ext(poly([[-.5, 0], [.5, 0], [.5, .26], [.33, .26], [.33, .52], [.17, .52], [.17, .78], [0, 1.04], [-.17, .78], [-.17, .52], [-.33, .52], [-.33, .26], [-.5, .26]].map(([a, b]) => [a + x, b + y])), .7, -.35, white, .035); }
    // شريط مثلثات تحت الشُّرَف
    const zig = [[-2.84, 7.02], [-2.84, 6.82]]; for (let i = 0; i < 14; i++) { const x = -2.84 + i * 5.68 / 14; zig.push([x + 5.68 / 28, 6.5], [x + 5.68 / 14, 6.82]); } zig.push([2.84, 7.02]); ext(poly(zig), .07, .62, white, .015);
    const pt = tex(plaster(), true); pt.repeat.set(1 / .45, 1 / .45);
    ext(poly([[-1.8, -.45], [-DW, -.45], [-DW, DH], [DW, DH], [DW, -.45], [1.8, -.45], [1.8, 5.4], [-1.8, 5.4]]), .12, .58, new THREE.MeshStandardMaterial({ map: pt, bumpMap: pt, bumpScale: 3, roughness: .95 }), 0);
    const lt = tex(leaf()), wood = new THREE.MeshStandardMaterial({ map: lt, bumpMap: lt, bumpScale: 2.2, roughness: .74 }), edge = new THREE.MeshStandardMaterial({ color: '#3a2114', roughness: .9 });
    const iron = new THREE.MeshStandardMaterial({ color: '#8b7460', roughness: .4, metalness: .45 }), ring = new THREE.TorusGeometry(.13, .024, 8, 24);
    for (const s of [-1, 1]) {
      const h = new THREE.Group(); h.position.set(s * DW, .1, -.12); const m = new THREE.Mesh(new THREE.BoxGeometry(DW - .01, DH - .1, .13), [edge, edge, edge, edge, wood, wood]); m.position.set(-s * DW / 2, (DH - .1) / 2, 0); h.add(m);
      const o = new THREE.Mesh(ring, iron); o.position.set(-s * (DW - .2), 2.12, .1); o.rotation.x = -.2; h.add(o); gateway.add(h); leaves.push([h, s]);
    }
    const rg = new THREE.PlaneGeometry(1.75, 7.4, 6, 40), rp = rg.attributes.position; for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), z = 1.9 - rp.getY(i); rp.setXYZ(i, x, dune(x, z) + .055, z); } rg.computeVertexNormals();
    const st = tex(sadu()), rug = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ map: st, bumpMap: st, bumpScale: 1, roughness: 1, side: THREE.DoubleSide })); gateway.add(rug);
  }
  const inner = new THREE.PointLight('#ffb070', 9, 7, 1.6); inner.position.set(0, 2.7, -1.35); scene.add(inner);
  const fill = new THREE.DirectionalLight('#7ea6e8', .85); fill.position.set(-5, 6, 9); scene.add(fill);
  const fireLight = new THREE.PointLight('#ff9d5c', 24, 22, 1.8); fireLight.position.copy(FIRE).add(new THREE.Vector3(0, .9, .3)); scene.add(fireLight);
  const moonLight = new THREE.DirectionalLight('#9dc0ff', 1.6); moonLight.position.set(-6, 6, -4); scene.add(moonLight);

  /* داخل الباب: الشيلة */
  const poster = new THREE.TextureLoader().load(posterURL); 
  const vtex = new THREE.VideoTexture(video); 
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 6.1), new THREE.ShaderMaterial({ uniforms: { t: { value: poster }, k: { value: .55 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform sampler2D t;uniform float k;varying vec2 v;void main(){vec2 u=vec2(v.x,.5+(v.y-.5)*.80);gl_FragColor=vec4(texture2D(t,u).rgb*k,1.);}' }));
  pane.position.set(0, DC.y + .1, -1.75); gateway.add(pane);
  let live = false; const goLive = () => { if (!live && video.readyState >= 2) { live = true; pane.material.uniforms.t.value = vtex; } };
  video.addEventListener('playing', () => ('requestVideoFrameCallback' in video ? video.requestVideoFrameCallback(goLive) : setTimeout(goLive, 200)));

  /* النار */
  const camp = new THREE.Group(); camp.position.copy(FIRE); camp.position.y = dune(FIRE.x, FIRE.z); scene.add(camp);
  const log = new THREE.CylinderGeometry(.06, .085, 1.05, 7), bark = new THREE.MeshStandardMaterial({ color: '#2a1710', roughness: 1, emissive: '#6a1c06', emissiveIntensity: .3 });
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(log, bark), a = i * 1.047 + .3, lo = new THREE.Vector3(Math.cos(a) * .55, .02, Math.sin(a) * .55), hi = new THREE.Vector3(-Math.cos(a) * .1, .62, -Math.sin(a) * .1); m.position.copy(lo).lerp(hi, .5); m.quaternion.setFromUnitVectors(up, hi.sub(lo).normalize()); camp.add(m); }
  const stone = new THREE.DodecahedronGeometry(.17, 0), rock = new THREE.MeshStandardMaterial({ color: '#5b4a42', roughness: 1 });
  for (let i = 0; i < 13; i++) { const m = new THREE.Mesh(stone, rock), a = i / 13 * 6.283; m.position.set(Math.cos(a) * .88, .04, Math.sin(a) * .88); m.rotation.set(i, i * 2, i * 3); m.scale.setScalar(.8 + h2(i, 5) * .6); camp.add(m); }
  const flame = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.7), new THREE.ShaderMaterial({ defines: { OCT: 4 }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: NOISE + `uniform float time;varying vec2 v;void main(){vec2 p=vec2(v.x*2.-1.,v.y);
      float n=fbm(vec2(p.x*2.4,p.y*2.5-time*1.75)),n2=fbm(vec2(p.x*5.+7.,p.y*4.6-time*2.9));p.x+=(n-.5)*.62*p.y+(n2-.5)*.16;
      float w=.44*pow(max(1.-p.y,0.),.72)*smoothstep(-.02,.13,p.y);float b=smoothstep(w,w*.12,abs(p.x));
      b*=smoothstep(1.02,.10,p.y+(n-.35)*.95);
      vec3 c=mix(vec3(.85,.12,.02),vec3(1.,.42,.10),smoothstep(.12,.62,b));c=mix(c,vec3(1.,.80,.50),smoothstep(.62,1.,b)*smoothstep(.7,.05,p.y));
      gl_FragColor=vec4(c*b*1.5,b);}` }));
  flame.position.y = 1.38; camp.add(flame);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { flick }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float flick;varying vec2 v;void main(){float r=length(v);gl_FragColor=vec4(vec3(1.,.38,.12)*pow(max(1.-r,0.),2.6)*.34*flick,1.);}' }));
  halo.position.y = .9; camp.add(halo);
  {
    const n = phone ? 70 : 130, s = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) s[i] = h2(i, 9);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(s, 3));
    const p = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time, px: { value: Math.min(devicePixelRatio, 2) } },
      vertexShader: `uniform float time,px;varying float a;void main(){float l=fract(time*(.07+position.y*.10)+position.x);float h=l*(4.+position.z*5.);
        vec3 p=vec3((position.x-.5)*.6+sin(time*.8+position.z*30.+h)*.28*h*.6-h*.22,.5+h,(position.z-.5)*.6+cos(time*.7+position.x*30.+h)*.22*h*.6);
        a=smoothstep(0.,.08,l)*pow(1.-l,1.4);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=px*(22.+position.y*26.)/-m.z;gl_Position=projectionMatrix*m;}`,
      fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.50,.18)*1.6,smoothstep(.5,.1,r)*a);}' }));
    p.frustumCulled = false; camp.add(p);
  }

  /* الكاميرا: من أمام النار إلى داخل الباب، ثم فوق النفود خلف المحتوى */
  let ratio = 0, W = 1, H = 1, wide = false, gate = 0, gateS = 0, deep = 0, mx = 0, my = 0, sx = 0, sy = 0;
  const pos = new THREE.Vector3(), look = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  function resize() {
    W = innerWidth; H = canvas.clientHeight || innerHeight; wide = W / H > 1;
    renderer.setPixelRatio(ratio || Math.min(devicePixelRatio, phone ? 1.6 : 1.75)); renderer.setSize(W, H, false); camera.aspect = W / H;
  }
  resize();

  function frame(dt) {
    const t = time.value += dt; flick.value = .86 + .10 * Math.sin(t * 11.3) * Math.sin(t * 4.1) + .08 * Math.sin(t * 17.7 + 1.3); fireLight.intensity = 30 * flick.value;
    gateS += (gate - gateS) * Math.min(1, dt * 9); if (Math.abs(gate - gateS) < .0005) gateS = gate;
    sx += (mx - sx) * Math.min(1, dt * 2.5); sy += (my - sy) * Math.min(1, dt * 2.5); glow.lerp(glowTo, Math.min(1, dt * 1.8));
    const inside = deep > 0, u = sky.material.uniforms.g;
    gateway.visible = camp.visible = !inside; scene.userData.sand.uniforms.w.value = inside ? 0 : 1; u.value = inside ? 1 : .0;
    if (inside) {
      camera.clearViewOffset(); camera.fov = wide ? 42 : 58;
      pos.set(sx * 1.1 + Math.sin(t * .05) * .8, 4.4 - Math.min(deep, 12) * .06 + sy * .3, 14 - deep * 1.1); look.set(sx * 2, 6.2, -60);
    } else {
      const e = gateS, k = smooth(e, 0, 1), dist = wide ? 21 : 9.4 / 2 / Math.tan(17.5 * Math.PI / 180) / Math.max(camera.aspect, .46) * .93;
      camera.fov = 35;
      const sway = (1 - k);
      a.set((sx * 1.9 + Math.sin(t * .16) * .5) * sway, 2.5 + sy * .5 * sway, dist); b.set(DC.x, DC.y, wide ? -.1 : .5);
      const kk = 1 - Math.pow(1 - e, 2.1); pos.lerpVectors(a, b, kk); pos.y = lerp(a.y, b.y, smooth(e, 0, .72)); pos.x = lerp(a.x, b.x, smooth(e, 0, .6));
      look.set(0, lerp(wide ? 3.75 : 1.75, DC.y, smooth(e, 0, .6)), lerp(0, -6, k));
      const off = wide ? .20 * (1 - smooth(e, 0, .55)) : 0; camera.setViewOffset(W, H, off * W, 0, W, H);
      pane.material.uniforms.k.value = lerp(.85, 1, smooth(e, .1, .7)); gateway.rotation.y = wide ? .20 * (1 - smooth(e, 0, .6)) : .10 * (1 - smooth(e, 0, .6));
    }
    if (!inside) { const open = lerp(lerp(.12, 1.2, smooth(t, .6, 3.4)), 1.66, smooth(gateS, .02, .5)); for (const [h, s] of leaves) h.rotation.y = s * open; }
    camera.position.copy(pos); camera.lookAt(look); camera.updateProjectionMatrix();
    flame.lookAt(camera.position.x, flame.getWorldPosition(a).y, camera.position.z); halo.lookAt(camera.position);
    renderer.render(scene, camera);
  }
  // جهاز بطيء؟ نخفّف الدقة بدل أن يتقطّع المشهد
  let q = 0, sum = 0;
  function pace(dt) {
    if (dt > .2 || deep) return; sum += dt; if (++q < 40) return;
    if (sum / q > .026) { ratio = Math.max(.7, (ratio || renderer.getPixelRatio()) * .78); renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); }
    q = sum = 0;
  }
  return { frame, pace, resize, set gate(v) { gate = clamp(v, 0, 1); }, get gate() { return gate; }, snap() { gateS = gate; glow.copy(glowTo); }, set deep(v) { deep = v; }, glow(c) { glowTo.set(c); }, mouse(x, y) { mx = x; my = y; } };
}
