{
const $=s=>document.querySelector(s);
const $$=s=>document.querySelectorAll(s);
const mq=q=>matchMedia(q).matches;
const reduced=()=>mq("(prefers-reduced-motion:reduce)");
const finePointer=mq("(pointer:fine)");
const KEY="16900006-05d9-4158-9ba4-47278c94c665";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const media=(p,lazy=true)=>`<img src="${p.src}" alt="${esc(p.a||p.t)}"${lazy?' loading="lazy"':''} decoding="async">`;

const cats=[["alle","Alle"],["menschen","Menschen"],["stadt","Stadt & Nacht"],["strasse","Street"],["natur","Natur"],["motor","Moped & Auto"],["eis","Eis"]];
const photos=[
  {t:"Winter-Portrait",c:"menschen",d:"Portrait vor verschneiten Sträuchern",src:"img/winterportrait.jpg",a:"Mann mit schwarzer Kappe und blauer Jacke vor schneebedeckten Sträuchern"},
  {t:"Lichter am anderen Ufer",c:"stadt",d:"Zirkuszelt in der Dämmerung",src:"img/zirkus.jpg",a:"Beleuchtetes Zirkuszelt in der Dämmerung, die Lichter spiegeln sich im Fluss"},
  {t:"Abendrot",c:"natur",d:"Sonnenuntergang über der Wiese",src:"img/abendrot.jpg",a:"Pink und orange leuchtende Wolkenstreifen über einer Wiese, rechts Baumsilhouetten"},
  {t:"Plattenbörse",c:"menschen",d:"Gesicht hinter einer Vinyl-Platte",src:"img/vinyl.jpg",a:"Person im grauen Hoodie hält eine Schallplatte vors Gesicht, zwischen Plattenkisten im Laden"},
  {t:"Bögen über der Donau",c:"stadt",d:"Brücke in Schwarzweiß",src:"img/bruecke.jpg",a:"Schwarzweißfoto einer Bogenbrücke über die Donau unter bewölktem Himmel"},
  {t:"Hoodie, Studio, kein Lächeln",c:"menschen",d:"Studio-Portrait mit Blitz",src:"img/portrait.jpg",a:"Junger Mann mit Brille und Kapuze hockt vor einem lila beleuchteten Studiohintergrund"},
  {t:"Weihnachtsstraße",c:"stadt",d:"Lichterketten über nasser Straße",src:"img/weihnachtsstrasse.jpg",a:"Nächtliche Hauptstraße mit Lichterketten, Christbaum und Schnee am Straßenrand"},
  {t:"Farbe in Grau",c:"strasse",d:"Graffiti mit Color Key",src:"img/graffiti.jpg",a:"Blaues Graffiti auf einer Betonwand, Umgebung in Schwarzweiß"}
];

let cur="alle",vis=[];
const catName=k=>(cats.find(c=>c[0]===k)||[k,k])[1];
const render=()=>{
  const n=k=>k==="alle"?photos.length:photos.filter(p=>p.c===k).length;
  if(cur!=="alle"&&!n(cur))cur="alle";
  $("#filters").innerHTML=cats.filter(([k])=>n(k)).map(([k,l])=>`<button data-k="${k}" aria-pressed="${k===cur}">${l}<small>${n(k)}</small></button>`).join('');
  $("#grid").innerHTML=photos.map((p,i)=>`<button class="ph" data-i="${i}" data-c="${p.c}" aria-label="${esc(p.t)} öffnen">${media(p)}<span class="tag">${catName(p.c)}</span><span class="cap"><b>${esc(p.t)}</b>${esc(p.d||"")}</span></button>`).join('');
  $("#count").textContent=photos.length;
  filter(cur);
};
const filter=k=>{
  cur=k;
  $$("#filters button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===k));
  vis=[];
  $$(".ph").forEach(el=>{const on=k==="alle"||el.dataset.c===k;el.classList.toggle("hide",!on);if(on)vis.push(+el.dataset.i)});
  try{localStorage.setItem("gt-filter",k)}catch(e){}
};
$("#filters").addEventListener("click",e=>{const b=e.target.closest("button");if(b)filter(b.dataset.k)});
try{const f=localStorage.getItem("gt-filter");if(f&&cats.some(c=>c[0]===f))cur=f}catch(e){}
render();


let li=0,lastFocus=null;
const show=()=>{
  const p=photos[li];
  $("#lbImg").innerHTML=media(p,false);
  $("#lbT").textContent=p.t;
  $("#lbM").textContent=[catName(p.c),p.d].filter(Boolean).join(" · ");
  const pos=vis.indexOf(li);
  $("#lbC").textContent=`${pos+1} / ${vis.length}`;
  [1,-1].forEach(d=>{const n=photos[vis[(pos+d+vis.length)%vis.length]];if(n)new Image().src=n.src});
};
const openLb=i=>{li=i;lastFocus=document.activeElement;show();$("#lb").classList.add("open");$("#lbX").focus()};
const closeLb=()=>{$("#lb").classList.remove("open");lastFocus&&lastFocus.focus()};
const step=d=>{const pos=vis.indexOf(li);li=vis[(pos+d+vis.length)%vis.length];show()};
$("#grid").addEventListener("click",e=>{const el=e.target.closest(".ph");if(el)openLb(+el.dataset.i)});
$("#lbP").onclick=()=>step(-1);$("#lbN").onclick=()=>step(1);$("#lbX").onclick=closeLb;
$("#lb").addEventListener("click",e=>{if(e.target.id==="lb"||e.target.id==="lbImg")closeLb()});
document.addEventListener("keydown",e=>{
  if(!$("#lb").classList.contains("open"))return;
  if(e.key==="Escape")closeLb();if(e.key==="ArrowRight")step(1);if(e.key==="ArrowLeft")step(-1);
});
let tx=0;
$("#lb").addEventListener("touchstart",e=>{tx=e.touches[0].clientX},{passive:true});
$("#lb").addEventListener("touchend",e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)step(d<0?1:-1)});

