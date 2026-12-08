/* ===== שכבת אנימציה — מצגת לוירון ===== */
(function(){
"use strict";
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const stage=document.getElementById("stage");

/* מחזיר את מסך "לוירון במבט אחד" לרצף, אחרי פרקי הסיפור */
if(!sequence.includes(1)) sequence.splice(sequence.indexOf(11)+1,0,1);

/* מגב כתום במעבר בין מסכים */
const wipe=document.createElement("div");wipe.className="mx-wipe";document.body.appendChild(wipe);
const baseGo=go;
go=function(i){
  if(!sequence.includes(i)||i===settings.page)return;
  if(reduce){baseGo(i);return;}
  wipe.classList.remove("run");void wipe.offsetWidth;wipe.classList.add("run");
  setTimeout(()=>baseGo(i),243);
};

/* כניסה מדורגת של אלמנטים */
const pick=[".chapter",".lede",".cta",".metric",".slab",".row",".tabs .choice",".domain-copy",".product-card",".demo-card",".switch",".portfolio-text",".brand-sidebar",".brand-picker .choice",".steps-route button",".brand-detail .hint"];
function countUp(el){
  const m=el.textContent.match(/\d[\d,]*/);if(!m)return;
  const target=parseInt(m[0].replace(/,/g,""),10);if(!target)return;
  const from=target>1900&&target<2100?target-25:0;
  const pre=el.textContent.slice(0,m.index),post=el.textContent.slice(m.index+m[0].length);
  el.classList.add("mx-count");const t0=performance.now(),dur=1430;
  (function step(now){const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);
    el.textContent=pre+Math.round(from+(target-from)*e).toLocaleString("en-US").replace(/,/g,target>1900&&target<2100?"":",")+post;
    if(p<1)requestAnimationFrame(step);})(t0);
}
function animate(){
  if(reduce)return;
  const h1=stage.querySelector("h1");
  if(h1&&!h1.querySelector(".mx-mask")){h1.classList.add("mx-title");h1.innerHTML='<span class="mx-mask">'+h1.innerHTML+'</span>';}
  let i=0;
  stage.getAnimations().forEach(a=>a.cancel());
  stage.querySelectorAll(pick.join(",")).forEach(el=>{el.classList.add("mx");el.style.setProperty("--i",Math.min(i++,10));});
  stage.querySelectorAll(".heroImage,.story-card,.portfolio-art,.brand-figure,.category-brand-feature,.product-panel:not(:has(.product-card))").forEach(el=>{el.classList.add("mx-side");});
  setTimeout(()=>stage.querySelectorAll(".metric b bdi,.metric b:not(:has(bdi)),.story-card strong").forEach(countUp),500);
  /* פס התקדמות בפרקי הסיפור */
  const route=stage.querySelector(".steps-route");
  if(route){const bar=document.createElement("span");bar.className="mx-progress";route.appendChild(bar);
    const n=route.querySelectorAll("button").length,cur=[...route.querySelectorAll("button")].findIndex(b=>b.hasAttribute("aria-current"));
    bar.style.setProperty("--from",cur/n);requestAnimationFrame(()=>requestAnimationFrame(()=>bar.style.transform="scaleX("+((cur+1)/n)+")"));}
  /* תצוגה מקדימה של סרטון במעבר עכבר */
  stage.querySelectorAll(".demo-card[data-film]").forEach(card=>{
    const clip=fieldClips.find(c=>c.key===card.dataset.film);if(!clip)return;
    card.addEventListener("mouseenter",()=>{let v=card.querySelector("video");
      if(!v){v=document.createElement("video");v.muted=true;v.loop=true;v.playsInline=true;v.src=clip.source;card.querySelector(".demo-thumb").appendChild(v);}
      v.play().catch(()=>{});});
    card.addEventListener("mouseleave",()=>card.querySelector("video")?.pause());
  });
  /* ניצוצות בסיום */
  const fin=stage.querySelector(".finale");
  if(fin)for(let k=0;k<14;k++){const s=document.createElement("span");s.className="mx-spark";
    s.style.left=(40+Math.random()*55)+"%";s.style.top=(55+Math.random()*40)+"%";
    s.style.setProperty("--dx",(Math.random()*80-40)+"px");s.style.animationDelay=(Math.random()*3.2)+"s";fin.appendChild(s);}
}
let last="";
/* מסך מלא בטלפון: כפתור השפה מתקצר לשתי אותיות */
function compactHeader(){
  const small=document.fullscreenElement&&innerWidth<=700,lang=document.getElementById("language"),fs=document.getElementById("fullscreen"),t=textCopy();
  lang.textContent=small?(settings.lang==="he"?"EN":"עב"):t.language;
  lang.setAttribute("aria-label",t.language);
  if(small)fs.textContent=settings.lang==="he"?"יציאה":"Exit";
}
document.addEventListener("fullscreenchange",()=>setTimeout(compactHeader,0));
addEventListener("resize",compactHeader);
new MutationObserver(()=>{compactHeader();const key=settings.page+"|"+settings.lang;
  if(key!==last){last=key;animate();}}).observe(stage,{childList:true});

/* לוחית פלדה: ניצוץ ריתוך כותב את הסלוגן בעברית ואז באנגלית, עד שלוחצים */
function weld(intro){
  const plate=intro.querySelector(".plate"),txt=plate.querySelector(".txt"),hot=plate.querySelector(".hot"),cold=plate.querySelector(".cold"),
        torch=plate.querySelector(".torch"),light=plate.querySelector(".light"),sparkBox=plate.querySelector(".sparks");
  const alive=()=>document.body.contains(intro)&&!intro.classList.contains("out");
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const E="cubic-bezier(.45,.05,.55,.95)";
  const nd=intro.querySelector(".gneedle"),A0=138.7,SW=264.7,MAX=25;let pv=0;
  const needle=v=>{pv=v;nd.style.transform="rotate("+(A0+v/MAX*SW).toFixed(2)+"deg)";};needle(0);
  function release(ms){const v0=pv,t0=performance.now();return new Promise(res=>{(function f(now){if(!alive())return res();const p=Math.min(1,(now-t0)/ms),
    e=1-Math.pow(1-p,3),b=p>.55?Math.sin((p-.55)/.45*Math.PI*2)*(1-p)*1.6:0;needle(Math.max(0,v0*(1-e)+b));p<1?requestAnimationFrame(f):res();})(t0);});}
  function burst(x,y,n,spread){
    for(let i=0;i<n;i++){const s=document.createElement("i");sparkBox.appendChild(s);
      const a=-Math.PI/2+(Math.random()-.5)*spread,v=40+Math.random()*90,vx=Math.cos(a)*v,vy=Math.sin(a)*v;
      s.style.left=x+"px";s.style.top=y+"px";
      s.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:`translate(${vx}px,${vy}px) scale(.8)`,opacity:.95,offset:.35},{transform:`translate(${vx*1.5}px,${vy+95}px) scale(.4)`,opacity:0}],
        {duration:520+Math.random()*520,easing:"cubic-bezier(.2,.6,.4,1)"}).onfinish=()=>s.remove();}
  }
  async function pass(lang){
    if(!alive())return;
    const he=lang==="he";txt.dir=he?"rtl":"ltr";txt.lang=lang;txt.className="txt "+lang;
    txt.getAnimations().concat(hot.getAnimations()).forEach(x=>x.cancel());
    hot.textContent=cold.textContent=tagline[lang];txt.style.fontSize="";
    const pr=plate.getBoundingClientRect(),room=pr.width-70;
    let tr=txt.getBoundingClientRect();
    if(tr.width>room){txt.style.fontSize=(parseFloat(getComputedStyle(txt).fontSize)*room/tr.width)+"px";tr=txt.getBoundingClientRect();}
    const x0=(he?tr.right:tr.left)-pr.left,x1=(he?tr.left:tr.right)-pr.left,y=tr.top-pr.top+tr.height*.55,dur=he?2300:2600;
    const c0=he?100:0;txt.style.clipPath=he?"inset(-20% 0 -20% 100%)":"inset(-20% 100% -20% 0)";
    torch.style.top=light.style.top=y+"px";torch.style.opacity=light.style.opacity=1;
    const t0=performance.now();let fr=0;
    await new Promise(res=>{(function step(now){
      if(!alive())return res();
      const p=Math.min(1,(now-t0)/dur),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,x=x0+(x1-x0)*e,cut=(100*(1-e)).toFixed(2);
      txt.style.clipPath=he?`inset(-20% 0 -20% ${cut}%)`:`inset(-20% ${cut}% -20% 0)`;
      torch.style.transform=light.style.transform=`translate3d(${x.toFixed(1)}px,0,0)`;
      torch.style.opacity=.82+Math.sin(now/37)*.18;
      needle(20*e);
      if((fr++&1)===0)burst(x,y,2,1.9);
      if(p<1)requestAnimationFrame(step);else res();})(t0);});
    txt.style.clipPath="inset(-20% 0 -20% 0)";
    torch.style.opacity=light.style.opacity=0;
    hot.animate([{opacity:1},{opacity:0}],{duration:1500,easing:"ease-out",fill:"forwards"});
    await wait(2900);if(!alive())return;
    /* השחזה: הטקסט נמחק עם התזת ניצוצות */
    const r2=txt.getBoundingClientRect();for(let k=0;k<6;k++)burst(r2.left-pr.left+Math.random()*r2.width,y,6,2.6);
    release(1300);
    await txt.animate([{opacity:1,filter:"blur(0)"},{opacity:0,filter:"blur(6px)"}],{duration:600,easing:"ease-in",fill:"forwards"}).finished;
    await wait(300);
  }
  (async()=>{await wait(2400);while(alive()){await pass("he");await pass("en");}})();
}

