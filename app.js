/* Editable content + accessible cinematic interaction layer. */
(()=>{"use strict";const $=id=>document.getElementById(id),reduceQuery=matchMedia("(prefers-reduced-motion: reduce)");const motionOverride=new URLSearchParams(location.search).get("motion");let reduced=motionOverride==="on"?false:motionOverride==="off"?true:reduceQuery.matches,activeScene="home",busy=false;const scenes=[...document.querySelectorAll("[data-world]")],nav=[...document.querySelectorAll("nav a")],ann=$("announcer");let lastNav="";
let fxAudio=null,fxNoise=null,fxEnabled=true,lastFx={click:0,grain:0,shift:0};
function unlockFX(){try{if(!fxAudio){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;fxAudio=new C();const n=Math.floor(fxAudio.sampleRate*.21);fxNoise=fxAudio.createBuffer(1,n,fxAudio.sampleRate);const a=fxNoise.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);}if(fxAudio.state==="suspended")fxAudio.resume().catch(()=>{});}catch(_){}}
function playFX(kind){
 if(!fxEnabled||!fxAudio||fxAudio.state!=="running"||document.hidden)return;
 const now=performance.now(),gap=kind==="grain"?125:kind==="shift"?450:75;if(now-lastFx[kind]<gap)return;lastFx[kind]=now;
 try{const t=fxAudio.currentTime,d=kind==="click"?.038:kind==="grain"?.11:.20,volume=kind==="click"?.035:kind==="grain"?.022:.028,g=fxAudio.createGain();g.connect(fxAudio.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 if(kind==="click"){const o=fxAudio.createOscillator();o.type="triangle";o.frequency.setValueAtTime(1120,t);o.frequency.exponentialRampToValueAtTime(420,t+d);o.connect(g);o.start(t);o.stop(t+d);}
 else{const n=fxAudio.createBufferSource(),f=fxAudio.createBiquadFilter();n.buffer=fxNoise;f.type="bandpass";f.Q.value=.7;f.frequency.setValueAtTime(kind==="grain"?1850:480,t);f.frequency.exponentialRampToValueAtTime(kind==="grain"?820:1750,t+d);n.connect(f);f.connect(g);n.start(t);n.stop(t+d);}}
 catch(_){}
}
document.addEventListener("pointerdown",e=>{if(!e.isTrusted)return;unlockFX();if(e.target.closest?.("button:not([disabled]),a,[role=button]"))playFX("click")},{capture:true,passive:true});
document.addEventListener("click",e=>{if(e.isTrusted&&e.target.closest?.("button:not([disabled]),a,[role=button]"))playFX("click")},{capture:true,passive:true});
document.addEventListener("keydown",e=>{if(e.isTrusted&&(e.key==="Enter"||e.key===" ")){unlockFX();if(e.target.closest?.("button:not([disabled]),a,[role=button]"))playFX("click")}},{capture:true,passive:true});
const chapterShimmer=document.createElement("div");chapterShimmer.className="chapter-shimmer";chapterShimmer.setAttribute("aria-hidden","true");document.body.appendChild(chapterShimmer);
let handoffAnimation=null;
function chapterHandoff(){if(reduced)return;playFX("shift");if(!chapterShimmer.animate)return;handoffAnimation?.cancel();handoffAnimation=chapterShimmer.animate([{transform:"translate3d(0,-26vh,0)",opacity:0},{transform:"translate3d(0,0,0)",opacity:.55,offset:.45},{transform:"translate3d(0,26vh,0)",opacity:0}],{duration:380,easing:"cubic-bezier(.22,.65,.3,1)"});}

const exp=[
{type:"INTERNSHIP / AUG–NOV 2025",title:"Maven Silicon",role:"VLSI Design Intern",description:"Worked with engineering specifications, design verification, technical documentation and a team walkthrough."},
{type:"INTERNSHIP / JAN–JUN 2025",title:"ULOG3",role:"Embedded Intern",description:"Contributed to integration testing, troubleshooting, operational logs and technical reports."}
];
const certs=[
 {
  "type": "NPTEL • ELITE",
  "title": "Microsensors and Nanosensors",
  "role": "NPTEL · IIT Guwahati",
  "description": "12-week course · Jul–Oct 2026",
  "image": "certificates/nptel-microsensors-thumb.webp",
  "thumb": "certificates/nptel-microsensors-thumb.webp"
 },
 {
  "type": "NPTEL • ELITE",
  "title": "Sensors and Actuators",
  "role": "NPTEL · IISc Bangalore",
  "description": "12-week course · Jan–Apr 2026",
  "image": "certificates/nptel-sensors-actuators-thumb.webp",
  "thumb": "certificates/nptel-sensors-actuators-thumb.webp"
 },
 {
  "type": "NPTEL • ELITE",
  "title": "Introduction to Industry 4.0 and Industrial Internet of Things",
  "role": "NPTEL · IIT Kharagpur",
  "description": "12-week course · Jul–Oct 2025",
  "image": "certificates/nptel-industry-iot-thumb.webp",
  "thumb": "certificates/nptel-industry-iot-thumb.webp"
 },
 {
  "type": "TECHNICAL EVENT CERTIFICATE",
  "title": "Networking with Linux",
  "role": "Takshashila 2025 · Chennai Institute of Technology",
  "description": "Technical event participation · February 2025",
  "image": "certificates/scan-3-thumb.webp",
  "thumb": "certificates/scan-3-thumb.webp"
 }
];
const awards=[
 {
  "type": "GRAND FINALIST",
  "title": "SEMICON India Hackathon 2026",
  "role": "KLA track · Team E.D.I.T.H.",
  "description": "One of five finalist teams in the KLA track; grand finale participation certificate.",
  "image": "certificates/scan-5-thumb.webp",
  "thumb": "certificates/scan-5-thumb.webp",
  "link": "https://i4c.in/hackathon-2026/"
 },
 {
  "type": "FIRST RUNNER-UP",
  "title": "Rajasthan DigiFest × TiE Global",
  "role": "Digital Agriculture & Farmer Support",
  "description": "Category first runner-up · December 2025.",
  "image": "certificates/scan-2-thumb.webp",
  "thumb": "certificates/scan-2-thumb.webp"
 },
 {
  "type": "PARTICIPATION CERTIFICATE",
  "title": "Rajasthan DigiFest × TiE Global",
  "role": "Hackathon participant · December 2025",
  "description": "Organizer-issued participation certificate.",
  "image": "certificates/scan-1-thumb.webp",
  "thumb": "certificates/scan-1-thumb.webp"
 },
 {
  "type": "PARTICIPATION CERTIFICATE",
  "title": "SVCE iCube 4.0",
  "role": "National-level intercollegiate technical event",
  "description": "Participation certificate · February 2025.",
  "image": "certificates/scan-4-thumb.webp",
  "thumb": "certificates/scan-4-thumb.webp"
 },
 {
  "type": "PARTICIPATION CERTIFICATE",
  "title": "Silicon Sprint 2026",
  "role": "NIT Karnataka, Surathkal · Team E.D.I.T.H.",
  "description": "Organizer-issued participation certificate.",
  "image": "certificates/silicon-sprint-thumb.webp",
  "thumb": "certificates/silicon-sprint-thumb.webp"
 },
 {
  "type": "PARTICIPATION CERTIFICATE",
  "title": "TVS Credit E.P.I.C 8.0",
  "role": "IT Challenge · Team LUMEN",
  "description": "Participation · 10 October 2026.",
  "image": "certificates/tvs-epic-thumb.webp",
  "thumb": "certificates/tvs-epic-thumb.webp"
 },
 {
  "type": "ROUND 1 PARTICIPATION",
  "title": "Adobe India Hackathon",
  "role": "Adobe · Round 1",
  "description": "Online MCQ assessment and coding round.",
  "image": "certificates/adobe-india-thumb.webp",
  "thumb": "certificates/adobe-india-thumb.webp"
 },
 {
  "type": "PARTICIPATION CERTIFICATE",
  "title": "Electrothon — Echoes of Innovation",
  "role": "Chennai Institute of Technology · Team Luminix",
  "description": "Organizer-issued participation certificate.",
  "image": "certificates/electrothon-thumb.webp",
  "thumb": "certificates/electrothon-thumb.webp"
 },
 {
  "type": "PARTICIPATION CERTIFICATE",
  "title": "ComSoc HackX 2025",
  "role": "Chandigarh University",
  "description": "Organizer-issued participation certificate.",
  "image": "certificates/comsoc-hackx-thumb.webp",
  "thumb": "certificates/comsoc-hackx-thumb.webp"
 },
 {
  "type": "PARTICIPATION CERTIFICATE",
  "title": "HackChrono",
  "role": "Chandigarh University",
  "description": "Organizer-issued participation certificate.",
  "image": "certificates/hackchrono-thumb.webp",
  "thumb": "certificates/hackchrono-thumb.webp"
 },
 {
  "type": "PARTICIPATION CERTIFICATE",
  "title": "TechExpo",
  "role": "IIT Guwahati",
  "description": "Organizer-issued participation certificate.",
  "image": "certificates/techexpo-thumb.webp",
  "thumb": "certificates/techexpo-thumb.webp"
 },
 {
  "type": "PARTICIPATION CERTIFICATE",
  "title": "Anveshan Startup Challenge 1.0",
  "role": "IIM Indore",
  "description": "Organizer-issued participation certificate.",
  "image": "certificates/anveshan-thumb.webp",
  "thumb": "certificates/anveshan-thumb.webp"
 },
 {
  "type": "ROUND 1 PARTICIPATION",
  "title": "Far Away",
  "role": "Zuup · Team Kairo Gijutsusha",
  "description": "Online MVP submission round.",
  "image": "certificates/far-away-thumb.webp",
  "thumb": "certificates/far-away-thumb.webp"
 },
 {
  "type": "ONLINE ROUND PARTICIPATION",
  "title": "Hack for Green Bharat Hackathon",
  "role": "Tech Masters India · Team Lumen",
  "description": "Organizer-issued online round participation certificate.",
  "image": "certificates/green-bharat-thumb.webp",
  "thumb": "certificates/green-bharat-thumb.webp"
 },
 {
  "type": "ONLINE QUIZ PARTICIPATION",
  "title": "Building India Case Study Competition 2027",
  "role": "Online quiz round",
  "description": "Participation certificate · 5 December.",
  "image": "certificates/building-india-thumb.webp",
  "thumb": "certificates/building-india-thumb.webp"
 },
 {
  "type": "QUIZ PARTICIPATION",
  "title": "Tata Imagination Challenge 2026",
  "role": "Tata Group",
  "description": "Tata Quiz participation certificate.",
  "image": "certificates/tata-imagination-thumb.webp",
  "thumb": "certificates/tata-imagination-thumb.webp"
 }
];
const skillGroups=[{type:"LANGUAGES",title:"Programming",tags:["Python","C","Java"]},{type:"DEVELOPMENT",title:"Application Development",tags:["React","MongoDB"]},{type:"INTELLIGENCE",title:"AI & Computer Vision",tags:["PyTorch","TensorFlow","OpenCV","YOLO","NumPy","Scikit-learn"]},{type:"ENGINEERING PRACTICE",title:"Team Development",tags:["Testing","Technical documentation","Team leadership"]}];
const projectVisuals=[
 {label:"FIELD CONTEXT PHOTO",credit:"Paddy fields of Ramanathapuram, Tamil Nadu — Karthik jeyaraman (cropped), Wikimedia Commons, CC BY 4.0.",source:"https://commons.wikimedia.org/wiki/File:Paddy_fields_of_Ramanathapuram_Tamilnadu_India.jpg",license:"https://creativecommons.org/licenses/by/4.0/"},
 {label:"DEVELOPER WORKSPACE PHOTO",credit:"ComputerProgrammer — Free-Photos/Pixabay (cropped), CC0 1.0; illustrative context, not app UI.",source:"https://commons.wikimedia.org/wiki/File:ComputerProgrammer.jpg",license:"https://creativecommons.org/publicdomain/zero/1.0/"},
 {label:"ACTUAL DEMO SCREENSHOT",credit:"StockOps supplied Owner Edition preview (demo values)."},
 {label:"TESTING CONTEXT PHOTO",credit:"Analytics graphs on a MacBook screen — Luis Llerena (cropped), CC0 1.0; illustrative context, not app UI.",source:"https://commons.wikimedia.org/wiki/File:Analytics_graphs_on_a_MacBook_screen.jpg",license:"https://creativecommons.org/publicdomain/zero/1.0/"}
];
const projectIdeas=[
 "A regional-language farming assistant providing crop guidance, scheme information and crop disease support, with online/offline access.",
 "A local workflow runner that executes dependent steps and shows where a process fails.",
 "A local inventory dashboard that brings stock counts, movement history and replenishment insights into one workspace.",
 "A local text regression checker that compares expected phrases with candidate responses and records pass/fail results."
];
const groups={experience:{element:$("experienceGallery"),items:exp},projects:{element:$("projectGallery"),items:projects.map((p,i)=>({type:p.kind,title:p.title,role:"",description:p.summary,index:i,visual:projectVisuals[i],art:["art/vidhai.webp","art/flowtrace.webp","art/stockops.webp","art/modelgate.webp"][i]}))},certifications:{element:$("certificateGallery"),items:certs},achievements:{element:$("awardGallery"),items:awards},skills:{element:$("skillGallery"),items:skillGroups}};
const esc=s=>String(s||"").replace(/[&<>"']/g,z=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[z]));
let currentProject=0,returnFocus=null,detail=$("detail");
const spatialNames=new Set(["experience","projects","achievements","certifications","skills"]), dwellTimes={experience:1850,projects:3000,certifications:2800,achievements:2800,skills:2200}, clamp01=v=>Math.max(0,Math.min(1,v));
function isSpatial(name){return spatialNames.has(name)&&!reduced&&window.CinematicMotion?.getOrbitState;}
function setCardFocus(name,g,card,i,front,visible=true){const focusKey=(front?"1":"0")+(visible?"1":"0");if(card.dataset.focusKey===focusKey)return;card.dataset.focusKey=focusKey;card.classList.toggle("front",front);card.inert=!visible;card.setAttribute("aria-hidden",String(!visible));card.tabIndex=front?0:-1;if(front&&!reduced&&!credentialGroup(name)&&innerWidth>720&&card.querySelector(".bloom-word"))requestAnimationFrame(()=>headingParticleBloom(card));(card._interactive||(card._interactive=[...card.querySelectorAll("a,button")])).forEach(link=>link.tabIndex=front?0:-1);}
function drawCounter(name,g){const label=g.counter||(g.counter=document.querySelector(`[data-controls="${name}"] .counter`));const value=`${String(g.current+1).padStart(2,"0")} / ${String(g.items.length).padStart(2,"0")}`;if(label&&label.textContent!==value)label.textContent=value;}
const credentialGroup=name=>name==="certifications"||name==="achievements";
function paintCredentialCarousel(name,g,progress){
 const count=g.items.length,angle=((progress%1)+1)%1*count,front=((Math.round(angle)%count)+count)%count;
 const w=innerWidth,h=innerHeight,mobile=w<900,r=g.galleryRect||g.element.getBoundingClientRect();
 const cx=mobile?w*.5:w*.74,cy=mobile?h*.53:h*.48;
 const width=mobile?Math.min(w*.80,342):Math.min(w*.40,460);
 if(g.current!==front){g.current=front;drawCounter(name,g)}
 g.cards.forEach((card,i)=>{
  let off=i-angle;while(off>count/2)off-=count;while(off< -count/2)off+=count;
  const dist=Math.abs(off),visible=dist<2.15,isFront=i===front;
  if(card.hidden===visible)card.hidden=!visible;
  if(!visible){setCardFocus(name,g,card,i,false,false);return}
  const scale=1-.18*Math.min(2,dist),radius=mobile?w*.16:w*.14;
  const x=cx+Math.sin(off*.75)*radius,y=cy+Math.min(2,dist)**2*7;
  if(card._width!==width){card.style.width=width+"px";card._width=width;}card.style.transform=`translate3d(calc(-50% + ${(x-r.left-r.width*.5).toFixed(1)}px),calc(-50% + ${(y-r.top-r.height*.5).toFixed(1)}px),0) perspective(1000px) rotateY(${off*23}deg) scale(${scale})`;
  card.style.opacity=isFront?"1":String(Math.max(.12,.58-dist*.18));card.style.filter="none";card.style.zIndex=String(9000-Math.round(dist*1000));
  setCardFocus(name,g,card,i,isFront,true);
 });
 if(g.lines)g.lines.style.display="none";
}
function paintSpatial(name,progress){
  const g=groups[name];if(!g.cards||activeScene!==name)return;
  const world=window.CinematicMotion, n=g.items.length;
  world.setOrbitProgress(name,progress);
  const st=world.getOrbitState(name,n,progress);const yNow=scrollY;if(!g.galleryRect||g.galleryRectY!==yNow){g.galleryRect=g.element.getBoundingClientRect();g.galleryRectY=yNow;}if(credentialGroup(name)){paintCredentialCarousel(name,g,progress);return;}const r=g.galleryRect;if(!g.panelSizes||g.panelSizes.length!==n)g.panelSizes=g.cards.map(card=>({w:card.offsetWidth,h:card.offsetHeight}));
  let foreground=st.anchors.reduce((a,b)=>!a||b.z<a.z?b:a,null);if(!foreground)return;const previously=st.anchors[g.current];if(previously&&previously.z<=foreground.z+innerHeight*.025)foreground=previously;const targetDist=(g.targetProgress??0)-progress;if(g.requestedFront!=null&&Math.abs(targetDist-Math.round(targetDist))<.035)foreground=st.anchors[g.requestedFront]||foreground;if(g.lines&&g.lines.dataset.size!==`${r.width},${r.height}`){g.lines.dataset.size=`${r.width},${r.height}`;g.lines.setAttribute("viewBox",`0 0 ${Math.max(1,r.width)} ${Math.max(1,r.height)}`);}
  if(g.current!==foreground.index){g.current=foreground.index;drawCounter(name,g);g.element.classList.add("has-focus");}
  const mobile=innerWidth<900;
  g.cards.forEach((card,i)=>{
    const a=st.anchors[i],front=i===foreground.index;
    const depth=Math.max(.45,Math.min(1.22,a.scale));
    const focusWeight=clamp01(1-(a.z-foreground.z)/(innerHeight*.34));
    // Anchor the center directly on the rendered 3-D sculpture. Project surface
    // tilts with the same phase, rather than an independent carousel.
    const faceAngle=Math.sin(a.angle)*(52-44*focusWeight);
    const scale=(.50+.42*focusWeight)*(mobile?.88:1)*depth;const panelW=g.panelSizes[i].w*scale,panelH=g.panelSizes[i].h*scale;const pad=mobile?12:35;const maxX=innerWidth-panelW*.5-pad,minX=mobile?panelW*.5+pad:innerWidth*.39+panelW*.45;const minY=mobile?Math.min(innerHeight-panelH*.5-66,innerHeight*.31+panelH*.5):88+panelH*.5;const maxY=innerHeight-panelH*.5-(mobile?83:125);const x=Math.max(Math.min(minX,maxX),Math.min(maxX,a.x)),y=Math.max(Math.min(minY,maxY),Math.min(maxY,a.y));
    // Move composited layers only; do not animate layout coordinates.
    card.style.transform=`translate3d(calc(-50% + ${(x-r.left-r.width*.5).toFixed(2)}px),calc(-50% + ${(y-r.top-r.height*.5).toFixed(2)}px),0) perspective(1050px) rotateY(calc(${faceAngle}deg + var(--card-ry,0deg))) rotateX(var(--card-rx,0deg)) rotateZ(${front?0:Math.sin(a.angle)*8}deg) scale(${scale})`;
    card.style.opacity=String(.22+.78*focusWeight);
    card.style.filter="none";
    card.style.zIndex=String(Math.round(5000-a.z*8)+(front?4000:0));
    if(g.lines){const line=g.lines.children[i];line.setAttribute("x1",a.x-r.left);line.setAttribute("y1",a.y-r.top);line.setAttribute("x2",x-r.left);line.setAttribute("y2",y-r.top);line.setAttribute("opacity",front?".8":".2");}setCardFocus(name,g,card,i,front,true);
  });
  const h=g.heading||(g.heading=g.element.closest(".scene").querySelector(".section-top"));
  if(h&&!h.dataset.stable){h.dataset.stable="1";h.style.setProperty("--focus-angle","0deg");h.style.setProperty("--focus-pop","1")}
  drawCounter(name,g);
}
function paintGallery(name){
  const g=groups[name];if(reduced){g.cards.forEach((card,i)=>{card.hidden=false;delete card.dataset.focusKey;card.removeAttribute("style");card.inert=false;card.removeAttribute("aria-hidden");card.classList.add("front");card.tabIndex=0;card.querySelectorAll("a,button").forEach(x=>x.tabIndex=0)});drawCounter(name,g);return;}if(isSpatial(name)){if(activeScene===name)paintSpatial(name,g.visualProgress??0);return}
  const n=g.items.length;g.cards.forEach((card,i)=>{let offset=(i-g.current+n)%n;if(offset>n/2)offset-=n;const abs=Math.abs(offset);const visible=abs<=2;const x=offset*(innerWidth<721?74:148);const z=-abs*145;const scale=1-abs*.1;const y=name==="certifications"?Math.sin(offset*Math.PI/3)*34:abs*14;const rot=name==="certifications"?offset*14:offset*-28;card.style.left="50%";card.style.top="50%";card.style.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,${z}px) rotateY(calc(${rot}deg + var(--card-ry,0deg))) rotateX(var(--card-rx,0deg)) rotateZ(${name==="certifications"?offset*5:0}deg) scale(${scale})`;card.style.opacity=visible?String(1-abs*.27):"0";card.style.zIndex=String(100-abs);card.style.filter=abs?'brightness(.7)':'none';setCardFocus(name,g,card,i,offset===0,visible);});drawCounter(name,g);
}
function shift(name,delta,explicit,automatic=false){const g=groups[name];g.autoDue=performance.now()+dwellTimes[name]+(automatic?350:0);const wanted=explicit===undefined?(g.current+delta+g.items.length)%g.items.length:explicit;if(isSpatial(name)){const st=window.CinematicMotion.getOrbitState(name,g.items.length,g.visualProgress??0);let destination=credentialGroup(name)?wanted/g.items.length:st.anchors[wanted].frontProgress;const current=g.visualProgress??0;destination+=Math.round(current-destination);g.manualProgress=destination;g.targetProgress=g.manualProgress;g.requestedFront=wanted;g.manualLockUntil=performance.now()+650;g.tween={from:current,to:destination,start:performance.now(),duration:name==="experience"?(automatic?780:560):(automatic?560:420)};if(reduced)g.visualProgress=g.targetProgress;wakeOrbit();}else{g.current=wanted;paintGallery(name);}if(!automatic)ann.textContent=`${g.items[wanted].title}, ${wanted+1} of ${g.items.length}`;}
Object.entries(groups).forEach(([name,g])=>{g.current=0;g.visualProgress=0;g.targetProgress=0;g.manualProgress=null;document.querySelectorAll(`[data-controls="${name}"] button`).forEach(b=>b.disabled=g.items.length<2);g.element.innerHTML=g.items.map((p,i)=>`<article class="item ${p.image?"certificate-scan":""} ${p.art?"project-panel":""}" tabindex="-1" aria-label="${esc(p.title)}${name==="projects"?", open project details":""}" ${name==="projects"?"role=\"button\"":""}><div>${p.art?`<div class="panel-art"><img src="${esc(p.art)}" alt="" loading="eager"><span class="liquid-lens" style="--art:url('${esc(p.art)}')"></span><span class="glass-glint"></span><span class="art-caption">${esc(p.visual.label)}</span></div>`:""}${p.image?`<button type="button" class="cert-image-link" data-cert-preview="${esc(p.image)}" data-cert-title="${esc(p.title)}" aria-label="Preview ${esc(p.title)} certificate"><img class="cert-thumb" src="${esc(p.image)}" alt="${esc(p.title)} certificate" loading="lazy" decoding="async" draggable="false"></button>`:""}<small>${esc(p.type)}</small><h3>${esc(p.title)}</h3>${p.role?`<div class="role">${esc(p.role)}</div>`:""}${p.description?`<p>${esc(p.description)}</p>`:""}${p.tags?`<p>${p.tags.map(t=>`<span class="orbit-tag">${esc(t)}</span>`).join("")}</p>`:""}</div><div class="item-foot"><span class="index">${String(i+1).padStart(2,"0")} / ${String(g.items.length).padStart(2,"0")}</span>${name==="projects"?`<span class="open-hint" aria-hidden="true">↗</span>`:p.image?`<button type="button" data-cert-preview="${esc(p.image)}" data-cert-title="${esc(p.title)}" class="cert-view">View certificate</button>`:p.link?`<a href="${esc(p.link)}" target="_blank" rel="noopener" class="index">Source ↗</a>`:""}</div></article>`).join("");g.cards=[...g.element.children];if(spatialNames.has(name)){const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("class","anchor-lines");svg.setAttribute("aria-hidden","true");g.cards.forEach(()=>{const line=document.createElementNS("http://www.w3.org/2000/svg","line");svg.appendChild(line)});g.element.prepend(svg);g.lines=svg;}g.cards.forEach((card,i)=>{const glow=document.createElement("span");glow.className="touch-glow";glow.setAttribute("aria-hidden","true");card.appendChild(glow);function respond(e){if(reduced)return;const r=card.getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-r.left)/Math.max(1,r.width))),y=Math.max(0,Math.min(1,(e.clientY-r.top)/Math.max(1,r.height)));card.style.setProperty("--card-ry",`${(x-.5)*14}deg`);card.style.setProperty("--card-rx",`${-(y-.5)*11}deg`);card.style.setProperty("--touch-x",`${x*100}%`);card.style.setProperty("--touch-y",`${y*100}%`);card.classList.add("touched");}card.addEventListener("pointermove",respond);card.addEventListener("pointerdown",e=>{respond(e);card.classList.remove("touch-pulse");void card.offsetWidth;card.classList.add("touch-pulse");setTimeout(()=>card.classList.remove("touch-pulse"),520)});card.addEventListener("pointerleave",()=>{card.style.setProperty("--card-ry","0deg");card.style.setProperty("--card-rx","0deg");card.classList.remove("touched")});const img=card.querySelector(".panel-art");if(img){img.addEventListener("pointermove",e=>{const box=img.getBoundingClientRect();img.style.setProperty("--mx",`${(e.clientX-box.x)/box.width*100}%`);img.style.setProperty("--my",`${(e.clientY-box.y)/box.height*100}%`);img.classList.add("glass-active")});img.addEventListener("pointerleave",()=>img.classList.remove("glass-active"));}card.addEventListener("click",e=>{if(e.target.closest("a,button"))return;if(name==="projects"){openProject(i);return}if(g.current!==i){shift(name,0,i);return}});});g.element.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();shift(name,e.key==="ArrowRight"?1:-1);g.cards[g.current].focus({preventScroll:true});}if((e.key==="Enter"||e.key===" ")&&name==="projects"&&!e.target.closest("a,button")){e.preventDefault();const i=g.cards.indexOf(e.target.closest(".item"));openProject(i>=0?i:g.current);}});let x=0,y=0,down=false;g.element.addEventListener("pointerdown",e=>{x=e.clientX;y=e.clientY;down=true;});g.element.addEventListener("pointerup",e=>{if(!down)return;down=false;const dx=e.clientX-x,dy=e.clientY-y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){g.element.dataset.drag="1";shift(name,dx<0?1:-1);setTimeout(()=>delete g.element.dataset.drag,180);}});g.element.addEventListener("click",e=>{if(g.element.dataset.drag){e.stopImmediatePropagation();e.preventDefault();}},true);let last=0;g.element.addEventListener("wheel",e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey){e.preventDefault();if(performance.now()-last>400){shift(name,(e.deltaX||e.deltaY)>0?1:-1);last=performance.now();}}},{passive:false});document.querySelectorAll(`[data-controls="${name}"] button`).forEach(b=>b.onclick=()=>shift(name,Number(b.dataset.dir)));paintGallery(name);});
addEventListener("resize",()=>{Object.values(groups).forEach(g=>g.panelSizes=null);Object.values(groups).forEach(g=>g.galleryRect=null);Object.keys(groups).forEach(paintGallery)});
// Build an accessible inline word sequence once. Each word uses its own
// transform, so revealing the text never reflows the gallery card.
function prepareWordBloom(el){
 if(!el||el.childElementCount||!el.textContent.trim())return;const text=el.textContent,f=document.createDocumentFragment();let index=0;
 for(const token of text.split(/(\s+)/)){if(!token)continue;if(/^\s+$/.test(token)){f.appendChild(document.createTextNode(token));continue;}const span=document.createElement("span");span.className="bloom-word";span.style.setProperty("--word-order",String(Math.min(index++,13)));span.textContent=token;f.appendChild(span);}
 el.replaceChildren(f);
}
Object.values(groups).forEach(g=>g.cards.forEach(card=>{card.querySelectorAll("h3, .role, p").forEach(prepareWordBloom);}));

function headingParticleBloom(card){
 if(reduced||!card.classList.contains("front")||!card.isConnected)return;
 const h=card.querySelector("h3"),words=h?.querySelectorAll(".bloom-word");if(!h||!words?.length||!h.offsetWidth||!h.offsetHeight)return;
 h.querySelector(".word-particle-canvas")?.remove();
 const pad=20,W=h.offsetWidth+pad*2,H=h.offsetHeight+pad*2,mask=document.createElement("canvas"),cv=document.createElement("canvas");mask.width=cv.width=W;mask.height=cv.height=H;const m=mask.getContext("2d",{willReadFrequently:true}),g=cv.getContext("2d");if(!m||!g)return;
 const st=getComputedStyle(h),fs=parseFloat(st.fontSize);m.font=`${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;m.textBaseline="middle";m.fillStyle="#fff";
 const spans=[...words].map((word,i)=>({x:pad+word.offsetLeft,y:pad+word.offsetTop,w:word.offsetWidth,h:word.offsetHeight,i,text:word.textContent}));
 for(const k of spans)m.fillText(k.text,k.x,k.y+k.h*.53,k.w);
 let rgba;try{rgba=m.getImageData(0,0,W,H).data}catch(_){return;}
 const points=[],step=Math.max(3,Math.round(fs*.11)),rand=i=>{const a=Math.sin(i*137.31+45.2)*43758.5453;return a-Math.floor(a);};
 for(let y=pad;y<H-pad;y+=step)for(let x=pad;x<W-pad;x+=step){if(rgba[(y*W+x)*4+3]<118)continue;const i=points.length,word=spans.find(z=>x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<=z.y+z.h);points.push({x,y,delay:(word?.i||0)*15,dx:(rand(i*7)-.5)*85,dy:(rand(i*9+3)-.5)*55,r:rand(i*3+1)});}
 if(!points.length)return;const sampled=points.length>190?Array.from({length:190},(_,i)=>points[Math.floor(i*points.length/190)]):points;cv.className="word-particle-canvas";cv.setAttribute("aria-hidden","true");cv.style.width=W+"px";cv.style.height=H+"px";h.appendChild(cv);
 const base=performance.now(),duration=500+Math.min(words.length,10)*15;
 let last=0;
 function frame(t){if(reduced||document.hidden||!h.isConnected||!card.classList.contains("front")||!cv.isConnected){cv.remove();return;}const elapsed=t-base;if(elapsed>=duration){cv.remove();return;}if(t-last<28){requestAnimationFrame(frame);return;}last=t;g.clearRect(0,0,W,H);
  g.fillStyle="#d6ecff";for(const p of sampled){const u=Math.max(0,Math.min(1,(elapsed-p.delay)/430)),ease=u*u*(3-2*u),a=Math.sin(u*Math.PI*.92);if(a<.015)continue;const swirl=Math.sin(u*Math.PI)*(p.r-.5)*13,x=p.x+p.dx*(1-ease)+swirl,y=p.y+p.dy*(1-ease)-swirl*.45;g.globalAlpha=a*.78;g.fillRect(x,y,.8+p.r*1.1,.8+p.r*1.1);}
  g.globalAlpha=1;requestAnimationFrame(frame)
 }requestAnimationFrame(frame);
}

// Whole-set review is optional, so a recruiter need not wait through a gallery.
const credentialPreview=document.createElement("dialog");credentialPreview.id="credential-preview";credentialPreview.setAttribute("aria-labelledby","credential-preview-title");document.body.appendChild(credentialPreview);
function viewCertificate(src,title){
 if(!src||!src.startsWith("certificates/")||!src.endsWith("-thumb.webp"))return;
 credentialPreview.innerHTML=`<div class="credential-dialog-head"><h2 id="credential-preview-title">${esc(title)}</h2><button type="button" class="preview-close" aria-label="Close certificate preview">×</button></div><img src="${esc(src)}" alt="${esc(title)} certificate preview" draggable="false">`;
 credentialPreview.querySelector("button").onclick=()=>credentialPreview.close();
 credentialPreview.showModal();
}
document.addEventListener("click",e=>{const btn=e.target.closest("[data-cert-preview]");if(!btn)return;e.preventDefault();viewCertificate(btn.dataset.certPreview,btn.dataset.certTitle);});
document.addEventListener("contextmenu",e=>{if(e.target.closest(".cert-thumb,#credential-preview img,.credential-grid img"))e.preventDefault()});
const credentialDialog=document.createElement("dialog");credentialDialog.id="credential-dialog";credentialDialog.setAttribute("aria-labelledby","credential-dialog-title");document.body.appendChild(credentialDialog);
function showCredentialGallery(name){
 const g=groups[name],title=name==="achievements"?"Achievement & competition certificates":"Course & training certificates";
 credentialDialog.innerHTML=`<div class="credential-dialog-head"><h2 id="credential-dialog-title">${title}</h2><button type="button" aria-label="Close certificate gallery">×</button></div><p class="privacy-note">Verification codes and personal roll numbers are masked for privacy.</p><div class="credential-grid">${g.items.filter(x=>x.image).map(x=>`<button type="button" data-cert-preview="${esc(x.image)}" data-cert-title="${esc(x.title)}"><img src="${esc(x.image)}" loading="lazy" decoding="async" alt="${esc(x.title)} certificate" draggable="false"><strong>${esc(x.title)}</strong><small>${esc(x.type)}</small></button>`).join("")}</div>`;
 credentialDialog.querySelector("button").onclick=()=>credentialDialog.close();credentialDialog.showModal();credentialDialog.scrollTop=0;document.body.style.overflow="hidden";
}
credentialDialog.addEventListener("close",()=>{document.body.style.overflow="";if(groups[activeScene])groups[activeScene].autoDue=performance.now()+1800;});
// Timed tours feature reading holds rather than continuous unreadable
// rotation. Visitors retain scroll, swipe, and keyboard control.
for(const [name,g] of Object.entries(groups)){
 g.autoDue=performance.now()+dwellTimes[name];g.autoPaused=false;g.autoHover=false;g.interactUntil=0;
 const control=document.querySelector(`[data-controls="${name}"]`),button=document.createElement("button");
 button.className="auto-tour-toggle";button.type="button";button.setAttribute("aria-label","Pause automatic slide rotation");button.setAttribute("aria-pressed","false");button.title="Pause automatic rotation";button.textContent="Ⅱ";
 if(control){const prev=document.createElement("button"),next=document.createElement("button");for(const [b,dir,label] of [[prev,-1,"Previous slide"],[next,1,"Next slide"]]){b.type="button";b.className="manual-tour";b.textContent=dir<0?"‹":"›";b.setAttribute("aria-label",label);b.onclick=()=>{g.autoPaused=true;button.textContent="▶";button.setAttribute("aria-pressed","true");button.setAttribute("aria-label","Resume automatic slide rotation");button.title="Resume automatic rotation";control.dataset.tour="PAUSED";shift(name,dir);};}control.append(prev,button,next);if(credentialGroup(name)){const all=document.createElement("button");all.type="button";all.className="view-all-certs";all.textContent="View all";all.setAttribute("aria-label","View all "+(name==="achievements"?"achievement":"training")+" certificates");all.onclick=()=>showCredentialGallery(name);control.append(all);}control.dataset.tour="AUTO";g.autoButton=button;}
 button.onclick=()=>{g.autoPaused=!g.autoPaused;g.autoDue=performance.now()+(g.autoPaused?dwellTimes[name]:500);if(credentialGroup(name)){g.tween=null;g.targetProgress=g.visualProgress;g.manualProgress=g.visualProgress;}button.textContent=g.autoPaused?"▶":"Ⅱ";button.setAttribute("aria-pressed",String(g.autoPaused));button.setAttribute("aria-label",g.autoPaused?"Resume automatic slide rotation":"Pause automatic slide rotation");button.title=g.autoPaused?"Resume automatic rotation":"Pause automatic rotation";if(control)control.dataset.tour=g.autoPaused?"PAUSED":"AUTO";wakeOrbit();};
 g.element.addEventListener("pointermove",e=>{if(e.pointerType==="touch"||!e.target.closest(".item"))return;const prior=g.lastPointer;g.lastPointer=[e.clientX,e.clientY];if(prior&&Math.hypot(e.clientX-prior[0],e.clientY-prior[1])<2)return;/* Pointer motion does not block the automatic tour. */},{passive:true});
 g.element.addEventListener("pointerleave",()=>{g.interactUntil=0;g.lastPointer=null;},{passive:true});
 g.element.addEventListener("pointerdown",()=>{g.interactUntil=performance.now()+650},{passive:true});
 g.element.addEventListener("focusin",()=>{g.interactUntil=performance.now()+650});
 g.element.addEventListener("focusout",()=>{g.interactUntil=0});
}

function renderDetail(i){currentProject=(i+projects.length)%projects.length;const p=projects[currentProject];$("detailBody").innerHTML=`<span class="eyebrow">PROJECT ${String(currentProject+1).padStart(2,"0")} / ${projects.length} · ${esc(p.kind)}</span><div class="detail-hero"><div><h2 id="detailTitle">${esc(p.title)}</h2><p>${esc(p.role)}</p></div><figure><img src="${groups.projects.items[currentProject].art}" alt="${esc(projectVisuals[currentProject].label)} for ${esc(p.title)}"><figcaption>${esc(projectVisuals[currentProject].credit)} ${projectVisuals[currentProject].source?`<a href="${esc(projectVisuals[currentProject].source)}" target="_blank" rel="noopener">Source</a> · <a href="${esc(projectVisuals[currentProject].license)}" target="_blank" rel="noopener">License</a>`:""}</figcaption></figure></div><div class="detail-blocks"><article><h3>The project idea</h3><p>${esc(projectIdeas[currentProject])}</p></article><article><h3>Problem addressed</h3><p>${esc(p.challenge)}</p></article><article><h3>My role and contribution</h3><p>${esc(p.contribution)}</p></article></div>`;$("prevDetail").disabled=true;$("nextDetail").disabled=true;$("detail").scrollTop=0;shift("projects",0,currentProject);}
let queuedTransition=null;async function transition(callback){if(busy){queuedTransition=callback;return;}busy=true;try{if(reduced||!window.CinematicMotion?.transition)callback();else await window.CinematicMotion.transition(callback);}finally{busy=false;const queued=queuedTransition;queuedTransition=null;if(queued)transition(queued);}}
let detailScrollArmed=false, detailScrolled=false, detailOpenSince=0;
function flightParticles(el,reverse,duration){
 const cv=document.createElement("canvas");cv.className="flight-particles";cv.width=640;cv.height=360;el.appendChild(cv);
 const g=cv.getContext("2d");if(!g)return;
 const W=cv.width,H=cv.height,seed=i=>{const n=Math.sin(i*127.1+51.9)*43758.5453;return n-Math.floor(n)};
 const count=innerWidth<721?170:320,palette=["#a4e6f1","#bfd2ff","#d6c9fb","#edf8ff","#7cb6db","#e9c797"];
 const colors=palette.map((color,k)=>({color,points:[]}));
 for(let i=0;i<count;i++){const x=seed(i*7+2)*W,y=seed(i*11+1)*H,edge=Math.abs(x-W/2)/(W/2),dir=Math.atan2(y-H/2,x-W/2);
  colors[i%colors.length].points.push({x,y,edge,dx:Math.cos(dir)*(45+seed(i+2)*115),dy:Math.sin(dir)*(40+seed(i+9)*115),s:.45+seed(i*3+4)*1.7,delay:seed(i*5+8)*.32});}
 const t0=performance.now();function frame(t){
  if(!el.isConnected)return;const q=Math.max(0,Math.min(1,(t-t0)/duration)),u=reverse?1-q:q,stage=Math.max(0,Math.min(1,(u-.12)/.88));
  g.clearRect(0,0,W,H);const smooth=stage*stage*(3-2*stage);
  for(const group of colors){g.fillStyle=group.color;g.beginPath();for(const p of group.points){const a=Math.max(0,Math.min(1,(smooth-p.delay)/(1-p.delay))),out=a*a;
   if(a<.02||a>.98&&p.edge>.87)continue;const x=p.x+p.dx*out,y=p.y+p.dy*out,ss=p.s*(1+.5*Math.sin(a*Math.PI));
   g.rect(x,y,ss,ss);}
   g.globalAlpha=Math.sin(stage*Math.PI*.9)*.9;g.fill();}
  g.globalAlpha=1;el.style.setProperty("--flight-dissolve",String(stage));if(q<1)requestAnimationFrame(frame);
 }requestAnimationFrame(frame);
}
function flyPanel(rect,src,reverse=false){
 if(reduced||!Element.prototype.animate||!rect.width)return Promise.resolve();
 const el=document.createElement("div");el.className="project-flight";el.innerHTML=`<img src="${esc(src)}" alt="">`;
 (reverse&&detail.open?detail:document.body).appendChild(el);
 Object.assign(el.style,{left:"0px",top:"0px",width:innerWidth+"px",height:innerHeight+"px",transformOrigin:"0 0"});
 const full={transform:"translate3d(0,0,0) scale(1)",opacity:1};
 const small={transform:`translate3d(${rect.left}px,${rect.top}px,0) scale(${rect.width/innerWidth},${rect.height/innerHeight})`,opacity:1};
 const duration=420,animation=el.animate(reverse?[full,small]:[small,full],{duration,easing:"cubic-bezier(.22,.8,.2,1)",fill:"both"});
 flightParticles(el,reverse,duration);
 return Promise.race([animation.finished.catch(()=>{}),new Promise(resolve=>setTimeout(resolve,duration+120))]).then(()=>el);
}
async function openProject(i){
 if(busy||detail.open||!projects[i])return;busy=true;returnFocus=document.activeElement;
 const card=groups.projects.cards[i],rect=card.getBoundingClientRect(),src=groups.projects.items[i].art;
 let flyer;
 try{flyer=await flyPanel(rect,src);shift("projects",0,i);renderDetail(i);detail.showModal();document.body.style.overflow="hidden";detail.classList.add("detail-enter");detailOpenSince=performance.now();detailScrollArmed=false;detailScrolled=false;detail.scrollTop=0;
 const title=$("detailTitle");title.setAttribute("tabindex","-1");title.focus({preventScroll:true});if(flyer)flyer.remove();setTimeout(()=>{detail.classList.remove("detail-enter");detailScrollArmed=true},200);
 } finally{if(flyer)flyer.remove();busy=false;}
}
function closeProject(){
 if(!detail.open||busy||detail.classList.contains("detail-exit"))return;
 busy=true;detailScrollArmed=false;
 let finished=false,timeout,animation;
 const complete=()=>{if(finished)return;finished=true;clearTimeout(timeout);if(detail.open)detail.close();animation?.cancel();detail.classList.remove("detail-exit","detail-enter","detail-exit-fallback");busy=false;wakeOrbit();};
 if(reduced){complete();return;}
 detail.classList.remove("detail-enter");detail.classList.add("detail-exit");
 // Animate the whole opaque dialog, not just text inside it. The background
 // is revealed as the project returns to its gallery card; only the browser's
 // compositor moves the layer, so there is no additional particle rendering.
 const w=detail.offsetWidth||innerWidth,h=detail.offsetHeight||innerHeight;
 const r=groups.projects.cards[currentProject]?.getBoundingClientRect();
 const valid=r&&r.width>0&&r.height>0&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight;
 const tw=valid?Math.min(r.width,innerWidth*.85):innerWidth*.66,th=valid?Math.min(r.height,innerHeight*.8):innerHeight*.48;
 const x=valid?Math.max(0,Math.min(innerWidth-tw,r.left)):(innerWidth-tw)/2;
 const y=valid?Math.max(0,Math.min(innerHeight-th,r.top)):(innerHeight-th)/2;
 const sx=tw/w,sy=th/h;
 const duration=680;
 if(typeof detail.animate==="function"){
  animation=detail.animate([
   {transform:"translate3d(0,0,0) scale(1)",opacity:1,borderRadius:"0px",offset:0},
   {transform:`translate3d(${x*.58}px,${y*.58}px,0) scale(${1+(sx-1)*.58},${1+(sy-1)*.58})`,opacity:.96,borderRadius:"12px",offset:.60},
   {transform:`translate3d(${x}px,${y}px,0) scale(${sx},${sy})`,opacity:0,borderRadius:"18px",offset:1}
  ],{duration,easing:"cubic-bezier(.22,.65,.26,1)",fill:"both"});
  animation.finished.then(complete,complete);
 }else detail.classList.add("detail-exit-fallback");
 timeout=setTimeout(()=>{detail.classList.remove("detail-exit-fallback");complete();},duration+100);
}
$("close").onclick=closeProject;
detail.addEventListener("close",()=>{document.body.style.overflow="";returnFocus?.focus({preventScroll:true})});
detail.addEventListener("cancel",e=>{e.preventDefault();closeProject()});
$("prevDetail").onclick=()=>{};$("nextDetail").onclick=()=>{};
function bottomOfDetail(){return detail.scrollTop+detail.clientHeight>=detail.scrollHeight-20;}
detail.addEventListener("scroll",()=>{if(!detail.open||!detailScrollArmed||busy)return;if(detail.scrollTop>35)detailScrolled=true;if(detailScrolled&&bottomOfDetail())closeProject()},{passive:true});
detail.addEventListener("wheel",e=>{if(detail.open&&detailScrollArmed&&!busy&&e.deltaY>20&&bottomOfDetail()&&performance.now()-detailOpenSince>300)closeProject()},{passive:true});
const portrait=$("portrait"),about=$("about");
function respondPortrait(e){if(reduced)return;const r=about.getBoundingClientRect();const x=Math.max(-.5,Math.min(.5,(e.clientX-r.x-r.width/2)/r.width));const y=Math.max(-.5,Math.min(.5,(e.clientY-r.y-r.height/2)/r.height));portrait.style.setProperty("--ry",`${x*40}deg`);portrait.style.setProperty("--rx",`${-y*24}deg`);portrait.style.setProperty("--px",`${x*46}px`);portrait.style.setProperty("--py",`${y*34}px`);portrait.style.setProperty("--gx",`${50+x*40}%`);portrait.style.setProperty("--gy",`${50+y*40}%`)}const arrivalObserver=new IntersectionObserver(([entry])=>{about.classList.toggle("about-arrival",entry.isIntersecting&&entry.intersectionRatio>.17)},{threshold:[0,.18,.5]});arrivalObserver.observe(about);about.addEventListener("pointermove",respondPortrait);about.addEventListener("pointerleave",()=>{["--ry","--rx"].forEach(k=>portrait.style.setProperty(k,"0deg"));["--px","--py"].forEach(k=>portrait.style.setProperty(k,"0px"));portrait.style.setProperty("--gx","50%");portrait.style.setProperty("--gy","50%")});
// Portrait disassembly: sample the owner's actual transparent portrait into
// a color-preserving point cloud; a localized pointer field repels pixels
// and spring-damps them back to their exact source coordinates.
(function portraitParticles(){
 const img=portrait.querySelector("img"), canvas=document.createElement("canvas");
 canvas.className="portrait-particles";canvas.setAttribute("aria-hidden","true");portrait.appendChild(canvas);
 const g=canvas.getContext("2d"),source=document.createElement("canvas"),sg=source.getContext("2d",{willReadFrequently:true}),mask=document.createElement("canvas"),mg=mask.getContext("2d");if(!g||!sg||!mg)return;
 const pad=52,cellSize=40;let w=0,h=0,points=[],buckets=[],cells=new Map(),movingPoints=new Set(),sourcePixels=null,pointer={x:0,y:0,vx:0,vy:0},target=0,power=0,raf=0,last=0,revealAt=0,lastVisible=false,timer=0,sourceReady=false,trail=[];
 const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)},rand=i=>{const z=Math.sin(i*127.1+311.7)*43758.5453;return z-Math.floor(z)};
 function rebuild(){
  if(!img.complete||!img.naturalWidth)return;const W=portrait.clientWidth,H=portrait.clientHeight;if(W<10||H<10)return;
  if(sourceReady&&w===W&&h===H)return;
  w=W;h=H;source.width=w;source.height=h;canvas.width=w+pad*2;canvas.height=h+pad*2;mask.width=Math.max(1,Math.ceil(w/3));mask.height=Math.max(1,Math.ceil(h/3));trail=[];
  const iw=img.offsetWidth,ih=img.offsetHeight,ratio=Math.min(iw/img.naturalWidth,ih/img.naturalHeight),dw=img.naturalWidth*ratio,dh=img.naturalHeight*ratio,dx=img.offsetLeft+(iw-dw)/2,dy=img.offsetTop+(ih-dh)/2;
  sg.clearRect(0,0,w,h);sg.drawImage(img,dx,dy,dw,dh);
  let data;try{data=sg.getImageData(0,0,w,h).data}catch(_){return;}
  sourcePixels=data;points=[];cells=new Map();movingPoints.clear();const constrained=innerWidth<900||(navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=4),step=constrained?5:4,bin=new Map();
  for(let y=1;y<h;y+=step)for(let x=1;x<w;x+=step){
   const i=(y*w+x)*4,a=data[i+3];if(a<84)continue;
   const j=points.length,angle=rand(j*4+1)*Math.PI*2,rad=rand(j*3+9),phase=rand(j+33)*Math.PI*2;
   const shine=rad>.79?22:8,r=Math.min(255,data[i]+shine),gg=Math.min(255,data[i+1]+shine),b=Math.min(255,data[i+2]+shine*1.14),key=(r>>5)*64+(gg>>5)*8+(b>>5);
   const p={x,y,angle,rad,phase,step,ox:0,oy:0,local:0,co:Math.cos(angle),si:Math.sin(angle),pc:Math.cos(phase),ps:Math.sin(phase)};points.push(p);
   const cell=(Math.floor(y/cellSize)*1024+Math.floor(x/cellSize));if(!cells.has(cell))cells.set(cell,[]);cells.get(cell).push(p);
   let group=bin.get(key);if(!group){group={r:0,g:0,b:0,points:[]};bin.set(key,group)}group.r+=r;group.g+=gg;group.b+=b;group.points.push(p);
  }
  buckets=[...bin.values()].map((a,i)=>{a.points.forEach(p=>p.bucket=i);return {color:`rgb(${Math.round(a.r/a.points.length)},${Math.round(a.g/a.points.length)},${Math.round(a.b/a.points.length)})`,points:a.points}});
  canvas.dataset.particleCount=String(points.length);
  sourceReady=points.length>0;
 }
 function wake(){if(!raf&&!document.hidden)raf=requestAnimationFrame(render);}
 function stop(){canvas.dataset.dissolve="0";canvas.dataset.baseOpacity="1.000";movingPoints.forEach(p=>{p.ox=p.oy=p.local=0});movingPoints.clear();trail=[];portrait.classList.remove("particle-active");if(raf){cancelAnimationFrame(raf);raf=0;}}
 function render(now){
  raf=0;if(reduced||!sourceReady||document.hidden||!lastVisible){stop();return;}if(last&&now-last<(innerWidth<900?30:22)){wake();return;}const dt=Math.min(55,Math.max(1,now-(last||now-16)));last=now;
  power+=(target-power)*(1-Math.exp(-dt/(target>power?85:195)));const appear=revealAt?Math.min(1,(now-revealAt)/720):1,join=smooth(appear),coalesce=1-join;
  if(power<.006&&target===0&&appear>=1){power=0;revealAt=0;stop();return;}
  portrait.classList.add("particle-active");canvas.dataset.dissolve=power.toFixed(2);canvas.dataset.reveal=appear.toFixed(2);
  g.clearRect(0,0,w+pad*2,h+pad*2);g.save();g.translate(pad,pad);
  // Keep the source photograph intact except for a small feathered
  // aperture around the actual touched pixels. Old apertures fade gently.
  const radius=Math.max(48,Math.min(86,w*.16)),cx=pointer.x,cy=pointer.y,clampedPower=power>.98?1:power;
  const baseAlpha=smooth(Math.max(0,(appear-.18)/.82));
  canvas.dataset.baseOpacity=baseAlpha.toFixed(3);canvas.dataset.dispersion="localized";
  if(baseAlpha>.002){g.globalAlpha=baseAlpha;g.drawImage(source,0,0);}
  const mx=mask.width/w,my=mask.height/h,scale=(mx+my)*.5;
  mg.clearRect(0,0,mask.width,mask.height);trail=trail.filter(t=>now-t.time<680);
  const maskAt=(x,y,strength)=>{
   if(strength<.008)return;const R=radius*scale,xx=x*mx,yy=y*my;
   const q=mg.createRadialGradient(xx,yy,0,xx,yy,R*1.13);
   q.addColorStop(0,`rgba(255,255,255,${Math.min(1,strength)})`);
   q.addColorStop(.30,`rgba(255,255,255,${Math.min(1,strength*.96)})`);
   q.addColorStop(.64,`rgba(255,255,255,${strength*.62})`);
   q.addColorStop(1,"rgba(255,255,255,0)");
   mg.fillStyle=q;mg.fillRect(xx-R*1.14,yy-R*1.14,R*2.28,R*2.28);
  };
  for(const t of trail)maskAt(t.x,t.y,t.power*Math.exp(-(now-t.time)/170));
  maskAt(cx,cy,clampedPower*.92);
  g.globalCompositeOperation="destination-out";g.globalAlpha=1;g.drawImage(mask,0,0,w,h);g.globalCompositeOperation="source-over";
  const spring=1-Math.exp(-dt/138),sn=Math.sin(now*.004),cs=Math.cos(now*.004),sn2=Math.sin(now*.005),cs2=Math.cos(now*.005);
  let activeCount=0,localBuckets=buckets;
  // The arrival effect still uses the full portrait. Once assembled, only
  // grid cells around the localized pointer aperture and particles that
  // are still springing home need simulation, not every source pixel.
  if(coalesce<.012){
   const nearby=new Set(movingPoints),r=radius*1.16;
   for(let iy=Math.max(0,Math.floor((cy-r)/cellSize));iy<=Math.floor((cy+r)/cellSize);iy++)for(let ix=Math.max(0,Math.floor((cx-r)/cellSize));ix<=Math.floor((cx+r)/cellSize);ix++){
    const cell=cells.get(iy*1024+ix);if(cell)for(const p of cell)nearby.add(p);
   }
   const selected=new Map();for(const p of nearby){if(!selected.has(p.bucket))selected.set(p.bucket,[]);selected.get(p.bucket).push(p)}
   localBuckets=Array.from(selected,([i,points])=>({color:buckets[i].color,points}));
  }
  const localRise=1-Math.exp(-dt/65),localFall=1-Math.exp(-dt/185);
  for(const bucket of localBuckets){
   g.beginPath();g.fillStyle=bucket.color;
   for(const p of bucket.points){
    const dx=p.x-cx,dy=p.y-cy,near=Math.abs(dx)<=radius*1.15&&Math.abs(dy)<=radius*1.15,d=near?Math.hypot(dx,dy):radius*2;
    const desired=near?clampedPower*Math.sqrt(Math.max(0,1-d/(radius*1.15))):0;
    p.local+=(desired-p.local)*(desired>p.local?localRise:localFall);
    if(coalesce<.012&&p.local<.018&&Math.abs(p.ox)+Math.abs(p.oy)<.25){movingPoints.delete(p);p.ox=p.oy=p.local=0;continue}
    const co=near&&d>1?dx/d:p.co,si=near&&d>1?dy/d:p.si,burst=coalesce*(30+65*p.rad),local=p.local;
    const kick=local*(13+35*p.rad),twist=local*(8+12*(sn*p.pc+cs*p.ps)),wave=(sn2*p.pc+cs2*p.ps)*3.2*local;
    const tx=co*kick-si*twist+p.pc*wave+pointer.vx*local*.42,ty=si*kick+co*twist+p.ps*wave+pointer.vy*local*.42;
    p.ox+=(tx-p.ox)*spring;p.oy+=(ty-p.oy)*spring;if(p.local>.012||Math.abs(p.ox)+Math.abs(p.oy)>.18)movingPoints.add(p);
    const x=p.x+p.co*burst+p.ox,y=p.y+p.si*burst+p.oy,size=Math.max(.55,p.step*(.34+.42*p.rad)*Math.max(.25,Math.sqrt(Math.max(local,coalesce))));
    g.rect(x-size*.5,y-size*.5,size,size);activeCount++;
   }
   g.globalAlpha=Math.min(1,Math.max(coalesce,clampedPower,.38));g.fill();
  }
  canvas.dataset.activeParticles=String(activeCount);canvas.dataset.maskRadius=String(radius);

  g.restore();g.globalAlpha=1;

  wake();
 }
 function point(e){
  if(reduced||!sourceReady)return;const r=portrait.getBoundingClientRect(),nx=(e.clientX-r.left)*w/r.width,ny=(e.clientY-r.top)*h/r.height;if(power>.12&&Math.hypot(nx-pointer.x,ny-pointer.y)>14){trail.push({x:pointer.x,y:pointer.y,power,time:performance.now()});if(trail.length>5)trail.shift();}const dx=nx-pointer.x,dy=ny-pointer.y;pointer.vx=.65*pointer.vx+.35*Math.max(-34,Math.min(34,dx));pointer.vy=.65*pointer.vy+.35*Math.max(-34,Math.min(34,dy));pointer.x=nx;pointer.y=ny;
  const sx=Math.max(0,Math.min(w-1,Math.round(pointer.x))),sy=Math.max(0,Math.min(h-1,Math.round(pointer.y)));
  let onPhoto=false;for(let yy=Math.max(0,sy-9);yy<=Math.min(h-1,sy+9)&&!onPhoto;yy+=6)for(let xx=Math.max(0,sx-9);xx<=Math.min(w-1,sx+9);xx+=6){if(sourcePixels[(yy*w+xx)*4+3]>46){onPhoto=true;break;}}
  target=onPhoto?1:0;if(onPhoto&&Math.abs(dx)+Math.abs(dy)>2)playFX("grain");wake();
 }
 portrait.addEventListener("pointermove",point,{passive:true});portrait.addEventListener("pointerenter",point,{passive:true});
 portrait.addEventListener("pointerdown",e=>{point(e);clearTimeout(timer);if(e.pointerType==="touch")timer=setTimeout(()=>{target=0;wake()},700)},{passive:true});
 portrait.addEventListener("pointerleave",()=>{target=0;wake()},{passive:true});portrait.addEventListener("pointercancel",()=>{target=0;wake()},{passive:true});
 const obs=new IntersectionObserver(([e])=>{const visible=e.isIntersecting&&e.intersectionRatio>.26;
  const wasVisible=lastVisible;lastVisible=visible;
  if(visible&&!wasVisible&&!reduced){rebuild();if(sourceReady){revealAt=performance.now();last=0;wake();}}
  if(!visible&&wasVisible){target=power=0;revealAt=0;stop();}
 },{threshold:[0,.27,.58]});obs.observe(portrait);
 img.addEventListener("load",()=>{sourceReady=false;if(lastVisible){rebuild();if(sourceReady){revealAt=performance.now();last=0;wake()}}});
 addEventListener("resize",()=>{sourceReady=false;if(lastVisible){rebuild();if(power>.01||revealAt)wake()}},{passive:true});
 document.addEventListener("visibilitychange",()=>{if(document.hidden){target=power=0;revealAt=0;stop();}});
})();
let scrollTick=false,previousY=scrollY,closedAt=0,sceneBounds=null;
const spatialSections=[...document.querySelectorAll(".spatial")];
function invalidateSceneBounds(){sceneBounds=null;Object.values(groups).forEach(g=>{g.galleryRect=null;g.panelSizes=null});}
if(typeof ResizeObserver==="function"){const observer=new ResizeObserver(()=>{invalidateSceneBounds();if(!scrollTick){scrollTick=true;requestAnimationFrame(sync)}});scenes.forEach(s=>observer.observe(s));}
function sync(){scrollTick=false;const currentY=scrollY+innerHeight*.50;const bounds=sceneBounds||(sceneBounds={items:scenes.map(el=>({el,top:el.offsetTop,height:el.offsetHeight})),max:document.documentElement.scrollHeight-innerHeight});let entry=bounds.items[0];for(const c of bounds.items){if(c.top<=currentY)entry=c;else break}const oldScene=activeScene,prior=bounds.items.find(c=>c.el.id===oldScene);if(prior&&entry!==prior){if(entry.top>prior.top&&currentY<entry.top+24)entry=prior;else if(entry.top<prior.top&&currentY>prior.top-24)entry=prior;}const s=entry.el;if(s.dataset.world!==lastNav){lastNav=s.dataset.world;window.CinematicMotion?.setScene?.(null)}if(s.id)activeScene=s.id;else if(s.classList.contains("return-tunnel"))activeScene="thanks";else activeScene="";window.CinematicMotion?.setActiveChapter?.(activeScene);if(oldScene!==activeScene&&oldScene&&activeScene&&!reduced){chapterHandoff();}if(oldScene!==activeScene||!spatialSections.some(el=>el.classList.contains("active-world")))spatialSections.forEach(el=>{const on=el.id===activeScene;if(on&&!el.classList.contains("active-world")&&groups[el.id]){groups[el.id].justActivated=true;groups[el.id].panelSizes=null;groups[el.id].galleryRect=null;const g=groups[el.id];g.autoDue=performance.now()+1300;g.requestedFront=0;g.manualProgress=null;g.tween=null;if(credentialGroup(el.id)){g.visualProgress=0;g.targetProgress=0;g.credentialStarted=false;}}el.classList.toggle("active-world",on);});
  if(!reduced&&groups[activeScene]&&s.id===activeScene){const group=groups[activeScene],span=Math.max(1,entry.height-innerHeight),position=clamp01((scrollY-entry.top+Math.min(90,innerHeight*.1))/span);
    if(isSpatial(activeScene)){if(Math.abs(scrollY-previousY)>2&&performance.now()>(group.manualLockUntil||0)){group.manualProgress=null;group.requestedFront=null;group.tween=null;group.autoDue=performance.now()+(group.justActivated?1300:dwellTimes[activeScene]);}const anchors=window.CinematicMotion.getOrbitState(activeScene,group.items.length,0).anchors;const startPhase=credentialGroup(activeScene)?0:anchors[0].frontProgress;group.targetProgress=group.manualProgress??(startPhase+position);if(group.justActivated&&oldScene!==activeScene&&!credentialGroup(activeScene)){group.visualProgress=group.targetProgress;group.lastPaint=null;}}else{const index=Math.min(group.items.length-1,Math.round(position*(group.items.length-1)));if(group.scrollIndex!==index){group.scrollIndex=index;shift(activeScene,0,index)}}}
  previousY=scrollY;if(oldScene!==activeScene||!nav.some(a=>a.classList.contains("active")))nav.forEach(a=>{const active=a.hash==="#"+activeScene;a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current")});const max=bounds.max;$("progressBar").style.transform=`scaleX(${max>0?scrollY/max:0})`;wakeOrbit();
  // The shortened final runway is less than half the viewport on mobile and desktop.
  // Its centre may never become the active world, even at the real bottom.
  // Trigger from the actual end of the document while Thanks is active.
  const endMax=Math.max(0,document.documentElement.scrollHeight-innerHeight);
  if(activeScene==="thanks"&&endMax>0&&scrollY>=endMax-12&&!returnLock&&!busy&&!document.querySelector("dialog[open]")&&performance.now()-closedAt>850){closedAt=performance.now();returnHome();}
}
let lastFrameTime=0,orbitRaf=0;
function wakeOrbit(){if(!orbitRaf&&!document.hidden&&!reduced&&spatialNames.has(activeScene))orbitRaf=requestAnimationFrame(orbitFrame);}
// Independent autoplay clock, unrelated to rendering FPS or pointer movement.
setInterval(()=>{
 if(document.hidden||reduced||!spatialNames.has(activeScene))return;
 const g=groups[activeScene],now=performance.now();
 if(g.autoPaused||now<(g.interactUntil||0)||busy||detail.open||credentialDialog.open||credentialPreview.open||g.element.dataset.drag)return;
 if(credentialGroup(activeScene)){wakeOrbit();return;}
 if(now>=g.autoDue)shift(activeScene,1,undefined,true);
},160);
function orbitFrame(now){
 orbitRaf=0;
 const elapsed=Math.max(1,now-(lastFrameTime||now-16)),dt=Math.min(55,elapsed);lastFrameTime=now;
 if(!document.hidden&&!reduced&&spatialNames.has(activeScene)&&!busy&&!detail.open&&!credentialDialog.open&&!credentialPreview.open){
  const g=groups[activeScene];
  if(credentialGroup(activeScene)&&!g.autoPaused&&now>=(g.interactUntil||0)&&!g.element.dataset.drag){
   // Continuous rotation begins as soon as the visible section activates.
   // A full card advances every 2.8 s; manual pause freezes its exact position.
   if(!g.credentialStarted){g.visualProgress=-.15/g.items.length;g.credentialStarted=true;g.tween=null;}
   if(g.tween){const q=clamp01((now-g.tween.start)/g.tween.duration),ease=q*q*(3-2*q);g.visualProgress=g.tween.from+(g.tween.to-g.tween.from)*ease;if(q>=1)g.tween=null;}else g.visualProgress+=Math.min(200,elapsed)/(dwellTimes[activeScene]*g.items.length);
   g.targetProgress=g.visualProgress;g.manualProgress=g.visualProgress;
   if(now-(g.lastDrawAt||0)>=(innerWidth<900?32:24)||g.justActivated){paintSpatial(activeScene,((g.visualProgress%1)+1)%1);g.lastDrawAt=now;g.lastPaint=g.visualProgress;g.justActivated=false;}
   wakeOrbit();return;
  }
  let target=g.targetProgress??0,delta=target-(g.visualProgress??0);
  if(g.manualProgress!=null){if(delta>.5)delta-=1;else if(delta<-.5)delta+=1;}
  if(g.tween){const q=clamp01((now-g.tween.start)/g.tween.duration),ease=q*q*(3-2*q);g.visualProgress=g.tween.from+(g.tween.to-g.tween.from)*ease;if(q>=1)g.tween=null;}else g.visualProgress=Math.abs(delta)<.0006?target:g.visualProgress+delta*(1-Math.exp(-dt/76));
  const pending=g.tween||Math.abs(delta)>.0006||g.justActivated||g.lastPaint==null||Math.abs((g.lastPaint??g.visualProgress)-g.visualProgress)>.0006;
  if((now-(g.lastDrawAt||0)>=(innerWidth<900?30:22))&&pending){
   paintSpatial(activeScene,((g.visualProgress)%1+1)%1);g.lastPaint=g.visualProgress;g.lastDrawAt=now;g.justActivated=false;
  }
  if(pending)wakeOrbit();
 }
}
addEventListener("cinematicparallax",()=>{if(spatialNames.has(activeScene)&&groups[activeScene]){groups[activeScene].justActivated=true;wakeOrbit();}});addEventListener("scroll",()=>{if(!scrollTick){scrollTick=true;requestAnimationFrame(sync)}},{passive:true});addEventListener("resize",()=>{invalidateSceneBounds();sync()});document.addEventListener("close",wakeOrbit,true);document.addEventListener("visibilitychange",()=>{if(!document.hidden){Object.entries(groups).forEach(([n,g])=>g.autoDue=performance.now()+dwellTimes[n]);wakeOrbit();}else if(orbitRaf){cancelAnimationFrame(orbitRaf);orbitRaf=0;lastFrameTime=0;}});
nav.forEach(a=>a.addEventListener("click",e=>{const target=document.querySelector(a.hash);if(!target)return;e.preventDefault();const from=activeScene;const arrive=()=>{if(detail.open)detail.close();window.scrollTo({top:Math.max(0,target.offsetTop-80),behavior:"instant"});history.replaceState(null,"",location.pathname+location.search+a.hash);sync();if(!reduced&&target.animate)target.querySelector(".chapter")?.animate([{opacity:.65},{opacity:1}],{duration:180,easing:"ease-out"});};if(from==="home"&&target.id==="about"&&!reduced)transition(arrive);else arrive();}));const motion=$("motion");function applyMotion(){Object.values(groups).forEach(g=>{g.panelSizes=null;g.justActivated=true;});if(reduced)spatialNames.forEach(x=>window.CinematicMotion?.setOrbitProgress?.(x,null));document.documentElement.classList.toggle("motion-off",reduced);motion.setAttribute("aria-pressed",String(reduced));motion.textContent=reduced?"◌":"◉";motion.title=reduced?"Enable motion":"Reduce motion";window.CinematicMotion?.setReduced?.(reduced);Object.keys(groups).forEach(paintGallery)}motion.onclick=()=>{reduced=!reduced;applyMotion()};reduceQuery.addEventListener?.("change",e=>{if(motionOverride!=="on"&&motionOverride!=="off"){reduced=e.matches;applyMotion()}});applyMotion();
let returnLock=false;
function returnHome(){if(returnLock||busy)return;returnLock=true;transition(()=>{window.scrollTo({top:0,behavior:"instant"});history.replaceState(null,"",location.pathname+location.search+"#home");window.CinematicMotion?.replayOpening?.();const home=$("home");home.classList.remove("replay-opening");void home.offsetWidth;home.classList.add("replay-opening");setTimeout(()=>home.classList.remove("replay-opening"),5100);sync();home.querySelector("h1").setAttribute("tabindex","-1");home.querySelector("h1").focus({preventScroll:true});setTimeout(()=>returnLock=false,700)});}
sync();wakeOrbit();
addEventListener("wheel",e=>{if(e.deltaY>0&&activeScene==="thanks"&&!returnLock&&!busy&&scrollY>=document.documentElement.scrollHeight-innerHeight-12){returnHome()}},{passive:true});
const emailDialog=$("email-dialog"),emailLink=$("contactEmail"),copyEmail=$("copyEmail");
emailLink?.addEventListener("click",e=>{if(!emailDialog?.showModal)return;e.preventDefault();emailDialog.showModal();copyEmail.textContent="Copy email";});
emailDialog?.querySelector(".email-close")?.addEventListener("click",()=>emailDialog.close());
copyEmail?.addEventListener("click",async()=>{const email=$("email-address").textContent;try{await navigator.clipboard.writeText(email);copyEmail.textContent="Copied";}catch{const selection=window.getSelection(),range=document.createRange();range.selectNodeContents($("email-address"));selection.removeAllRanges();selection.addRange(range);copyEmail.textContent="Selected";}});
const musicBtn=$("music"),sound=new Audio("soundtrack.ogg");
sound.loop=true;sound.preload="auto";sound.volume=0;let musicWanted=true,starting=false,fadeToken=0;
function updateMusic(){musicBtn.setAttribute("aria-pressed",String(musicWanted));musicBtn.textContent=musicWanted?"♫":"♪";musicBtn.title=musicWanted?"Mute background music":"Play background music";musicBtn.dataset.playing=String(!sound.paused);}
function fadeVolume(target){const token=++fadeToken,from=sound.volume,start=performance.now();function frame(t){if(token!==fadeToken)return;const p=Math.max(0,Math.min(1,(t-start)/950));sound.volume=Math.max(0,Math.min(1,from+(target-from)*p));if(p<1)requestAnimationFrame(frame)}requestAnimationFrame(frame);}
async function tryMusic(){if(!musicWanted||!sound.paused||starting)return;starting=true;try{await sound.play();fadeVolume(.36);updateMusic();}catch(_){/* Browser may require a trusted gesture. Retry at the first interaction. */}finally{starting=false;}}
function toggleMusic(){if(musicWanted&&sound.paused){tryMusic();return;}musicWanted=!musicWanted;fxEnabled=musicWanted;updateMusic();if(musicWanted)tryMusic();else{fadeToken++;sound.pause();sound.volume=0;}}
musicBtn.onclick=toggleMusic;
["pointerdown","touchstart","keydown","wheel"].forEach(evt=>addEventListener(evt,e=>{if(e.target.closest?.("#music"))return;if(musicWanted&&sound.paused)tryMusic();},{passive:true}));
addEventListener("keydown",e=>{if(e.key.toLowerCase()==="m"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.matches?.("input,textarea"))toggleMusic();});
updateMusic();tryMusic();
})();
