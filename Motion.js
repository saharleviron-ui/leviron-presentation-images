/* ===== שכבת אנימציה — מצגת לוירון ===== */
(function(){
"use strict";
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* הערות למציג הוסרו — הכפתור מוסתר והמצב תמיד כבוי */
settings.notes=false;{const nb=document.getElementById("notes");if(nb){nb.hidden=true;nb.setAttribute("aria-hidden","true");nb.tabIndex=-1;}}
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
    card.addEventListener("mouseenter",()=>{ /* הגדלה: נקודת העוגן נקבעת לפי מיקום הכרטיס כדי שהמוגדל יישאר בתוך המסך */
      const g=card.parentElement.getBoundingClientRect(),r=card.getBoundingClientRect();
      const fx=(r.left+r.width/2-g.left)/g.width,fy=(r.top+r.height/2-g.top)/g.height;
      card.style.setProperty("--ox",fx<.3?"0%":fx>.7?"100%":"50%");card.style.setProperty("--oy",fy<.5?"0%":"100%");
      let v=card.querySelector("video");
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

/* מד לחץ + לוחית פלדה: הלחץ במחוג מניע ריתוך של המשפט, עברית ואז אנגלית, עד שלוחצים.
   הכל רץ על ציר זמן אחד של הדפדפן (Web Animations) — המחוג, הניצוץ וחשיפת הטקסט זזים בכרטיס הגרפי ומסונכרנים בדיוק */
function weld(intro,once){
  const plate=intro.querySelector(".plate"),txt=plate.querySelector(".txt"),torch=plate.querySelector(".torch"),light=plate.querySelector(".light"),
        sparkBox=plate.querySelector(".sparks"),nd=intro.querySelector(".gneedle");
  const alive=()=>document.body.contains(intro)&&!intro.classList.contains("out");
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const EZ="linear",ez=p=>p;
  const A0=138.7,SW=264.7,MAX=25,TOP=20,deg=v=>"rotate("+(A0+v/MAX*SW).toFixed(2)+"deg)";
  nd.style.transform=deg(0);
  /* מאגר ניצוצות קבוע — בלי יצירה ומחיקה של אלמנטים בזמן אמת */
  const pool=[];for(let i=0;i<60;i++){const s=document.createElement("i");sparkBox.appendChild(s);pool.push(s);}let pi=0;
  function spark(x,y,spread,power){const s=pool[pi++%pool.length];
    const a=-Math.PI/2+(Math.random()-.5)*spread,v=(40+Math.random()*90)*power,vx=Math.cos(a)*v,vy=Math.sin(a)*v;
    s.style.left=x+"px";s.style.top=y+"px";
    s.animate([{transform:"translate3d(0,0,0) scale(1)",opacity:1},{transform:`translate3d(${vx}px,${vy}px,0) scale(.8)`,opacity:.95,offset:.35},{transform:`translate3d(${vx*1.5}px,${vy+95}px,0) scale(.35)`,opacity:0}],
      {duration:560+Math.random()*480,easing:"cubic-bezier(.2,.6,.4,1)"});}
  let needleAnim=null;
  function moveNeedle(frames,opts){needleAnim&&needleAnim.cancel();needleAnim=nd.animate(frames,Object.assign({fill:"forwards"},opts));return needleAnim;}
  async function pass(lang,keep,hold){
    if(!alive())return;
    const he=lang==="he",lines=taglineLines[lang],S=he?1:-1;
    [txt,torch,light].forEach(el=>el.getAnimations().forEach(x=>x.cancel()));
    txt.dir=he?"rtl":"ltr";txt.lang=lang;txt.className="txt "+lang;txt.style.fontSize="";
    txt.innerHTML=lines.map((l,i)=>'<div class="line l'+i+'"><div class="win"><div class="inner"><span class="cold"></span><span class="hot"></span></div></div></div>').join("");
    const rows=[...txt.querySelectorAll(".line")].map((el,i)=>{const w=el.querySelector(".win"),n=el.querySelector(".inner");
      el.querySelectorAll("span").forEach(sp=>sp.textContent=lines[i]);
      w.style.transform=`translate3d(${S*100}%,0,0)`;n.style.transform=`translate3d(${-S*100}%,0,0)`;return {el,w,n,hot:el.querySelector(".hot")};});
    /* מתאימים את הגודל ללוחית: רוחב וגובה */
    const pr=plate.getBoundingClientRect(),roomW=pr.width-(pr.width<520?40:110),roomH=pr.height-(pr.width<520?34:56);
    let tr=txt.getBoundingClientRect();const k=Math.min(1,roomW/tr.width,roomH/tr.height);
    if(k<1){txt.style.fontSize=(parseFloat(getComputedStyle(txt).fontSize)*k)+"px";tr=txt.getBoundingClientRect();}
    const total=he?2600:2800,chars=lines.reduce((a,l)=>a+l.length,0);
    moveNeedle([{transform:deg(0)},{transform:deg(TOP)}],{duration:total,easing:"cubic-bezier(.3,.6,.4,1)"});
    for(const r of rows){
      if(!alive())return;
      const rr=r.el.getBoundingClientRect(),x0=(he?rr.right:rr.left)-pr.left,x1=(he?rr.left:rr.right)-pr.left,y=rr.top-pr.top+rr.height*.55;
      const dur=total*lines[rows.indexOf(r)].length/chars,o={duration:dur,easing:EZ,fill:"forwards"};
      r.w.animate([{transform:`translate3d(${S*100}%,0,0)`},{transform:"translate3d(0,0,0)"}],o);
      r.n.animate([{transform:`translate3d(${-S*100}%,0,0)`},{transform:"translate3d(0,0,0)"}],o);
      for(const el of [torch,light])el.animate([{transform:`translate3d(${x0}px,${y}px,0)`,opacity:0},{transform:`translate3d(${x0+(x1-x0)*.04}px,${y}px,0)`,opacity:1,offset:.04},{transform:`translate3d(${x1}px,${y}px,0)`,opacity:1}],o);
      const t0=performance.now();
      await new Promise(res=>{const iv=setInterval(()=>{const p=Math.min(1,(performance.now()-t0)/dur);
        if(!alive()||p>=1){clearInterval(iv);return res();}
        const x=x0+(x1-x0)*ez(p);spark(x,y,1.9,1);spark(x,y,1.9,1);},45);});
    }
    if(!alive())return;
    for(const el of [torch,light])el.animate([{opacity:1},{opacity:0}],{duration:300,fill:"forwards"});
    rows.forEach(r=>r.hot.animate([{opacity:1},{opacity:0}],{duration:1600,easing:"ease-out",fill:"forwards"}));
    if(keep)return;
    await wait(hold||1900);if(!alive())return;
    /* שחרור לחץ: המחוג חוזר לאפס עם קפיצה קטנה; הטקסט מושחז ונמחק */
    for(const r of rows){const q=r.el.getBoundingClientRect(),yy=q.top-pr.top+q.height*.55;for(let k=0;k<14;k++)spark(q.left-pr.left+Math.random()*q.width,yy,2.6,1.1);}
    moveNeedle([{transform:deg(TOP)},{transform:deg(-.6),offset:.72},{transform:deg(.9),offset:.86},{transform:deg(0)}],{duration:1100,easing:"cubic-bezier(.33,0,.2,1)"});
    await txt.animate([{opacity:1,transform:"scale(1)"},{opacity:0,transform:"scale(.97)"}],{duration:550,easing:"cubic-bezier(.4,0,1,1)",fill:"forwards"}).finished;
    await wait(150);
  }
  (async()=>{await wait(4700);if(once){await pass("he",false,1100);await pass("en",true);return;}while(alive()){await pass("he");await pass("en");}})();
}

/* פתיחה קולנועית.
   נגיעה ראשונה: עוברים למסך מלא והפתיחה מתחילה מחדש, כדי לראות אותה במסך מלא.
   נגיעה שנייה (או כשאין תמיכה במסך מלא, למשל באייפון): נכנסים למצגת. */
if(!reduce&&settings.page===0){
  function makeIntro(once){
    const intro=document.createElement("div");intro.className="mx-intro";intro.setAttribute("aria-hidden","true");
    intro.innerHTML='<span class="flare"></span><span class="bar"></span><div class="lpwrap"><span class="lpshadow"></span><div class="lp"><div class="f"><img src="'+media.levhq+'" alt=""><i class="sc l"></i><i class="sc r"></i></div><div class="b"><i class="sc l"></i><i class="sc r"></i></div></div></div><div class="stack"><div class="gaugebox"><img class="gimg" src="'+media.gauge+'" alt=""><svg class="gneedle" viewBox="0 0 712 915"><defs><linearGradient id="ng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3d41"/><stop offset=".5" stop-color="#0c0d0e"/><stop offset="1" stop-color="#000"/></linearGradient></defs><g transform="translate(355 354)"><path transform="translate(3 6)" opacity=".22" d="M 216 0 L 22 -5.5 L 0 -9 L -22 -9 L -84 -14 Q -98 -13 -98 0 Q -98 13 -84 14 L -22 9 L 0 9 L 22 5.5 Z" fill="#000"/><path d="M 216 0 L 22 -5.5 L 0 -9 L -22 -9 L -84 -14 Q -98 -13 -98 0 Q -98 13 -84 14 L -22 9 L 0 9 L 22 5.5 Z" fill="url(#ng)"/></g></svg><img class="ghub" src="'+media.hub+'" alt=""></div><div class="plate"><span class="shade"></span><span class="pframe"></span><span class="pglow"></span><span class="rv a"></span><span class="rv b"></span><span class="rv c"></span><span class="rv d"></span><span class="light"></span><div class="txt"></div><span class="torch"></span><span class="serial" dir="ltr">EST. 1972 · ISRAEL</span><div class="sparks"></div></div></div>';
    document.body.appendChild(intro);
    weld(intro,once);
    return intro;
  }
  let intro=makeIntro(),replayed=false,auto=0;
  function enterDeck(){
    if(intro.classList.contains("out"))return;clearTimeout(auto);
    intro.classList.add("out");last="";render();const old=intro;setTimeout(()=>old.remove(),790);
    document.removeEventListener("click",onTap,true);document.removeEventListener("keydown",onKey,true);
  }
  /* נגיעה ראשונה: מסך מלא + הפתיחה רצה מההתחלה כ־8 שניות, ואז כניסה אוטומטית למצגת.
     נגיעה נוספת בזמן ההרצה החוזרת נכנסת מיד. */
  let replayAt=0;const REPLAY=13400;
  function act(){
    /* בהרצה החוזרת: אי אפשר לדלג לפני שעברו 8 שניות מלאות */
    if(replayed){if(performance.now()-replayAt>=REPLAY-200)enterDeck();return;}
    replayed=true;
    if(document.fullscreenEnabled&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{});
    const old=intro;intro=makeIntro(true);old.remove();replayAt=performance.now();
    auto=setTimeout(enterDeck,REPLAY);
  }
  function onTap(e){if(!e.target.closest(".mx-intro"))return;e.preventDefault();e.stopImmediatePropagation();act();}
  function onKey(e){if(intro.classList.contains("out"))return;e.preventDefault();e.stopImmediatePropagation();act();}
  document.addEventListener("click",onTap,true);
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

/* ===== מסך "מהקטלוג": קרוסלת מוצרים תלת־ממדית + מסוע לוגואים של מותגים ===== */
copy.he.names.push("מהקטלוג");copy.en.names.push("Catalog");
copy.he.notesText.push("המסך מסתובב לבד: אפשר לדבר על רוחב הקטלוג והמותגים בלי ללחוץ. מעבר עכבר עוצר את הקרוסלה, ולחיצה על מוצר מגדילה אותו.");
copy.en.notesText.push("This screen runs by itself: talk about the breadth of the catalog while it turns. Hovering pauses the carousel; clicking a product enlarges it.");
if(!sequence.includes(13))sequence.splice(sequence.indexOf(2)+1,0,13);
const catalogItems=(()=>{const seen=new Set(),out=[];
  domainProducts.forEach(d=>d.forEach(opt=>opt.forEach(p=>{if(!seen.has(p[0])&&domainPhotos[p[0]]){seen.add(p[0]);out.push(p);}})));
  /* מוצרי AIR-COM ראשונים בקרוסלת הקטלוג */
  const air=[["air-h","מיכל אוויר אופקי עם במה למדחס","Horizontal air receiver with compressor platform","AIR-COM","archive/aircom-h-angle.webp"],
             ["air-v","מיכל אוויר אנכי","Vertical air receiver","AIR-COM","archive/aircom-v.webp"],
             ["air-f","מיכל אוויר אופקי למדחס כפול","Horizontal air receiver for twin compressors","AIR-COM","archive/aircom-h-front.webp"]];
  /* מוצרי FINI מיד אחרי AIR-COM */
  const fini=[["fini-amico","מדחס בוכנה נייד FINI AMICO","FINI AMICO portable piston compressor","FINI","archive/fini-amico.webp"],
              ["fini-plus","מדחס בורגי FINI PLUS","FINI PLUS screw compressor","FINI","archive/fini-plus.webp"],
              ["fini-advanced","מדחס בוכנה FINI ADVANCED","FINI ADVANCED belt-driven piston compressor","FINI","archive/fini-advanced.webp"],
              ["fini-siltek","מדחס שקט ללא שמן FINI SILTEK","FINI SILTEK silent oil-free compressor","FINI","archive/fini-siltek.webp"]];
  /* ליפטים של KARNAF – אחרי AIR-COM ולפני FINI */
  const lifts=[["lift-2post","ליפט דו־עמודי KARNAF U-T50MSB-H, 5 טון","KARNAF U-T50MSB-H two-post lift, 5 t","KARNAF","archive/lift-2post.webp"],
               ["lift-4post","ליפט 4 עמודים KARNAF PL-F55, 5.5 טון","KARNAF PL-F55 four-post lift, 5.5 t","KARNAF","archive/lift-4post.webp"],
               ["lift-scissor","ליפט מספריים KARNAF PL-D55H, 5.5 טון","KARNAF PL-D55H scissor lift, 5.5 t","KARNAF","archive/lift-scissor.webp"],
               ["lift-mobile","ליפט נייד חד־עמודי KARNAF U-SP25E, 2.5 טון","KARNAF U-SP25E mobile single-post lift, 2.5 t","KARNAF","archive/lift-mobile.webp"]];
  /* מדחסים בורגיים של KARNAF – אחרי מדחסי FINI */
  const kscrew=[["karnaf-screw-angle","מדחס בורגי KARNAF עם מסך מגע","KARNAF rotary screw compressor with touch screen","KARNAF","archive/karnaf-screw-angle.webp"],
                ["karnaf-screw-front","מדחס בורגי KARNAF","KARNAF rotary screw compressor","KARNAF","archive/karnaf-screw-front.webp"],
                ["karnaf-air-set","מערך אוויר דחוס KARNAF: מדחס בורגי, מיכל ומייבש","KARNAF compressed-air set: screw compressor, receiver and dryer","KARNAF","archive/karnaf-air-set.webp","cover"]];
  return air.concat(fini,kscrew,lifts,out.filter((p,i)=>i%2===0&&p[3]!=="FINI").slice(0,5));})();
function catalogShow(t){
  const he=settings.lang==="he",N=catalogItems.length;
  const cards=catalogItems.map((p,i)=>'<figure class="rc" style="--a:'+(i*360/N)+'deg"><span class="rc-img"><img'+(p[4]?(p[5]==="cover"?' class="fit-cover"':' class="fit-c"'):'')+' src="'+(p[4]||domainPhotos[p[0]])+'" alt="'+(he?p[1]:p[2])+'"></span><figcaption>'+(p[3]?'<span class="equipment-brand"><bdi>'+p[3]+'</bdi></span>':'')+'<b>'+(he?p[1]:p[2])+'</b></figcaption></figure>').join("");
  const logos=Object.entries({"KARNAF":media.karnaf,...catalogLogos}).filter(([n])=>n!=="NEWCO"); /* NEWCO הוסר מפסי הלוגואים בשקף הקטלוג */
  const belt=list=>'<div class="belt"><div class="track">'+list.concat(list).map(([n,src])=>'<span class="chip"><img src="'+src+'" alt="'+n+'"></span>').join("")+'</div></div>';
  const half=Math.ceil(logos.length/2);
  /* AIR-COM מופיע בראש שתי השורות */
  /* AIR-COM ואחריו FINI בראש שתי השורות */
  const lead=["AIR-COM","FINI"].map(k=>logos.find(([n])=>n===k)),rest=logos.filter(([n])=>n!=="AIR-COM"&&n!=="FINI");
  const row1=lead.concat(rest.slice(0,Math.ceil(rest.length/2))),row2=lead.concat(rest.slice(Math.ceil(rest.length/2)));
  return '<p class="chapter">'+(he?"מהקטלוג":"From the catalog")+'</p><h1 id="heading" tabindex="-1">'+(he?"25 מותגי על שבונים את התעשייה":"25 leading brands building the industry")+'</h1>'+
    '<div class="ring-stage"><div class="ring" style="--n:'+N+'">'+cards+'</div></div>'+
    '<div class="conveyor">'+belt(row1)+belt(row2).replace('class="belt"','class="belt rev"')+'</div>';
}
window.catalogShow=catalogShow;
function layoutRing(){
  const ring=stage.querySelector(".ring");if(!ring)return;
  const c=ring.querySelector(".rc");if(!c)return;
  const N=ring.children.length,w=c.offsetWidth,r=Math.round(w/(2*Math.tan(Math.PI/N))*(ring.closest('.dring')?(innerWidth>700?1.55:1.15):ring.closest('.gring')?1.02:1.08));
  ring.style.setProperty("--r",r+"px");
}
addEventListener("resize",layoutRing);
document.addEventListener("click",e=>{const img=e.target.closest(".rc-img,.dmain");if(!img)return;
  const pic=img.querySelector("img");cert.querySelector("img").src=pic.src;cert.querySelector("img").alt=pic.alt;
  cert.querySelector(".mx-cert-hint").textContent=settings.lang==="he"?"לחיצה לסגירה":"Click to close";cert.showModal();
  cert.addEventListener("close",()=>{cert.querySelector("img").src=media.cert;},{once:true});});

/* ===== מסך המותגים: באנר מותגים רץ למעלה + תצוגת תמונות גדולה עם מעברים מתחלפים ===== */
const brandFx=["fx-punch","fx-swing","fx-iris","fx-drop","fx-shutter","fx-tilt"];
let lastBrandImg="",bannerX=null;
function brandProducts(name){const out=[],seen=new Set();
  domainProducts.forEach(d=>d.forEach(o=>o.forEach(p=>{if(p[3]&&p[3].split(/\s*\/\s*/).includes(name)&&!seen.has(p[0])&&domainPhotos[p[0]]){seen.add(p[0]);out.push(p);}})));
  return out.slice(0,3);}
let galData=[];
const galFace=(k)=>{const g=galData[k];return '<button class="gimg" type="button" data-enlarge-brand aria-label="'+g.name+'"><img src="'+g.img+'" alt="'+g.name+'"></button>'+
  '<figcaption class="gcap"><span class="equipment-brand">'+g.des+'</span><b><bdi>'+g.name+'</bdi></b><p>'+g.desc+'</p></figcaption>';};
function brandShow(t){
  settings.brandGroup="all";galT=0; /* בכל כניסה לשקף – מתחילים מהמותג הראשון (המיכלים) */
  const he=settings.lang==="he",st=story[settings.lang],visible=visibleMakers();
  galData=visible.map(i=>{const [name,,description,group]=st.brands[i];
    return {name,desc:description,img:brandScenes[name],des:name==="KARNAF"?(he?"מותג הבית של לוירון":"Leviron’s house brand"):brandGroups[group][he?0:1]};});
  /* סדר הגלריה: קודם המיכלים (AIR-COM), אחריהם FINI, ואז MAER, MEGA, MAZZOLA, TEA, RAASM – ואחריהם כל השאר בסדר הקיים */
  const GAL_FIRST=["AIR-COM","FINI","MAER","MEGA","MAZZOLA","TEA","RAASM"],rank=n=>{const i=GAL_FIRST.indexOf(n.toUpperCase());return i<0?99:i;};
  galData=galData.filter(g=>g.name.toUpperCase()!=="NEWCO"); /* NEWCO הוסר מהגלריה */
  galData=galData.map((g,i)=>[g,i]).sort((a,b)=>rank(a[0].name)-rank(b[0].name)||a[1]-b[1]).map(x=>x[0]);
  /* כרטיס הליפטים של KARNAF – מיד אחרי AIR-COM, לפני FINI */
  galData.splice(galData.findIndex(g=>g.name==="AIR-COM")+1,0,{name:"KARNAF",img:brandScenes["KARNAF"].replace("KARNAF.webp","KARNAF-LIFTS.webp"),
    des:he?"ליפטים לרכב":"Vehicle lifts",
    desc:he?"ליפטים דו־עמודיים, 4 עמודים, ליפטי מספריים וליפט נייד – כ־180 ליפטים בשנה, כולל מכירה ושירות.":"Two-post, four-post, scissor and mobile lifts – about 180 lifts a year, with sales and service."});
  /* כרטיס המדחסים הבורגיים של KARNAF – מיד אחרי FINI */
  galData.splice(galData.findIndex(g=>g.name==="FINI")+1,0,{name:"KARNAF",img:brandScenes["KARNAF"].replace("KARNAF.webp","KARNAF-COMPRESSORS.webp"),
    des:he?"אוויר דחוס":"Compressed air",
    desc:he?"מדחסים בורגיים עם מסך מגע, מיכלי אוויר ומייבשים – מערך אוויר דחוס מלא.":"Rotary screw compressors with touch screen, air receivers and dryers – a complete compressed-air system."});
  const M=galData.length,slot=f=>f<=3?f:f-6;
  const faces=[0,1,2,3,4,5].map(f=>{const k=((he?slot(f):-slot(f))%M+M)%M;return '<figure class="rc gcard" data-f="'+f+'" data-k="'+k+'" style="--a:'+(f*60)+'deg">'+galFace(k)+'</figure>';}).join("");
  const line=he?"בזכות השותפים שלנו – שותפים שמובילים את המשק בישראל. נבנה את עתיד התעשייה בישראל":"Thanks to our partners – partners who lead Israel’s economy. Together we build the future of Israeli industry";
  const half='<div class="ghalf">'+Array(4).fill('<span class="gline" dir="'+(he?"rtl":"ltr")+'">'+line+'</span><i class="gsep"></i>').join("")+'</div>';
  return '<div class="gticker'+(he?" rtl":"")+'" dir="ltr" aria-label="'+line+'"><div class="gtrack" aria-hidden="true">'+half+half+'</div></div>'+
    '<h1 id="heading" class="sr-only" tabindex="-1">'+(he?"גלריית ציוד":"Equipment gallery")+'</h1>'+
    '<div class="ring-stage gring"><div class="ring hex" style="--n:6">'+faces+'</div></div>';
}
/* מנסרה משושה: ששת הצדדים מסתובבים, וכל צד שעובר מאחור מקבל את התמונה הבאה */
var galT=0,galLast=0,galHover=false;const GAL_STEP=4200;
function galTick(now){
  const ring=stage.querySelector(".gring .ring");
  if(ring){
    const dt=galLast?Math.min(now-galLast,100):0;if(!galHover&&!reduce)galT+=dt;
    const he=settings.lang==="he",th=galT/GAL_STEP*60,R=he?-th:th,M=galData.length;
    ring.style.transform=`translateZ(calc(var(--r) * -1)) rotateY(${R}deg)`;
    for(const c of ring.children){const f=+c.dataset.f,base=he?th/60:-th/60,sl=f+6*Math.round((base-f)/6);
      const k=((he?sl:-sl)%M+M)%M;if(+c.dataset.k!==k){c.dataset.k=k;c.innerHTML=galFace(k);}}
  }
  galLast=now;requestAnimationFrame(galTick);
}
requestAnimationFrame(galTick);
stage.addEventListener("pointerover",e=>{galHover=!!e.target.closest(".gring");});
stage.addEventListener("pointerleave",()=>{galHover=false;});
window.brandShow=brandShow;window.__pdf={gal:()=>galData,cat:()=>catalogItems,who:()=>domainWho}; /* משמש רק לייצוא PDF */
/* ממרכזים את המותג הפעיל בבאנר ומזיזים בתנועה חלקה ממיקומו הקודם */
function placeBanner(){
  const tk=stage.querySelector(".bticker");if(!tk)return;
  const strip=tk.querySelector(".bstrip"),on=strip.querySelector(".bt.on");if(!on)return;
  const target=on.offsetLeft+on.offsetWidth/2-tk.clientWidth/2;
  if(bannerX===null||reduce){strip.style.transform=`translate3d(${-target}px,0,0)`;bannerX=target;return;}
  /* מעבר מהמותג האחרון לראשון: ממשיכים קדימה לעותק הבא ואז קופצים בשקט */
  const n=strip.children.length/3,unit=strip.children[n].offsetLeft-strip.children[0].offsetLeft;
  let to=target;if(to<bannerX-unit/2)to+=unit;
  strip.animate([{transform:`translate3d(${-bannerX}px,0,0)`},{transform:`translate3d(${-to}px,0,0)`}],{duration:650,easing:"cubic-bezier(.65,0,.35,1)"});
  strip.style.transform=`translate3d(${-target}px,0,0)`;bannerX=target;
}
let bannerPage=null;
new MutationObserver(()=>{if(stage.querySelector('.bticker')){if(bannerPage!==settings.page){bannerX=null;bannerPage=settings.page;}requestAnimationFrame(placeBanner);}else{bannerX=null;bannerPage=null;}}).observe(stage,{childList:true});
addEventListener("resize",()=>{bannerX=null;placeBanner();});

/* ===== מסך תחומי הפעילות: אותו בסיס כמו מסך המותגים — באנר תחומים רץ + תמונות מוצר גדולות עם מעברים ===== */
let flowX=null,flowPrev=-1;const SPIN=46000;
const flowList=()=>{const L=[];domainProducts.forEach((d,di)=>d.forEach((o,oi)=>{const p=o.find(x=>domainPhotos[x[0]]);if(p)L.push({d:di,o:oi,p});}));return L;};
/* טקסט קצר מתחת לכל חלון בתחומי הפעילות — אפשר לערוך כאן */
const domainWho={
 he:["למחסנים, מרכזים לוגיסטיים ומפעלים שמזיזים סחורה כל יום.",
     "לקבלנים, אתרי בנייה וחברות תשתית שעובדים בשטח.",
     "לאתרים, לעסקים ולמבנים שזקוקים לחשמל זמין וגיבוי בחירום.",
     "למסגריות, בתי מלאכה ומפעלי מתכת.",
     "למפעלים, חברות ניקיון ומבני תעשייה.",
     "למפעלים, מוסכים ובתי מלאכה – כולל מכירה ושירות.",
     "למוסכים, מכוני רישוי וחנויות אופנועים.",
     "למוסכים ולמרכזי שירות לרכב."],
 en:["For warehouses, logistics centres and factories that move goods every day.",
     "For contractors, building sites and infrastructure companies.",
     "For sites, businesses and buildings that need reliable and emergency power.",
     "For metal shops, workshops and metalworking plants.",
     "For factories, cleaning companies and industrial buildings.",
     "For factories, garages and workshops – including installation and service.",
     "For garages, vehicle testing centres and motorcycle shops.",
     "For garages and vehicle service centres."]};
function domainShow(t){
  const he=settings.lang==="he",D=t.domains[3],N=D.length;
  const who=domainWho[he?"he":"en"];
  const cards=D.map((x,i)=>'<figure class="rc dcard" style="--a:'+(i*360/N)+'deg"><div class="dplate"><span class="dbolt"></span><span class="dbolt"></span><h2>'+x[0]+'</h2><p class="dwho">'+(who[i]||"")+'</p><div class="dtags">'+x[3].map(o=>'<span>'+o+'</span>').join("")+'</div></div></figure>').join("");
  return '<p class="chapter">'+(he?"תחומי הפעילות":"Capabilities")+'</p><h1 id="heading" tabindex="-1">'+(he?"תחומי הפעילות של לוירון":"Leviron’s capabilities")+'</h1>'+
    '<div class="ring-stage dring"><div class="ring" style="--n:'+N+'">'+cards+'</div></div>';
}

/* עמוד 7: הקרוסלה רצה ברציפות כמו בעמוד 8; הכותרת והרצועה מתעדכנות לפי המוצר שמקדימה */
let dringFront=-1;
setInterval(()=>{
  const ring=stage.querySelector(".dring .ring");if(!ring){dringFront=-1;return;}
  const an=ring.getAnimations()[0];if(!an||an.currentTime==null)return;
  const N=ring.children.length,p=(an.currentTime%SPIN)/SPIN,he=settings.lang==="he";
  const i=((Math.round((he?p:1-p)*N))%N+N)%N;if(i===dringFront)return;dringFront=i;
  ring.querySelectorAll(".dcard.on").forEach(x=>x.classList.remove("on"));ring.children[i].classList.add("on");
},150);
new MutationObserver(()=>{dringFront=-1;}).observe(stage,{childList:true});
function placeFlow(){
  const box=stage.querySelector(".cflow");if(!box)return;
  const strip=box.querySelector(".cstrip"),on=strip.querySelector(".cf-card.on");if(!on)return;
  const cur=+on.dataset.i,target=on.offsetLeft+on.offsetWidth/2-box.clientWidth/2;
  const D=650,E="cubic-bezier(.65,0,.35,1)";
  if(flowX===null||reduce){strip.style.transform=`translate3d(${-target}px,0,0)`;flowX=target;flowPrev=cur;return;}
  const n=strip.children.length/3,unit=strip.children[n].offsetLeft-strip.children[0].offsetLeft;
  let to=target;if(to<flowX-unit/2)to+=unit;
  strip.animate([{transform:`translate3d(${-flowX}px,0,0)`},{transform:`translate3d(${-to}px,0,0)`}],{duration:D,easing:E});
  strip.style.transform=`translate3d(${-target}px,0,0)`;
  /* התמונה הקודמת מתכווצת, החדשה גדלה */
  const was=strip.querySelector('.cf-card[data-copy="1"][data-i="'+flowPrev+'"]');
  if(was&&was!==on)was.animate([{transform:"scale(1.5)",opacity:1},{transform:"scale(.78)",opacity:.6}],{duration:D,easing:E});
  if(flowPrev!==cur)on.animate([{transform:"scale(.78)",opacity:.6},{transform:"scale(1.5)",opacity:1}],{duration:D,easing:E});
  flowX=target;flowPrev=cur;
}
document.addEventListener("click",e=>{const c=e.target.closest(".cf-card");if(!c)return;
  if(c.classList.contains("on")){const pic=c.querySelector("img");cert.querySelector("img").src=pic.src;cert.querySelector("img").alt=pic.alt;
    cert.querySelector(".mx-cert-hint").textContent=settings.lang==="he"?"לחיצה לסגירה":"Click to close";cert.showModal();
    cert.addEventListener("close",()=>{cert.querySelector("img").src=media.cert;},{once:true});return;}
  settings.productOptions[+c.dataset.d]=+c.dataset.o;setTab("domain",+c.dataset.d);});
new MutationObserver(()=>{if(stage.querySelector(".cflow"))requestAnimationFrame(placeFlow);else{flowX=null;flowPrev=-1;}}).observe(stage,{childList:true});
addEventListener("resize",()=>{flowX=null;placeFlow();});
window.domainShow=domainShow;

/* ===== שקף הסיום: הסרטון מתנגן אוטומטית על כל המסך; בסופו — סיום המצגת ===== */
function finaleShow(t){return '<h1 id="heading" tabindex="-1" class="sr-only">'+t.names[7]+'</h1>';}
window.finaleShow=finaleShow;
let finalBox=null;
function openFinal(){
  if(finalBox)return;
  const he=settings.lang==="he";
  finalBox=document.createElement("div");finalBox.className="mx-final";
  finalBox.innerHTML='<video playsinline preload="auto" poster="'+media.poster+'" src="'+media.finale+'"></video>'+
    '<button type="button" class="fn-back">'+(he?"› חזרה":"‹ Back")+'</button>'+
    '<div class="fn-end" hidden><div class="fn-btns"><button type="button" class="primary fn-exit">'+(he?"סיום המצגת":"End presentation")+'</button><button type="button" class="ghost fn-again">'+(he?"צפייה חוזרת":"Watch again")+'</button></div></div>';
  document.body.appendChild(finalBox);document.body.classList.add("in-final");
  const v=finalBox.querySelector("video"),end=finalBox.querySelector(".fn-end");
  v.muted=false;v.play().catch(()=>{v.muted=true;v.play().catch(()=>{});});
  v.addEventListener("ended",()=>{end.hidden=false;});
  v.addEventListener("click",()=>{v.paused?v.play():v.pause();});
  finalBox.querySelector(".fn-again").addEventListener("click",()=>{end.hidden=true;v.currentTime=0;v.play();});
  finalBox.querySelector(".fn-back").addEventListener("click",()=>advance(-1));
  finalBox.querySelector(".fn-exit").addEventListener("click",async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();}catch(e){}
    closeFinal();go(0);});
}
function closeFinal(){if(!finalBox)return;const v=finalBox.querySelector("video");v.pause();finalBox.remove();finalBox=null;document.body.classList.remove("in-final");}
new MutationObserver(()=>{if(settings.page===7)openFinal();else closeFinal();}).observe(stage,{childList:true});

/* ===== הצגה אוטומטית: מסך תחומי הפעילות ומסך המותגים מתקדמים לבד ===== */
const AUTO={};
const pill=document.createElement("button");pill.type="button";pill.className="mx-auto";pill.innerHTML='<span class="ic"></span><span class="lb"></span><span class="pg"><i></i></span>';
document.body.appendChild(pill);
let autoOn=true,autoTimer=0,holdUntil=0,progAnim=null;
function autoLabel(){const he=settings.lang==="he";pill.querySelector(".lb").textContent=autoOn?(he?"הצגה אוטומטית":"Auto play"):(he?"הפעלת הצגה אוטומטית":"Start auto play");
  pill.querySelector(".ic").textContent=autoOn?"❚❚":"▶";pill.setAttribute("aria-pressed",autoOn);}
function autoStep(){
  if(settings.page===12){const v=visibleMakers(),i=v.indexOf(settings.maker);setTab("maker",v[(i+1)%v.length]);}
  else if(settings.page===2){const d=settings.domain,n=textCopy().domains[3][d][3].length,i=settings.productOptions[d];
    if(i+1<n)setTab("product",i+1);else{const nd=(d+1)%textCopy().domains[3].length;settings.productOptions[nd]=0;setTab("domain",nd);}}
  document.activeElement&&document.activeElement.blur&&document.activeElement.blur();
}
function autoSchedule(){
  clearTimeout(autoTimer);progAnim&&progAnim.cancel();
  const d=AUTO[settings.page];pill.hidden=!d;autoLabel();
  if(!d||!autoOn||document.querySelector(".mx-intro"))return;
  const wait=Math.max(d,holdUntil-performance.now());
  progAnim=pill.querySelector(".pg i").animate([{transform:"scaleX(0)"},{transform:"scaleX(1)"}],{duration:wait,easing:"linear",fill:"forwards"});
  autoTimer=setTimeout(()=>{if(AUTO[settings.page]&&autoOn){autoStep();}},wait);
}
pill.addEventListener("click",e=>{e.stopPropagation();autoOn=!autoOn;holdUntil=0;autoSchedule();});
/* לחיצה של המציג על המסך עוצרת לרגע את ההצגה האוטומטית (12 שניות) */
stage.addEventListener("pointerdown",()=>{if(AUTO[settings.page]){holdUntil=performance.now()+12000;autoSchedule();}},true);
new MutationObserver(()=>{autoSchedule();layoutRing();}).observe(stage,{childList:true});

/* ===== התאמה אוטומטית למסך: התוכן מוגדל או מוקטן כך שימלא את המסך כמה שאפשר – בלי גלילה ובלי חיתוך ===== */
const fitMax=()=>innerWidth<760?1:1.4; /* הגדלה מרבית: במחשב עד פי 1.4, בטלפון בלי הגדלה */
function fitStage(){
  const main=stage.parentElement;if(!main)return;
  stage.classList.add("fit");
  const availH=main.clientHeight;
  const apply=k=>{stage.style.zoom=Math.abs(k-1)<0.002?"":k.toFixed(4);stage.style.height=(availH/k)+"px";};
  const fits=()=>stage.scrollHeight<=stage.clientHeight+1&&stage.scrollWidth<=stage.clientWidth+1;
  /* חיפוש בינארי: ההגדלה הגדולה ביותר שבה הכל עדיין נכנס (התוכן נפרס מחדש לפי הרוחב בכל ניסיון) */
  let lo=0.3,hi=Math.min(fitMax(),({13:1.12})[settings.page]||9);apply(1); /* בקטלוג – הגדלה מתונה, כדי שכרטיסי המוצרים לא ייחתכו */
  if(fits())lo=1;else hi=1;
  for(let n=0;n<9;n++){const mid=(lo+hi)/2;apply(mid);if(fits())lo=mid;else hi=mid;}
  apply(lo*0.99);
  if(!fits()){let k=lo*0.99;for(let n=0;n<6&&!fits();n++){k*=0.97;apply(k);}}
}
let fitQ=0;const refit=()=>{cancelAnimationFrame(fitQ);fitQ=requestAnimationFrame(fitStage);};
new MutationObserver(refit).observe(stage,{childList:true});
addEventListener("resize",refit);document.addEventListener("fullscreenchange",refit);
stage.addEventListener("load",refit,true);
document.fonts&&document.fonts.ready.then(refit);

render();updateNow();prepImages();autoSchedule();fitStage();
})();

/* ===== רענון אוטומטי: אם עלתה גרסה חדשה לאתר, הדף נטען מחדש לבד ===== */
(function(){
  if(!/github\.io$/.test(location.hostname))return;
  const mine=(document.querySelector('script[src*="Motion.js"]')||{}).src||"";
  const cur=(mine.match(/v=(\d+)/)||[])[1];if(!cur)return;
  async function check(){
    try{const h=await (await fetch(location.pathname+"?nocache="+Date.now(),{cache:"no-store"})).text();
      const v=(h.match(/Motion\.js\?v=(\d+)/)||[])[1];
      if(v&&v!==cur&&!document.querySelector(".mx-intro")&&!document.fullscreenElement)location.reload();}catch(e){}
  }
  check();setInterval(check,60000);
})();

/* ===== עמוד KARNAF: מותג הבית, טקסטואלי, בלי תמונות מלבד הלוגו ===== */
const karnafCopy={
 he:{tag:"מותג הבית של לוירון",title:"KARNAF",sub:"הכי חזק בשטח",
  lead:"KARNAF נולד מתוך הניסיון של לוירון בשטח מאז 1972. כל מוצר שנושא את הלוגו של קרנף נבחר על ידינו לעבודה יומיומית קשה – באתרי בנייה, במסגריות, במוסכים ובמפעלים. מאחורי כל גנרטור, מדחס, מכונת ריתוך או עגלת שינוע של קרנף עומד בית לוירון: צוות טכני, מלאי חלפים ושירות בכל הארץ. כך הפך קרנף לשם שלקוחות סומכים עליו.",
  pillars:[["אמינות מבית לוירון","מאחורי קרנף עומדת חברה שפועלת מאז 1972 ומלווה יותר מ־600 לקוחות פעילים."],
           ["איכות שנבחנת בשטח","המוצרים נבחרים לתנאי העבודה בישראל ונבחנים מול הדרישות של הלקוחות שלנו."],
           ["שירות וחלפים בכל הארץ","10 טכנאי שירות ו־5 ניידות שירות מלווים את מוצרי קרנף לאורך כל חייהם."]],
  cats:["גנרטורים","מדחסים","איירלסים","ריתוך","שינוע והרמה","שטיפה","ציוד למוסכים"],cta:"למוצרי KARNAF"},
 en:{tag:"Leviron’s house brand",title:"KARNAF",sub:"Strongest in the field",
  lead:"KARNAF was born from Leviron’s experience in the field since 1972. Every product that carries the KARNAF logo is chosen by us for hard daily work – on construction sites, in metal shops, garages and factories. Behind every KARNAF generator, compressor, welder or pallet truck stands Leviron: a technical team, spare parts in stock and service nationwide. That is how KARNAF became a name customers trust.",
  pillars:[["Reliability from Leviron","KARNAF is backed by a company operating since 1972 and serving more than 600 active customers."],
           ["Quality proven in the field","Products are chosen for Israeli working conditions and measured against our customers’ demands."],
           ["Service and parts nationwide","10 service technicians and 5 service vans support KARNAF products throughout their life."]],
  cats:["Generators","Compressors","Airless sprayers","Welding","Material handling","Washing","Workshop equipment"],cta:"KARNAF products"}
};
const VID=/02-Editable-Source/.test(decodeURI(location.pathname))?"../03-Videos/Presentation/":"vid/";
const karnafWords={he:["אמינות","מקצועיות","חזקים בפתרונות","תעשייה חזקה","מותג מוביל","הכי חזק בשטח"],
  en:["Reliability","Professionalism","Strong in solutions","Strong industry","Leading brand","Strongest in the field"]};
function karnafShow(t){
  const he=settings.lang==="he",w=karnafWords[he?"he":"en"];
  return '<section class="kstage"><h1 id="heading" class="sr-only" tabindex="-1">KARNAF – '+(he?"הכי חזק בשטח":"Strongest in the field")+'</h1>'+
    '<div class="kframe"><div class="kplate kvid"><video src="'+VID+'karnaf-sound.mp4" poster="'+VID+'karnaf-sound.jpg" autoplay muted loop playsinline preload="auto" aria-hidden="true"></video></div>'+
    w.map((x,i)=>'<span class="kword kw'+i+'" aria-hidden="true">'+x+'</span>').join("")+'</div>'+
    (he?'<p class="kstory"><b>KARNAF – מותג הבית של לוירון.</b> המותג נולד ברעיון של ישראל ז״ל ואיציק, שצפו את הקידמה, ובאומץ ובהחלטה שמעצבת עתיד בנו אותו לשם נרדף לציוד חזק ואמין בשטח.</p>'
       :'<p class="kstory"><b>KARNAF – Leviron’s house brand.</b> Born from an idea of the late Israel and Itzik, who foresaw progress and, with courage and a future-shaping decision, built it into a name for strong, reliable equipment in the field.</p>')+'</section>';
}
/* באנרים שקופצים ונעלמים סביב הסרטון, אחד אחרי השני */
let kwI=0;
setInterval(()=>{const ws=stage.querySelectorAll(".kword");if(!ws.length){kwI=0;return;}
  const el=ws[kwI%ws.length];el.classList.remove("show");void el.offsetWidth;el.classList.add("show");kwI++;},1300);
window.karnafShow=karnafShow;

/* ===== סרגל הניווט התחתון: נעלם בכל כניסה לשקף, חוזר כשמזיזים את העכבר או נוגעים במסך ===== */
(function(){
  const foot=document.querySelector("body>footer");if(!foot)return;
  let timer=0,lastPage=null;
  const hide=()=>{if(foot.matches(":hover")||foot.contains(document.activeElement))return;document.body.classList.add("navhide");};
  const show=()=>{document.body.classList.remove("navhide");clearTimeout(timer);timer=setTimeout(hide,3000);};
  new MutationObserver(()=>{if(settings.page!==lastPage){lastPage=settings.page;clearTimeout(timer);hide();}}).observe(stage,{childList:true});
  addEventListener("mousemove",e=>{if(e.movementX||e.movementY)show();},{passive:true});
  addEventListener("touchstart",show,{passive:true});
  foot.addEventListener("focusin",show);
})();

/* ===== כפתור מסך מלא / יציאה ממסך מלא עובר לסרגל הניווט התחתון ===== */
(function(){const fs=document.getElementById("fullscreen"),ar=document.querySelector("footer .arrows");
  if(fs&&ar){fs.classList.add("fs-foot");ar.prepend(fs);}})();

/* ===== כפתור "הבא" בכל שקף שאין בו כפתור המשך — תמיד לשקף הבא בסדר, בלי דילוגים ===== */
new MutationObserver(()=>{
  if(stage.querySelector(".mx-next")||stage.querySelector("[data-page].primary"))return;
  const i=sequence.indexOf(settings.page);if(i<0||i>=sequence.length-1)return;
  const nxt=sequence[i+1],he=settings.lang==="he",nm=(document.getElementById("route"+nxt)||{}).textContent||"";
  const b=document.createElement("button");b.type="button";b.className="primary mx-next";b.dataset.page=nxt;
  b.innerHTML=(he?"הבא: ":"Next: ")+nm+' <span aria-hidden="true">'+(he?"←":"→")+'</span>';
  stage.appendChild(b);
}).observe(stage,{childList:true});

/* ===== שקף "לוירון במבט אחד": כל הטקסט גדול ב־20% ===== */
(function(){
  const SCALE={1:1.5};
  function apply(){
    let k=SCALE[settings.page];if(!k)return;if(innerWidth<=900)k=1; /* בטלפון הגדלה מכווצת את כל השקף, ולכן נשארים בגודל הבסיס */
    const els=[...stage.querySelectorAll("*")].filter(e=>!e.closest(".mx-next")&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()));
    els.forEach(e=>e.style.fontSize="");
    const base=els.map(e=>parseFloat(getComputedStyle(e).fontSize));
    els.forEach((e,i)=>e.style.fontSize=(base[i]*k).toFixed(1)+"px");
    window.refit&&refit();
  }
  new MutationObserver(()=>requestAnimationFrame(apply)).observe(stage,{childList:true});
  let rt=0;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(apply,120);});
})();

