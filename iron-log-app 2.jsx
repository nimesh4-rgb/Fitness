import { useState, useEffect, useRef } from "react";

// ─── PLATE MATH ───────────────────────────────────────────────────────────────
// Bar: 20kg Olympic. Plates: 2×20, 2×15, 2×10, 4×5
// Valid barbell loads: 20,30,40,50,60,70,80,90,100,110,120kg
// Program uses 10kg jumps only on barbell exercises

// ─── WORKOUT DATA ─────────────────────────────────────────────────────────────
const WEEKS = [
  { week:1, month:1, phase:'Re-foundation',
    note:'Back to basics. Form over load. Relearn every movement pattern before adding weight.',
    days:[
      { id:'A', label:'Chest & Triceps', exercises:[
        { name:'Barbell Bench Press',    sets:3, reps:'8',  load:'50kg',         tip:'Relearn the groove. 3 sec descent, pause at chest.' },
        { name:'Dumbbell Incline Press', sets:3, reps:'10', load:'2×15kg DBs',   tip:'Slow eccentric, 3 sec down. Feel the chest stretch.' },
        { name:'Dumbbell Flyes',         sets:3, reps:'12', load:'2×10kg DBs',   tip:'Wide arc — feel the stretch at the bottom.' },
        { name:'DB Overhead Tricep Ext', sets:3, reps:'12', load:'1×15kg DB',    tip:'Keep elbows pointing forward, not flaring out.' },
      ]},
      { id:'B', label:'Back & Biceps', exercises:[
        { name:'Deadlift',               sets:3, reps:'6',  load:'80kg',         tip:'~85% effort. Focus on bracing and bar path.' },
        { name:'Barbell Bent-Over Row',  sets:3, reps:'8',  load:'50kg',         tip:'Hinge at hip 45°. Pull bar to lower ribcage.' },
        { name:'DB Single-Arm Row',      sets:3, reps:'10', load:'20kg DB/side', tip:'Full stretch at bottom, full pull at top.' },
        { name:'DB Hammer Curl',         sets:3, reps:'12', load:'2×12kg DBs',   tip:'Neutral grip. Squeeze hard at the top.' },
        { name:'DB Bicep Curl',          sets:3, reps:'12', load:'2×10kg DBs',   tip:'Supinate wrist as you curl. No swinging.' },
      ]},
      { id:'C', label:'Legs', exercises:[
        { name:'Barbell Squat',          sets:3, reps:'8',  load:'50kg',         tip:'Hip crease below knee. Chest up, brace hard.' },
        { name:'Romanian Deadlift',      sets:3, reps:'10', load:'60kg',         tip:'Soft knee, push hips back. Feel hamstring load.' },
        { name:'DB Goblet Squat',        sets:3, reps:'12', load:'20kg DB',      tip:'Elbows inside knees. Tall chest throughout.' },
        { name:'DB Lunge (each leg)',    sets:3, reps:'10', load:'2×12kg DBs',   tip:'Rear knee to 2cm from floor. Stay upright.' },
      ]},
    ]
  },
  { week:2, month:1, phase:'Re-foundation',
    note:'+10kg on all main barbell lifts. Body is adapting — push a little harder this week.',
    days:[
      { id:'A', label:'Chest & Triceps', exercises:[
        { name:'Barbell Bench Press',    sets:3, reps:'8',  load:'60kg',         tip:'+10kg from Week 1. Same tempo — control it.' },
        { name:'Dumbbell Incline Press', sets:3, reps:'10', load:'2×17.5kg DBs', tip:'Push through the full range.' },
        { name:'Dumbbell Flyes',         sets:3, reps:'12', load:'2×12kg DBs',   tip:'' },
        { name:'DB Overhead Tricep Ext', sets:3, reps:'12', load:'1×17.5kg DB',  tip:'' },
      ]},
      { id:'B', label:'Back & Biceps', exercises:[
        { name:'Deadlift',               sets:3, reps:'6',  load:'90kg',         tip:'+10kg. Brace harder. No rushing the setup.' },
        { name:'Barbell Bent-Over Row',  sets:3, reps:'8',  load:'60kg',         tip:'+10kg. Keep hips locked.' },
        { name:'DB Single-Arm Row',      sets:3, reps:'10', load:'22.5kg DB/side',tip:'' },
        { name:'DB Hammer Curl',         sets:3, reps:'12', load:'2×14kg DBs',   tip:'' },
        { name:'DB Bicep Curl',          sets:3, reps:'12', load:'2×12kg DBs',   tip:'' },
      ]},
      { id:'C', label:'Legs', exercises:[
        { name:'Barbell Squat',          sets:3, reps:'8',  load:'60kg',         tip:"+10kg. Same depth — don't sacrifice form." },
        { name:'Romanian Deadlift',      sets:3, reps:'10', load:'70kg',         tip:'+10kg. Slow and controlled.' },
        { name:'DB Goblet Squat',        sets:3, reps:'12', load:'22.5kg DB',    tip:'' },
        { name:'DB Lunge (each leg)',    sets:3, reps:'10', load:'2×14kg DBs',   tip:'' },
      ]},
    ]
  },
  { week:3, month:1, phase:'Re-foundation',
    note:'4 sets this week. Volume is the driver. Load stays the same — you are building capacity.',
    days:[
      { id:'A', label:'Chest & Triceps', exercises:[
        { name:'Barbell Bench Press',    sets:4, reps:'6',  load:'60kg',         tip:'4 sets of 6 — more total volume. Stay tight.' },
        { name:'Dumbbell Incline Press', sets:4, reps:'8',  load:'2×20kg DBs',   tip:'Heavier DBs, fewer reps. Control descent.' },
        { name:'Dumbbell Flyes',         sets:3, reps:'12', load:'2×12kg DBs',   tip:'' },
        { name:'DB Overhead Tricep Ext', sets:3, reps:'10', load:'1×20kg DB',    tip:'' },
      ]},
      { id:'B', label:'Back & Biceps', exercises:[
        { name:'Deadlift',               sets:4, reps:'5',  load:'90kg',         tip:'4 heavy sets. Brace every single rep.' },
        { name:'Barbell Bent-Over Row',  sets:4, reps:'6',  load:'60kg',         tip:'4 sets. Retract scapula at top.' },
        { name:'DB Single-Arm Row',      sets:3, reps:'10', load:'25kg DB/side', tip:'' },
        { name:'DB Hammer Curl',         sets:3, reps:'10', load:'2×15kg DBs',   tip:'' },
        { name:'DB Bicep Curl',          sets:3, reps:'10', load:'2×12kg DBs',   tip:'' },
      ]},
      { id:'C', label:'Legs', exercises:[
        { name:'Barbell Squat',          sets:4, reps:'6',  load:'60kg',         tip:'4 work sets. Brace and breathe between reps.' },
        { name:'Romanian Deadlift',      sets:3, reps:'8',  load:'70kg',         tip:'Less reps, heavier load. Controlled.' },
        { name:'DB Goblet Squat',        sets:3, reps:'10', load:'25kg DB',      tip:'' },
        { name:'DB Lunge (each leg)',    sets:3, reps:'10', load:'2×15kg DBs',   tip:'' },
      ]},
    ]
  },
  { week:4, month:1, phase:'Re-foundation',
    note:'DELOAD — Drop volume by ~40%. Keep the same loads. Mandatory recovery — not optional.',
    days:[
      { id:'A', label:'Chest & Triceps', exercises:[
        { name:'Barbell Bench Press',    sets:2, reps:'5',  load:'60kg',         tip:'Same load, half the volume. Feel the speed.' },
        { name:'Dumbbell Incline Press', sets:2, reps:'8',  load:'2×17.5kg DBs', tip:'' },
        { name:'Dumbbell Flyes',         sets:2, reps:'12', load:'2×12kg DBs',   tip:'' },
        { name:'DB Overhead Tricep Ext', sets:2, reps:'12', load:'1×17.5kg DB',  tip:'' },
      ]},
      { id:'B', label:'Back & Biceps', exercises:[
        { name:'Deadlift',               sets:2, reps:'4',  load:'80kg',         tip:'Deload — lighter, focus on perfect technique.' },
        { name:'Barbell Bent-Over Row',  sets:2, reps:'6',  load:'60kg',         tip:'' },
        { name:'DB Single-Arm Row',      sets:2, reps:'10', load:'22.5kg DB/side',tip:'' },
        { name:'DB Hammer Curl',         sets:2, reps:'12', load:'2×14kg DBs',   tip:'' },
        { name:'DB Bicep Curl',          sets:2, reps:'12', load:'2×12kg DBs',   tip:'' },
      ]},
      { id:'C', label:'Legs', exercises:[
        { name:'Barbell Squat',          sets:2, reps:'5',  load:'50kg',         tip:'Easy week. Active recovery. Stay mobile.' },
        { name:'Romanian Deadlift',      sets:2, reps:'8',  load:'60kg',         tip:'' },
        { name:'DB Goblet Squat',        sets:2, reps:'10', load:'22.5kg DB',    tip:'' },
        { name:'DB Lunge (each leg)',    sets:2, reps:'10', load:'2×12kg DBs',   tip:'' },
      ]},
    ]
  },
  { week:5, month:2, phase:'Strength Build',
    note:'Month 2 starts. Lower reps, heavier loads. You are now building max strength. Push hard.',
    days:[
      { id:'A', label:'Chest & Triceps', exercises:[
        { name:'Barbell Bench Press',    sets:4, reps:'5',  load:'70kg',         tip:'+10kg into Month 2. Control the descent.' },
        { name:'Dumbbell Incline Press', sets:4, reps:'8',  load:'2×22.5kg DBs', tip:'' },
        { name:'Dumbbell Flyes',         sets:3, reps:'10', load:'2×14kg DBs',   tip:'' },
        { name:'Close-Grip DB Press',    sets:3, reps:'10', load:'2×20kg DBs',   tip:'Elbows tight to ribs. Tricep focus.' },
      ]},
      { id:'B', label:'Back & Biceps', exercises:[
        { name:'Deadlift',               sets:4, reps:'4',  load:'100kg',        tip:'+10kg. Approaching your max. Brace like your life depends on it.' },
        { name:'Barbell Bent-Over Row',  sets:4, reps:'5',  load:'70kg',         tip:'+10kg. Powerful pull, controlled lower.' },
        { name:'DB Single-Arm Row',      sets:3, reps:'8',  load:'27.5kg DB/side',tip:'' },
        { name:'DB Hammer Curl',         sets:3, reps:'10', load:'2×17.5kg DBs', tip:'' },
        { name:'DB Bicep Curl',          sets:3, reps:'10', load:'2×15kg DBs',   tip:'' },
      ]},
      { id:'C', label:'Legs', exercises:[
        { name:'Barbell Squat',          sets:4, reps:'5',  load:'70kg',         tip:'+10kg. 5x5 territory — stay tight every rep.' },
        { name:'Romanian Deadlift',      sets:4, reps:'8',  load:'80kg',         tip:'+10kg. Hamstrings should be loaded hard.' },
        { name:'DB Goblet Squat',        sets:3, reps:'10', load:'27.5kg DB',    tip:'' },
        { name:'DB Bulgarian Split Squat',sets:3,reps:'8',  load:'2×15kg DBs',   tip:'Rear foot on bench. Knee tracks over toes.' },
      ]},
    ]
  },
  { week:6, month:2, phase:'Strength Build',
    note:'Peak volume week. Heaviest loads so far. You should feel strong — trust the process.',
    days:[
      { id:'A', label:'Chest & Triceps', exercises:[
        { name:'Barbell Bench Press',    sets:4, reps:'5',  load:'70kg',         tip:'Same load as W5 but 4 sets — more total work.' },
        { name:'Dumbbell Incline Press', sets:4, reps:'8',  load:'2×25kg DBs',   tip:'Heavier DBs. Stay controlled.' },
        { name:'Dumbbell Flyes',         sets:3, reps:'10', load:'2×15kg DBs',   tip:'' },
        { name:'Close-Grip DB Press',    sets:3, reps:'10', load:'2×22.5kg DBs', tip:'' },
      ]},
      { id:'B', label:'Back & Biceps', exercises:[
        { name:'Deadlift',               sets:4, reps:'3',  load:'100kg',        tip:'Heavy triples. Max effort each set. Rest 3 min between.' },
        { name:'Barbell Bent-Over Row',  sets:4, reps:'5',  load:'70kg',         tip:'4 heavy sets. No momentum.' },
        { name:'DB Single-Arm Row',      sets:3, reps:'8',  load:'30kg DB/side', tip:'' },
        { name:'DB Hammer Curl',         sets:3, reps:'10', load:'2×20kg DBs',   tip:'' },
        { name:'DB Bicep Curl',          sets:3, reps:'10', load:'2×17.5kg DBs', tip:'' },
      ]},
      { id:'C', label:'Legs', exercises:[
        { name:'Barbell Squat',          sets:4, reps:'5',  load:'70kg',         tip:'4 sets of 5. Depth and bracing non-negotiable.' },
        { name:'Romanian Deadlift',      sets:4, reps:'8',  load:'80kg',         tip:'Slow and loaded. Hamstrings first.' },
        { name:'DB Goblet Squat',        sets:3, reps:'10', load:'30kg DB',      tip:'' },
        { name:'DB Bulgarian Split Squat',sets:3,reps:'8',  load:'2×17.5kg DBs', tip:'' },
      ]},
    ]
  },
  { week:7, month:2, phase:'Strength Build',
    note:'PR week. Loads jump to new territory. Push beyond previous bests — new PRs incoming.',
    days:[
      { id:'A', label:'Chest & Triceps', exercises:[
        { name:'Barbell Bench Press',    sets:3, reps:'4-5', load:'80kg',        tip:'New PR territory. Stay tight. Get a spot if available.' },
        { name:'Dumbbell Incline Press', sets:4, reps:'6',   load:'2×27.5kg DBs',tip:'Heavier and fewer reps — max effort.' },
        { name:'Dumbbell Flyes',         sets:3, reps:'10',  load:'2×15kg DBs',  tip:'' },
        { name:'Close-Grip DB Press',    sets:3, reps:'8',   load:'2×25kg DBs',  tip:'' },
      ]},
      { id:'B', label:'Back & Biceps', exercises:[
        { name:'Deadlift',               sets:3, reps:'3',   load:'110kg',       tip:'+10kg above W5/6. New PR — max brace, perfect pull.' },
        { name:'Barbell Bent-Over Row',  sets:3, reps:'5',   load:'80kg',        tip:'+10kg. Powerful and controlled.' },
        { name:'DB Single-Arm Row',      sets:3, reps:'8',   load:'32.5kg DB/side',tip:'Max DB weight. Full ROM.' },
        { name:'DB Hammer Curl',         sets:3, reps:'8',   load:'2×22.5kg DBs',tip:'' },
        { name:'DB Bicep Curl',          sets:3, reps:'8',   load:'2×20kg DBs',  tip:'' },
      ]},
      { id:'C', label:'Legs', exercises:[
        { name:'Barbell Squat',          sets:3, reps:'4-5', load:'80kg',        tip:'New squat PR. Depth and full control.' },
        { name:'Romanian Deadlift',      sets:3, reps:'6',   load:'90kg',        tip:'+10kg. Focus on hip hinge at this load.' },
        { name:'DB Goblet Squat',        sets:3, reps:'8',   load:'32.5kg DB',   tip:'' },
        { name:'DB Bulgarian Split Squat',sets:3,reps:'8',   load:'2×20kg DBs',  tip:'' },
      ]},
    ]
  },
  { week:8, month:2, phase:'Strength Build',
    note:'TEST WEEK — Attempt 5-rep maxes on the big 3. See exactly how far you have come in 8 weeks.',
    days:[
      { id:'A', label:'Chest — Test Day', exercises:[
        { name:'Bench Press — 5RM Test', sets:1, reps:'5 MAX', load:'80kg target',  tip:'Warm up: 40×5, 60×3, 70×1. Then attempt 80kg for 5 reps.' },
        { name:'Dumbbell Incline Press', sets:3, reps:'8',      load:'2×25kg DBs',   tip:'Back-off work after the test.' },
        { name:'Dumbbell Flyes',         sets:3, reps:'10',     load:'2×15kg DBs',   tip:'' },
        { name:'DB Overhead Tricep Ext', sets:3, reps:'10',     load:'1×22.5kg DB',  tip:'' },
      ]},
      { id:'B', label:'Back — Test Day', exercises:[
        { name:'Deadlift — 5RM Test',    sets:1, reps:'5 MAX', load:'110kg target', tip:'Warm up: 60×5, 80×3, 100×1. Then attempt 110kg for 5 reps.' },
        { name:'Barbell Bent-Over Row',  sets:3, reps:'5',     load:'70kg',          tip:'Back-off sets after test.' },
        { name:'DB Single-Arm Row',      sets:3, reps:'10',    load:'30kg DB/side',  tip:'' },
        { name:'DB Hammer Curl',         sets:3, reps:'10',    load:'2×20kg DBs',    tip:'' },
        { name:'DB Bicep Curl',          sets:3, reps:'10',    load:'2×17.5kg DBs',  tip:'' },
      ]},
      { id:'C', label:'Legs — Test Day', exercises:[
        { name:'Squat — 5RM Test',        sets:1, reps:'5 MAX', load:'80kg target',  tip:'Warm up: 40×5, 60×3, 70×1. Then attempt 80kg for 5 reps.' },
        { name:'Romanian Deadlift',       sets:3, reps:'8',     load:'80kg',          tip:'Back-off sets after test.' },
        { name:'DB Goblet Squat',         sets:3, reps:'10',    load:'30kg DB',       tip:'' },
        { name:'DB Bulgarian Split Squat',sets:3, reps:'8',     load:'2×20kg DBs',    tip:'' },
      ]},
    ]
  },
];

