"use client";

import { useMemo, useState } from "react";
import { randomPlayerAppearance } from "../../../player-appearance";
import { HEADLINE_FORMATS } from "../../../career/headlines/model";
import type { HeadlineFormat, HeadlineKind, HeadlineSeed } from "../../../career/headlines/model";
import { KIND_FORMATS, KIND_TONE } from "../../../career/headlines/triggers";
import { sampleSeeds } from "../../../career/headlines/samples";
import album from "../album/album.module.css";
import PressEdition from "./PressEdition";
import styles from "./preview.module.css";

const KINDS = Object.keys(KIND_TONE) as HeadlineKind[];
const SCENARIOS = ["Atacante, vitória, clássico com nome", "Goleiro de 19 anos, empate", "Zagueiro de 37 anos, derrota", "Meia, pênaltis"];

/** Laboratório das manchetes: qualquer história, em qualquer formato e cenário. */
export default function PressPreview() {
  const [kind, setKind] = useState<HeadlineKind>("loan-rival-strike");
  const [format, setFormat] = useState<HeadlineFormat | "auto">("auto");
  const [scenario, setScenario] = useState(0);
  const [open, setOpen] = useState<HeadlineSeed[] | null>(null);
  const appearance = useMemo(() => randomPlayerAppearance(20310 + scenario), [scenario]);

  const openOne = () => {
    const preferred = Object.entries(KIND_FORMATS[kind]).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))[0]?.[0] as HeadlineFormat | undefined;
    setOpen([sampleSeeds(kind, format === "auto" ? preferred ?? "newspaper" : format)[scenario]]);
  };
  const openAllFormats = () => setOpen(HEADLINE_FORMATS.map((item) => ({ ...sampleSeeds(kind, item)[scenario], id: `preview-${kind}-${item}-${scenario}` })));

  return (
    <main className={`${album.tokens} ${styles.page}`}>
      <section className={styles.panel}>
        <h1>Manchetes da carreira</h1>
        <p>Escolha a história, o formato e o cenário. A edição abre igual à do fim de temporada.</p>
        <label>
          História
          <select value={kind} onChange={(event) => setKind(event.target.value as HeadlineKind)}>
            {KINDS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label>
          Formato
          <select value={format} onChange={(event) => setFormat(event.target.value as HeadlineFormat | "auto")}>
            <option value="auto">O mais comum desta história</option>
            {HEADLINE_FORMATS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label>
          Cenário
          <select value={scenario} onChange={(event) => setScenario(Number(event.target.value))}>
            {SCENARIOS.map((item, index) => <option key={item} value={index}>{item}</option>)}
          </select>
        </label>
        <div className={styles.actions}>
          <button type="button" onClick={openOne}>Abrir notícia</button>
          <button type="button" onClick={openAllFormats}>Ver nos 9 formatos</button>
        </div>
      </section>
      {open && <PressEdition seeds={open} appearance={appearance} mode="archive" onFinish={() => setOpen(null)} />}
    </main>
  );
}
