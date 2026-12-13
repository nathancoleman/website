/* Home page centrepieces. Progressive enhancement: without this file the page is a plain,
   complete home page. With it, one interactive centrepiece sits at the top, picked at random
   per visit unless the visitor chose one in the header (remembered in localStorage).

   Every centrepiece tells the same story with two halves, read from the page itself:
   the day job ([data-work] rows) and the things I make for fun ([data-fun] cards). */
document.documentElement.classList.remove("no-js");

/* ---------------- tiny drum and tone synth (sound only after a visitor's action) ---------------- */
const snd = (() => {
  let ctx = null, master = null, enabled = true, nbuf = null, stat = null;
  try { enabled = localStorage.getItem("nc-sound") !== "off"; } catch (e) {}
  const ac = () => {
    if (!enabled) return null;
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { ctx = new C(); } catch (e) { return null; }
      master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  };
  const nb = () => {
    if (!nbuf) { const n = ctx.sampleRate; nbuf = ctx.createBuffer(1, n, ctx.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
    return nbuf;
  };
  const env = (g, t, a, p, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); };
  const noise = (t, d, type, f, q, p) => { const s = ctx.createBufferSource(); s.buffer = nb(); const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(); env(g, t, 0.002, p, d); s.connect(fl).connect(g).connect(master); s.start(t); s.stop(t + d + 0.05); };
  const osc = (t, type, f0, f1, d, p) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + d * 0.6); const g = ctx.createGain(); env(g, t, 0.003, p, d); o.connect(g).connect(master); o.start(t); o.stop(t + d + 0.05); };
  const go = (w, fn) => { const c = ac(); if (!c) return; fn(w == null ? c.currentTime : w); };
  return {
    get enabled() { return enabled; },
    setEnabled(v) { enabled = v; try { localStorage.setItem("nc-sound", v ? "on" : "off"); } catch (e) {} if (!v && stat) stat.g.gain.value = 0; },
    now() { const c = ac(); return c ? c.currentTime : 0; },
    kick: (w) => go(w, (t) => osc(t, "sine", 160, 42, 0.42, 1)),
    snare: (w) => go(w, (t) => { noise(t, 0.2, "highpass", 1400, 0.7, 0.55); osc(t, "triangle", 200, 150, 0.11, 0.35); }),
    hat: (w, open) => go(w, (t) => noise(t, open ? 0.32 : 0.05, "highpass", 7500, 0.8, 0.3)),
    tom: (f, w) => go(w, (t) => osc(t, "sine", f || 140, (f || 140) * 0.62, 0.38, 0.8)),
    crash: (w) => go(w, (t) => { noise(t, 1.5, "highpass", 4200, 0.4, 0.4); noise(t, 0.6, "bandpass", 9000, 1, 0.2); }),
    ride: (w) => go(w, (t) => { noise(t, 0.8, "bandpass", 6800, 2.5, 0.22); osc(t, "triangle", 3150, null, 0.5, 0.04); }),
    click: (accent, w) => go(w, (t) => osc(t, "square", accent ? 1760 : 1320, null, 0.035, 0.22)),
    tone: (f, d = 0.3, type = "triangle", w, p = 0.22) => go(w, (t) => osc(t, type, f, null, d, p)),
    staticLevel(v) {
      if (!ctx && v <= 0) return;
      const c = ac(); if (!c) return;
      if (!stat) { const s = c.createBufferSource(); s.buffer = nb(); s.loop = true; const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 0.6; const g = c.createGain(); g.gain.value = 0; s.connect(f).connect(g).connect(master); s.start(); stat = { g }; }
      stat.g.gain.setTargetAtTime(Math.max(0, v) * 0.08, c.currentTime, 0.05);
    },
  };
})();

/* ---------------- centrepieces register here ---------------- */
const HEROES = [];

