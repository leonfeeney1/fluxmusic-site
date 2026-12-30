(function(){
"use strict";
/* ---------- copy ESign repository ---------- */
var copyBtn=document.getElementById("copyEsign");
if(copyBtn){copyBtn.addEventListener("click",function(){
 var url=document.getElementById("esignUrl").textContent.trim();
 var msg=document.getElementById("copyMsg");
 function done(){copyBtn.textContent="Copied";if(msg)msg.textContent="ESign repository copied. Paste it into ESign sources to get every FluxMusic update.";
  setTimeout(function(){copyBtn.textContent="Copy repository URL";},2600);}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(done).catch(function(){fallback();});}
 else fallback();
 function fallback(){var t=document.createElement("textarea");t.value=url;document.body.appendChild(t);t.select();
  try{document.execCommand("copy");done();}catch(e){if(msg)msg.textContent=url;}t.remove();}
});}

/* ---------- card glow follows cursor ---------- */
document.querySelectorAll(".card").forEach(function(c){
 c.addEventListener("pointermove",function(e){var r=c.getBoundingClientRect();
  c.style.setProperty("--mx",((e.clientX-r.left)/r.width*100)+"%");});
});

/* ---------- iPhone simulation ---------- */
var phone=document.getElementById("phone");
if(!phone)return;
var tracks=[
 {title:"Midnight City",artist:"Nairobi Nights",album:"Neon Avenue",art:"art-1",dur:214,quality:"HI-RES",bloom:['rgba(19,82,225,.5)', 'rgba(50,111,251,.42)', 'rgba(49,121,237,.45)'],bloom:['rgba(29,125,211,.55)', 'rgba(108,190,244,.45)', 'rgba(49,121,237,.45)'],bloom:['rgba(84,165,246,.6)', 'rgba(24,210,238,.42)', 'rgba(30,130,219,.4)'],
  lyrics:["we run through the midnight city lights","your name in violet on the avenue","every heartbeat syncs with the skyline","hold me closer, the night is ours"]},
 {title:"Silver Rain",artist:"Amani Waves",album:"Coastline",art:"art-2",dur:187,quality:"LOSSLESS",
  lyrics:["silver rain on a quiet coastline","you laugh and the tide turns gold","every wave is carrying us home","stay a little longer, love"]},
 {title:"Glass Hearts",artist:"The Flux Band",album:"Prism",art:"art-3",dur:201,quality:"HI-RES",
  lyrics:["glass hearts in a prism light","we shine in every colour tonight","if we fall, we fall in rhythm","beautiful, breakable, bright"]},
 {title:"Afterglow",artist:"Zuri Sound",album:"Ultraviolet",art:"art-4",dur:176,quality:"LOSSLESS",
  lyrics:["afterglow on the rooftop sky","ultraviolet in your eyes","the city hums our favourite song","dance until the morning finds us"]},
 {title:"Ember Sky",artist:"Kito & The Comets",album:"Ember Sky",art:"art-5",dur:198,quality:"HI-RES",
  lyrics:["ember sky over the valley road","your voice is the warmest home","we chase the light, we never slow","burning soft, burning slow"]},
 {title:"Emerald Tide",artist:"Sanaa Blue",album:"Lagoon",art:"art-6",dur:223,quality:"LOSSLESS",
  lyrics:["emerald tide, pull me under","your love is a quiet thunder","every breath a brand new summer","lost in you, found in wonder"]}
];
var blooms=[['rgba(84,165,246,.6)', 'rgba(24,210,238,.42)', 'rgba(30,130,219,.4)'], ['rgba(0,131,199,.55)', 'rgba(24,210,238,.5)', 'rgba(92,176,241,.42)'], ['rgba(29,125,211,.55)', 'rgba(108,190,244,.45)', 'rgba(49,121,237,.45)'], ['rgba(62,153,229,.6)', 'rgba(0,181,212,.5)', 'rgba(115,188,249,.42)'], ['rgba(19,82,225,.5)', 'rgba(50,111,251,.42)', 'rgba(49,121,237,.45)'], ['rgba(6,78,148,.52)', 'rgba(37,132,212,.45)', 'rgba(92,176,241,.45)']];
var idx=0,pos=32,playing=false,shuffle=false,repeat=false,liked={};
var $=function(id){return document.getElementById(id);};
var home=$("screenHome"),player=$("screenPlayer"),island=$("island");
var playSVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.14v13.72c0 .8.87 1.3 1.56.88l10.5-6.86a1.04 1.04 0 0 0 0-1.76L9.56 4.26A1.03 1.03 0 0 0 8 5.14Z"/></svg>';
var pauseSVG='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1.4"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.4"/></svg>';
function fmt(s){s=Math.max(0,Math.floor(s));return Math.floor(s/60)+":"+("0"+(s%60)).slice(-2);}
function clock(){var d=new Date(),h=d.getHours()%12||12,txt=h+":"+("0"+d.getMinutes()).slice(-2);document.querySelectorAll(".clock-text").forEach(function(e){e.textContent=txt;});}
clock();setInterval(clock,20000);
var greet=$("greeting");if(greet){var hr=new Date().getHours();
 greet.textContent=hr<12?"Good morning":hr<17?"Good afternoon":"Good evening";}

function artHTML(t,cls){return '<div class="art '+t.art+' '+cls+'"><span class="art-sub">'+t.album+'</span><span class="art-title">'+t.title+'</span></div>';}
/* shelves + list */
var shelf=$("shelf"),recent=$("recentShelf");
var playBadge='<span class="jump-play"><svg viewBox="0 0 24 24"><path d="M8 5.14v13.72c0 .8.87 1.3 1.56.88l10.5-6.86a1.04 1.04 0 0 0 0-1.76L9.56 4.26A1.03 1.03 0 0 0 8 5.14Z"/></svg></span>';
tracks.forEach(function(t,i){
 var b=document.createElement("button");b.className="jump-card";b.type="button";
 b.setAttribute("aria-label","Play "+t.title+" by "+t.artist);
 b.innerHTML='<div class="art '+t.art+'"><span class="art-sub">'+t.album+'</span><span class="art-title">'+t.title+"</span>"+playBadge+"</div><strong>"+t.title+"</strong><small>"+t.artist+"</small>";
 b.addEventListener("click",function(){select(i,true);showPlayer();});
 shelf.appendChild(b);
 var r=document.createElement("button");r.className="recent-card";r.type="button";
 r.setAttribute("aria-label","Play "+t.title+" by "+t.artist);
 r.innerHTML=artHTML(t,"")+"<strong>"+t.title+"</strong><small>"+t.artist+"</small>";
 r.addEventListener("click",function(){select(i,true);showPlayer();});
 recent.appendChild(r);
});
function render(){
 var t=tracks[idx];
 $("miniArt").className="art "+t.art;$("miniArt").innerHTML='<span class="art-sub">'+t.album+'</span><span class="art-title">'+t.title+"</span>";
 $("miniTitle").textContent=t.title;$("miniArtist").textContent=t.artist;
 document.querySelectorAll(".player-cover:not(.behind-cover)").forEach(function(pa){
  pa.className="player-cover art "+t.art;
  pa.innerHTML='<span class="art-sub">'+t.album+'</span><span class="art-title">'+t.title+"</span>";});
 document.querySelectorAll(".player-bg").forEach(function(bg){bg.className=bg.className.replace(/art-\d/,t.art);});
 $("trackTitle").textContent=t.title;$("trackArtist").textContent=t.artist;
 $("quality").lastChild.textContent=t.quality;
 $("heartBtn").classList.toggle("on",!!liked[idx]);
 $("heartBtn").innerHTML=liked[idx]
  ?'<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.9-10-9.3C.4 8.6 2.3 5 5.7 5c2 0 3.4 1.1 4.3 2.4h4C15 6.1 16.4 5 18.4 5c3.4 0 5.3 3.6 3.6 6.7C19.5 16.1 12 21 12 21Z" transform="scale(.92) translate(1,0)"/></svg>'
  :'<svg viewBox="0 0 24 24"><path d="M12 20.7C6.4 16.9 3 13.6 3 9.9 3 7.2 5 5 7.6 5c1.7 0 3.3.9 4.4 2.4C13.1 5.9 14.7 5 16.4 5 19 5 21 7.2 21 9.9c0 3.7-3.4 7-9 10.8Z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
 var bl=blooms[idx],root=document.documentElement.style;
 root.setProperty("--bloom1",bl[0]);root.setProperty("--bloom2",bl[1]);root.setProperty("--bloom3",bl[2]);
 var ba=document.querySelector(".behind-cover");
 if(ba){ba.className="player-cover art behind-cover "+t.art;
  ba.innerHTML='<span class="art-sub">'+t.album+'</span><span class="art-title">'+t.title+"</span>";}
 var bt=document.querySelector(".behind-title");if(bt)bt.textContent=t.title;
 var br=document.querySelector(".behind-artist");if(br)br.textContent=t.artist;
 var bq=document.querySelector(".behind-quality");if(bq)bq.lastChild.textContent=t.quality;
 var bly=document.querySelector(".behind-lyric");if(bly)bly.textContent=t.lyrics[0];
 updateProgress(true);
}
function lyricFor(){var t=tracks[idx],n=t.lyrics.length;
 var i=Math.min(n-1,Math.floor(pos/t.dur*n));return t.lyrics[i];}
var lastLyric="";
function updateProgress(force){
 var t=tracks[idx],pct=Math.min(100,pos/t.dur*100);
 $("scrubFill").style.width=pct+"%";
 $("miniProgress").style.width=pct+"%";
 $("elapsed").textContent=fmt(pos);$("remaining").textContent="-"+fmt(t.dur-pos);
 var ly=lyricFor();
 if(force||ly!==lastLyric){lastLyric=ly;var el=$("lyricLine");
  if(force){el.textContent=ly;}
  else{el.classList.add("fade");setTimeout(function(){el.textContent=ly;el.classList.remove("fade");},320);}}
}
function setPlaying(p){playing=p;
 document.querySelectorAll(".play-toggle").forEach(function(b){b.innerHTML=playing?pauseSVG:playSVG;
  b.setAttribute("aria-label",playing?"Pause":"Play");});
 island.classList.toggle("live",playing);
}
function select(i,play){idx=(i+tracks.length)%tracks.length;pos=0;render();if(play)setPlaying(true);}
function next(auto){if(auto&&repeat){pos=0;updateProgress(true);return;}
 if(shuffle){var n;do{n=Math.floor(Math.random()*tracks.length);}while(n===idx);select(n,playing||auto);}
 else select(idx+1,playing||auto);}
setInterval(function(){if(!playing)return;pos+=0.25;
 if(pos>=tracks[idx].dur){next(true);return;}updateProgress(false);},250);
document.querySelectorAll(".play-toggle").forEach(function(b){
 b.addEventListener("click",function(e){e.stopPropagation();setPlaying(!playing);});});
var mn=$("miniNext");if(mn)mn.addEventListener("click",function(e){e.stopPropagation();next(false);setPlaying(true);});
$("nextBtn").addEventListener("click",function(){next(false);setPlaying(true);});
$("prevBtn").addEventListener("click",function(){if(pos>4){pos=0;updateProgress(true);}else select(idx-1,true);});
$("shuffleBtn").addEventListener("click",function(){shuffle=!shuffle;this.classList.toggle("on",shuffle);});
$("repeatBtn").addEventListener("click",function(){repeat=!repeat;this.classList.toggle("on",repeat);});
$("heartBtn").addEventListener("click",function(){liked[idx]=!liked[idx];render();});
/* scrubber drag */
var scrub=$("scrub"),scrubbing=false;
function scrubTo(e){var r=scrub.getBoundingClientRect();
 var p=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));
 pos=p*tracks[idx].dur;updateProgress(true);}
