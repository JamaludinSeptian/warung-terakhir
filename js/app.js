const $=id=>document.getElementById(id);
const SAVE="warung-terakhir-save",ENDS="warung-terakhir-endings",OPT="warung-terakhir-notime";
let state=null,audioCtx=null,rainNode=null,sound=false,timerInt=null,knockInt=null,lastSaveTick=0;
const noTime=()=>localStorage.getItem(OPT)==="1";
const ITEMS={korek:{ico:"🔥",name:"Korek api"},garam:{ico:"🧂",name:"Garam"},petromak:{ico:"🏮",name:"Petromak"},catatan:{ico:"📓",name:"Catatan Mpok As"},uanglama:{ico:"💵",name:"Uang tahun 1957"},cucurpertama:{ico:"🥮",name:"Cucur pertama"}};
const fresh=()=>({v:2,node:"intro",scene:"warung",scores:{aman:0,kasar:0,langgar:0,ikat:0},notes:["Aturan Mpok As: sesudah jam 12, jangan tanya nama, jangan lihat kaki."],inv:[],flags:{},selected:null,inspect:null,puzzle:null,patienceLeft:null,patienceHit:{},finalSnapshot:null,ending:null,etalase:14});
function save(){if(state)localStorage.setItem(SAVE,JSON.stringify(state));refreshMenu()}
function endings(){try{return JSON.parse(localStorage.getItem(ENDS))||[]}catch{return[]}}
function refreshMenu(){const has=!!localStorage.getItem(SAVE);$("btn-continue").style.display=has?"block":"none";$("ending-count").textContent=`(${endings().length}/3)`;$("opt-notime").checked=noTime()}
function start(newGame){state=newGame?fresh():(JSON.parse(localStorage.getItem(SAVE))||fresh());if(!state.v)state=Object.assign(fresh(),state);$("menu").classList.add("hidden");render();save()}
function has(item){return state.inv.includes(item)}
function give(item){if(!has(item)){state.inv.push(item);toast(`Masuk kantong: ${ITEMS[item].ico} ${ITEMS[item].name}`)}renderInv();save()}
function take(item){state.inv=state.inv.filter(i=>i!==item);if(state.selected===item)state.selected=null;renderInv()}
function addNote(n){if(n&&!state.notes.includes(n))state.notes.push(n)}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.remove("hidden");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.add("hidden"),2600)}
function decideEnding(){const s=state.scores,p=s.pilihan;
 if(p==="ikut")return ENDINGS.ikut;
 if(p==="buka"||s.ikat>=2||s.langgar>=4||s.kasar>=4)return ENDINGS.penjaga;
 return ENDINGS.selamat}
/* ---------- figur pembeli (SVG siluet) ---------- */
function figureKind(node){return {p1:"ojek",p1nama:"ojek",p1kaki:"ojek",p1bayar:"ojek",p1salah:"ojek",p2:"ibu",p2tolak:"ibu",p2kasar:"ibu",p2layani:"ibu",p3:"jas",p3nama:"jas",p3kaki:"jas",p3layani:"jas",p3kasar:"jas",p3sopan:"jas",p4:"kebaya",p4nama:"kebaya",p4kasar:"kebaya",p4sopan:"kebaya",p5:"anak"}[node]||null}
function figureSVG(kind){
 const rim='stroke="rgba(190,230,235,.75)" stroke-width="2.5"';
 const tint={ojek:"#0d2b1e",ibu:"#2e1622",jas:"#0c1828",kebaya:"#241636",anak:"#33260c"}[kind]||"#06121a";
 const drips='<g fill="rgba(190,230,255,.85)"><circle class="drip" cx="46" cy="170" r="2.6"/><circle class="drip d2" cx="126" cy="190" r="2.6"/><circle class="drip d3" cx="86" cy="230" r="2.2"/></g>';
 const shadow='<ellipse cx="85" cy="392" rx="54" ry="9" fill="rgba(0,0,0,.7)"/>';
 const head=(cy,r)=>`<g class="head"><circle cx="85" cy="${cy}" r="${r}" fill="#08141a" ${rim}/></g>`;
 const torso=(y,w,h)=>`<path d="M${85-w} ${y} q${w} -18 ${2*w} 0 l10 ${h} q-${w+10} 14 -${2*w+20} 0z" fill="${tint}" ${rim}/>`;
 const legs=(y)=>`<path d="M58 ${y} h24 l4 150 h-26z M88 ${y} h24 l10 150 h-26z" fill="#060d11" ${rim}/>`;
 const arms=(y,len)=>`<path d="M48 ${y} q-16 ${len/2} -10 ${len}" fill="none" stroke="${tint}" stroke-width="19" stroke-linecap="round"/><path d="M122 ${y} q16 ${len/2} 10 ${len}" fill="none" stroke="${tint}" stroke-width="19" stroke-linecap="round"/>`;
 if(kind==="ojek")return `<svg viewBox="0 0 170 400">${shadow}
  <path d="M34 84 a51 46 0 0 1 102 0z" fill="#1c4a34" ${rim}/><rect x="30" y="82" width="110" height="11" rx="5" fill="#1c4a34" ${rim}/>
  ${head(116,26)}${arms(150,105)}${torso(142,40,112)}${legs(246)}
  <path d="M85 142 v112" stroke="rgba(255,217,138,.55)" stroke-width="3"/>${drips}</svg>`;
 if(kind==="ibu")return `<svg viewBox="0 0 170 400">${shadow}
  <path d="M4 98 q81 -76 162 0 q-28 -15 -43 2 q-19 -19 -38 -4 q-19 -15 -38 4 q-15 -17 -43 -2z" fill="#0b1a20" ${rim}/>
  <line x1="122" y1="94" x2="138" y2="222" stroke="#060d11" stroke-width="7" stroke-linecap="round"/>
  <g class="head"><circle cx="80" cy="126" r="24" fill="#08141a" ${rim}/><circle cx="80" cy="101" r="11" fill="#08141a" ${rim}/></g>
  ${arms(156,92)}<path d="M46 150 q39 -16 78 0 l22 240 h-122z" fill="${tint}" ${rim}/>${drips}</svg>`;
 if(kind==="jas")return `<svg viewBox="0 0 170 400"><ellipse cx="85" cy="394" rx="38" ry="6" fill="rgba(0,0,0,.35)"/>
  <g class="head"><ellipse cx="85" cy="64" rx="23" ry="35" fill="#050b10" ${rim}/></g>
  ${arms(112,168)}${torso(102,38,132)}${legs(226)}
  <path d="M85 104 l-10 62 10 36 10 -36z" fill="#d8cfb8" opacity=".8"/><path d="M85 112 l-5 44 5 20 5 -20z" fill="#5c1620"/></svg>`;
 if(kind==="kebaya")return `<svg viewBox="0 0 170 400">${shadow}
  <g opacity=".4" transform="translate(26,8)"><circle cx="80" cy="94" r="25" fill="#000"/><path d="M42 124 q38 -16 76 0 l24 266 h-124z" fill="#000"/></g>
  <g class="head"><circle cx="80" cy="94" r="25" fill="#08141a" ${rim}/><circle cx="80" cy="68" r="12" fill="#08141a" ${rim}/></g>
  ${arms(130,118)}<path d="M42 124 q38 -16 76 0 l14 104 16 162 h-136 l16 -162z" fill="${tint}" ${rim}/>
  <path d="M50 152 q30 20 60 0" fill="none" stroke="rgba(232,180,90,.65)" stroke-width="3"/></svg>`;
 if(kind==="anak")return `<svg viewBox="0 0 170 400">${shadow}
  <circle cx="134" cy="240" r="38" fill="rgba(255,190,90,.3)"/><circle cx="134" cy="240" r="14" fill="rgba(255,214,140,.95)"/>
  <rect x="123" y="218" width="22" height="44" rx="5" fill="none" stroke="#1a1206" stroke-width="4"/>
  ${head(106,30)}${arms(146,84)}${torso(140,38,100)}${legs(232)}
  <line x1="108" y1="198" x2="128" y2="228" stroke="${tint}" stroke-width="15" stroke-linecap="round"/></svg>`;
 return ""}
