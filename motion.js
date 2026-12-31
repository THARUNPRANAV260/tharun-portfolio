/* Original procedural cinematic environments. No external artwork, source-site code,
   textures, video, or audio. Every scene is rendered from simple 3D geometry and light. */
(() => {
  'use strict';
  const canvas = document.getElementById('world');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', {alpha:false});
  if (!ctx) return;
  const navSections = [...document.querySelectorAll('[data-world]')];
  const B = document.createElement('canvas');
  const bctx = B.getContext('2d');
  const TAU = Math.PI * 2, clamp = (x,a=0,b=1)=>Math.max(a,Math.min(x,b));
  const lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t), fract=x=>x-Math.floor(x);
  const rand=(i,k=0)=>fract(Math.sin(i*78.125+k*32.749+13.16)*43758.545);
  let W=0,H=0,D=1, R=0, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf=0,lastT=0, dirty=true, pointerX=.5,pointerY=.5,targetX=.5,targetY=.5, forced=null,sharedChapter=null,busy=false,transitionReveal=false;
  let initial=performance.now(), sceneTimes={}, titlePoints=null,glyphOrigins=null,activeWorldKey=null,dissolveStart=-1;
  const colors = {paper:['#0c1825','#304450'],portal:['#0a121e','#183245'],about:['#101b2a','#2e415d'],dna:['#101a2c','#33486a'],skeleton:['#0b182c','#34466d'],silver:['#101b2d','#3b4f6e'],green:['#101e32','#37536a'],cloud:['#182b39','#536b72']};
  const mobile=()=>W<900;
  // A shared, damped camera transform. Geometry and DOM orbit anchors use
  // exactly these same coordinates (no separate parallax approximations).
  const px=()=>reduced?0:pointerX-.5,py=()=>reduced?0:pointerY-.5;
  function getParallaxState(){return {x:pointerX,y:pointerY,moving:!reduced&&(Math.abs(pointerX-targetX)+Math.abs(pointerY-targetY)>.001)}}
  function emitParallax(){if(typeof window.dispatchEvent==='function'&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('cinematicparallax',{detail:getParallaxState()}));else if(typeof window.dispatchEvent==='function'&&typeof Event==='function')window.dispatchEvent(new Event('cinematicparallax'))}
  function dampPointer(dt){
    if(reduced)return false;const oldX=pointerX,oldY=pointerY,k=1-Math.exp(-Math.min(65,Math.max(1,dt))/118);
    pointerX=lerp(pointerX,targetX,k);pointerY=lerp(pointerY,targetY,k);
    if(Math.abs(pointerX-targetX)<.0007)pointerX=targetX;if(Math.abs(pointerY-targetY)<.0007)pointerY=targetY;
    return oldX!==pointerX||oldY!==pointerY;
  }
  function resetPointer(){targetX=targetY=.5;dirty=true;request()}
  function size(){
    W=innerWidth; H=innerHeight; R=Math.min(W,H);
    const modest=W<900||(typeof navigator!=='undefined'&&navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=4);
    // The background is decorative, independent of crisp DOM text. A
    // strict pixel budget avoids multiplying fill-rate on Retina/4K.
    D=Math.min(devicePixelRatio||1,modest?1:1.35,Math.sqrt((modest?7e5:1.6e6)/Math.max(1,W*H)));
    for(const d of [canvas,B]) {d.width=Math.round(W*D); d.height=Math.round(H*D);}
    titlePoints=null;glyphOrigins=null;activeWorldKey=null;dissolveStart=-1;dirty=true;
    request();
  }
  function reset(g){g.setTransform(D,0,0,D,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.lineCap='round';g.lineJoin='round'}
  function radial(g,x,y,r,stops){const q=g.createRadialGradient(x,y,0,x,y,r);for(const [p,c] of stops)q.addColorStop(p,c);return q}
  function bg(g,name,t){if(name==='paper'){
    const q=g.createLinearGradient(0,H*.10,W,H*.85);q.addColorStop(0,'#172a44');q.addColorStop(.32,'#455d88');q.addColorStop(.66,'#83b3ce');q.addColorStop(1,'#b9afe3');g.fillStyle=q;g.fillRect(0,0,W,H);
    g.fillStyle=radial(g,W*.80+px()*R*.06,H*.38+py()*R*.04,R*.80,[[0,'#c2e8e55c'],[.54,'#b1d5ef23'],[1,'#bcd4f000']]);g.fillRect(0,0,W,H);return;}
    if(name==='dna'){const grad=g.createLinearGradient(0,0,W,H);grad.addColorStop(0,'#0d131f');grad.addColorStop(.47,'#141d30');grad.addColorStop(1,'#0d1b29');g.fillStyle=grad;g.fillRect(0,0,W,H);g.fillStyle=radial(g,W*.72+px()*R*.05,H*.49+py()*R*.03,R*.82,[[0,'#536baf38'],[.55,'#263b6516'],[1,'#1a2a4400']]);g.fillRect(0,0,W,H);g.fillStyle=radial(g,W*.83,H*.28,R*.66,[[0,'#6378b82c'],[.48,'#546ea319'],[1,'#514e9800']]);g.fillRect(0,0,W,H);return;}
    const c=colors[name]||colors.paper; const q=g.createLinearGradient(0,0,W,H);q.addColorStop(0,c[0]);q.addColorStop(.7,c[0]);q.addColorStop(1,c[1]);g.fillStyle=q;g.fillRect(0,0,W,H);
    const x=W*(mobile()?.55:.74)+px()*R*.052,y=H*.46+py()*R*.044;
    g.fillStyle=radial(g,x,y,R*.91,[[0,c[1]+'99'],[.62,c[0]+'35'],[1,c[0]+'00']]);g.fillRect(0,0,W,H);
    for(let i=0;i<125;i++){let z=.22+rand(i,3)*.78,x=fract(rand(i,7)+px()*R*.045*z/W)*W,y=fract(rand(i,9)+py()*R*.035*z/H)*H; let a=.075+rand(i,5)*.23;g.fillStyle='rgba(228,235,232,'+a+')';g.beginPath();g.arc(x,y,.35+rand(i,10)*.75,0,TAU);g.fill();}
  }
  function P(x,y,z,cx=W*.73,cy=H*.47,f=R*1.1){const scale=f/(f+z),dx=px()*R*.058,dy=py()*R*.047;return {x:cx+(x+dx)*scale,y:cy+(y+dy)*scale,s:scale,z}}
  function path(g,pts,fill,stroke=null,w=1){g.beginPath();for(let i=0;i<pts.length;i++)i?g.lineTo(pts[i].x,pts[i].y):g.moveTo(pts[i].x,pts[i].y);g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
  function line(g,pts,col,w=1){g.beginPath();for(let i=0;i<pts.length;i++)i?g.lineTo(pts[i].x,pts[i].y):g.moveTo(pts[i].x,pts[i].y);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
  function glow(g,x,y,r,color,opacity=1){if(r<=0)return;g.save();g.globalAlpha=opacity;g.fillStyle=radial(g,x,y,r,[[0,color],[1,color.slice(0,7)+'00']]);g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.restore()}
  function sampleTitle(){
    const title=document.querySelector('#home h1');
    if(!title)return [];
    const r=title.getBoundingClientRect(),st=getComputedStyle(title),width=title.offsetWidth||r.width,height=title.offsetHeight||r.height;
    const left=r.left+(r.width-width)*.5,top=r.top+(r.height-height)*.5;
    const cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil(width));cv.height=Math.max(1,Math.ceil(height));
    const ctx=cv.getContext('2d',{willReadFrequently:true});if(!ctx)return[];
    const fs=parseFloat(st.fontSize),lh=parseFloat(st.lineHeight)||fs*.79,span=typeof title.querySelector==='function'?title.querySelector('span'):null;
    const second=span?getComputedStyle(span):{...st,fontSize:String(fs*.72),lineHeight:String(lh*.72)},sr=span?span.getBoundingClientRect():null;
    const sx=r.width/Math.max(1,width)||1,sy=r.height/Math.max(1,height)||1;
    const first=(title.firstChild?.textContent||'THARUN').trim(),last=(span?.textContent||'PRANAV S R').trim();
    ctx.fillStyle='#fff';ctx.textBaseline='alphabetic';
    // Each DOM line can have its own font size, spacing and position.
    // Undo the early CSS scale so glyph aircraft converge on final text.
    function word(value,style,x,y){
      const size=parseFloat(style.fontSize)||fs,lineHeight=parseFloat(style.lineHeight)||size*.79,spacing=parseFloat(style.letterSpacing)||0;
      ctx.font=(style.fontWeight||st.fontWeight||'800')+' '+size+'px '+(style.fontFamily||st.fontFamily||'Arial');
      const m=ctx.measureText(value),a=m.fontBoundingBoxAscent||size*.84,d=m.fontBoundingBoxDescent||size*.20,baseline=y+(lineHeight-a-d)*.5+a;
      for(const ch of value){ctx.fillText(ch,x,baseline);x+=ctx.measureText(ch).width+spacing}
    }
    word(first,st,0,0);word(last,second,sr?(sr.left-r.left)/sx:0,sr?(sr.top-r.top)/sy:lh);
    const data=ctx.getImageData(0,0,cv.width,cv.height).data, pts=[];
    const step=Math.max(5,Math.floor(fs*.061));
    for(let y=0;y<cv.height;y+=step)for(let x=0;x<cv.width;x+=step)if(data[(y*cv.width+x)*4+3]>100)pts.push({x:left+x,y:top+y});
    const max=mobile()?250:460;if(pts.length<=max)return pts;
    return Array.from({length:max},(_,i)=>pts[Math.min(pts.length-1,Math.floor(i*pts.length/max))]);
  }
  const aircraftColors=[['#fff2c3','#e9ba68'],['#ffb59e','#df6d91'],['#b3f1ee','#50bdcc'],['#cab3ff','#8e77ce'],['#c5e6ff','#70a8dd'],['#ffe1a5','#e5a35c'],['#b6e7d5','#69baa7']];
  function paperAircraft(g,o,size,heading,alpha=1){
    if(size<.65||alpha<.025||o.x<-size*2||o.x>W+size*2||o.y<-size*2||o.y>H+size*2)return;
    g.save();g.globalAlpha=alpha;g.translate(o.x,o.y);g.rotate(heading);
    // The long sharp nose/central keel and the two broad swept wings read
    // as a folded aircraft even at distance, not a generic confetti triangle.
    const s=size,flap=o.flap??1,sweep=(1-flap)*s*.19,n={x:s*.98,y:0},back={x:-s*.64,y:0},u={x:-s*.71-sweep,y:-s*.57*flap},d={x:-s*.71-sweep,y:s*.57*flap},keel={x:-s*.28,y:0};
    // No per-aircraft blurred shadow: depth-sorted overlapping wings and
    // brighter/darker paper facets create volume with much lower cost.
    const colors=aircraftColors[(o.color||0)%aircraftColors.length];
    path(g,[n,u,back,keel],colors[0]);
    path(g,[n,keel,back,d],colors[1]);
    if(s>6){
      g.shadowBlur=0;g.shadowOffsetY=0;
      path(g,[n,{x:-s*.30,y:s*.045},d],colors[0]+'a0');
      line(g,[n,back],'#ffffecb8',Math.min(1.1,s*.045));if(s>15)line(g,[u,keel],'#d3c7ac85',.60);
    }
    g.restore()
  }
  function flightGeometry(local=8){
    const finalX=mobile()?.72:.77,finalY=mobile()?.36:.46;
    // A continuous camera dolly/orbit: initially centre stage, descend and
    // recede to the right, then fly back toward the final hero composition.
    // Catmull-Rom tangents keep the camera moving smoothly through the beats.
    const keys=[[0,.47,.43,.84],[.50,.37,.31,.95],[1.00,.64,.64,.72],[1.55,.84,.39,.48],[2.35,finalX,finalY,1]];
    if(reduced||local>=2.35)return {cx:W*finalX+px()*R*.044,cy:H*finalY+py()*R*.032,r:R*(mobile()?.23:.30),f:R*.99};
    let i=0;while(i<keys.length-2&&local>keys[i+1][0])i++;
    const a=keys[Math.max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[Math.min(keys.length-1,i+2)],u=clamp((local-b[0])/(c[0]-b[0])),u2=u*u,u3=u2*u;
    const s=k=>{const v0=i===0?0:(c[k]-a[k])/(c[0]-a[0])*(c[0]-b[0]),v1=i===keys.length-2?0:(d[k]-b[k])/(d[0]-b[0])*(c[0]-b[0]);return (2*u3-3*u2+1)*b[k]+(u3-2*u2+u)*v0+(-2*u3+3*u2)*c[k]+(u3-u2)*v1};
    return {cx:W*s(1)+px()*R*.044,cy:H*s(2)+py()*R*.032,r:R*(mobile()?.23:.30)*s(3),f:R*.99};
  }
  function orbitAircraft(i,time,local,settled=false){
    const m=flightGeometry(local),group=i%4,k=Math.floor(i/4),large=i<8,angle0=group*1.57;
    // Four neighboring orbital ribbons have different planes and launch
    // intervals. Each flock curls around the actual rotating polyhedron.
    const a=angle0+k*.124+(rand(i,7)-.5)*.11+time*(.51+group*.055)+(large?i*.54:0);
    const tilt=[1.12,.77,1.85,2.30][group],roll=[-.55,.48,.96,-.91][group],scale=settled?1:smooth(clamp((local+.24-rand(i,2)*.48)/1.30));
    let radius=m.r*(.80+.22*scale+.17*rand(i,4)+.16*(group%2)+.18*scale),ext=large?(.21+.26*Math.sin(a*.50+i*.44)**2)*m.r*scale:0;
    radius+=ext;
    const c=Math.cos(a),sn=Math.sin(a),x=c*radius,y=sn*radius*Math.cos(tilt),z=sn*radius*Math.sin(tilt);
    const jitter=(rand(i,13)-.5)*m.r*.13;
    const vx=x*Math.cos(roll)-y*Math.sin(roll)+jitter,vy=x*Math.sin(roll)+y*Math.cos(roll)+jitter*.45;
    const o=P(vx,vy,z,m.cx,m.cy,m.f);
    const dx=(-sn*Math.cos(roll)-c*Math.cos(tilt)*Math.sin(roll)),dy=(-sn*Math.sin(roll)+c*Math.cos(tilt)*Math.cos(roll));
    let nominal=R*(.010+.012*rand(i,8));
    if(large)nominal=R*(settled?.026+.018*rand(i,8):.055+.046*rand(i,8));
    const size=Math.min(R*.135,nominal*o.s*(m.r/(R*(mobile()?.23:.30)))*(mobile()?.86:1)),heading=Math.atan2(dy,dx)+.12*Math.sin(a*.8+i);
    const flap=.25+.75*(.5+.5*Math.sin(time*9.4+i*.73+group*.41));
    return {...o,size,heading,flap,trail:size*(settled?1.05:1.75),color:i%aircraftColors.length,alpha:(.54+.42*rand(i,6))*(settled?1:scale)};
  }
  function orbitalFlock(time,local,settled=false,opacity=1){
    const low=mobile()||(typeof navigator!=='undefined'&&navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=4),count=low?86:152,planes=[];
    for(let i=0;i<count;i++){
      const o=orbitAircraft(i,time,local,settled);
      if(settled){const safe=smooth(clamp((o.x-W*.47)/(W*.14)));o.alpha*=safe}
      o.alpha*=opacity;planes.push(o)
    }return planes;
  }
  function drawPlaneCollection(g,planes){
    // Batch small folded wings in a handful of paths instead of hundreds
    // of per-object canvas state changes. Large hero aircraft still get
    // individually depth-sorted, sharp 3-D folded facets.
    const sizes=planes.filter(o=>o.alpha>.025&&o.size>.65&&o.x>-o.size*2&&o.x<W+o.size*2&&o.y>-o.size*2&&o.y<H+o.size*2);
    drawAirTrails(g,sizes);
    const tiny=sizes.filter(o=>o.size<=19),big=sizes.filter(o=>o.size>19).sort((a,b)=>(b.z||0)-(a.z||0));
    const top=[[.98,0],[-.71,-.57],[-.64,0],[-.28,0]],bottom=[[.98,0],[-.28,0],[-.64,0],[-.71,.57]],groups=Array.from({length:aircraftColors.length*3},()=>[]);
    for(const o of tiny)groups[(Math.min(2,Math.floor(o.alpha*3))*aircraftColors.length)+(o.color||0)%aircraftColors.length].push(o);
    g.save();
    for(let k=0;k<3;k++)for(let c=0;c<aircraftColors.length;c++)for(let wing=0;wing<2;wing++){
      const group=groups[k*aircraftColors.length+c];if(!group.length)continue;
      g.beginPath();const shape=wing?bottom:top;
      for(const o of group){const co=Math.cos(o.heading)*o.size,si=Math.sin(o.heading)*o.size,flap=o.flap??1;
        for(let j=0;j<shape.length;j++){const xy=shape[j],tip=Math.abs(xy[1])>.4,sweep=tip?(1-flap)*.19:0,a=xy[0]-sweep,b=xy[1]*flap,x=o.x+a*co-b*si,y=o.y+a*si+b*co;if(j===0)g.moveTo(x,y);else g.lineTo(x,y)}g.closePath();
      }
      g.globalAlpha=(k+.67)/3;g.fillStyle=aircraftColors[c][wing];g.fill()
    }g.restore();
    for(const o of big)paperAircraft(g,o,o.size,o.heading,o.alpha);
  }
  function drawAirTrails(g,planes){
    if(reduced)return;
    // One stroke path per broad color family; no blur filters or
    // per-particle canvas state changes. Trails taper into airy curves.
    g.save();g.lineCap='round';
    const colors=['#e4f3ff','#f6d7e6','#d9eaff'];
    for(let k=0;k<3;k++){
      g.beginPath();
      for(const o of planes){
        if(!o.trail||o.trail<2||o.alpha<.24||(o.color||0)%3!==k)continue;
        const co=Math.cos(o.heading),si=Math.sin(o.heading),tail=o.size*.69,len=o.trail,b=o.straight?0:len*.13;
        const x=o.x-co*tail,y=o.y-si*tail;
        g.moveTo(x,y);g.quadraticCurveTo(x-co*len*.42-si*b,y-si*len*.42+co*b,x-co*len-si*b*.78,y-si*len+co*b*.78);
      }
      g.strokeStyle=colors[k];g.globalAlpha=.30;g.lineWidth=Math.max(.55,R*.00085);g.stroke();
    }
    g.restore();
  }
  function drawFlock(g,planes,front){drawPlaneCollection(g,planes.filter(o=>(o.z<=0)===front))}
  // A folded cyan/lavender paper globe. Geography is abstract procedural
  // patterning, not a copied world map. Real 3-D triangulated sphere with
  // creased reflective faces and original orbiting cream paper flock.
  let globeMeshCache;
  function globeMesh(){
    const cheap=mobile()||(typeof navigator!=='undefined'&&navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=4),rows=cheap?9:12,cols=cheap?15:21,key=rows+':'+cols;
    if(globeMeshCache?.key===key)return globeMeshCache;
    const verts=[],faces=[];
    for(let a=0;a<=rows;a++){
      for(let b=0;b<cols;b++){
        const v=a*cols+b,polar=a===0||a===rows,t=a/rows*Math.PI+(polar?0:(rand(v,21)-.5)*.086),p=b/cols*TAU+(polar?0:(rand(v,71)-.5)*.13),perturb=polar?1:.975+.049*rand(v,43);
        verts.push({x:Math.sin(t)*Math.cos(p)*perturb,y:Math.cos(t)*perturb,z:Math.sin(t)*Math.sin(p)*perturb});
      }
    }
    for(let a=0;a<rows;a++)for(let b=0;b<cols;b++){
      const c=a*cols+b,d=a*cols+(b+1)%cols,e=(a+1)*cols+b,f=(a+1)*cols+(b+1)%cols;
      if(a>0)faces.push([c,d,e]);if(a<rows-1)faces.push([d,f,e]);
    }
    globeMeshCache={key,verts,faces};return globeMeshCache;
  }
  function paperGlobe(g,t,local,p){
    const mesh=globeMesh(),m=flightGeometry(local),cx=m.cx,cy=m.cy,r=m.r;
    const yaw=(reduced?.85:t*.13+.28+px()*.42),pitch=.23+py()*.36,cY=Math.cos(yaw),sY=Math.sin(yaw),cP=Math.cos(pitch),sP=Math.sin(pitch);
    const rot=mesh.verts.map(v=>{const x=v.x*cY-v.z*sY,z=v.x*sY+v.z*cY,y=v.y*cP-z*sP;return {x,y,z:v.y*sP+z*cP}});
    const proj=rot.map(v=>P(v.x*r,v.y*r,v.z*r,cx,cy,R*.99)),faces=[];
    for(let i=0;i<mesh.faces.length;i++){
      const f=mesh.faces[i],a=rot[f[0]],b=rot[f[1]],c=rot[f[2]],z=(a.z+b.z+c.z)/3;if(z>.28)continue;
      const u={x:(a.x+b.x+c.x)/3,y:(a.y+b.y+c.y)/3,z},m0=mesh.verts[f[0]],m1=mesh.verts[f[1]],m2=mesh.verts[f[2]];
      const mx=(m0.x+m1.x+m2.x)/3,my=(m0.y+m1.y+m2.y)/3,mz=(m0.z+m1.z+m2.z)/3;
      const patch=Math.sin(mx*4.7+mz*2.6)+Math.cos(my*5.2-mz*4.1)+Math.sin((mx-my)*4.2)*.63;
      // Facet normal: cross product gives slightly different directional
      // lights for adjacent folds, preserving a convincingly solid globe.
      const ab={x:b.x-a.x,y:b.y-a.y,z:b.z-a.z},ac={x:c.x-a.x,y:c.y-a.y,z:c.z-a.z},nx=ab.y*ac.z-ab.z*ac.y,ny=ab.z*ac.x-ab.x*ac.z,nz=ab.x*ac.y-ab.y*ac.x;
      const norm=Math.hypot(nx,ny,nz)||1,orient=(nx*u.x+ny*u.y+nz*u.z)<0?-1:1,lit=clamp(.53+.42*(nx*-.48+ny*-.65+nz*-.58)*orient/norm,.21,1);
      const palette=patch>.38?[90,184,194]:patch<-.95?[140,148,203]:[102,143,191],c0=rand(i,5)*.13-.045;
      const col=palette.map((v,k)=>Math.round(clamp(v*(.70+lit*.41+c0)+(k===2?7:0),0,255)));faces.push({f,z,col,lit,patch});
    }
    faces.sort((a,b)=>b.z-a.z);
    g.save();g.globalAlpha=mobile()?.62:.96;
    glow(g,cx,cy,r*1.36,'#8edce565',.61);
    // A soft base sphere fills the tiny edge seams of the projected mesh.
    g.fillStyle=radial(g,cx-r*.28,cy-r*.32,r*1.83,[[0,'#b0dce4'],[.48,'#6f97bc'],[1,'#667bad']]);g.beginPath();g.arc(cx,cy,r*.96,0,TAU);g.fill();
    for(const q of faces){const col='rgb('+q.col.join(',')+')',pts=q.f.map(k=>proj[k]);path(g,pts,col,col,.62);
      if(q.patch>.72&&q.z<-.03){const lift=1.025+.025*rand(q.f[0],51),raised=q.f.map(k=>{const v=rot[k];return P(v.x*r*lift,v.y*r*lift,v.z*r*lift,cx,cy,R*.99)}),pale='rgb('+q.col.map(v=>Math.min(255,Math.round(v*1.055+5))).join(',')+')';path(g,[pts[0],pts[1],raised[1],raised[0]],'#659eb67c');path(g,raised,pale,pale,.45);if(q.lit>.62)line(g,[raised[0],raised[1]],'#c0e8e860',.7)}
      else if(q.patch>.50&&q.lit>.64&&q.z<-.05)line(g,[pts[0],pts[1]],'#b3e9e845',.55);
    }g.restore();
  }
  function paper(g,t,p,local){
    // 0–2.35s: spinning globe travels through space with its folded flock.
    // 2.45–4.10s: once settled, aircraft stream directly into the title.
    // 4.10–4.80s: glyph planes fade into the accessible HTML title. Orbiting
    // swarms then continue visibly around the globe in the background.
    const orbitEnd=2.45,formEnd=4.10,end=4.80;
    if(reduced){paperGlobe(g,t,local,p);return;}
    if(local>=end){
      const planes=orbitalFlock(t,local,true,1);drawFlock(g,planes,false);paperGlobe(g,t,local,p);drawFlock(g,planes,true);return;
    }
    if(!titlePoints)titlePoints=sampleTitle();
    const q=clamp((local-orbitEnd)/(formEnd-orbitEnd)),gath=smooth(q),fade=1-smooth(clamp((local-formEnd)/(end-formEnd)));
    const before=orbitalFlock(local,local,false,(1-smooth(clamp((q-.04)/.90)))*fade);
    drawFlock(g,before,false);paperGlobe(g,t,local,p);drawFlock(g,before,true);
    if(local>=orbitEnd-.15&&scrollY<H*.3){
      const show=smooth(clamp((local-orbitEnd+.15)/.28));
      const n=titlePoints.length,glyphPlanes=[];
      // Source positions are fixed at their individual launch frame;
      // calculate once, not 460 trigonometric orbital projections/frame.
      if(!glyphOrigins||glyphOrigins.length!==n)glyphOrigins=titlePoints.map((_,i)=>{const launch=orbitEnd+.22*rand(i,29);return orbitAircraft(i%152,launch,launch,false)});
      // These folded aircraft travel from the globe itself toward one
      // sampled title point each; routes bend individually and never gather
      // into a geometric intermediate object. Larger planes shrink as their
      // wings settle into the lettering strokes.
      for(let i=0;i<n;i++){
        const target=titlePoints[i],delay=.22*rand(i,29),launch=orbitEnd+delay,u=smooth(clamp((local-launch)/(formEnd-launch))),o=glyphOrigins[i];
        const bow=(1-u)*Math.sin(Math.PI*u),side=i%2?1:-1,arc=R*(.075+.10*rand(i,19));
        const x=lerp(o.x,target.x,u)+side*arc*.36*bow,y=lerp(o.y,target.y,u)-arc*bow;
        const size=lerp(Math.max(4.5,Math.min(o.size*.70,R*.040)),3.8+rand(i,3)*2.5,u),heading=lerp(o.heading,Math.atan2(target.y-o.y,target.x-o.x),Math.min(u*.95,1));
        const alpha=show*fade*(.72+.28*rand(i,2));
        const flap=lerp(.25+.75*(.5+.5*Math.sin(local*9.4+i*.73)),.92,u);
        glyphPlanes.push({x,y,size,heading,alpha,z:0,flap,trail:u<.72?size*1.3*(1-u):0,color:i%aircraftColors.length});
      }drawPlaneCollection(g,glyphPlanes);
    }
    // The settled flock visibly resumes before the textual reveal ends.
    if(local>3.85){const planes=orbitalFlock(t,local,true,smooth(clamp((local-3.85)/.76))*.94);drawFlock(g,planes,false);drawFlock(g,planes,true)}
  }
  // The new portal is visually built only from colorful folded aircraft.
  // No solid torus, mechanical ring, prior WebGL frame, or metal fragments.
  function portal(g,t,p,travel=0){
    document.documentElement.dataset.portalRenderer="aircraft-aperture";
    const q=clamp(p),cx=W*.5+px()*R*.035,cy=H*.5+py()*R*.028,low=mobile()||(typeof navigator!=='undefined'&&navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=4);
    const sky=g.createLinearGradient(0,0,W,H);sky.addColorStop(0,'#233953');sky.addColorStop(.40,'#536e98');sky.addColorStop(.76,'#7c9bbb');sky.addColorStop(1,'#aaa1d3');g.fillStyle=sky;g.fillRect(0,0,W,H);
    g.fillStyle=radial(g,cx,cy,R*.71,[[0,'#0c284a58'],[.46,'#2f5d8430'],[1,'#9291c900']]);g.fillRect(0,0,W,H);
    // A stable, color-coded flock is drawn in a small palette of batched
    // folded-wing paths rather than issuing a draw call per aircraft.
    const palette=aircraftColors;
    const planes=[],count=low?124:216,gatherEnd=.25,orbitEnd=.48,intakeEnd=.70;
    const intake=smooth(clamp((q-orbitEnd)/(intakeEnd-orbitEnd))),turn=clamp((q-gatherEnd)/(orbitEnd-gatherEnd))*TAU*.67;
    if(q<intakeEnd){
      for(let i=0;i<count;i++){
        const base=i/count*TAU+(rand(i,4)-.5)*.072,delay=rand(i,31)*.065,u=reduced?1:smooth(clamp((q+.028-delay)/(gatherEnd-delay)));
        // Angle stops rotating at intake, so every plane travels on a
        // straight radial trajectory to the central suction point.
        const angle=base+turn,depth=R*(.018+.048*Math.sin(angle+i*.21))*(1-intake),r=R*(.285+(i%5)*.043+.020*rand(i,17));
        const target=P(Math.cos(angle)*r,Math.sin(angle)*r*.95,depth,cx,cy,R*1.15);
        const startX=cx+Math.cos(base)*W*(.63+.15*rand(i,18)),startY=cy+Math.sin(base)*H*(.65+.17*rand(i,26));
        const dx=target.x-startX,dy=target.y-startY,dist=Math.hypot(dx,dy)||1,bend=(i%2?1:-1)*R*(.12+.17*rand(i,23)),bow=Math.sin(Math.PI*u)*bend;
        // Broad arcing entry ribbons sweep across the viewport before
        // joining the ring. At u=1 their bend is exactly zero, preserving
        // the straight radial suction path for every plane thereafter.
        const ax=lerp(startX,target.x,u)-dy/dist*bow,ay=lerp(startY,target.y,u)+dx/dist*bow,x=lerp(ax,cx,intake),y=lerp(ay,cy,intake);
        const tangent=Math.PI*Math.cos(Math.PI*u)*bend,direction=Math.atan2(dy+dx/dist*tangent,dx-dy/dist*tangent),orbitDir=angle+Math.PI*.5,radialDir=Math.atan2(cy-ay,cx-ax);
        const heading=q>=orbitEnd?lerp(orbitDir,radialDir,smooth(clamp((q-orbitEnd)/.035))):lerp(direction,orbitDir,u);
        const size=R*(.011+.026*rand(i,21))*(1-.78*intake)*target.s;
        const flap=reduced?1:.25+.75*(.5+.5*Math.sin(t*9.4+i*.73+q*3.8));
        planes.push({x,y,size,heading,flap,trail:size*(q<gatherEnd?2.3:q<orbitEnd?1.5:2.7)*(1-intake*.45),straight:q>=orbitEnd,alpha:(.73+.27*rand(i,19))*smooth(clamp((q+.055-delay)/.07))*(1-intake*.88),color:i%palette.length});
      }
      drawAirTrails(g,planes);
      // Bright fold ridge and two different wing colors preserve the
      // recognizable aircraft silhouette even with a large swarm.
      const wings=[[[.99,0],[-.72,-.62],[-.61,0],[-.25,0]],[[.99,0],[-.25,0],[-.61,0],[-.72,.62]]];
      g.save();
      for(let c=0;c<palette.length;c++)for(let side=0;side<2;side++){
        g.beginPath();
        for(const o of planes){if(o.color!==c||o.alpha<.035||o.x<-o.size*2||o.x>W+o.size*2||o.y<-o.size*2||o.y>H+o.size*2)continue;
          const co=Math.cos(o.heading)*o.size,si=Math.sin(o.heading)*o.size;
          for(let j=0;j<wings[side].length;j++){const [a0,b0]=wings[side][j],a=a0-(Math.abs(b0)>.4?(1-o.flap)*.19:0),b=b0*o.flap,x=o.x+a*co-b*si,y=o.y+a*si+b*co;j?g.lineTo(x,y):g.moveTo(x,y)}g.closePath();
        }
        g.fillStyle=palette[c][side];g.globalAlpha=(.83+.10*(side===0))*(1-intake*.88);g.fill();
      }g.restore();
    }
    // Suction point grows while the planes arrive. Only *after* their
    // intake does a circular, airy opening bloom from the point.
    const pull=smooth(clamp((q-.47)/.23)),open=smooth(clamp((q-.695)/.305));
    if(pull>.002){
      // Thin wind filaments curl inward independently of the aircraft,
      // whose trailing positions remain strictly radial during suction.
      const count=low?32:58,windAlpha=pull*(1-open)*.40;
      for(let tier=0;tier<2;tier++){
        g.beginPath();
        for(let i=tier;i<count;i+=2){
          const u=fract(rand(i,9)+t*.11+pull*.68),start=Math.max(0,u-.17),angle=rand(i,12)*TAU;
          for(let j=0;j<=6;j++){
            const x0=lerp(start,u,j/6),a=angle+x0*1.7+t*.09,r=R*(.018+Math.pow(1-x0,1.27)*(.31+.17*rand(i,21))),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.97;
            j?g.lineTo(x,y):g.moveTo(x,y);
          }
        }g.strokeStyle=tier?'rgba(205,218,255,'+windAlpha*.72+')':'rgba(242,252,255,'+windAlpha+')';g.lineWidth=tier?.57:.86;g.stroke();
      }
      glow(g,cx,cy,R*(.025+.12*pull),'#e6f8ff',.76*pull);glow(g,cx,cy,R*(.075+.18*pull),'#c8b8ff65',pull*.72)
    }
    if(open>.001){
      const rr=R*(.035+.86*open),edge=R*(.020+.065*open);
      // A recessed blue/lavender air cavity, not a solid donut silhouette.
      const cavity=g.createRadialGradient(cx,cy,0,cx,cy,rr*1.27);
      cavity.addColorStop(0,'#e7f9ff');cavity.addColorStop(.16,'#b8e1fb');cavity.addColorStop(.48,'#7c97ce');cavity.addColorStop(.70,'#b0a3db42');cavity.addColorStop(.79,'#e5f5ff94');cavity.addColorStop(.91,'#b8dbff36');cavity.addColorStop(1,'#c5d8ff00');
      g.save();g.globalAlpha=.9;g.fillStyle=cavity;g.fillRect(cx-rr*1.3,cy-rr*1.3,rr*2.6,rr*2.6);g.restore();
      // Fine, wind-stretched luminous hairs arc and diverge from the
      // aperture's expanding boundary: transparency creates true softness.
      const n=low?85:145,palette2=['236,248,255','173,229,255','207,176,255','255,232,177'];
      for(let k=0;k<palette2.length;k++){
        g.beginPath();
        for(let i=k;i<n;i+=palette2.length){
          const a=i/n*TAU+t*.10+open*.72,d=rr*(.94+.05*Math.sin(a*9+t*.15)+.035*Math.sin(a*17)),len=edge*(.6+1.4*rand(i,42)),b=a+.07+rand(i,31)*.10;
          const x=cx+Math.cos(a)*(d-len*.56),y=cy+Math.sin(a)*(d-len*.56),x1=cx+Math.cos(b)*(d+len),y1=cy+Math.sin(b)*(d+len);
          g.moveTo(x,y);g.quadraticCurveTo(cx+Math.cos(a+.07)*(d+len*.3),cy+Math.sin(a+.07)*(d+len*.3),x1,y1);
        }
        g.strokeStyle='rgba('+palette2[k]+','+(k===0?.57:.29)*Math.min(1,open*3)+')';g.lineWidth=k===0?1.1:.7;g.stroke();
      }
      for(let i=0;i<(low?5:9);i++){
        const a=i*2.399+t*.08+open*.7,x=cx+Math.cos(a)*rr*.88,y=cy+Math.sin(a)*rr*.88;
        const mist=radial(g,x,y,rr*.26,[[0,'#e7f4ff36'],[.40,'#d4dfff18'],[1,'#d4dfff00']]);g.fillStyle=mist;g.fillRect(x-rr*.27,y-rr*.27,rr*.54,rr*.54);
      }
      if(travel&&q>.89){g.fillStyle='rgba(202,226,250,'+smooth(clamp((q-.89)/.11))*.66+')';g.fillRect(0,0,W,H)}
    }
  }
  function about(g,t,p){const cx=W*(mobile()?.5:.77)+px()*R*.067,cy=H*.56+py()*R*.049;const rr=R*.28;
    g.strokeStyle='#c6e0e217';g.lineWidth=1;
    for(let j=0;j<5;j++){g.beginPath();g.ellipse(cx,cy,rr*(1+j*.14),rr*(.78+j*.09),-.3+j*.04+px()*.08,0,TAU);g.stroke();}
    g.fillStyle=radial(g,cx,cy,rr*1.9,[[0,'#a4c9df35'],[.55,'#6b83b424'],[1,'#11233500']]);g.fillRect(0,0,W,H);g.fillStyle=radial(g,cx+rr*.29,cy-rr*.30,rr*1.4,[[0,'#8b81bc18'],[1,'#56458a00']]);g.fillRect(0,0,W,H);
    for(let i=0;i<54;i++){let a=i*2.399+t*.13, r=rr*(.9+rand(i,2)*.7),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.81;g.fillStyle='rgba(199,221,221,'+(.12+rand(i,1)*.2)+')';g.beginPath();g.arc(x,y,.6+rand(i,4)*1.4,0,TAU);g.fill();}
  }
  // Shared physical orbit geometry for both DOM card anchors and rendered models.
  // q determines a point along the sculpture. Progress governs the angle;
  // the exact same camera, perspective, phase and q apply to scene and cards.
  const orbitOverrides=new Map(), orbitCounts=new Map();
  const sceneElement=id=>document.getElementById(id);
  function sceneProgress(id){
    const el=sceneElement(id); if(!el)return 0;
    return clamp((scrollY+H*.46-el.offsetTop)/Math.max(1,el.offsetHeight));
  }
  function progressFor(id, p){return orbitOverrides.has(id)?orbitOverrides.get(id):clamp(p==null?sceneProgress(id):p)}
  function orbitGeometry(kind){
    return {cx:W*(mobile()?.54:.735)+px()*R*.032,cy:H*.51+py()*R*.026,height:R*(kind==='dna'?1.18:mobile()?1.16:1.06),r:R*(kind==='dna'?.187:.29),f:R*.97,
      tilt:(kind==='dna'?.18:.095)+px()*.045+py()*.02};
  }
  function orbitProject(x,y,z,m){
    const ct=m.tiltCos??Math.cos(m.tilt),st=m.tiltSin??Math.sin(m.tilt);
    return P(x*ct-y*st,x*st+y*ct,z,m.cx,m.cy,m.f)
  }
  function dnaPoint(q,angle,strand=0,m=orbitGeometry('dna'),extra=1){
    const a=q*TAU*1.68+angle+strand*Math.PI;
    const r=m.r*(.87+.1*Math.sin(q*Math.PI))*extra;
    return orbitProject(Math.cos(a)*r,(q-.5)*m.height,Math.sin(a)*r,m)
  }
  function skeletonPoint(x,y,z,angle,m=orbitGeometry('skeleton')){
    const a=x*Math.cos(angle)-z*Math.sin(angle),b=x*Math.sin(angle)+z*Math.cos(angle);
    return orbitProject(a,y,b,m)
  }
  function ribPoint(q,theta,angle,m=orbitGeometry('skeleton'),extra=1){
    const a=theta+(q-.5)*TAU*.56;
    const r=m.r*(.50+.48*Math.pow(Math.sin(q*Math.PI),.78))*extra, x=Math.sin(a)*r;
    const z=Math.cos(a)*r*.87, y=(q-.5)*m.height + Math.sin(a)*R*.035+Math.sin(a*2+.4)*R*.018;
    return skeletonPoint(x,y,z,angle,m)
  }
  function orbPoint(q,theta,angle,m,kind,extra=1){
    const a=theta+angle,r=m.r*(kind==='silver'?1.03:.96)*extra;
    const y=(q-.5)*m.height*.87+Math.sin(a*2+.5)*R*(kind==='green'?.081:.047);
    return orbitProject(Math.cos(a)*r,y,Math.sin(a)*r,m)
  }
  // True 3-D tips of the golden tree. These are both the rendered branch
  // endpoints and the UI's anchors, so the rotating cards stay attached.
  function treeTipWorld(q,theta,m){
    const radius=m.r*(.53+.48*Math.pow(Math.sin(q*Math.PI),.88));
    return {x:Math.cos(theta)*radius,y:(q-.5)*m.height*.93-R*.04,z:Math.sin(theta)*radius};
  }
  function treeProject(v,angle,m){
    const co=m.rotCos??Math.cos(angle),si=m.rotSin??Math.sin(angle),a=v.x*co-v.z*si,b=v.x*si+v.z*co;
    return orbitProject(a,v.y,b,m)
  }
  function treeTip(q,theta,angle,m){return treeProject(treeTipWorld(q,theta,m),angle,m)}
  function getOrbitState(sceneId,count,scrollProgress){
    const progress=progressFor(sceneId,scrollProgress),angle=progress*TAU;
    const kind=sceneId==='projects'?'tree':(sceneId==='certifications'||sceneId==='achievements')?'silver':sceneId==='skills'?'green':'dna';
    const m=orbitGeometry(kind), anchors=[];count=Math.max(1,Math.floor(count)||1);orbitCounts.set(sceneId,count);
    for(let index=0;index<count;index++){
      const q=count===1?.5:lerp(.27,.73,index/(count-1));
      const phase=-index*TAU/count+Math.PI*.35;
      const theta=kind==='dna'?q*TAU*1.68+angle+(index%2)*Math.PI:phase;
      const o=kind==='dna'?dnaPoint(q,angle,index%2,m,1.08):kind==='tree'?treeTip(q,theta,angle,m):kind==='skeleton'?ribPoint(q,theta,angle,m,1.07):orbPoint(q,theta,angle,m,kind);
      const frontProgress=kind==='dna'?fract((Math.PI*1.5-q*TAU*1.68-(index%2)*Math.PI)/TAU):kind==='skeleton'?fract((Math.atan2(Math.sin(theta+(q-.5)*TAU*.56),.87*Math.cos(theta+(q-.5)*TAU*.56))+Math.PI)/TAU):fract((Math.PI*1.5-theta)/TAU);
      anchors.push({x:o.x,y:o.y,z:o.z,scale:o.s,front:o.z<=0,angle:kind==='dna'?theta:kind==='skeleton'?theta-angle:theta+angle,index,q,frontProgress});
    }
    return {angle,progress,anchors}
  }
  function boneStroke(g,a,b,r,color,light,shade){
    const dx=b.x-a.x,dy=b.y-a.y, d=Math.hypot(dx,dy);if(d<.04)return;
    const radius=r*(a.s+b.s)*.5, nx=-dy/d*radius,ny=dx/d*radius;
    const grad=g.createLinearGradient(a.x-nx,a.y-ny,a.x+nx,a.y+ny);
    grad.addColorStop(0,shade);grad.addColorStop(.24,color);grad.addColorStop(.45,light);grad.addColorStop(.61,color);grad.addColorStop(1,shade);
    const ex=dx/d*Math.min(radius*.20,d*.36),ey=dy/d*Math.min(radius*.20,d*.36);
    path(g,[{x:a.x-nx-ex,y:a.y-ny-ey},{x:b.x-nx+ex,y:b.y-ny+ey},{x:b.x+nx+ex,y:b.y+ny+ey},{x:a.x+nx-ex,y:a.y+ny-ey}],grad);
  }
  // Continuous rounded tubular surface instead of caps at each sampled point.
  // A broad tapered light strip follows the normal of the same curve.
  function tubeCurve(g,pts,rad,hue=0,depth=0){
    if(pts.length<2)return;
    const avg=pts.reduce((n,q)=>n+q.s,0)/pts.length,r=rad*avg;
    // Continuous curved polished titanium: the dark horizon of a chrome
    // reflection, broad blue/violet band, and cool glancing-light strip.
    // Adjacent arcs overlap instead of putting dots on the connections.
    const cold=.5+.5*Math.sin(hue*1.9+depth/R*1.7);
    const rgb=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(lerp(v,b[i],t))).join(',')+')';
    const edge=rgb([17,29,42],[30,27,43],cold);
    const chrome=rgb([65,106,122],[87,79,118],cold);
    const hi=rgb([189,225,230],[198,189,228],cold);
    g.save();g.lineCap='butt';g.lineJoin='round';
    line(g,pts,'#101d2b',2.23*r);line(g,pts,edge,2.06*r);
    line(g,pts,chrome,1.74*r);line(g,pts,'#344c61',1.29*r);
    // Track highlights along actual curve normals; they stay continuous
    // on curved geometry instead of becoming a dotted outline.
    function offset(amount){return pts.map((p,j)=>{const a=pts[Math.max(0,j-1)],b=pts[Math.min(pts.length-1,j+1)],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;return {x:p.x+dy/d*r*amount,y:p.y-dx/d*r*amount}})}
    const band=offset(.37),rim=offset(.73),scattered=offset(-.55);
    line(g,band,hi,.70*r);line(g,band,'#d4edf1b0',.24*r);
    line(g,rim,cold>.5?'#a9a2d39c':'#6cc8d1ae',.22*r);
    line(g,scattered,cold>.56?'#795d9e85':'#55919f92',.37*r);
    g.restore();
  }
  function fiberPoint(q,angle,strand,j,m){
    const phase=q*TAU*1.68+angle+strand*Math.PI;
    const v=q*TAU*(3.7+j*.41)+j*2.399;
    const a=phase+Math.sin(v)*(.062+j*.003)+Math.cos(q*36+j)*.041;
    const r=m.r*(.87+.1*Math.sin(q*Math.PI))+(Math.cos(v)*.016+Math.sin(q*44+j)*.009)*R;
    return orbitProject(Math.cos(a)*r,(q-.5)*m.height+Math.sin(v+j*.67)*R*.012,Math.sin(a)*r,m)
  }
  function dna(g,t,p,id='experience'){
    // A thin, luminous photonic double helix: original copper-orange
    // filaments twist about two physical 3-D axes, with sparse braided
    // hydrogen-bond-like cross fibers. No metallic rods or bead nodes.
    p=progressFor(id,p);
    const m=orbitGeometry('dna'),angle=p*TAU,low=mobile()||(typeof navigator!=='undefined'&&navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=4),fibers=low?14:23,N=low?66:84;
    const palette=['rgba(255,183,91,.80)','rgba(220,99,33,.72)','rgba(255,211,124,.83)','rgba(176,68,28,.66)','rgba(235,127,46,.80)','rgba(255,164,66,.71)','rgba(255,226,146,.78)','rgba(199,77,32,.67)'];
    glow(g,m.cx,m.cy,R*.46,'#d9671a20',.78);
    // Faint dust and sparse deep teal particles provide dimensionality and
    // make the illuminated orange fibers pop against the near-black field.
    for(let i=0;i<(low?55:100);i++){
      const q=rand(i,8),a=i*2.399+angle*.28,r=R*(.22+rand(i,7)*.38),x=Math.cos(a)*r,z=Math.sin(a)*r,y=(q-.5)*R*1.14,o=P(x,y,z,m.cx,m.cy,m.f);
      g.fillStyle=i%4?'rgba(70,142,121,.19)':'rgba(224,133,48,.22)';g.beginPath();g.arc(o.x,o.y,Math.min(1.8,(.30+rand(i,9)*.53)*o.s),0,TAU);g.fill();
    }
    const strands=[];for(let k=0;k<2;k++)for(let j=0;j<fibers;j++){
      const points=[];for(let i=0;i<N;i++)points.push(fiberPoint(i/(N-1),angle,k,j,m));
      strands.push({points,k,j})
    }
    function filament(points,col,w){if(points.length<2)return;g.beginPath();g.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length-1;i++){const a=points[i],b=points[i+1];g.quadraticCurveTo(a.x,a.y,(a.x+b.x)*.5,(a.y+b.y)*.5)}const q=points[points.length-1];g.lineTo(q.x,q.y);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
    function fibersPass(front){
      g.save();g.globalCompositeOperation='lighter';
      for(const f of strands){let pts=[];
        const style=palette[(f.j+f.k*3)%palette.length];
        function flush(){if(pts.length>1){const first=pts[0],width=(.39+.21*(f.j%3))*Math.max(.64,first.s);g.globalAlpha=front?.91:.53;filament(pts,style,width)}pts=[]}
        for(const q of f.points){if((q.z<=0)===front)pts.push(q);else flush()}flush();
      }g.restore();
    }
    // Sparse bowed bundles across the two strands, each a handful of
    // neighboring fine fibers at different 3-D q levels.
    const rungs=[];
    for(let i=0;i<8;i++){
      const q0=.065+i*.123,angle0=q0*TAU*1.68+angle;
      for(let j=0;j<(low?4:6);j++){
        const q=q0+(j-2.5)*.0055,a=fiberPoint(q,angle,0,j,m),b=fiberPoint(q,angle,1,j+2,m),pts=[];
        for(let k=0;k<=16;k++){const u=k/16,shade=Math.sin(Math.PI*u);pts.push({x:lerp(a.x,b.x,u)+Math.sin(u*TAU+j)*R*.0025*shade,y:lerp(a.y,b.y,u)+shade*R*(.015+(j-2)*.003)*Math.sin(angle0+.4),z:lerp(a.z,b.z,u),s:lerp(a.s,b.s,u)})}
        rungs.push({pts,z:(a.z+b.z)/2,i,j});
      }
    }
    fibersPass(false);g.save();g.globalCompositeOperation='lighter';
    for(const h of rungs){filament(h.pts,palette[(h.j+h.i)%palette.length],.45+(h.j%2)*.22)}
    g.restore();fibersPass(true);
    for(let i=0;i<4;i++){const o=dnaPoint(.12+i*.245,angle,0,m);if(o.z<0)glow(g,o.x,o.y,R*.032,'#e99c4340',.38);}
    // A few tiny traveling copper highlights trace the real helical curve.
    for(let i=0;i<(low?40:75);i++){
      const q=fract(rand(i,7)+(reduced?0:t*.011)),o=fiberPoint(q,angle,i%2,i%fibers,m);if(o.z>.08*R)continue;
      const r=Math.min(1.65,(.43+rand(i,6)*.55)*o.s);g.globalAlpha=.40+rand(i,5)*.41;g.fillStyle=i%4?'#ffbb6a':'#ffeaab';g.beginPath();g.arc(o.x,o.y,r,0,TAU);g.fill();
    }g.globalAlpha=1;
  }
  function treeTrunk(q){
    const k=1-q,bend=R*(.047*Math.sin(k*TAU*.83)+.012*Math.sin(k*TAU*2.15));
    return {x:bend,y:(q-.5)*R*(mobile()?1.16:1.06),z:R*(.044*Math.sin(k*Math.PI*1.3)+.014*Math.sin(k*TAU*1.7))};
  }
  function mix3(a,b,t){return {x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t)}}
  function bezier3(a,b,c,d,t){const e=mix3(a,b,t),f=mix3(b,c,t),g=mix3(c,d,t);return mix3(mix3(e,f,t),mix3(f,g,t),t)}
  function taperedGold(g,pts,r0,r1,hue=0,depth=0){
    if(pts.length<2)return;
    const thin=r0<R*.0028, near=clamp(.69-depth/(R*.73),.20,1), a=pts[0],b=pts[pts.length-1];
    // Tiny twigs use a single rounded gradient stroke, freeing the wider
    // branches to carry several smooth specular surface layers.
    if(thin){
      const grad=g.createLinearGradient(a.x,a.y,b.x,b.y);grad.addColorStop(0,near>.5?'#a57735':'#6d5129');grad.addColorStop(.58,'#b98c43');grad.addColorStop(1,near>.5?'#ffe5a0':'#cfb06e');
      line(g,pts,grad,Math.max(.55,(r0+r1)*.72*(a.s+b.s)*.5));return;
    }
    // Continuous curved ribbons approximate a cylindrical gilded surface.
    // The dark bronze outside, amber middle sheen and offset narrow hot
    // highlight bend with the projected normal (not a flat triangle fill).
    const sides=pts.map((o,j)=>{
      const lo=pts[Math.max(0,j-1)],hi=pts[Math.min(pts.length-1,j+1)],dx=hi.x-lo.x,dy=hi.y-lo.y,d=Math.hypot(dx,dy)||1,f=j/(pts.length-1);
      const w=lerp(r0,r1,smooth(f))*o.s*(1+.075*Math.sin(f*TAU*2.4+hue*5)+.032*Math.sin(f*TAU*5+hue*3));
      return {o,nx:dy/d*w,ny:-dx/d*w};
    });
    function ribbon(half,offset,fill){
      const aa=sides.map(q=>({x:q.o.x+q.nx*(offset+half),y:q.o.y+q.ny*(offset+half)}));
      const bb=sides.slice().reverse().map(q=>({x:q.o.x+q.nx*(offset-half),y:q.o.y+q.ny*(offset-half)}));
      function edge(ar){
        for(let j=1;j<ar.length-1;j++){const q=ar[j],n=ar[j+1];g.quadraticCurveTo(q.x,q.y,(q.x+n.x)*.5,(q.y+n.y)*.5)}
        g.lineTo(ar[ar.length-1].x,ar[ar.length-1].y);
      }
      g.beginPath();g.moveTo(aa[0].x,aa[0].y);edge(aa);
      const end=sides[sides.length-1], prev=sides[Math.max(0,sides.length-2)],dx=end.o.x-prev.o.x,dy=end.o.y-prev.o.y,d=Math.hypot(dx,dy)||1,len=Math.hypot(end.nx,end.ny)*half;
      g.quadraticCurveTo(end.o.x+dx/d*len,end.o.y+dy/d*len,bb[0].x,bb[0].y);edge(bb);
      const base=sides[0],next=sides[1],bx=base.o.x-next.o.x,by=base.o.y-next.o.y,bd=Math.hypot(bx,by)||1,br=Math.hypot(base.nx,base.ny)*half;
      g.quadraticCurveTo(base.o.x+bx/bd*br,base.o.y+by/bd*br,aa[0].x,aa[0].y);g.closePath();g.fillStyle=fill;g.fill()
    }
    const color=(rgb)=>'rgb('+rgb.map((v,i)=>Math.round(v*(.74+.26*near))).join(',')+')';
    if(r0<R*.008){
      // Secondary branches retain the same tapered silhouette, but
      // need only one material ribbon plus a fine reflected edge.
      const gold=g.createLinearGradient(a.x,a.y,b.x,b.y);gold.addColorStop(0,color([93,57,23]));gold.addColorStop(.46,color([166,113,42]));gold.addColorStop(.78,color([228,173,73]));gold.addColorStop(1,color([255,224,150]));
      ribbon(1.0,0,gold);line(g,sides.map(q=>({x:q.o.x+q.nx*.34,y:q.o.y+q.ny*.34})),'#ffdda47d',Math.max(.55,r0*.15));return;
    }
    const body=g.createLinearGradient(a.x,a.y,b.x,b.y);body.addColorStop(0,color([73,40,18]));body.addColorStop(.28,color([119,75,27]));body.addColorStop(.65,color([174,111,37]));body.addColorStop(1,color([216,162,72]));
    ribbon(1.08,0,body);
    const metal=g.createLinearGradient(a.x,a.y,b.x,b.y);metal.addColorStop(0,color([137,90,33]));metal.addColorStop(.36,color([203,149,54]));metal.addColorStop(.72,color([239,185,83]));metal.addColorStop(1,color([255,225,147]));
    ribbon(.73,.10,metal);
    const h=g.createLinearGradient(a.x,a.y,b.x,b.y);h.addColorStop(0,'#d6ab65ad');h.addColorStop(.38,'#ffe2a5df');h.addColorStop(.76,'#fff0c3d8');h.addColorStop(1,'#fff4d2b0');
    if(r0>R*.0073)ribbon(.15,.43,h);else line(g,sides.map(q=>({x:q.o.x+q.nx*.34,y:q.o.y+q.ny*.34})),h,Math.max(.65,r0*.22));
    if(r0>R*.011)ribbon(.08,-.70,'#71441e95');
  }
  function goldenLeaf(g,o,r,a,alpha=.8){
    if(r<.55)return;g.save();g.globalAlpha=alpha;g.translate(o.x,o.y);g.rotate(a);
    if(r<5.3){g.fillStyle='#e5c071';g.beginPath();g.ellipse(0,0,r,r*.38,0,0,TAU);g.fill();g.restore();return}
    const grad=g.createLinearGradient(-r,-r*.3,r,r*.3);grad.addColorStop(0,'#956226');grad.addColorStop(.38,'#d9a643');grad.addColorStop(.64,'#f5d77c');grad.addColorStop(1,'#fff0b1');
    g.beginPath();g.moveTo(-r,0);g.quadraticCurveTo(-r*.20,-r*.51,r,0);g.quadraticCurveTo(r*.12,r*.62,-r,0);g.fillStyle=grad;g.fill();
    line(g,[{x:-r*.72,y:0},{x:r*.66,y:.01*r}],'#fff0aeb4',.5);g.restore()
  }
  function treeParticleField(m,angle,grow,t){
    // Cyan/lavender/silver photon grains wrap an organic 3-D spine around
    // the original gold branches. They are part of the exact tree camera,
    // not an unrelated flat background image.
    const low=mobile()||(typeof navigator!=='undefined'&&navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=4),count=low?270:520,pts=[];
    for(let i=0;i<count;i++){
      const q=.035+.91*(i%3===0?clamp((i%13+.36+rand(i,11)*.37)/13):rand(i,11));if((.96-q)/.925>grow+.03)continue;
      const a=i*2.399+q*TAU*2.25+(reduced?0:t*.055),base=treeTrunk(q),spread=(.022+.058*Math.pow(rand(i,9),.63)+.036*Math.sin(q*Math.PI*4.6)**2)*R;
      const outer=(i%7===0)?1.75+.8*rand(i,12):1,rx=spread*outer;
      const v={x:base.x+Math.cos(a)*rx,y:base.y+(rand(i,5)-.5)*R*.026,z:base.z+Math.sin(a)*rx};
      const o=treeProject(v,angle,m);pts.push({o,size:Math.min(3.4,(.72+1.52*rand(i,7))*o.s),c:i%5});
    }
    return pts;
  }
  let treeGeometryCache={key:'',branches:new Map()};
  function treeBranchGeometry(q,theta,primary,i,m,count){
    const key=R+':'+m.height+':'+count;
    if(treeGeometryCache.key!==key)treeGeometryCache={key,branches:new Map()};
    if(treeGeometryCache.branches.has(i))return treeGeometryCache.branches.get(i);
    const startq=Math.min(.94,q+(primary?.17:.14)+.035*rand(i,2)),a=treeTrunk(startq),d=treeTipWorld(q,theta,m);
    if(!primary){const s=.67+.33*rand(i,8);d.x*=s;d.z*=s;d.y-=R*.025+rand(i,5)*R*.074}
    const side=i%2?1:-1,curve=R*(.030+.042*rand(i,5))*side;
    const b={x:lerp(a.x,d.x,.21)-Math.sin(theta)*curve,y:lerp(a.y,d.y,.17)+R*.050,z:lerp(a.z,d.z,.21)+Math.cos(theta)*curve},
      c={x:lerp(a.x,d.x,.75)+Math.sin(theta)*curve*.64,y:lerp(a.y,d.y,.64)-R*.026,z:lerp(a.z,d.z,.75)-Math.cos(theta)*curve*.64};
    const steps=mobile()?14:19,points=Array.from({length:steps+1},(_,j)=>bezier3(a,b,c,d,j/steps)),twigs=[];
    for(let k=0;k<(primary?5:3);k++){
      const seed=53*i+k,ft=.37+k*.115,src=bezier3(a,b,c,d,ft),side=k%2===0?1:-1,theta2=theta+side*(.30+rand(seed,3)*.60),len=R*(.036+rand(seed,7)*.092)*(primary?1:.70);
      const tip={x:src.x+Math.cos(theta2)*len,y:src.y-R*(.042+rand(seed,4)*.082),z:src.z+Math.sin(theta2)*len};
      const bend=mix3(src,tip,.42);bend.y+=R*.029;bend.x-=Math.sin(theta2)*R*.025*side;bend.z+=Math.cos(theta2)*R*.025*side;
      const points=Array.from({length:7},(_,j)=>{const f=j/6;return mix3(mix3(src,bend,f),mix3(bend,tip,f),f)});
      twigs.push({seed,ft,src,side,theta2,tip,points});
    }
    const result={startq,d,points,twigs,theta};treeGeometryCache.branches.set(i,result);return result;
  }
  function drawTreePhotons(g,pts,front){
    const palette=['#b9f3fdd2','#6ad7f0bb','#bc9ef4c2','#e0e9ffd0','#efcc8f9a'];
    g.save();g.globalCompositeOperation='lighter';
    for(let c=0;c<palette.length;c++){
      g.beginPath();
      for(const q of pts)if(q.c===c&&(q.o.z<=0)===front){const p=q.o,r=q.size*(front?1:.84);g.rect(p.x-r*.5,p.y-r*.5,r,r)}
      g.fillStyle=palette[c];g.fill();
    }g.restore();
  }
  function glassSpine(g,m,angle,grow){
    // Organic transparent shards twist along the same 3-D axis as the
    // living golden tree; they are a distant iridescent glass sculpture,
    // not a replacement anatomical skeleton or copied reference figure.
    const pieces=[];
    for(let i=0;i<13;i++){
      const q=.07+i*.064;if((.96-q)/.925>grow+.025)continue;
      const a=i*2.399+angle*.15,base=treeTrunk(q),out=R*(.034+.045*rand(i,15)),pts=[];
      for(let j=0;j<7;j++){
        const th=j/7*TAU,r=R*(.025+.017*rand(i*11+j,8));
        let v={x:base.x+Math.cos(a)*out+Math.cos(th)*r*Math.cos(a),y:base.y+Math.sin(th)*r*1.31,z:base.z+Math.sin(a)*out+Math.cos(th)*r*Math.sin(a)};
        pts.push(treeProject(v,angle,m))
      }
      const mid=pts.reduce((q,o)=>({x:q.x+o.x/pts.length,y:q.y+o.y/pts.length,z:q.z+o.z/pts.length}),{x:0,y:0,z:0});
      pieces.push({pts,mid,i})
    }
    pieces.sort((a,b)=>b.mid.z-a.mid.z);g.save();
    for(const q of pieces){
      const a=q.pts[0],b=q.pts[3];const fill=g.createLinearGradient(a.x,a.y,b.x,b.y);
      fill.addColorStop(0,'#b2f0f62d');fill.addColorStop(.30,q.i%2?'#bcacf055':'#80dcf155');fill.addColorStop(.60,q.i%2?'#6386db30':'#5c65bd37');fill.addColorStop(1,'#e5e4ff0b');
      path(g,q.pts,fill,q.i%2?'#c9b8ff35':'#b4eef636',.72);
      line(g,[a,q.mid,b],q.i%2?'#af94f44f':'#a6e5f64e',.75);
    }g.restore();
  }
  function skeleton(g,t,p,id='projects'){
    // Compatibility name "skeleton" refers only to the existing data-world
    // ID. The scene is now an original, golden cosmic branching tree.
    const m=orbitGeometry('tree'),angle=progressFor(id,p)*TAU;
    m.rotCos=Math.cos(angle);m.rotSin=Math.sin(angle);m.tiltCos=Math.cos(m.tilt);m.tiltSin=Math.sin(m.tilt);
    const actual=p, local=Math.max(0,(performance.now()-(sceneTimes.skeleton||initial))/1000);
    const grow=Math.max(smooth(clamp(actual/.22)),smooth(clamp(local/1.20)));
    const count=orbitCounts.get(id)||7, branches=[],twigs=[],leaves=[];
    const projects=getOrbitState(id,count,progressFor(id,p));
    const core=treeProject(treeTrunk(.96),angle,m);
    glow(g,m.cx,m.cy,R*.64,'#d7a34a1d',.76);
    glow(g,m.cx-R*.08,m.cy-R*.16,R*.34,'#75c7df45',.69);glow(g,m.cx+R*.10,m.cy+R*.17,R*.39,'#b1a0e73a',.63);
    glassSpine(g,m,angle,grow);const photons=treeParticleField(m,angle,grow,t);drawTreePhotons(g,photons,false);
    // Low golden root halo, subdued enough for dark/gold title contrast.
    g.save();g.globalAlpha=.50*grow;
    for(let j=0;j<4;j++){g.beginPath();g.ellipse(core.x,core.y,R*(.10+j*.037),R*(.020+j*.008),0,0,TAU);g.strokeStyle=j%2?'#b0843d55':'#e1c1742f';g.lineWidth=1;g.stroke();}
    g.restore();
    let trunk=[];
    for(let j=0;j<=48;j++){const f=j/48;if(f>grow+.02)break;trunk.push(treeProject(treeTrunk(lerp(.96,.035,f)),angle,m))}
    if(trunk.length>1) {
      taperedGold(g,trunk,R*.023,R*(.0045+.010*(1-grow)),.7);
      // Parallel golden bark filaments wind up the central trunk.
      for(let k=0;k<4;k++){
        const pts=[];for(let j=0;j<=34;j++){const f=j/34;if(f>grow)break;const q=lerp(.96,.06,f);const v=treeTrunk(q),r=R*.013*(1-f*.7);v.x+=Math.cos(f*TAU*2+k*1.57)*r;v.z+=Math.sin(f*TAU*2+k*1.57)*r;pts.push(treeProject(v,angle,m));}
        if(pts.length>1)line(g,pts,k%2?'#e4b65b95':'#815a239d',.75+Math.min(1.3,grow*R*.0014))
      }
    }
    const buildBranch=(q,theta,primary,i)=>{
      const model=treeBranchGeometry(q,theta,primary,i,m,count),{startq,d}=model;
      const bStart=clamp((.96-startq)/.925),portion=smooth(clamp((grow-bStart)/Math.max(.19,.42-.20*bStart)));
      if(portion<=.002)return;
      const points=[],steps=model.points.length-1;for(let j=0;j<=steps;j++){const f=j/steps;if(f>portion)break;points.push(treeProject(model.points[j],angle,m));}
      if(points.length>=2)branches.push({pts:points,r0:R*(primary?.0108:.0066),r1:R*(primary?.0018:.0011),z:points.reduce((n,o)=>n+o.z,0)/points.length,h:rand(i,4)});
      for(const modelTwig of model.twigs){
        const {seed,ft,src,side,theta2,tip}=modelTwig,amount=smooth(clamp((portion-ft)/(.30-ft*.09)));if(amount<=.003)continue;
        const twig=[];for(let j=0;j<=6;j++){const f=j/6;if(f>amount)break;twig.push(treeProject(modelTwig.points[j],angle,m))}
        if(twig.length>1)twigs.push({pts:twig,r0:R*.00175,r1:R*.0005,z:twig[twig.length-1].z,h:rand(seed,9)});
        if(amount>.72){
          const o=treeProject(tip,angle,m),r=(R*(.0042+.0051*rand(seed,6)))*o.s;
          const af=smooth(clamp((amount-.72)/.28))*(.62+.32*rand(seed,1));
          leaves.push({o,r,a:theta2+angle+side*.7,alpha:af,tip:seed%7===0});
          // Airy leaf pairs along each fine twig, projected from 3-D
          // locations (not screen-space confetti).
          const leafCount=mobile()?1:2;
          for(let l=0;l<leafCount;l++){const f=.61+l*.20,v=mix3(src,tip,f),a3=theta2+side*(l%2?-.89:.82),size=R*(.004+rand(seed,l+12)*.004);v.x+=Math.cos(a3)*size;v.z+=Math.sin(a3)*size;v.y-=size*.5;const oo=treeProject(v,angle,m);leaves.push({o:oo,r:size*oo.s*.75,a:a3+angle,alpha:af*.83,tip:false});}
        }
      }
      if(portion>.85){
        const o=treeProject(d,angle,m),r=R*(primary?.006:.0048)*o.s;
        leaves.push({o,r,a:theta+angle,alpha:smooth(clamp((portion-.85)/.15)),tip:true})
      }
    };
    for(let i=0;i<count;i++){const q=projects.anchors[i].q,theta=-i*TAU/count+Math.PI*.35;buildBranch(q,theta,true,i)}
    // The extra small branches fill in a real branching crown, without
    // changing the number or positions of project-card anchors.
    for(let i=0;i<(mobile()?13:17);i++){
      const q=.095+.64*rand(i,6),theta=i*2.399+rand(i,8)*.30;buildBranch(q,theta,false,count+i)
    }
    const all=branches.sort((a,b)=>b.z-a.z);
    // The many fine twigs are batched into three depth-shaded paths
    // rather than dozens of independent gradient/stroke operations.
    function twigPass(front){
      g.save();
      for(let k=0;k<3;k++){
        g.beginPath();
        for(const b of twigs){
          if((b.z<=0)!==front||Math.min(2,Math.floor(clamp(.72-b.z/R*.6)*3))!==k)continue;
          b.pts.forEach((o,j)=>j?g.lineTo(o.x,o.y):g.moveTo(o.x,o.y));
        }
        g.strokeStyle=['#8f6937','#c29246','#efd28c'][k];g.globalAlpha=.53+k*.13;g.lineWidth=Math.max(.55,R*.0014);g.stroke();
      }g.restore();
    }
    twigPass(false);
    for(const b of all){g.save();g.globalAlpha=clamp(.82-b.z/R*.48,.44,1);taperedGold(g,b.pts,b.r0,b.r1,b.h,b.z);g.restore()}
    twigPass(true);
    leaves.sort((a,b)=>b.o.z-a.o.z);
    // Tiny leaf silhouettes share a path and opacity bucket; retain
    // individually shaded larger foreground leaves and luminous tips.
    g.save();
    for(let k=0;k<3;k++){
      g.beginPath();
      for(const l of leaves){const alpha=l.alpha*clamp(.85-l.o.z/R*.48,.48,1);if(l.r<.55||Math.min(2,Math.floor(alpha*3))!==k)continue;g.moveTo(l.o.x+l.r*Math.cos(l.a),l.o.y+l.r*Math.sin(l.a));g.ellipse(l.o.x,l.o.y,l.r,l.r*.38,l.a,0,TAU)}
      g.fillStyle='#e5c071';g.globalAlpha=(k+.65)/3;g.fill();
    }g.restore();
    let highlights=0;
    for(let i=leaves.length-1;i>=0&&highlights<9;i--){const l=leaves[i];if(l.tip&&l.r>2.8){glow(g,l.o.x,l.o.y,l.r*2.5,'#ffda6190',l.alpha*.40);highlights++}}
    // Root tendrils appear as the tree grows, a very subtle cosmic ground.
    for(let i=0;i<7;i++){
      const a=i*TAU/7+angle,pts=[];for(let j=0;j<=18;j++){const u=j/18,rr=R*(.21+.047*rand(i,2))*u;let v={x:Math.cos(a)*rr,y:m.height*.46+Math.sin(u*Math.PI)*R*.02,z:Math.sin(a)*rr};pts.push(orbitProject(v.x,v.y,v.z,m))}
      g.save();g.globalAlpha=.45*grow;taperedGold(g,pts,R*.0034,R*.0006,.4);g.restore()
    }
    drawTreePhotons(g,photons,true);
  }
  // Physically lit orb forms: a bright elliptical studio light, dark horizon
  // band and curved metal reflection give the forms a visible 3-D volume.
  function metallicOrb(g,o,r,kind='silver',alpha=1){
    if(r<=.5)return;const x=o.x,y=o.y;
    const palette=kind==='gold'?['#fff8d5','#e9c77d','#9d753f','#372d27','#d9af63']:
      kind==='green'?['#f4fff6','#81d9ba','#397e75','#123734','#71a899']:
      ['#ffffff','#d7e7e7','#81959e','#283c49','#b1c6cb'];
    g.save();g.globalAlpha=alpha;
    if(r>9)glow(g,x,y,r*1.5,kind==='gold'?'#e3b96928':kind==='green'?'#8cdec428':'#d5f4ef22',.69);
    g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();
    const body=g.createLinearGradient(x-r*.75,y-r,x+r*.42,y+r);
    body.addColorStop(0,palette[0]);body.addColorStop(.12,palette[1]);body.addColorStop(.36,palette[2]);body.addColorStop(.54,palette[3]);body.addColorStop(.65,palette[2]);body.addColorStop(.88,palette[4]);body.addColorStop(1,palette[3]);
    g.fillStyle=body;g.fillRect(x-r,y-r,2*r,2*r);
    g.fillStyle=radial(g,x-r*.31,y-r*.37,r*.88,[[0,'#ffffffeb'],[.18,'#ffffffa3'],[.54,'#f9ffff30'],[1,'#ffffff00']]);g.fillRect(x-r,y-r,2*r,2*r);
    // broad bent highlight following the curvature of a reflective sphere
    g.fillStyle='#eefaff3e';g.beginPath();g.ellipse(x-r*.18,y-r*.43,r*.66,r*.13,-.38,0,TAU);g.fill();
    g.strokeStyle='#fffdfa66';g.lineWidth=Math.max(.75,r*.025);g.beginPath();g.ellipse(x,y+r*.18,r*.86,r*.24,-.12,.19,Math.PI*.94);g.stroke();
    g.fillStyle='#132a3870';g.beginPath();g.ellipse(x+r*.08,y+r*.52,r*.79,r*.19,.13,0,TAU);g.fill();
    g.restore();g.beginPath();g.arc(x,y,r-.3,0,TAU);g.strokeStyle=kind==='gold'?'#ffeac293':'#ddf4ef8c';g.lineWidth=Math.max(.65,r*.025);g.stroke();g.restore();
  }
  function orbRing(g,m,kind,angle,offset=0,alpha=.55){
    const N=72, pts=[], n=m.r*(kind==='silver'?1.03:.96);
    // Two tilted material-band rings weave behind the suspended spheres.
    for(let j=0;j<=N;j++){
      const a=j/N*TAU+angle, q=.5+Math.sin(a*1.5+offset)*.22;
      pts.push(orbPoint(q,j/N*TAU,angle,m,kind,1.02))
    }
    g.save();g.globalAlpha=alpha;
    for(let j=0;j<N;j++){
      const a=pts[j],b=pts[j+1],z=(a.z+b.z)*.5;g.globalAlpha=clamp(alpha*(.75-z/R),.1,.82);
      line(g,[a,b],kind==='silver'?'#c7d4d6':'#8ac9b8',2.6*(a.s+b.s)*.5);
      line(g,[a,b],kind==='silver'?'#f8e8ca':'#e2f9e9',.75);
    }g.restore();
  }
  function silverMorph(g,m,angle,p,t){
    const low=mobile()||(typeof navigator!=='undefined'&&navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=4),n=low?220:440;
    const gather=smooth(clamp((p-.04)/.25)),burst=smooth(clamp((p-.25)/.30));
    const stageY=m.cy+R*.32,stageR=R*.37;
    // A translucent glass stage, light-rimmed like the reference, supports
    // the transforming photon cloud without copying any figure.
    g.save();g.globalAlpha=.40;
    const ped=g.createRadialGradient(m.cx,stageY,0,m.cx,stageY,stageR);ped.addColorStop(0,'#abcdde35');ped.addColorStop(.70,'#6b93b46b');ped.addColorStop(.85,'#d4eff766');ped.addColorStop(1,'#a8c9df00');
    g.beginPath();g.ellipse(m.cx,stageY,stageR,stageR*.24,0,0,TAU);g.fillStyle=ped;g.fill();
    for(let i=0;i<3;i++){g.beginPath();g.ellipse(m.cx,stageY,stageR*(.42+i*.26),stageR*(.10+i*.065),0,0,TAU);g.strokeStyle=i===2?'#c8e5f2a2':'#88b4d25f';g.lineWidth=i===2?1.6:.8;g.stroke()}g.restore();
    const colors=['#e1f7fbd9','#97e0f2bb','#c6b3f8ba','#bdcdebb5','#f0dfab93'];
    g.save();g.globalCompositeOperation='lighter';
    for(let c=0;c<colors.length;c++){
      g.beginPath();
      for(let i=c;i<n;i+=colors.length){
        const q=rand(i,7),a=i*2.399+angle+(reduced?0:t*.08),vertical=(q-.48)*R*.89;
        const startR=R*(.018+.054*rand(i,6)),start={x:Math.cos(a+q*4)*startR,y:vertical,z:Math.sin(a+q*4)*startR};
        // Gather to a luminous ellipsoid before releasing out into the ring.
        const v=2*q-1,rr=R*(.076+.032*rand(i,13))*Math.sqrt(Math.max(0,1-v*v)),ball={x:Math.cos(a)*rr,y:v*R*.15,z:Math.sin(a)*rr};
        const ringR=m.r*(.82+.29*rand(i,8)),orbit={x:Math.cos(a)*ringR,y:Math.sin(a*2+q*.5)*R*.10+(q-.5)*R*.32,z:Math.sin(a)*ringR};
        const x=lerp(lerp(start.x,ball.x,gather),orbit.x,burst),y=lerp(lerp(start.y,ball.y,gather),orbit.y,burst),z=lerp(lerp(start.z,ball.z,gather),orbit.z,burst);
        const o=orbitProject(x,y,z,m),r=Math.min(3.1,Math.max(.62,(.78+1.44*rand(i,3))*o.s*(1-.30*burst)));
        g.rect(o.x-r*.5,o.y-r*.5,r,r);
      }
      g.fillStyle=colors[c];g.fill();
    }g.restore();
    glow(g,m.cx,m.cy-R*.03,R*.25,'#97d9f43f',.62*(1-.55*burst));glow(g,m.cx+R*.08,m.cy+R*.06,R*.27,'#b7aaf033',.50);
  }
  function silver(g,t,p,id='certifications'){
    const m=orbitGeometry('silver'), progress=progressFor(id,p), angle=progress*TAU;
    const count=orbitCounts.get(id)||9;
    silverMorph(g,m,angle,p,t);
    // Scroll-bound entrance: descending metallic fragments coalesce into a
    // bright weighted sphere, then erupt outward before the certificate ring.
    const drop=smooth(clamp(p/.22)), gather=smooth(clamp((p-.06)/.20)), burst=smooth(clamp((p-.24)/.29)), settle=smooth(clamp((p-.40)/.25));
    const impactY=lerp(-R*.14,m.cy,drop), coreR=R*(.045+.048*gather)*(1-.73*burst);
    const core={x:m.cx,y:impactY,z:0,s:1};
    glow(g,m.cx,impactY,R*(.22+.16*burst),'#c0e1f650',.84*(1-settle*.83));
    if(p<.55){metallicOrb(g,core,coreR,p>.19?'gold':'silver',.57*(1-settle));}
    const shards=[];let n=mobile()?42:76;
    for(let i=0;i<n;i++){
      const a=i*2.399+t*.07, z0=(rand(i,3)-.5)*R*.64;
      const h=(rand(i,2)-.5)*R*.76, side=R*(.045+rand(i,6)*.31);
      const worldX=Math.cos(a)*side*(1-gather*.92)+Math.cos(a)*R*(.13+rand(i,7)*.52)*burst;
      const worldY=lerp(h-R*.15,h*.03,gather)+Math.sin(a)*R*(.08+rand(i,11)*.47)*burst;
      const worldZ=z0*(1-gather*.8)+Math.sin(a*1.7)*R*.38*burst;
      const o=P(worldX,worldY,worldZ,m.cx,impactY,m.f);
      let size=(R*(.004+rand(i,8)*.013))*o.s*(.6+.4*gather)*(1-.48*settle);
      shards.push({o,size,i,a});
    }
    shards.sort((a,b)=>b.o.z-a.o.z);
    for(const {o,size,i,a} of shards){
      const alpha=(.48+rand(i,1)*.46)*(1-settle*.82);
      const color=i%4===0?'gold':'silver';
      if(i%5===0){metallicOrb(g,o,size*1.15,color,alpha);continue}
      g.save();g.globalAlpha=alpha;
      const dx=Math.cos(a)*size,dy=Math.sin(a)*size, p1={x:o.x+dx*2,y:o.y+dy*2},p2={x:o.x-dy*.73,y:o.y+dx*.73},p3={x:o.x-dx,y:o.y-dy},p4={x:o.x+dy*.73,y:o.y-dx*.73};
      path(g,[p1,p2,p3,p4],color==='gold'?'#d6a75e':'#b4cad1');
      path(g,[p1,p2,o],color==='gold'?'#fff1c9':'#f5ffff');
      path(g,[p1,p4,o],color==='gold'?'#795e37':'#536c79');
      if(p<.54)line(g,[p3,{x:lerp(o.x,m.cx,.12),y:lerp(o.y,impactY,.12)-R*.016}],'#e8d8b366',1.0);
      g.restore();
    }
    // Ring rotates even after the burst; those exact orbit nodes match cards.
    let ringAlpha=.16+.74*smooth(clamp((p-.15)/.25));
    orbRing(g,m,'silver',angle,.25,ringAlpha);orbRing(g,m,'silver',angle,1.6,ringAlpha*.42);
    const state=getOrbitState(id,count,progress);
    const nodes=state.anchors.slice().sort((a,b)=>b.z-a.z);
    for(const o of nodes)metallicOrb(g,o,R*(.020+.009*rand(o.index,7))*o.scale,o.index%3===0?'gold':'silver',ringAlpha*.9);
  }
  function green(g,t,p,id='skills'){
    const m=orbitGeometry('green'),progress=progressFor(id,p),angle=progress*TAU,count=orbitCounts.get(id)||7;
    const state=getOrbitState(id,count,progress), pts=[];
    glow(g,m.cx,m.cy,R*.56,'#67c6a92a',.82);glow(g,m.cx+R*.10,m.cy-R*.14,R*.38,'#8d9bd736',.64);
    orbRing(g,m,'green',angle,.32,.59);orbRing(g,m,'green',angle,1.48,.35);
    // Exact card anchor positions surrounded by additional suspended metallic
    // globes. All rotate under the very same scroll-driven camera phase.
    for(const o of state.anchors)pts.push({o:{...o,s:o.scale},r:R*(.035+.022*rand(o.index,6))*o.scale,i:o.index,main:true});
    const N=mobile()?10:17;
    for(let i=0;i<N;i++){
      const phi=i*TAU/N+Math.PI*.13, a=phi+angle, q=.25+rand(i,8)*.5;
      const o=orbPoint(q,phi,angle,m,'green',.74+.34*rand(i,2));
      pts.push({o,r:R*(.012+.019*rand(i,9))*o.s,i,main:false});
    }
    pts.sort((a,b)=>b.o.z-a.o.z);
    for(const {o,r,i,main} of pts){
      // Suspension wires follow the perspective depth and connect individual
      // globes to the upper rig; small curved caps read like floating fixtures.
      const top={x:o.x+Math.sin(i*1.7+angle)*R*.023,y:Math.max(H*.14,o.y-R*(.19+.19*rand(i,7))*o.s)};
      line(g,[top,{x:o.x,y:o.y-r*.91}],'rgba(172,220,203,.27)',.65+o.s*.35);
      if(main){g.fillStyle='#d7dfcf90';g.fillRect(o.x-r*.12,o.y-r*1.12,r*.24,r*.15);}
      metallicOrb(g,o,r,i%3===0?'silver':'green',main?.91:.70);
    }
  }
  // Fractal density cloud sprites are generated once (not loaded externally).
  // The scroll-driven landscape composites them at several parallax depths.
  let fogSprites;
  function hashNoise(x,y,seed){return fract(Math.sin(x*127.1+y*311.7+seed*64.17)*43758.5453);}
  function valueNoise(x,y,seed){
    const ix=Math.floor(x),iy=Math.floor(y),fx=smooth(fract(x)),fy=smooth(fract(y));
    return lerp(lerp(hashNoise(ix,iy,seed),hashNoise(ix+1,iy,seed),fx),lerp(hashNoise(ix,iy+1,seed),hashNoise(ix+1,iy+1,seed),fx),fy)
  }
  function fbm(x,y,seed){let v=0,a=.55;for(let j=0;j<4;j++){v+=a*valueNoise(x,y,seed+j);a*=.49;x*=2.1;y*=2.1}return v}
  function mistTextures(){
    if(fogSprites)return fogSprites;
    fogSprites=[];for(let seed=1;seed<=2;seed++){
      const c=document.createElement('canvas');c.width=144;c.height=52;const x=c.getContext('2d');if(!x||typeof x.createImageData!=='function')continue;
      const img=x.createImageData(c.width,c.height);if(!img?.data)continue;
      for(let y=0;y<c.height;y++)for(let i=0;i<c.width;i++){
        const u=i/c.width,v=y/c.height,outline=Math.pow(Math.sin(Math.PI*u),.72)*Math.pow(Math.sin(Math.PI*v),1.65), f=fbm(u*7.7,v*3.5,seed+19);
        const shadow=.045*Math.sin(u*19+v*8+seed);
        const a=smooth(clamp((f-.24)*2.13))*outline, L=clamp(.72+shadow+f*.37,.62,1), k=(y*c.width+i)*4;
        img.data[k]=Math.round(230*L);img.data[k+1]=Math.round(240*L);img.data[k+2]=Math.round(241*L);img.data[k+3]=Math.round(a*215);
      }
      x.putImageData(img,0,0);fogSprites.push(c)
    }return fogSprites;
  }
  let mountainCache;
  function mountainField(k,num,x){
    if(!mountainCache)mountainCache=[];
    let cache=mountainCache[k];
    if(!cache){
      const start=-.74,step=.00245,values=[];
      for(let i=0;i<1040;i++){
        const xx=start+i*step,rugged=fbm(xx*num*5.7,2.7+k*3.2,k+61),ridge=Math.pow(.5+.5*Math.sin(xx*Math.PI*num+k*.9),1.5)*.58+Math.sin(xx*Math.PI*(num*2.2)+k*2.5)*.18+Math.abs(Math.sin(xx*9.3+k))*.16;
        values.push(ridge+rugged*.40+.28);
      }cache=mountainCache[k]={start,step,values};
    }
    const d=clamp((x-cache.start)/cache.step,0,cache.values.length-1),j=Math.floor(d);return lerp(cache.values[j],cache.values[Math.min(j+1,cache.values.length-1)],d-j);
  }
  function cloud(g,t,p){
    let sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#678090');sky.addColorStop(.30,'#9db5bd');sky.addColorStop(.55,'#d4dfd9');sky.addColorStop(.74,'#bac9c3');sky.addColorStop(1,'#1b3845');g.fillStyle=sky;g.fillRect(0,0,W,H);
    const horizon=H*.755;
    glow(g,W*.68+px()*R*.025,H*.22+py()*R*.020,R*.53,'#f6dcb072',.8);
    const mountains=[['#c6d6da',.60,.23,1.05],['#9fb3bc',.66,.26,1.8],['#718a95',.71,.28,2.4],['#486775',.76,.24,3.4],['#274653',.81,.18,4.3]];
    let reflected=[];
    for(let k=0;k<mountains.length;k++){
      const [col,base,ht,num]=mountains[k], pts=[];let stride=8;
      for(let x=-8;x<=W+stride;x+=stride){
        const d=.24+k*.18,xx=(x-px()*R*.085*d)/W-p*.065*(k+1),ridge=mountainField(k,num,xx);
        pts.push({x,y:H*(base-ht*ridge)+py()*R*.052*d});
      }
      const grad=g.createLinearGradient(0,H*(base-ht),0,H*base);grad.addColorStop(0,col);grad.addColorStop(1,k<2?'#9caaa8':k===2?'#647d83':'#314f5a');
      path(g,[{x:-20,y:horizon+R*.20},...pts,{x:W+20,y:horizon+R*.20}],grad);
      reflected.push({pts,col});
      // Eroded ridge faces and snow-lit gullies, shaded per terrain slope.
      for(let i=2;i<pts.length-2;i+=3){
        let q=pts[i],prev=pts[i-1],next=pts[i+1];
        if(q.y<prev.y&&q.y<next.y){
          const len=R*(.035+.11*rand(i,k)), u=q.x+(rand(i,k+18)-.32)*R*.05;
          path(g,[q,{x:u-len*.21,y:q.y+len},{x:u+len*.34,y:q.y+len*.64}],k<2?'#edeee33a':'#c2d0c522');
          line(g,[q,{x:u,y:q.y+len*.68}],k<2?'#c8d6d83c':'#12344036',.78)
        }
      }
      // Low ridgeline mist makes silhouettes recede instead of flat layers.
      g.fillStyle=radial(g,W*.57+px()*R*.04*(k+1)/5,H*(base-.02)+py()*R*.03*(k+1)/5,R*.6,[[0,'#d8e4de27'],[1,'#d8e4de00']]);g.fillRect(0,0,W,horizon);
    }
    // Reflective water / glass-like horizon. Mirror distant terrain with a
    // restrained vertical distortion and fading opacity, then add real ripples.
    let water=g.createLinearGradient(0,horizon,0,H);water.addColorStop(0,'#819a9ca1');water.addColorStop(.17,'#5a7987b2');water.addColorStop(1,'#173441');g.fillStyle=water;g.fillRect(0,horizon,W,H-horizon);
    g.save();g.beginPath();g.rect(0,horizon,W,H-horizon);g.clip();
    for(let k=0;k<reflected.length;k++){
      const a=reflected[k];g.globalAlpha=.17-k*.025;
      path(g,[{x:-20,y:horizon},...a.pts.map((q,j)=>({x:q.x+Math.sin(j*.16+t*.19)*9,y:horizon+(horizon-q.y)*.48})),{x:W+20,y:horizon}],a.col);
    }g.restore();
    for(let i=0;i<65;i++){
      const q=rand(i,2),y=lerp(horizon+2,H,q*q)+py()*R*.018*q,x=fract(rand(i,3)+t*.004+Math.sin(q*4)*.02+px()*R*.066*q/W)*W,w=R*(.015+rand(i,5)*(.03+q*.15));
      line(g,[{x:x-w*.5,y},{x:x+w*.5,y}],'rgba(203,229,228,'+(.025+rand(i,7)*.105)+')',.5+q*.68);
      if(i%6===0)line(g,[{x:W*.68-w*.35,y},{x:W*.68+w*.35,y}],'#fff2c34b',.78);
    }
    const waterGlow=radial(g,W*.68,horizon,R*.42,[[0,'#e6d7a34f'],[.5,'#dae2c41a'],[1,'#e8e9d100']]);g.fillStyle=waterGlow;g.fillRect(0,horizon,W,H-horizon);
    // Rich noise-textured cloud volume in front of and between the ranges.
    const sprites=mistTextures();
    for(let layer=0;layer<5;layer++){
      const yc=H*(.16+layer*.146),speed=(layer+1)*6;
      for(let i=0;i<6;i++){
        const width=R*(.55+rand(i,layer+40)*.76), height=width*(.16+layer*.025);
        const depth=.30+layer*.22,x=fract(rand(i,layer+12)+t*speed/(W+width)+p*.11*(layer+1)+px()*R*.11*depth/(W+width))*(W+width)-width*.5;
        const y=yc+(rand(i,layer+22)-.5)*H*.12+py()*R*.069*depth;
        if(sprites.length){g.globalAlpha=.38+layer*.067;g.drawImage(sprites[(layer+i)%sprites.length],x-width*.5,y-height*.5,width,height);g.globalAlpha=1;}
        else {const q=radial(g,x,y,width*.52,[[0,'#d9e3de70'],[.55,'#b6c9cb28'],[1,'#d9e3de00']]);g.save();g.translate(x,y);g.scale(1,.25);g.translate(-x,-y);g.fillStyle=q;g.fillRect(x-width*.55,y-width*.55,width*1.1,width*1.1);g.restore();}
      }
    }
    // A small distant paper-bird flock slips through the cloud valley.
    // Movement stays behind the contact text, in the upper right scenery.
    const flight=fract(t*.026+p*.26),fx=lerp(W*.25,W*1.20,flight)+px()*R*.052,fy=H*(.16+.035*Math.sin(flight*TAU))+py()*R*.038;
    g.save();
    for(let i=0;i<12;i++){
      const depth=.48+.52*rand(i,3),row=Math.ceil(i/2),side=i===0?0:i%2?1:-1;
      const x=fx-row*R*.027,y=fy+side*row*R*.011+Math.sin(i*.7+flight*TAU)*R*.007,z=R*(.008+.006*depth);
      const flap=Math.sin(t*(4.6+depth*.65)+i*.78),span=z*(.46+.42*Math.abs(flap)),lift=z*(.46+.35*flap);
      g.save();g.translate(x,y);g.rotate(.035+Math.sin(flight*TAU)*.10);g.globalAlpha=.29+.34*depth;
      // Wing tips lift and fold independently around a narrow body; the
      // flock remains a small atmospheric silhouette, never a foreground UI.
      g.fillStyle='#294553';g.beginPath();g.moveTo(z*.72,0);g.quadraticCurveTo(z*.10,-z*.12,-z*.60,-lift);g.quadraticCurveTo(-z*.28,-span*.47,-z*.08,0);g.quadraticCurveTo(-z*.40,span*.50,-z*.72,lift);g.quadraticCurveTo(z*.10,z*.13,z*.72,0);g.closePath();g.fill();
      g.strokeStyle='#dce9e35e';g.lineWidth=.55;g.beginPath();g.moveTo(-z*.57,-lift*.85);g.quadraticCurveTo(-z*.13,-z*.12,z*.54,0);g.stroke();g.restore();
    }g.restore();
    let veil=g.createLinearGradient(0,0,0,H);veil.addColorStop(0,'#14253435');veil.addColorStop(.4,'#101d292a');veil.addColorStop(1,'#0c192995');g.fillStyle=veil;g.fillRect(0,0,W,H);
  }
  const renders={paper,portal,about,dna,skeleton,silver,green,cloud};
  function draw(g,name,t,p,id){reset(g);if(name!=='cloud'&&name!=='portal')bg(g,name,t);if(name==='paper')paper(g,t,p,Math.max(0,(performance.now()-(sceneTimes[name]||initial))/1000));else if(name==='dna'||name==='skeleton'||name==='silver'||name==='green')renders[name](g,t,p,id||undefined);else (renders[name]||about)(g,t,p);}
  let sectionGeometry=null;
  function invalidateGeometry(){sectionGeometry=null;dirty=true;request()}
  if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(invalidateGeometry);for(const s of navSections)ro.observe(s);}
  function state(){
    let y=scrollY+H*.50;
    const sections=sectionGeometry||(sectionGeometry=navSections.map(s=>({el:s, top:s.offsetTop, height:s.offsetHeight, name:s.id==='achievements'?'silver':s.dataset.world})));
    let idx=sharedChapter?sections.findIndex(s=>s.el.id===sharedChapter):-1;if(idx<0)idx=sections.findIndex(s=>y>=s.top&&y<s.top+s.height); if(idx<0)idx=y<sections[0].top?0:sections.length-1;
    let s=sections[idx];if(forced)s={...s,name:forced};
    return {name:s.name,id:s.el.id,p:clamp((y-s.top)/Math.max(1,s.height))};
  }
  function frame(ms){
    raf=0;
    if(document.hidden)return;
    if((busy&&!transitionReveal)||document.querySelector('dialog[open]'))return;
    const s=state(),light=s.name==='paper'||s.name==='portal'||s.name==='about',modest=W<900||(typeof navigator!=='undefined'&&navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=4),interval=light&&!modest?15:modest?31:24;
    if(!reduced&&ms-lastT<interval){request();return;}
    if(reduced&&!dirty)return;
    const needsDraw=dirty;dirty=false;if(busy)transitionReveal=false;const dt=lastT?ms-lastT:25;lastT=ms;const parallaxChanged=dampPointer(dt);
    let t=reduced?2:(ms-initial)/1000;
    if(!sceneTimes[s.name])sceneTimes[s.name]=performance.now();
    const key=s.name+':'+s.id,changed=activeWorldKey!==key;
    if(changed){
      // Copy the already-rendered outgoing frame once. The incoming world
      // is the only live scene rendered during the 300ms dissolve.
      if(activeWorldKey&&!reduced&&!busy){
        bctx.setTransform(1,0,0,1,0,0);bctx.globalAlpha=1;bctx.clearRect(0,0,B.width,B.height);bctx.drawImage(canvas,0,0);dissolveStart=ms;
      }else dissolveStart=-1;
      activeWorldKey=key;
    }
    const blend=dissolveStart<0?1:clamp((ms-dissolveStart)/380);
    if((s.name==='skeleton'||s.name==='about')&&!changed&&blend>=1&&!needsDraw&&!parallaxChanged&&!reduced&&performance.now()-sceneTimes[s.name]>(s.name==='skeleton'?1350:600))return;
    draw(ctx,s.name,t,s.p,s.id);
    if(blend<1){
      const eased=smooth(blend),scale=1,w=canvas.width,h=canvas.height;ctx.setTransform(1,0,0,1,0,0);
      ctx.globalAlpha=1-eased;ctx.drawImage(B,(w-w*scale)*.5,(h-h*scale)*.5,w*scale,h*scale);ctx.globalAlpha=1;
    }else dissolveStart=-1;
    if(parallaxChanged)emitParallax();
    const pointerMoving=Math.abs(pointerX-targetX)+Math.abs(pointerY-targetY)>.001;
    const settledStatic=(s.name==='skeleton'||s.name==='about')&&blend>=1&&performance.now()-sceneTimes[s.name]>(s.name==='skeleton'?1350:600)&&!pointerMoving;
    if(!reduced&&!settledStatic)request();
  }
  function request(){if(!raf&&!document.hidden)raf=requestAnimationFrame(frame)}
  function onScroll(){dirty=true;request()}
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',size,{passive:true});
  addEventListener('pointermove',e=>{if(reduced||e.pointerType==='touch'||!W||!H)return;targetX=clamp(e.clientX/W);targetY=clamp(e.clientY/H);dirty=true;request();},{passive:true});
  addEventListener('pointerout',e=>{if(!e.relatedTarget)resetPointer()},{passive:true});
  addEventListener('pointerleave',resetPointer,{passive:true});addEventListener('pointercancel',resetPointer,{passive:true});addEventListener('blur',resetPointer);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){dirty=true;request()}else {targetX=targetY=.5;if(raf){cancelAnimationFrame(raf);raf=0}}});
  document.addEventListener('close',()=>{dirty=true;request()},true);
  const prefers=matchMedia('(prefers-reduced-motion: reduce)');prefers.addEventListener?.('change',e=>setReduced(e.matches));
  function setReduced(value){reduced=!!value;if(reduced){pointerX=pointerY=targetX=targetY=.5;emitParallax()}dirty=true;request();}
  function transition(callback){
    if(typeof callback!=='function')callback=()=>{};
    if(busy)return Promise.resolve(false);
    if(reduced){callback();return Promise.resolve(true)}
    const div=document.getElementById('travel'), cv=document.getElementById('travelCanvas');if(!div||!cv){callback();return Promise.resolve(true)}
    const g=cv.getContext('2d');if(!g){callback();return Promise.resolve(true)}
    busy=true;transitionReveal=false;const dialog=document.querySelector('dialog[open]');
    if(dialog)dialog.appendChild(div);
    cv.width=Math.round(W*D);cv.height=Math.round(H*D);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(canvas,0,0,cv.width,cv.height);div.classList.add('show');div.style.opacity='1';const start=performance.now();let swapped=false;
    return new Promise(resolve=>{
      function finish(){div.classList.remove('show');div.style.opacity='';document.body.appendChild(div);busy=false;transitionReveal=false;dirty=true;request();resolve(true)}
      function loop(now){
        const u=clamp((now-start)/300);div.style.opacity=String(1-smooth(clamp((u-.08)/.92)));
        if(!swapped&&u>=.08){swapped=true;try{callback()}catch(err){console.error(err)}transitionReveal=true;dirty=true;request();const active=document.querySelector('dialog[open]');(active||document.body).appendChild(div)}
        if(u<1)requestAnimationFrame(loop);else{if(!swapped)callback();finish();}
      }
      requestAnimationFrame(loop);
    })
  }
  window.CinematicMotion={setReduced,transition,getParallaxState,replayOpening(){titlePoints=null;glyphOrigins=null;sceneTimes.paper=performance.now();dirty=true;request()},getOrbitState,setActiveChapter(id){if(sharedChapter===id)return;sharedChapter=id||null;targetX=targetY=.5;dirty=true;request()},setOrbitProgress(sceneId,p){if(p==null){if(!orbitOverrides.has(sceneId))return;orbitOverrides.delete(sceneId)}else{const q=clamp(p),previous=orbitOverrides.get(sceneId);if(previous!=null&&Math.abs(previous-q)<.00035)return;orbitOverrides.set(sceneId,q)}dirty=true;request()},setScene(name){const next=name||null;if(forced===next)return;forced=next;dirty=true;request()},get reduced(){return reduced}};
  size();
})();