/* ===== לוירון 360: הנתונים מסתובבים בשלושה תופים אנכיים (כמו מכונת מזל) ===== */
(function(){
  let iv=0,k=0;
  function build(){
    clearInterval(iv);
    const g=stage.querySelector(".stats-grid");if(!g||g.classList.contains("drums"))return;
    const ms=[...g.querySelectorAll(":scope > .metric")];if(ms.length<6)return;
    const cols=3,per=Math.ceil(ms.length/cols);g.classList.add("drums");g.innerHTML="";
    const drums=[];
    for(let c=0;c<cols;c++){
      const st=document.createElement("div");st.className="sdrum-stage";
      const d=document.createElement("div");d.className="sdrum";st.appendChild(d);g.appendChild(st);drums.push(d);
      for(let f=0;f<per;f++){const m=ms[c+f*cols];if(!m)continue;m.style.setProperty("--f",f);d.appendChild(m);}
    }
    const size=()=>drums.forEach(d=>{const h=d.offsetHeight,n=d.children.length;d.style.setProperty("--z",(h/2/Math.tan(Math.PI/n)).toFixed(1)+"px");
      d.style.setProperty("--step",(360/n)+"deg");});
    size();k=0;
    const turn=()=>drums.forEach((d,c)=>setTimeout(()=>{d.style.transform=`translateZ(calc(var(--z) * -1)) rotateX(${k*360/d.children.length}deg)`;},c*220));
    turn();
    if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    iv=setInterval(()=>{if(!document.body.contains(g)){clearInterval(iv);return;}k++;turn();},3200);
    addEventListener("resize",size);
  }
  new MutationObserver(()=>requestAnimationFrame(()=>requestAnimationFrame(build))).observe(stage,{childList:true});
})();

