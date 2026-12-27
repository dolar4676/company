import * as THREE from 'three';
import { WAW } from './waw.js';

const lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp, smooth = THREE.MathUtils.smoothstep;
const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

/* ── الحرف: مسار الخط إلى أشكال ثلاثية الأبعاد ── */
const S = 0.01, CX = 329, SINK = 0.35;
function wawShapes() {
  const px = x => (x - CX) * S, py = y => (y + 261) * S - SINK;
  const paths = []; let cur = null, shape = null;
  for (const [, c, a] of WAW.matchAll(/([MLHVQZ])([^MLHVQZ]*)/g)) {
    const n = (a.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    if (c === 'M') { shape = new THREE.Path(); paths.push(shape); cur = [n[0], n[1]]; shape.moveTo(px(cur[0]), py(cur[1])); }
    if (c === 'L') { cur = [n[0], n[1]]; shape.lineTo(px(cur[0]), py(cur[1])); }
    if (c === 'H') { cur = [n[0], cur[1]]; shape.lineTo(px(cur[0]), py(cur[1])); }
    if (c === 'V') { cur = [cur[0], n[0]]; shape.lineTo(px(cur[0]), py(cur[1])); }
    if (c === 'Q') for (let i = 0; i < n.length; i += 4) { shape.quadraticCurveTo(px(n[i]), py(n[i + 1]), px(n[i + 2]), py(n[i + 3])); cur = [n[i + 2], n[i + 3]]; }
  }
  const body = new THREE.Shape(paths[0].getPoints(14)), eye = new THREE.Shape(paths[1].getPoints(14));
  body.holes.push(new THREE.Path(paths[1].getPoints(14)));
  return { body, eye };
}

/* ── ارتفاع النفود، مستوٍ حول الحرف ── */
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
        float sh=smoothstep(3.2,.4,length((P.xz-vec2(-.1,-.15))*vec2(.95,1.9)));c*=1.-.72*sh*w;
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

  /* الواو: معدن نحاسي، يعكس سماء زرقاء ونارًا تحته */
  const { body, eye } = wawShapes(), waw = new THREE.Group(); scene.add(waw);
  {
    const env = new THREE.Scene(), box = new THREE.SphereGeometry(20, 32, 16);
    env.add(new THREE.Mesh(box, new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;void main(){vec3 c=mix(vec3(.10,.17,.30),vec3(.05,.12,.27),smoothstep(-.1,.9,d.y));
        c=mix(vec3(.10,.045,.028),c,smoothstep(-.30,.10,d.y));
        c+=vec3(4.2,1.45,.46)*exp(-pow(distance(d,normalize(vec3(.62,-.62,.60)))*2.9,2.));
        c+=vec3(.95,1.45,2.3)*exp(-pow(distance(d,normalize(vec3(-.85,.45,-.1)))*2.4,2.));
        c+=vec3(.75,.95,1.3)*smoothstep(.045,.0,abs(d.y-.52-.12*d.x))*smoothstep(-.2,.7,d.z)*.85;
        gl_FragColor=vec4(c,1.);}` })));
    const pm = new THREE.PMREMGenerator(renderer); const tex = pm.fromScene(env, .02).texture; pm.dispose();
    const geo = new THREE.ExtrudeGeometry(body, { depth: 1.5, bevelEnabled: true, bevelThickness: .13, bevelSize: .075, bevelOffset: -.075, bevelSegments: phone ? 5 : 8, curveSegments: 14 }); geo.translate(0, 0, -.75);
    const face = new THREE.MeshStandardMaterial({ color: '#c9977a', metalness: 1, roughness: .27, envMap: tex, envMapIntensity: 1.15 });
    const side = new THREE.MeshStandardMaterial({ color: '#8f5a40', metalness: 1, roughness: .34, envMap: tex, envMapIntensity: 1.0 });
    // خدوش خفيفة تكسر نعومة المعدن
    face.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n#define OCT 4\nvarying vec3 vP;' + NOISE).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(fbm(vP.xy*2.6)-.5)*.34+(fbm(vP.xy*vec2(46.,3.))-.5)*.16,.12,.9);').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.78+.42*fbm(vP.xy*1.7+3.);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+vec3(vP.x*.115+(fbm(vP.xy*.9)-.5)*.22,(vP.y-3.6)*.105+(fbm(vP.xy*.9+9.)-.5)*.22,0.));'); };
    waw.add(new THREE.Mesh(geo, [face, side]));
  }
  const fireLight = new THREE.PointLight('#ff8a45', 24, 22, 1.8); fireLight.position.copy(FIRE).add(new THREE.Vector3(0, .9, .3)); scene.add(fireLight);
  const moonLight = new THREE.DirectionalLight('#9dc0ff', 1.6); moonLight.position.set(-6, 6, -4); scene.add(moonLight);

  /* عين الواو نافذة على الشيلة */
  const eyeBox = new THREE.Box2().setFromPoints(eye.getPoints()), eyeC = eyeBox.getCenter(new THREE.Vector2()), eyeS = eyeBox.getSize(new THREE.Vector2());
  const poster = new THREE.TextureLoader().load(posterURL); 
  const vtex = new THREE.VideoTexture(video); 
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(eyeS.x * 1.25, eyeS.y * 1.25), new THREE.ShaderMaterial({ uniforms: { t: { value: poster }, k: { value: .55 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform sampler2D t;uniform float k;varying vec2 v;void main(){vec2 u=vec2(v.x,.5+(v.y-.5)*.655);gl_FragColor=vec4(texture2D(t,u).rgb*k,1.);}' }));
  pane.position.set(eyeC.x, eyeC.y, -.62); waw.add(pane);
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

  /* الكاميرا: من أمام النار إلى داخل العين، ثم فوق النفود خلف المحتوى */
  let ratio = 0, W = 1, H = 1, wide = false, gate = 0, gateS = 0, deep = 0, mx = 0, my = 0, sx = 0, sy = 0;
  const pos = new THREE.Vector3(), look = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  function resize() {
    W = innerWidth; H = canvas.clientHeight || innerHeight; wide = W / H > 1;
    renderer.setPixelRatio(ratio || Math.min(devicePixelRatio, phone ? 1.6 : 1.75)); renderer.setSize(W, H, false); camera.aspect = W / H;
  }
  resize();

  function frame(dt) {
    const t = time.value += dt; flick.value = .86 + .10 * Math.sin(t * 11.3) * Math.sin(t * 4.1) + .08 * Math.sin(t * 17.7 + 1.3); fireLight.intensity = 24 * flick.value;
    gateS += (gate - gateS) * Math.min(1, dt * 9); if (Math.abs(gate - gateS) < .0005) gateS = gate;
    sx += (mx - sx) * Math.min(1, dt * 2.5); sy += (my - sy) * Math.min(1, dt * 2.5); glow.lerp(glowTo, Math.min(1, dt * 1.8));
    const inside = deep > 0, u = sky.material.uniforms.g;
    waw.visible = camp.visible = fireLight.visible = !inside; scene.userData.sand.uniforms.w.value = inside ? 0 : 1; u.value = inside ? 1 : .0;
    if (inside) {
      camera.clearViewOffset(); camera.fov = wide ? 42 : 58;
      pos.set(sx * 1.1 + Math.sin(t * .05) * .8, 4.4 - Math.min(deep, 12) * .06 + sy * .3, 14 - deep * 1.1); look.set(sx * 2, 6.2, -60);
    } else {
      const e = gateS, k = smooth(e, 0, 1), dist = wide ? 21 : 9.4 / 2 / Math.tan(17.5 * Math.PI / 180) / Math.max(camera.aspect, .46) * .93;
      camera.fov = 35;
      const sway = (1 - k);
      a.set((sx * 1.9 + Math.sin(t * .16) * .5) * sway, 2.5 + sy * .5 * sway, dist); b.set(eyeC.x, eyeC.y, wide ? .75 : 1.2);
      const kk = 1 - Math.pow(1 - e, 2.1); pos.lerpVectors(a, b, kk); pos.y = lerp(a.y, b.y, smooth(e, 0, .72)); pos.x = lerp(a.x, b.x, smooth(e, 0, .6));
      look.set(eyeC.x * k, lerp(wide ? 3.9 : 1.55, eyeC.y, smooth(e, 0, .6)), lerp(0, -4, k));
      const off = wide ? .20 * (1 - smooth(e, 0, .55)) : 0; camera.setViewOffset(W, H, off * W, 0, W, H);
      pane.material.uniforms.k.value = lerp(.62, 1, smooth(e, .1, .7)); waw.rotation.y = wide ? .20 * (1 - smooth(e, 0, .6)) : .10 * (1 - smooth(e, 0, .6));
    }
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