const dripCSS=document.createElement("style");dripCSS.textContent=".drip{animation:drip 1.6s linear infinite}.d2{animation-delay:.5s}.d3{animation-delay:1s}@keyframes drip{0%{transform:translateY(0);opacity:0}25%{opacity:1}100%{transform:translateY(120px);opacity:0}}";document.head.appendChild(dripCSS);
/* ---------- render utama ---------- */
const EXPLORE={buku:"awal",jeda1:"jeda1",jeda2:"jeda2",jeda3:"jeda3",dapur1:"awal"};
const BUYERS=["p1","p2","p3","p4"];
function render(){const node=NODES[state.node];if(!node)return;stopTimers();
 const explore=EXPLORE[state.node];
 const bgKey=explore?(state.scene==="dapur"?"dapur":"dalam"):node.bg;
 $("bg").src=BG_DATA[bgKey]||BG_DATA.dalam;$("bg").classList.remove("feet");
 const dark=state.node==="listrik"||state.node==="gelap"||(state.flags.gelapDapur&&state.scene==="dapur");
 $("bg").style.filter=dark?"brightness(.32)":"brightness(.85)";
 $("darkness").style.opacity=dark?.45:0;
 $("clock").textContent=node.time||"";
 const kind=figureKind(state.node),fig=$("figure");
 fig.className=kind?("show"+(kind==="anak"?" child":"")):"";
 fig.innerHTML=kind?figureSVG(kind):"";
 if(state.flags.figNear)fig.classList.add("near");
 if(["p3nama","p4nama","p4kasar"].includes(state.node))fig.classList.add("tilt");
 const ins=state.inspect;
 $("caption").textContent=ins?ins.caption:(node.caption||"");
 $("speaker").textContent=ins?ins.speaker:(node.speaker||"");
 $("text").textContent=ins?ins.text:node.text;
 $("choices").innerHTML="";$("hotspots").innerHTML="";
 renderInv();renderObjective();
 if(state.node==="ending"){renderEnding();return}
 if(explore)renderExplore(explore);
 else renderNodeChoices(node);
 renderBuyerHotspots();
 if(BUYERS.includes(state.node))startPatience();
 if(state.node==="p5")startFinalTimer();
 if(state.node==="listrik")renderListrik();
 speak(node);
 requestAnimationFrame(()=>{document.documentElement.style.setProperty("--panel-h",$("panel").offsetHeight+"px")});
 if(state.puzzle&&!$("puzzle").dataset.open)openPuzzle(state.puzzle,true);
}
function renderEnding(){const e=decideEnding();state.ending=e.id;
 const got=endings();if(!got.includes(e.id)){got.push(e.id);localStorage.setItem(ENDS,JSON.stringify(got))}
 $("speaker").textContent=e.title;$("text").textContent=e.text;$("caption").textContent="[koleksi akhir tercatat]";
 $("objective").classList.add("hidden");$("patience").classList.add("hidden");
 addChoice("Ulangi pilihan terakhir",()=>{if(state.finalSnapshot){state=JSON.parse(JSON.stringify(state.finalSnapshot));closePuzzle();render();save()}});
 addChoice("Main lagi dari awal",()=>start(true));
 addChoice("Kembali ke menu",()=>{$("menu").classList.remove("hidden");refreshMenu()});
 save()}
function addChoice(label,fn,disabled){const b=document.createElement("button");b.className="choice";b.textContent=label;b.disabled=!!disabled;b.onclick=()=>{tick();fn()};$("choices").appendChild(b);return b}
function go(next,effect={},note="",fromNode=null){
 if(fromNode&&fromNode.final)state.finalSnapshot=JSON.parse(JSON.stringify(state));
 Object.entries(effect).forEach(([k,v])=>{if(typeof v==="number")state.scores[k]=(state.scores[k]||0)+v;else state.scores[k]=v});
 addNote(note);state.node=next;state.inspect=null;state.puzzle=null;state.patienceLeft=null;state.flags.figNear=false;state.flags.gelapDapur=false;
 if(EXPLORE[next])state.scene="warung";
 closePuzzle();render();save()}
