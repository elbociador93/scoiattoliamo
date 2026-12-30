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
function catalogo(){
 const n=+$('count').value,validi=T.disponibili(n);
 $('catalog').replaceChildren();
 $('summary').textContent=validi.length+' prove · '+(n%2?'Sei Chicco, quello rosso. Calcio e volley si giocano in numero pari.':'Sei Chicco, lo scoiattolo rosso. Gli altri giocano in automatico.');
 for(const key of [...validi].sort((a,b)=>NUOVI.includes(b)-NUOVI.includes(a))){const d=D[key];
 const b=document.createElement('button');b.textContent=d.nome;b.onclick=()=>choose(key);$('catalog').appendChild(b);
}
}
$('count').onchange=catalogo;catalogo();
function bots(dt){BOTS(id,game,dt,'p0')}
function step(now){
 const dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;
 M.inizio(k);
 if(!game)SCENE.ingresso([],now/1000);
 else{
   if(playing){
     acc+=dt;while(acc>=1/60&&!game.finito){bots(1/60);game.passo(1/60);acc-=1/60}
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
