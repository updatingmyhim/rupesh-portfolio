import{W as ce,T as le,S as me,P as de,G as Z,V as G,a as j,b as z,c as ee,A as ve,B as pe,C as he,d as te,e as ue,R as xe,f as R,g as fe,h as ye,i as ge}from"./three.module.YkYmBRXm.js";import{s as F,h as W,c as b}from"./index.astro_astro_type_script_index_0_lang.DXGSpLdg.js";const we="/rupesh-portfolio/earth/",oe=new ue("#ff4a36"),Me=24,P=([o,h],v=1)=>{const s=R.degToRad(90-o),c=R.degToRad(h+180);return new G(-v*Math.sin(s)*Math.cos(c),v*Math.cos(s),v*Math.sin(s)*Math.sin(c))},be={vertexShader:`
    varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying vec3 vT;
    void main(){
      vUv=uv; vN=normalize(normalMatrix*normal);
      vT=normalize(normalMatrix*vec3(normal.z,0.,-normal.x)+vec3(1e-5));
      vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p;
    }`,fragmentShader:`
    uniform sampler2D day, night, maps; uniform vec3 sun; uniform float drift;
    varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying vec3 vT;
    void main(){
      vec3 N=normalize(vN), T=normalize(vT), B=cross(N,T), V=normalize(-vP);
      vec2 px=vec2(1./2048.,1./1024.);
      // maps: red is cloud, green is water, blue is height.
      float h=texture2D(maps,vUv).b;
      float hx=texture2D(maps,vUv+vec2(px.x,0.)).b-h, hy=texture2D(maps,vUv+vec2(0.,px.y)).b-h;
      vec3 bump=normalize(N-(T*hx+B*hy)*3.4);
      float water=smoothstep(.35,.65,texture2D(maps,vUv).g);
      float raw=dot(N,sun), lit=dot(mix(bump,N,water),sun);
      float dayside=smoothstep(-.16,.2,raw);
      vec3 ground=pow(texture2D(day,vUv).rgb,vec3(1.75));
      ground=mix(ground*1.55,mix(vec3(dot(ground,vec3(.3,.5,.2))),ground,.72)*vec3(.72,.98,1.02)*1.35+vec3(.002,.008,.02),water);
      vec2 cu=vUv+vec2(drift,0.);
      float cloud=smoothstep(.1,.85,texture2D(maps,cu).r);
      float shade=smoothstep(.1,.85,texture2D(maps,cu+vec2(.0022,.0014)).r);
      vec3 H=normalize(sun+V);
      float spec=pow(max(dot(N,H),0.),46.)*water*(1.-cloud)*.55;
      vec3 c=ground*(max(lit,0.)*1.25+.035)*(1.-shade*.42);
      c=mix(c,vec3(.93,.96,1.)*(max(raw,0.)*1.5+.02),cloud*.86);
      c+=vec3(1.,.9,.72)*spec*dayside;
      vec3 city=pow(texture2D(night,vUv).rgb,vec3(1.5))*vec3(1.35,1.02,.66)*2.1;
      c+=city*(1.-dayside)*(1.-cloud*.65);
      float rim=pow(1.-max(dot(N,V),0.),3.2);
      c+=vec3(.24,.52,1.)*rim*(dayside*.95+.05);
      c+=vec3(1.,.36,.14)*smoothstep(.17,0.,abs(raw))*.055*(1.-water*.4);
      gl_FragColor=vec4(pow(c,vec3(1./2.05)),1.);
    }`},ze={vertexShader:`varying vec3 vN; varying vec3 vP;
    void main(){ vN=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p; }`,fragmentShader:`uniform vec3 sun; varying vec3 vN; varying vec3 vP;
    void main(){
      vec3 N=normalize(vN); float edge=max(dot(N,normalize(vP)),0.);
      float glow=pow(edge,4.6)*2.1; float side=smoothstep(-.55,.55,dot(N,sun));
      gl_FragColor=vec4(mix(vec3(.12,.3,.75),vec3(.36,.66,1.),side)*glow*(.12+side), glow*(.12+side));
    }`};function Pe(o){const h=P(W.at),v=P(o.at),s=h.angleTo(v),c=.06+s*.27,C=Array.from({length:97},(I,E)=>{const u=E/96,l=Math.sin(s);return h.clone().multiplyScalar(Math.sin((1-u)*s)/l).addScaledVector(v,Math.sin(u*s)/l).multiplyScalar(1.004+Math.sin(Math.PI*u)*c)}),w=new ye(C),M={head:{value:0},live:{value:0},color:{value:oe},time:{value:0}};return{mesh:new z(new ge(w,160,.0052,8),new j({uniforms:M,transparent:!0,vertexShader:"varying float vT; void main(){ vT=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`uniform float head, live, time; uniform vec3 color; varying float vT;
        void main(){
          if(vT>head) discard;
          float comet=smoothstep(.3,0.,mod(time-vT,1.))*live;
          vec3 c=mix(vec3(.85,.9,1.),color,live);
          gl_FragColor=vec4(mix(c,vec3(1.,.92,.88),comet*.85), mix(.3,1.,live));
        }`})),uniforms:M}}async function Ne(o,h,{onGrab:v}){const s=innerWidth>760&&devicePixelRatio*o.clientWidth>900,c=new ce({canvas:o,alpha:!0,antialias:!0,powerPreference:"high-performance"}),C=new le,w=async e=>{const t=await C.loadAsync(we+e);return t.anisotropy=Math.min(8,c.capabilities.getMaxAnisotropy()),t.wrapS=fe,t},M=s&&c.capabilities.maxTextureSize>=4096,[H,I,E]=await Promise.all([w(M?"day.webp":"day-2k.webp"),w(M?"night.webp":"night-2k.webp"),w("maps.webp")]),u=new me,l=new de(Me,1,.1,20);l.position.z=5.9;const p=new Z;u.add(p);const X=new G(-.62,.42,.66).normalize(),Y=new j({...be,uniforms:{day:{value:H},night:{value:I},maps:{value:E},sun:{value:X},drift:{value:0}}});p.add(new z(new ee(1,128,96),Y));const ne=new z(new ee(1.17,96,64),new j({...ze,uniforms:{sun:{value:X}},side:pe,transparent:!0,depthWrite:!1,blending:ve}));u.add(ne);const ae=F.map(e=>{const t=Pe(e);return p.add(t.mesh),t}),ie=[{...W,country:W.name,home:!0},...F].map(e=>{const t=P(e.at,1.004),n=new Z,g=e.home?16777215:oe;n.add(new z(new he(.0125,24),new te({color:g})));const i=new z(new xe(.92,1,48),new te({color:g,transparent:!0,depthWrite:!1}));n.add(i),n.position.copy(t),n.lookAt(t.clone().multiplyScalar(2)),p.add(n);const d=document.createElement("span");return d.textContent=e.home?"Chennai":e.country,d.className=e.home?"is-home":"",h.append(d),{point:t,ring:i,label:d}}),q=e=>{const t=P(W.at).add(P(F[e].at)).normalize(),n=Math.asin(t.y),g=Math.atan2(t.x,t.z);return{x:n*.82,y:-g}};let S=0,x=q(2),A=x,r=1,D=performance.now(),T=1,U=0,L=!1,f=null,a={...x},m={x:0,y:0};function O(){const e=o.clientWidth,t=o.clientHeight;e&&(c.setPixelRatio(Math.min(devicePixelRatio,2)),c.setSize(e,t,!1),l.aspect=e/t,l.updateProjectionMatrix(),$=document.documentElement.clientWidth-h.getBoundingClientRect().left,V(performance.now()))}let $=1/0;const y=new G;function V(e){const t=Math.min(50,e-D)/1e3;if(D=e,r<1){r=Math.min(1,r+t/1.9);const i=r<.5?4*r**3:1-(-2*r+2)**3/2;a={x:x.x+(A.x-x.x)*i,y:x.y+(A.y-x.y)*i}}else f||(a.x=R.clamp(a.x+m.x,-1.2,1.2),a.y+=m.y+(b.matches?0:t*.012),m.x*=.93,m.y*=.93);l.position.z=5.9+(r<1?Math.sin(Math.PI*r)*.5:0),p.rotation.set(a.x,a.y,0),p.updateMatrixWorld(),b.matches||(Y.uniforms.drift.value=e/1e3*42e-5),T=Math.min(1,T+t/1.7),ae.forEach(({uniforms:i},d)=>{i.live.value+=((d===S?1:0)-i.live.value)*(b.matches?1:.12),i.head.value=d===S?1-(1-T)**3:1,i.time.value=b.matches?.5:e/2600%1});const n=o.clientWidth,g=o.clientHeight;ie.forEach(({point:i,ring:d,label:N},k)=>{const B=k===0||k-1===S,Q=b.matches?.6:(e/1900+k*.3)%1;d.scale.setScalar(B?.014+Q*.05:.02),d.material.opacity=B?1-Q:.55,y.copy(i).applyMatrix4(p.matrixWorld);const re=y.dot(l.position.clone().sub(y).normalize())>.12;y.project(l);const _=(y.x+1)/2*n,se=_+N.offsetWidth+20>$?_-N.offsetWidth-28:_;N.style.transform=`translate(${se}px, ${(1-y.y)/2*g}px)`,N.classList.toggle("is-shown",re&&B)}),c.render(u,l)}function J(e){V(e),U=L?requestAnimationFrame(J):0}o.addEventListener("pointerdown",e=>{v(),r=1,f={x:e.clientX,y:e.clientY},m={x:0,y:0},o.setPointerCapture(e.pointerId)}),o.addEventListener("pointermove",e=>{if(!f)return;const t=3.4/o.clientWidth;m={x:e.pointerType==="touch"?0:(e.clientY-f.y)*t,y:(e.clientX-f.x)*t},f={x:e.clientX,y:e.clientY},a.x=R.clamp(a.x+m.x,-1.2,1.2),a.y+=m.y});const K=()=>f=null;return o.addEventListener("pointerup",K),o.addEventListener("pointercancel",K),o.addEventListener("keydown",e=>{const t={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];t&&(e.preventDefault(),v(),r=1,m={x:t[0]*.022,y:t[1]*.03})}),o.addEventListener("webglcontextlost",()=>o.parentElement.classList.remove("is-live")),new ResizeObserver(O).observe(o),O(),{go(e,t){S=e;const n=q(e);n.y=a.y+Math.atan2(Math.sin(n.y-a.y),Math.cos(n.y-a.y)),x={...a},A=n,r=t?0:1,T=t?0:1,m={x:0,y:0},t||(a={...n}),L||V(performance.now())},run(e){L=e,D=performance.now(),e&&!U&&(U=requestAnimationFrame(J))}}}export{Ne as createEarth};
