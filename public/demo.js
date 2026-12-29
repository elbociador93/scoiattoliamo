(()=>{
const NUOVI=['banda','eco','tamburo','volley','calcio','miniera','slalom','pesca','cardio','ruba','pignatte','canestro','alveare','centra','lancio','tronco','bowling','forno','memoria','raccolta'];
for(const n of ['pointerdown','keydown'])addEventListener(n,()=>{SUONI.accendi();SUONI.piano(true)});
const $=id=>document.getElementById(id),M=MONDO,T=GIOCHI,D=T.GIOCHI;
let touch=null,k=1,last=0,game=null,id='',playing=false,botClock=0,acc=0;
const players=['Chicco','Pino','Pip','Moka','Nina','Teo','Mirtillo','Rosa','Lampo','Ricky'].map((nome,i)=>({nome,id:'p'+i,on:true,colore:i,cappello:Object.keys(SCOIATTOLO.CAPPELLI)[i%8]}));
function size(){
 const z=Math.min(innerWidth/1280,innerHeight/844);
 $('palco').style.transform='scale('+z+') translate(-50%,-50%)';
 k=Math.min(1.4,Math.max(1,z*devicePixelRatio));$('c').width=1280*k;$('c').height=720*k;M.misura(k)
}
function choose(next){
 id=next;const n=+$('count').value,g=players.slice(0,n),sq=D[id].squadre?[g.filter((_,i)=>!(i%2)),g.filter((_,i)=>i%2)]:null;
 if(!T.disponibili(n).includes(id))return;
 game=T.crea(id,g,sq,+$('speed').value);playing=false;acc=botClock=0;
 if(game.campi)game.metti('p0');
 if(id==='bowling'||id==='lancio')for(const q of game.campi||[game]){q.ordine.sort((a,b)=>(b.p.id==='p0')-(a.p.id==='p0'));q.k=-1;q.prossimo()}
 SUONI.zitta(!!D[id].ritmo);$('stick').hidden=!D[id].leva;$('menu').hidden=true;$('hud').hidden=false;$('intro').hidden=false;
 $('heading').textContent=D[id].nome;
 $('desc').textContent=D[id].regola;
 $('hint').textContent=D[id].comandi.join(' • ');$('play').textContent='Comincia';$('action').textContent='Spazio o tocco';
}
function press(){if(playing)game.giu('p0')}
function release(){if(game)game.su('p0')}
function start(){if(game.finito)choose(id);playing=true;$('intro').hidden=true}
$('play').onclick=start;$('back').onclick=()=>{SUONI.zitta(false);playing=false;game=null;$('menu').hidden=false;$('intro').hidden=$('hud').hidden=true};
$('action').onpointerdown=e=>{e.preventDefault();if(touch!==null||e.button!==0)return;touch=e.pointerId;e.currentTarget.setPointerCapture(touch);press()};
for(const s of ['pointerup','pointercancel','lostpointercapture'])$('action')['on'+s]=e=>{if(e.pointerId===touch){touch=null;release()}};
addEventListener('blur',()=>{touch=null;release()});
addEventListener('keydown',e=>{if(e.code==='Escape')$('back').click();if(e.code==='Space'&&game){e.preventDefault();if(!e.repeat){if(playing)press();else start()}}});
addEventListener('keyup',e=>{if(e.code==='Space')release()});
for(const b of $('lati').children)b.onpointerdown=e=>{e.preventDefault();if(playing)game.giu('p0',+b.dataset.l)};
addEventListener('keydown',e=>{const l=e.code==='ArrowLeft'?-1:e.code==='ArrowRight'?1:0;if(l&&playing){e.preventDefault();if(!e.repeat)game.giu('p0',l)}});
// Rotella e frecce per i giochi con la leva
const tasti=new Set(),DIR={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]};
function leva(x,y){if(game&&game.leva)game.leva('p0',x,y);$('stick').firstChild.style.transform=`translate(${x*56}%,${y*56}%)`}
function daTasti(){let x=0,y=0;for(const t of tasti){x+=DIR[t][0];y+=DIR[t][1]}const m=Math.hypot(x,y)||1;leva(x/m,y/m)}
addEventListener('keydown',e=>{if(DIR[e.code]&&game&&game.leva){e.preventDefault();tasti.add(e.code);daTasti()}});
addEventListener('keyup',e=>{if(tasti.delete(e.code))daTasti()});addEventListener('blur',()=>{tasti.clear();leva(0,0)});
{let id=null;const s=$('stick'),m=e=>{const q=s.getBoundingClientRect(),r=q.width/2;let x=(e.clientX-q.left-r)/r*1.3,y=(e.clientY-q.top-r)/r*1.3;const k=Math.max(1,Math.hypot(x,y));leva(x/k,y/k)};
 s.onpointerdown=e=>{e.preventDefault();id=e.pointerId;s.setPointerCapture(id);m(e)};s.onpointermove=e=>{if(e.pointerId===id)m(e)};for(const n of ['pointerup','pointercancel','lostpointercapture'])s['on'+n]=e=>{if(e.pointerId===id){id=null;leva(0,0)}}}
// Nei giochi di ritmo i giocatori automatici mirano a un istante preciso, con un piccolo errore ciascuno
const errore=k=>(Math.random()+Math.random()+Math.random()-1.5)*k;
function botRitmo(){
 for(const o of game.om.values()){
   const pid=o.p.id;if(pid==='p0')continue;const mano=.13+o.p.colore%4*.05;
   if(id==='banda'){if(!game.note)continue;const v=game.bps(game.t);
     if(o.doppio){if(!o.due)o.due=game.t+.17;if(game.t>=o.due){o.due=0;game.giu(pid);game.su(pid)}continue}
     if(o.lungo)continue;const q=game.note.find(q=>!o.fatte.has(q)&&q!==o.salta);if(!q)continue;
     if(!o.piano||o.piano.q!==q)o.piano={q,s:.045+errore(mano*1.3),no:q.t==='a'?Math.random()>.08:Math.random()<.05};
     if((game.b-q.b)/v>=o.piano.s){if(o.piano.no)o.salta=q;else{game.giu(pid);if(q.t!=='l')game.su(pid)}}
   }else if(id==='eco'){if(game.fase!=='ripeti')continue;if(o.turno!==game.turno){o.turno=game.turno;o.piani=game.colpi.filter(()=>Math.random()>.03+game.turno*.03).map(c=>c*game.ott+.045+errore(mano*1.2))}
     if(o.piani.length&&game.f>=o.piani[0]){o.piani.shift();game.giu(pid)}
   }else if(o.vivo){const k=game.battiti.findIndex((b,j)=>j>(o.kb??-1)&&b.t>game.t-.3);if(k<0)continue;if(!o.piano||o.piano.k!==k)o.piano={k,s:.045+errore(mano*1.05+k*.003),no:game.battiti[k].pausa&&Math.random()>.12};
     if(game.t>=game.battiti[k].t+o.piano.s){o.kb=k;if(!o.piano.no)game.giu(pid)}}
 }
}
function catalogo(){
 const n=+$('count').value,validi=T.disponibili(n);
 $('catalog').replaceChildren();
 $('summary').textContent=validi.length+' prove · '+(n%2?'Sei Chicco, quello rosso. Calcio e volley si giocano in numero pari.':'Sei Chicco, lo scoiattolo rosso. Gli altri giocano in automatico.');
 for(const key of [...validi].sort((a,b)=>NUOVI.includes(b)-NUOVI.includes(a))){const d=D[key];
 const b=document.createElement('button');b.textContent=d.nome;b.onclick=()=>choose(key);$('catalog').appendChild(b);
}
}
$('count').onchange=catalogo;catalogo();
function bots(dt){
 if(D[id].ritmo)return botRitmo();
 game.bc=(game.bc||0)-dt;if(game.bc>0)return;game.bc=.115;
 if(id==='lancio'){
   const pid=game.chi;
   if(!pid||pid==='p0')return;
   if(game.fase==='pronti'&&game.f>.38)game.giu(pid);
   else if(game.fase==='carica'&&game.f>.5+game.ora.i*.026)game.su(pid);
   else if(game.fase==='vola'&&game.v.vy < -2&&game.v.y<3.6&&Math.random()<.16){game.giu(pid);game.su(pid)}
   return;
 }
 if(id==='bowling'){
   const pid=game.chi;if(!pid||pid==='p0')return;
   if(game.fase==='pronti'&&game.f>1&&Math.abs(game.ang+game.curva*.05)<.05)game.giu(pid);
   else if(game.fase==='carica'&&game.f>.5+Math.random())game.su(pid);
   else if(game.fase==='rotola'&&game.gas&&game.palla.z<-6&&Math.abs(game.palla.x)>.7&&Math.random()<.5)game.giu(pid,-Math.sign(game.palla.x));
   return;
 }
 for(const o of game.om.values()){
   const pid=o.p.id;if(pid==='p0')continue;
   const rand=Math.random(),f=game.phase,t=game.t;
   if(id==='ruba'){const r=[...game.ori].sort((a,b)=>Math.abs(a.x-o.x)-Math.abs(b.x-o.x))[0],su=game.rami.some(([x,y,w])=>y>o.y+1&&y<o.y+3.2&&Math.abs(o.x+o.dir-x)<w+.4);if(o.oro>=0?rand<.1:r.y>o.y+1?(su&&rand<.3)||rand<.02:rand<.04)game.giu(pid);continue}
   if(id==='alveare'){const p=game.porta;if(!o.vivo)continue;if(!p){game.leva(pid,Math.cos(t+o.p.colore)*.4,Math.sin(t+o.p.colore)*.4);continue}
     const q=[...game.om.values()].filter(x=>x!==o&&x.vivo).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y))[0];if(!q)continue;
     const d=o===p?Math.hypot(q.x-o.x,q.y-o.y):Math.hypot(p.x-o.x,p.y-o.y),lato=Math.sin(t*.7+o.p.colore*2)*.9,a=o===p?Math.atan2(q.y-o.y,q.x-o.x):Math.atan2((o.y-p.y)/d-o.y/game.R*1.25,(o.x-p.x)/d-o.x/game.R*1.25)+lato;
     game.leva(pid,Math.cos(a)*.95,Math.sin(a)*.95);if(o.aria===1&&(o===p?d<190&&rand<.12:d<120&&rand<.16))game.giu(pid);continue}
   if(id==='cardio'||id==='miniera'){const cor=id==='cardio',v=cor?game.vel:o.v,q=game.cose.find(q=>q.t!=='ghianda'&&(cor?q.d-game.S-o.x:q.d-o.S)>.5);if(!q)continue;const s=(cor?q.d-game.S-o.x:q.d-o.S)/v,sbaglia=(q.i*7+o.i*13)%9<2;if(sbaglia&&q.t==='alto')continue;if(q.t==='alto'?(!o.salti&&s<.62)||(o.salti===1&&o.vy<2&&s<.42):!o.salti&&s<.36-(sbaglia?.2:0))game.giu(pid);continue}
   if(id==='slalom'){const q=game.cose.find(q=>q.t==='ghianda'&&q.d-game.S>-.4);if(q){const l=(q.i*5+o.i*11)%7<1?-q.l:q.l;l>0?game.giu(pid):game.su(pid)}continue}
   if(id==='centra'){const m=game.mira,dx=m.x-o.x,dy=m.y-.75-o.y,lungo=dx>14;
     if(o.st==='mira'){if(o.a>(lungo?.72:.62)&&o.a<(lungo?1:1.15)&&rand<.55)game.giu(pid)}
     else if(o.st==='carica'){const k=Math.cos(o.a),q=2*k*k*(dx*Math.tan(o.a)-dy),v=q>0?Math.sqrt(15*dx*dx/q):18;if(o.forza>=Math.min(.96,(v-6.5)/11.5)-(o.i%3)*.03&&o.f<1.05||o.f>1.7)game.su(pid)}
     else if(o.gas&&o.vy<-1&&dx>1&&dx<9&&o.y<m.y+.3&&rand<.4)game.giu(pid);continue}
   if(id==='canestro'){const c=game.ceste[o.gr],dx=c.x-o.x,dy=c.y+.6-o.y;
     if(o.st==='mira'){if((dx>0?o.a>.8&&o.a<1.2:o.a>1.95&&o.a<2.4)&&rand<.5)game.giu(pid)}
     else if(o.st==='carica'){const k=Math.cos(o.a),q=2*k*k*(dx*Math.tan(o.a)-dy),v=q>0?Math.sqrt(15*dx*dx/q):17;if(o.forza>=Math.min(.97,(v-6.5)/11.5)-(o.i%4)*.05&&o.f<1.1||o.f>1.6)game.su(pid)}
     else if(o.vy<-1.5&&o.y<c.y+.8&&Math.abs(dx)>1&&dx*o.vx>0&&rand<.4)game.giu(pid);continue}
   if(id==='pignatte'){if(o.st==='mira'){if((o.x<-6?o.a>.6&&o.a<1.25:o.x>6?o.a>1.9&&o.a<2.55:o.a>.75&&o.a<2.4)&&rand<.35)game.giu(pid)}else if(o.st==='carica'){if(o.forza>.55+(o.i%3)*.1&&rand<.5)game.su(pid)}else if(o.gas&&o.vy<-1&&rand<.1)game.giu(pid);continue}
   if(id==='calcio'||id==='tronco'){
     if(id==='tronco'){const q=[...game.om.values()].filter(q=>q!==o&&q.vivo).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y))[0];if(q&&rand<.5){const m=Math.sin(t*.8+o.p.colore*2)>0;o.a=m?Math.atan2(q.y-o.y,q.x-o.x):Math.atan2(-o.y,-o.x)+Math.sin(t+o.p.colore)*.8;o.tieni=true;if(o.aria===1&&Math.hypot(q.x-o.x,q.y-o.y)<115&&rand<.2)game.giu(pid);continue}}
     if(id==='calcio'){const b=game.palla,av=o.s?-1:1,porta=av>0?game.x1:game.x0,sq=[...game.om.values()].filter(q=>q.s===o.s).sort((a,c)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(c.x-b.x,c.y-b.y)),k=sq.indexOf(o),d=Math.hypot(b.x-o.x,b.y-o.y),dg=Math.atan2(395-b.y,porta-b.x);
       let tx,ty;if(k<2){tx=b.x-Math.cos(dg)*50;ty=b.y-Math.sin(dg)*50;if((b.x-o.x)*av>8){tx=b.x+Math.cos(dg)*40;ty=b.y+Math.sin(dg)*40}else if(Math.abs(b.y-o.y)<60)ty+=b.y>o.y?-70:70}else{const io=av>0?game.x0:game.x1;tx=io+(b.x-io)*(.25+.13*k);ty=395+(b.y-395)*.5+(k%2?1:-1)*70*game.K}
       const a=Math.atan2(ty-o.y,tx-o.x)+(rand-.5)*.7,m=Math.hypot(tx-o.x,ty-o.y)<25?0:.85;game.leva(pid,Math.cos(a)*m,Math.sin(a)*m);if(d<120&&(b.x-o.x)*av>10&&rand<.12)game.giu(pid);continue}
     const x=id==='calcio'?game.palla.x:0,y=id==='calcio'?game.palla.y:0;
     o.a=Math.atan2(y-o.y,x-o.x)+Math.sin(t*2+o.p.colore*3)*.84;
     o.tieni=rand>.27;if(id==='tronco'&&o.vivo&&o.aria===1&&rand<.3&&[...game.om.values()].some(q=>q!==o&&q.vivo&&Math.hypot(q.x-o.x,q.y-o.y)<120))game.giu(pid)
     continue;
   }
   if(id==='orso'){if(game.stato==='dorme'||rand<.085)game.giu(pid);else game.su(pid);continue}
   if(id==='memoria'){if(o.sbaglio!==game.turno){o.sbaglio=game.turno;o.meta=o.n+(rand<.13?1:rand>.88?-1:0)}if(game.fase==='ripeti'&&o.tocchi<o.meta&&rand<.42)game.giu(pid);continue}
   if(id==='volley'){
     const mie=game.palle.filter(b=>b.viva&&(b.tx<0)===(o.s===0)).sort((a,b)=>a.arrivo-b.arrivo),comp=[...game.om.values()].filter(q=>q.s===o.s),b=mie.find(b=>comp.every(q=>q===o||Math.hypot(q.x-b.tx,q.z-b.tz)>=Math.hypot(o.x-b.tx,o.z-b.tz)))||null,ka=comp.indexOf(o);
     if(o.quando&&game.t-o.quando<.45&&!o.doppia&&o.vuole){if(rand<.6)game.giu(pid);continue}
     const [tx,tz]=b?[b.tx,b.tz]:o.casa||(o.casa=[o.x,o.z]),dx=tx-o.x,dz=tz-o.z,d=Math.hypot(dx,dz),vicino=b&&b.y<3&&Math.hypot(b.x-o.x,b.z-o.z)<1.9;
     if(vicino&&b.vy<0&&rand<.62){const a=(o.s?Math.PI:0)+(Math.random()-.5)*1.3;game.leva(pid,Math.cos(a),Math.sin(a));o.vuole=Math.abs(o.x)>game.X*.45||rand<.12;game.giu(pid)}
     else game.leva(pid,d<.35?0:dx/d*.95,d<.35?0:dz/d*.95);continue}
   let hold=false,tap=false;
   switch(id){
     case 'raccolta':tap=f>1.4&&(!game.ape||rand<.03)&&rand<.55;break;
     case 'razzo':case 'equilibrio':hold=o.val+o.v*.28<o.target+(rand-.5)*.49;break;
     case 'sprint':tap=o.val<.75&&rand<.45;break;
     case 'mira':tap=Math.abs(o.val-o.target)<.16&&rand<.65;break;
     case 'pesca':if(o.tp!==game.turn){o.tp=game.turn;o.rit=.14+Math.random()*.42;o.sbaglia=Math.random()<.12}hold=f<(o.sbaglia?.7:game.signal+o.rit);break;
     case 'forno':hold=o.val<o.target+(rand-.45)*.12;break;
     case 'lampi':tap=f>game.signal&&rand<.36;break;
   }
   if(hold||tap)game.giu(pid);if(!hold)game.su(pid);
 }
}
function step(now){
 const dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;
 M.inizio(k);
 if(!game)SCENE.ingresso([],now/1000);
 else{
   if(playing){
     acc+=dt;while(acc>=1/60&&!game.finito){const tutto=game;for(const q of tutto.parti?tutto.parti():[tutto]){game=q;bots(1/60)}game=tutto;game.passo(1/60);acc-=1/60}
     for(const [n,x] of game.eventi.splice(0))n==='puzza'?SUONI.puzzetta(x.colore):n==='ritmo'?SUONI.battuta(x):SUONI.fx(n);
     const info=T.comando(id,game,'p0'),action=$('action');
     if(action.textContent!==info.testo)action.textContent=info.testo;
     action.hidden=!!info.doppio;$('lati').hidden=!info.doppio;$('stick').hidden=!info.leva;
     action.style.background=({via:'#95f798',stop:'#ff936f',attesa:'#dde1cf'})[info.stato]||'#ffcb41';
     if($('hint').textContent!==info.sub)$('hint').textContent=info.sub;
     if(game.finito){
       playing=false;const rank=game.classifica();$('intro').hidden=false;
       $('heading').textContent=rank.length===1?'Pareggio':rank[0].includes('p0')?'Hai vinto!':'Vince '+rank[0].map(x=>players[+x.slice(1)].nome).join(', ');
       $('desc').textContent=game.gol?'Rossi '+game.gol[0]+' – '+game.gol[1]+' Blu':rank.map((a,i)=>(i+1)+'° '+a.map(x=>players[+x.slice(1)].nome).join(' / ')).join('  ·  ');
       $('play').textContent='Rigioca';
     }
   }
   SCENE.gioco(id,game,playing?dt:0);
 }
 M.fine();requestAnimationFrame(step);
}
try{M.avvia($('c3'),$('c'));size();addEventListener('resize',size);step(0)}
catch(e){$('error').textContent='Apri il file in un browser con WebGL 2. '+e.message;throw e}
})();
