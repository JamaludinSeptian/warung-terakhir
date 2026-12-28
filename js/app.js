const $=id=>document.getElementById(id);
const SAVE="warung-terakhir-save",ENDS="warung-terakhir-endings";
let state=null,audioCtx=null,rainNode=null,sound=false;
const fresh=()=>({node:"intro",scores:{aman:0,kasar:0,langgar:0,ikat:0,petromak:0},notes:["Aturan Mpok As: sesudah jam 12, jangan tanya nama, jangan lihat kaki."],lastChoice:null,finalSnapshot:null,ending:null});
function save(){if(state)localStorage.setItem(SAVE,JSON.stringify(state));refreshMenu()}
function endings(){try{return JSON.parse(localStorage.getItem(ENDS))||[]}catch{return[]}}
function refreshMenu(){const has=!!localStorage.getItem(SAVE);$("btn-continue").style.display=has?"block":"none";$("ending-count").textContent=`(${endings().length}/3)`}
function start(newGame){state=newGame?fresh():JSON.parse(localStorage.getItem(SAVE))||fresh();$("menu").classList.add("hidden");render();save()}
function bgName(n){return BG_DATA[n]||BG_DATA.dalam}
function decideEnding(){const s=state.scores,p=s.pilihan;
 if(p==="ikut")return ENDINGS.ikut;
 if(p==="buka"||s.ikat>=2||s.langgar>=4||s.kasar>=4)return ENDINGS.penjaga;
 return ENDINGS.selamat}
function render(){const node=NODES[state.node];if(!node)return;
 $("bg").src=bgName(node.bg);$("bg").style.filter=state.node==="listrik"||state.node==="gelap"?"brightness(.35)":"brightness(.82)";
 $("clock").textContent=node.time||"";$("caption").textContent=node.caption||"";$("speaker").textContent=node.speaker||"";
 const fig=$("figure");fig.className=node.figure?"show "+node.figure:"";
 const box=$("choices");box.innerHTML="";$("hotspots").innerHTML="";
 if(state.node==="ending"){const e=decideEnding();state.ending=e.id;
   const got=endings();if(!got.includes(e.id)){got.push(e.id);localStorage.setItem(ENDS,JSON.stringify(got))}
   $("speaker").textContent=e.title;$("text").textContent=e.text;$("caption").textContent="[koleksi akhir tercatat]";
   addChoice("Ulangi pilihan terakhir",()=>{if(state.finalSnapshot){state=JSON.parse(JSON.stringify(state.finalSnapshot));render();save()}});
   addChoice("Main lagi dari awal",()=>start(true));
   addChoice("Kembali ke menu",()=>{$("menu").classList.remove("hidden");refreshMenu()});
   save();return}
 $("text").textContent=node.text;
 // hotspots point-and-click pada adegan eksplorasi
 const spots={buku:[["Buku catatan",72,38,"buku"],["Etalase",45,58,"etalase"],["Dapur",14,45,"dapur1"]],etalase:[["Cucur pertama",48,62,"etalase"]],dapur1:[["Petromak",72,42,"dapur2"]]}[state.node]||[];
 spots.forEach(([label,x,y,next])=>{const b=document.createElement("button");b.className="hotspot";b.title=label;b.setAttribute("aria-label",label);b.style.left=x+"%";b.style.top=y+"%";b.textContent="✦";b.onclick=()=>go(next,{});$("hotspots").appendChild(b)});
 node.choices.forEach(ch=>addChoice(ch.label,()=>go(ch.next,ch.effect,ch.note,node)));
 speak(node);
}
function addChoice(label,fn){const b=document.createElement("button");b.className="choice";b.textContent=label;b.onclick=()=>{knock();fn()};$("choices").appendChild(b)}
function go(next,effect={},note="",fromNode=null){
 if(fromNode&&fromNode.final)state.finalSnapshot=JSON.parse(JSON.stringify(state));
 Object.entries(effect).forEach(([k,v])=>{if(typeof v==="number")state.scores[k]=(state.scores[k]||0)+v;else state.scores[k]=v});
 if(note&&!state.notes.includes(note))state.notes.push(note);
 state.lastChoice=next;state.node=next;render();save();
}
function modal(title,html){$("modal-title").textContent=title;$("modal-body").innerHTML=html;$("modal").classList.remove("hidden")}
$("modal-close").onclick=()=>$("modal").classList.add("hidden");
$("btn-notes").onclick=()=>{if(!state)state=fresh();modal("Catatan Penjaga",state.notes.map(n=>`<div class="note">• ${n}</div>`).join(""))};
$("btn-hint").onclick=()=>{const n=state?NODES[state.node]:null;modal("Petunjuk",`<p>${n&&n.hint?n.hint:"Perhatikan siapa yang basah, apa yang dipesan, dan ingat dua aturan Mpok As."}</p>`)};
$("btn-endings").onclick=()=>{const got=endings();modal("Koleksi Akhir",Object.values(ENDINGS).map(e=>`<div class="ending ${got.includes(e.id)?"":"locked"}"><b>${got.includes(e.id)?e.title:"Akhir belum ditemukan"}</b><p>${got.includes(e.id)?e.text:"Selesaikan malam dengan pilihan yang berbeda."}</p></div>`).join(""))};
$("btn-new").onclick=()=>{initAudio();start(true)};
$("btn-continue").onclick=()=>{initAudio();start(false)};
function initAudio(){if(audioCtx)return;try{audioCtx=new(window.AudioContext||window.webkitAudioContext)()}catch{}}
function rain(){if(!audioCtx||rainNode)return;const len=audioCtx.sampleRate*2,buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*.35;const src=audioCtx.createBufferSource();src.buffer=buf;src.loop=true;
 const f=audioCtx.createBiquadFilter();f.type="lowpass";f.frequency.value=900;const g=audioCtx.createGain();g.gain.value=.05;
 src.connect(f).connect(g).connect(audioCtx.destination);src.start();rainNode={src,g}}
function knock(){if(!sound||!audioCtx)return;const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=95;g.gain.setValueAtTime(.18,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.18);o.connect(g).connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.2)}
function speak(node){if(!sound||!node.speaker||!window.speechSynthesis)return;if(!["p1","p3","p4","p5"].includes(state.node))return;
 speechSynthesis.cancel();const line=node.text.match(/“([^”]+)”/);if(!line)return;const u=new SpeechSynthesisUtterance(line[1]);u.lang="id-ID";u.rate=.82;u.pitch=state.node==="p5"?1.25:.75;speechSynthesis.speak(u)}
$("btn-sound").onclick=()=>{initAudio();sound=!sound;$("btn-sound").textContent="Suara: "+(sound?"Nyala":"Mati");
 if(sound){audioCtx&&audioCtx.resume();rain();knock()}else{if(rainNode){rainNode.src.stop();rainNode=null}window.speechSynthesis&&speechSynthesis.cancel()}};
$("bg").src=BG_DATA.luar;refreshMenu();