/* Radio: a mid-century table radio. AM is the day job, FM is things I make for fun. */
HEROES.push({
  key:"radio", name:"Table radio", blurb:"AM for the day job, FM for fun",
  head:["The day job on AM.","Things I make for fun on FM."],
  day:"AM", fun:"FM",
  hint:"Drag the dial or turn the knob. Arrow keys step, Page Up and Down seek. Static plays between stations.",
  idle:"· · · static · · ·",
  css:`
.h-radio .radio{background:var(--plate);border:1px solid var(--plate-edge);border-radius:22px;padding:14px;display:grid;gap:14px;box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 24px 40px -28px rgba(0,0,0,.45)}
@container site (min-width:820px){.h-radio .radio{grid-template-columns:30% minmax(0,1fr);padding:20px;gap:20px}}
.h-radio .grille{border-radius:14px;background-color:var(--grille);background-image:radial-gradient(circle,var(--hole) 0 2.2px,transparent 2.6px);background-size:11px 11px;min-height:64px;position:relative;overflow:hidden}
.h-radio .grille span{position:absolute;left:14px;bottom:12px;font:800 12px var(--display);letter-spacing:.12em;background:var(--plate);padding:4px 8px 3px;border-radius:4px}
@container site (max-width:819px){.h-radio .grille{order:3;min-height:44px}}
.h-radio .controls{display:grid;gap:14px;min-width:0}
.h-radio .window{position:relative;background:var(--glass);border-radius:12px;border:1px solid var(--plate-edge);padding:14px 14px 10px;cursor:ew-resize;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;box-shadow:inset 0 2px 6px rgba(0,0,0,.12)}
.h-radio .window svg{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 0 3px var(--glow))}
.h-radio .window svg text{font-family:var(--mono);fill:var(--scale)}
.h-radio .window svg .tk{stroke:var(--scale)}
.h-radio .needle{position:absolute;top:6px;bottom:6px;width:2px;background:var(--signal);border-radius:1px;transform:translateX(-1px);box-shadow:0 0 8px var(--signal);transition:left .25s cubic-bezier(.2,.8,.2,1)}
.h-radio .window.drag .needle{transition:none}
.h-radio .bandname{position:absolute;right:12px;top:8px;font:500 10px var(--mono);letter-spacing:.14em;color:var(--scale);opacity:.75}
.h-radio .dial{display:flex;align-items:baseline;gap:12px;background:var(--panel);border:1px solid var(--plate-edge);border-radius:12px;padding:10px 14px}
.h-radio .dial b{font:700 26px var(--display);font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.h-radio .dial span{font:500 11px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.h-radio .deck{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.h-radio .band{display:inline-flex;background:var(--grille);border-radius:999px;padding:3px;border:1px solid var(--plate-edge)}
.h-radio .band button{border:0;background:none;border-radius:999px;padding:7px 14px;cursor:pointer;display:grid;text-align:left;line-height:1.15}
.h-radio .band button b{font:800 15px var(--display);letter-spacing:.04em}
.h-radio .band button small{font:400 10.5px var(--mono);color:var(--muted)}
.h-radio .band button[aria-pressed="true"]{background:var(--panel);box-shadow:0 1px 3px rgba(0,0,0,.2)}
.h-radio .band button[aria-pressed="true"] b{color:var(--signal)}
.h-radio .key{width:44px;height:36px;border-radius:8px;border:1px solid var(--plate-edge);background:var(--panel);cursor:pointer;font:500 13px var(--mono);box-shadow:0 2px 0 var(--plate-edge)}
.h-radio .key:active{transform:translateY(2px);box-shadow:none}
.h-radio .knob{margin-left:auto;width:62px;height:62px;border-radius:50%;background:radial-gradient(circle at 50% 40%,var(--knob-cap),var(--knob) 70%);border:1px solid var(--plate-edge);position:relative;cursor:grab;touch-action:none;box-shadow:0 6px 10px -4px rgba(0,0,0,.45)}
.h-radio .knob::before{content:"";position:absolute;inset:-5px;border-radius:50%;background:repeating-conic-gradient(var(--plate-edge) 0 2deg,transparent 2deg 10deg);-webkit-mask:radial-gradient(circle,transparent 0 31px,#000 32px);mask:radial-gradient(circle,transparent 0 31px,#000 32px)}
.h-radio .knob i{position:absolute;left:50%;top:7px;width:3px;height:14px;margin-left:-1.5px;border-radius:2px;background:var(--signal)}
`,
  mount(el,api){
    const {WORK,FUN,readout,snd}=api;
    el.innerHTML=`<div class="radio">
      <div class="grille" aria-hidden="true"><span>NC · 2026</span></div>
      <div class="controls">
        <div class="window" role="slider" tabindex="0" aria-label="Tuning dial" aria-valuemin="0" aria-valuemax="100"><svg class="scale" viewBox="0 0 1000 74" aria-hidden="true"></svg><span class="bandname"></span><div class="needle"></div></div>
        <div class="dial"><b class="fq"></b><span class="bn"></span></div>
        <div class="deck">
          <div class="band" role="group" aria-label="Band"><button data-band="AM"><b>AM</b><small>The day job</small></button><button data-band="FM"><b>FM</b><small>For fun</small></button></div>
          <div style="display:flex;gap:6px"><button class="key" data-seek="-1" aria-label="Seek down">◀◀</button><button class="key" data-seek="1" aria-label="Seek up">▶▶</button></div>
          <div class="knob" role="slider" tabindex="0" aria-label="Tuning knob"><i></i></div>
        </div>
      </div></div>`;
    const q=s=>el.querySelector(s),qa=s=>[...el.querySelectorAll(s)];
    const AMF=[600,820,1010,1180,1350,1520];
    const FMF=FUN.map((_,i)=>{let v=+(88.3+i*((107.3-88.3)/(FUN.length-1))).toFixed(1);if(Math.round(v*10)%2===0)v=+(v+.1).toFixed(1);return v});
    const BANDS={
      AM:{min:530,max:1700,step:10,unit:"kHz",fmt:v=>`${v}`,labels:[54,60,70,80,100,120,140,160],lab:v=>v*10,name:"The day job",f:AMF,kind:"work"},
      FM:{min:87.9,max:108.1,step:.2,unit:"MHz",fmt:v=>v.toFixed(1),labels:[88,90,92,94,96,98,100,102,104,106,108],lab:v=>v,name:"For fun",f:FMF,kind:"fun"}};
    let band="FM",freq=FMF[7];
    const win=q(".window"),needle=q(".needle"),knob=q(".knob"),svg=q(".scale");
    const B=()=>BANDS[band],pct=f=>(f-B().min)/(B().max-B().min);
    const draw=()=>{const b=B(),p=[];const total=Math.round((b.max-b.min)/b.step);
      for(let k=0;k<=total;k++){const x=pct(b.min+k*b.step)*1000,m=k%5===0;p.push(`<line class="tk" x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${m?30:36}" y2="44" stroke-width="${m?1.4:.8}"/>`)}
      b.labels.forEach(l=>p.push(`<text x="${pct(b.lab(l))*1000}" y="66" font-size="15" text-anchor="middle">${l}</text>`));
      b.f.forEach(f=>p.push(`<circle cx="${pct(f)*1000}" cy="16" r="4.5" fill="${band==="AM"?"var(--day)":"var(--signal)"}"/>`));
      svg.innerHTML=p.join("");q(".bandname").textContent=`${band} · ${b.unit}`;qa(".band button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.band===band))};
    const nearest=()=>{let bi=0,bd=1e9;B().f.forEach((f,i)=>{const d=Math.abs(f-freq);if(d<bd){bd=d;bi=i}});return{i:bi,d:bd}};
    let last=null,interacted=false;
    function render(){const b=B(),p=pct(freq);
      needle.style.left=`calc(14px + ${(p*100).toFixed(3)}% - ${(p*28).toFixed(2)}px)`;knob.style.transform=`rotate(${(p*300-150).toFixed(1)}deg)`;
      win.setAttribute("aria-valuenow",Math.round(p*100));win.setAttribute("aria-valuetext",`${b.fmt(freq)} ${b.unit}`);
      q(".fq").textContent=b.fmt(freq);q(".bn").textContent=`${b.unit} · ${band} · ${b.name}`;
      const n=nearest(),tuned=n.d<b.step*1.01,key=tuned?band+n.i:null;
      if(tuned){if(key!==last)readout.item(b.kind,n.i,`${band} ${b.fmt(b.f[n.i])} · ${b.name}`)}
      else readout.clear("· · · static · · ·",`Nearest: ${(b.kind==="work"?WORK:FUN)[n.i].n}`,`${band} ${b.fmt(freq)}`);
      last=key;if(interacted)snd.staticLevel(tuned?0:Math.min(1,n.d/(b.step*4)))}
    const clamp=v=>Math.min(B().max,Math.max(B().min,v));
    const snapStep=v=>+(B().min+Math.round((v-B().min)/B().step)*B().step).toFixed(1);
    const setF=(v,snap)=>{freq=snapStep(clamp(v));if(snap){const n=nearest();if(n.d<B().step*2.5)freq=B().f[n.i]}render()};
    const seek=d=>{const l=B().f;const nx=d>0?l.find(f=>f>freq+1e-6):[...l].reverse().find(f=>f<freq-1e-6);freq=nx??(d>0?l[0]:l[l.length-1]);render()};
    const touch=()=>{interacted=true};
    qa(".band button").forEach(b=>b.onclick=()=>{touch();if(band===b.dataset.band)return;band=b.dataset.band;draw();freq=B().f[band==="AM"?B().f.length-1:0];render()});
    qa("[data-seek]").forEach(b=>b.onclick=()=>{touch();seek(+b.dataset.seek)});
    const fromX=x=>{const r=win.getBoundingClientRect();const p=Math.min(1,Math.max(0,(x-r.left-14)/(r.width-28)));return B().min+p*(B().max-B().min)};
    win.addEventListener("pointerdown",e=>{touch();win.setPointerCapture(e.pointerId);win.classList.add("drag");setF(fromX(e.clientX));
      const mv=ev=>setF(fromX(ev.clientX)),up=()=>{win.classList.remove("drag");setF(freq,true);win.removeEventListener("pointermove",mv);win.removeEventListener("pointerup",up);win.removeEventListener("pointercancel",up)};
      win.addEventListener("pointermove",mv);win.addEventListener("pointerup",up);win.addEventListener("pointercancel",up)});
    knob.addEventListener("pointerdown",e=>{touch();knob.setPointerCapture(e.pointerId);const r=knob.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let a0=Math.atan2(e.clientY-cy,e.clientX-cx);
      const mv=ev=>{const a=Math.atan2(ev.clientY-cy,ev.clientX-cx);let d=a-a0;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;a0=a;freq=clamp(freq+d/(Math.PI*2)*(B().max-B().min)*.6);win.classList.add("drag");render()};
      const up=()=>{win.classList.remove("drag");setF(freq,true);knob.removeEventListener("pointermove",mv);knob.removeEventListener("pointerup",up);knob.removeEventListener("pointercancel",up)};
      knob.addEventListener("pointermove",mv);knob.addEventListener("pointerup",up);knob.addEventListener("pointercancel",up)});
    const keys=e=>{touch();const s=B().step;if(e.key==="ArrowRight"||e.key==="ArrowUp"){e.preventDefault();setF(freq+s)}else if(e.key==="ArrowLeft"||e.key==="ArrowDown"){e.preventDefault();setF(freq-s)}else if(e.key==="PageUp"){e.preventDefault();seek(1)}else if(e.key==="PageDown"){e.preventDefault();seek(-1)}};
    win.onkeydown=keys;knob.onkeydown=keys;
    draw();render();
    return{destroy(){snd.staticLevel(0)}};
  }
});

/* Hold the groove: a practice pad and a click. The click is the day job; every hit in the pocket lands a fill, one per app made for fun. */
HEROES.push({
  key:"groove", name:"Hold the groove", blurb:"Tap along with the click",
  head:["The day job keeps time.","Things I make for fun are the fills."],
  day:"The click", fun:"The fills",
  hint:"Press Start, let the four-click count-in go by, then hit the pad on every click. Space or Enter hits it from the keyboard. A hit within 25 ms lands a fill.",
  idle:"Press Start and play along", idleLine:"Sixteen beats after a four-click count-in",
  css:`
.h-groove .gv{background:var(--plate);border:1px solid var(--plate-edge);border-radius:22px;padding:14px;display:grid;gap:12px;grid-template-areas:"metro" "pad" "chart" "stats" "fills";box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 24px 40px -28px rgba(0,0,0,.45)}
@container site (min-width:820px){.h-groove .gv{grid-template-columns:290px minmax(0,1fr);grid-template-areas:"pad metro" "pad chart" "pad stats" "fills fills";padding:20px;gap:14px 22px;align-items:start}}
.h-groove .padwrap{grid-area:pad;display:grid;place-items:center;padding:4px 0}
@container site (min-width:820px){.h-groove .padwrap{align-self:center;padding:0}}
.h-groove .pad{width:min(232px,72%);aspect-ratio:1;border-radius:50%;border:0;padding:0;position:relative;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;
  background:radial-gradient(circle at 50% 35%,#34312c 0,#1a1917 55%,#0c0b0a 100%);
  box-shadow:0 22px 30px -18px rgba(0,0,0,.7),0 0 0 1px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.14),inset 0 -8px 14px rgba(0,0,0,.6)}
@container site (min-width:820px){.h-groove .pad{width:100%}.h-groove .pad .stamp{font-size:9px;letter-spacing:.2em}}
.h-groove .pad:focus-visible{outline:3px solid var(--signal);outline-offset:5px}
.h-groove .pad .bevel{position:absolute;inset:4%;border-radius:50%;background:radial-gradient(circle,transparent 62%,rgba(255,255,255,.05) 66%,transparent 70%);pointer-events:none}
.h-groove .pad .stamp{position:absolute;left:0;right:0;bottom:4.2%;font:500 8px var(--mono);letter-spacing:.14em;color:#77716A;text-transform:uppercase;pointer-events:none}
.h-groove .pad .stamp.t{bottom:auto;top:4.6%}
.h-groove .gum{position:absolute;inset:14%;border-radius:50%;pointer-events:none;overflow:hidden;
  background:radial-gradient(circle at 44% 38%,#DEAE6D 0,#C9934F 38%,#AE783E 74%,#8F5F2E 100%);
  box-shadow:inset 0 2px 2px rgba(255,236,200,.35),inset 0 -6px 12px rgba(60,30,8,.45),0 2px 0 #050504,0 5px 10px rgba(0,0,0,.55)}
.h-groove .gum::before{content:"";position:absolute;inset:0;border-radius:50%;background:repeating-radial-gradient(circle,rgba(255,255,255,.035) 0 1px,transparent 1px 4px);mix-blend-mode:overlay}
.h-groove .gum .wear{position:absolute;left:31%;top:33%;width:36%;height:32%;border-radius:50%;background:radial-gradient(ellipse,rgba(70,38,12,.32) 0,rgba(70,38,12,.16) 45%,transparent 72%)}
.h-groove .gum .mk{position:absolute;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:radial-gradient(circle,rgba(40,20,4,.5),transparent 70%);animation:gv-mk .7s ease-out forwards}
@keyframes gv-mk{from{opacity:1;transform:scale(.6)}to{opacity:0;transform:scale(1.5)}}
.h-groove .pad.sq .gum{animation:gv-sq .13s ease-out}
@keyframes gv-sq{30%{transform:scale(.972);filter:brightness(.94)}100%{transform:none}}
.h-groove .pad.fl .gum{filter:brightness(1.1)}

.h-groove .metro{grid-area:metro;background:var(--panel);border:1px solid var(--plate-edge);border-radius:14px;padding:10px 12px 10px;display:grid;gap:9px;min-width:0}
.h-groove .mlabel{line-height:1.4;border:0;background:none;padding:0;text-align:left;cursor:pointer;font:500 11px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--day)}
.h-groove .mlabel span{color:var(--muted)}
.h-groove .mrow{display:flex;align-items:center;gap:8px;min-width:0}
.h-groove .bpmbox{border:1px solid var(--plate-edge);background:var(--glass);border-radius:10px;padding:4px 10px 3px;display:flex;align-items:baseline;gap:5px;cursor:pointer;box-shadow:inset 0 2px 5px rgba(0,0,0,.1)}
.h-groove .bpmbox b{font:800 26px/1.05 var(--display);font-variant-numeric:tabular-nums;color:var(--text);min-width:2.1em;text-align:right}
.h-groove .bpmbox small{font:500 10px var(--mono);letter-spacing:.12em;color:var(--muted)}
.h-groove .stp{width:38px;height:38px;border-radius:9px;border:1px solid var(--plate-edge);background:var(--plate);cursor:pointer;font:600 19px/1 var(--body);box-shadow:0 2px 0 var(--plate-edge)}
.h-groove .stp:active:not(:disabled){transform:translateY(2px);box-shadow:none}
.h-groove .stp:disabled{opacity:.4;cursor:default}
.h-groove .go{margin-left:auto;min-width:78px;height:40px;border-radius:999px;border:0;background:var(--day);color:var(--panel);font:800 15px var(--display);letter-spacing:.02em;cursor:pointer;box-shadow:0 2px 0 rgba(0,0,0,.25)}
.h-groove .go[aria-pressed="true"]{background:var(--text)}
.h-groove .leds{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.h-groove .leds i{height:9px;border-radius:5px;background:var(--lamp-off);display:block}
.h-groove .leds i.on{background:var(--day);box-shadow:0 0 10px var(--day)}
.h-groove .leds i.on.one{background:var(--signal);box-shadow:0 0 10px var(--signal)}
.h-groove .status{margin:0;font:500 11px var(--mono);letter-spacing:.04em;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.h-groove .chart{grid-area:chart;background:var(--panel);border:1px solid var(--plate-edge);border-radius:14px;padding:8px 10px 4px;min-width:0}
.h-groove .ctag{display:flex;justify-content:space-between;gap:10px;font:500 10.5px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.h-groove .ctag b{font-weight:500;color:var(--text)}
.h-groove .ctag .ex{color:var(--signal)}
.h-groove .chart svg{display:block;width:100%;margin-top:4px}
.h-groove .chart text{font-family:var(--mono)}

.h-groove .stats{grid-area:stats;margin:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;background:var(--plate-edge);border:1px solid var(--plate-edge);border-radius:12px;overflow:hidden}
@container site (min-width:820px){.h-groove .stats{grid-template-columns:repeat(3,minmax(0,.7fr)) minmax(0,1.6fr)}}
.h-groove .stats div{background:var(--panel);padding:7px 10px 6px;min-width:0}
.h-groove .stats dt{font:500 10px var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.h-groove .stats dd{margin:0;font:800 20px/1.2 var(--display);font-variant-numeric:tabular-nums;white-space:nowrap}
.h-groove .stats dd small{font:500 11px var(--mono);color:var(--muted);margin-left:3px}
.h-groove .stats .tend{grid-column:1/-1}
@container site (min-width:820px){.h-groove .stats .tend{grid-column:auto}}
.h-groove .stats .tend dd{font-size:18px;white-space:normal}

.h-groove .fills{grid-area:fills;display:grid;gap:8px;min-width:0}
.h-groove .fhead{display:flex;justify-content:space-between;gap:10px;font:500 11px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--signal)}
.h-groove .fhead b{font-weight:500;color:var(--muted)}
.h-groove .sqs{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:6px}
@container site (min-width:820px){.h-groove .sqs{grid-template-columns:repeat(18,minmax(0,1fr));gap:7px}}
.h-groove .sqs button{aspect-ratio:1;border:0;border-radius:6px;padding:0;cursor:pointer;background:var(--panel);position:relative;max-height:44px}
.h-groove .sqs button::after{content:"";position:absolute;inset:0;border-radius:6px;box-shadow:inset 0 0 0 2px var(--c);opacity:.4}
.h-groove .sqs button.lit{background:var(--c);box-shadow:0 0 12px -2px var(--c)}
.h-groove .sqs button.lit::after{opacity:0}
.h-groove .sqs button.pop{animation:gv-pop .35s ease-out}
@keyframes gv-pop{40%{transform:scale(1.22)}100%{transform:none}}
`,
  mount(el,api){
    const {WORK,FUN,readout,snd}=api;
    const N_IN=4,N=16,POCKET=20,LAND=25;
    el.innerHTML=`<div class="gv">
      <div class="padwrap"><button class="pad" aria-label="Practice pad. Hit it on each click."><span class="bevel"></span><span class="stamp t">Gum rubber · 12 in</span><span class="gum"><span class="wear"></span></span><span class="stamp">Practice</span></button></div>
      <div class="metro">
        <button class="mlabel" aria-label="The click, steady like the day job. Show the day job.">The click <span>· steady, like the day job</span></button>
        <div class="mrow">
          <button class="bpmbox" aria-label="Tempo. Show the day job."><b class="bpm">96</b><small>BPM</small></button>
          <button class="stp" data-d="-4" aria-label="Slower">−</button><button class="stp" data-d="4" aria-label="Faster">+</button>
          <button class="go" aria-pressed="false">Start</button>
        </div>
        <div class="leds" aria-hidden="true"><i class="one"></i><i></i><i></i><i></i></div>
        <p class="status" aria-live="polite"></p>
      </div>
      <div class="chart"><div class="ctag"><span class="ct"></span><b class="last"></b></div><svg role="img"></svg></div>
      <dl class="stats">
        <div><dt>Hits</dt><dd class="s-n"></dd></div>
        <div><dt>p50</dt><dd class="s-50"></dd></div>
        <div><dt>p99</dt><dd class="s-99"></dd></div>
        <div class="tend"><dt>Tendency</dt><dd class="s-t"></dd></div>
      </dl>
      <div class="fills"><div class="fhead"><span>Fills landed</span><b class="fc"></b></div><div class="sqs" role="group" aria-label="Fills, one per app made for fun"></div></div>
    </div>`;
    const q=s=>el.querySelector(s),qa=s=>[...el.querySelectorAll(s)];
    const pad=q(".pad"),gum=q(".gum"),svg=q(".chart svg"),goB=q(".go"),leds=qa(".leds i"),status=q(".status");
    let bpm=96,run=null,started=false,timers=new Set(),ro=null;
    const later=(fn,ms)=>{const t=setTimeout(()=>{timers.delete(t);fn()},ms);timers.add(t);return t};
    const fmt=ms=>`${ms<0?"−":"+"}${Math.abs(Math.round(ms))}`;

    // example run so the page is never empty: a player who rushes a little and misses beat 11
    const EX=[-14,-9,-18,-6,-23,-11,-4,-16,-27,-12,null,-19,-34,-10,-5,-13];
    let hits=EX.map((ms,i)=>ms==null?null:{b:i+1,ms}).filter(Boolean),example=true,runBpm=96;
    const lit=FUN.map((_,i)=>i<4);let nextFill=4;

    /* ---------- chart ---------- */
    function drawChart(){
      const W=Math.max(240,Math.round(svg.getBoundingClientRect().width)||600),sm=W<480,H=sm?150:166,fs=sm?9:10;
      const L=sm?80:84,R=6,T=8,B=20,pw=W-L-R,ph=H-T-B;
      const X=b=>L+pw*(b-.5)/N,Y=ms=>T+ph/2+Math.max(-80,Math.min(80,ms))/80*(ph/2);
      const p=[],gx=L-6;
      p.push(`<rect x="${L}" y="${Y(-POCKET)}" width="${pw}" height="${Y(POCKET)-Y(-POCKET)}" fill="var(--signal-soft)" rx="3"/>`);
      [4.5,8.5,12.5].forEach(b=>p.push(`<line x1="${X(b)}" x2="${X(b)}" y1="${T}" y2="${T+ph}" stroke="var(--rule)" stroke-dasharray="2 3"/>`));
      [-80,80].forEach(v=>p.push(`<line x1="${L}" x2="${L+pw}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--rule)"/>`));
      p.push(`<line x1="${L}" x2="${L+pw}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--day)" stroke-width="1.5"/>`);
      p.push(`<text x="${gx}" y="${Y(0)+3.5}" font-size="${fs}" fill="var(--day)" text-anchor="end">On the click</text>`);
      p.push(`<text x="${gx}" y="${Y(POCKET)+fs+3}" font-size="${fs}" fill="var(--signal)" text-anchor="end">In the pocket</text>`);
      p.push(`<text x="${gx}" y="${Y(POCKET)+2*fs+5}" font-size="${fs}" fill="var(--signal)" text-anchor="end">±${POCKET} ms</text>`);
      p.push(`<text x="${gx}" y="${Y(-80)+fs}" font-size="${fs}" fill="var(--muted)" text-anchor="end">80 ms early</text>`);
      p.push(`<text x="${gx}" y="${Y(80)}" font-size="${fs}" fill="var(--muted)" text-anchor="end">80 ms late</text>`);
      p.push(`<text x="${gx}" y="${H-5}" font-size="${fs}" fill="var(--muted)" text-anchor="end">Beat</text>`);
      for(let b=1;b<=N;b++)if(!sm||b%2)p.push(`<text x="${X(b)}" y="${H-5}" font-size="${fs}" text-anchor="middle" fill="${(b-1)%4===0?"var(--text)":"var(--muted)"}" font-weight="${(b-1)%4===0?600:400}">${b}</text>`);
      hits.forEach(h=>{const inP=Math.abs(h.ms)<=POCKET,y=Y(h.ms);
        p.push(inP?`<circle cx="${X(h.b)}" cy="${y}" r="5" fill="var(--signal)"/>`:`<circle cx="${X(h.b)}" cy="${y}" r="4.4" fill="var(--panel)" stroke="var(--text)" stroke-width="1.6"/>`)});
      svg.setAttribute("viewBox",`0 0 ${W} ${H}`);svg.style.height=H+"px";svg.innerHTML=p.join("");
      svg.setAttribute("aria-label",hits.length?`${hits.length} hits plotted against the click. ${tendency()}.`:"No hits yet");
    }
    /* ---------- stats ---------- */
    function tendency(){if(!hits.length)return "No hits yet";const m=hits.reduce((a,h)=>a+h.ms,0)/hits.length,r=Math.round(Math.abs(m));
      if(r<4)return "Dead on";return example?`${m<0?"Rushes":"Drags"} by ${r} ms`:`You ${m<0?"rush":"drag"} by ${r} ms`}
    function stats(final){
      const a=hits.map(h=>Math.abs(h.ms)).sort((x,y)=>x-y),n=a.length,pc=qq=>a[Math.min(n-1,Math.max(0,Math.ceil(qq*n)-1))];
      q(".s-n").innerHTML=`${n}<small>of ${N}</small>`;
      q(".s-50").innerHTML=n&&final?`${Math.round(pc(.5))}<small>ms</small>`:"–";
      q(".s-99").innerHTML=n&&final?`${Math.round(pc(.99))}<small>ms</small>`:"–";
      q(".s-t").textContent=final?tendency():"Listening…";
    }
    const tag=()=>{q(".ct").innerHTML=example?`<span class="ex">Example run</span> · ${runBpm} BPM`:`${run?"Your run":"Your last run"} · ${runBpm} BPM`};
    /* ---------- fills ---------- */
    const sqs=q(".sqs");
    sqs.innerHTML=FUN.map((s,i)=>`<button style="--c:${s.color}" data-i="${i}"></button>`).join("");
    const sqB=qa(".sqs button");
    function drawFills(){sqB.forEach((b,i)=>{b.classList.toggle("lit",lit[i]);b.setAttribute("aria-label",`Fill ${i+1}: ${FUN[i].n}${lit[i]?", landed":", not landed yet"}`)});
      q(".fc").textContent=`${lit.filter(Boolean).length} of ${FUN.length}`}
    function landFill(){const k=nextFill;lit[k]=true;nextFill=(nextFill+1)%FUN.length;drawFills();
      if(!api.reduce){const b=sqB[k];b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop")}
      readout.item("fun",k,"Fill landed")}
    sqs.onclick=e=>{const b=e.target.closest("button");if(!b)return;const i=+b.dataset.i;
      if(lit[i])readout.item("fun",i,`Fill ${i+1} of ${FUN.length}`);
      else readout.set({kind:"fun",i,live:false,tag:`Fill ${i+1} · not landed yet`,name:FUN[i].n,line:`Land a hit within ${LAND} ms of the click to light it`})};

    /* ---------- metronome ---------- */
    const idleStatus=()=>{status.textContent=`Ready · ${N_IN} clicks in, then ${N} beats`};
    const setBpm=v=>{bpm=Math.max(72,Math.min(132,v));q(".bpm").textContent=bpm;q(".bpmbox").setAttribute("aria-label",`${bpm} BPM. Show the day job.`);
      qa(".stp").forEach(b=>b.disabled=!!run||(+b.dataset.d<0?bpm<=72:bpm>=132))};
    qa(".stp").forEach(b=>b.onclick=()=>setBpm(bpm+ +b.dataset.d));
    const showWork=()=>readout.item("work",WORK.length-1,"The click · the day job");
    q(".mlabel").onclick=showWork;q(".bpmbox").onclick=showWork;
    const ledOn=k=>{leds.forEach((l,i)=>l.classList.toggle("on",i===k%4));later(()=>leds[k%4].classList.remove("on"),Math.min(140,run?run.iv*.45:140))};

    function start(){
      if(run)return stop("Stopped");
      if(!started){started=true;lit.fill(false);nextFill=0;drawFills()}
      example=false;hits=[];runBpm=bpm;
      const iv=60000/bpm;run={iv,t0:performance.now()+160,next:0,tos:new Set()};
      goB.textContent="Stop";goB.setAttribute("aria-pressed","true");setBpm(bpm);q(".last").textContent="";
      tag();stats(false);drawChart();status.textContent="Count-in…";
      pad.focus({preventScroll:true});
      tick();run.h=setInterval(tick,25);
    }
    function tick(){if(!run)return;const now=performance.now(),{t0,iv}=run;
      while(run.next<N_IN+N&&t0+run.next*iv<now+120){
        const k=run.next++,at=t0+k*iv;
        if(snd.enabled){const ct=snd.now(),off=ct-performance.now()/1000;snd.click(k%4===0,Math.max(ct,at/1000+off))}
        const to=setTimeout(()=>{run&&run.tos.delete(to);ledOn(k);status.textContent=k<N_IN?`Count-in · ${k+1}`:`Beat ${k-N_IN+1} of ${N} · bar ${Math.floor((k-N_IN)/4)+1}`},Math.max(0,at-now));
        run.tos.add(to)}
      if(now>t0+(N_IN+N-1)*iv+iv*.5)stop("Done · press Start to go again")}
    function stop(msg){if(!run)return;clearInterval(run.h);run.tos.forEach(clearTimeout);run=null;
      leds.forEach(l=>l.classList.remove("on"));goB.textContent="Start";goB.setAttribute("aria-pressed","false");setBpm(bpm);
      status.textContent=msg;tag();stats(true);drawChart()}
    goB.onclick=start;

    /* ---------- the pad ---------- */
    function hit(ts,x,y){
      snd.tone(560,.045,"triangle",undefined,.32);snd.hat();
      if(api.reduce){pad.classList.add("fl");later(()=>pad.classList.remove("fl"),90)}
      else{pad.classList.remove("sq");void pad.offsetWidth;pad.classList.add("sq")}
      const r=gum.getBoundingClientRect();
      const mx=x==null?50+(Math.random()-.5)*14:Math.max(6,Math.min(94,(x-r.left)/r.width*100)),my=y==null?48+(Math.random()-.5)*14:Math.max(6,Math.min(94,(y-r.top)/r.height*100));
      const m=document.createElement("span");m.className="mk";m.style.left=mx+"%";m.style.top=my+"%";if(api.reduce)m.style.animation="none";gum.append(m);later(()=>m.remove(),api.reduce?220:720);
      if(!run){if(started||example)status.textContent="Press Start for the click, then play along";return}
      const j=Math.round((ts-run.t0)/run.iv)-N_IN;
      if(j<0){status.textContent="Wait for the count-in to finish";return}
      if(j>=N)return;
      const off=ts-(run.t0+(j+N_IN)*run.iv);hits.push({b:j+1,ms:off});
      q(".last").textContent=`Last ${fmt(off)} ms ${Math.abs(off)<4?"":off<0?"early":"late"}`.trim();
      stats(false);drawChart();
      if(Math.abs(off)<=LAND)landFill();
    }
    pad.addEventListener("pointerdown",e=>{if(e.button>0)return;e.preventDefault();hit(e.timeStamp||performance.now(),e.clientX,e.clientY)});
    pad.addEventListener("keydown",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();if(!e.repeat)hit(e.timeStamp||performance.now())}});
    pad.addEventListener("click",e=>e.preventDefault());
    pad.addEventListener("animationend",()=>pad.classList.remove("sq"));

    if(window.ResizeObserver){ro=new ResizeObserver(()=>drawChart());ro.observe(svg)}
    setBpm(96);idleStatus();tag();stats(true);drawFills();drawChart();
    return{destroy(){if(run){clearInterval(run.h);run.tos.forEach(clearTimeout);run=null}timers.forEach(clearTimeout);timers.clear();ro&&ro.disconnect()}};
  }
});

/* Road case: a touring flight case. Stickers on the lid are the fun apps; the day job is packed in foam inside. */
HEROES.push({
  key:"case", name:"Road case", blurb:"Latches, foam and stickers",
  head:["The day job travels in foam.","Things I make for fun are the stickers on the lid."],
  day:"Packed in foam", fun:"Stickers on the lid",
  hint:"Tap a sticker to peel it up. Flip both latches to open the case; the day job is packed inside.",
  idle:"Eighteen stickers, years of use", idleLine:"Flip both latches to see what's packed inside",
  css:`
.h-case .rc{--tolex:#1C1B1A;--alu:linear-gradient(180deg,#F1F2F2,#B9BDC1 45%,#8E9398 55%,#D6D9DC);--stencil:#E9E2D0;
  display:grid;gap:0;max-width:720px;margin:0 auto;padding-top:16px}
.h-case .lidw{position:relative;min-width:0;container:lid/inline-size}
.h-case .lid{position:relative;aspect-ratio:16/10;border-radius:12px;background:var(--alu);
  box-shadow:0 1px 0 rgba(255,255,255,.6) inset,0 22px 34px -22px rgba(0,0,0,.6),0 0 0 1px rgba(0,0,0,.35)}
.h-case .face{position:absolute;inset:2.6cqw;border-radius:4px;overflow:hidden;background-color:var(--tolex);
  background-image:radial-gradient(ellipse at 30% 20%,rgba(255,255,255,.07),transparent 55%),radial-gradient(ellipse at 80% 90%,rgba(255,255,255,.05),transparent 40%),
  radial-gradient(rgba(255,255,255,.06) .8px,transparent 1.3px),radial-gradient(rgba(0,0,0,.5) .8px,transparent 1.4px);
  background-size:100% 100%,100% 100%,4px 4px,5px 5px;background-position:0 0,0 0,0 0,2px 1px;
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.6),inset 0 3px 6px rgba(0,0,0,.6)}
.h-case .ball{position:absolute;width:5.2cqw;height:5.2cqw;min-width:18px;min-height:18px;border-radius:50%;z-index:4;pointer-events:none;
  background:radial-gradient(circle at 35% 30%,#fff 0 8%,#D9DCDF 22%,#8D9297 62%,#5D6166 100%);box-shadow:0 2px 4px rgba(0,0,0,.45)}
.h-case .ball.tl{left:-1.2cqw;top:-1.2cqw}.h-case .ball.tr{right:-1.2cqw;top:-1.2cqw}.h-case .ball.bl{left:-1.2cqw;bottom:-1.2cqw}.h-case .ball.br{right:-1.2cqw;bottom:-1.2cqw}
.h-case .handle{position:absolute;left:50%;top:-15px;width:30%;max-width:190px;height:22px;transform:translateX(-50%);z-index:1;pointer-events:none}
.h-case .handle::before{content:"";position:absolute;inset:0 8% auto;height:16px;border-radius:9px 9px 3px 3px;background:linear-gradient(#3A3937,#121110);box-shadow:inset 0 2px 0 rgba(255,255,255,.12)}
.h-case .handle::after{content:"";position:absolute;left:0;right:0;bottom:0;height:10px;border-radius:3px;background:var(--alu);box-shadow:0 1px 2px rgba(0,0,0,.4)}
.h-case .sten{position:absolute;left:0;right:0;top:3.2%;text-align:center;font:800 calc(2.25cqw * var(--k,1))/1 var(--display);letter-spacing:.2em;color:var(--stencil);opacity:.82;white-space:nowrap;
  -webkit-mask:repeating-linear-gradient(90deg,#000 0 7px,rgba(0,0,0,.55) 7px 8px),linear-gradient(#000,#000);mask:repeating-linear-gradient(97deg,#000 0 9px,rgba(0,0,0,.6) 9px 10px)}
@container lid (max-width:520px){.h-case .lid{aspect-ratio:1}.h-case .face{--k:1.25}.h-case .face .st{left:var(--px);top:var(--py)}}
.h-case .st{position:absolute;left:var(--x);top:var(--y);width:calc(var(--w) * 1cqw * var(--k,1));aspect-ratio:1;padding:0;border:0;background:none;cursor:pointer;
  transform:translate(-50%,-50%) rotate(var(--r));z-index:var(--z);filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.6));transition:transform .25s cubic-bezier(.2,.9,.3,1.2),filter .25s}
.h-case .st img{display:block;width:100%;height:100%;filter:saturate(var(--sat,1)) brightness(var(--bri,1));pointer-events:none;-webkit-user-drag:none;user-select:none;transition:clip-path .3s}
.h-case .st .pl{position:absolute;right:4%;bottom:4%;width:30%;height:30%;transform:scale(0);transform-origin:100% 100%;transition:transform .3s cubic-bezier(.2,.9,.3,1.2);
  clip-path:polygon(0 0,100% 0,0 100%);background:linear-gradient(135deg,#F3EEE2 0,#DCD4C2 60%,#BDB39E 100%);filter:drop-shadow(-2px -2px 2px rgba(0,0,0,.35))}
.h-case .st:hover{filter:drop-shadow(0 3px 3px rgba(0,0,0,.6))}
.h-case .st.lift{z-index:40;transform:translate(-50%,-50%) rotate(calc(var(--r) - 5deg)) translateY(-1.5cqw) scale(1.08);filter:drop-shadow(0 1.4cqw 1.4cqw rgba(0,0,0,.6))}
.h-case .st.lift img{clip-path:polygon(0 0,100% 0,100% 74%,74% 100%,0 100%)}
.h-case .st.lift .pl{transform:scale(1)}
.h-case .st:focus-visible{outline:2px solid #FFD24A;outline-offset:3px;border-radius:22%}
.h-case .base{position:relative;min-width:0}
.h-case .inside{display:none;position:relative;border-radius:10px 10px 0 0;padding:10px;background:var(--alu);box-shadow:0 0 0 1px rgba(0,0,0,.35)}
.h-case .foam{border-radius:6px;padding:10px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;
  background-color:#55585C;background-image:radial-gradient(circle,#7C8085 0 22%,#63676B 45%,rgba(0,0,0,0) 70%),radial-gradient(circle,#4A4D51 0 25%,rgba(0,0,0,0) 65%);
  background-size:14px 14px,14px 14px;background-position:0 0,7px 7px;box-shadow:inset 0 3px 8px rgba(0,0,0,.55)}
@container site (min-width:820px){.h-case .foam{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;padding:14px}}
.h-case .cut{appearance:none;border:0;cursor:pointer;min-width:0;border-radius:12px;padding:10px 8px 9px;display:grid;justify-items:center;gap:6px;
  background:radial-gradient(ellipse at 50% 40%,#3B3D40,#26282A);box-shadow:inset 0 6px 12px rgba(0,0,0,.75),inset 0 -1px 0 rgba(255,255,255,.12),0 1px 0 rgba(255,255,255,.18);transition:transform .15s}
.h-case .cut svg{width:100%;max-width:120px;height:auto;display:block;filter:drop-shadow(0 3px 2px rgba(0,0,0,.6));transition:transform .2s}
.h-case .cut b{font:800 12px/1 var(--display);letter-spacing:.16em;color:var(--stencil);white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.h-case .cut small{font:500 10px/1 var(--mono);letter-spacing:.1em;color:#A9ADB1}
.h-case .cut:hover svg,.h-case .cut[aria-current="true"] svg{transform:translateY(-3px)}
.h-case .cut[aria-current="true"]{box-shadow:inset 0 6px 12px rgba(0,0,0,.75),0 0 0 2px #8EA8FF}
.h-case .cut:focus-visible{outline:2px solid #FFD24A;outline-offset:2px}
.h-case .lip{position:relative;height:56px;border-radius:0 0 12px 12px;background-color:var(--tolex);
  background-image:linear-gradient(180deg,#C9CCD0,#8C9196 70%,#5F6368) ,radial-gradient(rgba(255,255,255,.06) .8px,transparent 1.3px);background-size:100% 7px,4px 4px;background-repeat:no-repeat,repeat;background-position:0 100%,0 0;
  box-shadow:0 0 0 1px rgba(0,0,0,.35),0 18px 26px -18px rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center}
.h-case .lip .tag{font:800 10px var(--mono);letter-spacing:.2em;color:var(--stencil);opacity:.7}
.h-case .close{display:none;appearance:none;border:1px solid #6E7378;border-radius:9px;background:var(--alu);color:#1C1B1A;font:800 13px var(--display);padding:8px 14px;cursor:pointer;box-shadow:0 2px 0 #4D5156}
.h-case .close:active{transform:translateY(2px);box-shadow:none}
.h-case .close:focus-visible,.h-case .latch:focus-visible{outline:2px solid #FFD24A;outline-offset:2px}
.h-case .latch{position:absolute;top:-18px;width:58px;height:46px;padding:0;border:0;background:none;cursor:pointer;z-index:6}
.h-case .latch.l{left:16%}.h-case .latch.r{right:16%}
.h-case .latch .plate{position:absolute;inset:6px 4px 0;border-radius:6px;background:var(--alu);box-shadow:0 2px 3px rgba(0,0,0,.5),inset 0 0 0 1px rgba(0,0,0,.25)}
.h-case .latch .plate::before,.h-case .latch .plate::after{content:"";position:absolute;width:4px;height:4px;border-radius:50%;background:#6A6F74;top:4px;left:5px}
.h-case .latch .plate::after{left:auto;right:5px}
.h-case .latch .hook{position:absolute;left:50%;top:0;width:18px;height:10px;margin-left:-9px;border-radius:3px 3px 0 0;background:#9CA1A6;border:1px solid #5A5E62;transition:transform .2s}
.h-case .latch .wing{position:absolute;left:8px;right:8px;top:20px;height:16px;transition:transform .25s cubic-bezier(.3,1.4,.5,1);transform-origin:50% 0}
.h-case .latch .wing::before{content:"";position:absolute;inset:0;clip-path:polygon(0 0,42% 30%,58% 30%,100% 0,100% 100%,58% 70%,42% 70%,0 100%);background:linear-gradient(#E9EBED,#878C91)}
.h-case .latch .wing::after{content:"";position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff,#7B8085)}
.h-case .latch[aria-pressed="true"] .wing{transform:translateY(4px) rotateX(180deg) scaleY(.7) rotate(90deg)}
.h-case .latch[aria-pressed="true"] .hook{transform:translateY(-7px) rotate(-18deg)}
.h-case .rc.open .inside{display:block}
.h-case .rc.open .lip{border-radius:0 0 12px 12px}
.h-case .rc.open .close{display:inline-block}
.h-case .rc.open .lip .tag{display:none}
.h-case .rc.open .lidw{width:90%;margin:0 auto 22px}
.h-case .rc.open .lid{transform:perspective(900px) rotateX(10deg);transform-origin:50% 100%}
@container site (min-width:820px){
  .h-case .rc.open{max-width:none;grid-template-columns:minmax(0,38%) minmax(0,1fr);gap:28px;align-items:center}
  .h-case .rc.open .lidw{width:auto;margin:0}
  .h-case .rc.open .lid{transform:perspective(1100px) rotateY(12deg) scale(.9);transform-origin:100% 50%}
}
.h-case .rc.anim .lid{animation:h-case-swing .55s cubic-bezier(.2,.8,.3,1)}
.h-case .rc.anim .inside{animation:h-case-in .45s ease-out}
@keyframes h-case-swing{from{transform:none}}
@keyframes h-case-in{from{opacity:0;transform:translateY(10px)}}
.h-case.rm .st,.h-case.rm .st .pl,.h-case.rm .latch .wing,.h-case.rm .latch .hook,.h-case.rm .cut,.h-case.rm .cut svg{transition:none}
.h-case.rm .rc.anim .lid,.h-case.rm .rc.anim .inside{animation:none}
`,
  mount(el,api){
    const {WORK,FUN,readout,snd,esc}=api;
    // Stickers: the real app icons, worn. Positions are a jittered grid, the same on every visit.
    let seed=20161106;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
    const wide=[],sq=[];
    for(let r=0;r<3;r++)for(let c=0;c<6;c++)wide.push([10+c*16,30+r*26]);
    for(let r=0;r<4;r++)for(let c=0;c<5;c++)sq.push([13+c*18.5,22+r*21]);
    // the two real products sit in the middle of the lid
    const order=FUN.map((_,i)=>i).sort((a,b)=>(a<2?-1:0)-(b<2?-1:0)||rnd()-.5);
    const wideCells=[8,9,...[0,1,2,3,4,5,6,7,10,11,12,13,14,15,16,17]],sqCells=[6,8,...[0,1,2,3,4,5,7,9,10,11,12,13,14,16,17,18]];
    const stickers=order.map((i,k)=>{const f=FUN[i],[x,y]=wide[wideCells[k]],[px,py]=sq[sqCells[k]];
      const w=i<2?19:12.5+rnd()*2.5,j=()=>(rnd()-.5);
      const st=[`--x:${(x+j()*6).toFixed(1)}%`,`--y:${(y+j()*8).toFixed(1)}%`,`--px:${(px+j()*5).toFixed(1)}%`,`--py:${(py+j()*6).toFixed(1)}%`,`--w:${w.toFixed(1)}`,
        `--r:${(j()*24).toFixed(1)}deg`,`--z:${i<2?20:3+Math.floor(rnd()*14)}`,`--sat:${(.82+rnd()*.18).toFixed(2)}`,`--bri:${(.94+rnd()*.08).toFixed(2)}`];
      return `<button class="st" data-i="${i}" style="${st.join(";")}" aria-label="${esc(f.n)} sticker"><img src="${esc(f.sticker)}" alt="" width="150" height="150" loading="lazy" decoding="async"><span class="pl"></span></button>`}).join("");
    const G=[
      // drive
      `<rect x="14" y="6" width="92" height="52" rx="5" fill="#A7ABB0"/><rect x="18" y="10" width="84" height="44" rx="3" fill="#C9CCD0"/><circle cx="52" cy="32" r="18" fill="#8E9398"/><circle cx="52" cy="32" r="4" fill="#5D6166"/><path d="M84 16 L70 40" stroke="#4E5257" stroke-width="4" stroke-linecap="round"/><rect x="86" y="44" width="12" height="5" rx="1" fill="#5D6166"/>`,
      // key
      `<circle cx="34" cy="32" r="18" fill="#C7A750"/><circle cx="34" cy="32" r="7" fill="#26282A"/><rect x="48" y="27" width="58" height="10" rx="2" fill="#C7A750"/><rect x="88" y="37" width="7" height="12" fill="#C7A750"/><rect x="76" y="37" width="6" height="9" fill="#C7A750"/>`,
      // graph
      `<rect x="8" y="8" width="104" height="48" rx="6" fill="#3E4246" stroke="#8E9398" stroke-width="2"/><g stroke="#8EA8FF" stroke-width="2.5" fill="none"><path d="M28 20 L58 36 L90 18 M58 36 L42 48 M58 36 L88 46"/></g><g fill="#DDE3F5"><circle cx="28" cy="20" r="5"/><circle cx="58" cy="36" r="7"/><circle cx="90" cy="18" r="5"/><circle cx="42" cy="48" r="4"/><circle cx="88" cy="46" r="4"/></g>`,
      // chip
      `<g fill="#B9BDC1">${Array.from({length:6},(_,i)=>`<rect x="${36+i*9}" y="4" width="4" height="10"/><rect x="${36+i*9}" y="50" width="4" height="10"/>`).join("")}</g><rect x="28" y="12" width="64" height="40" rx="4" fill="#2E3134" stroke="#8E9398" stroke-width="2"/><rect x="44" y="22" width="32" height="20" rx="2" fill="#5D6166"/><text x="60" y="36" text-anchor="middle" font-size="10" font-weight="800" fill="#DDE3F5" font-family="ui-rounded,system-ui">AI</text>`,
      // rack unit
      `<rect x="4" y="16" width="112" height="32" rx="3" fill="#C9CCD0"/><rect x="4" y="16" width="10" height="32" fill="#9CA1A6"/><rect x="106" y="16" width="10" height="32" fill="#9CA1A6"/><circle cx="9" cy="24" r="2" fill="#5D6166"/><circle cx="111" cy="40" r="2" fill="#5D6166"/><g fill="#2E3134">${Array.from({length:6},(_,i)=>`<rect x="${22+i*11}" y="26" width="8" height="8" rx="1"/>`).join("")}</g><circle cx="96" cy="26" r="3" fill="#7CE38B"/><circle cx="96" cy="36" r="3" fill="#F4B651"/>`,
      // plug and cable
      `<path d="M10 44 C30 60 40 14 64 30" stroke="#2E3134" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="62" y="20" width="30" height="22" rx="4" fill="#C9CCD0"/><rect x="92" y="24" width="16" height="4" rx="1" fill="#9CA1A6"/><rect x="92" y="34" width="16" height="4" rx="1" fill="#9CA1A6"/><circle cx="72" cy="31" r="3" fill="#7CE38B"/>`];
    const cuts=WORK.map((w,i)=>`<button class="cut" data-w="${i}" aria-label="${esc(w.n)}, ${esc(w.y)}"><svg viewBox="0 0 120 64" aria-hidden="true">${G[i%G.length]}</svg><b>${esc(w.short)}</b><small>${esc(w.y)}</small></button>`).join("");
    el.innerHTML=`<div class="rc">
      <div class="lidw"><div class="lid"><div class="handle" aria-hidden="true"></div>
        <div class="face"><div class="sten" aria-hidden="true">N. COLEMAN · FRAGILE · THIS SIDE UP</div><div class="stickers" role="group" aria-label="Stickers on the lid, one per app">${stickers}</div></div>
        <i class="ball tl"></i><i class="ball tr"></i><i class="ball bl"></i><i class="ball br"></i>
      </div></div>
      <div class="base">
        <div class="inside" aria-label="Inside the case: the day job"><div class="foam">${cuts}</div></div>
        <div class="lip">
          <button class="latch l" aria-pressed="false" aria-label="Left latch, closed. Flip it open"><span class="hook"></span><span class="plate"></span><span class="wing"></span></button>
          <span class="tag" aria-hidden="true">NC · CASE 01</span>
          <button class="close">Close the case</button>
          <button class="latch r" aria-pressed="false" aria-label="Right latch, closed. Flip it open"><span class="hook"></span><span class="plate"></span><span class="wing"></span></button>
        </div>
      </div></div>`;
    const q=s=>el.querySelector(s),qa=s=>[...el.querySelectorAll(s)];
    el.classList.toggle("rm",api.reduce);
    const rc=q(".rc");let tm=null;
    const anim=()=>{rc.classList.remove("anim");void rc.offsetWidth;rc.classList.add("anim");clearTimeout(tm);tm=setTimeout(()=>rc.classList.remove("anim"),700)};
    qa(".st").forEach(b=>b.onclick=()=>{qa(".st.lift").forEach(x=>x!==b&&x.classList.remove("lift"));b.classList.add("lift");
      const i=+b.dataset.i;readout.item("fun",i,"Sticker on the lid · For fun");snd.tone(1200+i*40,.06,"triangle",undefined,.08)});
    const latches=qa(".latch");
    const setLatch=(b,open)=>{b.setAttribute("aria-pressed",open);b.setAttribute("aria-label",`${b.classList.contains("l")?"Left":"Right"} latch, ${open?"open. Flip it closed":"closed. Flip it open"}`)};
    const setOpen=open=>{rc.classList.toggle("open",open);anim();
      if(open){const t=snd.now();snd.tom(90,t+.05);snd.tone(180,.12,"square",t+.02,.05);readout.clear("The case is open",`${WORK.length} things from the day job, packed in foam`,"Inside the case");q(".close").focus({preventScroll:true})}
      else{latches.forEach(b=>setLatch(b,false));qa(".cut").forEach(c=>c.removeAttribute("aria-current"));snd.tom(110);readout.clear("Case closed","Flip both latches to open it again","Latched")}};
    latches.forEach(b=>b.onclick=()=>{const o=b.getAttribute("aria-pressed")!=="true";setLatch(b,o);snd.click(o);snd.tone(o?520:380,.05,"square",undefined,.1);
      const all=latches.every(x=>x.getAttribute("aria-pressed")==="true");
      if(all&&!rc.classList.contains("open"))setOpen(true);
      else if(!all&&rc.classList.contains("open")){rc.classList.remove("open")}
      else if(!all)readout.clear(o?"One latch open":"Latched",o?"Flip the other one to open the case":"Flip both latches to open the case","Road case")});
    q(".close").onclick=()=>setOpen(false);
    qa(".cut").forEach(c=>c.onclick=()=>{qa(".cut").forEach(x=>x.removeAttribute("aria-current"));c.setAttribute("aria-current","true");
      const i=+c.dataset.w;readout.item("work",i,`Packed in foam · ${WORK[i].short}`);snd.tom(140+i*25)});
    return{destroy(){clearTimeout(tm)}};
  }
});

/* ---------------- the page ---------------- */
(function () {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const txt = (el, s) => (el.querySelector(s)?.textContent || "").replace(/\s+/g, " ").trim();
  const reduceMQ = matchMedia("(prefers-reduced-motion: reduce)");

  // Data comes from the page, so the visible sections stay the one source of truth.
  const WORK = $$("[data-work]").sort((a, b) => a.dataset.work - b.dataset.work).map((el) => ({
    n: txt(el, ".ti"), c: txt(el, ".co"), y: txt(el, ".yr").replace(/\s*–\s*/g, "–"), d: txt(el, ".body p"),
    t: [...el.querySelectorAll(".tags span")].map((s) => s.textContent), short: el.dataset.short,
  }));
  const FUN = $$("[data-fun]").sort((a, b) => a.dataset.fun - b.dataset.fun).map((el, i) => ({
    n: txt(el, "h3"), p: el.dataset.p.split(","), b: txt(el, "p"), line: el.dataset.line, color: el.dataset.color,
    sticker: el.dataset.sticker, grew: i < 2 ? txt(el, ".role").split(" · ").slice(0, 2).join(" · ") : null, no: `NC-${String(i + 1).padStart(2, "0")}`,
  }));
  const POSTS = $$(".posts a[data-post]").map((a) => [txt(a, "span"), a.querySelector("time").getAttribute("datetime"), txt(a, "time"), a.getAttribute("href")]);

  const toast = (m) => { const t = $(".toast"); t.textContent = m; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600); };
  const go = (k) => { const el = k === "top" ? document.body : document.getElementById(k === "hi" ? "contact" : k); if (el) el.scrollIntoView({ behavior: reduceMQ.matches ? "auto" : "smooth", block: "start" }); };

  // day job rows open and close
  $$(".rec > button").forEach((b) => (b.onclick = () => { const r = b.parentElement, o = r.dataset.open !== "true"; r.dataset.open = o; b.setAttribute("aria-expanded", o); }));

  // platform filter for the catalogue
  const PLATS = ["All", "iPhone", "Mac", "TV", "Web"];
  let filter = "All";
  const fl = $(".filters");
  fl.innerHTML = PLATS.map((k) => `<button type="button" data-f="${k}" aria-pressed="${k === "All"}">${k}<small>${k === "All" ? FUN.length : FUN.filter((p) => p.p.includes(k)).length}</small></button>`).join("");
  const applyFilter = (k) => { filter = k; $$(".filters button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.f === k)); $$(".card[data-fun]").forEach((c) => (c.hidden = k !== "All" && !c.dataset.p.split(",").includes(k))); };
  fl.onclick = (e) => { const b = e.target.closest("button"); if (b) applyFilter(b.dataset.f); };

  // the strip under the centrepiece, shared by every concept
  const ro = $(".readout");
  let cur = null;
  function mark() {
    $$(".onair").forEach((e) => e.classList.remove("onair"));
    if (!cur) return;
    const sel = cur.kind === "work" ? `.rec[data-work="${cur.i}"]` : cur.kind === "fun" ? `.card[data-fun="${cur.i}"]` : cur.kind === "post" ? `.posts a[data-post="${cur.i}"]` : cur.kind === "contact" ? ".foot .row" : null;
    const el = sel && $(sel); if (el) el.classList.add("onair");
  }
  const readout = {
    set(o) {
      const live = o.live !== false; cur = live && o.kind && o.kind !== "none" ? o : null;
      ro.classList.toggle("live", live); ro.dataset.kind = o.kind || "none";
      $(".ro-tag").textContent = o.tag || ""; $(".ro-name").textContent = o.name || ""; $(".ro-line").textContent = o.line || "";
      $(".ro-more").hidden = !cur; mark();
    },
    item(kind, i, tag) {
      if (kind === "work") { const s = WORK[i]; this.set({ kind, i, tag: tag || "The day job", name: s.n, line: `${s.c} · ${s.y}` }); }
      else if (kind === "fun") { const s = FUN[i]; this.set({ kind, i, tag: tag || "Made for fun", name: s.n, line: s.line }); }
      else if (kind === "post") { const p = POSTS[i]; this.set({ kind, i, tag: tag || "Writing", name: p[0], line: p[2] }); }
      else if (kind === "contact") { this.set({ kind, i: 0, tag: tag || "Contact", name: "Get in touch", line: "Email, GitHub or LinkedIn" }); }
    },
    clear(name, line, tag) { this.set({ live: false, kind: "none", name, line, tag }); },
  };
  $(".ro-more").onclick = () => {
    if (!cur) return;
    if (cur.kind === "work") { const r = $(`.rec[data-work="${cur.i}"]`); r.dataset.open = "true"; r.querySelector("button").setAttribute("aria-expanded", "true"); go("day"); }
    else if (cur.kind === "fun") { if (filter !== "All" && !FUN[cur.i].p.includes(filter)) applyFilter("All"); $(`.card[data-fun="${cur.i}"]`).scrollIntoView({ behavior: reduceMQ.matches ? "auto" : "smooth", block: "center" }); }
    else if (cur.kind === "post") go("writing");
    else if (cur.kind === "contact") go("hi");
  };

  // sound toggle
  const sb = $(".sbtn");
  sb.setAttribute("aria-pressed", snd.enabled);
  sb.onclick = () => { snd.setEnabled(!snd.enabled); sb.setAttribute("aria-pressed", snd.enabled); toast(snd.enabled ? "Sound on" : "Sound off"); };

  // centrepiece switching
  { const st = document.createElement("style"); st.textContent = HEROES.map((h) => h.css || "").join("\n"); document.head.append(st); }
  const api = { WORK, FUN, POSTS, snd, readout, toast, esc, go, site: document.scrollingElement, get reduce() { return reduceMQ.matches; } };
  let active = null, activeKey = null;
  const remember = (v) => { try { v ? localStorage.setItem("nc-home", v) : localStorage.removeItem("nc-home"); } catch (e) {} };
  function show(key) {
    const h = HEROES.find((x) => x.key === key) || HEROES[0];
    try { active && active.destroy && active.destroy(); } catch (e) {}
    snd.staticLevel(0);
    activeKey = h.key;
    $(".cname").textContent = h.name;
    $(".h1").innerHTML = `${esc(h.head[0])} <em>${esc(h.head[1])}</em>`;
    $(".dayk").innerHTML = `${esc(h.day)} <span>The day job</span>`;
    $(".funk").innerHTML = `${esc(h.fun)} <span>For fun</span>`;
    $(".hint").textContent = h.hint || "";
    const box = $(".herobox"); box.innerHTML = ""; box.className = "herobox h-" + h.key;
    readout.clear(h.idle || "Touch something above", h.idleLine || "", "Nothing selected");
    try { active = h.mount(box, api) || null; } catch (e) { console.error(h.key, e); active = null; }
    $$(".cgrid button[data-k]").forEach((b) => b.setAttribute("aria-current", b.dataset.k === h.key));
  }
  const cp = $(".cpanel"), cb = $(".cbtn");
  $(".cgrid").innerHTML =
    HEROES.map((h) => `<button type="button" data-k="${h.key}"><b>${esc(h.name)}</b><small>${esc(h.blurb)}</small></button>`).join("") +
    `<button type="button" class="dashed" data-shuffle><b>Shuffle</b><small>A different one each visit</small></button>` +
    `<button type="button" class="dashed" data-classic><b>Original design</b><small>The home page before the redesign</small></button>`;
  const closePanel = () => { cp.hidden = true; cb.setAttribute("aria-expanded", "false"); };
  cb.onclick = () => { const o = cp.hidden; cp.hidden = !o; cb.setAttribute("aria-expanded", o); };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !cp.hidden) { closePanel(); cb.focus(); } });
  $(".cgrid").onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.classic !== undefined) { remember("classic"); location.href = "classic.html"; return; }
    if (b.dataset.k) { remember(b.dataset.k); show(b.dataset.k); }
    else { remember(null); const pool = HEROES.filter((h) => h.key !== activeKey); show(pool[Math.floor(Math.random() * pool.length)].key); }
    closePanel();
  };
  let pref = null;
  try { pref = localStorage.getItem("nc-home"); } catch (e) {}
  show(HEROES.some((h) => h.key === pref) ? pref : HEROES[Math.floor(Math.random() * HEROES.length)].key);
})();