/* ===== סליל הארכיון: תמונות לוירון מפעם, שמתפתחות מספיה לצבע לאורך פרקי הסיפור ועד הבית החדש ===== */
(function(){
  const PAGES=[10],SEP=[.35,0];let lastSep=1;
  const photos=["archive/showroom-1.webp","archive/showroom-2.webp","archive/showroom-3.webp"];
  function frames(he){
    const old='<figure class="rf"><img src="archive/old-building-2.webp" alt="" loading="eager"><figcaption class="rcap">'+(he?"המבנה הישן":"The old building")+'</figcaption></figure>';
    const ph=old+photos.map(s=>'<figure class="rf"><img src="'+s+'" alt="" loading="eager"></figure>').join("");
    const fut='<figure class="rf future photo"><img src="archive/new-thumb.webp" alt="" loading="eager"><figcaption class="rcap">'+(he?"2027 · הבית החדש":"2027 · The new home")+'</figcaption></figure>';
    const futOld='<figure class="rf future"><svg viewBox="0 0 160 100" aria-hidden="true"><path d="M14 86h132M24 86V44l28-18 28 18v42M80 86V34h52v52M92 46h10v10H92zM112 46h10v10h-10zM92 64h10v10H92zM112 64h10v10h-10zM44 86V64h16v22" fill="none" stroke="#ffb066" stroke-width="2.2" stroke-dasharray="5 4"/></svg><figcaption>'+(he?"2027 · הבית החדש":"2027 · The new home")+'</figcaption></figure>';
    return ph; /* תמונת המבנה החדש הוסרה מהסליל לבקשת סהר */
  }
  new MutationObserver(()=>{
    const i=PAGES.indexOf(settings.page);if(i<0||stage.querySelector(".reel"))return;
    const he=settings.lang==="he",f=frames(he);
    const r=document.createElement("div");r.className="reel"+(i===3?" now":"");r.setAttribute("aria-hidden","true");
    r.innerHTML='<span class="rlabel">'+(he?"מהארכיון של לוירון":"From the Leviron archive")+'</span><div class="rtrack" style="animation-delay:'+(-i*9)+'s">'+f+f+f+f+'</div><span class="rgrain"></span>';
    r.style.setProperty("--sep",lastSep);stage.appendChild(r);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{r.style.setProperty("--sep",SEP[i]);lastSep=SEP[i];}));
  }).observe(stage,{childList:true});
})();


