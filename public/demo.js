(()=>{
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
 if(id==='lancio'){game.ordine.sort((a,b)=>a.i-b.i);game.k=-1;game.prossimo()}
 $('menu').hidden=true;$('hud').hidden=false;$('intro').hidden=false;
 $('heading').textContent=D[id].nome;
 $('desc').textContent=D[id].regola;
 $('hint').textContent=D[id].comandi.join(' • ');$('play').textContent='Comincia';$('action').textContent='Spazio o tocco';
}
function press(){if(playing)game.giu('p0')}
function release(){if(game)game.su('p0')}
function start(){if(game.finito)choose(id);playing=true;$('intro').hidden=true}
$('play').onclick=start;$('back').onclick=()=>{playing=false;game=null;$('menu').hidden=false;$('intro').hidden=$('hud').hidden=true};
$('action').onpointerdown=e=>{e.preventDefault();if(touch!==null||e.button!==0)return;touch=e.pointerId;e.currentTarget.setPointerCapture(touch);press()};
for(const s of ['pointerup','pointercancel','lostpointercapture'])$('action')['on'+s]=e=>{if(e.pointerId===touch){touch=null;release()}};
addEventListener('blur',()=>{touch=null;release()});
addEventListener('keydown',e=>{if(e.code==='Escape')$('back').click();if(e.code==='Space'&&game){e.preventDefault();if(!e.repeat){if(playing)press();else start()}}});
addEventListener('keyup',e=>{if(e.code==='Space')release()});
function catalogo(){
 const n=+$('count').value,validi=T.disponibili(n);
 $('catalog').replaceChildren();
 $('summary').textContent=validi.length+' prove · '+(n>6?'Sei Chicco. Calcio e volley esclusi oltre 6 giocatori':'Sei Chicco, lo scoiattolo rosso. Gli altri giocano in automatico.');
 for(const key of validi){const d=D[key];
 const b=document.createElement('button');b.textContent=d.nome;b.onclick=()=>choose(key);$('catalog').appendChild(b);
}
}
$('count').onchange=catalogo;catalogo();
function bots(dt){
 botClock-=dt;if(botClock>0)return;botClock=.115;
 if(id==='lancio'){
   const pid=game.chi;
   if(!pid||pid==='p0')return;
   if(game.fase==='pronti'&&game.f>.38)game.giu(pid);
   else if(game.fase==='carica'&&game.f>.5+game.ora.i*.026)game.su(pid);
   else if(game.fase==='vola'&&game.v.vy < -2&&game.v.y<3.6&&Math.random()<.16){game.giu(pid);game.su(pid)}
   return;
 }
 for(const o of game.om.values()){
   const pid=o.p.id;if(pid==='p0')continue;
   const rand=Math.random(),f=game.phase,t=game.t;
   if(id==='calcio'||id==='tronco'){
     const x=id==='calcio'?game.palla.x:0,y=id==='calcio'?game.palla.y:0;
     o.a=Math.atan2(y-o.y,x-o.x)+Math.sin(t*2+o.p.colore*3)*.84;
     o.tieni=rand>.27;if(id==='tronco'&&o.aria===1&&rand<.09){o.puzza=true;o.aria=0}
     continue;
   }
   if(id==='orso'){if(game.stato==='dorme'||rand<.085)game.giu(pid);else game.su(pid);continue}
   if(id==='volley'){if(o===game.dest&&game.volo-game.f<.41&&rand<.35)game.giu(pid);continue}
   let hold=false,tap=false;
   switch(id){
     case 'ostacoli':tap=f>1.05&&f<1.38&&rand<.66;break;
     case 'raccolta':tap=f>1.42&&!game.ape&&rand<.49;break;
     case 'razzo':case 'equilibrio':hold=o.val+o.v*.28<o.target+(rand-.5)*.49;break;
     case 'slalom':hold=game.side===1?rand>.2:rand<.2;break;
     case 'sprint':tap=o.val<.75&&rand<.45;break;
     case 'mira':tap=Math.abs(o.val-o.target)<.16&&rand<.65;break;
     case 'ritmo':tap=f>.69&&rand<.4;break;
     case 'memoria':tap=f>3.5&&o.tries<game.numero&&rand<.27;break;
     case 'pesca':hold=f<game.signal+o.i*.083;break;
     case 'forno':hold=o.val<o.target+(rand-.45)*.26;break;
     case 'miniera':tap=o.val<o.target-.04&&rand<.64;break;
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
     acc+=dt;while(acc>=1/60&&!game.finito){bots(1/60);game.passo(1/60);acc-=1/60}
     game.eventi.length=0;
     const info=T.comando(id,game,'p0'),action=$('action');
     if(action.textContent!==info.testo)action.textContent=info.testo;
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