function inspect(speaker,text,caption=""){state.inspect={speaker,text,caption};render();save()}
function renderInv(){const nav=$("inventory");nav.innerHTML="";
 if(!state||!state.inv.length)return;
 const lab=document.createElement("div");lab.className="inv-label";lab.textContent="Kantong — pilih lalu pakai ke benda";nav.appendChild(lab);
 state.inv.forEach(it=>{const b=document.createElement("button");b.className="inv-item"+(state.selected===it?" selected":"");
  b.innerHTML=`<span class="ico">${ITEMS[it].ico}</span>${ITEMS[it].name}`;
  b.onclick=()=>{tick();if(it==="catatan"){openBook();return}
   state.selected=state.selected===it?null:it;
   toast(state.selected?`${ITEMS[it].name} di tangan. Klik benda atau pembeli untuk memakainya.`:"Item disimpan lagi.");
   renderInv();save()};nav.appendChild(b)})}
function objectiveList(){
 const f=state.flags;
 if(state.node==="buku"||state.node==="dapur1")return{t:"Sebelum tengah malam",items:[
  ["Baca buku catatan Mpok As",!!f.buku],["Periksa etalase cucur",!!f.etalase],
  ["Ambil korek api di dapur",has("korek")],["Ambil garam di rak dapur (disarankan)",has("garam")||f.garamLine]]};
 if(state.node==="jeda1")return{t:"Jeda — periksa warung",items:[["Baca halaman berikutnya di buku",!!f.buku2],["Ambil garam kalau belum",has("garam")||f.garamLine],["Taburkan garam di ambang (opsional)",!!f.garamLine]]};
 if(state.node==="jeda2")return{t:"Siapkan warung",items:[["Taburkan garam di ambang pintu",!!f.garamLine],["Baca buku catatan",!!f.buku2]]};
 if(state.node==="jeda3")return{t:"Periksa warung",items:[["Periksa cucur pertama",!!f.cekPertama],["Pastikan garis garam utuh",!!f.garamLine]]};
 if(BUYERS.includes(state.node))return{t:"Pembeli di depan etalase",items:[["Layani dengan tanganmu (klik etalase) atau tolak",false]]};
 if(state.node==="listrik")return{t:"Listrik padam",items:[["Nyalakan petromak sebelum gelap menelan",false]]};
 if(state.node==="p5")return{t:"Pembeli terakhir",items:[["Putuskan sebelum ketukan ketiga",false]]};
 return null}
function renderObjective(){const o=objectiveList(),el=$("objective");
 if(!o){el.classList.add("hidden");return}
 el.classList.remove("hidden");
 el.innerHTML=`<b>${o.t}</b>`+o.items.map(([t,d])=>`<div class="${d?"done":""}">${d?"✓":"○"} ${t}</div>`).join("")}
/* ---------- hotspot & eksplorasi ---------- */
function hotspot(label,x,y,fn,cls=""){const b=document.createElement("button");b.className="hotspot "+cls;b.textContent=label;
 b.style.left=x+"%";b.style.top=y+"%";b.setAttribute("aria-label",label);
 b.onclick=()=>{tick();fn()};$("hotspots").appendChild(b);return b}
function useItemOn(target){
 const sel=state.selected;if(!sel)return false;
 if(sel==="garam"&&target==="ambang"){openSalt();return true}
 if(sel==="korek"&&target==="petromak"){if(state.node==="listrik")openPetromakSeq();else toast("Petromak belum perlu dinyalakan.");return true}
 if(sel==="uanglama"&&target==="pembeli"){inspect("","Kamu mengembalikan uang 1957 itu ke arah etalase. Tidak ada tangan yang mengambilnya. Uang itu terasa lebih berat dari seharusnya.","[uang lama di telapak tangan]");return true}
 if(sel==="cucurpertama"&&target==="pembeli"&&state.node==="p4"){take("cucurpertama");go("p4beri",{langgar:3,ikat:2});return true}
 toast(`${ITEMS[sel].name} tidak dipakai di situ.`);return true}
