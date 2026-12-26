const $=id=>document.getElementById(id);
const NAMES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const INTERVALS={0:'Perfect unison',1:'Minor 2nd',2:'Major 2nd',3:'Minor 3rd',4:'Major 3rd',
 5:'Perfect 4th',6:'Tritone',7:'Perfect 5th',8:'Minor 6th',9:'Major 6th',10:'Minor 7th',
 11:'Major 7th',12:'Perfect octave'};
let audio=null,current=null,score=0,streak=0,answered=0,locked=false;
function tone(midi,when,dur){if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();
 const t=audio.currentTime+when,osc=audio.createOscillator(),gain=audio.createGain();
 osc.type='sine';osc.frequency.value=440*Math.pow(2,(midi-69)/12);
 gain.gain.setValueAtTime(0.0001,t);gain.gain.exponentialRampToValueAtTime(0.32,t+0.03);
 gain.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+dur+0.05);}
function newQuestion(){const level=$('level').value;
 const maxSemi=level==='easy'?7:12;
 const semis=Math.floor(Math.random()*(maxSemi+1));
 const root=57+Math.floor(Math.random()*13);
 const descending=level==='hard'&&Math.random()<0.4;
 current={root,second:descending?root-semis:root+semis,semis,descending};
 locked=false;
 $('notes').textContent='♪ '+NAMES[root%12]+' → ?';
 const pool=new Set([semis]);
 while(pool.size<4)pool.add(Math.floor(Math.random()*(maxSemi+1)));
 const opts=[...pool].sort(()=>Math.random()-.5);
 $('options').innerHTML=opts.map(s=>'<button class="btn ghost opt" data-s="'+s+'">'+INTERVALS[s]+' <span style="opacity:.65">('+s+' semitones)</span></button>').join('');
 document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(+b.dataset.s,b));
 $('status').className='status';$('status').textContent='Question ready — press Play interval and listen.';}
function answer(s,btn){if(locked||!current)return;locked=true;answered++;
 const correct=s===current.semis;
 document.querySelectorAll('.opt').forEach(b=>{b.disabled=true;
  if(+b.dataset.s===current.semis)b.classList.add('correct');});
 if(correct){score+=10+streak*2;streak++;}
 else{streak=0;btn.classList.add('wrong');}
 $('notes').textContent='♪ '+NAMES[current.root%12]+' → '+NAMES[((current.second%12)+12)%12];
 $('status').className='status '+(correct?'ok':'bad');
 $('status').textContent=(correct?'✓ Correct! ':'✕ Not quite. ')+
  NAMES[current.root%12]+' to '+NAMES[((current.second%12)+12)%12]+' is a '+
  INTERVALS[current.semis]+' ('+current.semis+' semitones'+(current.descending?', descending':'')+').';
 $('score').textContent=score;$('streak').textContent=streak;$('answered').textContent=answered;
 updateAccuracy(correct);}
let correctCount=0;
function updateAccuracy(correct){if(correct)correctCount++;
 $('accuracy').textContent=answered?Math.round(correctCount/answered*100)+'%':'—';}
$('playBtn').onclick=()=>{if(!current)newQuestion();
 tone(current.root,0,0.85);tone(current.second,0.95,1.1);
 $('status').textContent='Playing… first note, then second note. How far apart are they?';};
$('nextBtn').onclick=()=>{newQuestion();$('playBtn').click();};
$('level').onchange=newQuestion;
newQuestion();