/* ===== שקף "בית חדש": מצגת קטנה בארבעה פרקים – מהחלום ועד ההגעה הביתה ===== */
const newHome={
 he:{tag:"החלום שהפך למציאות",title:"בית חדש ללוירון",cta:"ללוירון 360",
  chapters:[
   ["החלום","ב־1972 צבי הופמן ז״ל הקים את לוירון מתוך צורך שראה בשטח. שלושה דורות בנו את החברה צעד אחר צעד, וישראל ז״ל ואיציק, הדור השני, ראו שהיא צריכה בית גדול יותר – וחזו מתחם חדש במודיעין שבבעלות החברה.","archive/old-building-2.webp",true],
   ["המבנה","המתחם החדש במודיעין, שבבעלות החברה, משתרע על 5,900 מ״ר – כמעט פי שלושה מהיום. מבנה מודרני שמרכז את כל פעילות החברה תחת קורת גג אחת.","archive/new-3.webp"],
   ["המבט קדימה","יותר מקום פירושו יותר מלאי זמין, שירות טכני מהיר יותר ומקום להציג ללקוחות את מגוון הציוד. הבית החדש בנוי לגדול יחד עם השותפים שלנו.","archive/new-2-rhino.webp"],
   ["ההגעה הביתה","בינואר 2027 לוירון עוברת הביתה – למתחם חדש שבבעלות החברה במודיעין. המעבר כולו נולד בראשם של ישראל ז״ל ואיציק, שצפו את הקידמה וקיבלו באומץ החלטות שמעצבות עתיד – והדור השלישי ממשיך להוביל את החברה קדימה.","archive/new-1-rhino.webp"]],
  stats:[["ינואר 2027","מועד המעבר"],["5,900 מ״ר","שטח המשכן"],["פי 3","מהשטח היום"],["3","דורות"]]},
 en:{tag:"A dream taking shape",title:"A new home for Leviron",cta:"Leviron 360",
  chapters:[
   ["The dream","In 1972 the late Zvi Hoffman founded Leviron out of a need he saw in the field. Three generations built the company step by step, and the late Israel and Itzik, the second generation, saw that it needed a bigger home – and envisioned a new company-owned compound in Modi’in.","archive/old-building-2.webp",true],
   ["The building","The new company-owned compound in Modi’in covers 5,900 m² – almost three times today’s space. A modern building that brings all of the company’s activity under one roof.","archive/new-3.webp"],
   ["Looking ahead","More space means more stock on hand, faster technical service and room to show customers the full range. The new home is built to grow with our partners.","archive/new-2-rhino.webp"],
   ["Coming home","In January 2027 Leviron moves home – to a new company-owned compound in Modi’in. The whole move was born in the minds of the late Israel and Itzik, who foresaw progress and boldly made future-shaping decisions – and the third generation keeps leading the company forward.","archive/new-1-rhino.webp"]],
  stats:[["January 2027","move date"],["5,900 m²","premises"],["3×","today’s space"],["3","generations"]]}
};
let nhI=0,nhT=0;const NH_STEP=9450; /* זמן לכל פרק – הוארך ב-35% כדי שיהיה זמן לקרוא */
function newHomeShow(t){
  const he=settings.lang==="he",c=newHome[he?"he":"en"],s=story[settings.lang],next=sequence[sequence.indexOf(11)+1];
  const pics=c.chapters.map((x,i)=>'<img class="nh-pic'+(x[3]?' past':'')+(i===nhI?' on':'')+'" src="'+x[2]+'" alt="">').join("");
  const steps=c.chapters.map((x,i)=>'<button type="button" class="nh-step'+(i===nhI?' on':'')+'" data-nh="'+i+'"><span class="nh-bar"><i></i></span><b>'+x[0]+'</b><span class="nh-txt"><span>'+x[1]+'</span></span></button>').join("");
  const stats=c.stats.map(x=>'<div class="nh-stat"><b><bdi>'+x[0]+'</bdi></b><span>'+x[1]+'</span></div>').join("");
  return '<div class="nh">'+
    '<div class="nh-text"><p class="chapter">'+c.tag+'</p><h1 id="heading" tabindex="-1">'+c.title+'</h1><div class="nh-steps">'+steps+'</div>'+
      '<div class="cta">'+action(c.cta,next)+'</div></div>'+
    '<figure class="nh-photo">'+pics+'<figcaption class="nh-stats">'+stats+'</figcaption></figure>'+
  '</div><nav class="steps-route" aria-label="'+t.nav+'">'+storyPages.map((page,j)=>'<button type="button" data-page="'+page+'"'+(j===3?' aria-current="step"':'')+'>'+s.nav[j]+'</button>').join('')+'</nav>';
}
window.newHomeShow=newHomeShow;
function nhGo(i){
  const st=stage.querySelector(".nh");if(!st)return;nhI=i;
  st.querySelectorAll(".nh-step").forEach((b,j)=>b.classList.toggle("on",j===i));
  st.querySelectorAll(".nh-pic").forEach((p,j)=>p.classList.toggle("on",j===i));
  clearTimeout(nhT);if(nhI<3)nhT=setTimeout(()=>nhGo(nhI+1),NH_STEP); /* בלי לופ: נעצר בפרק האחרון */
}
new MutationObserver(()=>{clearTimeout(nhT);if(stage.querySelector(".nh")){nhI=0;requestAnimationFrame(()=>nhGo(0));}}).observe(stage,{childList:true});
document.addEventListener("click",e=>{const b=e.target.closest(".nh-step");if(!b)return;e.stopPropagation();nhGo(+b.dataset.nh);},true);