function renderExplore(phase){
 const f=state.flags;
 if(state.scene==="dapur"){
  hotspot("Rak bumbu & garam",30,33,()=>{if(useItemOn("rak"))return;
   if(!has("garam")&&!f.garamLine){give("garam");inspect("Rak dapur","Di antara toples gula merah dan kelapa parut ada kantong garam. Mpok As selalu menyimpannya paling depan, seperti senjata. Kamu mengambilnya.","[toples berdenting pelan]")}
   else inspect("Rak dapur","Gula merah, kelapa parut, cabai kering. Semua biasa. Yang tidak biasa hanya garam yang selalu ditaruh paling depan.","[bau gula merah]")},has("garam")||f.garamLine?"done":"");
  hotspot("Meja dapur",57,50,()=>{if(!has("korek")){give("korek");inspect("Meja dapur","Di samping wajan ada korek api kayu, masih kering. Kamu menyimpannya di saku. Di warung ini, cahaya adalah keberanian.","[korek kayu berderak]")}
   else inspect("Meja dapur","Wajan masih berminyak, adonan cucur tinggal separuh. Kompor mati, tapi adonan di permukaan bergerak pelan, seperti bernapas.","[minyak mendesis jauh]")},has("korek")?"done":"");
  hotspot("Petromak",73,42,()=>{if(useItemOn("petromak"))return;
   if(!has("petromak")){give("petromak");state.scores.petromak=1;inspect("Petromak","Petromak tua tergantung dekat jendela, minyaknya masih setengah. Kamu menurunkannya hati-hati. Bayanganmu di dinding terlambat bergerak.","[petromak berdesis]")}
   else inspect("Petromak","Petromak sudah di tanganmu. Sumbunya kering, siap dinyalakan kapan pun lampu menyerah.","[kaca petromak dingin]")},has("petromak")?"done":"");
  hotspot("Garis garam",16,52,()=>inspect("Ambang dapur",f.garamLine?"Garis garam yang kamu taburkan utuh, putih, dan tidak ada jejak basah yang melintasinya.":"Ada garis garam tipis di ambang pintu dapur, sudah terputus di tengah. Seperti baru dilewati sesuatu yang tidak meninggalkan jejak basah.","[sunyi]"));
  hotspot("Kompor",43,52,()=>inspect("Kompor","Kompor mati sejak Mpok As pergi. Tapi wajannya masih hangat. Terlalu hangat.","[api kecil berdesis]"));
  hotspot("← Kembali ke etalase",87,34,()=>{state.scene="warung";state.inspect=null;render();save()});
 }else{
  hotspot("Buku catatan",24,38,()=>openBook(),f.buku?"done":"");
  hotspot("Etalase cucur",34,48,()=>{f.etalase=true;addNote("Cucur pertama selalu hangat, meski kompor mati.");
   inspect("Etalase",`Kaca berembun. Di dalam ada ${state.etalase} cucur tersusun, dan satu piring kecil terpisah di ujung. Cucur di piring itu masih mengepul. Padahal kompor sudah mati.`,"[kaca berembun]");save()},f.etalase?"done":"");
  hotspot("Cucur pertama",57,43,()=>{f.cekPertama=true;
   if(state.node==="p4")return;
   inspect("Piring kecil","Cucur pertama. Masih hangat, terlalu hangat. Di kertas alasnya ada lingkaran minyak berbentuk sidik jari yang terlalu panjang. Jangan dijual. Jangan diambil.","[uap tipis naik]");save()});
  hotspot("Laci uang",73,51,()=>inspect("Laci uang","Receh dan uang kertas tersusun rapi menurut pecahan: seribu, dua ribu, lima ribu, sepuluh ribu. Mpok As menghitungnya dua kali sebelum pulang. Kamu hafal letaknya sekarang.","[receh berdenting]"));
  hotspot("Jam dinding",81,24,()=>inspect("Jam dinding",`Jarumnya menunjukkan ${NODES[state.node].time}. Detiknya terdengar lebih keras dari hujan, dan sesekali jarum detiknya mundur satu langkah.`,"[detik jam]"));
  hotspot("Ambang pintu",85,41,()=>{if(useItemOn("ambang"))return;
   inspect("Ambang pintu",f.garamLine?"Garis garam putih membentang di ambang. Hujan tidak berani menghapusnya.":(has("garam")?"Ambang pintu basah oleh tampias hujan. Pilih garam di kantongmu, lalu klik ambang ini untuk menaburkannya.":"Ambang pintu basah oleh tampias hujan. Garam di rak dapur mungkin berguna di sini."),"[tampias hujan]")},f.garamLine?"done":"");
  hotspot("Pintu dapur →",17,44,()=>{state.scene="dapur";state.inspect=null;render();save()});
 }
 if(f.cariGelap&&has("petromak")&&has("korek")&&state.scene==="warung"){
  addChoice("Nyalakan petromak — cepat!",()=>{f.cariGelap=false;state.node="listrik";state.inspect=null;render();openPetromakSeq()});
  return}
 const ready={awal:f.buku&&f.etalase&&has("korek"),jeda1:true,jeda2:true,jeda3:true}[phase];
 const next={awal:["Tunggu pembeli pertama","p1"],jeda1:["Tunggu pembeli berikutnya","p2"],jeda2:["Tunggu ketukan berikutnya","p3"],jeda3:["Tunggu pembeli berikutnya","p4"]}[phase];
 addChoice(ready?next[0]:next[0]+" (selesaikan dulu yang di daftar)",()=>{if(ready)go(next[1])},!ready);
 if(phase!=="awal")addChoice("Periksa dapur",()=>{state.scene="dapur";state.inspect=null;render();save()});
}
function renderBuyerHotspots(){
 const n=state.node;
 if(BUYERS.includes(n)){
  hotspot("Etalase — layani",36,48,()=>serveBuyer());
  hotspot("Lihat kakinya",79,47,()=>openFeet(),"danger");
  if(n==="p3"&&!has("uanglama")&&!state.flags.uangDiambil)
   hotspot("Uang 1957 di meja",63,54,()=>{state.flags.uangDiambil=true;give("uanglama");state.scores.ikat++;
    inspect("","Kamu mengambil uang tahun 1957 itu. Kertasnya kering, hangat, dan beratnya seperti memegang tangan seseorang. Sesuatu baru saja mengikatmu sedikit lebih erat.","[uang lama berdesir]");save()});
  if(n==="p4")hotspot("Cucur pertama",57,43,()=>{if(!has("cucurpertama")){give("cucurpertama");
    inspect("Piring kecil","Tanganmu mengambil cucur pertama. Hangatnya menjalar sampai siku. Pilih cucur itu di kantong, lalu klik pembelinya—kalau memang itu keputusanmu.","[uap naik lebih tebal]")}});
  hotspot("Pembeli",82,32,()=>{if(useItemOn("pembeli"))return;
   inspect("","Kamu menatapnya dari balik etalase. Ia menatap balik. Terlalu lama. Hujan mengisi sunyi di antara kalian.","[hujan]")});
 }
 if(n==="p5")hotspot("Anak berlampu",84,38,()=>inspect("","Lampunya tidak padam kena hujan. Cahayanya tidak memantul di genangan. Ia menunggu jawabanmu.","[ketukan kecil]"));
}
function renderNodeChoices(node){
 if(state.node==="p1bayar"){addChoice("Buka laci uang — hitung kembalian",()=>openChange());return}
 if(state.node==="listrik")return;
 node.choices.forEach(ch=>{
  if(/Layani|Berikan cucur/.test(ch.label)&&figureKind(state.node)){
   addChoice(ch.label+" (pakai tanganmu)",()=>serveBuyer());return}
  addChoice(ch.label,()=>go(ch.next,ch.effect,ch.note,node))});
}
function serveBuyer(){
 const n={p1nama:"p1",p1kaki:"p1",p3nama:"p3",p3kaki:"p3"}[state.node]||state.node;
 if(n==="p1")openServe(5,"Lima cucur untuk istri Bang ojek. Klik cucur di etalase untuk memasukkannya ke kantong.",()=>{state.scores.aman++;state.etalase-=5;go("p1bayar")});
 else if(n==="p2")openCold();
 else if(n==="p3")openServe(13,"Tiga belas cucur. Tanpa gula, tapi manis seperti kemarin. Klik cucur untuk menghitungnya satu-satu.",()=>go("p3layani",{langgar:2}));
 else if(n==="p4"){if(!has("cucurpertama")){toast("Klik cucur pertama di piring kecil dulu.");inspect("","Perempuan itu menunggu. Cucur pertama mengepul di piring kecilnya. Mengambilnya adalah keputusanmu sendiri.","[suara Mpok As dari jalan]")}
  else toast("Pilih cucur pertama di kantong, lalu klik pembelinya.")}
}
/* ---------- puzzle ---------- */
function puzzleShell(title,bodyHTML){const p=$("puzzle");p.dataset.open="1";p.classList.remove("hidden");
 p.innerHTML=`<h3>${title}</h3>${bodyHTML}`;return p}