const LIFTS = {
  'Bench Press': { color:'#ff4d1c', vals:[50,60,60,60,70,70,80,80] },
  'Deadlift':    { color:'#4d9fff', vals:[80,90,90,80,100,100,110,110] },
  'Squat':       { color:'#00c27c', vals:[50,60,60,50,70,70,80,80] },
};

const DAY_COLORS = {
  'Chest & Triceps':  { bg:'#b83020', ac:'#ff7060' },
  'Chest — Test Day': { bg:'#b83020', ac:'#ff7060' },
  'Back & Biceps':    { bg:'#1a5fa8', ac:'#60aaff' },
  'Back — Test Day':  { bg:'#1a5fa8', ac:'#60aaff' },
  'Legs':             { bg:'#0a7a50', ac:'#00e893' },
  'Legs — Test Day':  { bg:'#0a7a50', ac:'#00e893' },
};
function dc(label){ return DAY_COLORS[label]||{bg:'#555',ac:'#999'}; }

const LS_KEY = 'ironlog-v7';
function defaultState(){ return {month:1,weekIdx:0,openDay:null,sets:{},ov:{},log:[]}; }

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function effEx(wk,di,ei,ex,ov){
  const o=ov[`${wk}-${di}-${ei}`]||{};
  return{
    sets:o.sets!==undefined?o.sets:ex.sets,
    reps:o.reps!==undefined?o.reps:ex.reps,
    load:o.load!==undefined?o.load:ex.load,
    mod:o.sets!==undefined||o.reps!==undefined||o.load!==undefined,
  };
}
function isSetDone(wk,di,ei,si,sets){ return !!sets[`${wk}-${di}-${ei}-${si}`]; }
function dayStats(wk,di,day,sets,ov){
  let t=0,d=0;
  day.exercises.forEach((ex,ei)=>{
    const e=effEx(wk,di,ei,ex,ov);
    for(let s=0;s<e.sets;s++){t++;if(isSetDone(wk,di,ei,s,sets))d++;}
  });
  return{t,d,pct:t>0?Math.round(d/t*100):0};
}
function isDayDone(wk,di,day,sets,ov){
  for(let ei=0;ei<day.exercises.length;ei++){
    const e=effEx(wk,di,ei,day.exercises[ei],ov);
    for(let s=0;s<e.sets;s++){if(!isSetDone(wk,di,ei,s,sets))return false;}
  }
  return true;
}
function weekStats(w,sets,ov){
  let t=0,d=0;
  w.days.forEach((day,di)=>{const c=dayStats(w.week,di,day,sets,ov);t+=c.t;d+=c.d;});
  return{t,d,pct:t>0?Math.round(d/t*100):0};
}
function findNext(sets,ov){
  for(const w of WEEKS)for(let di=0;di<w.days.length;di++){
    if(!isDayDone(w.week,di,w.days[di],sets,ov))return{w,di,day:w.days[di]};
  }
  return null;
}
function monthWeeks(month){ return WEEKS.filter(w=>w.month===month); }
function curWeek(month,weekIdx){ const mw=monthWeeks(month);return mw[weekIdx]||mw[0]; }