/* ===== שקף "הרעיון": תמונת צבי הופמן ז״ל בצד שמאל, ליד כרטיס המייסד ===== */
new MutationObserver(()=>{
  if(settings.page!==8||stage.querySelector(".founder-col"))return;
  const card=stage.querySelector(".story-card");if(!card)return;
  const he=settings.lang==="he",col=document.createElement("div");col.className="founder-col";
  card.parentNode.insertBefore(col,card);
  const fig=document.createElement("figure");fig.className="founder-portrait";
  fig.innerHTML='<img src="archive/zvi-tzipi.webp" alt="'+(he?"צבי הופמן ז״ל וציפי (ציפקה)":"The late Zvi Hoffman and Tzipi (Tzipka)")+'"><figcaption>'+(he?"צבי הופמן ז״ל וציפי – ציפקה":"The late Zvi Hoffman and Tzipi – “Tzipka”")+'</figcaption>';
  card.remove();col.append(fig);
  const lede=stage.querySelector(".story-layout .lede");
  if(lede&&lede.textContent.includes("\n\n")){const parts=lede.textContent.split(/\n\n+/);lede.textContent="";lede.classList.add("paras");
    parts.forEach(t=>{const p=document.createElement("span");p.className="para";p.textContent=t;lede.appendChild(p);});} /* כרטיס המייסד הוסר – נשאר רק הדיוקן */
}).observe(stage,{childList:true});


