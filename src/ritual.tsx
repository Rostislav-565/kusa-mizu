import {useEffect, useRef} from 'react';

let context: AudioContext | undefined;
let stream: AudioBufferSourceNode | undefined;
let streamGain: GainNode | undefined;
export async function unlockAudio() {
  const Audio = window.AudioContext || (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
  if (!Audio) throw new Error('Web Audio is not supported in this browser.');
  if (!context || context.state === 'closed') context = new Audio();
  if (context.state === 'suspended') await context.resume();
  if (context.state !== 'running') throw new Error('The browser has not allowed audio playback.');
}
export async function setNatureSound(enabled: boolean) {
  if (!enabled) {
    if (streamGain && context) streamGain.gain.setTargetAtTime(0, context.currentTime, .25);
    const old = stream; stream = undefined;
    if (old) setTimeout(() => { try { old.stop(); } catch {} }, 1200);
    return;
  }
  await unlockAudio(); if (!context || stream) return;
  const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
  const data = buffer.getChannelData(0); let last = 0;
  for (let i = 0; i < data.length; i++) { last = (last + Math.random() * .04 - .02) / 1.02; data[i] = last * 5; }
  stream = context.createBufferSource(); stream.buffer = buffer; stream.loop = true;
  const high = context.createBiquadFilter(); high.type = 'highpass'; high.frequency.value = 170;
  const low = context.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 1800;
  streamGain = context.createGain(); streamGain.gain.value = 0;
  stream.connect(high).connect(low).connect(streamGain).connect(context.destination);
  const activeStream = stream, activeGain = streamGain;
  activeStream.onended = () => { activeStream.disconnect(); high.disconnect(); low.disconnect(); activeGain.disconnect(); };
  stream.start(); streamGain.gain.setTargetAtTime(.18, context.currentTime, .8);
}
export function bowl() {
  if (!context || context.state !== 'running') return false;
  const time = context.currentTime;
  [1, 2.02, 2.98, 4.12].forEach((harmonic, i) => {
    const oscillator = context!.createOscillator(), gain = context!.createGain();
    oscillator.type = 'sine'; oscillator.frequency.value = 220 * harmonic;
    gain.gain.setValueAtTime(.0001, time); gain.gain.exponentialRampToValueAtTime(.13 / (i + 1), time + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, time + 6 / (i * .2 + 1));
    oscillator.connect(gain).connect(context!.destination); oscillator.start(time); oscillator.stop(time + 7);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  });
  return true;
}
export function LivingPaper() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext('2d');
    if (!ctx) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;
    let width = 0, height = 0, frame = 0, last = 0;
    const ripples: {x:number,y:number,t:number,force:number}[] = [];
    const resize = () => { width = window.innerWidth; height = window.innerHeight; const scale = Math.min(window.devicePixelRatio || 1, 1.5); canvas.width = width * scale; canvas.height = height * scale; ctx.setTransform(scale,0,0,scale,0,0); };
    const ripple = (e: PointerEvent) => { const now = performance.now(); if (now - last < 450 && e.type !== 'pointerdown') return; last = now; ripples.push({x:e.clientX,y:e.clientY,t:now,force:e.type === 'pointerdown' ? 1 : .45}); if (ripples.length > 14) ripples.shift(); };
    const draw = (now:number) => {
      ctx.clearRect(0,0,width,height);
      for (let i = 0; i < 5; i++) {
        const x = width * (.12 + i * .23) + Math.sin(now / 12000 + i) * 26;
        const y = height * (.1 + (i % 3) * .37) + Math.cos(now / 15000 + i) * 20;
        ctx.save(); ctx.translate(x,y); ctx.rotate(Math.sin(now / 18000 + i) * .3 + i);
        ctx.fillStyle = 'rgba(59,110,76,.022)'; ctx.beginPath(); ctx.ellipse(0,0,27,96,.45,0,Math.PI * 2);ctx.fill();ctx.restore();
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i], age = (now-r.t)/1000;
        if (age > 3.6) { ripples.splice(i,1); continue; }
        for (let j = 0; j < 3; j++) { const radius = age * 38 - j * 12; if (radius < 0) continue; ctx.strokeStyle = `rgba(59,110,76,${(1-age/3.6)*.12*r.force})`; ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(r.x,r.y,radius,radius*.45,-.22,0,Math.PI*2);ctx.stroke(); }
      }
      frame = requestAnimationFrame(draw);
    };
    resize(); frame = requestAnimationFrame(draw); window.addEventListener('resize',resize); window.addEventListener('pointermove',ripple,{passive:true}); window.addEventListener('pointerdown',ripple,{passive:true});
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize',resize); window.removeEventListener('pointermove',ripple);window.removeEventListener('pointerdown',ripple); };
  },[]);
  return <canvas ref={ref} className="living-paper" aria-hidden="true"/>;
}
export function Vessel({progress, running, kind}:{progress:number,running:boolean,kind:string}) {
  const level = Math.max(0,Math.min(1,progress));
  return <svg className={`vessel ${running ? 'pouring' : ''}`} viewBox="0 0 280 205" role="img" aria-label={`Сосуд наполнен на ${Math.round(level*100)} процентов`}>
    <defs><clipPath id="vessel-clip"><path d="M66 64 Q70 170 97 175 Q140 190 183 175 Q210 170 214 64Z"/></clipPath><pattern id="ceramic" width="6" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".5" fill="#66765a" opacity=".25"/></pattern></defs>
    <ellipse cx="140" cy="185" rx="102" ry="8" fill="#67745d" opacity=".07"/>
    <path d="M212 77 C265 58 263 139 205 143" fill="none" stroke="#829078" strokeWidth="8"/>
    <path d="M66 64 Q70 170 97 175 Q140 190 183 175 Q210 170 214 64Z" fill="#e3e5d7" stroke="#7b8871" strokeWidth="1.4"/>
    <g clipPath="url(#vessel-clip)"><rect x="60" y="64" width="160" height="120" fill="url(#ceramic)"/><g style={{transform:`translateY(${118*(1-level)}px)`,transition:'transform .7s ease'}}><path className="tea-surface" d="M40 75 Q90 61 140 75 T240 75 L240 195 H40Z" fill={kind === 'coffee' ? '#a47851' : '#9ba66b'} opacity=".68"/><path d="M45 76 Q95 64 145 76 T245 76" fill="none" stroke="#75824f" strokeWidth="1"/></g></g>
    <ellipse cx="140" cy="64" rx="74" ry="14" fill="#f0eee3" fillOpacity=".7" stroke="#7b8871" strokeWidth="1.4"/>
    <path d="M88 89 Q89 140 102 151" fill="none" stroke="#f4f0e6" strokeWidth="3" opacity=".6"/>
    <g className="steam" stroke="#7b8871" strokeWidth="1.2" fill="none" opacity=".45"><path d="M120 43 C105 29 132 21 119 7"/><path d="M144 39 C132 22 156 16 145 1"/><path d="M165 43 C153 31 177 22 165 10"/></g>
    {running && <path className="pour-line" d="M140 0 Q137 40 141 65" stroke="#9ba66b" strokeWidth="2" fill="none"/>}
    <path d="M128 143 q13 -26 25 -30 q3 23 -25 30m0 0 23 -27" stroke="#637551" fill="none" strokeWidth="1" opacity=".7"/>
  </svg>;
}