// ─── AUDIO BUZZ ───────────────────────────────────────────────────────────────
function playBuzz(){
  try{
    const ctx=new(window.AudioContext||window.webkitAudioContext)();
    // 3 sharp beeps + one long buzzing tone
    [
      {f:1400,t:0,   dur:0.10,vol:0.6,type:'square'},
      {f:1400,t:0.15,dur:0.10,vol:0.6,type:'square'},
      {f:1400,t:0.30,dur:0.10,vol:0.6,type:'square'},
      {f:880, t:0.50,dur:0.55,vol:0.4,type:'sawtooth'},
    ].forEach(({f,t,dur,vol,type})=>{
      const osc=ctx.createOscillator(),g=ctx.createGain();
      osc.connect(g);g.connect(ctx.destination);
      osc.frequency.value=f;osc.type=type;
      g.gain.setValueAtTime(0,ctx.currentTime+t);
      g.gain.linearRampToValueAtTime(vol,ctx.currentTime+t+0.01);
      g.gain.setValueAtTime(vol,ctx.currentTime+t+dur-0.02);
      g.gain.linearRampToValueAtTime(0,ctx.currentTime+t+dur);
      osc.start(ctx.currentTime+t);
      osc.stop(ctx.currentTime+t+dur+0.05);
    });
  }catch(e){}
  try{if(navigator.vibrate)navigator.vibrate([120,60,120,60,350]);}catch(e){}
}