function closePuzzle(){const p=$("puzzle");p.classList.add("hidden");p.innerHTML="";delete p.dataset.open;
 if(state&&state.puzzle){state.puzzle=null}}
function puzzleBtn(label,fn,cls=""){const b=document.createElement("button");b.textContent=label;b.className=cls;b.onclick=()=>{tick();fn()};return b}
function openPuzzle(pz,restore){
 if(pz.type==="serve")openServe(pz.need,pz.desc,null,pz);
 else if(pz.type==="change")openChange(pz);
 else if(pz.type==="cold")openCold(pz);
 else if(pz.type==="book")openBook(pz.page||0);
 else if(pz.type==="salt")openSalt(pz);
 else if(pz.type==="seq")openPetromakSeq(pz);
}
function openServe(need,desc,onDone,restore){
 const picked=new Set(restore?restore.picked:[]);
 state.puzzle={type:"serve",need,desc,picked:[...picked]};save();
 const p=puzzleShell("Layani dari etalase",`<p>${desc}</p><p>Di kantong: <b class="total" id="serve-count">${picked.size}</b> / ${need} cucur</p>
 <div class="cucur-grid">${Array.from({length:15},(_,i)=>`<button class="cucur ${i===14?"first":""} ${picked.has(i)?"picked":""}" data-i="${i}" aria-label="Cucur ${i+1}${i===14?" (cucur pertama)":""}">${i===14?"★":""}</button>`).join("")}</div>
 <p id="serve-msg">${need===13?"Etalase hanya punya dua belas cucur biasa. Yang ketiga belas… berkilau di piring kecil.":"Klik cucur untuk mengambil, klik lagi untuk mengembalikan."}</p><div class="row" id="serve-row"></div>`);
 p.querySelectorAll(".cucur").forEach(b=>b.onclick=()=>{tick();const i=+b.dataset.i;
  picked.has(i)?picked.delete(i):picked.add(i);b.classList.toggle("picked");
  $("serve-count").textContent=picked.size;state.puzzle.picked=[...picked];save()});
 const row=$("serve-row");
 row.appendChild(puzzleBtn("Serahkan ke pembeli",()=>{
  if(picked.size!==need){$("serve-msg").textContent=picked.size<need?`“Kurang, Dek. Saya pesan ${need}.” Ia menghitung dengan jari yang terlalu sabar.`:`“Kebanyakan. Saya pesan ${need} saja.” Matanya tidak berkedip saat menghitung.`;
   losePatience(12);return}
  if(need===13&&picked.has(14))addNote("Cucur ketiga belas adalah cucur pertama.");
  closePuzzle();if(onDone)onDone();else serveBuyerDone(need)},"primary"));
 row.appendChild(puzzleBtn("Tutup etalase",()=>{closePuzzle();save()}));
}
function serveBuyerDone(need){ // sesudah refresh di tengah puzzle
 if(["p1","p1nama","p1kaki"].includes(state.node)){state.scores.aman++;state.etalase-=5;go("p1bayar")}
 else if(["p3","p3nama","p3kaki"].includes(state.node))go("p3layani",{langgar:2});
 else render()}