/* פתיחה קולנועית — פעם אחת לכל פתיחה, לחיצה מדלגת */
if(!reduce&&settings.page===0){
  const intro=document.createElement("div");intro.className="mx-intro";intro.setAttribute("aria-hidden","true");
  intro.innerHTML='<span class="flare"></span><span class="bar"></span><div class="stack"><div class="gaugebox"><img class="gimg" src="'+media.gauge+'" alt=""><svg class="gneedle" viewBox="0 0 712 915"><defs><linearGradient id="ng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3d41"/><stop offset=".5" stop-color="#0c0d0e"/><stop offset="1" stop-color="#000"/></linearGradient></defs><g transform="translate(355 354)"><path transform="translate(3 6)" opacity=".22" d="M 216 0 L 22 -5.5 L 0 -9 L -22 -9 L -84 -14 Q -98 -13 -98 0 Q -98 13 -84 14 L -22 9 L 0 9 L 22 5.5 Z" fill="#000"/><path d="M 216 0 L 22 -5.5 L 0 -9 L -22 -9 L -84 -14 Q -98 -13 -98 0 Q -98 13 -84 14 L -22 9 L 0 9 L 22 5.5 Z" fill="url(#ng)"/></g></svg><img class="ghub" src="'+media.hub+'" alt=""></div><div class="plate"><span class="shade"></span><span class="rv a"></span><span class="rv b"></span><span class="rv c"></span><span class="rv d"></span><span class="light"></span><div class="txt"><span class="cold"></span><span class="hot"></span></div><span class="torch"></span><span class="serial" dir="ltr">EST. 1984 · ISRAEL</span><div class="sparks"></div></div></div>';
  document.body.appendChild(intro);
  const close=()=>{if(intro.classList.contains("out"))return;intro.classList.add("out");last="";render();setTimeout(()=>intro.remove(),790);};
  weld(intro);
  intro.addEventListener("click",close);
  const onKey=e=>{if(intro.classList.contains("out"))return;e.preventDefault();e.stopImmediatePropagation();close();document.removeEventListener("keydown",onKey,true);};
  document.addEventListener("keydown",onKey,true);
}
/* טלפון: שם הפרק בין החצים, והחלקה באצבע למעבר בין מסכים */
const now=document.createElement("span");now.className="mx-now";
const arrows=document.querySelector(".arrows");arrows.insertBefore(now,document.getElementById("next"));
function updateNow(){const t=textCopy(),pos=sequence.indexOf(settings.page);
  now.innerHTML=t.names[settings.page]+'<small dir="ltr">'+(pos+1)+' / '+sequence.length+'</small>';}
