import { useEffect, useRef, useState, type PointerEvent } from "react";
import { playUiSound } from "../scorebobo/audio";
import { rivals, stages, weapons, type Save } from "./campaign";
import { Match, type Command } from "./match";
import s from "./blue.module.css";

export type Report = { won: boolean; score: number[]; passes: number; steals: number };
type Props = { save: Save; level: number; exit: () => void; finish: (report: Report) => void };

function hud(game: Match) {
  return {
    home:game.score[0], away:game.score[1], attack:game.owner.home,
    flow: Math.floor(game.flow), cooldown: Math.ceil(game.cooldown*10)/10,
    cutIn: game.cutIn>0 ? game.owner.id : null,
    name: rivals[game.active.id]?.name ?? "Lua Rocha",
    banner: game.celebration > 0 ? game.scored === 0 ? "Golaço!" : "Gol rival" : game.noteTime>0?game.note:"",
  };
}

export default function Duel({save,level,exit,finish}: Props) {
  const [game] = useState(()=>new Match(level,save));
  const [stats,setStats] = useState(()=>hud(game));
  const [status,setStatus] = useState<"loading"|"ready"|"live"|"pause"|"error">("loading");
  const canvas = useRef<HTMLCanvasElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const pointer = useRef<number|null>(null);
  const view = useRef<ReturnType<typeof import("./arena").makeArena>|null>(null);
  const stage = stages[level], rival = rivals[level];

  useEffect(()=>{
    let disposed = false;
    const surface = canvas.current;
    const lost = ()=>setStatus("error");
    surface?.addEventListener("webglcontextlost",lost);
    game.setSound(kind=>{
      if (!save.muted) playUiSound(kind==="goal"?"unlock":kind==="flow"?"select":kind==="dash"?"toggle":kind==="steal"?"back":"click");
    });
    import("./arena").then(({makeArena})=>{
      if (!canvas.current || disposed) return;
      view.current = makeArena(canvas.current,game);
      view.current.draw(0);
      setStatus("ready");
    }).catch(()=>{
      if (!disposed) setStatus("error");
    });
    return ()=>{
      disposed = true;
      surface?.removeEventListener("webglcontextlost",lost);
      view.current?.dispose();
      view.current = null;
    };
  },[game,save.muted]);

  useEffect(()=>{
    if (status!=="live") return;
    let frame = 0, previous = performance.now(), accumulator = 0, lastHUD = 0;
    const keys = new Set<string>();
    const pause = () => setStatus("pause");
    const onVisibility = ()=>{ if(document.hidden) pause(); };
    const key = (event:KeyboardEvent) => {
      const code = event.code;
      const down = event.type==="keydown";
      if (code==="Escape") { pause(); return; }
      if (!["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyJ","KeyK","KeyL","Space"].includes(code)) return;
      event.preventDefault();
      if (event.repeat) return;
      if (down) keys.add(code); else keys.delete(code);
      const held = (a:string,b:string) => Number(keys.has(a)||keys.has(b));
      game.steer(held("KeyD","ArrowRight") - held("KeyA","ArrowLeft"), held("KeyS","ArrowDown") - held("KeyW","ArrowUp"));
      if (down && ["KeyJ","KeyK","KeyL","Space"].includes(code)) game.command(code==="KeyK"?"dash":code==="KeyL"?"pass":"shot");
    };
    function tick(now:number) {
      const dt = Math.min(.1,(now-previous)/1000);
      previous = now;
      accumulator += dt;
      while(accumulator>=1/60) { game.step(1/60); accumulator-=1/60; }
      view.current?.draw(dt);
      if(now-lastHUD>66) {
        const next = hud(game);
        setStats(old=>(Object.keys(next) as (keyof typeof next)[]).every(k=>old[k]===next[k])?old:next);
        lastHUD = now;
      }
      if(game.finished) {
        finish({won:game.score[0]>game.score[1],score:game.score,passes:game.passes,steals:game.steals});
      } else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    const thumb = knob.current;
    window.addEventListener("keydown",key);
    window.addEventListener("keyup",key);
    window.addEventListener("blur",pause);
    document.addEventListener("visibilitychange",onVisibility);
    return ()=>{
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown",key);
      window.removeEventListener("keyup",key);
      window.removeEventListener("blur",pause);
      document.removeEventListener("visibilitychange",onVisibility);
      game.steer(0,0);
      pointer.current = null;
      if (thumb) thumb.style.transform = "";
    };
  },[game,status,finish]);

  function stick(e:PointerEvent<HTMLDivElement>) {
    if (status!=="live") return;
    if(e.type==="pointerdown" && pointer.current===null) {
      pointer.current = e.pointerId;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if(pointer.current!==e.pointerId) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left - box.width/2, z = e.clientY - box.top - box.height/2;
    const scale = Math.max(box.width*.3,Math.hypot(x,z));
    game.steer(x/scale,z/scale);
    if(knob.current) knob.current.style.transform = `translate(${x/scale*box.width*.29}px,${z/scale*box.height*.29}px)`;
  }
  function reset(e:PointerEvent<HTMLDivElement>) {
    if (pointer.current!==e.pointerId) return;
    pointer.current = null;
    game.steer(0,0);
    if(knob.current) knob.current.style.transform = "";
  }
  function action(command:Command,label:string) {
    return <button className={command==="shot"?s.shoot:command==="dash"?s.dash:s.pass}
      disabled={status!=="live" || (command==="dash" && stats.cooldown>0)}
      onPointerDown={()=>game.command(command)} onClick={e=>{if(!e.detail)game.command(command);}}>
      {command==="dash" && stats.cooldown>0?stats.cooldown.toFixed(1)+"s":label}
    </button>;
  }

  return <main className={s.game} style={{"--aura":weapons[save.weapon].color} as React.CSSProperties}>
    <section className={s.board}>
      <div className={s.score}><span>Lua</span> {stats.home} <b>×</b> {stats.away} <em>{rival.name.split(" ")[0]}</em></div>
      <div className={s.goal}>Até {stage.target} gols</div>
      <button disabled={status!=="live"} aria-label="Pausar" onClick={()=>setStatus("pause")}>Ⅱ</button>
    </section>
    <canvas ref={canvas} aria-label="Arena 3D. Ataque o gol de cima."/>
    {stats.cutIn!==null && <div className={s.cutIn} style={{
      backgroundImage: "url("+(process.env.NEXT_PUBLIC_BASE_PATH ?? "")+"/bluelock/"+(stats.cutIn===-1?"lua":"rivais")+".webp)",
      backgroundPosition: stats.cutIn===-1 ? "66% 32%" : (stats.cutIn%3*50)+"% "+(stats.cutIn>2?78:21)+"%",
      backgroundSize:stats.cutIn===-1?"150% auto":"305% auto",
    }}><span>{stats.attack?"Supernova":"Eclipse"}</span></div>}
    {stats.banner && <div role="status" className={s.banner}>{stats.banner}</div>}
    <div className={s.controls}>
      <div className={s.energy}>
        <div><span>{stats.name}</span><strong>Flow {stats.flow}%</strong></div>
        <i style={{width:stats.flow+"%"}}/>
      </div>
      <div className={s.pad} onPointerDown={stick} onPointerMove={stick} onLostPointerCapture={reset} onPointerUp={reset} onPointerCancel={reset}>
        <span ref={knob}/>
      </div>
      <div className={s.actions}>
        {stage.size>1 && action("pass", stats.attack?"Passe":"Trocar")}
        {action("dash",stats.attack?"Drible":"Pique")}
        {action("shot", !stats.attack?"Roubar":stats.flow===100?"Flow!":"Chutar")}
      </div>
    </div>
    {status!=="live" && <div className={s.veil}>
      <section className={s.modal}>
        <div className={s.label}>{stage.arc} • {stage.size} x {stage.size}</div>
        {status==="ready" && <>
          <h2>{rival.name}</h2>
          <blockquote style={{borderColor:rival.color}}>“{rival.line}”</blockquote>
          <p>{stage.tip}</p>
          <p>Ataque o gol de cima. Use o analógico ou WASD. J chuta, K dribla{stage.size>1?" e L passa":""}.</p>
          <button className={s.primary} onClick={()=>setStatus("live")}>Começar • {stage.target} gols</button>
        </>}
        {status==="loading" && <h2>Montando arena…</h2>}
        {status==="error" && <><h2>Arena indisponível</h2><p>Não foi possível carregar o 3D. Confira a conexão e se o navegador suporta WebGL 2.</p></>}
        {status==="pause" && <>
          <h2>Jogo pausado</h2>
          <p>{weapons[save.weapon].name} • {weapons[save.weapon].info}</p>
          <p>J chuta ou rouba, K dribla ou acelera e L passa ou troca de jogador em equipe.</p>
          <button className={s.primary} onClick={()=>setStatus("live")}>Continuar</button>
        </>}
        <button className={s.link} onClick={exit}>Voltar à campanha</button>
      </section>
    </div>}
  </main>;
}