/* ===== שקף "החזון": תמונת שלושת הדורות במקום כרטיס "דור ההמשך" ===== */
new MutationObserver(()=>{
  if(settings.page!==9||stage.querySelector(".gen-photo"))return;
  const lay=stage.querySelector(".story-layout"),card=stage.querySelector(".story-card");if(!lay||!card)return;
  const he=settings.lang==="he";card.remove();lay.classList.add("with-wide");
  /* טקסט עם || מתפצל לשתי פסקאות */
  stage.querySelectorAll("p").forEach(el=>{if(!el.textContent.includes("||"))return;const [a,b2]=el.textContent.split("||");el.textContent=a;const n=el.cloneNode(false);n.textContent=b2;n.classList.add("gen-p2");el.after(n);});
  const fig=document.createElement("figure");fig.className="gen-photo";
  fig.innerHTML='<img src="archive/family-rhino-bg2.webp" alt="'+(he?"משפחת לוירון – הדורות שבנו את העסק":"The Leviron family – the generations who built the business")+'">'
    +'<div class="rhino" aria-hidden="true"><i class="rh-shadow"></i><div class="rh-hop"><div class="rh-breathe"><div class="rh-squash"><div class="rh-spin">'
    +'<img class="rh-legs" src="archive/rhino-legs.webp" alt=""><img class="rh-top" src="archive/rhino-top.webp" alt=""></div></div></div></div></div>'; /* הקרנף על כף היד: מסתובב וקד קידה בלופ */
  lay.appendChild(fig);
  const cta=lay.querySelector(".cta");if(cta){cta.classList.add("on-photo");fig.appendChild(cta);} /* הכפתור עובר לפינת התמונה כדי לפנות לה גובה */
}).observe(stage,{childList:true});

