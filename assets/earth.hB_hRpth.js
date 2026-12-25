import{W as ue,T as he,S as xe,P as fe,G as ie,V as E,a as j,b as z,c as re,A as ye,B as ge,C as we,d as se,e as Me,R as be,f as A,g as ze,h as Pe,i as Se}from"./three.module.YkYmBRXm.js";import{s as G,h as W,c as b}from"./index.astro_astro_type_script_index_0_lang.BKS45EPV.js";const Te="/rupesh-portfolio/earth/",ce=new Me("#ff4a36"),Ne=24,P=([a,p],d=1)=>{const c=A.degToRad(90-a),i=A.degToRad(p+180);return new E(-d*Math.sin(c)*Math.cos(i),d*Math.cos(c),d*Math.sin(c)*Math.sin(i))},Re={vertexShader:`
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
    }`},Ce={vertexShader:`varying vec3 vN; varying vec3 vP;
    void main(){ vN=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p; }`,fragmentShader:`uniform vec3 sun; varying vec3 vN; varying vec3 vP;
    void main(){
      vec3 N=normalize(vN); float edge=max(dot(N,normalize(vP)),0.);
      float glow=pow(edge,4.6)*2.1; float side=smoothstep(-.55,.55,dot(N,sun));
      gl_FragColor=vec4(mix(vec3(.12,.3,.75),vec3(.36,.66,1.),side)*glow*(.12+side), glow*(.12+side));
    }`};function Ee(a){const p=P(W.at),d=P(a.at),c=p.angleTo(d),i=.06+c*.27,D=Array.from({length:97},(q,U)=>{const u=U/96,l=Math.sin(c);return p.clone().multiplyScalar(Math.sin((1-u)*c)/l).addScaledVector(d,Math.sin(u*c)/l).multiplyScalar(1.004+Math.sin(Math.PI*u)*i)}),g=new Pe(D),w={head:{value:0},live:{value:0},color:{value:ce},time:{value:0}};return{mesh:new z(new Se(g,160,.0052,8),new j({uniforms:w,transparent:!0,vertexShader:"varying float vT; void main(){ vT=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`uniform float head, live, time; uniform vec3 color; varying float vT;
        void main(){
          if(vT>head) discard;
          float comet=smoothstep(.3,0.,mod(time-vT,1.))*live;
          vec3 c=mix(vec3(.85,.9,1.),color,live);
          gl_FragColor=vec4(mix(c,vec3(1.,.92,.88),comet*.85), mix(.3,1.,live));
        }`})),uniforms:w}}async function De(a,p,{onGrab:d}){const c=innerWidth>760&&devicePixelRatio*a.clientWidth>900,i=new ue({canvas:a,alpha:!0,antialias:!0,powerPreference:"high-performance"}),D=new he,g=async e=>{const t=await D.loadAsync(Te+e);return t.anisotropy=Math.min(8,i.capabilities.getMaxAnisotropy()),t.wrapS=ze,t},w=c&&i.capabilities.maxTextureSize>=4096,[I,q,U]=await Promise.all([g(w?"day.webp":"day-2k.webp"),g(w?"night.webp":"night-2k.webp"),g("maps.webp")]),u=new xe,l=new fe(Ne,1,.1,20);l.position.z=5.9;const v=new ie;u.add(v);const H=new E(-.62,.42,.66).normalize(),X=new j({...Re,uniforms:{day:{value:I},night:{value:q},maps:{value:U},sun:{value:H},drift:{value:0}}});v.add(new z(new re(1,128,96),X));const le=new z(new re(1.17,96,64),new j({...Ce,uniforms:{sun:{value:H}},side:ge,transparent:!0,depthWrite:!1,blending:ye}));u.add(le);const me=G.map(e=>{const t=Ee(e);return v.add(t.mesh),t}),Y=[{...W,country:W.name,home:!0},...G].map(e=>{const t=P(e.at,1.004),o=new ie,s=e.home?16777215:ce;o.add(new z(new we(.0125,24),new se({color:s})));const R=new z(new be(.92,1,48),new se({color:s,transparent:!0,depthWrite:!1}));o.add(R),o.position.copy(t),o.lookAt(t.clone().multiplyScalar(2)),v.add(o);const f=document.createElement("span");return f.textContent=e.home?"Chennai":e.country,f.className=e.home?"is-home":"",p.append(f),{point:t,ring:R,label:f,wide:0,shown:null}}),O=e=>{const t=P(W.at).add(P(G[e].at)).normalize(),o=Math.asin(t.y),s=Math.atan2(t.x,t.z);return{x:o*.82,y:-s}};let S=0,h=O(2),L=h,r=1,V=performance.now(),T=1,k=0,B=!1,x=null,n={...h},m={x:0,y:0};function $(){const e=a.clientWidth,t=a.clientHeight;if(e){[Q,Z]=[e,t];for(const o of Y)o.wide=o.label.offsetWidth;i.setPixelRatio(M),i.setSize(e,t,!1),l.aspect=e/t,l.updateProjectionMatrix(),K=document.documentElement.clientWidth-p.getBoundingClientRect().left,_(performance.now())}}let M=Math.min(devicePixelRatio,2),N=0,J=0;function de(e){const t=e-J;J=e,!(t>400)&&(N=Math.max(0,N+(t>38?Math.min(4,t/38):-1)),!(N<12||M<=.5)&&(N=0,M=Math.max(.5,M*Math.min(.8,Math.max(.5,Math.sqrt(24/t)))),i.setPixelRatio(M)))}let K=1/0,Q=0,Z=0;const ve=new E,y=new E;function _(e){const t=Math.min(50,e-V)/1e3;if(V=e,r<1){r=Math.min(1,r+t/1.9);const o=r<.5?4*r**3:1-(-2*r+2)**3/2;n={x:h.x+(L.x-h.x)*o,y:h.y+(L.y-h.y)*o}}else x||(n.x=A.clamp(n.x+m.x,-1.2,1.2),n.y+=m.y+(b.matches?0:t*.012),m.x*=.93,m.y*=.93);l.position.z=5.9+(r<1?Math.sin(Math.PI*r)*.5:0),v.rotation.set(n.x,n.y,0),v.updateMatrixWorld(),b.matches||(X.uniforms.drift.value=e/1e3*42e-5),T=Math.min(1,T+t/1.7),me.forEach(({uniforms:o},s)=>{o.live.value+=((s===S?1:0)-o.live.value)*(b.matches?1:.12),o.head.value=s===S?1-(1-T)**3:1,o.time.value=b.matches?.5:e/2600%1}),Y.forEach((o,s)=>{const{point:R,ring:f,label:oe}=o,C=s===0||s-1===S,ae=b.matches?.6:(e/1900+s*.3)%1;f.scale.setScalar(C?.014+ae*.05:.02),f.material.opacity=C?1-ae:.55,y.copy(R).applyMatrix4(v.matrixWorld);const ne=y.dot(ve.copy(l.position).sub(y).normalize())>.12;y.project(l);const F=(y.x+1)/2*Q,pe=F+o.wide+20>K?F-o.wide-28:F;oe.style.transform=`translate(${pe}px, ${(1-y.y)/2*Z}px)`,o.shown!==(ne&&C)&&oe.classList.toggle("is-shown",o.shown=ne&&C)}),i.render(u,l)}function ee(e){de(e),_(e),k=B?requestAnimationFrame(ee):0}a.addEventListener("pointerdown",e=>{d(),r=1,x={x:e.clientX,y:e.clientY},m={x:0,y:0},a.setPointerCapture(e.pointerId)}),a.addEventListener("pointermove",e=>{if(!x)return;const t=3.4/a.clientWidth;m={x:e.pointerType==="touch"?0:(e.clientY-x.y)*t,y:(e.clientX-x.x)*t},x={x:e.clientX,y:e.clientY},n.x=A.clamp(n.x+m.x,-1.2,1.2),n.y+=m.y});const te=()=>x=null;return a.addEventListener("pointerup",te),a.addEventListener("pointercancel",te),a.addEventListener("keydown",e=>{const t={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];t&&(e.preventDefault(),d(),r=1,m={x:t[0]*.022,y:t[1]*.03})}),a.addEventListener("webglcontextlost",()=>a.parentElement.classList.remove("is-live")),new ResizeObserver($).observe(a),$(),{go(e,t){S=e;const o=O(e);o.y=n.y+Math.atan2(Math.sin(o.y-n.y),Math.cos(o.y-n.y)),h={...n},L=o,r=t?0:1,T=t?0:1,m={x:0,y:0},t||(n={...o}),B||_(performance.now())},run(e){B=e,V=performance.now(),e&&!k&&(k=requestAnimationFrame(ee))}}}export{De as createEarth};
