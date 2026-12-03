import type { HeadlineTone } from "../model";

/**
 * Textos de apoio que servem para qualquer história de um tom: misturados aos do tipo,
 * dão variedade ao grupo da torcida, ao celular, ao rodapé da TV e ao rádio.
 */

type ToneLines = { chat: string[]; fansHome: string[]; fansAway: string[]; notifications: string[]; radio: string[]; tv: string[] };

export const TONE_LINES: Record<HeadlineTone, ToneLines> = {
  glory: {
    chat: ["alguém mais tá arrepiado?", "vou emoldurar essa capa", "TEMPORADA HISTÓRICA", "gente eu chorei não vou mentir", "o {surname} é o melhor que eu já vi com essa camisa"],
    fansHome: ["ídolo demais", "craque é craque", "que temporada, que jogador", "obrigado por existir {surname}", "manda a estátua já"],
    fansAway: ["temporada boa, mas quero ver repetir", "imprensa puxando saco como sempre", "nem foi tudo isso"],
    notifications: ["Assessoria: \"Pedidos de entrevista: 47. Respondo quais?\"", "Mãe: \"meu filho, tô tão orgulhosa\"", "Capitão do time: \"ninguém segura a gente\""],
    radio: ["Que temporada, minha gente! Que temporada!", "É o dono do campo, é o dono da bola, é o dono da festa!"],
    tv: ["Uma temporada para entrar na história.", "Os números impressionam, mas quem viu de perto diz que foi ainda maior."],
  },
  rivalry: {
    chat: ["mandei print pro grupo do trabalho kkkkk", "hoje eu vou trabalhar de camisa", "o rival tá quieto hoje né", "segunda-feira mais feliz do ano", "alguém viu o grupo deles? tá um velório"],
    fansHome: ["segunda-feira de rei", "cadê os rivais que falavam tanto?", "freguês é freguês", "a cidade tem dono"],
    fansAway: ["ano que vem é nosso", "juiz ajudou e todo mundo viu", "comemorando como se fosse título kkk"],
    notifications: ["Gramagram: o rival bloqueou os comentários do último post", "Mensagens: \"me deve uma pizza, aposta é aposta\""],
    radio: ["É clássico, minha gente, e clássico tem dono!", "Silêncio do outro lado da arquibancada!"],
    tv: ["Em dia de clássico, a cidade se divide, e um nome saiu dele maior.", "A provocação já tomou conta das redes."],
  },
  drama: {
    chat: ["tô sem palavras", "força {surname}", "futebol às vezes é cruel", "ninguém merece isso", "a gente tá junto, sempre"],
    fansHome: ["força, guerreiro", "a gente tá contigo", "isso não apaga nada do que você fez"],
    fansAway: ["respeito, grande jogador", "do lado de cá também tem respeito"],
    notifications: ["Mãe: \"filho, me liga quando puder\"", "Capitão do time: \"conta comigo pro que precisar\""],
    radio: ["Que história, ouvinte. Que história.", "O futebol tem dessas coisas, e hoje teve."],
    tv: ["Uma história que mexeu com o torcedor.", "Nos bastidores, o clima é de apoio total."],
  },
  scandal: {
    chat: ["gente que babado", "eu sempre desconfiei", "vamos esperar a versão dele", "isso vai dar muito pano pra manga", "a diretoria vai ter que se posicionar"],
    fansHome: ["vamos esperar os fatos", "não julguem antes da hora", "decepção total"],
    fansAway: ["a máscara caiu", "eu avisei", "que vergonha"],
    notifications: ["Assessoria: \"Não responda ninguém. Nota oficial em 1 hora.\"", "Empresário: \"Liga AGORA\""],
    radio: ["A notícia caiu como uma bomba, ouvinte!", "Ninguém fala de outra coisa nos bastidores!"],
    tv: ["O caso repercute em todo o país.", "A reportagem procurou os envolvidos, que não quiseram se manifestar."],
  },
  emotion: {
    chat: ["tô chorando no ônibus", "que menino de ouro", "isso é muito maior que futebol", "minha mãe ligou pra comentar, olha o nível", "guardem esse dia"],
    fansHome: ["que orgulho", "chorei vendo o vídeo", "isso é futebol de verdade", "merece tudo de bom"],
    fansAway: ["torço contra o time, mas por ele não dá", "respeito total"],
    notifications: ["Vó: \"assisti tudo, meu neto lindo\"", "Professor (base): \"eu sempre soube\""],
    radio: ["É de arrepiar, ouvinte, é de arrepiar!", "Tem coisa que só o futebol faz por você!"],
    tv: ["Uma história que emocionou até quem não acompanha futebol.", "A família acompanhou tudo de perto."],
  },
  corneta: {
    chat: ["vou falar nada só observar", "eu avisei desde o começo", "ainda acredito, mas tá difícil", "alguém defende? eu não consigo", "calma gente, ano que vem melhora"],
    fansHome: ["acorda {surname}", "cadê aquele jogador?", "fase ruim, mas confio", "tá devendo e muito"],
    fansAway: ["kkkkkkkkk", "esse era o craque?", "manda pra cá que a gente aceita... de graça"],
    notifications: ["Assessoria: \"Melhor ficar fora das redes uns dias\"", "Gramagram: 3.400 comentários novos na sua última foto"],
    radio: ["Não foi a temporada que o torcedor esperava, ouvinte.", "Tá devendo, tá devendo e tá devendo!"],
    tv: ["A cobrança da torcida aumentou.", "Nos bastidores, a paciência tem prazo."],
  },
};

/** Conversa fiada do grupo, que deixa a conversa com cara de grupo de verdade. */
export const CHAT_FILLER = [
  "bom dia grupo",
  "alguém tem ingresso sobrando pro próximo jogo?",
  "quem apagou a mensagem?",
  "áudio de 3 minutos não, pelo amor",
  "PARA DE MANDAR FIGURINHA",
  "o churrasco de sábado tá de pé?",
  "acabei de chegar, o que eu perdi?",
];

/** Rodapé do plantão (sem nomes reais). */
export const TICKER_FILLER = [
  "Mercado: janela de transferências movimenta os bastidores",
  "Tempo: chuva forte prevista para o fim de semana nas capitais",
  "Sorteio das copas acontece na próxima semana",
  "Seleção divulga lista de convocados na segunda-feira",
  "Venda de ingressos para a próxima rodada começa amanhã",
  "Arbitragem: comissão revisa lances polêmicos da temporada",
];

/** O grito do narrador, montado pelo tipo de lance. */
export function goalCall(kind: "goal" | "save" | "title" | "name", surname: string, shirt: string, stretch: number): string[] {
  const o = "O".repeat(9 + stretch);
  const name = surname.toLocaleUpperCase("pt-BR");
  switch (kind) {
    case "goal":
      return [`GO${o}L!`, `É DE ${name}!`, `${name}, O CAMISA ${shirt}!`];
    case "save":
      return ["NÃÃÃO PASSA!", `É DE ${name}!`, "PAREDÃO! FECHOU O GOL!"];
    case "title":
      return [`É CAMPE${"Ã".repeat(3 + stretch)}O!`, `${name}!`, "SOLTA O GRITO, TORCEDOR!"];
    default:
      return [`${name}!`, `${name}! ${name}!`, "NÃO TEM PRA NINGUÉM!"];
  }
}