/* ===== שקף "דור שלישי": בלי כרטיס "לתמוך במשק יוצר" – סליל הארכיון גדל במקומו ===== */
new MutationObserver(()=>{
  if(settings.page!==10)return;
  const lay=stage.querySelector(".story-layout"),card=stage.querySelector(".story-layout > .story-card");if(!lay||!card)return;
  card.remove();lay.classList.add("no-card");
}).observe(stage,{childList:true});

/* ===== סליל הארכיון: כל תמונה עוצרת במרכז, מוגדלת ומודגשת, ואז הסליל ממשיך ===== */
(function(){
  let iv=0,i=0,n=0;
  function place(r,t,instant){
    const f=t.children[i];if(!f)return;
    /* מודדים בלי הזזה ואז מחשבים כמה להזיז כדי שהתמונה תעמוד בדיוק במרכז (עובד גם בעברית וגם בזום) */
    const prev=t.style.transform;t.style.transition="none";t.style.transform="none";
    const rr=r.getBoundingClientRect(),fr=f.getBoundingClientRect(),k=rr.width/(r.clientWidth||1)||1;
    const tx=((rr.left+rr.width/2)-(fr.left+fr.width/2))/k;
    t.style.transform=prev;void t.offsetWidth;if(!instant)t.style.transition="";
    t.style.transform=`translate3d(${tx}px,0,0)`;
    [...t.children].forEach((c,j)=>c.classList.toggle("on",j===i));
    if(instant){void t.offsetWidth;t.style.transition="";}
  }
  function start(){
    clearInterval(iv);const r=stage.querySelector(".reel");if(!r)return;
    const t=r.querySelector(".rtrack");r.classList.add("stepper");n=t.children.length/4;i=n;
    requestAnimationFrame(()=>place(r,t,true));
    if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    iv=setInterval(()=>{if(!document.body.contains(r)){clearInterval(iv);return;}
      i++;place(r,t,false);
      if(i>=2*n)setTimeout(()=>{i-=n;place(r,t,true);},1150);},3200);
  }
  new MutationObserver(()=>requestAnimationFrame(start)).observe(stage,{childList:true});
  addEventListener("resize",()=>{const r=stage.querySelector(".reel.stepper");r&&place(r,r.querySelector(".rtrack"),true);});
})();

/* ===== שקף 1: הקרנף בחלון מניד את הראש ומקיש בקרן על הזכוכית בלופ ===== */
new MutationObserver(()=>{
  const fig=stage.querySelector(".heroImage.founder");if(!fig||fig.querySelector(".snap-arm"))return;
  fig.insertAdjacentHTML("beforeend",'<svg class="snap-arm horn-tap" viewBox="0 0 1800 908" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="flash"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".5" stop-color="#e8f3ff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><ellipse class="zp-shadow" cx="586" cy="713" rx="32" ry="4" fill="#3a2a1a" transform="rotate(-11 586 713)"/><g class="zp"><image href="archive/zvi-pencil.webp" x="505" y="603" width="78" height="69"/></g><g class="ht-head"><image href="archive/rhino-head.webp" x="273" y="3" width="249" height="247"/></g><g transform="translate(520 101)"><g class="sa-ripple"><circle r="34" fill="none" stroke="#fff" stroke-width="2.6" opacity=".9"/><circle r="20" fill="none" stroke="#fff" stroke-width="1.8" opacity=".8"/><circle r="30" fill="url(#flash)" opacity=".6"/></g></g></svg>');
}).observe(stage,{childList:true,subtree:true});

/* ===== כניסה למצגת =====
   1. בכניסה לקישור: מסך שחור עם כפתור יחיד "כניסה למצגת".
   2. לחיצה: מסך מלא + המוזיקה מתחילה, ומופיע השקף הראשון – לוגו לוירון, השנה רצה מ-1972 עד 2026 והמשאיות נוסעות החוצה.
   3. כשהמשאיות יצאו: השקף השני – הפתיח עם שלט המתכת ושעון הלחץ – ואחריו המצגת. */
(function(){
  const g=document.createElement("div");g.className="mx-gate";g.setAttribute("role","dialog");g.setAttribute("aria-label","כניסה למצגת");
  g.innerHTML='<div class="gate-glow"></div>'
    +'<div class="gate-start"><button type="button" class="gate-btn">כניסה למצגת<small>Enter</small></button>'
    +'<p class="gate-note">♪ המצגת כוללת מוזיקה · This presentation has music</p></div>'
    +'<div class="gate-in" aria-hidden="true">'
    +'<img class="gate-truck tl" src="archive/truck-left.webp" alt=""><img class="gate-truck tr" src="archive/truck-right.webp" alt="">'
    +'<img class="gate-logo" src="'+media.levhq+'" alt="Leviron">'
    +'<p class="gate-title">לוירון · <span class="gate-year">1972</span></p><p class="gate-sub">רעיון. חזון. בית חדש.</p></div>';
  document.body.appendChild(g);
  const btn=g.querySelector(".gate-btn");setTimeout(()=>btn.focus({preventScroll:true}),50);
  /* השנה: עצירה קצרה על 1972, ריצה איטית עד 2026 (מואטת לקראת הסוף), עצירה על 2026 */
  const yEl=g.querySelector(".gate-year"),Y0=1972,Y1=2026,START=700,RUN=5080,SCENE=7300;
  const ease=t=>1-Math.pow(1-t,3);
  function runYear(yS){(function tick(now){if(!g.isConnected)return;const e=now-yS;
    const y=Math.round(Y0+(Y1-Y0)*ease(Math.min(1,Math.max(0,e-START)/RUN)));if(yEl.textContent!==String(y))yEl.textContent=y;
    yEl.classList.toggle("done",e>=START+RUN);requestAnimationFrame(tick);})(yS);}
  let done=false;
  function enter(e){if(done)return;done=true;if(e){e.preventDefault();e.stopPropagation();}
    window.__lvEntering=true; /* הפתיח שיופיע אחר כך לא יתחיל את המוזיקה מחדש */
    if(document.fullscreenEnabled&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{});
    window.dispatchEvent(new Event("lv-enter")); /* המוזיקה מתחילה מהשנייה הראשונה */
    g.classList.add("show");runYear(performance.now());
    setTimeout(()=>{ /* המשאיות יצאו – עוברים לפתיח (שלט המתכת ושעון הלחץ) ומשם למצגת */
      const intro=document.querySelector(".mx-intro");
      if(intro)intro.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}));
      g.classList.add("out");setTimeout(()=>{g.remove();window.__lvEntering=false;},900);
    },SCENE);}
  btn.addEventListener("click",enter);
  g.addEventListener("click",e=>{if(!g.classList.contains("show"))enter(e);else e.stopPropagation();});
  g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" ")enter(e);});
})();

