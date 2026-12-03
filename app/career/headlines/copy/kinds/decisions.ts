import type { CopyCtx } from "../context";
import type { CopyBook } from "../types";

/**
 * Decisões: finais e mata-matas do ano jogados no botão (copa nacional, copa continental,
 * torneio de seleção). O herói das finais, o hat-trick que vale taça, a disputa de
 * pênaltis, a prorrogação, o garçom e o drama de quem marcou e perdeu mesmo assim.
 */

/** O time dele naquele jogo: clube ou seleção (a seleção sempre como "a seleção", para o verbo concordar). */
function sideOf(c: CopyCtx) {
  const national = (c.match?.opponentType ?? c.seed.opponentType) === "country";
  return national
    ? {
        national,
        t: "{country}",
        o: "a seleção",
        de: "da seleção",
        em: "na seleção",
        por: "pela seleção",
        torcida: "a torcida {doCountry}",
        coach: "Técnico da seleção",
        boss: "Presidente da federação",
        captain: "Capitão da seleção",
        tag: "{country}",
        home: "o país",
      }
    : {
        national,
        t: "{club}",
        o: "{oClub}",
        de: "{doClub}",
        em: "{noClub}",
        por: "{peloClub}",
        torcida: "a torcida {doClub}",
        coach: "Técnico {doClub}",
        boss: "Presidente {doClub}",
        captain: "Capitão {doClub}",
        tag: "{clubAbbr}",
        home: "a cidade",
      };
}

/** Fase da partida em foco, sempre com substantivo feminino ("a final", "a semifinal", "a decisão"). */
function stageOf(c: CopyCtx) {
  const stage = c.match?.stage ?? "";
  const final = /^Final\b/.test(stage);
  const semi = /^Semifinal/i.test(stage);
  // Mata-matas antes da semi viram "a partida das quartas" (sempre feminino singular, para a concordância).
  const round = /^Quartas/i.test(stage) ? "das quartas" : /^Oitavas/i.test(stage) ? "das oitavas" : /16 avos/i.test(stage) ? "dos 16 avos" : "";
  const word = final ? "final" : semi ? "semifinal" : round ? `partida ${round}` : "decisão";
  return {
    final,
    semi,
    word,
    a: `a ${word}`,
    na: `na ${word}`,
    da: `da ${word}`,
    /** O que se ganha vencendo. */
    prize: final ? "a taça" : semi ? "a vaga na final" : "a classificação",
    /** O que se ganha vencendo, com a competição. */
    prizeComp: final ? "o título {daComp}" : semi ? "a vaga na final {daComp}" : "a classificação {naComp}",
    /** O que se perde perdendo. */
    loss: final ? "o título" : semi ? "a final" : "a classificação",
  };
}

function roleOf(c: CopyCtx) {
  const position = c.seed.player.position;
  const keeper = position === "GOL";
  const defender = position === "ZAG" || position === "LD" || position === "LE";
  const attacker = position === "CA" || position === "PD" || position === "PE";
  const age = c.seed.player.age;
  return { keeper, defender, attacker, mid: !keeper && !defender && !attacker, veteran: age >= 33, young: age <= 21 };
}

/** O resultado da partida em foco como complemento ("na vitória por 3 × 1", "na derrota nos pênaltis..."). */
function resultOf(c: CopyCtx) {
  const match = c.match;
  if (!match) return "na decisão";
  const pens = match.decision === "penalties" || Boolean(c.vars.pens);
  if (match.won) return pens ? "no {score} que terminou em festa nos pênaltis" : match.goalsFor > match.goalsAgainst ? "na vitória por {score}" : "no {score} que valeu a festa";
  if (pens) return "no {score} que terminou em derrota nos pênaltis";
  return match.goalsFor < match.goalsAgainst ? "na derrota por {score}" : "no empate em {score}";
}

/** O adversário como sujeito: "o Fluminense cai", "os Estados Unidos caem". */
function oppVerb(c: CopyCtx, singular: string, pluralForm: string) {
  return /^(os|as) /.test(c.vars.oOpp) ? pluralForm : singular;
}

