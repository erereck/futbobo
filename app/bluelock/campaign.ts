export const rivals = [
  { name: "Caio Brasa", color: "#ff8038", skill: "Canhão", line: "Um chute é tudo que eu preciso. E você?", perk: "Chutes 15% mais rápidos" },
  { name: "Maya Luz", color: "#da8aff", skill: "Fantasma", line: "Marca a minha sombra. Eu já passei.", perk: "Drible recarrega 25% antes" },
  { name: "Nilo Prado", color: "#51f895", skill: "Radar", line: "Já vi o seu próximo passe. Me surpreende.", perk: "Passes 40% mais rápidos" },
  { name: "Davi Sol", color: "#ffdc39", skill: "Relâmpago", line: "Quero ver se a tua dupla aguenta meu ritmo.", perk: "Corrida 12% mais veloz" },
  { name: "Yuna Rei", color: "#ff559a", skill: "Ímã", line: "Sua bola fica comigo. O que sobra do seu ego?", perk: "Roubo com 25% mais alcance" },
  { name: "Ícaro Vale", color: "#ff465d", skill: "Eclipse", line: "Só existe uma camisa 9. Vem buscar.", perk: "Chute de Flow" },
];

export const stages = [
  { title: "O primeiro corte", arc: "Teste de entrada", size: 1, target: 2, rank: 300, tip: "Arraste para cima, desvie de Caio e chute no canto livre. Quem vencer leva o outro para a próxima fase." },
  { title: "Reação química", arc: "Primeira seleção", size: 2, target: 2, rank: 215, tip: "Caio agora é seu parceiro. Passe para trocar de jogador e encher o Flow da dupla." },
  { title: "Roube um rival", arc: "Primeira seleção", size: 2, target: 3, rank: 125, tip: "Maya e Nilo formaram uma dupla. Vença para escolher quem completa seu trio." },
  { title: "Corrida contra o sol", arc: "Segunda seleção", size: 3, target: 3, rank: 64, tip: "Davi dispara antes da marcação chegar. Troque de jogador sem a bola para fechar o espaço." },
  { title: "A última vaga", arc: "Segunda seleção", size: 3, target: 3, rank: 23, tip: "Yuna rouba até de longe. Drible antes do contato e escolha o quarto nome do seu time." },
  { title: "O topo do projeto", arc: "Seleção final", size: 4, target: 5, rank: 5, tip: "Ícaro também desperta o Flow. Pressione antes que ele entre na sua área e conquiste a camisa 9." },
];

export const weapons = [
  { name: "Chute direto", info: "Mais potência e precisão de longe.", color: "#32eeff" },
  { name: "Finta elétrica", info: "Drible mais longo e recarga mais curta.", color: "#ffdf43" },
  { name: "Visão total", info: "Passes rápidos e o dobro de Flow por passe.", color: "#be90ff" },
];

export type Save = { cleared: number; partners: number[]; weapon: number; goals: number; muted: boolean };
export const initial: Save = { cleared: 0, partners: [], weapon: 0, goals: 0, muted: false };
export const saveKey = "futbobo.bluelock.v1";
export const choices = [[0], [1, 2], [3, 4]];
export const pending = (s: Save) => s.cleared < stages.length && s.partners.length < stages[s.cleared].size - 1;

export function readSave(raw: string | null): Save {
  if (!raw) return initial;
  try {
    const s = JSON.parse(raw);
    if (!Number.isInteger(s.cleared) || s.cleared < 0 || s.cleared > stages.length ||
        !Number.isInteger(s.goals) || s.goals < 0 || typeof s.muted !== "boolean" ||
        !Number.isInteger(s.weapon) || s.weapon < 0 || s.weapon > Math.min(s.cleared, 2) ||
        !Array.isArray(s.partners) || s.partners.length < stages[Math.max(0, s.cleared - 1)].size - 1 ||
        s.partners.length >= stages[Math.min(s.cleared, stages.length - 1)].size ||
        !s.partners.every((id: number, i: number) => choices[i].includes(id))) return initial;
    return s;
  } catch { return initial; }
}

export function advance(s: Save, level: number): Save {
  if (level !== s.cleared || !stages[level] || pending(s)) return s;
  return { ...s, cleared: level + 1, goals: s.goals + stages[level].target };
}

export function recruit(s: Save, id: number): Save {
  return pending(s) && choices[s.partners.length].includes(id) ? { ...s, partners: [...s.partners, id] } : s;
}
