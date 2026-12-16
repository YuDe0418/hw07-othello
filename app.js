'use strict';
const E=Othello, $=s=>document.querySelector(s), grid=$('#board');
let b,p,over,previous,after,deadline,handle,audio,music=null;
const tune=[220,329.63,440,329.63,246.94,369.99,493.88,369.99,196,293.66,392,293.66,207.65,311.13,415.30,311.13];let beat=0;
function tone(freq,t=.16,volume=.08,kind='sine',delay=0){
 if(!audio||audio.state!=='running')return;
 const at=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
 o.type=kind;o.frequency.value=freq;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+.02);g.gain.exponentialRampToValueAtTime(.0001,at+t);
 o.connect(g).connect(audio.destination);o.start(at);o.stop(at+t+.02)
}
function sfx(pitches){if(music!==null)pitches.forEach((f,i)=>tone(f,.14,.075,'triangle',i*.055))}
function toggleSound(){
 if(music!==null){clearInterval(music);music=null;$('#sound').textContent='音樂與音效：關';$('#sound').setAttribute('aria-pressed','false');return}
 try{audio ||= new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});const note=()=>tone(tune[beat++%tune.length],.53,.045,'sine');music=setInterval(note,375);note();$('#sound').textContent='音樂與音效：開';$('#sound').setAttribute('aria-pressed','true')}catch{$('#sound').textContent='此瀏覽器不支援音訊'}
}
const cells=Array.from({length:64},(_,i)=>{const el=document.createElement('button');el.className='cell';el.type='button';el.addEventListener('click',()=>{if(p!==1||over)return;const f=E.flips(b,i,1);if(f.length)move({i,f})});grid.append(el);return el});
const square=i=>String.fromCharCode(65+i%8)+((i>>3)+1);
function render(message='',detail=''){
 const [black,white]=E.score(b);$('#black').textContent=black;$('#white').textContent=white;$('#meter i').style.width=100*black/(black+white)+'%';
 $('#status').textContent=message||(p===1?'輪到你下棋':'電腦思考中…');
 $('#detail').textContent=detail||(p===1?'點選綠色標記即可落子。':'白棋正在挑選落點。');
 const spots=new Set(!over&&p===1?E.legal(b,1).map(m=>m.i):[]);
 cells.forEach((el,i)=>{
  el.dataset.legal=spots.has(i);el.classList.toggle('last',previous?.i===i);el.setAttribute('aria-label',square(i)+' '+(b[i]===1?'黑棋':b[i]===-1?'白棋':spots.has(i)?'可下':'空格'));el.setAttribute('aria-disabled',String(!spots.has(i)));el.tabIndex=spots.has(i)?0:-1;
  el.replaceChildren();if(b[i]){const d=document.createElement('i');d.className='disc '+(b[i]===1?'black':'white')+(previous?.i===i?' drop':previous?.f.includes(i)?' flip':'');el.append(d)}
 })
}
function stop(message,detail){clearTimeout(handle);over=true;p=0;render(message,detail)}
function result(prefix='對局結束'){const [x,y]=E.score(b);stop(x===y?'平手':x>y?'你贏了！':'電腦獲勝',prefix+'，黑 '+x+'：白 '+y+'。');sfx([330,440,523])}
function move(m){
 const mover=p;b=E.play(b,m,p);previous=m;p=E.turn(b,mover);sfx([mover===1?440:329.63,mover===1?659.25:493.88]);
 if(!p){result();return}
 const passed=p===mover?(mover===1?'白棋無棋可下，黑棋繼續。':'黑棋無棋可下，白棋繼續。'):'';
 render('',(mover===1?'黑棋':'白棋')+'下在 '+square(m.i)+'，翻了 '+m.f.length+' 顆。'+passed);schedule()
}
function schedule(){clearTimeout(handle);if(!over&&p===-1)handle=setTimeout(()=>{if(!over&&p===-1){const m=E.pick(b,p,$('#level').value);if(m)move(m)}},420)}
function tick(){
 if(!deadline||over)return;const n=Math.max(0,Math.ceil((deadline-Date.now())/1000));$('#time').textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');if(n===0)result('時間到')
}
function reset(){clearTimeout(handle);b=E.start();p=1;over=false;previous=null;deadline=Number($('#mode').value)*1000;$('#time').hidden=!deadline;if(deadline)deadline+=Date.now();tick();render()}
$('#again').onclick=reset;$('#mode').onchange=reset;$('#end').onclick=()=>{if(!over)stop('遊戲已結束','按「重新開始」即可開新局。')};$('#sound').onclick=toggleSound;setInterval(tick,250);reset();