scrub.addEventListener("pointerdown",function(e){scrubbing=true;scrub.setPointerCapture(e.pointerId);scrubTo(e);});
scrub.addEventListener("pointermove",function(e){if(scrubbing)scrubTo(e);});
scrub.addEventListener("pointerup",function(){scrubbing=false;});
var vol=$("volume");
vol.addEventListener("input",function(){vol.style.setProperty("--vol",vol.value+"%");});
vol.style.setProperty("--vol",vol.value+"%");
/* screens */
function showPlayer(){home.classList.remove("active");player.classList.add("active");
 player.setAttribute("aria-hidden","false");home.setAttribute("aria-hidden","true");}
function showHome(){player.classList.remove("active");home.classList.add("active");
 home.setAttribute("aria-hidden","false");player.setAttribute("aria-hidden","true");}
$("miniPlayer").addEventListener("click",showPlayer);
$("backHome").addEventListener("click",showHome);
$("showHome").addEventListener("click",showHome);
$("showPlayer").addEventListener("click",function(){showPlayer();setPlaying(true);});
render();setPlaying(false);
/* auto demo: home, then player playing */
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var demo=true;
["pointerdown","click"].forEach(function(ev){phone.addEventListener(ev,function(){demo=false;},{capture:true});});
if(!reduced){var cycle=function(){if(!demo)return;
 if(home.classList.contains("active")){showPlayer();setPlaying(true);setTimeout(cycle,11000);}
 else{showHome();setTimeout(cycle,6500);}};
 setTimeout(cycle,5200);}
/* gentle 3D tilt */
if(window.matchMedia("(pointer:fine)").matches&&!reduced){
 var stage=phone.closest(".phone-stage");
 stage.addEventListener("pointermove",function(e){var r=stage.getBoundingClientRect();
  var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  phone.style.transform="rotateY("+(x*10)+"deg) rotateX("+(-y*7)+"deg)";});
 stage.addEventListener("pointerleave",function(){phone.style.transform="";});
}
})();