/* ===== מוזיקת רקע: "The Grand Calibration"
   מתחילה מתחילת הקטע עם הפתיח, מלאה ב-12 השניות הראשונות, ואז יורדת לרקע מינימלי.
   מנגנת עד שקף "שירות", דועכת בשקף הסרטונים ובכל מה שאחריו ובזמן ניגון סרטון ===== */
(function(){
  const MUSIC_PAGES=[0,8,9,10,11,1,2,13,12,3,4], LOUD=.8, BG=.04375, /* +25% (היה .035) */  OPEN_MS=12000;
  const a=window.__bgm=new Audio(VID+"bg-music.mp3");a.loop=true;a.preload="auto";a.volume=0;
  let on=true,started=false,raf=0,t0=0,duckT=0;
  try{on=localStorage.getItem("lv-music")!=="off";}catch(e){}
  function fadeTo(v,ms){cancelAnimationFrame(raf);const from=a.volume,s=performance.now();
    if(v>0&&a.paused)a.play().catch(()=>{});
    const step=now=>{const k=Math.min(1,(now-s)/ms);a.volume=Math.max(0,Math.min(1,from+(v-from)*k));
      if(k<1)raf=requestAnimationFrame(step);else if(v===0)a.pause();};raf=requestAnimationFrame(step);}
  const film=document.getElementById("film");
  /* עוצמה מלאה לאורך שקף המשאיות והפתיח; יורדת לרקע רק כשנכנסים לשקף השלישי (צבי וציפקה) */
  const opening=()=>!!(document.querySelector(".mx-gate")||document.querySelector(".mx-intro"));
  const want=()=>on&&(document.querySelector(".mx-intro")||MUSIC_PAGES.includes(settings.page))&&!(film&&film.open);
  let btn=null;
  function label(){if(!btn)return;const he=settings.lang!=="en";
    btn.textContent=(on?"♪ ":"✕ ")+(he?(on?"מוזיקה":"מוזיקה כבויה"):(on?"Music":"Music off"));
    btn.setAttribute("aria-pressed",on?"true":"false");btn.classList.toggle("off",!on);}
  /* שקף KARNAF: הסרטון מנגן עם המוזיקה שלו (במקום מוזיקת הרקע), רק בשקף הזה */
  function karnafAudio(){const v=document.querySelector("#stage .kvid video");if(!v)return;
    if(settings.page===5&&on&&started){v.muted=false;v.volume=.0455; /* המוזיקה של סרטון KARNAF – נמוכה, אבל חזקה ב-30% מהרקע */v.play().catch(()=>{v.muted=true;v.play().catch(()=>{});});}
    else v.muted=true;}
  function sync(ms){label();karnafAudio();setTimeout(karnafAudio,250);setTimeout(karnafAudio,900);if(!started)return;
    if(!want()){fadeTo(0,1600);return;}
    if(opening()){fadeTo(LOUD,ms||600);}
    else fadeTo(BG,ms||1500);}
  /* קול נקישת הקרן על החלון: מתחיל כשהשקף של צבי מופיע לראשונה ונמשך עד 12 שניות; מעבר שקף עוצר אותו לגמרי */
  const KNOCK_FOR=12000,LOOP=3400,HITS=[963,1466,1970];
  const kPool=[0,1,2,3].map(()=>{const k=new Audio(VID+"rhino-knock2.mp3");k.preload="auto";k.volume=1;return k;});let kI=0,kLast=-1,kAnim=null,kDone=false,kFrom=0;
  addEventListener("lv-enter",()=>kPool.forEach(k=>{k.muted=true;k.play().then(()=>{k.pause();k.currentTime=0;k.muted=false;}).catch(()=>{k.muted=false;});}));
  function knock(){const k=kPool[kI++%kPool.length];try{k.currentTime=0;k.playbackRate=.94+Math.random()*.12;k.play().catch(()=>{});}catch(e){}}
  setInterval(()=>{
    const cover=document.querySelector(".mx-intro")||document.querySelector(".mx-gate");
    if(kFrom&&settings.page!==0&&!cover)kDone=true; /* עברו שקף – הנקישות נגמרו */
    if(kDone||!started||!on||settings.page!==0||cover||document.hidden){kLast=-1;return;}
    if(!kFrom)kFrom=performance.now();
    if(performance.now()-kFrom>KNOCK_FOR){kLast=-1;return;}
    if(!kAnim||!kAnim.effect||!kAnim.effect.target||!kAnim.effect.target.isConnected)
      kAnim=document.getAnimations().find(x=>x.effect&&x.effect.target&&x.effect.target.classList&&x.effect.target.classList.contains("ht-head"));
    const ph=kAnim?((kAnim.currentTime||0)%LOOP+LOOP)%LOOP:((performance.now()-kFrom+650)%LOOP); /* גיבוי: אם האנימציה לא נמצאה – לפי השעון */
    if(kLast>=0)for(const h of HITS){if((kLast<=ph&&kLast<h&&h<=ph)||(kLast>ph&&(h>kLast||h<=ph))){knock();break;}}
    kLast=ph;},30);
  function scheduleKnocks(){}
  function begin(){ /* תמיד מתחילת הקטע, בעוצמה מלאה */
    started=true;t0=performance.now();a.currentTime=0;kDone=false;kFrom=0;sync(400);scheduleKnocks();}
  function tryAuto(){if(started||!on)return;a.volume=LOUD;
    a.play().then(()=>{if(!started){started=true;t0=performance.now();a.currentTime=0;sync(10);}}).catch(()=>{a.volume=0;});}
  /* אם הדפדפן חוסם ניגון אוטומטי – מתחיל מהלחיצה/המקש הראשונים, מתחילת הקטע */
  const first=()=>{if(!started&&on&&!document.querySelector(".mx-gate"))begin();};
  addEventListener("lv-enter",()=>{if(on)begin();});
  addEventListener("pointerdown",first,{capture:true});addEventListener("keydown",first,{capture:true});
  const ar=document.querySelector("footer .arrows");
  if(ar){btn=document.createElement("button");btn.type="button";btn.className="mx-music fs-foot";
    btn.addEventListener("click",e=>{e.stopPropagation();on=!on;try{localStorage.setItem("lv-music",on?"on":"off");}catch(_){}
      if(on&&!started)begin();else sync();});
    ar.prepend(btn);}
  new MutationObserver(()=>sync()).observe(document.getElementById("stage"),{childList:true});
  if(film)new MutationObserver(()=>sync()).observe(film,{attributes:true,attributeFilter:["open"]});
  /* הפעלה חוזרת של הפתיח – המוזיקה מתחילה שוב מההתחלה */
  new MutationObserver(ms=>{for(const m of ms){for(const n of m.removedNodes)if(n.classList&&(n.classList.contains("mx-intro")||n.classList.contains("mx-gate")))sync(); /* הפתיח נסגר – יורדים לרקע */
    for(const n of m.addedNodes)if(n.classList&&n.classList.contains("mx-intro")&&started&&on&&!window.__lvEntering){begin();return;}}})
    .observe(document.body,{childList:true});
  document.addEventListener("visibilitychange",()=>{if(document.hidden){if(!a.paused)a.pause();}else sync();});
  label();
})();

/* ===== כותרות: אות אחרי אות נכתבת (אפקט הקלדה) בכל כניסה לשקף ===== */
(function(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  function typeTitle(h){
    if(h.dataset.tw)return;h.dataset.tw="1";
    const full=h.textContent.replace(/\s+/g," ").trim();if(!full)return;
    h.setAttribute("aria-label",full);
    const walker=document.createTreeWalker(h,NodeFilter.SHOW_TEXT),nodes=[];let n;while(n=walker.nextNode())nodes.push(n);
    const total=nodes.reduce((s,t)=>s+t.nodeValue.length,0);
    const step=Math.max(56,Math.min(137,3360/Math.max(1,total))); /* הקלדה איטית: כותרת ארוכה נכתבת מהר יותר, כך שכל כותרת מסתיימת תוך כ-3.4 שניות */
    let i=0;
    nodes.forEach(t=>{const frag=document.createDocumentFragment();
      for(const ch of t.nodeValue){if(ch===" "||ch==="\n"){frag.appendChild(document.createTextNode(ch));i++;continue;}
        const s=document.createElement("span");s.className="tw-ch";s.setAttribute("aria-hidden","true");s.textContent=ch;
        s.style.animationDelay=(900+i*step)+"ms"; /* ההקלדה מתחילה אחרי שהשקף סיים לעלות */frag.appendChild(s);i++;}
      t.parentNode.replaceChild(frag,t);});
  }
  const run=()=>document.querySelectorAll("#stage h1").forEach(typeTitle);
  new MutationObserver(run).observe(document.getElementById("stage"),{childList:true,subtree:true});
  run();
})();
