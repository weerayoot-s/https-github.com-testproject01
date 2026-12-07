// Render pipeline: beauty -> ID/depth -> ink outline -> DOF + grade
import * as THREE from 'three';

const VS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const OUTLINE_FS = `
precision highp float; varying vec2 vUv;
uniform sampler2D tColor,tId,tDepth; uniform vec2 px; uniform float near,far,width; uniform vec3 ink;
float lin(float d){ float z=d*2.-1.; return 2.*near*far/(far+near-z*(far-near)); }
void main(){
  vec4 c=texture2D(tColor,vUv); vec4 id=texture2D(tId,vUv); float d=lin(texture2D(tDepth,vUv).x);
  float e=0.; float wsc=width*clamp(3.2/d,0.38,1.25);
  for(int i=0;i<12;i++){
    float a=float(i)*0.5236+0.26; float r=(i<6)?1.0:0.55; if(i>=6) a+=0.26;
    vec2 o=vec2(cos(a),sin(a))*r*wsc*px;
    vec4 idn=texture2D(tId,vUv+o); float dn=lin(texture2D(tDepth,vUv+o).x);
    float cls=max(id.b,idn.b);
    float diff=step(0.004,distance(id.rg,idn.rg));
    float dd=step(0.10*min(d,dn)+0.035,abs(d-dn));
    e+=cls*max(diff,dd);
  }
  e=smoothstep(0.10,0.42,e/12.);
  gl_FragColor=vec4(mix(c.rgb,ink,e*0.93),1.);
}`;
const FINAL_FS = `
precision highp float; varying vec2 vUv;
uniform sampler2D tColor,tDepth; uniform vec2 px; uniform float near,far,focus,aperture,maxR,seed,expo,fade,sat; uniform vec3 tint; uniform float flash; uniform vec3 flashCol;
float lin(float d){ float z=d*2.-1.; return 2.*near*far/(far+near-z*(far-near)); }
float coc(float d){ return clamp(abs(1./focus-1./d)*aperture,0.,1.)*maxR; }
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7))+seed*17.13)*43758.5453); }
void main(){
  float dc=lin(texture2D(tDepth,vUv).x); float rc=coc(dc);
  vec3 acc=texture2D(tColor,vUv).rgb; float ws=1.;
  if(maxR>0.5){
    float rot=hash(vUv*913.)*6.283;
    for(int i=0;i<22;i++){
      float fi=float(i)+0.5; float r=sqrt(fi/22.)*maxR; float a=fi*2.39996+rot;
      vec2 uv=vUv+vec2(cos(a),sin(a))*r*px;
      float d=lin(texture2D(tDepth,uv).x); float rs=coc(d);
      // sample contributes if its blur disc covers this pixel; background samples limited by centre blur
      float cover=(d<dc)? rs : min(rs,rc+1.0);
      float w=smoothstep(r-1.5,r+0.5,cover+0.5);
      w*= 1.0/(1.0+0.02*rs*rs);
      acc+=texture2D(tColor,uv).rgb*w; ws+=w;
    }
  }
  vec3 c=acc/ws*expo;
  // filmic-ish curve + night tint
  c=c/(c+vec3(0.82))*1.82*0.98;
  float l=dot(c,vec3(.299,.587,.114));
  c=mix(vec3(l),c,sat);
  c=mix(c*tint,c,smoothstep(0.0,0.75,l));
  c=pow(c,vec3(1.04));
  vec2 q=vUv-0.5; float v=1.-dot(q,q)*0.95; c*=mix(0.62,1.,smoothstep(0.35,1.,v));
  c+= (hash(gl_FragCoord.xy)-0.5)*0.035;
  c=mix(c,flashCol,flash);
  c*=fade;
  gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);
}`;

export class Post {
  constructor(renderer, W, H) {
    this.r = renderer; this.W = W; this.H = H;
    this.rtColor = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
    this.rtId = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.rtId.depthTexture = new THREE.DepthTexture(W, H); this.rtId.depthTexture.type = THREE.UnsignedIntType;
    this.rtComp = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.qs = new THREE.Scene(); this.qs.add(this.quad);
    const px = new THREE.Vector2(1 / W, 1 / H);
    this.mOut = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: OUTLINE_FS, depthTest: false, uniforms: { tColor: { value: this.rtColor.texture }, tId: { value: this.rtId.texture }, tDepth: { value: this.rtId.depthTexture }, px: { value: px }, near: { value: .1 }, far: { value: 400 }, width: { value: 3.6 * W / 1080 }, ink: { value: new THREE.Color(0x05060c) } } });
    this.mFin = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FINAL_FS, depthTest: false, uniforms: { tColor: { value: this.rtComp.texture }, tDepth: { value: this.rtId.depthTexture }, px: { value: px }, near: { value: .1 }, far: { value: 400 }, focus: { value: 5 }, aperture: { value: 3 }, maxR: { value: 14 * W / 1080 }, seed: { value: 0 }, expo: { value: 1 }, fade: { value: 1 }, sat: { value: 1.08 }, tint: { value: new THREE.Color(.78, .88, 1.25) }, flash: { value: 0 }, flashCol: { value: new THREE.Color(1, .8, .5) } } });
    this.black = new THREE.MeshBasicMaterial({ color: 0 });
    this.blackDS = new THREE.MeshBasicMaterial({ color: 0, side: THREE.DoubleSide });
  }
  render(scene, camera, o = {}) {
    const r = this.r;
    r.setRenderTarget(this.rtColor); r.clear(); r.render(scene, camera);
    // id pass
    const sw = [], hid = [];
    scene.traverse(m => {
      if (!(m.isMesh || m.isPoints || m.isLine || m.isSprite)) return;
      if (!m.visible) return;
      if (m.userData.noId || !m.isMesh) { hid.push(m); m.visible = false; return; }
      sw.push([m, m.material]); m.material = m.userData.idMat || (m.material.side === THREE.DoubleSide ? this.blackDS : this.black);
    });
    const bg = scene.background; scene.background = null; r.setClearColor(0x000000, 1);
    const sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    r.setRenderTarget(this.rtId); r.clear(); r.render(scene, camera);
    r.shadowMap.autoUpdate = sh;
    scene.background = bg; for (const [m, mat] of sw) m.material = mat; for (const m of hid) m.visible = true;
    // outline
    const u = this.mOut.uniforms; u.near.value = camera.near; u.far.value = camera.far;
    this.quad.material = this.mOut; r.setRenderTarget(this.rtComp); r.render(this.qs, this.cam);
    const f = this.mFin.uniforms; f.near.value = camera.near; f.far.value = camera.far;
    f.focus.value = o.focus ?? 6; f.aperture.value = o.aperture ?? 2.5; f.seed.value = o.seed ?? 0; f.expo.value = o.expo ?? 1; f.fade.value = o.fade ?? 1; f.flash.value = o.flash ?? 0; f.sat.value = o.sat ?? 1.08;
    this.quad.material = this.mFin; r.setRenderTarget(null); r.render(this.qs, this.cam);
  }
}