// ─── TIMER HOOK ───────────────────────────────────────────────────────────────
function useTimer(){
  const [preset,setPresetState]=useState(90);
  const [remaining,setRemaining]=useState(90);
  const [total,setTotal]=useState(90);
  const [running,setRunning]=useState(false);
  const [done,setDone]=useState(false);
  const iv=useRef(null);
  const remRef=useRef(90);

  function clearIv(){ clearInterval(iv.current); }

  function runCountdown(rem,tot){
    clearIv();
    remRef.current=rem;
    setRemaining(rem);setTotal(tot||rem);setRunning(true);setDone(false);
    iv.current=setInterval(()=>{
      remRef.current--;
      setRemaining(remRef.current);
      if(remRef.current<=0){ clearIv();setRunning(false);setDone(true);playBuzz(); }
    },1000);
  }

  function pause(){ clearIv();setRunning(false); }
  function resume(){ runCountdown(remRef.current,total); }

  function changePreset(sec){
    clearIv();
    remRef.current=sec;
    setPresetState(sec);setRemaining(sec);setTotal(sec);setRunning(false);setDone(false);
  }

  function reset(){
    clearIv();
    remRef.current=preset;
    setRemaining(preset);setTotal(preset);setRunning(false);setDone(false);
  }

  function autoStart(){
    runCountdown(preset,preset);
  }

  useEffect(()=>()=>clearIv(),[]);
  return{preset,remaining,total,running,done,autoStart,pause,resume,changePreset,reset};
}

// ─── CANVAS CHARTS ───────────────────────────────────────────────────────────
function WeeklyBar({wcs}){
  const ref=useRef();
  useEffect(()=>{
    const canvas=ref.current;if(!canvas)return;
    const W=canvas.offsetWidth,H=canvas.offsetHeight;
    if(!W)return;
    canvas.width=W*2;canvas.height=H*2;
    canvas.style.width=W+'px';canvas.style.height=H+'px';
    const ctx=canvas.getContext('2d');ctx.scale(2,2);
    ctx.clearRect(0,0,W,H);
    const padL=36,padB=24,padT=20;
    const n=wcs.length,barW=Math.min(22,(W-padL-12)/n*0.55),gap=(W-padL-12)/n;
    [0,25,50,75,100].forEach(v=>{
      const y=padT+(1-v/100)*(H-padT-padB);
      ctx.strokeStyle='#1e1e1e';ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(padL,y);ctx.lineTo(W-8,y);ctx.stroke();
      ctx.fillStyle='#555';ctx.font='10px DM Mono,monospace';ctx.textAlign='right';
      ctx.fillText(v+'%',padL-5,y+4);
    });
    wcs.forEach((c,i)=>{
      const x=padL+i*gap+gap/2;
      const bh=Math.max(3,(c.pct/100)*(H-padT-padB));
      const y=H-padB-bh;
      const col=c.pct===100?'#00c27c':c.d>0?'#ff4d1c':'#222';
      ctx.fillStyle=col;
      ctx.beginPath();ctx.roundRect(x-barW/2,y,barW,bh,3);ctx.fill();
      ctx.fillStyle='#666';ctx.font='11px DM Mono,monospace';ctx.textAlign='center';
      ctx.fillText('W'+(i+1),x,H-6);
      if(c.pct>0){ctx.fillStyle=col;ctx.font='bold 11px DM Mono,monospace';ctx.fillText(c.pct+'%',x,y-5);}
    });
  },[wcs]);
  return <canvas ref={ref} style={{width:'100%',height:'165px',display:'block'}}/>;
}