const toast=t=>{$("#toast").textContent=t;$("#toast").classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>$("#toast").classList.remove("show"),2400)};

const addFiles=files=>{
  const imgs=[...files].filter(f=>f.type.startsWith("image/"));
  imgs.forEach(f=>photos.unshift({t:f.name.replace(/\.[^.]+$/,""),c:"menschen",d:"Dein Foto",src:URL.createObjectURL(f)}));
  if(imgs.length){cur="alle";render();toast(`${imgs.length} Foto${imgs.length>1?"s":""} hinzugefügt`)}
};
const drop=$("#drop");
["dragenter","dragover"].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add("over")}));
["dragleave","drop"].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove("over")}));
drop.addEventListener("drop",e=>addFiles(e.dataTransfer.files));
$("#file").addEventListener("change",e=>addFiles(e.target.files));

const topics=[
  ["Mopeds","Chrom, Lack und Auspuff im besten Licht. Am liebsten bei Nacht.",`<circle cx="10" cy="28" r="7" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="28" r="7" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 28 L18 16 L28 16 L32 28 M28 16 L30 9 L35 9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`],
  ["Autos & Werkstatt","Motoren, Werkzeug, ölige Hände. Technik, die gut aussieht.",`<path d="M5 26 L9 15 H31 L35 26 V31 H5Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><circle cx="12" cy="31" r="4" fill="currentColor"/><circle cx="28" cy="31" r="4" fill="currentColor"/>`],
  ["Eislaufen","Tempo, Sprünge und Lichtspuren auf dem Eis.",`<path d="M8 8 V24 H30 Q34 24 34 28 H6 M4 33 H36" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`],
  ["Freunde","Echte Momente statt gestellter Posen.",`<circle cx="13" cy="13" r="5" fill="currentColor"/><circle cx="27" cy="13" r="5" fill="currentColor"/><path d="M4 34 Q4 21 13 21 Q22 21 22 34 M18 34 Q18 21 27 21 Q36 21 36 34" fill="none" stroke="currentColor" stroke-width="3"/>`]
];
$("#topics").innerHTML=topics.map(([h,p,ic])=>`<div class="topic"><svg viewBox="0 0 40 40">${ic}</svg><h3>${h}</h3><p>${p}</p></div>`).join('');

const offers=[
  ["Portrait","Fotos von dir allein oder mit Freunden.",["Draußen in der Stadt oder in der Natur","Bearbeitete Bilder in hoher Auflösung","Ideal für Social Media"]],
  ["Moped & Auto","Dein Fahrzeug, so wie es aussehen soll.",["Standbilder und Fahraufnahmen","Shooting bei Tag oder Nacht","Details wie Motor und Felgen"]],
  ["Sport & Event","Action, die man spürt.",["Eislaufen, Training oder Treffen","Schnelle Serienbilder","Auswahl der besten Shots"]]
];
$("#offers").innerHTML=offers.map(([h,p,l])=>`<div class="offer"><h3>${h}</h3><div>${p}</div><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul><div class="pr">Preis auf Anfrage</div><button class="btn o" data-o="${h}">Anfragen</button></div>`).join('');
$("#art").innerHTML=offers.map(o=>`<option>${o[0]}</option>`).join('')+"<option>Etwas anderes</option>";
$("#offers").addEventListener("click",e=>{const b=e.target.closest("[data-o]");if(!b)return;$("#art").value=b.dataset.o;$("#kontakt").scrollIntoView();setTimeout(()=>$("#nm").focus(),500)});

