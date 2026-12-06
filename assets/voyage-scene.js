/* Real-time perspective sea and waypoints for the Maritime voyage.
 * WebGL 1, no dependencies. The surrounding app owns input and accessible chapter text.
 */
(() => {
  'use strict';
  const FOCAL = 1.55;
  const STEP = 28;
  const PI = Math.PI;
  const VS_SKY = `
    attribute vec2 point;
    varying vec2 screen;
    void main(){screen=point;gl_Position=vec4(point,0.,1.);}
  `;
  const FS_SKY = `
    precision mediump float;
    varying vec2 screen;
    uniform vec3 uInk, uAccent, uSky;
    uniform vec4 uCamera;
    uniform vec4 uView;
    float random(vec2 a){return fract(sin(dot(a,vec2(12.9898,78.233)))*437.54);}
    float line(float p,float width){
      float q=abs(fract(p+.5)-.5);
      return 1.-smoothstep(width,width*2.5,q);
    }
    void main(){
      float eye=uCamera.x, s=uCamera.y, c=uCamera.z, worldZ=uCamera.w;
      float aspect=uView.x, t=uView.y, mode=uView.z, density=uView.w;
      vec3 ray=vec3(screen.x*aspect/1.55, screen.y/1.55*c+s, c-screen.y/1.55*s);
      float h=ray.y, az=ray.x/max(ray.z,.1);
      vec3 nearDark=mix(vec3(.018,.035,.053),uSky,.39);
      vec3 horizon=mix(uSky,uAccent,.27)+vec3(.035,.057,.07);
      vec3 color;
      if(h>=-.0003){
        float ht=max(h,0.);
        color=mix(horizon,nearDark,1.-exp(-ht*5.3));
        vec2 moonAt=vec2(.42,.125+mode*.009);
        float moonDist=length(vec2(az,ht)-moonAt);
        float orb=1.-smoothstep(.014,.016,moonDist);
        color+=uAccent*(exp(-moonDist*11.)*.19+orb*.26);
        vec2 stars=vec2(az*145.,ht*135.);
        float grain=random(floor(stars));
        float point=1.-smoothstep(.055,.23,length(fract(stars)-.5));
        float glimmer=.75+.25*sin(grain*77.+t*.6);
        color+=vec3(.21,.26,.31)*step(.991,grain)*point*glimmer*smoothstep(.025,.20,ht);
        float fog=exp(-ht*58.)*(.66+.34*cos(az*2.));
        color+=uAccent*fog*.062;
      }else{
        float rayT=min(eye/max(-h,.001),600.);
        float z=rayT*ray.z;
        float x=rayT*ray.x;
        float phase=worldZ;
        float zw=z+phase;
        float fade=exp(-z*.023);
        float wave=sin(zw*.48+x*.42+t*.76)*.54+sin(zw*.92-x*.23+t*.98)*.32+sin(zw*.26+x*.84-t*.57)*.22;
        float ripple=sin(zw*2.8+x*.49+t*1.58);
        vec3 base=mix(vec3(.012,.027,.044),uInk,.27);
        color=mix(horizon*.86,base,smoothstep(0.,.87,fade));
        color+=uAccent*max(0.,wave-.12)*(.07+.04*ripple)*fade;
        float cell=mix(3.6,4.8,step(2.5,mode));
        float aa=clamp(z*.0025,.014,.093);
        float grid=max(line(x/cell,aa),line(zw/6.8,aa));
        color+=uInk*grid*fade*(.19+.20*step(2.5,mode));
        float routeMask=1.-smoothstep(2.4,5.6,abs(x));
        float routeEdge=exp(-abs(abs(x)-2.75)*9.);
        float trail=exp(-abs(x)*.52)*(sin(zw*.54-t*2.4)*.16+.45);
        color+=uAccent*(routeMask*.021+routeEdge*.20+trail*.11)*fade;
        float ticks=line(zw/14.,aa*.54)*(1.-smoothstep(.22,.62,abs(x)));
        color+=uAccent*ticks*fade*.18;
        float reflection=exp(-abs(x-z*.42)*.14)*max(0.,wave)*smoothstep(12.,90.,z);
        color+=uAccent*reflection*.085;
      }
      vec2 vignette=screen*vec2(.72,.68);
      color*=1.-smoothstep(.26,1.,dot(vignette,vignette))*.46;
      color+=(random(gl_FragCoord.xy/density)-.5)*.016;
      gl_FragColor=vec4(max(color,0.),1.);
    }
  `;
  const VS_GATE = `
    attribute vec3 point;
    attribute vec4 vertexColor;
    uniform vec4 uCamera;
    uniform float uAspect;
    varying vec4 shade;
    void main(){
      vec3 pos=point-vec3(0.,uCamera.x,uCamera.w);
      float cy=pos.y*uCamera.z-pos.z*uCamera.y;
      float cz=pos.y*uCamera.y+pos.z*uCamera.z;
      gl_Position=vec4(pos.x*1.55/uAspect,cy*1.55,cz-1.,cz);
      shade=vertexColor;
    }
  `;
  const FS_GATE = `
    precision mediump float;
    varying vec4 shade;
    void main(){gl_FragColor=shade;}
  `;
  function shader(gl,type,source){
    const result=gl.createShader(type);gl.shaderSource(result,source);gl.compileShader(result);
    if(!gl.getShaderParameter(result,gl.COMPILE_STATUS)){
      const message=gl.getShaderInfoLog(result);gl.deleteShader(result);throw Error(message || 'WebGL shader compilation failed');
    }
    return result;
  }
  function program(gl,vs,fs){
    const a=shader(gl,gl.VERTEX_SHADER,vs);
    const b=shader(gl,gl.FRAGMENT_SHADER,fs);
    const p=gl.createProgram();gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);
    gl.deleteShader(a);gl.deleteShader(b);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)){
      const message=gl.getProgramInfoLog(p);gl.deleteProgram(p);throw Error(message || 'WebGL program link failed');
    }
    return p;
  }
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  const number=(v,d)=>typeof v==='number' && Number.isFinite(v)?v:d;
  function rgb(hex,fallback){
    if(typeof hex!=='string' || !/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex))return fallback;
    let s=hex.slice(1);if(s.length===3)s=[...s].map(c=>c+c).join('');
    return [0,2,4].map(i=>parseInt(s.slice(i,i+2),16)/255);
  }
  function modeOf(motif){
    const s=String(motif ?? '').toLowerCase();
    if(/digital|network|future|intelligence|smart|data|디지털|스마트|데이터|지능/.test(s))return 4;
    if(/container|port|grid|industrial|terminal|standard|컨테이너|항만|물류|산업/.test(s))return 3;
    if(/steam|liner|deco|jet|company|corporate|증기|여객|선사|회사/.test(s))return 2;
    if(/sail|trade|explor|commerce|compass|chart|atlas|world|범선|교역|항로|탐험/.test(s))return 1;
    if(/columns|pillar|civilization|기둥/.test(s))return 5;
    if(/prints|poster|advert|포스터/.test(s))return 6;
    return 0;
  }
  function geometry(z,mode,focus,ink,accent,seconds,lines,faces){
    const light=focus ? .78 : .27;
    const side=mixRgb(ink,accent,.45);
    const ripple=focus ? .87+.13*Math.sin(seconds*1.61) : .55;
    const p=(x,y,d=0)=>[x,y,z+d];
    function seg(a,b,alpha=light,tint=accent){lines.push(...a,...tint,alpha,...b,...tint,alpha);}
    function chain(path,alpha=light,tint=accent){
      for(let i=1;i<path.length;i++)seg(path[i-1],path[i],alpha,tint);
    }
    function polygon(path,alpha=.025,tint=ink){
      for(let i=2;i<path.length;i++)faces.push(...path[0],...tint,alpha,...path[i-1],...tint,alpha,...path[i],...tint,alpha);
    }
    function ellipse(rx,rz,height,depth,alpha){
      const ring=[];
      for(let i=0;i<=48;i++){
        const a=i/48*2*PI;
        ring.push(p(Math.cos(a)*rx,height,depth+Math.sin(a)*rz));
      }
      chain(ring,alpha);
    }
    // Floating navigation lamps and a low reflection ring establish scale against the sea.
    ellipse(5.65,2.8,.17,0,light*.26);
    ellipse(4.65,2,.18,0,light*.20);
    for(const sign of [-1,1]){
      const x=sign*5.12;
      seg(p(x,.2,-1.38),p(x,.26,1.38),light*.39,side);
      seg(p(x,.32),p(x,2.1),light*.42);
      chain([p(x-.2,1.68),p(x,2.18),p(x+.2,1.68)],light*.57);
      seg(p(x,-.2,.8),p(x,-2.2,.8),light*.17* ripple);
      polygon([p(x-.27,1.52),p(x+.27,1.52),p(x+.40,.4),p(x-.4,.4)],.072*light,accent);
    }
    const width=4.22;
    let profile;
    if(mode===0)profile=[[-width,0],[-width,4.28],[-2.75,5.74],[0,6.35],[2.75,5.74],[width,4.28],[width,0]];
    if(mode===1)profile=[[-width,0],[-width,3.75],[-3.32,5.35],[-1.50,6.55],[0,6.82],[1.5,6.55],[3.32,5.35],[width,3.75],[width,0]];
    if(mode===2)profile=[[-width,0],[-width,4.58],[-3.1,4.58],[-3.1,5.56],[-1.89,5.56],[-1.89,6.52],[1.89,6.52],[1.89,5.56],[3.1,5.56],[3.1,4.58],[width,4.58],[width,0]];
    if(mode===3)profile=[[-width,0],[-width,5.82],[width,5.82],[width,0]];
    if(mode===5)profile=[[-width,0],[-width,5.28],[-width-.32,5.28],[0,6.62],[width+.32,5.28],[width,5.28],[width,0]];
    if(mode===6)profile=[[-width,0],[-width,6.14],[-3.74,6.56],[3.74,6.56],[width,6.14],[width,0]];
    if(mode===4)profile=[[-width,0],[-width,4.38],[-3.12,5.65],[-1.66,6.43],[1.66,6.43],[3.12,5.65],[width,4.38],[width,0]];
    const front=profile.map(([x,y])=>p(x,y));
    const mid=profile.map(([x,y])=>p(x*.95,y*.93,.34));
    const back=profile.map(([x,y])=>p(x*.96,y*.94,1.04));
    chain(front,light*ripple);
    chain(mid,light*.39,side);
    chain(back,light*.31,side);
    for(let i=0;i<front.length;i++){
      seg(front[i],back[i],light*.31,side);
      if(i)polygon([front[i-1],front[i],back[i],back[i-1]],light*.12,side);
    }
    const top=mode===3?5.82: mode===1?6.82:6.48;
    for(const sign of [-1,1]){
      for(let j=1;j<=4;j++){
        const y=.5+j*.77;
        chain([p(sign*width,y),p(sign*(width-.82),y+.28,.06),p(sign*width,y+.56,.05)],light*.28,ink);
      }
    }
    if(mode===0 || mode===1){
      const cardinal=mode===0?4:8;
      for(let i=0;i<cardinal;i++){
        const a=i/cardinal*PI*2;
        const x=Math.cos(a), y=Math.sin(a);
        seg(p(x*.34,top-.76+y*.34),p(x*.56,top-.76+y*.56),light*.55,accent);
      }
      chain([p(-.28,top-.76),p(0,top-.37),p(.28,top-.76),p(0,top-1.15),p(-.28,top-.76)],light*.66);
    } else if(mode===2){
      seg(p(-1.55,top-.33),p(1.55,top-.33),light*.80);
      seg(p(-2.83,top-1.42),p(2.83,top-1.42),light*.48,side);
    }else if(mode===3){
      for(let j=-3;j<=3;j++)chain([p(j,top-.12),p(j+.35,top-.66),p(j+.7,top-.12)],light*.48);
    }else if(mode===5){
      seg(p(-4.55,5.23),p(4.55,5.23),light*.67);
      for(const x of [-3.40,3.40])seg(p(x,.22),p(x,5.1),light*.58,side);
    }else if(mode===6){
      chain([p(-3.6,5.36),p(-3.6,5.93),p(3.6,5.93),p(3.6,5.36)],light*.63,side);
      for(const sign of [-1,1])seg(p(sign*2.76,5.39),p(sign*3.66,4.55),light*.58);
    }else{
      const beat=.5+.5*Math.sin(seconds*1.6);
      for(let j=-4;j<=4;j++)if(j!==0)seg(p(j*.55,top-.4),p(j*.55+.18,top-.4),light*(.36+beat*.45));
      chain([p(-.52,top-.4),p(0,top+.08),p(.52,top-.4),p(0,top-.87),p(-.52,top-.4)],light*.74);
    }
  }
  function mixRgb(a,b,t){return a.map((r,j)=>r*(1-t)+b[j]*t);}
  function create(canvas){
    if(!canvas || !canvas.getContext)return null;
    let gl;
    try{
      gl=canvas.getContext('webgl',{alpha:false,depth:false,stencil:false,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:false});
    }catch{return null;}
    if(!gl)return null;
    let sky,gate,quad,mesh;
    try{
      sky=program(gl,VS_SKY,FS_SKY);gate=program(gl,VS_GATE,FS_GATE);
      quad=gl.createBuffer();mesh=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    }catch(error){
      if(sky)gl.deleteProgram(sky);if(gate)gl.deleteProgram(gate);
      if(quad)gl.deleteBuffer(quad);if(mesh)gl.deleteBuffer(mesh);
      console.warn('Voyage WebGL unavailable:',error.message);
      return null;
    }
    const slots=(p,attrs,uniforms)=>({
      a:Object.fromEntries(attrs.map(s=>[s,gl.getAttribLocation(p,s)])),
      u:Object.fromEntries(uniforms.map(s=>[s,gl.getUniformLocation(p,s)]))
    });
    const skySlots=slots(sky,['point'],['uInk','uAccent','uSky','uCamera','uView']);
    const gateSlots=slots(gate,['point','vertexColor'],['uCamera','uAspect']);
    const glViewportLimit=gl.getParameter(gl.MAX_VIEWPORT_DIMS) || [2048,2048];
    let coordinates=[],lost=false,disposed=false;
    const loss=()=>{lost=true;};
    canvas.addEventListener('webglcontextlost',loss);
    function render({position,pitch,time,era={},count,reducedMotion}={}){
      if(disposed||lost||gl.isContextLost())return false;
      const max=clamp(Math.floor(number(count,0)),0,100);
      const pos=clamp(number(position,0),0,Math.max(0,max-1));
      const look=-.087+clamp(number(pitch,0),-1,1)*.22;
      const phase=reducedMotion?0:((number(time,0)/1000)%1000);
      const pixelSize=canvas.getBoundingClientRect();
      const w=Math.max(1,Math.round(pixelSize.width)), h=Math.max(1,Math.round(pixelSize.height));
      const density=Math.min(1.5,window.devicePixelRatio || 1,glViewportLimit[0]/w,glViewportLimit[1]/h,Math.sqrt(1600000/(w*h)));
      const rw=Math.max(1,Math.round(w*density)),rh=Math.max(1,Math.round(h*density));
      if(canvas.width!==rw)canvas.width=rw;if(canvas.height!==rh)canvas.height=rh;
      gl.viewport(0,0,rw,rh);
      const eye=3.38+(reducedMotion?0:Math.sin(phase*.66)*.11);
      const z=pos*STEP-23;
      const s=Math.sin(look),c=Math.cos(look),aspect=w/h;
      const currentEra=era ?? {};
      const ink=rgb(currentEra.color,[.19,.45,.62]),accent=rgb(currentEra.accent,[.55,.83,.93]),skyTone=rgb(currentEra.sky,[.09,.17,.27]);
      const mode=modeOf(currentEra.motif);
      gl.disable(gl.BLEND);
      gl.useProgram(sky);
      gl.bindBuffer(gl.ARRAY_BUFFER,quad);
      gl.enableVertexAttribArray(skySlots.a.point);gl.vertexAttribPointer(skySlots.a.point,2,gl.FLOAT,false,0,0);
      gl.uniform3fv(skySlots.u.uInk,ink);gl.uniform3fv(skySlots.u.uAccent,accent);gl.uniform3fv(skySlots.u.uSky,skyTone);
      gl.uniform4f(skySlots.u.uCamera,eye,s,c,z);gl.uniform4f(skySlots.u.uView,aspect,phase,mode===5?0:mode===6?2:mode,Math.max(.2,density));
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      gl.disableVertexAttribArray(skySlots.a.point);
      const lines=[],faces=[];
      const focusIndex=Math.round(pos);
      coordinates=Array.from({length:max},(_,index)=>{
        const dz=index*STEP-z, dy=4.4-eye;
        const depth=dy*s+dz*c;
        const ndcY=(dy*c-dz*s)*FOCAL/Math.max(.01,depth);
        const visible=depth>2.6&&depth<150&&Math.abs(ndcY)<1.18;
        if(visible)geometry(index*STEP,mode,index===focusIndex,ink,accent,phase,lines,faces);
        return {index,x:w/2,y:h*(1-ndcY)/2,depth,visible};
      });
      if(lines.length){
        gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
        gl.useProgram(gate);gl.bindBuffer(gl.ARRAY_BUFFER,mesh);
        gl.enableVertexAttribArray(gateSlots.a.point);gl.enableVertexAttribArray(gateSlots.a.vertexColor);
        gl.vertexAttribPointer(gateSlots.a.point,3,gl.FLOAT,false,28,0);
        gl.vertexAttribPointer(gateSlots.a.vertexColor,4,gl.FLOAT,false,28,12);
        gl.uniform4f(gateSlots.u.uCamera,eye,s,c,z);gl.uniform1f(gateSlots.u.uAspect,aspect);
        if(faces.length){gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(faces),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,faces.length/7);}
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(lines),gl.DYNAMIC_DRAW);gl.drawArrays(gl.LINES,0,lines.length/7);
        gl.disableVertexAttribArray(gateSlots.a.point);gl.disableVertexAttribArray(gateSlots.a.vertexColor);
      }
      return true;
    }
    function destroy(){
      if(disposed)return;
      disposed=true;canvas.removeEventListener('webglcontextlost',loss);
      gl.deleteProgram(sky);gl.deleteProgram(gate);gl.deleteBuffer(quad);gl.deleteBuffer(mesh);
      coordinates=[];
    }
    return {render,destroy,getGateCoordinates:()=>coordinates.map(c=>({...c}))};
  }
  window.VoyageScene={create};
})();