new MutationObserver(updateNow).observe(document.getElementById("count"),{childList:true,characterData:true,subtree:true});
let tx=0,ty=0,tOk=false;
document.addEventListener("touchstart",e=>{const t=e.touches[0];tx=t.clientX;ty=t.clientY;
  tOk=e.touches.length===1&&!e.target.closest(".route,.brand-picker,.product-tabs,.tabs,select,video,dialog,.mx-intro");},{passive:true});
document.addEventListener("touchend",e=>{if(!tOk)return;const t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty;
  if(Math.abs(dx)<60||Math.abs(dy)>Math.abs(dx)*0.6)return;
  const forward=settings.lang==="he"?dx>0:dx<0;advance(forward?1:-1);},{passive:true});

/* מספור לתמונות לצורך דירוג, והטיה תלת־ממדית לפי העכבר */
const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
function prepImages(){
  stage.querySelectorAll(".demo-card").forEach((c,i)=>c.querySelector(".demo-thumb img")?.style.setProperty("--n",i));
  stage.querySelectorAll(".brand-picker .choice").forEach((c,i)=>{const el=c.querySelector("img,b");el&&el.style.setProperty("--n",Math.min(i,14));});
  if(!fine||reduce)return;
  stage.querySelectorAll(".heroImage:not(.filmFrame),.product-image,.brand-image-button,.portfolio-art").forEach(el=>{
    if(el.dataset.tilt)return;el.dataset.tilt=1;el.classList.add("mx-tilt");
    el.addEventListener("pointermove",e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      el.style.transition="transform .12s linear";el.style.transform="perspective(1000px) rotateY("+(x*7)+"deg) rotateX("+(-y*7)+"deg) scale(1.015)";});
    el.addEventListener("pointerleave",()=>{el.style.transition="";el.style.transform="";});
  });
}
new MutationObserver(prepImages).observe(stage,{childList:true});

/* תעודת ISO נפתחת בתוך המצגת; לחיצה נוספת סוגרת */
const cert=document.createElement("dialog");cert.id="cert";cert.className="mx-cert";
cert.innerHTML='<img alt="" src="'+media.cert+'"><span class="mx-cert-hint"></span>';
document.body.appendChild(cert);
cert.addEventListener("click",()=>cert.close());
document.addEventListener("click",e=>{const b=e.target.closest("[data-cert]");if(!b)return;
  const he=settings.lang==="he";cert.querySelector("img").alt=he?"תעודת ISO 9001:2015 של לוירון":"Leviron ISO 9001:2015 certificate";
  cert.querySelector(".mx-cert-hint").textContent=he?"לחיצה לסגירה":"Click to close";cert.showModal();});
document.addEventListener("keydown",e=>{if(cert.open&&e.key!=="Escape"){e.stopImmediatePropagation();if(e.key==="Enter"||e.key===" "){e.preventDefault();cert.close();}}},true);

render();updateNow();prepImages();
})();