const book: CopyBook = {
  // ───────────────────────── o dono das decisões do ano ─────────────────────────
  "finals-hero": (c) => {
    const T = sideOf(c);
    const st = stageOf(c);
    const role = roleOf(c);
    const decisions = c.seed.n.decisions ?? 1;
    const wins = c.seed.n.decisionWins ?? 0;
    const assists = c.seed.n.decisionAssists ?? 0;
    const one = decisions <= 1;
    const perfect = wins >= decisions;
    const none = wins === 0;
    const topGoals = c.match?.playerGoals ?? 0;
    const topWon = c.match?.won ?? true;
    const mixed = c.seed.matches.some((match) => match.opponentType !== (c.match?.opponentType ?? "club"));
    const inDecisions = one ? "uma decisão só" : "{extf:decisions} decisões";
    const plusAssists = assists > 0 ? " e {assist:decisionAssists}" : "";
    const winsLine = one
      ? perfect ? "e a decisão terminou em festa" : "mas a decisão terminou em lágrimas"
      : perfect ? "e todas terminaram em vitória" : none ? "e, ainda assim, nenhuma terminou em festa" : wins === 1 ? "e uma delas terminou em festa" : "e {extf:decisionWins} delas terminaram em festa";
    const winsSentence = one
      ? perfect ? "E a decisão terminou em festa." : "A decisão, porém, terminou em lágrimas."
      : perfect ? "E todas terminaram com ele comemorando." : none ? "Nenhuma delas terminou em festa, o que só aumenta o peso de cada gol." : wins === 1 ? "Uma delas terminou em festa." : "{extf:decisionWins} delas terminaram em festa.";
    const topLine = topGoals >= 2
      ? `O auge foi contra {oOpp}: {matchGoalsExt} ${st.na} {daComp}, ${resultOf(c)}.`
      : "Um gol aqui, outro ali, sempre quando o jogo mais pesava.";
    return {
      kicker: ["HOMEM DE DECISÃO", "O DONO DAS FINAIS", "JOGO GRANDE, CRAQUE GRANDE", "HORA DA VERDADE"],
      title: [
        "{golsExt:decisionGoals} em decisões: {surname} é o dono das finais de {season}",
        "Quando o jogo vale taça, {surname} vale gol",
        `Na hora do vamos ver, ele aparece: {gols:decisionGoals} em ${inDecisions}`,
        "Homem de decisão: {surname} fecha o ano com {gols:decisionGoals} nos jogos grandes",
        perfect && !one
          ? "Jogou {extf:decisions} decisões, venceu as {extf:decisions}: {surname} é o rei do mata-mata"
          : none ? "{gols:decisionGoals} em decisões e nenhuma taça: o ano agridoce de {surname}" : "Sangue frio em jogo grande: {surname} termina {season} como o cara das decisões",
        topWon ? "{surname} castiga {oOpp} e chega a {gols:decisionGoals} em decisões" : `Nem a derrota para {oOpp} apaga: {surname} soma {gols:decisionGoals} em decisões`,
        `Decisão tem dono ${T.em}: {surname} marca em série nos mata-matas`,
        "A pressão é dele: {surname} transforma final em rotina",
        role.defender ? "{pos} de ofício, artilheiro de decisão: o ano de {surname}" : "{surname} não treme: {gols:decisionGoals} nos jogos que valiam o ano",
        "Mais uma noite grande, mais um gol de {surname}",
      ],
      shout: ["FINAL É COM ELE!", "SR. DECISÃO!", "DONO DA HORA H!", "CHAMA O HOMEM!", "JOGO GRANDE? É DELE!", role.defender ? "DEFENSOR GOLEADOR!" : "MATADOR DE FINAL!"],
      subtitle: [
        `Foram {gols:decisionGoals}${plusAssists} em ${inDecisions} na temporada {season}, ${winsLine}.`,
        `O camisa {shirt} ${T.de} transformou os jogos que valiam taça no seu palco preferido.`,
        topGoals >= 2 ? `Contra {oOpp}, ${st.na} {daComp}, foram {matchGoals} numa noite só: ${T.t} {score} {opp}.` : `Contra {oOpp}, ${st.na} {daComp}, ele deixou o dele mais uma vez.`,
        `Na hora em que o jogo pesa, {surname} fica leve: ninguém ${T.de} marcou tanto em decisão em {season}.`,
        mixed ? "Com a camisa do clube e com a da seleção, o recado foi o mesmo: jogo grande é com ele." : "Quem chamava de pipoqueiro vai precisar de outro apelido.",
      ],
      lead: [
        `Tem jogador que some quando a taça está em jogo. {player} faz o contrário: em {season}, foram {gols:decisionGoals} em ${inDecisions}, e o recado ficou claro para quem ainda duvidava.`,
        `Bastou o jogo valer taça para {surname} aparecer. O {pos} ${T.de} fechou a temporada com {gols:decisionGoals} em jogos decisivos, um número que separa os bons dos grandes.`,
        `A temporada {season} vai ser lembrada pelos jogos que mais importavam. E neles, quem apareceu foi {player}: {gols:decisionGoals}${plusAssists} em ${inDecisions}.`,
        topGoals >= 2
          ? `Contra {oOpp}, ${st.na} {daComp}, {surname} assinou a noite mais marcante do ano: {matchGoalsExt} ${resultOf(c)}. ${one ? "Uma decisão no ano, e ela foi dele." : "E não foi a única decisão em que ele apareceu."}`
          : "Nenhum dos gols veio de enxurrada; vieram todos na hora certa. É assim que {player} fechou {season} como o homem das decisões.",
        "Pergunte a qualquer zagueiro {doOpp} quem ele menos queria ver na área numa decisão. A resposta, em {season}, tem nome e sobrenome: {player}.",
      ],
      body: [
        `Os números explicam o tamanho do ano. Em ${inDecisions}, {surname} marcou {gols:decisionGoals}${plusAssists}. ${winsSentence} Poucos jogadores no continente podem dizer o mesmo.`,
        `${topLine} ${c.vars.minute ? (topGoals >= 2 ? "O último dele naquela noite saiu {minute}, quando o estádio já não tinha mais unha para roer." : "Contra {oOpp}, o gol dele saiu {minute}, e o estádio veio abaixo.") : "Cada bola na rede foi comemorada como se fosse a última."}`,
        mixed
          ? "E não foi só com uma camisa. Entre clube e seleção, {surname} apareceu em todas as frentes, o que deixou o técnico da seleção e a comissão do clube disputando quem elogiava mais."
          : `Nos corredores ${T.de}, já tem gente comparando o ano de {surname} aos ídolos que estão na parede do vestiário. Comparação pesada, mas a estatística dele em decisão sustenta a conversa.`,
        role.defender
          ? "Para um {pos}, é número de atacante. {surname} aparece na bola parada, na sobra, no cabeceio de quem sabe que a decisão não espera ninguém."
          : role.mid
            ? "Para um {pos}, é número de centroavante. {surname} aparece de trás, chega na hora certa e finaliza como quem joga uma pelada no fim de semana."
            : "É o que se espera de um atacante, mas poucos entregam. {surname} se movimenta menos e finaliza mais quando o jogo aperta: parece guardar a energia para o momento certo.",
        "No total, {surname} fechou {season} com {goalsText} e {assistsText} em {appsText}. Mas o que vai para a galeria, e para a memória do torcedor, são os gols das noites em que o estádio inteiro prendeu a respiração.",
        perfect
          ? "Nem todo mundo se rendeu. Há quem lembre que, nos jogos de menor peso, ele passou longe de ser decisivo. A resposta da arquibancada é curta: quem precisa de gol em jogo pequeno?"
          : "Nem tudo foi festa. Houve decisão perdida no caminho, e a corneta lembra disso sempre que pode. Mas até os críticos admitem: sem os gols dele, o ano teria sido bem mais vazio.",
        "Do lado {doOpp}, o nome dele virou sinônimo de pesadelo. Um dirigente do lado de lá admitiu, nos bastidores, que a preleção da decisão tinha um item só: não deixar {surname} receber de frente.",
        role.veteran
          ? "Aos {age} anos, {surname} mostra que experiência em decisão não se compra. Quando os mais novos olham para o relógio, ele olha para a área."
          : role.young
            ? "Com {age} anos, {surname} já tem currículo de decisão que muito veterano não tem. E o mais assustador, para os adversários, é que ele ainda está aprendendo."
            : "Aos {age} anos, no auge físico e técnico, {surname} vive a melhor fase da carreira justamente nos jogos que valem mais. Não é coincidência, dizem os colegas: é personalidade.",
      ],
      quote: [
        "Final não se joga, se ganha. Eu só tento estar no lugar certo quando a bola chega.",
        "Desde moleque eu sonho com jogo assim. Quando o estádio enche, eu fico mais tranquilo, não mais nervoso.",
        perfect ? "Ganhar as decisões que eu joguei no ano... isso não tem preço. É o grupo inteiro que merece." : "Os gols ficam, mas eu trocaria alguns deles por mais uma taça. Ano que vem tem mais.",
        "Gol em final vale o dobro? Pra mim vale o triplo. Mas quem ganha é o grupo, não eu.",
        "Meu pai sempre falou: jogador grande aparece em jogo grande. Eu só tô tentando honrar isso.",
        "Não tem segredo. Treino finalização a semana toda pensando exatamente nesse tipo de jogo.",
      ],
      voices: [
        { who: T.coach, text: "Tem jogador que treme na decisão e tem jogador que pede a bola. O {surname} pede a bola. Isso não se ensina." },
        { who: "Ex-companheiro de base", text: "Na base já era assim: final de torneio, ele decidia. Ninguém aqui ficou surpreso." },
        { who: "Mãe de {surname}", text: "Eu não consigo assistir decisão. Fico na cozinha e meu marido grita da sala quando é gol dele. Esse ano gritou bastante." },
        { who: "Zagueiro {doOpp}", text: "A gente estudou, sabia onde ele ia aparecer. Mesmo assim ele apareceu. É mérito dele." },
      ],
      fans: {
        home: [
          "final é com ele e acabou",
          "{golsExt:decisionGoals} em decisão. DECISÃO. o cara é diferente",
          "quem chamou de pipoqueiro tá quietinho hoje né",
          "diretoria renova logo com esse homem, contrato vitalício",
          "eu vi esse menino crescer, chorei em todos os gols",
          "pode marcar jogo grande que ele aparece, é batata",
          "já pode fazer estátua na porta do estádio",
          "{surname} em final > qualquer um em qualquer jogo",
          perfect ? (one ? "uma decisão no ano e ele resolveu sozinho" : "jogou {extf:decisions}, ganhou {extf:decisions}. alguma dúvida?") : "até quando a gente perdeu ele tava lá brigando, não tem culpa nenhuma",
          "meu filho vai se chamar {first}, já avisei a patroa",
        ],
        away: [
          "esse cara só sabe jogar contra a gente",
          "bola espirrada, zagueiro escorregando, tudo a favor dele",
          "quero ver repetir isso ano que vem",
          "some o campeonato inteiro e aparece em final, superestimado",
          "toda decisão é a mesma história, não aguento mais esse cara",
          "meu psicólogo vai ouvir o nome dele de novo",
          "nossa zaga facilitou demais, não foi mérito nenhum",
        ],
      },
      takes: {
        hype: [
          "Gente, {gols:decisionGoals} em decisão numa temporada! Isso é coisa de jogador que vai para a galeria dos maiores. Eu não vejo ninguém com esse sangue frio hoje!",
          "Esse é o jogador que você quer quando o jogo aperta! Final é tensão, é perna tremendo, e o {surname} parece estar jogando no quintal de casa!",
          T.national ? "Se eu sou o técnico da seleção, esse é o primeiro nome da lista e o último a sair. Jogador de decisão é raro, gente, raríssimo!" : "Se eu sou {oClub}, eu não vendo esse cara nem por uma fortuna. Jogador de decisão é raro, gente, raríssimo!",
        ],
        corneta: [
          "Calma lá! Marcar em decisão é ótimo, mas eu quero ver regularidade. Jogador de clube grande tem que aparecer na quarta-feira chuvosa também.",
          perfect ? "Ganhou tudo, beleza. Mas pegou adversário de qualidade duvidosa em mais de uma. Vamos ver contra pedreira de verdade." : "Herói das decisões, mas perdeu decisão no ano. Herói de verdade não deixa escapar nenhuma.",
          "Daqui a pouco vão querer dar prêmio de melhor do mundo por meia dúzia de jogos. O futebol é uma temporada inteira, minha gente!",
        ],
        analysis: [
          "O detalhe tático: em decisão, os times se fecham e sobram poucas chances. {surname} tem uma taxa de conversão altíssima nesses jogos, porque escolhe bem a hora de finalizar e não desperdiça bola.",
          `Repara no padrão dos gols: quase todos saem depois de uma movimentação curta, entre os zagueiros. É o tipo de jogador que não precisa de muitas bolas, precisa da certa. ${T.national ? "A seleção" : "O time"} aprendeu a procurar ele.`,
          "Personalidade é um dado que não aparece na planilha, mas aparece no placar. {gols:decisionGoals} em decisões, com {assistsText} na temporada inteira: ele é decisivo marcando e servindo.",
        ],
      },
      poll: [
        { question: `{surname} é o maior jogador de decisão ${T.de} hoje?`, yes: "É o cara", no: "Exagero", yesShare: 74 },
        { question: "Com {surname} em campo, você aposta em qualquer final?", yes: "Aposto", no: "Depende", yesShare: 66 },
        { question: "{surname} merece a braçadeira de capitão?", yes: "Merece", no: "Ainda não", yesShare: 58 },
      ],
      radio: [
        "Ele de novo! Quando o jogo vale taça, a bola procura {surname}!",
        "Pode escrever, ouvinte: decisão tem nome e sobrenome, {player}!",
        "É o {pos} das noites grandes! Mais um dele em decisão!",
        "Do lado {doOpp}, ninguém sabe mais o que fazer com esse rapaz!",
      ],
      chat: [
        "FINAL É COM ELE, MEU DEUS DO CÉU",
        "{golsExt:decisionGoals} em decisão no ano, alguém me fala outro que fez isso",
        "eu disse que esse cara era de jogo grande, ninguém acreditou",
        "print desse grupo pra quando ele virar lenda",
        "a corneta tá muda kkkkkkk",
        "pedindo música nova pra ele no próximo jogo",
        perfect ? "decisão com ele é vitória, tá provado" : "a que a gente perdeu não foi culpa dele, deixa o homem",
        "renova. renova. renova.",
        "alguém tem o vídeo de todos os gols juntos? quero de toque no celular",
      ],
      notifications: [
        `${T.national ? "Seleção" : "{club}"} publicou: "Final é com ele"`,
        "Mãe: \"filho, seu pai gritou tanto que a vizinha veio ver se tava tudo bem\"",
        "Empresário: \"Tem clube de fora perguntando de você. Calma, a gente conversa depois\"",
        "Você foi marcado na compilação \"Todos os gols de {surname} em decisões\"",
        "Ex-técnico da base: \"Eu falei que você era de jogo grande. Orgulho\"",
      ],
      hashtags: ["{surname}DasFinais", "HomemDeDecisão", T.tag, "FinalÉComEle", "SrDecisão", "JogoGrande"],
      tv: [
        "Ele não perdoa em jogo grande. {player} fechou a temporada com {gols:decisionGoals} em decisões. A gente mostra todos agora.",
        "Quando a taça está em jogo, aparece {surname}. Veja a temporada de quem virou especialista em decisão.",
        `{gols:decisionGoals} em ${inDecisions}: o retrospecto de {surname} nos jogos grandes de {season} impressiona até os adversários.`,
      ],
      cover: ["O homem das decisões", "{surname}: o ano em que a pressão virou combustível", "Por dentro da cabeça de quem não treme em final"],
    };
  },

  // ───────────────────────── hat-trick em decisão ─────────────────────────
  "final-hat-trick": (c) => {
    const T = sideOf(c);
    const st = stageOf(c);
    const role = roleOf(c);
    const goals = c.seed.n.matchGoals ?? c.match?.playerGoals ?? 3;
    const hat = goals === 3;
    const countdown = ["um", "dois", "três", "quatro", "cinco", "seis", "sete"].slice(0, Math.min(goals, 7)).join(", ");
    const last = goals === 3 ? "terceiro" : goals === 4 ? "quarto" : goals === 5 ? "quinto" : "último";
    const rout = c.match ? c.match.goalsFor - c.match.goalsAgainst >= 3 : false;
    const tight = c.match ? c.match.goalsFor - c.match.goalsAgainst <= 1 : false;
    const firstMinute = c.match?.goalMinutes?.[0];
    const early = firstMinute !== undefined && firstMinute <= 25;
    return {
      kicker: [hat ? "HAT-TRICK NA DECISÃO" : "NOITE HISTÓRICA", "A BOLA É DELE", st.final ? "FINAL DE UM HOMEM SÓ" : "MATA-MATA DE UM HOMEM SÓ", hat ? "TRÊS VEZES ELE" : "TODAS DELE"],
      title: [
        `{surname} faz {golsExt:matchGoals} ${st.na} e {oOpp} ${oppVerb(c, "cai", "caem")}`,
        `${hat ? "Hat-trick" : "{golsExt:matchGoals}"} ${st.final ? "em final" : "em decisão"}: {surname} leva ${T.o} ${st.final ? "ao título" : "adiante"}`,
        goals <= 4 ? `${countdown}: {surname} desmonta {oOpp} ${st.na}` : `Gol atrás de gol: {surname} desmonta {oOpp} ${st.na}`,
        `{surname} leva a bola ${st.da} para casa`,
        `{ext:matchGoals} vezes {surname}: ${T.o} ${rout ? "atropela" : "supera"} {oOpp}`,
        `${T.o} vence por {score} com {golsExt:matchGoals} de {surname}`,
        st.final ? "Final dos sonhos: {surname} marca {golsExt:matchGoals} e é campeão" : st.semi ? "Noite dos sonhos: {surname} marca {golsExt:matchGoals} e põe o time na final" : "Noite dos sonhos: {surname} marca {golsExt:matchGoals} e garante a classificação",
        role.defender ? "{pos} artilheiro: {surname} faz {golsExt:matchGoals} na noite mais importante do ano" : "{surname} escreve a noite com {golsExt:matchGoals} e não deixa nada para ninguém",
        `{oOpp} não ${oppVerb(c, "teve", "tiveram")} resposta para os {golsExt:matchGoals} de {surname}`,
        tight ? "Cada gol dele valeu ouro: {surname} marca {golsExt:matchGoals} num jogo de nervos" : "Show de {surname}: {golsExt:matchGoals} e uma noite para a história {daComp}",
      ],
      shout: [hat ? "HAT-TRICK!" : "TODOS DELE!", "LEVA A BOLA PRA CASA!", hat ? "TRÊS É DEMAIS!" : "NÃO PARA MAIS!", "NOITE DE GALA!", "PÉ DE OURO!", st.final ? "FINAL DELE!" : "DECISÃO DELE!"],
      subtitle: [
        `O camisa {shirt} marcou {golsExt:matchGoals} contra {oOpp} e ${st.final ? "garantiu o título {daComp}" : `colocou ${T.o} um passo adiante {naComp}`}.`,
        `Placar final: ${T.t} {score} {opp}. ${hat ? "Os três gols" : "Os gols"} que mais importaram têm a assinatura de {surname}.`,
        "A bola do jogo, autografada pelo elenco, já está na estante de {player}.",
        `${hat ? "Um hat-trick" : "{golsExt:matchGoals}"} ${st.na}: é o tipo de noite que separa um bom jogador de um nome de história.`,
        role.defender ? "Um {pos} marcando {golsExt:matchGoals} numa decisão: até os companheiros de defesa custaram a acreditar." : "Quem esperava um jogo travado viu um atacante sem freio.",
      ],
      lead: [
        `Tem noite que é do time, e tem noite que é de um jogador só. Contra {oOpp}, ${st.na} {daComp}, a noite foi de {player}: {golsExt:matchGoals} e ${st.prize} nas mãos ${T.de}.`,
        `${countdown}. A torcida contou em voz alta cada gol de {surname} contra {oOpp}, e no fim a conta fechou com {golsExt:matchGoals} e ${st.prize}.`,
        `O roteiro ${st.da} {daComp} tinha tudo para ser tenso. {surname} resolveu reescrever: fez {golsExt:matchGoals}, e ${T.o} venceu por {score}.`,
        `Quando o apito final soou, {player} foi direto buscar a bola do jogo. Ela é dele por direito: foram {golsExt:matchGoals} contra {oOpp} ${st.na}.`,
      ],
      body: [
        `O primeiro tirou o peso das costas${early ? " logo cedo" : ""}. O segundo veio quando o adversário ensaiava uma reação. O ${last} ${c.vars.minute ? "saiu {minute}" : "veio no fim"}, e aí a festa já tinha mudado de endereço: era toda ${T.de}.`,
        `${hat ? "Hat-trick em decisão" : "{golsExt:matchGoals} em decisão"} é coisa rara em qualquer lugar do mundo. Os mais velhos da arquibancada tiveram que puxar pela memória para lembrar de algo parecido, e muitos admitiram que nunca tinham visto.`,
        "No vestiário, os companheiros fizeram fila para assinar a bola. A tradição manda que quem faz três leva a bola para casa, e {surname} saiu do estádio com ela debaixo do braço e um sorriso que não cabia no rosto.",
        role.defender
          ? "O mais curioso: {surname} joga de {pos}. Dois dos gols nasceram de bola parada, mas o técnico jura que não tinha ensaiado nada especial. \"Ele foi para a área e simplesmente não voltou\", brincou."
          : role.mid
            ? "Para um {pos}, a atuação foi de centroavante. {surname} chegou de trás, apareceu na área nas horas certas e finalizou como quem passou a semana treinando só isso."
            : "Foi a atuação completa de um atacante: um gol de oportunismo, um de categoria e o resto com a frieza de quem sabe que a decisão estava nas mãos dele, ou melhor, nos pés.",
        `Do lado {doOpp}, o técnico reconheceu: \"Quando um jogador está numa noite assim, não tem esquema que segure\". A zaga adversária saiu de campo cabisbaixa, e ninguém quis parar para falar com a imprensa.`,
        `{surname} fechou {season} com {goalsText} em {appsText}, mas nenhum vale tanto quanto os {golsExt:matchGoals} contra {oOpp}. ${st.final ? "Foram os gols de uma taça." : "Foram os gols de uma classificação."}`,
        role.veteran
          ? "Aos {age} anos, {surname} ganhou uma noite que muitos jogadores não têm em carreira inteira. Os companheiros mais novos pediram para tirar foto com ele e com a bola."
          : role.young
            ? "Com {age} anos, {surname} entrou num grupo que poucos frequentam. A pergunta que fica nos bastidores é quanto tempo ele vai ficar no clube antes de chover proposta."
            : "No auge da carreira, aos {age} anos, {surname} ganha a noite que vai abrir qualquer documentário sobre ele daqui a vinte anos.",
        tight
          ? "E não foi passeio: o placar de {score} mostra que cada gol dele foi necessário. Sem qualquer um deles, a história seria outra."
          : "O placar de {score} conta parte da história. A outra parte está na cara dos jogadores adversários, que pareciam assistir a um replay a cada chegada dele.",
      ],
      quote: [
        "Essa bola vai ficar na sala lá de casa, do lado da foto do meu avô. Ele que me levou ao estádio pela primeira vez.",
        `${hat ? "Três gols" : "Tantos gols"} numa noite dessas... a gente sonha quando é criança, mas nunca acha que vai acontecer de verdade.`,
        "Depois do segundo eu senti que dava. Pedi a bola, os caras me encontraram e eu só tive que empurrar.",
        "Os gols são meus, mas a bola foi assinada por todo mundo. Sem esse grupo eu não faço nem um.",
        "Eu não sabia quantos tinha feito até o capitão me falar. Juro. Na hora você não conta, só comemora.",
        "Joguei pensando na minha família. Hoje eu sei que meu pai não dormiu.",
      ],
      voices: [
        { who: T.coach, text: "Eu só pedi para ele ficar perto da área. O resto ele fez sozinho. Noite para guardar." },
        { who: T.captain, text: "Depois do terceiro gol eu falei: agora leva a bola e vai embora. Ele riu, mas levou." },
        { who: "Pai de {surname}", text: "Gritei tanto que perdi a voz. Esse menino jogava bola na rua até escurecer. Hoje quem não dorme é a torcida {doOpp}." },
        { who: "Técnico {doOpp}", text: "Quando um atacante está numa noite assim, não tem esquema que segure. Parabéns a ele." },
      ],
      fans: {
        home: [
          hat ? "HAT-TRICK EM DECISÃO. EM DECISÃO." : "{golsExt:matchGoals} em decisão, alguém me belisca",
          "leva a bola pra casa sim, merece até o gramado",
          "eu contei cada um em voz alta, minha vizinha também",
          "a melhor noite da minha vida como torcedor",
          "{surname} jogou sozinho e ainda sobrou",
          "quadro na parede, foto na carteira, tatuagem no braço",
          "a zaga {doOpp} vai ter pesadelo com ele até o natal",
          "eu tava no estádio e ainda não acredito",
          "filho, quando você crescer eu vou te contar dessa noite",
          "{nick} não é deste planeta",
        ],
        away: [
          "nossa zaga hoje parecia cone de treino",
          "dois foram de sorte, não vem não",
          "foi o pior dia da minha vida e eu já fui demitido",
          "esse cara só faz contra a gente, que maldição",
          "goleiro nosso merecia ser expulso por omissão",
          "quero ver fazer isso de novo, foi a noite dele e só",
        ],
      },
      takes: {
        hype: [
          `${hat ? "Hat-trick" : "{golsExt:matchGoals}"} em decisão, gente! Isso é para poucos, para muito poucos! Esse rapaz entrou para a história ${T.de} numa noite só!`,
          `Eu vi, revi e vi de novo. Cada gol mais bonito que o outro! Leva a bola, leva ${st.final ? "a taça" : "a vaga"}, leva tudo, {surname}!`,
          "Quem estava no estádio vai contar para os netos. É o tipo de jogo que vira lenda de boteco por cinquenta anos!",
        ],
        corneta: [
          "Bonito, bonito, mas vamos combinar: a zaga {doOpp} ajudou muito. Contra uma defesa séria, eu quero ver.",
          "Fez três, beleza. E o resto da temporada? Jogador de uma noite só eu conheço um monte.",
          "Daqui a pouco vão botar estátua por causa de um jogo. Calma, é um grande jogo, não é uma grande carreira ainda.",
        ],
        analysis: [
          `Taticamente, {oOpp} ${oppVerb(c, "errou", "erraram")} em deixar a linha alta contra um jogador com essa arrancada. {surname} recebeu nas costas da zaga mais de uma vez e não perdoou.`,
          "O que impressiona é a variedade: finalizou com os dois pés, de dentro e de fora da área. Não dá para marcar um jogador que tem tantas soluções.",
          "{golsExt:matchGoals} em decisão é uma questão de confiança acumulada. Ele chegou embalado, com {goalsText} na temporada, e jogou como quem sabia que a bola ia entrar.",
        ],
      },
      poll: [
        { question: `Foi a maior atuação de um jogador ${T.de} em decisão nos últimos anos?`, yes: "Foi", no: "Já vi melhor", yesShare: 76 },
        { question: "O último gol de {surname} foi o mais bonito da noite?", yes: "Foi", no: "Teve mais bonito", yesShare: 47 },
        { question: "{surname} deveria ganhar uma estátua no estádio?", yes: "Já!", no: "Calma", yesShare: 52 },
      ],
      radio: [
        "Ele de novo! Busca a bola na rede que ela vai embora com ele hoje!",
        hat ? "É o terceiro! É o hat-trick! Pode contar, ouvinte: um, dois, três!" : "Mais um! Já perdi a conta, ouvinte, e acho que {oOpp} também!",
        "Que noite, meu Deus do céu, que noite de {surname}!",
        `A ${st.word} tem dono, tem nome, tem endereço: {player}!`,
      ],
      chat: [
        `${countdown.toUpperCase().replace(/,/g, "")} kkkkkkkkk`,
        "{surname} JOGOU SOZINHO",
        "quem saiu no intervalo tá se mordendo agora",
        "minha mãe que nunca vê jogo me ligou chorando",
        "manda print da escalação {doOpp}, quero zoar o grupo do trabalho",
        hat ? "hat-trick em decisão, mais que isso só se ele pegar pênalti também" : "{golsExt:matchGoals} em decisão, o cara zerou o futebol",
        "a bola tem que ir pro museu do clube",
        "vou emoldurar o ingresso",
        "alguém mais tá sem voz?",
      ],
      notifications: [
        `${T.national ? "Seleção" : "{club}"} publicou: "A bola é dele"`,
        "Pai: \"guarda essa bola que ela vai pro quadro da sala\"",
        "Você entrou nos assuntos mais comentados do país",
        "Empresário: \"Noite histórica. Amanhã o telefone não vai parar\"",
        "Você foi marcado em um vídeo com os {golsExt:matchGoals} contra {oOpp}",
      ],
      hashtags: [hat ? "HatTrickNaFinal" : "NoiteHistórica", "ABolaÉDele", "{surname}", T.tag, "TrêsVezesEle", "NoiteDeGala"],
      tv: [
        `Uma noite para a história: {player} fez {golsExt:matchGoals} contra {oOpp} ${st.na} {daComp}. Veja os gols.`,
        `${hat ? "Hat-trick" : "Show"} em decisão! {surname} desmontou {oOpp} e saiu de campo com a bola debaixo do braço.`,
        `Foi a noite de {surname}: {golsExt:matchGoals} e ${st.prizeComp} para ${T.o}. Os detalhes de uma atuação para guardar.`,
      ],
      cover: ["A noite em que ele levou a bola para casa", "{surname}: {golsExt:matchGoals} numa decisão", hat ? "Hat-trick de ouro" : "Uma noite sem limite"],
    };
  },

  // ───────────────────────── disputa de pênaltis ─────────────────────────
  "final-penalty-hero": (c) => {
    const T = sideOf(c);
    const st = stageOf(c);
    const role = roleOf(c);
    const keeper = (c.seed.n.keeper ?? 0) === 1;
    const scored = (c.match?.playerGoals ?? 0) > 0;
    const level = c.match ? c.match.goalsFor === c.match.goalsAgainst : true;
    const pensBy = c.vars.pens ? "por {pens}" : "nos pênaltis";
    const tie = level ? "empate em {score}" : "placar de {score}";
    if (keeper) {
      return {
        kicker: ["NA MARCA DA CAL", "O PAREDÃO", "MÃOS DE OURO", "SÃO GOLEIRO"],
        title: [
          `São {surname}! Goleiro pega na disputa e ${T.o} fica com ${st.prize}`,
          `{surname} fecha o gol nos pênaltis e {oOpp} ${oppVerb(c, "fica", "ficam")} pelo caminho`,
          `Nas mãos dele: {surname} decide a disputa de pênaltis ${st.da}`,
          "Paredão na marca da cal: {surname} para {oOpp}",
          `{oOpp} ${oppVerb(c, "cai", "caem")} ${pensBy}, e o herói usa luvas`,
          "{surname} adivinha o canto e vira lenda {daComp}",
          `Depois do ${tie}, o goleiro {surname} resolveu ${st.a}`,
          "Ninguém passa: {surname} transforma a disputa de pênaltis em monólogo",
          role.young ? "Aos {age} anos, {surname} pega pênalti e ganha a noite da vida" : "Experiência na marca da cal: {surname} hipnotiza os batedores {doOpp}",
        ],
        shout: ["PAREDÃO!", "PEGOU!", "MÃOS DE OURO!", "NINGUÉM PASSA!", "GOLEIRO DE TAÇA!", "FECHOU A PORTA!"],
        subtitle: [
          `Depois do ${tie}, o goleiro ${T.de} pegou na disputa e garantiu ${st.prizeComp}.`,
          `Na vitória ${pensBy}, {surname} estudou cada batedor {doOpp} e foi buscar a bola no canto certo.`,
          "O camisa {shirt} virou santo na arquibancada: a torcida já chama de São {surname}.",
          `Pênalti é loteria? Não para {surname}, que transformou a marca da cal no lugar mais seguro ${T.de}.`,
        ],
        lead: [
          `Quando ${st.a} {daComp} foi para os pênaltis, metade do estádio virou de costas. {player} não: olhou cada batedor {doOpp} nos olhos, e foi buscar a bola.`,
          `O ${tie} levou a decisão para a marca da cal. Ali, quem mandou foi {surname}: o goleiro pegou, comemorou e garantiu ${st.prizeComp}.`,
          `Dizem que pênalti é loteria. {surname} discorda: o goleiro passou a semana estudando os batedores {doOpp}, e a lição de casa valeu ${st.final ? "uma taça" : "a vaga"}.`,
          `{player} entrou para a galeria de heróis ${T.de} do jeito mais dramático possível: de luvas, na disputa de pênaltis, contra {oOpp}.`,
        ],
        body: [
          `Foi um jogo de nervos, e o ${tie} não resolveu nada. Na disputa, {surname} chegou à marca da cal com uma calma que contrastava com o estádio em pânico.`,
          "A defesa que decidiu foi no canto esquerdo, rasteira, com a ponta dos dedos. {surname} levantou do chão já correndo, e foi soterrado pelos companheiros antes de chegar ao meio-campo.",
          "Nos bastidores, o preparador de goleiros revelou o segredo: um caderno com as cobranças de todos os batedores {doOpp} na temporada. \"Ele estudou como quem vai fazer vestibular\", contou.",
          "Goleiro raramente é o herói de uma decisão. Na maioria das vezes, é lembrado pelo erro. Por isso a festa foi ainda maior: a torcida, que às vezes esquece do camisa {shirt}, passou a noite inteira gritando o nome dele.",
          `Do lado {doOpp}, a frustração foi evidente. Os batedores que pararam em {surname} saíram de campo com as mãos no rosto, e o técnico adversário resumiu: \"O goleiro deles ganhou o jogo\".`,
          "Em {appsText} na temporada, {surname} somou {cleanText}. Mas nada em {season} se compara à noite em que ele fechou a marca da cal.",
          role.veteran
            ? "Aos {age} anos, {surname} mostrou que experiência também é saber esperar. Ficou de pé até o último instante, sem cair na finta de ninguém."
            : role.young
              ? "Com {age} anos, {surname} jogou como veterano. Os mais velhos do elenco vieram abraçar o garoto um por um, como quem reconhece um líder."
              : "No auge, aos {age} anos, {surname} vive a melhor fase da carreira, e agora tem a noite que vai definir como a torcida lembra dele.",
        ],
        quote: [
          "Eu estudei cada um deles. Quando ele correu para a bola, eu já sabia para onde ia.",
          "Goleiro vive de erro, todo mundo lembra quando a gente falha. Hoje eu quero que lembrem disso aqui.",
          "Na hora da disputa, eu só pensei no meu pai. Ele foi goleiro de várzea e me ensinou a esperar o batedor.",
          `Não foi loteria. Foi trabalho de semana inteira com o preparador. ${st.final ? "Essa taça" : "Essa vaga"} é dele também.`,
          "Eu falei para os meninos: batam os de vocês que eu pego um. Deus é pai, deu certo.",
          "Pode me chamar do que quiser, mas eu sou só o goleiro que ficou de pé até o fim.",
        ],
        voices: [
          { who: "Preparador de goleiros", text: st.final ? "Ele tem um caderno com cobrança de todo mundo. Hoje o caderno ganhou uma taça." : "Ele tem um caderno com cobrança de todo mundo. Hoje o caderno ganhou um jogo grande." },
          { who: T.coach, text: "Eu confio nele de olho fechado. Na disputa, ele olhou para mim e disse: pode ficar tranquilo." },
          { who: "Mãe de {surname}", text: "Eu não consigo ver pênalti. Rezei de olho fechado e só abri quando ouvi o grito." },
          { who: "Batedor {doOpp}", text: "Ele ficou parado até o fim. Eu escolhi o canto e ele estava lá. Mérito dele." },
        ],
        fans: {
          home: [
            "são {surname}, rogai por nós",
            "goleiro que pega pênalti em decisão é patrimônio",
            "eu tava de costas e virei no grito, que noite",
            "estátua na pequena área já",
            "o cara adivinhou o canto, isso não é normal",
            "vou acender uma vela pra ele todo jogo agora",
            "quem pediu a cabeça dele no começo do ano tá onde",
            "luva dele tem que ir pro museu",
            "meu coração não aguenta mais disputa de pênalti, mas com ele eu aguento",
          ],
          away: [
            "pênalti é loteria, só tiveram sorte",
            "nosso batedor bateu no meio, até minha avó pegava",
            "esse goleiro adiantou todas, cadê o árbitro de vídeo",
            "nunca mais quero ver disputa de pênalti na vida",
            "treinador nosso escolheu os batedores errado, só isso",
            "não foi o goleiro deles, foi a gente que errou",
          ],
        },
        takes: {
          hype: [
            "Que goleiro, minha gente! Pegar pênalti em decisão é para quem tem nervo de aço. {surname} merece uma estátua na porta do estádio!",
            "Ele não adivinhou, ele estudou! Isso é goleiro moderno, é trabalho, é preparação. Que noite de {surname}!",
            "Goleiro é a posição mais ingrata do futebol, e hoje foi a mais gloriosa. Esse rapaz vai ser lembrado por décadas!",
          ],
          corneta: [
            "Calma, pênalti é loteria. Se o batedor {doOpp} bate no canto certo, ninguém está falando de herói agora.",
            "Bonito, mas eu lembro de frango na temporada que quase custou caro. Goleiro tem que ser regular, não só herói de noite de gala.",
            "O batedor deles bateu mal, sejamos honestos. Metade do mérito é do erro do outro lado.",
          ],
          analysis: [
            "Repara que ele ficou de pé até o último instante em todas as cobranças. Isso força o batedor a escolher primeiro, e aí entra o estudo de tendência.",
            "Goleiro que pega pênalti em decisão tem um ganho psicológico enorme: os batedores adversários chegam na marca já com a dúvida. {surname} usou bem isso.",
            "O trabalho do preparador foi fundamental. Hoje existe dado de cobrança de todo jogador, e {surname} claramente fez a lição de casa.",
          ],
        },
        poll: [
          { question: `{surname} é o melhor goleiro ${T.de} nos últimos anos?`, yes: "É sim", no: "Calma", yesShare: 69 },
          { question: "Pênalti é loteria?", yes: "É loteria", no: "É estudo", yesShare: 38 },
          { question: "Você confia em {surname} em qualquer disputa de pênaltis?", yes: "Confio", no: "Depende", yesShare: 77 },
        ],
        radio: [
          "Pegou! Pegou {surname}! Ele voou no canto e buscou a bola!",
          "Pode acender a vela, ouvinte, que hoje é dia de São {surname}!",
          "Ficou de pé, esperou, esperou... e foi buscar! Que goleiro!",
          "A marca da cal hoje tem dono, e ele usa luvas!",
        ],
        chat: [
          "são {surname}! são {surname}!",
          "eu tava no banheiro rezando kkkkkk",
          "goleiro que estuda batedor, isso é outro nível",
          "minha vó acendeu vela e funcionou",
          "manda o vídeo da defesa em câmera lenta",
          "olha a cara do batedor deles kkkkkkkk",
          "quem queria trocar de goleiro no começo do ano levanta a mão",
          "eu ia ter um infarto se fosse pra mais uma cobrança",
          "luva dele no museu do clube, abaixo-assinado já",
        ],
        notifications: [
          `${T.national ? "Seleção" : "{club}"} publicou: "Ninguém passa por ele"`,
          "Mãe: \"filho, eu não vi nenhum, mas ouvi todos\"",
          "Preparador de goleiros: \"O caderno funcionou. Orgulho de você\"",
          "Você foi marcado em um vídeo com as defesas na disputa",
          "Patrocinador: \"Queremos falar sobre as suas luvas. Ligue quando puder\"",
        ],
        hashtags: ["São{surname}", "Paredão", T.tag, "MãosDeOuro", "NaMarcaDaCal", "NinguémPassa"],
        tv: [
          `Herói de luvas: {player} pegou na disputa e ${T.o} ficou com ${st.prize} {daComp}.`,
          "Pênalti não é loteria para {surname}. Veja como o goleiro estudou os batedores {doOpp} e decidiu a disputa.",
          `Depois do ${tie}, a decisão foi para os pênaltis, e o goleiro {surname} virou o nome da noite.`,
        ],
        cover: ["São {surname}", "O goleiro que estudou para ser herói", "Mãos de ouro na marca da cal"],
      };
    }
    return {
      kicker: ["NA MARCA DA CAL", "SANGUE FRIO", "NERVOS DE AÇO", "BATEU E CORREU PRO ABRAÇO"],
      title: [
        `Sangue frio na marca da cal: {surname} converte e garante ${st.prize}`,
        scored ? `Gol no jogo, gol na disputa: {surname} resolve ${st.a}` : `{surname} não treme na cobrança e ${T.o} vence ${st.a} ${pensBy}`,
        `Que disputa! {surname} converte e {oOpp} ${oppVerb(c, "cai", "caem")} ${pensBy}`,
        "{surname} pega a bola, olha o goleiro e não perdoa: a disputa é dele",
        `Depois do ${tie}, a frieza de {surname} decidiu ${st.a}`,
        "Nervos de aço: {surname} assume a cobrança e vira herói contra {oOpp}",
        role.defender ? "{pos} na marca da cal: {surname} bate como camisa 9 e decide" : "Bateu como quem bate no treino: {surname} decide nos pênaltis",
        "Coração na boca, bola na rede: a noite de {surname} contra {oOpp}",
        role.veteran ? "Aos {age} anos, {surname} pede a bola na disputa e não decepciona" : role.young ? "Com {age} anos, {surname} pede a bola na disputa e encara o goleiro {doOpp}" : "{surname} pede a bola, encara o goleiro {doOpp} e vence a disputa",
      ],
      shout: ["NERVOS DE AÇO!", "BATEU E CORREU!", "SANGUE FRIO!", "NÃO TREMEU!", "NA MARCA DA CAL!", scored ? "GOL E PÊNALTI!" : "CARIMBOU!"],
      subtitle: [
        `Depois do ${tie}, {surname} converteu a cobrança dele na disputa e ${T.o} ficou com ${st.prizeComp}.`,
        scored ? "Ele já tinha marcado no tempo normal; na disputa, bateu com a mesma calma e correu para o abraço." : "Sem marcar no tempo normal, ele guardou a frieza para a hora em que ela mais valia.",
        `${T.o} venceu ${pensBy}, e a cobrança de {surname} foi a mais comentada da noite.`,
        "O camisa {shirt} pegou a bola, ajeitou com calma e mandou no canto: o estádio explodiu.",
      ],
      lead: [
        `Quando ${st.a} {daComp} foi para os pênaltis, {player} foi um dos primeiros a levantar a mão. Ajeitou a bola, esperou o goleiro {doOpp} e bateu sem tremer.`,
        `O ${tie} empurrou a decisão para a marca da cal, o lugar onde muito craque já virou vilão. {surname} preferiu outro papel: converteu e viu ${T.o} vencer ${pensBy}.`,
        scored
          ? `{player} já tinha deixado o dele no tempo normal contra {oOpp}. Na disputa de pênaltis, assumiu a cobrança e completou a noite perfeita.`
          : "Pênalti em decisão é teste de nervos, e {player} passou com nota máxima. A cobrança dele contra {oOpp} vai ser repetida por muito tempo.",
        `Tem gente que não consegue nem olhar. {surname} olhou para o goleiro {doOpp}, respirou e decidiu: ${T.o} ficou com ${st.prize}.`,
      ],
      body: [
        "A caminhada do meio-campo até a marca da cal é a mais longa do futebol. {surname} fez o percurso sem pressa, ajeitou a bola duas vezes e esperou o apito com os olhos fixos no goleiro.",
        "A cobrança foi firme, no canto, sem chance. Ele nem comemorou de imediato: virou para os companheiros abraçados no meio-campo e bateu no peito, como quem diz que a responsabilidade era dele.",
        scored
          ? "Antes da disputa, ele já tinha deixado o dele no tempo normal, um gol que ajudou a manter o time vivo até a marca da cal. Uma noite completa, de ponta a ponta."
          : role.defender
            ? "No tempo normal, ele cuidou da defesa e quase não pisou no ataque. Na disputa, foi buscar uma responsabilidade que costuma ficar com os atacantes, e a arquibancada gritou o nome dele como se fosse um camisa 9."
            : "No tempo normal, ele não marcou. Foi pouco acionado, sofreu com a marcação e chegou a ouvir reclamação da arquibancada. Na disputa, a mesma arquibancada gritava o nome dele.",
        `Do lado {doOpp}, a dor foi grande. O técnico adversário reconheceu: \"A gente perdeu na marca da cal, e lá não tem tática, tem coragem. Eles tiveram mais\".`,
        "Nos bastidores, a comissão técnica revelou que {surname} vinha treinando pênaltis ao fim de cada treino da semana. \"Ele ficava batendo até escurecer\", contou um auxiliar, \"e pediu para ser um dos cinco\".",
        "{surname} fechou {season} com {goalsText} e {assistsText} em {appsText}. Mas nenhum gol do ano vale tanto quanto aquela cobrança, que nem entra na estatística.",
        role.veteran
          ? "Aos {age} anos, {surname} usou toda a experiência numa cobrança só. Os mais novos olhavam para ele como quem procura um porto seguro."
          : role.young
            ? "Com {age} anos, {surname} pediu para bater quando veteranos hesitavam. A personalidade chamou a atenção do vestiário inteiro."
            : "No auge, aos {age} anos, {surname} mostrou que maturidade é exatamente isso: escolher bater quando todo mundo prefere olhar para o chão.",
      ],
      quote: [
        "Eu pedi para bater. Se eu errasse, ia ser problema meu. Mas eu sabia onde ia colocar.",
        "Treinei a semana inteira. Na hora, só repeti o que fiz cem vezes no treino.",
        "Não olhei para a torcida. Olhei para o goleiro, escolhi o canto e não mudei de ideia.",
        "Pênalti em decisão é o momento mais solitário do futebol. Hoje deu certo, ainda bem.",
        scored ? "Fazer gol no jogo e ainda converter na disputa... foi a noite perfeita. Não tem como descrever." : "Não fiz gol no tempo normal, mas na disputa eu queria a bola. Ainda bem que deu.",
        "Essa cobrança é para minha mãe, que não consegue nem ver pênalti. Mãe, pode olhar agora.",
      ],
      voices: [
        { who: T.coach, text: "Eu perguntei quem queria bater. Ele foi o primeiro a levantar a mão. Isso diz tudo." },
        { who: "Goleiro {doOpp}", text: "Ele esperou eu me mexer. Bateu muito bem. Não tinha o que fazer." },
        { who: "Mãe de {surname}", text: "Eu estava de costas, rezando. Quando ouvi o grito, chorei. Não vi a cobrança até agora." },
        { who: T.captain, text: "Na disputa, você vê quem tem coragem. Ele não hesitou um segundo." },
      ],
      fans: {
        home: [
          "o cara bateu como quem bate na pelada de domingo",
          "nervos de aço, sangue de barata, coração de leão",
          "eu não tive coragem de olhar e ele teve coragem de bater",
          "aquela cobrança me tirou dez anos de vida",
          "quem criticou ele no primeiro tempo tá calado agora",
          "melhor cobrança da história do clube, não aceito discussão",
          "esse cara não sente pressão, não é humano",
          "vou bater pênalti igual ele na pelada de amanhã e errar",
          "olhou no olho do goleiro e mandou no canto, frieza total",
        ],
        away: [
          "pênalti é loteria, deram sorte",
          "nosso goleiro foi no canto certo, faltou braço",
          "perder nos pênaltis dói mais que tomar goleada",
          "nunca mais quero ver disputa de pênalti",
          "nossos batedores tremeram, os deles não, simples",
          "ganharam na sorte e vão comemorar como se fosse mérito",
        ],
      },
      takes: {
        hype: [
          "Isso é jogador de decisão! Pediu a bola na disputa, encarou o goleiro e bateu com uma frieza impressionante!",
          scored ? "Gol no tempo normal e gol na disputa! O que mais vocês querem desse rapaz? Ele fez tudo!" : "Passou o jogo apagado, mas na hora que importava pediu a bola! Isso é personalidade, gente!",
          "A caminhada até a marca da cal assusta qualquer um. Ele foi como quem vai buscar pão na padaria!",
        ],
        corneta: [
          "Pênalti é loteria, minha gente. Converteu, ótimo, mas não dá para transformar isso em feito histórico.",
          scored ? "Fez gol no jogo, bateu bem o pênalti, mas também perdeu bola boba que quase custou caro. Vamos com calma." : role.defender ? "Herói na disputa, tudo bem. Mas o jogo só foi para os pênaltis porque a defesa não segurou o placar. Ele faz parte dessa defesa." : "No tempo normal ele sumiu. Se o jogo dependesse dele, não teria nem disputa de pênaltis.",
          "Bateu bem, mas o goleiro deles ajudou, caiu antes. Herói de pênalti eu respeito, mas não idolatro.",
        ],
        analysis: [
          "Repara que ele espera o goleiro se mexer antes de definir o canto. É uma técnica que exige muito treino e muito sangue frio.",
          "Disputa de pênaltis tem uma parte técnica e uma parte psicológica. {surname} ganhou as duas: postura firme, cobrança firme, e ainda passou confiança para os companheiros.",
          "Os dados mostram que bater no canto, rasteiro e forte é o que mais converte. Foi exatamente o que ele fez. Treino vira repertório.",
        ],
      },
      poll: [
        { question: "Você deixaria {surname} bater o último pênalti de uma final?", yes: "Deixaria", no: "Outro bate", yesShare: 78 },
        { question: "Pênalti é loteria?", yes: "É loteria", no: "É treino", yesShare: 34 },
        { question: `{surname} é o melhor batedor ${T.de}?`, yes: "É", no: "Tem melhor", yesShare: 61 },
      ],
      radio: [
        "Bateu! Bateu e marcou! Que frieza de {surname}!",
        "Ajeita, ajeita, olha para o goleiro... e manda no canto! Sem chance!",
        "Ele não treme, ouvinte, ele não treme! Nervos de aço!",
        "A marca da cal é dele! Pode correr para o abraço!",
      ],
      chat: [
        "EU NÃO VI MAS OUVI O GRITO",
        "esse cara tem gelo nas veias",
        "que categoria!!! que categoria!!!",
        "eu tava de costas pra TV, minha mulher que me contou",
        "manda o vídeo da cobrança em câmera lenta",
        scored ? "gol no jogo e gol na disputa, noite perfeita do homem" : "sumiu o jogo todo e apareceu na hora certa, isso que importa",
        "quem criticou ele no intervalo pede desculpa aí",
        "nunca mais quero disputa de pênalti, meu coração não aguenta",
        "vou mandar fazer um quadro dessa cobrança",
      ],
      notifications: [
        `${T.national ? "Seleção" : "{club}"} publicou: "Sangue frio"`,
        "Mãe: \"filho, eu não consegui olhar, mas sei que foi lindo\"",
        "Você foi marcado em um vídeo da cobrança na disputa",
        "Empresário: \"Que coragem. Isso conta muito lá fora\"",
        "Ex-técnico da base: \"Você sempre pediu pra bater. Agora o mundo viu\"",
      ],
      hashtags: ["NervosDeAço", "SangueFrio", T.tag, "{surname}", "NaMarcaDaCal", "BateuECorreu"],
      tv: [
        `Que noite de nervos! {player} converteu a cobrança dele e ${T.o} venceu {oOpp} ${pensBy}.`,
        "Coragem na marca da cal: veja a cobrança de {surname} que decidiu a noite contra {oOpp}.",
        `Depois do ${tie}, {surname} pediu a bola na disputa e não decepcionou. ${T.o} ficou com ${st.prize}.`,
      ],
      cover: ["Nervos de aço", "{surname} e a caminhada mais longa do futebol", st.final ? "A cobrança que valeu uma taça" : "A cobrança que valeu a vaga"],
    };
  },

  // ───────────────────────── marcou e perdeu ─────────────────────────
  "final-heartbreak": (c) => {
    const T = sideOf(c);
    const st = stageOf(c);
    const role = roleOf(c);
    const pens = c.match?.decision === "penalties" || Boolean(c.vars.pens);
    const extra = c.match?.decision === "extra-time";
    const how = pens ? "nos pênaltis" : extra ? "na prorrogação" : "";
    const lostBy = pens ? (c.vars.pens ? "por {pens}" : "nos pênaltis") : extra ? "na prorrogação" : "";
    const scoreline = `${T.t} {score} {opp}`;
    const prize = st.final ? "a taça" : st.semi ? "a vaga na final" : "a classificação";
    const prizeWord = st.final ? "a taça" : "a vaga";
    const noPrize = st.final ? "HERÓI SEM TAÇA" : "HERÓI SEM VAGA";
    return {
      kicker: ["NÃO FOI SUFICIENTE", noPrize, "ORGULHO E DOR", "NOITE CRUEL"],
      title: [
        `{golsExt:matchGoals} não bastaram: {surname} brilha, mas perde ${st.a}`,
        st.final ? "Fez tudo, menos levantar a taça: o drama de {surname} contra {oOpp}" : "Fez tudo, menos vencer: o drama de {surname} contra {oOpp}",
        "A noite em que {golsExt:matchGoals} de {surname} não foram suficientes",
        `{surname} faz a parte dele, mas {oOpp} ${oppVerb(c, "fica", "ficam")} com ${prize}`,
        pens ? "{golsExt:matchGoals} no jogo, derrota nos pênaltis: a noite cruel de {surname}" : extra ? "{golsExt:matchGoals} e uma derrota na prorrogação: a noite cruel de {surname}" : "Lágrimas de artilheiro: {surname} marca {golsExt:matchGoals} e sai sem nada",
        `Nem {golsExt:matchGoals} de {surname} salvaram ${T.o} ${st.na}`,
        `Orgulho e dor: ${T.torcida} aplaude {surname} depois da derrota`,
        `Coração partido: {surname} marca {golsExt:matchGoals} e chora ${st.na}`,
        st.final ? "Herói sem taça: {surname} fez a final da vida e perdeu" : "Herói sem final: {surname} fez a noite da vida e caiu",
      ],
      shout: ["NÃO DEU!", noPrize, "QUE INJUSTIÇA!", "FEZ TUDO E PERDEU", "LÁGRIMAS DE CRAQUE", "DOEU DEMAIS"],
      subtitle: [
        `Placar final: ${scoreline}${pens ? (c.vars.pens ? ", e a derrota veio por {pens}" : ", e a derrota veio nos pênaltis") : ""}. O camisa {shirt} marcou {golsExt:matchGoals} e saiu de campo sem ${st.final ? "o título" : "a vaga"}.`,
        `{surname} fez a parte dele contra {oOpp}, mas ${T.o} deixou escapar ${st.loss} {daComp}.`,
        "Na saída de campo, ele foi aplaudido de pé pela própria torcida: um consolo que ele não quis ouvir.",
        `${T.torcida} se divide entre o orgulho pelo craque e a dor de mais uma decisão perdida.`,
      ],
      lead: [
        `Futebol nem sempre é justo. {player} marcou {golsExt:matchGoals} ${st.na} {daComp}, jogou a partida da vida e, ainda assim, viu {oOpp} comemorar no fim.`,
        `Ele fez tudo o que um jogador pode fazer numa decisão. Faltou o resto. ${T.o} perdeu para {oOpp} ${lostBy}, e {surname} deixou o gramado com os {golsExt:matchGoals} e nada nas mãos.`,
        `Era para ser a noite de {surname}. Foi, de certa forma: {golsExt:matchGoals} contra {oOpp}. Mas ${st.a} {daComp} terminou do lado errado, ${how ? `${how}, ` : ""}e o herói virou símbolo de uma derrota doída.`,
        `Tem derrota que dói mais. A ${T.de} contra {oOpp} dói em dobro: {surname} marcou {golsExt:matchGoals}, e mesmo assim não foi suficiente.`,
      ],
      body: [
        `O placar final, ${scoreline}, não conta a história inteira. {surname} marcou {golsExt:matchGoals}, chamou o jogo para si nos momentos mais difíceis e foi, de longe, o melhor em campo. Não bastou.`,
        pens
          ? `Depois do {score} no tempo normal, a decisão foi para os pênaltis. Ali, a sorte abandonou ${T.o}${c.vars.pens ? ": derrota por {pens}" : ""}. {surname} assistiu ao fim abraçado aos companheiros, sem conseguir olhar.`
          : extra
            ? `O jogo foi para a prorrogação, e as pernas pesaram. {oOpp} ${oppVerb(c, "encontrou", "encontraram")} o gol que faltava no tempo extra, e o esforço de {surname} ficou pelo caminho.`
            : `O gol que decidiu ${st.a} saiu do lado de lá. {surname} ainda chamou a bola, tentou de novo, mas o apito final chegou antes da reação.`,
        "Na saída de campo, a imagem que rodou o país: {surname} agachado no gramado, camisa no rosto, sendo consolado por um adversário. A torcida, que já tinha começado a deixar o estádio, voltou para aplaudir.",
        `A arquibancada ficou dividida. Uma parte aplaudiu de pé o camisa {shirt}, a outra só conseguia olhar para o placar. \"Orgulho dele, raiva do resto\", resumiu um torcedor na saída.`,
        `Do lado {doOpp}, o respeito foi unânime. O capitão adversário foi até {surname} no fim e trocou de camisa com ele: \"Ele merecia ganhar. Hoje não deu para ele\".`,
        role.defender
          ? "O mais cruel: {surname} joga de {pos}. Marcar {golsExt:matchGoals} numa decisão já é raro para um atacante; para um defensor, é coisa de uma vez na vida. E justamente nessa vez, não houve festa."
          : "{golsExt:matchGoals} numa decisão costumam valer uma taça. É o tipo de atuação que entra para a história, mas que a história, desta vez, vai contar como nota de rodapé de uma derrota.",
        "{surname} fechou {season} com {goalsText} em {appsText}. Os números são de destaque. A decisão perdida, porém, deve acompanhar o jogador por muito tempo.",
        role.veteran
          ? "Aos {age} anos, a pergunta ficou no ar: haverá outra chance? {surname} não respondeu. Saiu sem falar com a imprensa, abraçado à família."
          : role.young
            ? "Com {age} anos, {surname} tem tempo para outras decisões. Mas quem estava no vestiário diz que nunca viu um garoto chorar tanto."
            : "Aos {age} anos, {surname} ainda tem carreira para outras decisões. Mas esta, dizem os mais próximos, vai demorar a sair da cabeça.",
      ],
      quote: [
        "Gol não serve de nada quando a gente perde. Eu trocaria todos eles por uma vitória.",
        "Não tenho palavras. Demos tudo. Hoje não era para ser.",
        `Obrigado à torcida pelo carinho. Mas eu queria ter dado ${prizeWord} para eles, não aplauso.`,
        pens ? "Disputa de pênaltis é cruel. A gente fez o jogo que tinha que fazer, e perdeu na loteria." : "Fiz minha parte, mas futebol é coletivo. A gente perdeu junto, e vai levantar junto.",
        "Vou rever esse jogo mil vezes e vou sentir a mesma coisa. Isso vai doer por muito tempo.",
        "Ano que vem a gente volta. Essa dor vai virar combustível, prometo.",
      ],
      voices: [
        { who: T.coach, text: "Ele fez um jogo perfeito. Se alguém tem que se culpar, sou eu. Não ele." },
        { who: "Capitão {doOpp}", text: "Troquei camisa com ele. Ele merecia ganhar. É um craque, e hoje foi injusto com ele." },
        { who: "Pai de {surname}", text: "Eu disse para ele: filho, você fez tudo. Mas ele não quer ouvir isso agora. Vai passar." },
        { who: `Torcedor símbolo ${T.de}`, text: "Eu chorei pela derrota e aplaudi o menino. Nunca tinha feito as duas coisas no mesmo jogo." },
      ],
      fans: {
        home: [
          "ele fez {golsExt:matchGoals} e a gente perdeu. alguém me explica",
          "não é culpa dele, é culpa do resto do time",
          `obrigado {surname}, você merecia ${prizeWord} mais que qualquer um`,
          "essa foto dele no gramado vai me assombrar",
          "fez tudo sozinho e o time não acompanhou",
          "orgulho e raiva ao mesmo tempo, que sentimento horrível",
          "aplaudi chorando, nunca fiz isso na vida",
          "se tivesse mais um igual a ele a gente era campeão",
          pens ? "{golsExt:matchGoals} no jogo e a gente perde nos pênaltis, futebol é cruel" : "{golsExt:matchGoals} numa decisão e voltamos pra casa sem nada",
          "renova com ele e contrata o resto do time novo",
        ],
        away: [
          "fez {golsExt:matchGoals} e chorou, que delícia kkkk",
          st.final ? "craque deles, taça nossa" : "craque deles, vaga nossa",
          "pode fazer quantos quiser, quem levou fomos nós",
          "respeito o cara, mas hoje o futebol foi nosso",
          "ele jogou bem, o time deles que é fraco",
          "chorou no gramado e a gente cantando, perfeito",
          "o placar não liga pra artilheiro",
        ],
      },
      takes: {
        hype: [
          `Gente, que atuação! {golsExt:matchGoals} numa decisão! Se ${T.o} tivesse mais um jogador com a metade da coragem dele, ${prizeWord} estava aqui!`,
          "Eu nunca vi um jogador fazer tanto e sair com tão pouco. Ele merecia uma estátua, mesmo na derrota!",
          "O torcedor sabe reconhecer. Ouvir aplauso depois de uma derrota dessas é para poucos. {surname} é gigante.",
        ],
        corneta: [
          "Vai ser herói da derrota? Decisão é para ganhar. Fez {golsExt:matchGoals}, beleza, mas o time perdeu e acabou.",
          "Bonito, emocionante, mas ninguém lembra de vice. Daqui a cinco anos, só vão lembrar de quem levantou a taça.",
          pens ? "Na hora da disputa ele estava abraçado lá atrás. Craque de verdade bate o primeiro." : "Fez gols mas também perdeu uma chance clara no fim. Craque não perdoa quando a taça está em jogo.",
        ],
        analysis: [
          `O problema ${T.de} não foi o ataque, foi a defesa. Marcar {golsExt:matchGoals} numa decisão e não vencer é sinal de desequilíbrio claro entre os setores.`,
          "{surname} foi o único a jogar em nível de decisão. O sistema ficou dependente dele e, quando o adversário fechou os espaços no fim, faltou plano B.",
          "O adversário soube sofrer: aceitou os gols dele, manteve o plano e explorou as costas da defesa no momento certo. Às vezes vence quem erra menos, não quem brilha mais.",
        ],
      },
      poll: [
        { question: "{surname} foi o melhor em campo mesmo na derrota?", yes: "Foi", no: "Não", yesShare: 81 },
        { question: "A derrota foi culpa da defesa?", yes: "Foi", no: "Foi de todos", yesShare: 63 },
        { question: "Você aplaudiria {surname} depois de perder uma decisão?", yes: "Aplaudiria", no: "Não dá", yesShare: 72 },
      ],
      radio: [
        "Ele fez a parte dele, ouvinte. Fez muito mais que a parte dele.",
        "Que tristeza, meu Deus. O melhor em campo sai sem nada nas mãos.",
        "Olha a imagem, olha {surname} no gramado. Isso é futebol, que às vezes é cruel.",
        `Placar final, ${scoreline}. ${pens ? "Nos pênaltis, a sorte não quis." : "E o artilheiro da noite chorando no gramado."}`,
      ],
      chat: [
        "não tô bem",
        "ele fez {golsExt:matchGoals}. {golsExt:matchGoals}. e a gente perde",
        "o resto do time tem que pedir desculpa pra ele",
        "aplaudi chorando no estádio, nunca mais",
        "alguém mais desligou o celular depois do jogo?",
        "não culpo ele em nada, vou defender até o fim",
        "a foto dele no gramado tá em todo lugar, que dor",
        "ano que vem a gente volta, ele disse. eu acredito",
        "vou dormir e fingir que esse jogo não existiu",
      ],
      notifications: [
        "Mãe: \"filho, estamos orgulhosos. Liga quando conseguir\"",
        `${T.national ? "Seleção" : "{club}"} publicou: "Obrigado, {surname}. A gente volta mais forte"`,
        "Capitão {doOpp} começou a seguir você",
        "Você foi marcado em milhares de mensagens de apoio",
        "Empresário: \"Não lê nada hoje. Descansa. A gente conversa amanhã\"",
      ],
      hashtags: ["Obrigado{surname}", st.final ? "HeróiSemTaça" : "HeróiSemVaga", T.tag, "OrgulhoEDor", "AGenteVolta", "NãoFoiSuficiente"],
      tv: [
        `Noite amarga: {player} marcou {golsExt:matchGoals} ${st.na}, mas ${T.o} perdeu para {oOpp} ${lostBy}.`,
        `A imagem da noite: {surname} no gramado, depois de fazer {golsExt:matchGoals} e ver {oOpp} ficar com ${prize}.`,
        `Futebol nem sempre é justo. O melhor em campo ${st.na} {daComp} saiu sem nada nas mãos.`,
      ],
      cover: [st.final ? "Herói sem taça" : "Herói sem vaga", "{surname}: a noite em que dar tudo não bastou", "Orgulho e dor"],
    };
  },

  // ───────────────────────── gol na prorrogação ─────────────────────────
  "extra-time-winner": (c) => {
    const T = sideOf(c);
    const st = stageOf(c);
    const role = roleOf(c);
    const minuteN = Number(c.vars.minuteN) || 0;
    const known = c.match?.source === "botao" && minuteN > 0;
    // O gol dele saiu mesmo na prorrogação? (no jogo derivado os minutos param no 90: aí vale a ficha)
    const et = known ? minuteN > 90 : true;
    const etMinute = et && minuteN > 90;
    const when = etMinute ? "{minute}" : "na prorrogação";
    const multi = (c.match?.playerGoals ?? 1) >= 2;
    return {
      kicker: ["NO TEMPO EXTRA", "FÔLEGO DE CAMPEÃO", "ALÉM DOS 90", "PRORROGAÇÃO É DELE"],
      title: et
        ? [
            `Na prorrogação, {surname}! ${T.o} derruba {oOpp}`,
            `Gol no tempo extra: {surname} decide ${st.a} {daComp}`,
            etMinute ? "Aos {minuteN} minutos, {surname} acaba com a resistência {doOpp}" : "Quando as pernas pesaram, {surname} decidiu",
            "Fôlego de campeão: {surname} marca na prorrogação e derruba {oOpp}",
            `${T.o} vai além dos 90, e {surname} resolve ${st.a}`,
            role.keeper ? "Goleiro-artilheiro! {surname} marca na prorrogação e vira lenda" : "No último fôlego, {surname} decide na prorrogação e faz história",
            "A perna pesou para todos, menos para {surname}",
            `Prorrogação de nervos, gol de {surname} e ${st.prize} para ${T.o}`,
            `{surname} não deixa ${st.a} chegar aos pênaltis`,
          ]
        : [
            `{surname} marca, ${T.o} sofre, e ${st.prize} só vem no tempo extra`,
            "Gol de {surname} e vitória no tempo extra contra {oOpp}",
            "Maratona contra {oOpp}: gol de {surname} e vitória na prorrogação",
            "Fôlego de campeão: {surname} marca e aguenta a prorrogação até o fim",
            `Além dos 90: gol de {surname} e vitória ${st.na}`,
            "Noite longa, final feliz: {surname} marca e comemora depois da prorrogação",
            "{surname} abre caminho e a prorrogação faz o resto contra {oOpp}",
            `Prorrogação de nervos, gol de {surname} e ${st.prize} no bolso`,
          ],
      shout: et ? ["NO TEMPO EXTRA!", "ALÉM DOS 90!", "FÔLEGO DE AÇO!", "AINDA DEU TEMPO!", role.keeper ? "GOLEIRO DECIDE!" : "PULMÃO DE OURO!"] : ["DEU NO TEMPO EXTRA!", "MARATONA DE GLÓRIA!", "FÔLEGO DE AÇO!", "SOFREU, MAS LEVOU!", "PULMÃO DE OURO!"],
      subtitle: et
        ? [
            `{player} marcou ${when}, e ${T.o} venceu {oOpp} sem precisar de pênaltis.`,
            `Depois de noventa minutos sem vencedor, o camisa {shirt} achou o gol que valeu ${st.prizeComp}.`,
            "Com o estádio exausto e os dois times no limite, ele foi o único que ainda tinha perna para decidir.",
            `Placar final: ${T.t} {score} {opp}, com o gol de {surname} no tempo extra.`,
          ]
        : [
            "{player} marcou no tempo normal, e a vitória só veio depois de mais trinta minutos de sofrimento.",
            `O camisa {shirt} deixou o dele, e ${T.o} só confirmou ${st.prizeComp} no tempo extra.`,
            "Uma decisão que pareceu durar uma semana, com o gol dele no meio do caminho.",
            `Placar final: ${T.t} {score} {opp}, depois da prorrogação.`,
          ],
      lead: et
        ? [
            `As pernas já não respondiam, o estádio já pensava nos pênaltis. Foi aí que {player} apareceu: gol ${when}, e ${T.o} venceu {oOpp} ${st.na} {daComp}.`,
            `${st.a} {daComp} foi para a prorrogação, e a prorrogação foi de {surname}. O gol dele ${etMinute ? "{minute}" : "no tempo extra"} decidiu tudo.`,
            "Tem jogador que some quando o cansaço chega. {surname} faz o contrário: quando todo mundo pede água, ele pede a bola.",
            `Noventa minutos não bastaram para separar ${T.o} e {oOpp}. Bastou {surname}: ${multi ? "depois de já ter marcado no jogo, ele" : "ele"} fez o gol que valeu ${st.prize}.`,
          ]
        : [
            `{player} fez o gol ${T.de} contra {oOpp}, e a decisão ainda precisou de mais trinta minutos. Na prorrogação, ${T.o} confirmou ${st.prize}.`,
            `${st.a} {daComp} foi longa, e {surname} esteve no centro dela: marcou no tempo normal e aguentou até o fim de uma prorrogação dramática.`,
            "Noite longa para o coração da torcida, mas com final feliz. O gol de {surname} abriu caminho, e a vitória veio no tempo extra.",
            `Não foi um jogo, foi uma maratona. {surname} marcou, ${T.o} sofreu, e no fim da prorrogação a festa foi de quem tinha mais fôlego.`,
          ],
      body: [
        et
          ? `O relógio já passava dos noventa e o empate parecia levar ${st.a} aos pênaltis. {surname} recebeu, olhou rapidamente e finalizou${etMinute ? " {minute}" : " sem chance para o goleiro"}. O estádio, que já não tinha voz, achou mais um grito em algum lugar.`
          : "O gol dele saiu ainda no tempo normal, mas a decisão não acabou ali. O empate levou o jogo para mais trinta minutos, e o estádio precisou de um fôlego que já não tinha.",
        "Na prorrogação, o jogo virou outra coisa. Cãibras, substituições, jogadores no chão pedindo atendimento. Os técnicos gritavam à beira do campo, e os dois times pareciam se arrastar.",
        et
          ? "Na comemoração, {surname} não conseguiu correr: caiu de joelhos perto da bandeira de escanteio e foi soterrado pelos companheiros. O departamento médico contou depois que ele estava com cãibra nas duas pernas."
          : "No apito final, {surname} desabou no gramado. Não de tristeza: de cansaço e de alívio. O gol dele tinha sido o primeiro capítulo de uma história que só acabou na prorrogação.",
        "A preparação física recebeu os créditos nos bastidores. Um auxiliar revelou que {surname} fazia treinos extras de resistência ao fim de cada semana. \"Ele dizia que decisão se ganha no fim\", contou.",
        `Do lado {doOpp}, a frustração foi grande. O técnico adversário lamentou: \"A gente aguentou o jogo todo e perdeu na prorrogação. É o tipo de derrota que dói mais\".`,
        "{surname} fechou {season} com {goalsText} e {assistsText} em {appsText}. Mas é o gol da prorrogação que vai estar no topo de qualquer lista dele.",
        role.veteran
          ? "Aos {age} anos, {surname} ainda tinha perna quando os mais novos já não tinham. Alguém no vestiário brincou que ele vai continuar jogando prorrogação até os cinquenta."
          : role.young
            ? "Com {age} anos, {surname} mostrou fôlego de garoto e cabeça de veterano. Na prorrogação, isso faz toda a diferença."
            : "No auge físico, aos {age} anos, {surname} tinha justamente o que faltou aos outros na prorrogação: perna e cabeça fresca.",
      ],
      quote: [
        "Eu não sentia mais as pernas. Mas quando a bola chegou, o corpo respondeu. Não sei explicar.",
        "Prorrogação é coração. Quem tem mais vontade ganha. Hoje a gente tinha mais.",
        "Eu treino resistência todo dia pensando num momento desses. Hoje valeu cada gota de suor.",
        et ? "Quando fiz o gol, só pensei: não vai ter pênalti. Que alívio." : "Fiz o meu e depois foi só sofrer junto com a torcida. Que alívio no fim.",
        "Minha família estava no estádio. Quero ver eles agora, não consigo nem andar direito.",
        "Esse gol é de todo mundo que aguentou até o fim. Ninguém desistiu.",
      ],
      voices: [
        { who: T.coach, text: "Eu ia tirar ele no fim do tempo normal. Ainda bem que não tirei." },
        { who: "Preparador físico", text: "Ele fez trabalho extra a temporada inteira. Hoje o corpo dele pagou de volta." },
        { who: "Pai de {surname}", text: "Eu já estava pensando nos pênaltis e rezando. Aí ele apareceu. Esse menino me mata do coração." },
        { who: "Volante {doOpp}", text: "A gente estava no limite. Ele também, mas achou uma bola. Mérito dele." },
      ],
      fans: {
        home: [
          et ? "gol na prorrogação, coração no chão, festa no céu" : "sofri cento e vinte minutos e valeu cada um",
          "esse cara tem dois pulmões e meio",
          "eu já tinha roído todas as unhas e as do vizinho",
          et ? "já tava me preparando pros pênaltis, ele me poupou disso" : "o gol dele segurou a gente vivo até o fim",
          "gritei tanto que acordei o bairro",
          "{surname} jogou a prorrogação inteira com cãibra e ainda decidiu",
          "resistência de maratonista, faro de artilheiro",
          "nunca vou esquecer essa prorrogação",
          "fôlego de campeão é isso aí",
        ],
        away: [
          "a gente aguentou o jogo todo pra perder no fim, que raiva",
          "zagueiro nosso dormiu na prorrogação",
          "mais dois minutos e era pênalti, maldição",
          "cansaço explica, não foi mérito",
          "perder na prorrogação é pior que perder no tempo normal",
          "futebol é injusto demais",
        ],
      },
      takes: {
        hype: [
          "Isso é jogador de decisão, de verdade! Quando todo mundo está morto, ele aparece. Prorrogação é teste de caráter, e ele passou com louvor!",
          et ? "Gol na prorrogação em decisão, gente! É o gol que mais vale no futebol, porque acontece quando ninguém mais aguenta!" : "Marcou e aguentou a prorrogação inteira em alto nível! Esse rapaz é um atleta completo!",
          "A preparação física dele é um exemplo. Repara que ele estava inteiro quando os outros pediam substituição!",
        ],
        corneta: [
          "Calma, foi no tempo extra porque o time não resolveu nos noventa. Se jogasse o que sabe, não precisava de prorrogação.",
          "O adversário estava morto, qualquer um fazia aquele gol. Vamos parar de transformar cansaço alheio em heroísmo.",
          "Bonito, mas ele passou boa parte do tempo normal sumido. Gol no fim não apaga noventa minutos de jogo apagado.",
        ],
        analysis: [
          "Na prorrogação, os espaços aparecem porque os times perdem compactação. {surname} soube explorar isso, atacando o espaço entre zaga e meio que antes não existia.",
          "O dado físico é impressionante: ele manteve a intensidade de sprints até o fim. Isso é resultado de preparação, não de sorte.",
          "Repare que o técnico manteve {surname} em campo quando muitos pediam a troca. Leitura correta: em prorrogação, quem tem perna e frieza vale ouro.",
        ],
      },
      poll: [
        { question: "Foi o gol mais importante da carreira de {surname}?", yes: "Foi", no: "Ainda vem mais", yesShare: 64 },
        { question: "Você preferia que a decisão fosse para os pênaltis?", yes: "Preferia", no: "Nunca", yesShare: 12 },
        { question: "{surname} é o jogador mais preparado fisicamente do elenco?", yes: "É", no: "Não", yesShare: 69 },
      ],
      radio: et
        ? [
            "Na prorrogação! Na prorrogação, ouvinte! Quando ninguém mais acreditava!",
            "Ele não tem mais perna, mas tem coração! E o coração decidiu!",
            "Pode cancelar os pênaltis! Pode cancelar que {surname} resolveu!",
            `Acabou! ${T.o} vence no tempo extra, e o nome da noite é {player}!`,
          ]
        : [
            "Que jogo, ouvinte, que maratona! E o gol de {surname} lá atrás valendo ouro agora!",
            "Prorrogação de sofrimento, mas a festa chegou!",
            "Fôlego, fôlego, fôlego! Ninguém desistiu, e {surname} foi o símbolo disso!",
            `Acabou! ${T.o} vence depois da prorrogação, e o nome da noite é {player}!`,
          ],
      chat: [
        "NA PRORROGAÇÃOOOOOOO",
        "eu já tava com o terço na mão pros pênaltis",
        "esse cara jogou com cãibra, alguém viu",
        "fiquei duas horas sem respirar, alguém confirma",
        "zero unhas sobrando aqui",
        et ? "ele poupou a gente dos pênaltis, deus abençoe" : "o gol dele segurou a gente até a prorrogação, monstro",
        "alguém tem o vídeo da comemoração de joelho?",
        "o preparador físico merece aumento",
        "vou dormir até segunda depois dessa",
      ],
      notifications: [
        `${T.national ? "Seleção" : "{club}"} publicou: "Fôlego de campeão"`,
        "Mãe: \"meu coração não aguenta mais prorrogação, filho\"",
        "Preparador físico: \"Valeu cada treino extra\"",
        "Você foi marcado em um vídeo do gol na prorrogação",
        "Empresário: \"Gol de prorrogação em decisão ninguém esquece. Nem o mercado\"",
      ],
      hashtags: ["NaProrrogação", "FôlegoDeCampeão", T.tag, "{surname}", "AlémDos90", "TempoExtra"],
      tv: et
        ? [
            `Decisão no tempo extra! {player} marcou ${when}, e ${T.o} ficou com ${st.prize} sem precisar de pênaltis.`,
            "Com as pernas pesando, {surname} achou forças para decidir. Veja o gol da prorrogação contra {oOpp}.",
            `${st.a} {daComp} foi longa, mas teve um herói: {surname}, autor do gol no tempo extra.`,
          ]
        : [
            `Decisão na prorrogação! Com gol de {player}, ${T.o} venceu {oOpp} e ficou com ${st.prize}.`,
            "Uma maratona de nervos: veja como {surname} e companhia aguentaram até o fim da prorrogação.",
            `${st.a} {daComp} foi longa, e teve o gol de {surname} no meio do caminho.`,
          ],
      cover: ["Fôlego de campeão", "{surname} e a noite que não acabava", et ? "O gol que cancelou os pênaltis" : st.final ? "A maratona da taça" : "A maratona da classificação"],
    };
  },

  // ───────────────────────── o garçom da decisão ─────────────────────────
  "final-assist-king": (c) => {
    const T = sideOf(c);
    const st = stageOf(c);
    const role = roleOf(c);
    const scored = (c.match?.playerGoals ?? 0) > 0;
    return {
      kicker: ["O GARÇOM", "MAESTRO DA DECISÃO", "SERVIÇO DE PRIMEIRA", "PASSE DE CAMPEÃO"],
      title: [
        `Garçom ${st.final ? "da final" : "da decisão"}: {surname} serve {extf:matchAssists} vezes e ${T.o} vence`,
        `{surname} serve, ${T.o} vence: {assist:matchAssists} ${st.na}`,
        "O maestro da decisão: {surname} rege a vitória sobre {oOpp}",
        "Bandeja de ouro: {surname} desmonta {oOpp} com passes",
        scored ? `{matchGoals} e {assist:matchAssists}: {surname} faz tudo ${st.na}` : `{surname} não precisou marcar para ser o dono ${st.da}`,
        `{ext:matchAssists} passes, {ext:matchAssists} gols: ${st.a} desenhada por {surname}`,
        role.keeper ? "Goleiro garçom: {surname} dá {extf:matchAssists} assistências e vira o herói improvável" : role.defender ? "{pos} com alma de camisa 10: {surname} serve {extf:matchAssists} vezes na decisão" : "Quem disse que herói precisa marcar? {surname} decide com {assist:matchAssists}",
        `{surname} entrega de bandeja, e ${T.o} fica com ${st.prize}`,
        "Passe de mestre: {surname} serve os companheiros e derruba {oOpp}",
      ],
      shout: ["GARÇOM!", "SERVIÇO À LA CARTE!", "MAESTRO!", "DE BANDEJA!", "PASSE DE OURO!", role.keeper ? "GOLEIRO GARÇOM!" : "VISÃO DE JOGO!"],
      subtitle: [
        `O camisa {shirt} deu {extf:matchAssists} assistências contra {oOpp} e foi o cérebro ${st.da} {daComp}.`,
        scored ? "Além dos passes, ele ainda deixou o dele: uma noite completa de quem não sabe jogar pouco." : "Sem balançar a rede, ele foi o nome do jogo: cada gol importante passou pelos pés dele.",
        "Os companheiros fizeram os gols, mas fizeram questão de correr para abraçar o garçom.",
        `Placar final: ${T.t} {score} {opp}. Por trás do placar, os passes de {surname}.`,
      ],
      lead: [
        `Nem todo herói faz gol. {player} deu {extf:matchAssists} assistências ${st.na} {daComp}, e ${T.o} ficou com ${st.prize}: a marca dele está em cada lance decisivo.`,
        `Contra {oOpp}, {surname} jogou de garçom: serviu, ofereceu, entregou. Foram {assist:matchAssists}, e ${T.o} venceu por {score}.`,
        "Os gols ficaram com os companheiros, mas o estádio inteiro sabia quem tinha desenhado a vitória. {player} foi o maestro da decisão.",
        `${st.a} {daComp} teve um regente: {surname}. Com {extf:matchAssists} assistências, ele transformou o jogo num concerto ${T.de}.`,
      ],
      body: [
        "O primeiro passe foi de quem enxerga o que ninguém enxerga: entre dois zagueiros, no tempo exato da corrida do companheiro. O segundo foi de pura paciência, esperando a jogada se abrir antes de entregar.",
        "Nos lances de gol, os companheiros correram para a torcida, mas voltaram para abraçar {surname}. O artilheiro da noite chegou a apontar para ele na comemoração, como quem diz de quem era o mérito.",
        scored
          ? "E ele ainda deixou o dele. Com {matchGoals} além das assistências, {surname} teve participação direta em quase tudo o que deu certo na noite."
          : "Ele não fez gol, e nem precisou. Os números de participação contam outra história: quase todo ataque perigoso passou pelos pés dele.",
        role.keeper
          ? "O mais impressionante: {surname} é goleiro. As {extf:matchAssists} assistências saíram de reposições longas que encontraram atacantes em velocidade. A comissão técnica admitiu que o lance era treinado, mas nunca tinha saído assim numa decisão."
          : role.defender
            ? "O detalhe que chamou atenção: {surname} joga de {pos}. As assistências saíram de cruzamentos e lançamentos de quem tem visão de meia, mas mora na defesa."
            : "É o tipo de atuação que não aparece nos melhores momentos com o destaque que merece, mas que qualquer técnico assistiria de novo para estudar.",
        `Do lado {doOpp}, a explicação para a derrota tinha nome. \"Ele achou passes que a gente nem sabia que existiam\", admitiu um zagueiro adversário.`,
        "{surname} fechou {season} com {assistsText} e {goalsText} em {appsText}. Números de garçom de luxo, coroados na noite em que mais importava.",
        role.veteran
          ? "Aos {age} anos, {surname} compensa a velocidade que já não tem com a visão que nunca perdeu. Foi uma aula de futebol para os mais novos."
          : role.young
            ? "Com {age} anos, {surname} joga como veterano: cabeça erguida, passe no tempo certo, sem afobação. Os mais velhos do elenco já falam dele como líder."
            : "Aos {age} anos, {surname} parece ter chegado ao ponto em que o jogo fica mais lento para ele do que para os outros. Em decisão, isso vale ouro.",
      ],
      quote: [
        "Gol é bom, mas um passe certo na hora certa me dá a mesma alegria. Às vezes mais.",
        "Eu vi o movimento dele antes de ele correr. A gente treina isso a semana inteira.",
        st.final ? "Não importa quem faz o gol. Importa a taça. E a taça está aqui." : "Não importa quem faz o gol. Importa passar de fase. E a gente passou.",
        scored ? "Fiz o meu e ainda ajudei os companheiros. Noite perfeita, não tem o que pedir." : "Não fiz gol, mas saio daqui com a sensação de ter feito três.",
        "Meu primeiro técnico dizia: o melhor passe é aquele que o companheiro nem precisa pensar. Hoje deu certo {extf:matchAssists} vezes.",
        "Os gols foram deles, a festa é de todo mundo. Eu só coloquei a bola onde precisava.",
      ],
      voices: [
        { who: T.coach, text: "Ele enxerga o jogo um segundo antes dos outros. Numa decisão, um segundo é uma eternidade." },
        { who: "Companheiro de ataque", text: "Eu só tive que empurrar. Quando ele levanta a cabeça, a gente já sabe que vai chegar redondo." },
        { who: "Pai de {surname}", text: "Desde pequeno ele preferia dar o gol do que fazer. Eu brigava com ele. Hoje eu entendo." },
        { who: "Zagueiro {doOpp}", text: "A gente marcou bem a área, mas ele achou passes que ninguém esperava. Difícil de parar." },
      ],
      fans: {
        home: [
          "garçom de luxo, serviço cinco estrelas",
          "{surname} jogou de terno e gravata hoje",
          "não fez gol e foi o melhor em campo, isso é craque",
          "aquele passe entre os zagueiros eu vou rever até o ano que vem",
          "o atacante só empurrou, o gol é do {surname}",
          "maestro, gênio, artista",
          "quem não entende de futebol olha só os gols, a gente olha os passes",
          "{extf:matchAssists} assistências numa decisão, respeita",
          "esse cara joga xadrez enquanto os outros jogam damas",
        ],
        away: [
          "deixaram ele pensar e deu nisso",
          "nosso volante ficou só olhando",
          "o atacante deles é que fez os gols, não exagera",
          "passe é passe, quero ver fazer gol",
          "nossa marcação foi um desastre, não foi mérito dele",
          "ele vai ser superestimado por causa de um jogo",
        ],
      },
      takes: {
        hype: [
          "Esse é o futebol que eu gosto! Um maestro! Ele não fez gol, mas todo mundo no estádio sabia de quem era a vitória!",
          "{extf:matchAssists} assistências numa decisão, gente! Isso é jogador que pensa o jogo, que enxerga o que ninguém enxerga!",
          "Garçom de luxo! O atacante só teve que empurrar. Isso é inteligência, é visão, é futebol de verdade!",
        ],
        corneta: [
          "Assistência é bonito, mas quem fez o gol foi o atacante. Vamos dar o mérito a quem colocou a bola na rede.",
          scored ? "Fez gol, deu passes, ótimo. Mas também perdeu bola perigosa no primeiro tempo. Ninguém fala disso." : role.keeper || role.defender ? "Bonito, mas {pos} tem que pensar primeiro em defender. Se o adversário encaixa um contra-ataque numa dessas subidas, a história era outra." : "Numa decisão, {pos} que não finaliza fica devendo. Teve chance de bater e preferiu tocar.",
          "Um dos passes foi meio sem querer, a bola desviou. Vamos com calma no endeusamento.",
        ],
        analysis: [
          "O que diferencia {surname} é o timing. Ele não passa quando o companheiro está livre: passa um instante antes, quando o espaço ainda vai se abrir.",
          "Repare na posição do corpo antes do passe: ele engana a marcação olhando para um lado e tocando para o outro. É técnica refinada.",
          `Taticamente, {oOpp} ${oppVerb(c, "marcou", "marcaram")} a área e ${oppVerb(c, "esqueceu", "esqueceram")} da origem das jogadas. Contra um jogador com essa visão, marcar a área não basta.`,
        ],
      },
      poll: [
        { question: "{surname} foi o melhor em campo mesmo sem ser o artilheiro do jogo?", yes: "Foi", no: "Não", yesShare: 79 },
        { question: "Assistência em decisão vale tanto quanto gol?", yes: "Vale", no: "Gol vale mais", yesShare: 55 },
        { question: `{surname} é o jogador mais inteligente ${T.de}?`, yes: "É", no: "Não", yesShare: 67 },
      ],
      radio: [
        "Que passe, ouvinte! Que passe! Ele colocou a bola no endereço certo!",
        "O gol é do companheiro, mas a assinatura é de {surname}!",
        "De novo ele! Levantou a cabeça e serviu de bandeja!",
        "É o garçom da noite! Serviço à la carte!",
      ],
      chat: [
        "que passe meu deus que passe",
        "o atacante devia dividir o bicho com ele",
        "eu fico mais feliz com assistência dele do que com gol de outro",
        "alguém faz o vídeo só dos passes dele, por favor",
        "maestro ou garçom? os dois",
        scored ? "e ainda fez gol, o cara tá de brincadeira" : "não fez gol e foi o melhor, isso é craque",
        T.national ? "{surname} capitão da seleção já" : "{surname} pra seleção agora",
        "o passe entre os zagueiros foi coisa de cinema",
        "esse cara pensa mais rápido que o goleiro deles",
      ],
      notifications: [
        `${T.national ? "Seleção" : "{club}"} publicou: "Serviço de primeira"`,
        "Companheiro de ataque: \"o gol é teu, irmão, eu só empurrei\"",
        "Pai: \"Sempre falei que você passava demais. Retiro o que disse\"",
        "Você foi marcado em um vídeo com as assistências da noite",
        "Empresário: \"Visão de jogo assim vale ouro no mercado\"",
      ],
      hashtags: ["Garçom", "MaestroDaDecisão", T.tag, "{surname}", "DeBandeja", "PasseDeOuro"],
      tv: [
        `Herói sem precisar de gol: {player} deu {extf:matchAssists} assistências e ${T.o} venceu {oOpp} ${st.na}.`,
        "Veja os passes de {surname}, o maestro que desenhou a vitória contra {oOpp}.",
        `O gol foi dos companheiros, mas a decisão teve a assinatura de {surname}: {assist:matchAssists} e ${st.prize}.`,
      ],
      cover: ["O garçom da decisão", "{surname}: o herói que não precisou marcar", "A arte do passe de campeão"],
    };
  },
};

export default book;