function openCold(restore){
 const coldAt=[1,4,8],picked=new Set(restore?restore.picked:[]);
 state.puzzle={type:"cold",picked:[...picked]};save();
 const p=puzzleShell("Cucur yang sudah dingin",`<p>“Yang dingin saja, Nak. Yang panas jangan.” Klik <b>tiga cucur dingin</b> — yang pucat dan tidak mengepul.</p>
 <div class="cucur-grid">${Array.from({length:10},(_,i)=>`<button class="cucur ${coldAt.includes(i)?"cold":""} ${picked.has(i)?"picked":""}" data-i="${i}" aria-label="Cucur ${i+1}">${coldAt.includes(i)?"":"♨"}</button>`).join("")}</div>
 <p id="cold-msg">Di kantong: ${picked.size} / 3</p><div class="row" id="cold-row"></div>`);
 p.querySelectorAll(".cucur").forEach(b=>b.onclick=()=>{tick();const i=+b.dataset.i;
  if(!coldAt.includes(i)){$("cold-msg").textContent="Itu masih mengepul. Ibu itu menggeleng pelan. “Yang dingin, Nak.”";losePatience(8);return}
  picked.has(i)?picked.delete(i):picked.add(i);b.classList.toggle("picked");
  $("cold-msg").textContent=`Di kantong: ${picked.size} / 3`;state.puzzle.picked=[...picked];save()});
 const row=$("cold-row");
 row.appendChild(puzzleBtn("Serahkan cucur dingin",()=>{
  if(picked.size!==3){$("cold-msg").textContent="Belum tiga. Tangannya gemetar menunggu.";return}
  closePuzzle();state.etalase-=3;go("p2layani",{aman:1})},"primary"));
 row.appendChild(puzzleBtn("Tutup etalase",()=>{closePuzzle();save()}));
}
function openChange(restore){
 let total=restore?restore.total:0;const taken=restore?restore.taken:[];
 state.puzzle={type:"change",total,taken};save();
 const denoms=[[10000,"sepuluh ribu"],[5000,"lima ribu"],[2000,"dua ribu"],[1000,"seribu"],[500,"koin lima ratus"]];
 const p=puzzleShell("Laci uang — kembalian",`<p>Lima cucur Rp10.000. Dibayar Rp20.000 basah. Klik uang di laci untuk menyusun kembaliannya.</p>
 <p>Kembalian di tangan: <b class="total" id="chg-total">Rp${total.toLocaleString("id-ID")}</b></p>
 <div class="row">${denoms.map(([v,n])=>`<button class="money" data-v="${v}"><b>Rp${v.toLocaleString("id-ID")}</b><span>${n}</span></button>`).join("")}</div>
 <p id="chg-msg">${taken.length?"Sudah diambil: "+taken.map(v=>"Rp"+v.toLocaleString("id-ID")).join(" + "):"Laci terbuka. Recehnya dingin."}</p><div class="row" id="chg-row"></div>`);
 p.querySelectorAll(".money").forEach(b=>b.onclick=()=>{tick();const v=+b.dataset.v;total+=v;taken.push(v);
  $("chg-total").textContent="Rp"+total.toLocaleString("id-ID");
  $("chg-total").className="total"+(total>10000?" bad":"");
  $("chg-msg").textContent="Sudah diambil: "+taken.map(x=>"Rp"+x.toLocaleString("id-ID")).join(" + ");
  state.puzzle={type:"change",total,taken};save()});
 const row=$("chg-row");
 row.appendChild(puzzleBtn("Serahkan kembalian",()=>{
  if(total!==10000){$("chg-msg").textContent=total<10000?"“Kayaknya kurang, Dek.” Ia menunggu dengan sabar. Dari jalan, tidak ada suara motor lain.":"“Kelebihan ini, Dek.” Ia mengembalikan kelebihannya. Manusia yang jujur.";
   losePatience(10);return}
  closePuzzle();go("p1pergi",{aman:1})},"primary"));
 row.appendChild(puzzleBtn("Kembalikan semua ke laci",()=>openChange()));
 row.appendChild(puzzleBtn("Tutup laci",()=>{closePuzzle();save()}));
}
const BOOK_PAGES=[
 "“Kalau lewat jam dua belas masih ada yang datang: layani seperlunya. Jangan tanya namanya. Jangan lihat kakinya. Cucur pertama di etalase jangan dijual.”<br><br>Di bawahnya, tulisan lebih kecil: “Yang sopan biasanya selamat.”",
 "“Yang basah kehujanan biasanya manusia. Yang kering di tengah hujan deras, jangan dilayani—tolak baik-baik, jangan berteriak. Teriakanmu akan dipinjam.”<br><br>“Kalau ada yang pesan tiga belas, bahannya tidak akan pernah cukup. Itu memang tujuannya.”",
 "“Garam di ambang pintu. Taburkan garisnya utuh, jangan putus. Cucur pertama itu titipan—kalau ada yang memintanya dengan suaraku, itu bukan aku.”<br><br>Halaman berikutnya kosong. Tapi kertasnya basah, seperti baru saja ada yang membacanya."];
