"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Icon from "../components/FutboboIcon";
import { primeScoreboboAudio, playUiSound } from "../scorebobo/audio";
import { advance, choices, initial, pending, readSave, recruit, rivals, saveKey, stages, weapons, type Save } from "./campaign";
import Duel, { type Report } from "./Duel";
import s from "./blue.module.css";

const root = (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/bluelock/";
const art = { backgroundImage: `url(${root}lua.webp)` };
function portrait(id: number): CSSProperties {
  return { backgroundImage: `url(${root}rivais.webp)`, backgroundPosition: `${(id%3)*50}% ${id>2?100:0}%` };
}
const number = (n:number) => String(n).padStart(2,"0");

function Logo() {
  return <div className={s.logo}>
    <div className={s.kicker}><i/> Campanha Futbobo</div>
    <h1>BLUE <em>LOCK</em></h1>
    <div className={s.subtitle}>Projeto camisa 9</div>
  </div>;
}

type Screen = "hub" | "duel" | "report" | "squad" | "help";

export default function Campaign() {
  const [save,setSave] = useState(initial);
  const [level,setLevel] = useState(0);
  const [screen,setScreen] = useState<Screen>("hub");
  const [report,setReport] = useState<Report>();
  const [storageError,setStorageError] = useState(false);
  const [ready,setReady] = useState(false);
  useEffect(()=>{
    const id = requestAnimationFrame(()=>{
      let data = initial;
      try { data = readSave(localStorage.getItem(saveKey)); }
      catch { setStorageError(true); }
      setSave(data);
      setLevel(Math.min(data.cleared,stages.length-1));
      setReady(true);
    });
    return ()=>cancelAnimationFrame(id);
  },[]);

  function store(next: Save) {
    setSave(next);
    try { localStorage.setItem(saveKey, JSON.stringify(next)); }
    catch { setStorageError(true); }
  }
  function go(next: Screen) {
    if (!save.muted) { primeScoreboboAudio(); playUiSound(next==="duel"?"select":"click"); }
    setScreen(next);
    window.scrollTo(0,0);
  }
  function finish(result: Report) {
    if (result.won) store(advance(save,level));
    setReport(result);
    setScreen("report");
  }
  const stage = stages[level], rival = rivals[level];
  const rank = stages[save.cleared]?.rank ?? 1;
  const pick = pending(save);
  const complete = save.cleared === stages.length;
  const hub = screen==="hub" && !pick;

  if (screen==="duel") return <Duel save={save} level={level} exit={()=>go("hub")} finish={finish}/>;
  return <main className={s.shell}>
    <section className={s.cover}>
      <div className={s.art} style={art}/>
      <div className={s.shade}/>
      <header className={s.header}>
        <div className={s.brand}>
          <svg width="34" height="36" viewBox="0 0 34 36" fill="currentColor" aria-hidden><path d="M17 0 34 9v18L17 36 0 27V9zm0 4L4 11v14l13 7 13-7V11z" fillRule="evenodd"/><path d="M10 11h16l-4 5h-7l-1 3h7l-4 5h-5l-2 4-4-3z"/></svg>
          FUTBOBO
        </div>
        <div className={s.tools}>
          <button aria-label={save.muted?"Ativar som":"Silenciar"} onClick={()=>{
            if (save.muted) { primeScoreboboAudio(); playUiSound("toggle"); }
            store({...save, muted:!save.muted});
          }} disabled={!ready}>
            <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3 9h4l5-4v14l-5-4H3z"/><path d={save.muted?"M16 9l6 6m0-6-6 6":"M16 8q4 4 0 8m3-11q7 7 0 14"}/>
            </svg>
          </button>
          <button aria-label="Como jogar" onClick={()=>go(screen==="help"?"hub":"help")}>?</button>
        </div>
      </header>
      <div className={s.content}>
        {hub && <>
          <Logo/>
          <div className={s.profile}>
            <span><Icon name="player" size={20}/> Lua Rocha</span>
            <span>Ranking <strong>#{rank}</strong></span>
          </div>
          <nav className={s.track} aria-label="Fases">
            {stages.map((item,i)=><button key={i} onClick={()=>setLevel(i)} disabled={i>save.cleared||!ready}
              aria-label={`Fase ${i+1} — ${item.title}`} aria-current={i===level?"step":undefined}>
              {i<save.cleared?<Icon name="check" size={18}/>:i>save.cleared?
                <svg width="15" height="17" viewBox="0 0 16 18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><rect x="2" y="8" width="12" height="9" rx="2"/><path d="M4 8V5a4 4 0 1 1 8 0v3"/></svg>:number(i+1)}
            </button>)}
          </nav>
          <div className={s.mission}>
            <div>
              <div className={s.label}>Fase {number(level+1)} <b>{"//"}</b> {stage.arc}</div>
              <h2>{stage.title}</h2>
              <p>{stage.size} x {stage.size} <b>•</b> {stage.target} gols <b>•</b> vs. {rival.name}</p>
            </div>
            <div className={s.mug} style={portrait(level)} role="img" aria-label={rival.name}/>
          </div>
          <button disabled={!ready} className={s.primary} onClick={()=>go("duel")}>
            {level<save.cleared?"Rejogar fase":"Entrar em campo"} <Icon name="arrow-right" size={26}/>
          </button>
          <button className={s.link} onClick={()=>go("squad")}><Icon name="team" size={19}/> Equipe e armas</button>
        </>}
        {screen==="squad" && <>
          <div className={s.label}>Ranking #{rank} • {save.goals} gols nas fases concluídas</div>
          <h2>Equipe de Lua</h2>
          <p>Os bônus valem quando o parceiro está em campo.</p>
          {save.partners.length===0 && <p>Vença o primeiro duelo para recrutar Caio.</p>}
          {save.partners.map(id=><div key={id} className={s.choice}><div className={s.face} style={portrait(id)}/><div><strong>{rivals[id].name}</strong><p>{rivals[id].perk}</p></div></div>)}
          <h3>Sua arma</h3>
          {weapons.map((w,i)=><button key={i} disabled={i>save.cleared} aria-pressed={i===save.weapon} className={s.choice} onClick={()=>store({...save,weapon:i})}>
            <div><strong style={{color:w.color}}>{w.name}</strong><p>{i>save.cleared?`Vença a fase ${i} para liberar.`:w.info}</p></div>
            {i===save.weapon && <Icon name="check"/>}
          </button>)}
          <button className={s.primary} onClick={()=>go("hub")}>Voltar à campanha</button>
        </>}
        {screen==="help" && <>
          <div className={s.label}>Manual da arena</div>
          <h2>Como jogar</h2>
          <p>Você é Lua Rocha, a última de 300 atacantes. Vença seis seleções, recrute rivais e alcance o primeiro lugar. Se perder, tente a mesma fase de novo.</p>
          <h3>Com a bola</h3>
          <p>Use o analógico ou WASD para avançar até o gol de cima. Aponte para o canto e toque em Chutar (J). Sem direção lateral, a mira escolhe um canto. De perto é mais preciso.</p>
          <p>Drible (K) atravessa a marcação. Passe (L) entrega a bola e o controle ao parceiro na direção indicada.</p>
          <h3>Sem a bola</h3>
          <p>Encoste no rival ou toque em Roubar (J) de perto. Use Pique (K) para alcançá-lo e Trocar (L) para mudar de jogador.</p>
          <h3>Flow</h3>
          <p>Dribles perto do rival, passes, roubos e gols carregam a aura. Com 100%, seu próximo chute atravessa a defesa.</p>
          <button className={s.primary} onClick={()=>go("hub")}>Entendi</button>
        </>}
        {screen==="report" && report && <>
          <div className={s.label}>Fase {number(level+1)} • {stage.title}</div>
          <h2>{report.won ? level===5?"Camisa 9 conquistada!":"Classificação!" : "Tente de novo"}</h2>
          <div className={s.finalScore}>{report.score[0]} <em>×</em> {report.score[1]}</div>
          <p>{report.passes} passes certos <b>•</b> {report.steals} roubos <b>•</b> Ranking #{rank}</p>
          <p>{report.won ? level===5?"De última da lista a número 1. Lua sai da arena com a camisa 9 e um time que ela mesma escolheu.":level<2?`Arma disponível em Equipe e armas — ${weapons[level+1].name}.`:"Seu time segue na disputa." : "Use o drible quando o rival se aproximar. O chute de Flow passa até pela barreira do gol."}</p>
          <button className={s.primary} onClick={()=>{
            if (report.won) setLevel(Math.min(save.cleared,stages.length-1));
            go(report.won?"hub":"duel");
          }}>{report.won ? pick?"Recrutar":"Continuar":"Jogar novamente"} <Icon name="arrow-right"/></button>
          {!report.won && <button className={s.link} onClick={()=>go("hub")}>Sair da partida</button>}
        </>}
        {pick && screen==="hub" && <>
          <div className={s.label}>Recrutamento • Ranking #{rank}</div>
          <h2>{save.partners.length?"Escolha um rival":"Sua primeira dupla"}</h2>
          <p>{save.partners.length?"O parceiro escolhido fica no seu time até a final.":"Caio traz a potência do Canhão para o seu ataque."}</p>
          {choices[save.partners.length].map(id=><button key={id} className={s.choice} onClick={()=>store(recruit(save,id))}>
            <div className={s.face} style={portrait(id)}/><div><strong>{rivals[id].name}</strong><p>{rivals[id].perk}</p></div><Icon name="arrow-right"/>
          </button>)}
        </>}
        {storageError && <p role="alert">O navegador bloqueou o salvamento. O progresso só vale nesta aba.</p>}
        {complete && hub && <div className={s.label}>Campanha concluída • 1º lugar</div>}
      </div>
    </section>
  </main>;
}