const showOut=(t,copy)=>{$("#out").textContent=t;$("#out").style.display="block";$("#outBtns").hidden=!copy};
$("#form").addEventListener("submit",e=>{
  e.preventDefault();
  const nm=$("#nm").value.trim(),em=$("#em").value.trim(),msg=$("#msg").value.trim();
  const checks=[[$("#nm"),$("#eNm"),nm.length<2,"Bitte gib deinen Namen an."],[$("#em"),$("#eEm"),!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em),"Diese E-Mail sieht nicht richtig aus."],[$("#msg"),$("#eMsg"),msg.length<10,"Schreib bitte ein paar Worte mehr."]];
  let ok=true;
  checks.forEach(([inp,er,bad,t])=>{inp.classList.toggle("bad",bad);er.textContent=bad?t:"";if(bad&&ok){inp.focus();ok=false}});
  if(!ok||$("#botcheck").checked)return;
  const text=`Hallo Gabor,\n\nich interessiere mich für ein Shooting: ${$("#art").value}.\n\n${msg}\n\nLiebe Grüße\n${nm}\n${em}`;
  const fallback=why=>showOut(why+"\n\n"+text,true);
  if(!KEY||KEY.startsWith("DEIN")){fallback("Der Mail-Dienst ist noch nicht eingerichtet. Kopier den Text und schick ihn mir:");toast("Noch kein Access Key eingetragen");return}
  const btn=$("#send");btn.disabled=true;btn.textContent="Wird gesendet …";
  fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({access_key:KEY,subject:`Neue Shooting-Anfrage: ${$("#art").value}`,from_name:"Gabor Tassi Fotografie",name:nm,email:em,shooting:$("#art").value,message:msg})})
  .then(r=>r.json())
  .then(d=>{
    if(!d.success)throw new Error(d.message||"Fehler");
    $("#form").reset();
    showOut(`Danke ${nm}! Deine Anfrage ist angekommen. Ich melde mich bald bei dir.`,false);
    toast("Anfrage gesendet ✓");
  })
  .catch(()=>{fallback("Senden hat gerade nicht geklappt. Kopier den Text und schick ihn mir direkt:");toast("Senden fehlgeschlagen")})
  .finally(()=>{btn.disabled=false;btn.textContent="Anfrage senden"});
});
$("#copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("#out").textContent);toast("Text kopiert")}catch(e){toast("Kopieren ging nicht, markier den Text einfach")}});

const heroSvg=$("#heroImg"),shotEl=$("#heroShot");
const setFocus=b=>{
  heroSvg.style.filter=b?`blur(${b}px)`:"none";
  const ok=b<1.2;$("#af").classList.toggle("ok",ok);$("#focusTxt").textContent=ok?"Fokus sitzt ✓":"Fokus suchen …";
};
shotEl.addEventListener("pointermove",e=>{
  const r=shotEl.getBoundingClientRect(),dx=(e.clientX-r.left)/r.width-.5,dy=(e.clientY-r.top)/r.height-.5;
  const d=Math.min(1,Math.sqrt(dx*dx+dy*dy)*2.2),b=+(d*7).toFixed(1);
  setFocus(b);
});
shotEl.addEventListener("pointerleave",()=>setFocus(6));
setFocus(finePointer?6:0);

let film=36,ac=null;
const shutter=()=>{
  try{
    ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    const len=ac.sampleRate*.09,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len)**3;
    [0,.07].forEach(t=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;g.gain.value=.35;s.connect(g).connect(ac.destination);s.start(ac.currentTime+t)});
  }catch(e){}
};
const vf=$("#vf");
let vfOn=finePointer;
const setVf=on=>{vfOn=on;document.body.classList.toggle("vf",on);vf.style.display=on?"block":"none";$("#vfT").setAttribute("aria-pressed",on);$("#vfT").textContent=on?"Sucher an":"Sucher aus"};
setVf(vfOn);
$("#vfT").addEventListener("click",e=>{e.stopPropagation();setVf(!vfOn)});
document.addEventListener("pointermove",e=>{if(vfOn){vf.style.left=e.clientX+"px";vf.style.top=e.clientY+"px"}});
document.addEventListener("click",e=>{
  if(!vfOn||e.target.closest("a,button,input,select,textarea,label,#lb"))return;
  vf.classList.add("snap");setTimeout(()=>vf.classList.remove("snap"),180);
  const fl=$("#flash");fl.classList.remove("go");void fl.offsetWidth;fl.classList.add("go");
  shutter();
  film--;
  if(film<=0){film=36;toast("Film voll! Neuer Film ist eingelegt.")}
  else if(film%6===0)toast(`Noch ${film} Bilder auf dem Film`);
  $("#cnt").textContent=film;$("#frm").textContent=film;
});

const secs=["galerie","ueber","angebot","kontakt"];
const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)$$(".links a").forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+en.target.id))}),{rootMargin:"-45% 0px -50% 0px"});
secs.forEach(id=>io.observe(document.getElementById(id)));
const bar=$("#bar");
addEventListener("scroll",()=>{const h=document.documentElement;bar.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+"%"},{passive:true});

const rev=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.animate([{opacity:0,transform:"translateY(24px)"},{opacity:1,transform:"none"}],{duration:600,easing:"ease-out"});rev.unobserve(en.target)}}),{threshold:.15});
if(!reduced())$$(".topic,.offer,.ghead,#kontakt h2,.ph").forEach(el=>rev.observe(el));
}