function openBook(page=0){
 state.flags.buku=true;if(page>=1)state.flags.buku2=true;
 addNote("Aturan Mpok As: jangan tanya nama, jangan lihat kaki, cucur pertama jangan dijual.");
 if(page>=1)addNote("Yang kering di tengah hujan jangan dilayani; tolak baik-baik, jangan berteriak.");
 if(page>=2)addNote("Garis garam harus utuh. Suara Mpok As bisa ditiru; cucur pertama adalah titipan.");
 if(!has("catatan"))state.inv.push("catatan");
 state.puzzle={type:"book",page};save();renderInv();
 const p=puzzleShell("Buku catatan Mpok As",`<div class="book-page">${BOOK_PAGES[page]}</div>
 <p>Halaman ${page+1} dari ${BOOK_PAGES.length}</p><div class="row" id="book-row"></div>`);
 const row=$("book-row");
 if(page>0)row.appendChild(puzzleBtn("← Halaman sebelumnya",()=>openBook(page-1)));
 if(page<BOOK_PAGES.length-1)row.appendChild(puzzleBtn("Balik halaman →",()=>openBook(page+1),"primary"));
 row.appendChild(puzzleBtn("Tutup buku",()=>{closePuzzle();render();save()}));
 renderObjective();
}
function openSalt(restore){
 const filled=new Set(restore?restore.filled:[]);
 state.puzzle={type:"salt",filled:[...filled]};save();
 const p=puzzleShell("Taburkan garis garam",`<p>Klik kelima titik di ambang pintu, dari kiri ke kanan, sampai garisnya utuh. Jangan sampai putus.</p>
 <div class="salt-line">${Array.from({length:5},(_,i)=>`<button class="salt-dot ${filled.has(i)?"filled":""}" data-i="${i}" aria-label="Titik garam ${i+1}">${filled.has(i)?"✦":"·"}</button>`).join("")}</div>
 <p id="salt-msg">${filled.size} dari 5 titik tertabur.</p><div class="row" id="salt-row"></div>`);
 p.querySelectorAll(".salt-dot").forEach(b=>b.onclick=()=>{tick();const i=+b.dataset.i;
  if(i!==filled.size){$("salt-msg").textContent="Urut dari kiri. Garis yang loncat-loncat tidak menahan apa pun.";return}
  filled.add(i);b.classList.add("filled");b.textContent="✦";
  $("salt-msg").textContent=`${filled.size} dari 5 titik tertabur.`;
  state.puzzle.filled=[...filled];save();
  if(filled.size===5){state.flags.garamLine=true;state.scores.aman++;take("garam");state.selected=null;
   addNote("Garis garam di ambang pintu sudah utuh.");
   $("salt-msg").textContent="Garisnya utuh. Hujan di luar seperti menahan napas.";
   setTimeout(()=>{closePuzzle();inspect("Ambang pintu","Garis garam putih membentang utuh di ambang. Tampias hujan berhenti tepat di garis itu, seperti ada dinding kaca tak terlihat.","[hujan menahan napas]")},900)}});
 $("salt-row").appendChild(puzzleBtn("Berhenti dulu",()=>{closePuzzle();save()}));
}
function openFeet(){
 const n=state.node;
 const p=puzzleShell("⚠ Aturan kedua",`<p>Mpok As menulisnya jelas: <b>jangan lihat kakinya.</b></p>
 <p>Kameramu akan turun ke bawah etalase. Apa pun yang kamu lihat, tidak bisa tidak dilihat lagi.</p><div class="row" id="feet-row"></div>`);
 const row=$("feet-row");
 row.appendChild(puzzleBtn("Tetap lihat kakinya",()=>{
  closePuzzle();$("bg").classList.add("feet");knock(2);
  setTimeout(()=>{const target={p1:"p1kaki",p3:"p3kaki"}[n];
   if(target)go(target,{langgar:1});
   else{state.scores.langgar++;state.flags.figNear=true;
    inspect("",n==="p2"?"Sandal basah, jari kaki gemetar kedinginan. Manusia. Tapi di genangan di sampingnya, pantulanmu menunduk lebih lama darimu.":"Kakinya tidak menyentuh lantai. Bayangan keduanya berdiri di tempat yang salah. Ia tahu kamu melihat.","[genangan tidak beriak]");save()}},1400)},"primary"));
 row.appendChild(puzzleBtn("Urungkan — patuhi aturan",()=>{closePuzzle();toast("Kamu menahan diri. Aturan itu ada alasannya.")}));
}
function renderListrik(){
 const needPetromak=!has("petromak"),needKorek=!has("korek");
 if(needPetromak||needKorek){
  addChoice(`Ke dapur dalam gelap cari ${needPetromak&&needKorek?"petromak & korek":needPetromak?"petromak":"korek"}`,()=>{
   state.node="jeda2";state.scene="dapur";state.flags.gelapDapur=true;state.flags.cariGelap=true;
   state.inspect={speaker:"",caption:"[gelap, tangan meraba]",text:"Gelap total. Raba dapurnya: petromak tergantung dekat jendela, korek di meja. Hotspotnya samar—klik pelan-pelan. Sesudah dapat, kembali ke etalase dan nyalakan."};
   render();save()});
  addChoice("Tetap di etalase dalam gelap",()=>go("gelap",{langgar:1}));
 }else{
  addChoice("Nyalakan petromak — cepat, sebelum gelapnya penuh",()=>openPetromakSeq());
  addChoice("Tetap di etalase dalam gelap",()=>go("gelap",{langgar:1}));
 }
}
const SEQ=["Turunkan petromak","Putar sumbu naik","Gesek korek api","Nyalakan sumbu, tiup pelan"];
function openPetromakSeq(restore){
 let step=restore?restore.step:0,left=restore?restore.left:30;
 state.puzzle={type:"seq",step,left};save();
 const order=[2,0,3,1];
 const p=puzzleShell("Nyalakan petromak",`<p>Listrik padam. Lakukan berurutan, jangan panik: <b>turunkan → sumbu → korek → nyalakan</b>.</p>
 <div class="seq-steps">${SEQ.map((s,i)=>`<span class="${i<step?"done":i===step?"on":""}">${i<step?"✓ ":""}${s}</span>`).join("")}</div>
 ${noTime()?"":`<p>Sisa waktu: <span class="timer-big" id="seq-timer">${left}</span> detik</p>`}
 <div class="row">${order.map(i=>`<button data-i="${i}">${SEQ[i]}</button>`).join("")}</div>
 <p id="seq-msg">Tanganmu gemetar. Di etalase, sesuatu mengetuk kaca dari luar.</p>`);
 let int=null;
 if(!noTime()){int=setInterval(()=>{left--;if(state.puzzle)state.puzzle.left=left;
   const el=$("seq-timer");if(!el){clearInterval(int);return}
   el.textContent=left;el.className="timer-big"+(left<=8?" danger":"");
   if(left<=8)knock(1);
   if(left<=0){clearInterval(int);closePuzzle();state.scores.langgar++;
    go("gelap",{},"Gelap yang terlalu lama memberi mereka waktu mendekat.")}},1000);
  p._int=int}
 p.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{tick();const i=+b.dataset.i;
  if(i!==step){$("seq-msg").textContent="Salah urutan. Petromaknya bergoyang, minyak tumpah sedikit. Ulangi dari langkah yang benar.";left=Math.max(3,left-4);return}
  step++;state.puzzle.step=step;save();knock(1);
  if(step>=SEQ.length){if(int)clearInterval(int);closePuzzle();state.flags.petromakNyala=true;
   $("darkness").style.opacity=0;go("petromak")}
  else openPetromakSeq({step,left})});
}
/* ---------- tekanan waktu ---------- */
function stopTimers(){if(timerInt)clearInterval(timerInt);if(knockInt)clearInterval(knockInt);timerInt=knockInt=null;
 $("patience").classList.add("hidden")}
function losePatience(sec){if(noTime()||state.patienceLeft==null)return;
 state.patienceLeft=Math.max(1,state.patienceLeft-sec);save()}
