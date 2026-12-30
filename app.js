(function(){
"use strict";
/* Copy ESign */
var copyBtn=document.getElementById("copyEsign");
if(copyBtn){copyBtn.addEventListener("click",function(){
 var url=document.getElementById("esignUrl").textContent.trim();
 var msg=document.getElementById("copyMsg");
 function done(){copyBtn.textContent="Copied";if(msg)msg.textContent="ESign repository copied. Paste it in ESign sources.";
  setTimeout(function(){copyBtn.textContent="Copy";},2200);}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(done,function(){fallback();});}
 else fallback();
 function fallback(){var t=document.createElement("textarea");t.value=url;document.body.appendChild(t);t.select();
  try{document.execCommand("copy");done();}catch(e){if(msg)msg.textContent=url;}t.remove();}
});}
/* Card tilt (pointer only, no scroll reveal) */
if(window.matchMedia("(hover:hover) and (pointer:fine)").matches){
 document.querySelectorAll(".tilt").forEach(function(card){
  card.addEventListener("pointermove",function(e){
   var r=card.getBoundingClientRect();
   var x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
   card.style.transform="perspective(900px) rotateX("+(-y*5)+"deg) rotateY("+(x*5)+"deg) translateY(-4px)";
  });
  card.addEventListener("pointerleave",function(){card.style.transform="";});
 });
}
/* iPhone simulation */
var phone=document.getElementById("phone");
if(!phone)return;
var tracks=[
 {title:"Midnight City",artist:"Nairobi Nights",cover:"cover-a",dur:214,
  lyrics:["we run through the midnight city lights","silver rain on a neon skyline","your heartbeat keeping perfect time","we are golden in the afterglow"]},
 {title:"Silver Rain",artist:"Amani Waves",cover:"cover-b",dur:187,
  lyrics:["silver rain falling soft and slow","every drop is a song we know","hold me close till the morning glow","love is easy when the river flows"]},
 {title:"Glass Hearts",artist:"The Flux Band",cover:"cover-c",dur:201,
  lyrics:["glass hearts shining in the dark","every crack lets in the spark","we were fragile from the start","now we glow with glass hearts"]},
 {title:"Afterglow",artist:"Zuri Sound",cover:"cover-d",dur:176,
  lyrics:["stay a little in the afterglow","city lights are burning low","dance with me before we go","hearts still warm in the afterglow"]}
];
var idx=0,playing=false,pos=0,timer=null,repeat=false,shuffle=false,userTouched=false;
var $=function(id){return document.getElementById(id);};
var home=$("screenHome"),player=$("screenPlayer"),progress=$("progress");
function fmt(s){s=Math.max(0,Math.floor(s));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");}
function renderList(){
 var list=$("songList");list.innerHTML="";
 tracks.forEach(function(t,i){
  var b=document.createElement("button");b.type="button";
  b.className="song-row"+(i===idx&&playing?" playing":"");
  b.innerHTML='<span class="song-thumb '+t.cover+'"></span><div><strong>'+t.title+'</strong><small>'+t.artist+'</small></div><span class="eq"><i></i><i></i><i></i></span><small>'+fmt(t.dur)+'</small>';
  b.addEventListener("click",function(){userTouched=true;load(i,true);showPlayer();});
  list.appendChild(b);
 });
}
function render(){
 var t=tracks[idx];
 $("trackTitle").textContent=t.title;$("trackArtist").textContent=t.artist;
 $("miniTitle").textContent=t.title;$("miniArtist").textContent=t.artist;
 $("playerCover").className="player-cover "+t.cover;
 document.querySelector(".mini-cover").className="mini-cover "+t.cover;
 progress.max=t.dur;progress.value=pos;
 $("elapsed").textContent=fmt(pos);$("duration").textContent="-"+fmt(t.dur-pos);
 var line=t.lyrics[Math.min(t.lyrics.length-1,Math.floor(pos/t.dur*t.lyrics.length))];
 var el=$("lyricLine");
 if(el.textContent!==line){el.style.opacity=0;setTimeout(function(){el.textContent=line;el.style.opacity=1;},180);}
 document.querySelectorAll(".play-toggle").forEach(function(b){b.textContent=playing?"❚❚":"▶";});
 phone.classList.toggle("playing",playing);
 renderList();
}
function tick(){
 pos+=1;
 if(pos>=tracks[idx].dur){
  if(repeat){pos=0;}
  else{load(shuffle?Math.floor(Math.random()*tracks.length):(idx+1)%tracks.length,true);return;}
 }
 render();
}
function setPlaying(on){
 playing=on;clearInterval(timer);
 if(playing)timer=setInterval(tick,1000);
 render();
}
function load(i,autoplay){idx=(i+tracks.length)%tracks.length;pos=0;setPlaying(!!autoplay);}
function showPlayer(){home.classList.remove("active");player.classList.add("active");player.setAttribute("aria-hidden","false");}
function showHome(){player.classList.remove("active");home.classList.add("active");player.setAttribute("aria-hidden","true");}
document.querySelectorAll(".play-toggle").forEach(function(b){
 b.addEventListener("click",function(e){e.stopPropagation();userTouched=true;setPlaying(!playing);});
});
document.querySelectorAll(".cover[data-track]").forEach(function(c){
 c.addEventListener("click",function(){userTouched=true;load(+c.dataset.track,true);showPlayer();});
});
$("nextBtn").addEventListener("click",function(){userTouched=true;load(shuffle?Math.floor(Math.random()*tracks.length):idx+1,true);});
$("prevBtn").addEventListener("click",function(){userTouched=true;if(pos>4){pos=0;render();}else load(idx-1,true);});
$("backHome").addEventListener("click",function(){userTouched=true;showHome();});
$("showHome").addEventListener("click",function(){userTouched=true;showHome();});
$("showPlayer").addEventListener("click",function(){userTouched=true;showPlayer();if(!playing)setPlaying(true);});
progress.addEventListener("input",function(){userTouched=true;pos=+progress.value;render();});
$("heartBtn").addEventListener("click",function(){
 var h=$("heartBtn"),on=h.classList.toggle("liked");h.textContent=on?"♥":"♡";
});
$("shuffleBtn").addEventListener("click",function(){shuffle=!shuffle;this.classList.toggle("on",shuffle);});
$("repeatBtn").addEventListener("click",function(){repeat=!repeat;this.classList.toggle("on",repeat);});
document.querySelectorAll(".chip-btn").forEach(function(b){
 b.addEventListener("click",function(){
  var old=b.textContent;b.textContent=old+" ✓";
  setTimeout(function(){b.textContent=old;},1400);
 });
});
/* Clock */
function clock(){var d=new Date();$("clock").textContent=(d.getHours()%12||12)+":"+String(d.getMinutes()).padStart(2,"0");}
clock();setInterval(clock,30000);
render();
/* Auto: Home melts into Player playing a real song simulation */
setTimeout(function(){if(!userTouched){showPlayer();setPlaying(true);}},2600);
})();