function LiftLine(){
  const ref=useRef();
  useEffect(()=>{
    const canvas=ref.current;if(!canvas)return;
    const W=canvas.offsetWidth,H=canvas.offsetHeight;
    if(!W)return;
    canvas.width=W*2;canvas.height=H*2;
    canvas.style.width=W+'px';canvas.style.height=H+'px';
    const ctx=canvas.getContext('2d');ctx.scale(2,2);
    ctx.clearRect(0,0,W,H);
    const padL=38,padR=12,padT=16,padB=24;
    const xStep=(W-padL-padR)/7;
    const allV=Object.values(LIFTS).flatMap(l=>l.vals);
    const minV=Math.min(...allV)-8,maxV=Math.max(...allV)+8;
    function px(i){return padL+i*xStep;}
    function py(v){return padT+(1-(v-minV)/(maxV-minV))*(H-padT-padB);}
    [0,.25,.5,.75,1].forEach(t=>{
      const y=padT+t*(H-padT-padB);
      const v=Math.round(maxV-t*(maxV-minV));
      ctx.strokeStyle='#1e1e1e';ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(padL,y);ctx.lineTo(W-padR,y);ctx.stroke();
      ctx.fillStyle='#555';ctx.font='10px DM Mono,monospace';ctx.textAlign='right';
      ctx.fillText(v,padL-4,y+4);
    });
    ctx.fillStyle='#555';ctx.font='11px DM Mono,monospace';ctx.textAlign='center';
    for(let i=0;i<8;i++)ctx.fillText('W'+(i+1),px(i),H-5);
    Object.entries(LIFTS).forEach(([,d])=>{
      ctx.beginPath();ctx.strokeStyle=d.color;ctx.lineWidth=2.5;ctx.lineJoin='round';
      d.vals.forEach((v,i)=>{i===0?ctx.moveTo(px(i),py(v)):ctx.lineTo(px(i),py(v));});
      ctx.stroke();
      d.vals.forEach((v,i)=>{
        ctx.beginPath();ctx.arc(px(i),py(v),4,0,Math.PI*2);
        ctx.fillStyle=d.color;ctx.fill();
      });
    });
  },[]);
  return <canvas ref={ref} style={{width:'100%',height:'175px',display:'block'}}/>;
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App(){
  const [S,setS]=useState(defaultState);
  const [tab,setTab]=useState('workout');
  const [saveInd,setSaveInd]=useState({text:'● READY',color:'#444'});
  const [toast,setToast]=useState(null);
  const toastTimer=useRef();
  const saveTimer=useRef();
  const timer=useTimer();

  // Persistence
  useEffect(()=>{
    async function load(){
      try{
        const r=await window.storage.get(LS_KEY);
        if(r?.value)setS(p=>({...p,...JSON.parse(r.value)}));
      }catch{
        try{const raw=localStorage.getItem(LS_KEY);if(raw)setS(p=>({...p,...JSON.parse(raw)}));}catch{}
      }
    }
    load();
  },[]);

  function save(newS){
    clearTimeout(saveTimer.current);
    saveTimer.current=setTimeout(async()=>{
      const data=JSON.stringify(newS);
      let ok=false;
      try{await window.storage.set(LS_KEY,data);ok=true;}catch{}
      if(!ok){try{localStorage.setItem(LS_KEY,data);ok=true;}catch{}}
      setSaveInd(ok?{text:'✓ SAVED',color:'#00c27c'}:{text:'✗ ERROR',color:'#ff4d1c'});
      if(ok)setTimeout(()=>setSaveInd({text:'● READY',color:'#444'}),2500);
    },300);
  }

  function update(patch){
    setS(prev=>{const n={...prev,...patch};save(n);return n;});
  }

  function showToast(msg,bg='#00c27c'){
    clearTimeout(toastTimer.current);
    setToast({msg,bg});
    toastTimer.current=setTimeout(()=>setToast(null),3200);
  }

  function hardReset(){
    const fresh=defaultState();
    setS(fresh);save(fresh);
    showToast('PROGRAM RESET — STARTING WEEK 1','#ffb347');
  }

  const week=curWeek(S.month,S.weekIdx);
  const mws=monthWeeks(S.month);
  const nxt=findNext(S.sets,S.ov);

  function toggleSet(di,ei,si){
    const k=`${week.week}-${di}-${ei}-${si}`;
    const newSets={...S.sets,[k]:!S.sets[k]};
    if(newSets[k]) timer.autoStart();
    const day=week.days[di];
    if(newSets[k]&&isDayDone(week.week,di,day,newSets,S.ov)){
      const now=new Date();
      const date=now.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
      const exercises=day.exercises.map((ex,ei2)=>{
        const e=effEx(week.week,di,ei2,ex,S.ov);
        return{name:ex.name,sets:e.sets,reps:e.reps,load:e.load};
      });
      const lk=`${week.week}-${di}`;
      const newLog=[{logKey:lk,date,weekNum:week.week,dayLabel:day.label,dayId:day.id,exercises},...S.log.filter(e=>e.logKey!==lk)];
      showToast(`✓ ${day.label} COMPLETE`,'#00c27c');
      const allDone=week.days.every((d,ddi)=>isDayDone(week.week,ddi,d,newSets,S.ov));
      if(allDone){
        const gi=WEEKS.findIndex(w=>w.week===week.week);
        if(gi>=0&&gi<WEEKS.length-1){
          const nw=WEEKS[gi+1];
          setTimeout(()=>{
            update({sets:newSets,log:newLog,month:nw.month,weekIdx:nw.month===1?nw.week-1:nw.week-5,openDay:null});
            showToast(`WEEK ${week.week} DONE → WEEK ${nw.week}`,'#ffb347');
          },1500);
          update({sets:newSets,log:newLog});return;
        }
      }
      update({sets:newSets,log:newLog});
    }else{
      update({sets:newSets});
    }
  }

  function EditField({value,onCommit,color}){
    const r=useRef();
    return(
      <span ref={r} contentEditable suppressContentEditableWarning
        style={{color:color||'#f0f0e8',borderBottom:'1px dashed #444',outline:'none',cursor:'text',minWidth:18,display:'inline-block',fontSize:15,fontFamily:'DM Mono,monospace',lineHeight:1.4}}
        onBlur={e=>onCommit(e.target.textContent.trim()||String(value))}
        onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();r.current.blur();}}}
      >{value}</span>
    );
  }

  // Timer display
  const CIRC=2*Math.PI*21;
  const ringPct=timer.total>0?timer.remaining/timer.total:1;
  const ringDash=ringPct*CIRC;
  const m2=Math.floor(timer.remaining/60),s2=timer.remaining%60;
  const timeStr=timer.done?'GO!':
    (timer.running||(timer.remaining<timer.total&&!timer.done))
      ?(m2>0?`${m2}:${s2<10?'0':''}${s2}`:String(timer.remaining))
      :'REST';
  const timeLabel=timer.done?'REST DONE — GO!':timer.running?'TAP TO PAUSE':
    timer.remaining<timer.total&&!timer.done?'PAUSED':'TAP TO START';

  // ─── TABS ────────────────────────────────────────────────────────────────
  function WorkoutTab(){
    return(
      <div style={{padding:'16px 16px 170px'}}>
        {nxt&&(
          <div onClick={()=>update({month:nxt.w.month,weekIdx:nxt.w.month===1?nxt.w.week-1:nxt.w.week-5,openDay:nxt.di})}
            style={{background:'#141414',border:`1px solid ${dc(nxt.day.label).bg}`,borderLeft:`4px solid ${dc(nxt.day.label).bg}`,borderRadius:11,padding:'14px 16px',marginBottom:18,cursor:'pointer'}}>
            <div style={{fontSize:10,color:'#666',letterSpacing:'.15em',marginBottom:5,textTransform:'uppercase'}}>Up Next</div>
            <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,color:'#f5f5ed',letterSpacing:'.03em'}}>WEEK {nxt.w.week} — {nxt.day.label}</div>
            <div style={{fontSize:12,color:'#777',marginTop:4}}>{nxt.day.exercises.length} exercises · tap to jump →</div>
          </div>
        )}

        <div style={{display:'flex',gap:8,marginBottom:18}}>
          {[1,2].map(m3=>(
            <button key={m3} onClick={()=>update({month:m3,weekIdx:0,openDay:null})}
              style={{flex:1,padding:'11px 6px',background:S.month===m3?'#c0392b':'#141414',border:`1px solid ${S.month===m3?'#c0392b':'#282828'}`,borderRadius:9,fontFamily:"'Bebas Neue',sans-serif",fontSize:13,letterSpacing:'.05em',color:S.month===m3?'#fff':'#777',cursor:'pointer',transition:'.15s'}}>
              {m3===1?'MONTH 1 — RE-FOUNDATION':'MONTH 2 — STRENGTH BUILD'}
            </button>
          ))}
        </div>

        <div style={{display:'flex',gap:6,marginBottom:18}}>
          {mws.map((w,i)=>{
            const c2=weekStats(w,S.sets,S.ov);
            const isNext=nxt&&nxt.w.week===w.week;
            let sub,scol;
            if(c2.pct===100){sub='✓ DONE';scol='#00c27c';}
            else if(isNext){sub='NEXT';scol='#ffb347';}
            else if(w.week===4){sub='DELOAD';scol='#ff6b5b';}
            else if(w.week===8){sub='TEST';scol='#60aaff';}
            else{sub=c2.d>0?c2.pct+'%':'–';scol='#555';}
            const on=S.weekIdx===i;
            return(
              <div key={w.week} onClick={()=>update({weekIdx:i,openDay:null})}
                style={{flex:1,padding:'9px 2px',textAlign:'center',background:on?'#1c1c1c':'transparent',border:`1px solid ${on?'#333':'#1a1a1a'}`,borderRadius:7,cursor:'pointer',opacity:on?1:.55,transition:'.15s'}}>
                <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:21,color:on?'#f5f5ed':'#888',lineHeight:1}}>W{w.week}</div>
                <div style={{fontSize:9,marginTop:3,color:scol,letterSpacing:'.07em'}}>{sub}</div>
              </div>
            );
          })}
        </div>

        <div style={{background:'#141414',border:'1px solid #242424',borderLeft:'4px solid #ff4d1c',borderRadius:11,padding:'14px 16px',marginBottom:16}}>
          <div style={{fontSize:11,color:'#ff6b5b',letterSpacing:'.14em',marginBottom:5,fontWeight:600}}>WEEK {week.week} · {week.phase.toUpperCase()}</div>
          <div style={{fontSize:13,color:'#aaa',lineHeight:1.7}}>{week.note}</div>
        </div>

        <div style={{display:'flex',alignItems:'center',gap:8,padding:'10px 14px',background:'#0e0e0e',border:'1px solid #1a1a1a',borderRadius:8,marginBottom:16,fontSize:11,color:'#555'}}>
          ✏️&nbsp;<span style={{color:'#555'}}>Tap <span style={{borderBottom:'1px dashed #444',color:'#777',padding:'0 2px'}}>underlined values</span> to edit sets, reps or weight</span>
        </div>

        {week.days.map((day,di)=>{
          const c2=dc(day.label);
          const stats=dayStats(week.week,di,day,S.sets,S.ov);
          const done=isDayDone(week.week,di,day,S.sets,S.ov);
          const logE=S.log.find(e=>e.logKey===`${week.week}-${di}`);
          const isOpen=S.openDay===di;
          return(
            <div key={di} style={{background:'#111',borderRadius:13,marginBottom:12,overflow:'hidden',border:`1px solid ${done?'#00c27c55':isOpen?c2.bg+'66':'#202020'}`}}>
              <div onClick={()=>update({openDay:isOpen?null:di})}
                style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'15px 16px',cursor:'pointer',WebkitUserSelect:'none',userSelect:'none'}}>
                <div style={{display:'flex',alignItems:'center',gap:13}}>
                  <div style={{width:44,height:44,borderRadius:10,background:done?'#00c27c':c2.bg,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:"'Bebas Neue',sans-serif",fontSize:done?20:17,color:'#fff',flexShrink:0}}>
                    {done?'✓':day.id}
                  </div>
                  <div>
                    <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,color:done?'#00c27c':'#f5f5ed',lineHeight:1.1,letterSpacing:'.02em'}}>{day.label}</div>
                    <div style={{fontSize:12,color:'#666',letterSpacing:'.06em',marginTop:4}}>
                      {done&&logE?`DONE ${logE.date}`:`${day.exercises.length} exercises · ${stats.t} sets`}
                    </div>
                  </div>
                </div>
                <div style={{display:'flex',alignItems:'center',gap:10}}>
                  <div style={{textAlign:'right'}}>
                    <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,color:stats.pct===100?'#00c27c':'#f5f5ed'}}>{stats.pct}%</div>
                    <div style={{fontSize:10,color:'#555',letterSpacing:'.07em'}}>DONE</div>
                  </div>
                  <div style={{fontSize:19,color:'#444',transition:'transform .25s',transform:isOpen?'rotate(180deg)':'none'}}>▾</div>
                </div>
              </div>
              <div style={{height:3,background:'#181818'}}>
                <div style={{height:'100%',width:`${stats.pct}%`,background:stats.pct===100?'#00c27c':c2.bg,transition:'width .3s'}}/>
              </div>
              {isOpen&&(
                <div style={{padding:'8px 16px 20px'}}>
                  {day.exercises.map((ex,ei)=>{
                    const e=effEx(week.week,di,ei,ex,S.ov);
                    const ovKey=`${week.week}-${di}-${ei}`;
                    const ov2=S.ov[ovKey]||{};
                    return(
                      <div key={ei} style={{borderTop:'1px solid #1c1c1c',padding:'15px 0'}}>
                        <div style={{fontSize:16,fontWeight:600,color:'#e8e8e0',marginBottom:11,letterSpacing:'.01em'}}>{ex.name}</div>
                        <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center',marginBottom:10}}>
                          <div style={{display:'flex',alignItems:'center',gap:7,padding:'7px 13px',borderRadius:8,background:'#1c1c1c',border:'1px solid #2a2a2a'}}>
                            <span style={{fontSize:10,color:'#666',letterSpacing:'.1em'}}>SETS</span>
                            <EditField value={e.sets} color={ov2.sets!==undefined?'#ff8060':'#f0f0e8'}
                              onCommit={v=>{const n=Math.max(1,Math.min(10,parseInt(v)||ex.sets));update({ov:{...S.ov,[ovKey]:{...ov2,sets:n}}});}}/>
                          </div>
                          <span style={{fontSize:16,color:'#444'}}>×</span>
                          <div style={{display:'flex',alignItems:'center',gap:7,padding:'7px 13px',borderRadius:8,background:'#1c1c1c',border:'1px solid #2a2a2a'}}>
                            <span style={{fontSize:10,color:'#666',letterSpacing:'.1em'}}>REPS</span>
                            <EditField value={e.reps} color={ov2.reps!==undefined?'#ff8060':'#f0f0e8'}
                              onCommit={v=>update({ov:{...S.ov,[ovKey]:{...ov2,reps:v||ex.reps}}})}/>
                          </div>
                          <div style={{display:'flex',alignItems:'center',gap:7,padding:'7px 13px',borderRadius:8,background:c2.bg+'28',border:`1px solid ${c2.bg}55`}}>
                            <span style={{fontSize:10,color:c2.ac+'bb',letterSpacing:'.1em'}}>LOAD</span>
                            <EditField value={e.load} color={ov2.load!==undefined?'#ffb347':c2.ac}
                              onCommit={v=>update({ov:{...S.ov,[ovKey]:{...ov2,load:v||ex.load}}})}/>
                          </div>
                        </div>
                        {e.mod&&(
                          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:9,fontSize:11,flexWrap:'wrap'}}>
                            <span style={{color:'#ff8060',letterSpacing:'.06em'}}>✏ MODIFIED</span>
                            <span style={{color:'#3a3a3a'}}>original: {ex.sets}×{ex.reps} @ {ex.load}</span>
                            <button onClick={()=>{const ov3={...S.ov};delete ov3[ovKey];update({ov:ov3});}}
                              style={{color:'#888',border:'1px solid #2a2a2a',background:'none',padding:'3px 9px',borderRadius:5,fontSize:11,cursor:'pointer',fontFamily:'DM Mono,monospace'}}>↺ RESET</button>
                          </div>
                        )}
                        {ex.tip&&<div style={{fontSize:12,color:'#666',fontStyle:'italic',marginBottom:11,lineHeight:1.65}}>↳ {ex.tip}</div>}
                        <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                          {Array.from({length:e.sets},(_,s)=>{
                            const isDn=isSetDone(week.week,di,ei,s,S.sets);
                            return(
                              <button key={s} onClick={()=>toggleSet(di,ei,s)}
                                style={{width:44,height:44,borderRadius:9,background:isDn?c2.bg:'#181818',border:`2px solid ${isDn?c2.bg:'#282828'}`,color:isDn?'#fff':'#666',fontSize:isDn?17:12,fontFamily:'DM Mono,monospace',cursor:'pointer',touchAction:'manipulation',transition:'.15s',fontWeight:isDn?700:500}}>
                                {isDn?'✓':`S${s+1}`}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        <div style={{background:'#111',border:'1px solid #1e1e1e',borderRadius:13,padding:20,marginTop:8}}>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:15,color:'#555',letterSpacing:'.1em',marginBottom:14}}>YOUR EQUIPMENT & TARGETS</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:2}}>
            {[['BAR','20kg Olympic'],['PLATES','2×20, 2×15, 2×10, 4×5kg'],['DUMBBELLS','Pairs to 32.5kg'],['JUMPS','10kg barbell increments'],['BENCH W1→W8','50kg → 80kg'],['SQUAT W1→W8','50kg → 80kg'],['DEADLIFT W1→W8','80kg → 110kg'],['TEST WEEK','Week 8 — 5RM attempts']].map(([l,v])=>(
              <div key={l} style={{borderTop:'1px solid #1a1a1a',padding:'8px 0'}}>
                <div style={{fontSize:9,color:'#444',letterSpacing:'.12em',marginBottom:3}}>{l}</div>
                <div style={{fontSize:13,color:'#999'}}>{v}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{marginTop:20,textAlign:'center'}}>
          <button onClick={()=>{if(window.confirm('Reset ALL progress back to Week 1? This cannot be undone.'))hardReset();}}
            style={{padding:'11px 26px',background:'none',border:'1px solid #282828',borderRadius:9,color:'#666',fontSize:12,fontFamily:'DM Mono,monospace',cursor:'pointer',letterSpacing:'.08em'}}>
            ↺ RESTART PROGRAM FROM WEEK 1
          </button>
        </div>
        <div style={{textAlign:'center',fontSize:10,color:'#222',letterSpacing:'.08em',marginTop:22,lineHeight:1.8}}>REST 60–90s BETWEEN SETS · 48h BETWEEN SESSIONS · SLEEP & EAT WELL</div>
      </div>
    );
  }

  function HistoryTab(){
    return(
      <div style={{padding:'16px 16px 80px'}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,marginBottom:5,color:'#f5f5ed',letterSpacing:'.03em'}}>WORKOUT HISTORY</div>
        <div style={{fontSize:12,color:'#666',marginBottom:22}}>Every completed session is logged automatically.</div>
        {!S.log.length?(
          <div style={{background:'#111',border:'1px solid #1e1e1e',borderRadius:13,padding:'48px 20px',textAlign:'center'}}>
            <div style={{fontSize:38,marginBottom:14}}>🏋️</div>
            <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,color:'#333',marginBottom:8}}>NO WORKOUTS LOGGED YET</div>
            <div style={{fontSize:13,color:'#444'}}>Complete a session and it will appear here.</div>
          </div>
        ):S.log.map((entry,i)=>{
          const c2=DAY_COLORS[entry.dayLabel]||{bg:'#555',ac:'#999'};
          return(
            <div key={i} style={{background:'#111',border:`1px solid ${c2.bg}44`,borderRadius:13,marginBottom:12,overflow:'hidden'}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'14px 16px',background:c2.bg+'1c',borderBottom:`1px solid ${c2.bg}33`}}>
                <div>
                  <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:21,color:c2.ac,letterSpacing:'.02em'}}>{entry.dayLabel}</div>
                  <div style={{fontSize:12,color:'#666',marginTop:3}}>Week {entry.weekNum} · Day {entry.dayId}</div>
                </div>
                <div style={{textAlign:'right'}}>
                  <div style={{fontSize:13,color:'#888'}}>{entry.date}</div>
                  <div style={{fontSize:10,color:'#555',marginTop:3}}>✓ COMPLETE</div>
                </div>
              </div>
              <div style={{padding:'4px 16px 14px'}}>
                {entry.exercises.map((ex,j)=>(
                  <div key={j} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'9px 0',borderBottom:j<entry.exercises.length-1?'1px solid #181818':'none'}}>
                    <div style={{fontSize:13,color:'#aaa',flex:1,paddingRight:12}}>{ex.name}</div>
                    <div style={{display:'flex',gap:6}}>
                      <span style={{fontSize:12,padding:'3px 8px',borderRadius:5,background:'#1c1c1c',color:'#777'}}>{ex.sets}×{ex.reps}</span>
                      <span style={{fontSize:12,padding:'3px 8px',borderRadius:5,background:c2.bg+'22',color:c2.ac}}>{ex.load}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  function ProgressTab(){
    const wcs=WEEKS.map(w=>weekStats(w,S.sets,S.ov));
    const totAll=wcs.reduce((a,c)=>a+c.t,0);
    const donAll=wcs.reduce((a,c)=>a+c.d,0);
    const ovPct=Math.round(donAll/totAll*100)||0;
    const started=wcs.filter(c=>c.d>0).length;
    const complete=wcs.filter(c=>c.pct===100).length;
    const CRING=2*Math.PI*36;
    const muscles=[
      {l:'Chest & Triceps',k:'Chest',c:'#ff4d1c'},
      {l:'Back & Biceps',k:'Back',c:'#4d9fff'},
      {l:'Legs',k:'Legs',c:'#00c27c'},
    ];
    const musData=muscles.map(g=>{
      let t=0,d=0;
      WEEKS.forEach(w=>w.days.forEach((day,di)=>{
        if(!day.label.includes(g.k))return;
        day.exercises.forEach((ex,ei)=>{
          const e=effEx(w.week,di,ei,ex,S.ov);
          for(let s=0;s<e.sets;s++){t++;if(isSetDone(w.week,di,ei,s,S.sets))d++;}
        });
      }));
      return{...g,t,d,pct:t>0?Math.round(d/t*100):0};
    });

    return(
      <div style={{padding:'16px 16px 80px'}}>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr 1fr',gap:8,marginBottom:16}}>
          {[
            {l:'OVERALL',v:`${ovPct}%`,s:'complete',c:ovPct>0?'#ff4d1c':'#333'},
            {l:'SETS',v:donAll,s:`of ${totAll}`,c:'#ffb347'},
            {l:'ACTIVE',v:started,s:'of 8 wks',c:'#4d9fff'},
            {l:'DONE',v:complete,s:'of 8 wks',c:'#00c27c'},
          ].map(s=>(
            <div key={s.l} style={{background:'#111',border:'1px solid #1e1e1e',borderRadius:11,padding:'13px 6px',textAlign:'center'}}>
              <div style={{fontSize:9,color:'#555',letterSpacing:'.1em',marginBottom:6}}>{s.l}</div>
              <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:27,lineHeight:1,color:s.c}}>{s.v}</div>
              <div style={{fontSize:11,color:'#666',marginTop:5}}>{s.s}</div>
            </div>
          ))}
        </div>

        <div style={{background:'#111',border:'1px solid #1e1e1e',borderRadius:13,padding:18,marginBottom:14}}>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:16,color:'#666',letterSpacing:'.1em',marginBottom:14}}>PROGRAM COMPLETION</div>
          <div style={{display:'flex',alignItems:'center',gap:20}}>
            <svg width="90" height="90" viewBox="0 0 90 90" style={{flexShrink:0}}>
              <circle cx="45" cy="45" r="36" fill="none" stroke="#1e1e1e" strokeWidth="11"/>
              {ovPct>0&&<circle cx="45" cy="45" r="36" fill="none" stroke="#ff4d1c" strokeWidth="11"
                strokeLinecap="round" strokeDasharray={`${ovPct/100*CRING} ${CRING}`} transform="rotate(-90 45 45)"/>}
              <text x="45" y="50" textAnchor="middle" fill="#f0f0e8" style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:19}}>{ovPct}%</text>
              <text x="45" y="63" textAnchor="middle" fill="#555" style={{fontFamily:"DM Mono,monospace",fontSize:8}}>DONE</text>
            </svg>
            <div style={{flex:1}}>
              {[{l:'Month 1 — Re-foundation',idxs:[0,1,2,3]},{l:'Month 2 — Strength Build',idxs:[4,5,6,7]}].map(m=>{
                const md=m.idxs.reduce((a,i)=>a+wcs[i].d,0);
                const mt=m.idxs.reduce((a,i)=>a+wcs[i].t,0);
                const mp=mt>0?Math.round(md/mt*100):0;
                return(
                  <div key={m.l} style={{marginBottom:13}}>
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:12,marginBottom:5}}>
                      <span style={{color:'#aaa'}}>{m.l}</span><span style={{color:'#666'}}>{mp}%</span>
                    </div>
                    <div style={{height:6,background:'#1a1a1a',borderRadius:3}}>
                      <div style={{height:'100%',width:`${mp}%`,background:'#ff4d1c',borderRadius:3,transition:'width .5s'}}/>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div style={{background:'#111',border:'1px solid #1e1e1e',borderRadius:13,padding:18,marginBottom:14}}>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:16,color:'#666',letterSpacing:'.1em',marginBottom:4}}>WEEKLY COMPLETION</div>
          <div style={{fontSize:12,color:'#444',marginBottom:14}}>% of sets completed per week</div>
          <WeeklyBar wcs={wcs}/>
        </div>

        <div style={{background:'#111',border:'1px solid #1e1e1e',borderRadius:13,padding:18,marginBottom:14}}>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:16,color:'#666',letterSpacing:'.1em',marginBottom:4}}>LIFT PROGRESSION</div>
          <div style={{fontSize:12,color:'#444',marginBottom:14}}>Programmed barbell loads across 8 weeks (kg)</div>
          <LiftLine/>
          <div style={{display:'flex',gap:18,flexWrap:'wrap',marginTop:12}}>
            {Object.entries(LIFTS).map(([name,d])=>(
              <div key={name} style={{display:'flex',alignItems:'center',gap:7,fontSize:12,color:'#888'}}>
                <div style={{width:20,height:3,borderRadius:2,background:d.color}}/>
                <span>{name}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{background:'#111',border:'1px solid #1e1e1e',borderRadius:13,padding:18,marginBottom:14}}>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:16,color:'#666',letterSpacing:'.1em',marginBottom:14}}>MUSCLE GROUP BREAKDOWN</div>
          {musData.map(g=>(
            <div key={g.l} style={{marginBottom:18}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:6}}>
                <div><span style={{fontSize:14,color:'#e0e0d8'}}>{g.l}</span><span style={{fontSize:11,color:'#555',marginLeft:9}}>{g.d}/{g.t} sets</span></div>
                <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:23,color:g.c}}>{g.pct}%</span>
              </div>
              <div style={{height:7,background:'#1a1a1a',borderRadius:4}}>
                <div style={{height:'100%',width:`${g.pct}%`,background:g.c,borderRadius:4,transition:'width .5s'}}/>
              </div>
            </div>
          ))}
        </div>

        <div style={{background:'#111',border:'1px solid #1e1e1e',borderRadius:13,padding:18,marginBottom:32}}>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:16,color:'#666',letterSpacing:'.1em',marginBottom:14}}>WEEK-BY-WEEK BREAKDOWN</div>
          {wcs.map((c2,i)=>{
            const lc=c2.pct===100?'#00c27c':c2.d>0?'#ff4d1c':'#333';
            return(
              <div key={i} style={{display:'flex',alignItems:'center',gap:10,marginBottom:10}}>
                <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:18,color:lc,width:34,flexShrink:0}}>W{i+1}</div>
                <div style={{flex:1}}>
                  <div style={{height:6,background:'#1a1a1a',borderRadius:3}}>
                    <div style={{height:'100%',width:`${c2.pct}%`,background:c2.pct===100?'#00c27c':c2.d>0?'#ff4d1c':'transparent',borderRadius:3,transition:'width .4s'}}/>
                  </div>
                </div>
                <div style={{fontSize:12,color:c2.pct===100?'#00c27c':'#666',width:36,textAlign:'right',flexShrink:0}}>{c2.pct===100?'✓':c2.pct+'%'}</div>
                <div style={{fontSize:11,color:'#555',width:58,textAlign:'right',flexShrink:0}}>{c2.d}/{c2.t}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return(
    <>
      <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet"/>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}
        body{background:#080808;color:#e8e8e0;font-family:'DM Mono','Courier New',monospace;min-height:100vh;}
        ::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-track{background:#111;}::-webkit-scrollbar-thumb{background:#2a2a2a;border-radius:2px;}
        @keyframes slideDown{from{opacity:0;transform:translateX(-50%) translateY(-10px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
        @keyframes glow{0%,100%{box-shadow:0 4px 24px #000000aa}50%{box-shadow:0 4px 40px #00c27c99}}
      `}</style>
      <div style={{background:'#080808',minHeight:'100vh'}}>

        {/* HEADER */}
        <div style={{background:'#0d0d0d',borderBottom:'1px solid #1e1e1e',padding:'16px 16px 0',position:'sticky',top:0,zIndex:200}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:13}}>
            <div style={{display:'flex',alignItems:'baseline',gap:10}}>
              <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:'clamp(28px,7vw,46px)',letterSpacing:'.04em',background:'linear-gradient(135deg,#ff4d1c,#ffb347,#ff4d1c)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',lineHeight:1}}>IRON LOG</span>
              <span style={{fontSize:10,color:'#444',letterSpacing:'.16em'}}>8-WEEK PROGRAM</span>
            </div>
            <span style={{fontSize:10,letterSpacing:'.1em',color:saveInd.color,transition:'color .3s'}}>{saveInd.text}</span>
          </div>
          <div style={{display:'flex'}}>
            {[{k:'workout',l:'WORKOUT'},{k:'history',l:`HISTORY${S.log.length>0?` (${S.log.length})`:''}`},{k:'progress',l:'PROGRESS'}].map(t=>(
              <button key={t.k} onClick={()=>setTab(t.k)}
                style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:16,letterSpacing:'.08em',color:tab===t.k?'#ff4d1c':'#555',background:'none',border:'none',borderBottom:`2px solid ${tab===t.k?'#ff4d1c':'transparent'}`,padding:'10px 16px',cursor:'pointer',transition:'.15s'}}>
                {t.l}
              </button>
            ))}
          </div>
        </div>

        {/* TOAST */}
        {toast&&(
          <div style={{position:'fixed',top:76,left:'50%',transform:'translateX(-50%)',padding:'12px 24px',borderRadius:10,fontFamily:"'Bebas Neue',sans-serif",fontSize:17,letterSpacing:'.06em',zIndex:9999,whiteSpace:'nowrap',background:toast.bg,color:'#000',boxShadow:`0 6px 28px ${toast.bg}66`,animation:'slideDown .25s ease'}}>
            {toast.msg}
          </div>
        )}

        {tab==='workout'&&<WorkoutTab/>}
        {tab==='history'&&<HistoryTab/>}
        {tab==='progress'&&<ProgressTab/>}

        {/* REST TIMER FAB */}
        <div style={{position:'fixed',bottom:20,right:16,zIndex:500,display:'flex',flexDirection:'column',alignItems:'flex-end',gap:8}}>
          <div style={{display:'flex',gap:6}}>
            {[{s:60,l:'60s'},{s:90,l:'90s'},{s:120,l:'2m'},{s:180,l:'3m'}].map(({s,l})=>{
              const active=timer.preset===s;
              return(
                <button key={s} onClick={()=>timer.changePreset(s)}
                  style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:14,letterSpacing:'.06em',padding:'7px 12px',borderRadius:8,border:`1px solid ${active?'#ff4d1c':'#242424'}`,background:active?'#b83020':'#111',color:active?'#fff':'#666',cursor:'pointer',transition:'.15s'}}>
                  {l}
                </button>
              );
            })}
          </div>
          <div onClick={()=>timer.running?timer.pause():timer.done?timer.reset():timer.remaining<timer.total?timer.resume():timer.autoStart()}
            style={{background:'#111',border:`2px solid ${timer.done?'#00c27c':'#242424'}`,borderRadius:20,padding:'12px 16px',display:'flex',alignItems:'center',gap:13,boxShadow:'0 4px 24px #000000aa',cursor:'pointer',animation:timer.done?'glow .8s ease infinite':undefined,userSelect:'none',transition:'border-color .3s'}}>
            <svg width="50" height="50" viewBox="0 0 50 50">
              <circle cx="25" cy="25" r="21" fill="none" stroke="#222" strokeWidth="4"/>
              <circle cx="25" cy="25" r="21" fill="none" stroke={timer.done?'#00c27c':'#ff4d1c'} strokeWidth="4"
                strokeLinecap="round" strokeDasharray={`${ringDash} ${CIRC}`} transform="rotate(-90 25 25)"
                style={{transition:'stroke-dasharray .9s linear,stroke .3s'}}/>
            </svg>
            <div style={{minWidth:58,textAlign:'center'}}>
              <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,letterSpacing:'.04em',lineHeight:1,color:timer.done?'#00c27c':'#f5f5ed'}}>{timeStr}</div>
              <div style={{fontSize:9,color:timer.done?'#00c27c':'#666',letterSpacing:'.1em',marginTop:3}}>{timeLabel}</div>
            </div>
            <button onClick={e=>{e.stopPropagation();timer.reset();}}
              style={{background:'none',border:'none',fontSize:18,color:'#444',cursor:'pointer',padding:'4px 6px',lineHeight:1}}>✕</button>
          </div>
        </div>
      </div>
    </>
  );
}