function startPatience(){
 if(noTime())return;
 if(state.patienceLeft==null)state.patienceLeft=75;
 const el=$("patience");el.classList.remove("hidden");
 $("patience-label").textContent="Kesabaran pembeli";$("knock-count").textContent="";
 let warned40=false,warned15=false,knockEvery=6000,lastKnock=Date.now();
 const draw=()=>{const pct=Math.max(0,state.patienceLeft/75*100);
  $("patience-fill").style.width=pct+"%";el.classList.toggle("danger",state.patienceLeft<=18)};
 draw();
 timerInt=setInterval(()=>{if($("puzzle").dataset.open&&state.puzzle&&state.puzzle.type==="book")return;
  state.patienceLeft-=.25;draw();
  const now=Date.now();
  knockEvery=state.patienceLeft>40?6000:state.patienceLeft>18?3200:1600;
  if(now-lastKnock>knockEvery){lastKnock=now;knock(state.patienceLeft<=18?2:1);
   if(state.patienceLeft<=40)$("caption").textContent="[ketukan di etalase, makin tidak sabar]"}
  if(state.patienceLeft<=40&&!warned40){warned40=true;state.flags.figNear=true;$("figure").classList.add("near");
   toast("Pembeli itu mendekat ke etalase. Ia mulai tidak sabar.")}
  if(state.patienceLeft<=15&&!warned15){warned15=true;$("figure").classList.add("tilt");
   toast("Kepalanya miring. Putuskan sekarang.")}
  if(now-lastSaveTick>2000){lastSaveTick=now;save()}
  if(state.patienceLeft<=0){clearInterval(timerInt);
   if(!state.patienceHit[state.node]){state.patienceHit[state.node]=true;
    if(["p1","p2"].includes(state.node))state.scores.kasar++;else state.scores.langgar++;
    addNote("Membiarkan pembeli menunggu terlalu lama ada harganya.")}
   state.patienceLeft=40;state.flags.figNear=true;
   inspect("",["p1","p2"].includes(state.node)
    ?"“Lama banget, Dek…” Ia mengetuk etalase sekali, keras. Rasa tidak enak menetap di dadamu. Jangan biarkan pembeli menunggu selama itu lagi."
    :"Ketukan terakhirnya membuat kaca etalase bergetar. Ia tidak marah. Ia senang kamu ragu. Keraguan adalah pintu.","[ketukan keras]");
   save();setTimeout(()=>{if(BUYERS.includes(state.node))startPatience()},4000)}
 },250);
}
function startFinalTimer(){
 if(noTime()){$("patience").classList.add("hidden");return}
 let left=25,knocks=0;const el=$("patience");el.classList.remove("hidden");
 $("patience-label").textContent="Ketukan ketiga";$("knock-count").textContent=" — putuskan sebelum itu";
 const draw=()=>{$("patience-fill").style.width=(left/25*100)+"%";el.classList.toggle("danger",left<=9)};
 draw();knock(1);
 timerInt=setInterval(()=>{left-=.25;draw();
  if(left<=17&&knocks<1){knocks=1;knock(2);$("caption").textContent="[ketukan pertama di tiang warung]";toast("Ketukan pertama.")}
  if(left<=9&&knocks<2){knocks=2;knock(2);$("caption").textContent="[ketukan kedua, lebih dekat]";toast("Ketukan kedua. Putuskan sekarang.");$("figure").classList.add("near")}
  if(left<=0){clearInterval(timerInt);knock(3);
   state.finalSnapshot=JSON.parse(JSON.stringify(state));
   go("ending",{pilihan:"ikut"},"Ketukan ketiga memutuskan untukmu.")}},250);
}
/* ---------- modal & tombol ---------- */
function modal(title,html){$("modal-title").textContent=title;$("modal-body").innerHTML=html;$("modal").classList.remove("hidden")}
$("modal-close").onclick=()=>$("modal").classList.add("hidden");
$("btn-notes").onclick=()=>{if(!state)state=fresh();modal("Catatan Penjaga",state.notes.map(n=>`<div class="note">• ${n}</div>`).join(""))};
$("btn-hint").onclick=()=>{const n=state?NODES[state.node]:null;modal("Petunjuk",`<p>${n&&n.hint?n.hint:"Klik benda di warung untuk memeriksa. Perhatikan siapa yang basah, apa yang dipesan, dan ingat dua aturan Mpok As."}</p><p>Kantong item di kiri: pilih item, lalu klik benda/pembeli untuk memakainya.</p>`)};
$("btn-endings").onclick=()=>{const got=endings();modal("Koleksi Akhir",Object.values(ENDINGS).map(e=>`<div class="ending ${got.includes(e.id)?"":"locked"}"><b>${got.includes(e.id)?e.title:"Akhir belum ditemukan"}</b><p>${got.includes(e.id)?e.text:"Selesaikan malam dengan pilihan yang berbeda."}</p></div>`).join(""))};
$("opt-notime").onchange=e=>{localStorage.setItem(OPT,e.target.checked?"1":"0");
 toast(e.target.checked?"Tekanan waktu dimatikan. Pembeli akan menunggu.":"Tekanan waktu menyala. Jangan biarkan mereka menunggu.")};
$("btn-new").onclick=()=>{initAudio();start(true)};
$("btn-continue").onclick=()=>{initAudio();start(false)};
/* ---------- suara ---------- */
function initAudio(){if(audioCtx)return;try{audioCtx=new(window.AudioContext||window.webkitAudioContext)()}catch{}}
function rain(){if(!audioCtx||rainNode)return;const len=audioCtx.sampleRate*2,buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*.35;const src=audioCtx.createBufferSource();src.buffer=buf;src.loop=true;
 const f=audioCtx.createBiquadFilter();f.type="lowpass";f.frequency.value=900;const g=audioCtx.createGain();g.gain.value=.05;
 src.connect(f).connect(g).connect(audioCtx.destination);src.start();rainNode={src,g}}
function knock(force=1){if(!sound||!audioCtx)return;const o=audioCtx.createOscillator(),g=audioCtx.createGain();
 o.frequency.value=force>=2?78:95;g.gain.setValueAtTime(.12*force,audioCtx.currentTime);
 g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.22);o.connect(g).connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.25)}
function tick(){if(!sound||!audioCtx)return;const o=audioCtx.createOscillator(),g=audioCtx.createGain();
 o.frequency.value=520;g.gain.setValueAtTime(.05,audioCtx.currentTime);
 g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.05);o.connect(g).connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.06)}
function speak(node){if(!sound||!node.speaker||!window.speechSynthesis)return;if(!["p1","p3","p4","p5"].includes(state.node))return;
 speechSynthesis.cancel();const line=node.text.match(/“([^”]+)”/);if(!line)return;const u=new SpeechSynthesisUtterance(line[1]);u.lang="id-ID";u.rate=.82;u.pitch=state.node==="p5"?1.25:.75;speechSynthesis.speak(u)}
$("btn-sound").onclick=()=>{initAudio();sound=!sound;$("btn-sound").textContent="Suara: "+(sound?"Nyala":"Mati");
 if(sound){audioCtx&&audioCtx.resume();rain();knock()}else{if(rainNode){rainNode.src.stop();rainNode=null}window.speechSynthesis&&speechSynthesis.cancel()}};
$("bg").src=BG_DATA.luar;refreshMenu();
