import type { CopyCtx } from "../context";
import type { CopyBook } from "../types";

/**
 * Seleção: a Copa do Mundo (a produção absurda, o título, o apagão do craque), a taça
 * continental, o gol contra o país onde ele foi formado e o grande clássico de seleções.
 * O adversário é sempre uma seleção: use {oOpp}/{doOpp}/{contraOpp} (o artigo muda) e
 * nunca ponha {oOpp} ou {oCountry} como sujeito de verbo ("os Estados Unidos caiu").
 */

const WORDS = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez"];
const word = (value: number) => WORDS[value] ?? String(value);
const count = (value: number, one: string, many: string) => `${value} ${value === 1 ? one : many}`;

/** "na final", "nas quartas de final"... a partir do {stage} do jogo (sempre mata-mata de seleção). */
function inStage(stage: string) {
  const s = stage.toLocaleLowerCase("pt-BR");
  if (s.startsWith("final")) return "na final";
  if (s.includes("semi")) return "na semifinal";
  if (s.includes("quartas")) return "nas quartas de final";
  if (s.includes("oitavas")) return "nas oitavas de final";
  if (s.includes("16 avos")) return "nos 16 avos de final";
  if (s.includes("playoff")) return "na repescagem";
  return "no mata-mata";
}

/** Até onde a seleção foi na Copa, pelo rótulo do histórico ("CAMPEÃO", "Vice", "Quartas"...). */
function runTo(label: string) {
  const s = label.toLocaleLowerCase("pt-BR");
  if (s.startsWith("campe")) return "ao título";
  if (s.startsWith("vice")) return "à final";
  if (s.includes("semi")) return "à semifinal";
  if (s.includes("quartas")) return "às quartas de final";
  if (s.includes("oitavas")) return "às oitavas de final";
  if (s.includes("16 avos")) return "aos 16 avos de final";
  return "";
}

/** "caiu nas quartas de final", "perdeu a final"... (sem sujeito: "a seleção caiu..."). */
function fellAt(label: string) {
  const s = label.toLocaleLowerCase("pt-BR");
  if (s.startsWith("vice")) return "perdeu a final";
  if (s.includes("semi")) return "caiu na semifinal";
  if (s.includes("quartas")) return "caiu nas quartas de final";
  if (s.includes("oitavas")) return "caiu nas oitavas de final";
  if (s.includes("16 avos")) return "caiu nos 16 avos de final";
  if (s.includes("grupo")) return "caiu na fase de grupos";
  return "ficou pelo caminho";
}

/** Onde a seleção caiu ("nas quartas de final"), para a corneta da Copa. */
function outAt(label: string) {
  const s = label.toLocaleLowerCase("pt-BR");
  if (s.includes("semi")) return "na semifinal";
  if (s.includes("quartas")) return "nas quartas de final";
  if (s.includes("oitavas")) return "nas oitavas de final";
  if (s.includes("16 avos")) return "nos 16 avos de final";
  if (s.includes("grupo")) return "na fase de grupos";
  return "antes da final";
}

/** Os fatos do jogo em foco, com pênaltis separados do empate (no mata-mata real, pênalti não é empate). */
function outcome(c: CopyCtx) {
  const m = c.match;
  const pens = Boolean(c.vars.pens);
  const won = m ? m.won : true;
  const draw = m ? m.draw && !pens : false;
  return {
    m,
    pens,
    won,
    draw,
    lost: Boolean(m) && !won && !draw,
    extra: m?.decision === "extra-time",
    motm: Boolean(m?.manOfTheMatch),
    goals: m?.playerGoals ?? 0,
    assists: m?.playerAssists ?? 0,
    final: m ? /^final/i.test(m.stage) : false,
    phase: m ? inStage(m.stage) : "",
  };
}

const book: CopyBook = {
  "world-cup-decisive": (c) => {
    const n = c.seed.n;
    const g = n.wcGoals ?? 0;
    const a = n.wcAssists ?? 0;
    const games = n.wcGames ?? 0;
    const total = g + a;
    const champ = (n.wcChampion ?? 0) === 1;
    const label = c.seed.t.stageLabel ?? "";
    const vice = /^vice/i.test(label);
    const reached = runTo(label);
    const fell = fellAt(label);
    const r = outcome(c);
    const m = r.m;
    const keeper = c.seed.player.position === "GOL";
    const young = c.seed.player.age <= 25;
    const perGame = games > 0 && total > games;
    const numbers = g > 0 && a > 0 ? "{gols:wcGoals} e {assist:wcAssists}" : g > 0 ? "{gols:wcGoals}" : "{assist:wcAssists}";
    const ko = c.seed.matches;
    const koGoals = ko.reduce((sum, match) => sum + match.playerGoals, 0);
    const koLine = ko.length >= 2 && koGoals >= 2 ? `Só nos ${word(ko.length)} últimos jogos de mata-mata, foram ${count(koGoals, "gol", "gols")} dele.` : "";
    const didLast = r.goals >= 2 ? "marcou {matchGoalsExt}" : r.goals === 1 ? "balançou a rede {minute}" : r.assists >= 2 ? "deu {matchAssists}" : r.assists === 1 ? "serviu um companheiro para marcar" : "passou o jogo marcado de perto";
    const lastResult = r.won
      ? r.final ? (r.pens ? "e o título veio por {pens}" : "e a seleção {doCountry} levantou a taça") : r.pens ? "e a vaga veio por {pens}" : "e a seleção {doCountry} venceu por {score}"
      : r.lost ? (r.pens ? "mas a seleção {doCountry} perdeu por {pens}" : "mas a seleção {doCountry} perdeu por {score}") : "num jogo que terminou {score}";
    const lastGame = m ? `Contra {oOpp}, ${r.phase}, {surname} ${didLast}, ${lastResult}.` : "";
    return {
      kicker: ["A COPA DELE", "PRODUÇÃO DE CRAQUE", "NÚMEROS DE LENDA", champ ? "CAMPEÃO E PROTAGONISTA" : "GIGANTE NA QUEDA"],
      title: [
        `${total} participações em gol: a Copa do Mundo teve dono, e foi {surname}`,
        `${numbers} em {jogos:wcGames}: {surname} carrega a seleção {doCountry}`,
        champ ? "Copa de gala: {surname} decide e leva a seleção {doCountry} ao título" : vice ? "Faltou só a taça: {surname} sai da Copa como o nome do torneio" : "Mesmo com a queda, {surname} sai da Copa como o nome do torneio",
        "Gol, passe e decisão: a Copa do Mundo de {surname} em números",
        "{surname} joga a Copa da vida e entra para a história {doCountry}",
        m
          ? r.final && r.won ? "Na final contra {oOpp}, {surname} fecha a Copa com chave de ouro" : r.lost ? "{surname} brilhou na Copa inteira, mas a seleção parou diante {doOpp}" : "Contra {oOpp}, {surname} confirma: esta Copa tem a assinatura dele"
          : champ ? `Taça na mão e ${total} participações em gol: a Copa perfeita de {surname}` : "{surname} saiu da Copa maior do que entrou",
        perGame ? "Mais de uma participação em gol por jogo: {surname} assombra a Copa" : `{surname} participa de ${total} gols e vira o cara da Copa do Mundo`,
        keeper ? `Até o goleiro? {surname} participa de ${total} gols na Copa` : "{nick} da Copa: {surname} empilha números de lenda",
        "A Copa do Mundo de {season} tem um nome: {player}",
        g >= 3 && a >= 3 ? "Artilheiro e garçom: {surname} faz tudo pela seleção {doCountry} na Copa" : g >= a ? "Faro de gol na Copa: {surname} vira a arma número 1 da seleção {doCountry}" : "Garçom da Copa: {surname} serve a seleção {doCountry} jogo após jogo",
      ],
      shout: ["DONO DA COPA!", "MÁQUINA DE GOL!", "CARREGOU O PAÍS!", "O CARA DA COPA!", "NÚMEROS DE LENDA!", champ ? "COPA COM ASSINATURA!" : "SAIU GIGANTE!"],
      subtitle: [
        g > 0 && a > 0 ? `${numbers} em {jogos:wcGames}: o {pos} {doClub} participou de ${total} gols da seleção {doCountry} na Copa.` : `${numbers} em {jogos:wcGames}: o {pos} {doClub} foi o motor da seleção {doCountry} na Copa.`,
        champ ? "A campanha terminou com o título, e com ele no centro de quase tudo o que a seleção produziu." : `A seleção ${fell}, mas a Copa que ele jogou ninguém apaga.`,
        "Na mesa redonda, a discussão já não é se ele foi bem: é se foi o melhor jogador do torneio.",
        perGame ? "Média de mais de uma participação em gol por partida, coisa rara em Copa do Mundo." : "Números de quem chegou à Copa como esperança e saiu como referência.",
        m ? lastGame : "Gol, passe, pressão e bola parada: o repertório inteiro, mostrado na vitrine mais vista do planeta.",
      ],
      lead: [
        `Teve Copa do Mundo, e teve {player}. Em {jogos:wcGames}, o camisa {shirt} {doCountry} somou ${numbers} e virou assunto obrigatório do torneio.`,
        `Quando a seleção {doCountry} precisou, a bola passou pelos pés de {surname}. Foram ${total} participações em gol {naComp}, número de quem jogou o torneio um degrau acima de todo mundo.`,
        champ
          ? `O título tem muitos pais, mas um deles fez ${numbers} em {jogos:wcGames}: {player}, o nome da campanha.`
          : `A seleção {doCountry} ${fell}, mas saiu da Copa com uma certeza: poucos jogaram o torneio como {surname}.`,
        "Gol, assistência, bola parada, contra-ataque: {surname} esteve em tudo. A campanha {doCountry} passou, de um jeito ou de outro, pelos pés dele.",
        reached
          ? `A seleção {doCountry} chegou ${reached}, e {surname} foi o motor da caminhada: ${numbers} em {jogos:wcGames}.`
          : `Nem a eliminação precoce apagou o que {surname} fez: ${numbers} em {jogos:wcGames}, números de quem merecia ficar mais tempo no torneio.`,
      ],
      body: [
        `Os números impressionam: ${numbers} em {jogos:wcGames}${g > 0 && a > 0 ? `, ${total} participações diretas em gol` : ""}. ${perGame ? "Mais de uma por partida, média que costuma ser de candidato a melhor do torneio." : "Média de quem decide jogo grande, e não só goleada contra seleção pequena."} ${koLine}`,
        m
          ? `${lastGame} ${r.motm ? "Saiu de campo eleito o melhor da partida." : "Mesmo sem o troféu de melhor em campo, foi o nome mais citado depois do apito."}`
          : "A campanha não teve um jogo só para resumir: foi uma sequência de atuações em que ele apareceu sempre que a seleção travou.",
        "O técnico {doCountry} montou o time para ele: liberdade para flutuar entre as linhas, as bolas paradas e a missão de decidir. Funcionou como poucas vezes se viu numa Copa.",
        "Nos estúdios, a mesa redonda de domingo teve um assunto só: dá para comparar essa Copa com as grandes atuações individuais da história do torneio? Os mais empolgados já respondem que sim; os mais cautelosos pedem calma, mas não discutem os números.",
        "{oClub} acompanhou tudo de perto. O {pos} volta ao clube com status de estrela mundial, e o telefone do empresário não para de tocar desde o fim da Copa.",
        "A Copa coroou uma temporada que já era forte: {goalsText} e {assistsText} no ano. Mas é a camisa {doCountry} que vai ficar na memória de quem viu.",
        champ
          ? "E houve o final feliz: a taça. Para quem viu cada jogo, ficou claro que o título passou pelos pés dele, do primeiro ao último minuto da campanha."
          : vice
            ? "Faltou só o último degrau. A derrota na final dói, mas ninguém no vestiário culpa o camisa {shirt}: sem ele, a campanha provavelmente teria parado bem antes."
            : "A eliminação dói, e muito. Mas ninguém no vestiário aponta o dedo para o camisa {shirt}: sem ele, a campanha provavelmente teria parado bem antes.",
        c.seed.player.age <= 22
          ? "Aos {age} anos, ele ainda tem pela frente, em tese, mais duas ou três Copas. O país já começou a fazer as contas."
          : c.seed.player.age >= 33
            ? "Aos {age} anos, pode ter sido a última Copa. Se foi, foi a despedida que todo jogador pediria a Deus."
            : "Aos {age} anos, no auge físico e técnico, {surname} vai para o topo da lista de qualquer clube que procure um protagonista.",
      ],
      quote: [
        "Eu só pensava em ajudar. Se o gol era meu ou do companheiro, tanto fazia, desde que a bola entrasse.",
        champ ? "Números são bonitos, mas eu queria era a taça. Ainda bem que deu para ter os dois." : "Eu trocaria cada gol por mais um jogo nessa Copa. Os números não apagam a tristeza de voltar sem a taça.",
        "Desde moleque eu imaginava jogar uma Copa assim. Na imaginação eu fazia gol de bicicleta; na vida real foi melhor ainda.",
        "O mérito é do grupo. Eu só estava no lugar certo, várias vezes seguidas.",
        "A camisa {doCountry} pesa, mas também empurra. Senti isso em cada jogo.",
        "Melhor jogador da Copa? Deixo isso para vocês da imprensa. Eu quero é dormir uma semana inteira.",
      ],
      voices: [
        { who: "Técnico {doCountry}", text: "Eu dei a ele liberdade e ele me devolveu gols, passes e coragem. Treinador nenhum pode pedir mais do que isso." },
        m
          ? { who: "Zagueiro {doOpp}", text: r.won ? "A gente estudou ele a semana inteira. Não adiantou. Tem jogador que você só torce para ter um dia ruim." : "Conseguimos segurar no fim, mas foi o jogo mais difícil da minha vida. Ele não deixa você respirar." }
          : { who: "Capitão da seleção", text: "Todo time precisa de alguém que resolva. Nessa Copa, o nosso foi ele." },
        { who: "Comentarista da mesa redonda", text: perGame ? "Mais de uma participação em gol por jogo numa Copa do Mundo. Gente, isso não é fase, é patamar." : "Eu cobrei muito ele antes da Copa. Hoje eu engulo cada palavra, e com gosto." },
        { who: "Pai de {first}", text: "Eu assistia aos jogos dele no campinho do bairro. Hoje assisti junto com o mundo inteiro. A emoção é a mesma." },
      ],
      fans: {
        home: [
          "esse cara jogou a copa com cheat ligado",
          `${total} participações em gol numa copa do mundo. respeita`,
          "{surname} melhor jogador da copa e não aceito discussão",
          champ ? "campeão e protagonista, tem como ser maior que isso?" : "não deu a taça mas deu orgulho, valeu {surname}",
          "minha avó de 80 anos sabe o nome dele agora kkkk",
          "o técnico só precisava falar 'toca no {surname}' e pronto",
          "a camisa {shirt} {doCountry} tá esgotada em tudo que é loja",
          "quem chamou ele de pipoqueiro antes da copa tá onde agora?",
          `coloca na estátua: ${numbers} numa copa`,
          "eu tô até agora vendo os melhores momentos dele no ônibus",
        ],
        away: [
          "fez gol em seleção fraca, quero ver em jogo grande",
          m ? "contra a gente foi sorte, só isso" : "na fase de grupos até eu faço gol",
          "metade dessas assistências foi o companheiro que fez tudo sozinho",
          "melhor da copa? calma, tem jogador muito melhor por aí",
          "no clube ele não joga nem metade disso",
          "daqui a quatro anos ninguém lembra",
          "aposto que metade foi de pênalti",
        ],
      },
      takes: {
        hype: [
          `${total} participações em gol numa Copa do Mundo! Gente, tem gênio que passou a carreira inteira sem uma Copa dessas. {surname} subiu de prateleira!`,
          `${young ? "Esse menino" : "Esse cara"} jogou a Copa como se estivesse no quintal de casa. Sem medo, sem cerimônia, com a camisa pesando nada!`,
          champ ? "Título com a assinatura dele! Daqui a trinta anos, quando falarem dessa Copa, o primeiro nome vai ser {surname}!" : "Pode ter caído, mas eu dou o prêmio de melhor da Copa pra ele agora, sem pestanejar!",
        ],
        corneta: [
          "Calma, gente. Número de Copa engana: pega jogo contra seleção fraca na fase de grupos e infla tudo. Quero ver a média só no mata-mata.",
          champ ? "Foi bem, foi. Mas o time era tão bom que até eu daria umas assistências ali." : `Bonito, mas a seleção ${fell}. Craque de verdade decide na hora que mais importa, e aí ele não resolveu.`,
          "Vai voltar pro clube achando que é o rei do mundo. Já vi esse filme: Copa espetacular e temporada seguinte de ressaca.",
        ],
        analysis: [
          "O segredo foi a mobilidade. {surname} não guardava posição: aparecia na área, recuava para armar e atacava o espaço nas costas dos volantes. Marcação individual não encaixava.",
          g > 0 && a > 0
            ? `Repara no equilíbrio: ${numbers}. Não é só finalizador nem só garçom. Por isso ${total} participações em gol: o adversário não sabia se fechava o chute ou o passe.`
            : g > a
              ? "Faro de artilheiro puro: {gols:wcGoals} em {jogos:wcGames}. Quase toda bola que sobrou na área, ele empurrou para dentro."
              : "Visão de jogo de camisa 10: {assist:wcAssists} em {jogos:wcGames}. Ele enxergava o passe antes de a bola chegar.",
          perGame
            ? "Mais participações em gol do que jogos disputados. Em Copa do Mundo, onde o jogo é travado e o erro custa a eliminação, isso é absurdo."
            : "O que pesa é a regularidade: produziu na fase de grupos e no mata-mata, contra retranca e contra time que saiu para o jogo.",
        ],
      },
      poll: [
        { question: "{surname} foi o melhor jogador da Copa?", yes: "Foi o melhor", no: "Teve melhores", yesShare: champ ? 78 : 63 },
        { question: "Foi a maior Copa de um jogador {demonym} em muito tempo?", yes: "Foi", no: "Exagero", yesShare: 69 },
        champ
          ? { question: "O título teria vindo sem ele?", yes: "Viria", no: "Sem chance", yesShare: 22 }
          : { question: "Com mais um craque do lado dele, a seleção teria ido mais longe?", yes: "Teria", no: "Não", yesShare: 74 },
      ],
      radio: [
        "Ele de novo! Sempre ele! A Copa do Mundo tem dono, ouvinte!",
        "Pode procurar, pode rebobinar: em toda jogada de perigo {doCountry}, lá está {surname}!",
        `Mais uma para a conta! Já são ${total} participações em gol nesta Copa, e o homem não cansa!`,
        "Segura, marcação! Segura se puder, porque ele está jogando outra Copa!",
      ],
      chat: [
        "quantas participações em gol ele tem já??",
        `${total}. ${total}!!! numa copa`,
        "eu falei no começo do ano que essa copa era dele, tá aqui no grupo, podem procurar",
        "alguém printou o grupo de março?? kkkk",
        champ ? "CAMPEÃO E MELHOR DA COPA, NÃO TEM DISCUSSÃO" : "doeu a eliminação mas que copa ele fez",
        "comprei a camisa {shirt} pro meu filho, tava acabando no site",
        "o técnico tem que agradecer de joelhos",
        "quando a bola chegava nele eu já levantava do sofá",
        "agora {oClub} vai receber proposta de tudo que é lado, se prepara",
      ],
      notifications: [
        "Técnico {doCountry}: \"Obrigado por essa Copa. Você foi gigante.\"",
        "Empresário: \"Os telefones não param. Me liga quando acordar.\"",
        "Seu nome é o mais buscado do país hoje",
        "Mãe: \"meu filho, o bairro inteiro tá aqui em casa\"",
        "Diretoria {doClub}: \"Orgulho de ter você aqui. Volta descansado.\"",
      ],
      hashtags: ["{surname}NaCopa", "DonoDaCopa", "Copa{season}", "{country}", champ ? "CampeãoEProtagonista" : "SaiuGigante", "{clubAbbr}"],
      tv: [
        `Ele participou de ${total} gols em {jogos:wcGames}. A Copa do Mundo de {season} tem um protagonista, e o nome dele é {player}.`,
        champ ? "Campeão do mundo e dono dos números da Copa: veja a campanha de {surname}, lance a lance." : `A seleção {doCountry} ${fell}, mas {surname} deixa a Copa entre os grandes nomes do torneio. Os números, a seguir.`,
        "Na mesa redonda de hoje: foi a maior Copa de um jogador {demonym} em décadas? Os nossos comentaristas discordam, e muito.",
      ],
      cover: [
        "A Copa de {surname}",
        `${total} participações em gol: anatomia de uma Copa histórica`,
        champ ? "Campeão e protagonista: o ano em que {surname} carregou um país" : "Sem a taça, com a história: {surname} e a Copa que ninguém esquece",
      ],
    };
  },

  "world-cup-champion": (c) => {
    const n = c.seed.n;
    const g = n.wcGoals ?? 0;
    const a = n.wcAssists ?? 0;
    const games = n.wcGames ?? 0;
    const played = games > 0;
    const keeper = c.seed.player.position === "GOL";
    const age = c.seed.player.age;
    const r = outcome(c);
    const m = r.m;
    const campaign = keeper
      ? "{jogos:wcGames} debaixo das traves"
      : g > 0 && a > 0 ? "{gols:wcGoals} e {assist:wcAssists} em {jogos:wcGames}"
        : g > 0 ? "{gols:wcGoals} em {jogos:wcGames}"
          : a > 0 ? "{assist:wcAssists} em {jogos:wcGames}"
            : "{jogos:wcGames} de entrega total";
    const finalWin = r.pens ? "bateu {oOpp} por {pens}" : r.won ? (r.extra ? "bateu {oOpp} por {score} na prorrogação" : "bateu {oOpp} por {score}") : "encarou {oOpp}";
    const finalHim = keeper ? "fechou o gol" : r.goals >= 2 ? "marcou {matchGoalsExt}" : r.goals === 1 ? "deixou o dele {minute}" : r.assists > 0 ? "serviu um companheiro para marcar" : "não marcou, mas deu o sangue";
    const finalHimLong = keeper
      ? "{surname} fechou o gol nos momentos de pressão e foi soterrado pelos companheiros no apito final."
      : r.goals >= 2
        ? `{surname} marcou {matchGoalsExt}${c.vars.minute ? ", o último {minute}" : ""}, e entrou para sempre na história das finais.`
        : r.goals === 1
          ? "{surname} deixou o dele {minute}, o gol que o país vai rever pelo resto da vida."
          : r.assists > 0
            ? "{surname} não marcou, mas serviu um companheiro para balançar a rede e correu como se fosse o último jogo da vida."
            : "{surname} não marcou, mas correu por dois e foi o primeiro a se jogar no gramado quando o juiz apitou.";
    return {
      kicker: ["CAMPEÃO DO MUNDO", "NO TOPO DO PLANETA", "ESTRELA NO PEITO", "A TAÇA MAIS PESADA"],
      title: [
        "{surname} é campeão do mundo!",
        "O mundo é {doCountry}, e {surname} está no centro da foto",
        m
          ? keeper ? "{surname} fecha o gol na final e é campeão do mundo" : r.goals > 0 ? "{surname} marca na final e põe a taça nas mãos {doCountry}" : "{surname} vence {oOpp} na final e é campeão do mundo"
          : "{surname} ergue a taça, e o país inteiro vai junto para a rua",
        "{surname}: o garoto que sonhava com a Copa agora tem a Copa nas mãos",
        "{player}, campeão do mundo {peloCountry}",
        "Ninguém tira mais: {surname} é campeão do mundo para sempre",
        m ? "Final contra {oOpp}, taça na mão e um país em êxtase: {surname} chegou lá" : "Taça na mão e um país em êxtase: {surname} chegou ao topo do mundo",
        "O país parou, chorou e foi pra rua: {surname} é campeão do mundo",
        age >= 33 ? "Aos {age} anos, {surname} enfim realiza o sonho: campeão do mundo" : age <= 22 ? "Aos {age} anos, {surname} já tem o que muito gênio nunca teve" : "{surname} entra para a galeria eterna dos campeões do mundo",
        keeper ? "Muralha na Copa, {surname} levanta a taça mais pesada do futebol" : g > 0 ? "{golsExt:wcGoals} na Copa e a taça no fim: {surname} no topo do mundo" : "Sem precisar de holofote, {surname} levanta a taça mais pesada do futebol",
      ],
      shout: ["É CAMPEÃO DO MUNDO!", "O MUNDO É DELE!", "ESTRELA NO PEITO!", "O PAÍS PAROU!", "TAÇA NA MÃO!", "ACABOU A ESPERA!"],
      subtitle: [
        played
          ? `Com ${campaign}, o {pos} {doClub} ajudou a seleção {doCountry} a conquistar a Copa do Mundo de {season}.`
          : "Parte do grupo campeão, o {pos} {doClub} viveu cada minuto da conquista da Copa do Mundo de {season}.",
        m ? `Na final, a seleção {doCountry} ${finalWin}; {surname} ${finalHim}.` : "Depois do apito final, choro no gramado, chamada de vídeo para casa e uma promessa de infância cumprida.",
        "Do campinho de terra ao topo do planeta: a trajetória de {player} ganha o capítulo que todo jogador sonha escrever.",
        m && r.motm ? "Eleito o melhor em campo na final, ele saiu do estádio com a taça, a medalha e a camisa encharcada de choro." : "No país, buzinaço, carreata e gente chorando abraçada a desconhecidos no meio da rua.",
        "Campeão do mundo aos {age} anos, {surname} volta {aoClub} com uma estrela nova no peito.",
      ],
      lead: [
        played
          ? "Acabou. Depois de {jogos:wcGames} de Copa, muita tensão e noites mal dormidas no país inteiro, {player} é campeão do mundo com a seleção {doCountry}."
          : "Acabou. Depois de semanas de tensão e noites mal dormidas no país inteiro, {player} é campeão do mundo com a seleção {doCountry}.",
        m ? "O sonho de criança agora tem data, placar e medalha: {player} é campeão do mundo." : "O sonho de criança agora tem data e medalha: {player} é campeão do mundo.",
        "Quem estava na rua ouviu o grito ao mesmo tempo, de norte a sul. {surname} e a seleção {doCountry} estão no topo do mundo.",
        m
          ? `Tem dia que o futebol devolve tudo de uma vez. Para {surname}, foi o da final: a seleção {doCountry} ${finalWin}, e a festa começou.`
          : "Tem dia que o futebol devolve tudo de uma vez. Para {surname}, esse dia chegou com a taça mais cobiçada do planeta nas mãos.",
        age >= 33
          ? "Foram anos esperando por isso. Aos {age} anos, {surname} finalmente sabe quanto pesa a taça da Copa do Mundo."
          : "Tem jogador que passa a carreira inteira sem chegar perto. {surname}, aos {age} anos, já sabe quanto pesa a taça da Copa do Mundo.",
      ],
      body: [
        m
          ? `A final contra {oOpp} foi ${r.pens ? "de roer as unhas até a última cobrança" : r.extra ? "decidida só na prorrogação" : "tensa do primeiro ao último minuto"}. ${finalHimLong} ${r.pens ? "Nos pênaltis, a seleção {doCountry} venceu por {pens}." : r.won ? "No fim, {score} no placar e a taça a caminho de casa." : ""}`
          : `A campanha não teve jogo fácil. Cada fase foi uma final antecipada, e a seleção {doCountry} foi passando uma por uma, com {surname} ${games >= 4 ? "entre os nomes que o técnico não tirava do time" : "pronto sempre que foi chamado"}.`,
        played
          ? `Na Copa inteira, foram ${campaign}. ${keeper ? "Números que não cabem na estatística: defesas que valeram classificação." : g + a >= 4 ? "Números de protagonista num elenco cheio de estrelas." : "Nem sempre foi o nome da manchete, mas nunca deixou de ser peça importante do time."}`
          : "Mesmo sem entrar em campo, ele foi parte do vestiário campeão: treino a treino, conversa a conversa, empurrando quem jogava.",
        "No país, a festa começou antes mesmo de a taça subir. Buzinaço nas avenidas, bares lotados, desconhecidos se abraçando na calçada. Na rua onde {surname} cresceu, a casa da família virou ponto de encontro da vizinhança.",
        "A seleção desembarca com a taça para a tradicional carreata em cima do caminhão do corpo de bombeiros. O trajeto ainda nem foi divulgado e já tem gente guardando lugar no meio-fio.",
        "No vestiário, a primeira ligação foi para casa. Do outro lado da chamada de vídeo, a família inteira chorava em coro. \"Ninguém entendia o que ninguém falava\", contou um irmão, rindo.",
        "{oClub} também entrou na festa: o clube publicou a foto de {surname} com a taça, e a torcida já prepara homenagem para a volta dele ao estádio.",
        keeper
          ? "É o capítulo que faltava numa carreira de muitas defesas e muitas noites de pressão. Nenhuma delas, porém, vale o que vale essa medalha."
          : "É o capítulo que faltava numa carreira que já soma {gols:careerGoals}. Nenhum deles, porém, vale o que vale essa medalha.",
        age >= 33
          ? "Aos {age} anos, ele sabe que talvez não haja outra Copa. Por isso ficou um tempo sozinho no meio do gramado, olhando a arquibancada, como quem tenta guardar tudo na memória."
          : age <= 22
            ? "Aos {age} anos, o país já se pergunta quantas Copas ainda vêm por aí. Ele, por enquanto, só quer dormir abraçado com a medalha."
            : "No auge da carreira, aos {age} anos, {surname} entra para o grupo mais restrito do futebol: o dos campeões do mundo.",
      ],
      quote: [
        "Eu sonhei com isso a vida inteira. Agora acordei e é verdade.",
        "Essa medalha é da minha mãe. Ela acordava de madrugada para me levar ao treino quando eu era moleque.",
        "Quando o juiz apitou, eu não sabia se ria ou chorava. Fiz os dois, e ainda estou fazendo.",
        "Ninguém tira mais isso da gente. Campeão do mundo é para sempre.",
        m ? "A final contra {oOpp} foi a partida mais difícil da minha vida. Vou lembrar de cada segundo." : "Cada jogo dessa Copa foi uma final. Vou lembrar de cada segundo.",
        keeper ? "Goleiro vive de pressão. Hoje a pressão virou alívio, e o alívio virou festa." : "Pensei em todo mundo que me ajudou, do primeiro treinador da escolinha ao roupeiro da seleção. Esse título é de todos eles.",
      ],
      voices: [
        { who: "Técnico {doCountry}", text: "Ele foi exatamente o que eu pedi: compromisso, coragem e cabeça fria. Campeão do mundo merecido." },
        { who: "Mãe de {first}", text: r.pens ? "Não consegui ver os pênaltis. Fiquei rezando na cozinha e só voltei quando ouvi o grito da rua." : "Eu chorei o jogo inteiro. Quando acabou, chorei mais ainda. Meu filho é campeão do mundo, gente." },
        { who: "Primeiro técnico, na escolinha", text: "Desde pequeno ele pedia a bola nos momentos difíceis. Eu sabia que ia longe, mas não tão longe assim." },
        { who: "Presidente {doClub}", text: "É um orgulho imenso ter um campeão do mundo vestindo a nossa camisa. Vamos preparar uma recepção à altura." },
      ],
      fans: {
        home: [
          "CAMPEÃO DO MUNDOOOOOOO",
          "eu tô chorando no meio da rua e não tô nem aí",
          "meu avô chorou, meu pai chorou, eu chorei. três gerações no mesmo sofá",
          "{surname} merece estátua na frente do estádio",
          "o país inteiro tá rouco hoje kkkk",
          "quero o vídeo do {surname} em cima do caminhão dos bombeiros na carreata",
          "eu vi esse cara começando, hoje é campeão do mundo. que loucura",
          "feriado amanhã ou o chefe vai fingir que não viu?",
          "quem falou mal dele antes da copa vai pedir desculpa quando?",
          "torcedor {doClub} hoje tá com o peito estufado em dobro",
        ],
        away: [
          m ? "final roubada, todo mundo viu" : "copa fraca, campeão fraco",
          "ganhou a copa mas no clube some, anota aí",
          "o time carregou ele, não o contrário",
          "quero ver repetir daqui a quatro anos",
          "sorte de campeão, só isso",
          m ? "a gente jogou melhor e todo mundo sabe" : "nem foi o melhor do time deles",
          "comemorem enquanto dá, daqui a pouco tem eliminatória",
        ],
      },
      takes: {
        hype: [
          "Campeão do mundo! Gente, não existe frase maior no futebol. A partir de hoje, toda apresentação dele começa assim: {player}, campeão do mundo.",
          m && r.goals > 0 && !keeper
            ? "Gol em final de Copa do Mundo! Tem craque que joga vinte anos e nunca vai saber o que é isso. {surname} sabe!"
            : keeper
              ? "Goleiro campeão do mundo segurando a pressão de uma decisão! Isso é para poucos, muito poucos!"
              : "Ele pode não ter sido a manchete de todos os jogos, mas é peça de um time campeão do mundo. Isso ninguém tira!",
          "Eu quero ver essa carreata! O país inteiro vai parar para receber esses caras!",
        ],
        corneta: [
          "Campeão, sim, ninguém discute. Mas vamos ser honestos: o time carregou ele em alguns jogos, e não o contrário.",
          "Com esse elenco, a obrigação era ganhar. Notícia seria não ganhar.",
          "Agora vai voltar {aoClub} com o salto lá em cima. Quero ver render numa terça-feira à noite, no frio, contra time pequeno.",
        ],
        analysis: [
          "A seleção {doCountry} foi a mais equilibrada da Copa: compacta sem a bola, rápida na transição. E {surname} entendeu como poucos o papel que tinha nesse desenho.",
          played
            ? `Os números dele: ${campaign}. ${keeper ? "Para goleiro, o que conta é quantas bolas impossíveis ficaram fora, e foram muitas." : "Não precisa ser o artilheiro para ser decisivo: o trabalho sem a bola também ganhou essa Copa."}`
            : "Nem todo campeão entra em campo. O que se ouve do vestiário é que ele foi fundamental no dia a dia do grupo.",
          m
            ? "Na final, a chave foi não se desesperar. Contra {oOpp}, a seleção {doCountry} esperou o momento certo, e {surname} estava no lugar certo quando ele chegou."
            : "Na reta final, a chave foi a paciência: nenhum jogo foi ganho no desespero, e ele foi peça desse controle emocional.",
        ],
      },
      poll: [
        { question: "{surname} foi um dos três melhores da seleção na Copa?", yes: "Foi", no: "Não foi", yesShare: g + a >= 4 || keeper ? 81 : 54 },
        { question: "Deveria ser feriado no dia da carreata dos campeões?", yes: "Feriado já", no: "Trabalho", yesShare: 88 },
        { question: "É a maior conquista da história do futebol {demonym}?", yes: "É a maior", no: "Já teve igual", yesShare: 47 },
      ],
      radio: [
        "Acabou! Acabou! Acabou! É campeão do mundo! Pode soltar o grito, torcedor, que a taça vai pra casa!",
        "Olha a festa, olha o choro, olha {surname} ajoelhado no meio do gramado!",
        "Quatro anos de espera, uma vida inteira de sonho, e o juiz levanta os braços!",
        m ? "Chora, {opp}! A taça é da seleção {doCountry}!" : "Pode abraçar quem estiver do lado, ouvinte! Abraça, beija, chora: é campeão do mundo!",
      ],
      chat: [
        "É CAMPEÃOOOOOO",
        "eu não consigo parar de chorar gente",
        "alguém viu o {surname} abraçado na taça? acabou comigo",
        "vamos todos pra avenida, quem vai?",
        "eu levo a bandeira, alguém leva o isopor",
        "minha mãe ligou chorando perguntando se eu tava vendo kkkk",
        "eu sempre disse que ele ia ser campeão do mundo",
        "mentira, tu queria ele no banco antes da copa kkkkk",
        "hoje não tem grupo do trabalho, hoje só existe esse aqui",
      ],
      notifications: [
        "Mãe: \"filho, a rua inteira tá aqui na frente de casa. tô orgulhosa demais\"",
        "Presidente {doClub}: \"Campeão do mundo! Estamos preparando sua recepção.\"",
        "Técnico {doCountry}: \"Obrigado por tudo. Isso é para sempre.\"",
        "Grupo da família: centenas de mensagens não lidas",
        "Você foi marcado em milhares de fotos com a taça",
      ],
      hashtags: ["CampeãoDoMundo", "{surname}CampeãoDoMundo", "EstrelaNoPeito", "Copa{season}", "{country}NoTopo", "{clubAbbr}"],
      tv: [
        "Boa noite. A seleção {doCountry} é campeã do mundo, e entre os heróis da conquista está {player}.",
        m ? `Na final, a seleção {doCountry} ${finalWin}. As imagens da festa, a seguir.` : "As imagens da festa no gramado, no vestiário e nas ruas do país, a seguir.",
        "O país amanheceu rouco. Acompanhe ao vivo a chegada dos campeões do mundo e a carreata pelas ruas da capital.",
      ],
      cover: ["Campeão do mundo", "{surname}: o dia em que o país parou", "A taça, o choro e a carreata: a Copa de {player}"],
    };
  },

  "world-cup-flop": (c) => {
    const n = c.seed.n;
    const g = n.wcGoals ?? 0;
    const a = n.wcAssists ?? 0;
    const label = c.seed.t.stageLabel ?? "";
    const out = outAt(label);
    const group = /grupo/i.test(label);
    const blank = g + a === 0;
    const defender = ["LD", "ZAG", "LE"].includes(c.seed.player.position);
    const age = c.seed.player.age;
    const what = blank ? "nenhum gol e nenhuma assistência" : g > 0 ? "um gol e nenhuma assistência" : "nenhum gol e uma assistência";
    const did = blank ? "não fez gol nem deu assistência" : g > 0 ? "fez um único gol e não deu assistência" : "não fez gol e deu uma única assistência";
    const withWhat = blank ? "sem gol e sem assistência" : g > 0 ? "com um gol solitário e nenhuma assistência" : "sem gol e com uma única assistência";
    return {
      kicker: ["CORNETA LIGADA", "CADÊ O CRAQUE?", "COPA PARA ESQUECER", "APAGÃO"],
      title: [
        "Cadê {surname}? O craque passou pela Copa sem deixar marca",
        blank ? "Zero gol, zero assistência: a Copa invisível de {surname}" : "Uma participação em gol em {jogos:wcGames}: a Copa apagada de {surname}",
        `A seleção {doCountry} cai ${out}, e a conta sobra para {surname}`,
        "{surname} chegou como estrela e saiu da Copa como ponto de interrogação",
        "Apagão na Copa: {surname} não repetiu na seleção o que faz {noClub}",
        "Turista na Copa? {surname} vira alvo da torcida depois da queda {doCountry}",
        "Muito holofote, pouca bola: a Copa de {surname} vira caso na mesa redonda",
        defender ? "Sem liderar nem fazer diferença: a Copa para esquecer de {surname}" : `{goalsText} na temporada, ${blank ? "nada" : "quase nada"} na Copa: o mistério {surname}`,
        "Pipocou? A Copa de {surname} racha a mesa redonda ao meio",
        "Craque de clube, coadjuvante na Copa: a camisa {doCountry} pesou para {surname}",
      ],
      shout: ["CADÊ ELE?", "SUMIU!", "APAGÃO NA COPA", "TURISTA!", "PASSOU EM BRANCO", "ALGUÉM VIU?"],
      subtitle: [
        `Em {jogos:wcGames}, o {pos} {doClub} ${did}, e a seleção caiu ${out}.`,
        defender
          ? "No clube, ele é referência de segurança; na seleção, foi só mais um, e a defesa não segurou quando precisou."
          : "Na temporada pelo clube foram {goalsText}; na seleção, a bola não chegou, ou chegou e não entrou.",
        "Na mesa redonda, o pau quebrou: metade aponta o dedo para ele, metade culpa o esquema do técnico.",
        "A torcida {doCountry} esperava o protagonista. Recebeu um coadjuvante discreto, e não perdoou nas redes.",
        group ? "Eliminação ainda na fase de grupos transforma a Copa da estrela em pesadelo." : `Eliminação ${out} reacende a velha pergunta: ele decide jogo grande com a camisa da seleção?`,
      ],
      lead: [
        `Era para ser a Copa dele. Não foi. {player} deixou o torneio ${withWhat} em {jogos:wcGames}, e a seleção {doCountry} voltou para casa mais cedo do que se imaginava.`,
        `Ninguém duvida do talento de {surname}. O problema é que, na Copa do Mundo, o talento não apareceu: ${blank ? "nenhum gol, nenhuma assistência, nenhum lance para o pôster" : "uma participação em gol em {jogos:wcGames} e quase nenhum lance para o pôster"}.`,
        "O camisa {shirt} {doCountry} chegou à Copa como uma das esperanças do país e sai dela como o alvo preferido da corneta.",
        `Com a camisa {doClub}, {surname} é decisivo. Com a camisa {doCountry}, na Copa, virou espectador privilegiado da eliminação ${out}.`,
        "Quem ligou a TV esperando o craque {doClub} encontrou outro jogador: tímido, escondido, longe da bola.",
      ],
      body: [
        defender
          ? "Para um {pos}, os números ofensivos nem são a questão. O que incomodou foi a falta de presença: pouca voz de comando, pouca bola ganha no alto, nenhum lance que segurasse a seleção no jogo quando a pressão apertou."
          : `Os números são cruéis: ${what} em {jogos:wcGames}. Para quem chegou ao torneio depois de uma temporada de {goalsText} e {assistsText}, o contraste virou munição.`,
        "Nos estúdios, a mesa redonda de domingo foi quase toda sobre ele. \"Craque aparece na Copa\", repetiu um comentarista, batendo na mesa. Outro rebateu na hora: \"Ele jogou isolado, sem receber a bola. A culpa é do técnico.\"",
        "Há quem defenda. Companheiros de seleção lembram que ele foi deslocado de função, carregou marcação e fez o trabalho sujo. Mas, em Copa, ninguém lembra de trabalho sujo: lembra de quem decidiu.",
        group
          ? "Cair na fase de grupos com o elenco que a seleção tinha é o tipo de vexame que exige um rosto. E o rosto escolhido pela torcida foi o dele, que estava em outdoor, comercial e capa de álbum de figurinha antes da Copa."
          : `A queda ${out} pesou ainda mais porque a expectativa era enorme. Na véspera da Copa, o rosto dele estava em outdoor, comercial e capa de álbum de figurinha.`,
        "Nas redes, a reação foi impiedosa. Montagens com cartaz de \"procura-se\", vídeos de \"melhores momentos\" com a tela preta e a velha discussão sobre quem rende no clube e some na seleção.",
        "{oClub} já trata de blindar o jogador. A ordem é descanso, longe das redes, e cabeça na temporada. Internamente, ninguém duvida de que ele volta a render.",
        age >= 32
          ? "Aos {age} anos, a pergunta inevitável já ronda: ele terá outra chance de se redimir numa Copa?"
          : age <= 23
            ? "Aos {age} anos, há tempo de sobra para reescrever essa história. Muito craque teve uma primeira Copa ruim e voltou gigante."
            : "Aos {age} anos, ele tem mais uma Copa no horizonte, talvez a última no auge. A cobrança vai acompanhá-lo até lá.",
      ],
      quote: [
        "Eu sei que podia mais. Sou o primeiro a me cobrar.",
        "Não vou ficar dando desculpa. A bola não entrou, a seleção caiu, e eu faço parte disso.",
        "Joguei onde o técnico pediu. Se não apareci tanto, foi porque o time precisava de outra coisa.",
        "Crítica faz parte. Quem me conhece sabe que eu volto mais forte.",
        "Doeu muito. Passei a noite sem dormir, revendo cada lance.",
        age >= 32 ? "Se tiver outra Copa para mim, vai ser diferente. Se não tiver, vou carregar essa comigo." : "Daqui a quatro anos tem outra Copa. Eu vou estar lá, e vou estar diferente.",
      ],
      voices: [
        { who: "Técnico {doCountry}", text: "Ele cumpriu a função tática que eu pedi. Quem quiser culpar alguém, culpa o treinador." },
        { who: "Comentarista da mesa redonda", text: "Craque de verdade aparece na Copa. Desculpa, mas ele ficou devendo, e devendo muito." },
        { who: "Companheiro de seleção", text: "Vocês não viram o que ele fez sem a bola. Correu por dois. É injusto jogar isso nas costas dele." },
        { who: "Torcedor na saída do estádio", text: defender ? "Paguei caro pra ver ele comandar a defesa e vi atacante passando como se fosse treino." : "Paguei caro pra ver ele jogar e vi o goleiro adversário mais tranquilo do mundo." },
      ],
      fans: {
        home: [
          "cadê o {surname} que joga {noClub}? mandaram o primo dele pra copa",
          "pagando de craque o ano todo e na copa some, clássico",
          "calma gente, ele jogou fora de posição a copa toda",
          defender ? "o técnico deixou a defesa toda exposta, ele sozinho não faz milagre" : "o técnico isolou ele lá na frente, não chegava uma bola",
          blank ? "zero gol e zero assistência. ZERO." : "uma participação em gol na copa inteira. UMA.",
          "comprei a camisa dele pra copa, agora uso pra lavar o carro",
          "vai ter que ralar muito pra recuperar meu respeito",
          "quem xinga ele hoje vai pedir autógrafo semana que vem",
          "pipoqueiro de seleção, sempre falei",
          "ninguém lembra que ele carregou a gente nas eliminatórias né",
        ],
        away: [
          "e vocês queriam ele de melhor do mundo kkkkk",
          "craque de campeonato nacional, na copa é outra história",
          "o goleiro adversário passou a copa tomando sol",
          "jogador de vídeo de rede social",
          "volta pro clube, faz gol em time pequeno e vira craque de novo",
          "torço contra {oClub} e tô rindo à toa",
          "turista com credencial de jogador",
        ],
      },
      takes: {
        hype: [
          "Gente, vamos com calma! O cara foi o que mais correu, abriu espaço, cumpriu a função tática. Não dá pra julgar um jogador desse nível por uma Copa!",
          "Eu defendo! O problema da seleção foi coletivo. Botar tudo nas costas de um jogador é preguiça de análise!",
          age >= 32 ? "Escreve o que eu tô dizendo: ele vai responder dentro de campo, e vai ser já na próxima temporada!" : "Daqui a quatro anos ele volta e faz a Copa da vida. Craque não desaprende. Anota aí!",
        ],
        corneta: [
          "Craque de verdade aparece na Copa! Ponto! O resto é conversa de assessor de imprensa!",
          blank ? "Zero gol, zero assistência! Numa Copa do Mundo! Eu também não fiz gol nessa Copa, mas eu nem fui convocado!" : "Uma participação em gol na Copa inteira! Gente, isso é número de lateral reserva!",
          "Tá muito preocupado com post patrocinado e corte de cabelo. Copa do Mundo é pra quem tem fome.",
        ],
        analysis: [
          defender
            ? "Taticamente, a seleção {doCountry} jogou com a linha muito alta, e ele sofreu com a bola nas costas. O erro foi de desenho, mas zagueiro de seleção precisa corrigir dentro de campo."
            : "Taticamente, ele recebeu pouco. A seleção {doCountry} construiu pelo lado oposto e ele ficou isolado, cercado por dois marcadores. O erro foi de desenho, mas craque também precisa ir buscar o jogo.",
          defender
            ? "Para um {pos}, gol e assistência não são a régua. Preocupou a falta de liderança nos momentos de pressão, justamente o que ele entrega no clube toda semana."
            : `${what} em {jogos:wcGames}. Mais do que os números, preocupou a falta de presença: poucos toques na área, pouca finalização, pouco risco.`,
          "O padrão se repete com muitos craques: no clube, o time joga para eles; na seleção, eles precisam se adaptar a um time montado em poucas semanas. Nem todos conseguem.",
        ],
      },
      poll: [
        { question: "{surname} foi o maior culpado pela eliminação?", yes: "Foi", no: "Culpa coletiva", yesShare: 44 },
        { question: "{surname} deve continuar titular da seleção?", yes: "Deve", no: "Banco", yesShare: 61 },
        { question: "Craque de verdade tem que aparecer na Copa?", yes: "Tem que aparecer", no: "Uma Copa não define", yesShare: 72 },
      ],
      radio: [
        "Lá vai {surname}, tenta o drible e perde a bola. De novo. Hoje não é a tarde dele, ouvinte.",
        "Cadê o camisa {shirt}? Procura no mapa de calor, porque em campo eu não estou achando!",
        defender ? "Passaram de novo pelo lado dele! A defesa da seleção está um convite hoje, ouvinte!" : "A seleção precisa de um lance de craque, e o craque está escondido atrás do volante!",
        "Fim de jogo. Eliminada a seleção {doCountry}. E o nosso craque passa pela Copa sem deixar a assinatura.",
      ],
      chat: [
        "alguém viu o {surname} na copa? eu não vi",
        "nem no replay apareceu kkkkk",
        "gente ele jogou fora de posição, para de ser injusto",
        "fora de posição ele joga no clube também e resolve",
        "eu falei que esse corte de cabelo novo ia dar ruim",
        "vou dar unfollow e dar follow de volta quando ele fizer gol",
        "na próxima copa ele arrebenta, guardem esse print",
        "print guardado. vou cobrar daqui a quatro anos",
        "pelo menos {noClub} ele resolve né",
      ],
      notifications: [
        "Técnico {doCountry}: \"Cabeça erguida. A responsabilidade é minha.\"",
        "Assessor: \"Melhor não abrir os comentários hoje. Confia.\"",
        "Mãe: \"meu filho, desliga o celular e vem jantar. te amo\"",
        "Seu nome está entre os assuntos mais comentados, e não é por coisa boa",
        "Diretoria {doClub}: \"Estamos com você. Descansa e volta inteiro.\"",
      ],
      hashtags: ["Cadê{surname}", "CopaParaEsquecer", "Copa{season}", "Corneta", "VoltaMaisForte", "{country}"],
      tv: [
        `A eliminação da seleção {doCountry} ${out} deixou uma pergunta no ar: onde estava {player}?`,
        `${what} em {jogos:wcGames}: os números de {surname} na Copa explicam a frustração da torcida.`,
        "Na mesa redonda de hoje: {surname} foi vítima do esquema ou ficou devendo? Os comentaristas não se entendem.",
      ],
      cover: ["O sumiço de {surname}", "Por que os craques somem na Copa? O caso {surname}", "{surname}: da vitrine ao banco dos réus"],
    };
  },

  "national-major-hero": (c) => {
    const r = outcome(c);
    const m = r.m;
    const keeper = c.seed.player.position === "GOL";
    const age = c.seed.player.age;
    const young = age <= 25;
    const scored = r.goals > 0 && !keeper;
    const finalWin = r.pens ? "venceu {oOpp} por {pens}" : r.won ? (r.extra ? "bateu {oOpp} por {score} na prorrogação" : "bateu {oOpp} por {score}") : "encarou {oOpp}";
    const finalHim = keeper ? "fechou o gol" : r.goals >= 2 ? "marcou {matchGoalsExt}" : r.goals === 1 ? "deixou o dele {minute}" : r.assists > 0 ? "serviu um companheiro para marcar" : "fez o trabalho sem a bola";
    const finalHimLong = keeper
      ? "{surname} segurou a pressão no fim e saiu de campo carregado pelos companheiros."
      : r.goals >= 2
        ? `{surname} marcou {matchGoalsExt}${c.vars.minute ? ", o último {minute}" : ""}, e a final ganhou dono.`
        : r.goals === 1
          ? "{surname} balançou a rede {minute}, e o estádio virou do avesso."
          : r.assists > 0
            ? "{surname} não marcou, mas deu o passe para gol e foi o motor do time."
            : "{surname} não marcou, mas segurou o meio, ganhou dividida e saiu de campo sem voz de tanto orientar os companheiros.";
    return {
      kicker: ["REI DO CONTINENTE", "TAÇA NA MÃO", "NOITE DE GALA", "CAMISA DE SELEÇÃO"],
      title: [
        "{surname} é campeão {daComp}!",
        "A taça {daComp} é {doCountry}, e {surname} deixou a digital nela",
        m
          ? keeper ? "{surname} fecha o gol na final e a seleção {doCountry} fica com a taça" : scored ? "{surname} marca na final e dá {aComp} à seleção {doCountry}" : "Final contra {oOpp}, taça na mão: a noite de {surname}"
          : "{surname} ergue {aComp} e a seleção {doCountry} reina no continente",
        "Rei do continente: {surname} levanta {aComp} com a seleção {doCountry}",
        "{player} conquista {aComp} com a seleção {doCountry}",
        m && r.won
          ? r.pens ? "Nos pênaltis, a seleção {doCountry} vence {oOpp} e {surname} é campeão" : "{score} na final contra {oOpp}: {surname} é campeão {daComp}"
          : "Taça na mão, medalha no peito: {surname} é campeão {daComp}",
        "O continente é {doCountry}, e {surname} tem lugar na foto da taça",
        "Noite de gala: {surname} é campeão {daComp} com a seleção {doCountry}",
        c.seed.repeat > 0 ? "{surname} é campeão {daComp} de novo, e o continente já se acostumou" : "Sonho de infância: {surname} veste a camisa {doCountry} e levanta {aComp}",
        age >= 33 ? "Aos {age} anos, {surname} ganha {aComp} e prova que ainda tem lenha" : age <= 22 ? "Aos {age} anos, {surname} já tem {aComp} no currículo" : "{surname} soma {aComp} ao currículo e vira referência da seleção",
      ],
      shout: ["CAMPEÃO!", "REI DO CONTINENTE!", "A TAÇA É NOSSA!", "NOITE DE GALA!", "SOBERANO!", "TAÇA NA MÃO!"],
      subtitle: [
        "A seleção {doCountry} conquistou {aComp} de {season}, e o {pos} {doClub} esteve entre os protagonistas da campanha.",
        m ? `Na final, a seleção {doCountry} ${finalWin}; {surname} ${finalHim}.` : "Campanha sólida, vestiário unido e uma taça que o país esperava levantar.",
        "Depois da taça, volta olímpica, choro abraçado com a família na arquibancada e uma promessa de festa na volta para casa.",
        m && r.motm ? "Eleito o melhor em campo na final, ele levou para casa a taça e o troféu individual." : "No país, a festa varou a madrugada, com buzinaço, bandeira na janela e a camisa dele esgotada.",
        "Com a taça continental, {surname} ganha moral na seleção, e a próxima Copa do Mundo já entra no horizonte.",
      ],
      lead: [
        "A seleção {doCountry} é campeã {daComp}, e {player} tem a assinatura no título.",
        m
          ? `Foi na final que {surname} escreveu o capítulo mais bonito da temporada: a seleção {doCountry} ${finalWin} e levantou {aComp}.`
          : "O capítulo mais bonito da temporada de {surname} não foi escrito no clube: foi com a camisa {doCountry}, na conquista {daComp}.",
        "Tem taça que pesa mais do que as outras. Para {surname}, {aComp} conquistada com a seleção {doCountry} é uma delas.",
        "Do hino cantado aos berros antes da bola rolar até a volta olímpica com a bandeira nos ombros: a noite de {surname} foi de quem nasceu para vestir a camisa da seleção.",
      ],
      body: [
        m
          ? `A decisão contra {oOpp} ${r.pens ? "foi para os pênaltis, e a seleção {doCountry} venceu por {pens}" : r.extra ? "só foi resolvida na prorrogação" : "teve tensão do primeiro ao último minuto"}. ${finalHimLong}`
          : "A campanha foi construída jogo a jogo, sem atalho: fase de grupos segura, mata-mata nervoso e uma final com cara de clássico. {surname} foi peça importante em cada etapa.",
        "No gramado, a volta olímpica teve hino cantado à capela, bandeira nos ombros e {surname} abraçado à taça como quem abraça um filho. Na arquibancada, a família dele chorava sem parar.",
        "No país, a festa varou a madrugada. Buzinaço nas avenidas, bares lotados e bandeiras penduradas nas janelas dos prédios. A camisa {shirt} da seleção esgotou em poucas horas.",
        "Título continental com a seleção nunca é prêmio de consolação. Para a seleção {doCountry}, é a confirmação de um ciclo vitorioso; para {surname}, a prova de que pode ser protagonista também com a camisa do país.",
        "{oClub} parabenizou o jogador nas redes, e a torcida já prepara faixa para a volta dele ao estádio. \"Campeão continental joga aqui\", diz um dos cartazes encomendados.",
        keeper
          ? "A taça fecha uma temporada de {cleanText}. O nome de {surname} sobe na lista dos convocados que o técnico nem precisa pensar duas vezes."
          : "A taça fecha uma temporada de {goalsText} e {assistsText}. O nome de {surname} sobe na lista dos convocados que o técnico nem precisa pensar duas vezes.",
        age <= 22
          ? "Aos {age} anos, ele já tem um título continental com a seleção. O país começa a sonhar com voos maiores."
          : age >= 33
            ? "Aos {age} anos, a taça tem gosto de recompensa por uma carreira inteira dedicada à camisa da seleção."
            : "Aos {age} anos, no auge, ele vira uma das referências do elenco para o próximo ciclo.",
      ],
      quote: [
        "Vestir essa camisa já era um sonho. Ganhar um título com ela é coisa que eu nem sabia sonhar.",
        "Esse título é do grupo. A gente se fechou e acreditou quando pouca gente acreditava.",
        m ? "A final contra {oOpp} foi tensa demais. Quando apitou, eu só consegui deitar no gramado." : "Quando o juiz apitou o fim, eu só consegui deitar no gramado e olhar pro céu.",
        "Dedico à minha família, que sempre esteve na arquibancada, até quando eu ia para o banco.",
        "Agora é aproveitar. Depois a gente pensa na Copa do Mundo.",
        keeper ? "Goleiro só aparece quando erra. Hoje eu quero aparecer na foto da taça." : "Eu queria muito marcar meu nome nessa seleção. Acho que agora marquei.",
      ],
      voices: [
        { who: "Técnico {doCountry}", text: "Ele entendeu o que é jogar em seleção: menos ego, mais entrega. Merece cada segundo dessa festa." },
        { who: "Capitão da seleção", text: "Ele chegou quieto, pediu licença, e sai daqui como um dos líderes do grupo." },
        { who: "Pai de {first}", text: "Eu chorei no hino, chorei no gol, chorei na taça. Daqui a pouco não tenho mais lágrima." },
        m
          ? { who: "Técnico {doOpp}", text: "Perdemos para um time que tem jogadores que decidem, e ele é um deles. Não há o que reclamar." }
          : { who: "Comentarista de TV", text: "Não é o mais badalado do elenco, mas é o tipo de jogador que todo técnico quer numa decisão." },
      ],
      fans: {
        home: [
          "CAMPEÃÃÃÃO",
          "{surname} com a camisa da seleção é outro jogador, que orgulho",
          "a gente merecia essa taça faz tempo",
          "chorei no hino e chorei na volta olímpica, sou desses",
          "agora é copa do mundo, vamo",
          m ? "chora {opp} kkkkk" : "o continente é nosso",
          "camisa {shirt} esgotada no site, alguém tem link?",
          "quem pedia ele no banco tá quietinho hoje",
          "festa até de manhã aqui na rua",
          "{surname} merece a braçadeira de capitão",
        ],
        away: [
          "título continental, calma que não é copa do mundo",
          m ? "ganharam com ajuda do juiz, todo mundo viu" : "taça de verão, nada demais",
          "quero ver repetir na copa do mundo",
          "ele nem foi o melhor do time deles",
          "festa de quem não ganha nada faz tempo",
          "daqui a dois anos ninguém lembra",
          m ? "perdemos mas jogamos melhor, fato" : "chave fácil, aí é moleza",
        ],
      },
      takes: {
        hype: [
          `Campeão {daComp}! Gente, ${young ? "esse menino" : "esse cara"} com a camisa da seleção é outro jogador! Cresce no ambiente grande!`,
          m && scored
            ? "Gol em final com a camisa da seleção! Isso é coisa de quem está pronto para tudo, inclusive para a Copa do Mundo!"
            : keeper
              ? "Goleiro de seleção campeã! Pode carimbar o passaporte para a Copa do Mundo, ele é o dono da posição!"
              : "Não precisa fazer gol para ser decisivo! Ele jogou a decisão com maturidade de veterano!",
          "Quero ver quem vai tirar esse cara da seleção agora! A camisa é dele!",
        ],
        corneta: [
          "Bonito, festa, carreata, tudo certo. Mas vamos combinar: não é Copa do Mundo. É na hora da verdade que a gente vê.",
          "O time carregou ele em alguns jogos. Da fase de grupos, ninguém lembra de nada que ele fez.",
          m ? "A final contra {oOpp} foi feia, travada. Ganharam no detalhe. Não me venham falar em geração de ouro." : "Campanha sem brilho. Ganhou, ok, mas jogou pouco.",
        ],
        analysis: [
          "A seleção {doCountry} venceu pelo equilíbrio: bloco compacto sem a bola e transição rápida. {surname} foi peça importante desse funcionamento, sobretudo na pressão pós-perda.",
          keeper
            ? "Goleiro é o primeiro atacante e o último defensor. {surname} acertou as saídas com os pés e não deu rebote nas bolas difíceis."
            : "Repara que ele mudou o jeito de jogar na seleção: menos bola no pé, mais movimento sem a bola. Isso abriu espaço para os companheiros.",
          "Título continental costuma ser o laboratório da Copa do Mundo. Se o técnico mantiver essa base, a seleção {doCountry} chega forte, e {surname} chega como titular.",
        ],
      },
      poll: [
        { question: "{surname} foi o melhor jogador da seleção {naComp}?", yes: "Foi", no: "Teve melhores", yesShare: scored ? 68 : 49 },
        { question: "Com esse título, a seleção {doCountry} vira favorita na próxima Copa do Mundo?", yes: "Favorita", no: "Ainda não", yesShare: 57 },
        { question: "{surname} deve ser o capitão da seleção?", yes: "Braçadeira já", no: "Ainda não", yesShare: 46 },
      ],
      radio: [
        "É campeão! É campeão! A seleção {doCountry} levanta {aComp}!",
        "Olha {surname} com a bandeira nos ombros, ouvinte! Que noite, que noite!",
        m ? "Acabou a final! Chora, {opp}, que a taça vai embora com a gente!" : "Pode soltar o foguete, ouvinte, que a taça é da seleção!",
        "Hino, choro e volta olímpica! Tem coisa mais bonita no futebol?",
      ],
      chat: [
        "CAMPEÕES!!!!",
        "o {surname} jogou muito, que orgulho",
        "eu tava no bar e o bar inteiro cantou o hino de novo",
        "alguém sabe quando a seleção desembarca?",
        "dizem que amanhã à tarde, já vou faltar no trabalho",
        "mds a mãe dele chorando na arquibancada acabou comigo",
        "próximo passo: copa do mundo",
        "calma, um passo de cada vez kkkk",
        "eu sempre botei fé nesse cara",
      ],
      notifications: [
        "Técnico {doCountry}: \"Campeão! Aproveita, você mereceu cada minuto.\"",
        "Mãe: \"filho tô sem voz. a gente tá te esperando em casa\"",
        "Presidente {doClub}: \"Parabéns, campeão! O clube inteiro está orgulhoso.\"",
        "Grupo da família mudou o nome para \"Família campeã\"",
        "Você foi marcado em milhares de fotos com a taça {daComp}",
      ],
      hashtags: ["{surname}Campeão", "{comp}", "{country}Campeão", "TaçaNaMão", "Seleção", "{clubAbbr}"],
      tv: [
        "A seleção {doCountry} é campeã {daComp}. E um dos heróis da conquista é {player}, o camisa {shirt}.",
        m ? `Na final, a seleção {doCountry} ${finalWin}. Veja os melhores momentos e a festa no gramado.` : "Veja os melhores momentos da campanha e a festa no gramado.",
        "Festa nas ruas do país: torcedores comemoram o título {daComp} madrugada adentro.",
      ],
      cover: ["Rei do continente", "{surname} e a noite em que a seleção {doCountry} levantou {aComp}", "Com a camisa da seleção, outro jogador: o ano de {player}"],
    };
  },

  "vs-homeland": (c) => {
    const r = outcome(c);
    const multi = r.goals >= 2;
    const celebrations = c.match?.celebrations ?? [];
    const respect = celebrations.includes("respect");
    const celebrated = !respect && celebrations.includes("celebrate");
    const resultClause = r.won
      ? r.pens ? "a seleção {doCountry} venceu por {pens}" : "a seleção {doCountry} venceu por {score}"
      : r.lost ? (r.pens ? "a seleção {doCountry} perdeu por {pens}" : "a seleção {doCountry} perdeu por {score}") : "o placar terminou em {score}";
    const goalLine = multi
      ? `{surname} marcou {matchGoalsExt}${c.vars.minute ? ", o último {minute}" : ""}. A cada um, as câmeras procuravam o rosto dele, e encontravam um misto de alívio e aflição.`
      : "{surname} balançou a rede {minute} e, por alguns segundos, pareceu não saber o que fazer com as próprias mãos.";
    return {
      kicker: ["CORAÇÃO DIVIDIDO", "CONTRA O PAÍS DA BASE", "DOIS HINOS", "FILHO DE DUAS CASAS"],
      title: [
        "{surname} marca contra o país onde virou jogador",
        "Coração dividido, pé calibrado: {surname} fura {oOpp}",
        "Formado {noOpp}, {surname} castiga a terra que o revelou",
        r.won
          ? r.final ? "{surname} derruba {oOpp} na final e divide duas torcidas" : "{surname} elimina {oOpp}, o país que o revelou para o futebol"
          : r.lost ? "{surname} marca contra a terra que o revelou, mas não evita a queda" : "{surname} balança a rede {doOpp} e o jogo vira drama de família",
        "Dois hinos, um gol: o dilema de {surname} contra {oOpp}",
        "Cresceu {noOpp}, joga {peloCountry}: o gol mais estranho de {surname}",
        "Ex-colegas de base do outro lado, e {surname} não perdoou",
        respect
          ? "{surname} marca contra {oOpp} e não comemora: respeito à casa antiga"
          : celebrated ? "{surname} marca contra {oOpp} e solta o grito sem pedir licença" : "Comemorar ou não? {surname} marca contra {oOpp} e o debate pega fogo",
        "Filho {doCountry}, cria {doOpp}: o duelo das duas casas de {surname}",
        multi ? "{matchGoalsExt} contra a terra da base: a noite mais estranha de {surname}" : "Um gol, dois corações: a noite mais estranha da vida de {surname}",
      ],
      shout: ["CORAÇÃO PARTIDO!", "SEM PERDÃO!", "DUAS CASAS!", "GOL DA DISCÓRDIA", "LEI DA BASE!", "DOEU NOS DOIS"],
      subtitle: [
        "Formado no futebol {doOpp}, o {pos} {doClub} defende a seleção {doCountry} e balançou a rede justamente contra o país onde cresceu.",
        `${r.phase}, ${resultClause}, e {surname} teve de lidar com sentimentos que nenhum treino prepara.`,
        "Do outro lado, ex-companheiros de base, o primeiro treinador e uma cidade inteira que ainda o chama pelo apelido de infância.",
        respect
          ? "Na hora do gol, braços abaixados e mãos pedindo desculpa: ele escolheu não comemorar."
          : celebrated
            ? "Na hora do gol, nada de contenção: correu para o banco e gritou como em qualquer outro gol da vida."
            : "Comemorou ou não comemorou? A imagem do gol virou debate nos dois países.",
        "Na terra que o formou, a reação ficou entre o orgulho e a mágoa.",
      ],
      lead: [
        `{player} aprendeu a jogar futebol {noOpp}: foi lá que ganhou a primeira chuteira, o primeiro apelido e a primeira chance. ${r.phase}, vestindo a camisa {doCountry}, ele marcou contra esse mesmo país.`,
        "Tem gol que a gente comemora, e tem gol que a gente sente. O de {surname} contra {oOpp} foi as duas coisas ao mesmo tempo.",
        `Duas casas, um só coração e uma bola na rede. {surname} viveu ${r.phase} o jogo mais difícil de explicar da carreira.`,
        `Ele cresceu {noOpp}, mas escolheu defender a seleção {doCountry}. ${r.won ? "E foi ele quem ajudou a derrubar o país que o formou." : r.lost ? "E deixou o dele contra o país que o formou, mesmo sem conseguir a vitória." : "E deixou o dele contra o país que o formou."}`,
      ],
      body: [
        goalLine,
        respect
          ? "Não comemorou. Levantou as mãos, olhou para a torcida {doOpp} e baixou a cabeça. Os companheiros foram abraçá-lo, mas o gesto já estava feito: respeito a quem o formou."
          : celebrated
            ? "Comemorou, e muito. Correu em direção ao banco, bateu no escudo da camisa e gritou. Do outro lado, houve vaia, mas também aplauso de quem entendeu: ele é profissional, e aquela é a camisa que escolheu."
            : "A comemoração virou caso. Há quem jure que ele vibrou como em qualquer outro gol; há quem tenha visto um gesto contido, quase um pedido de desculpas. As imagens não resolvem a discussão, e talvez nem ele saiba responder.",
        "Do outro lado do campo estavam rostos conhecidos. Alguns ex-companheiros dos tempos de base vestiam a camisa {doOpp}, e um deles foi o primeiro a cumprimentá-lo no apito final.",
        "Na cidade onde ele cresceu, o jogo passou no telão da praça. O bar da esquina da antiga casa da família ficou dividido: metade torcendo pela seleção da casa, metade torcendo pelo menino que saiu dali.",
        "Com raízes {noCountry} e formação {noOpp}, ele teve de escolher uma camisa, e a escolha foi pela seleção {doCountry}. Na época, parte da imprensa {doOpp} falou em traição; o gol reabre a ferida.",
        r.won
          ? `${r.phase}, ${resultClause} e ${r.final ? "ficou com a taça" : "seguiu em frente"}. Para {surname}, a alegria veio com um gosto estranho.`
          : r.lost
            ? `${r.phase}, ${resultClause}. Ironia das ironias: ele fez o gol, e quem comemorou ${r.final ? "o título" : "a vaga"} foi o país onde ele cresceu.`
            : "O placar terminou em {score}, e o gol dele entrou para a história como o mais estranho da carreira.",
        "Na imprensa {doOpp}, as manchetes oscilaram entre \"o filho que voltou para castigar\" e \"um dos nossos, do outro lado\". No vestiário {doCountry}, ninguém tem dúvida: ele é tão {demonym} quanto qualquer um ali dentro.",
        "A família assistiu dividida no sofá. A avó, que nunca saiu {doOpp}, rezou para ninguém se machucar. \"Para mim, não tem lado\", disse. \"Tem neto.\"",
      ],
      quote: [
        "Foi o gol mais difícil da minha vida. Não pela jogada, mas pelo que veio depois.",
        "Eu devo muito ao futebol {doOpp}. Mas hoje eu defendo a seleção {doCountry}, e defendo com tudo.",
        respect
          ? "Não comemorei por respeito. Aprendi a jogar lá. Tem gente daquele lado que me ensinou a amarrar a chuteira."
          : celebrated
            ? "Comemorei, sim. Sou profissional e essa é a minha seleção. Quem me conhece de lá sabe que não foi desrespeito."
            : "Se eu comemorei? Nem lembro direito. Foi tudo muito rápido, e muito confuso aqui dentro.",
        "Abracei meus amigos da base no fim do jogo. A amizade é maior que qualquer placar.",
        "Minha avó me ligou e disse: torci para você, não para a seleção. Isso me pegou.",
        "Duas casas, um coração. Hoje o coração ficou apertado.",
      ],
      voices: [
        { who: "Ex-técnico da base, {noOpp}", text: "Eu o vi chegar menino, com a chuteira emprestada. Hoje ele fez gol contra nós. Doeu, mas eu aplaudi." },
        { who: "Zagueiro {doOpp}", text: "Jogamos juntos na base. Eu sabia para qual lado ele ia cortar, e mesmo assim não consegui parar." },
        { who: "Técnico {doCountry}", text: "Ele é um dos nossos. A escolha dele foi pela nossa camisa, e ele honrou essa escolha hoje." },
        { who: "Avó de {first}", text: "Eu torci para os dois lados e não torci para nenhum. Torci para o meu neto." },
      ],
      fans: {
        home: [
          "ele escolheu a gente e hoje provou por quê",
          "gol contra a terra da base e ainda tem gente questionando se ele é dos nossos",
          respect ? "respeito ele não ter comemorado, coisa de gente grande" : celebrated ? "comemorou mesmo e tá certo, a camisa é essa" : "comemorou ou não comemorou? eu vi um grito ali sim",
          "que história, gente. parece filme",
          "lá chamavam de traidor, hoje chamam de carrasco kkkk",
          "{surname} mais {demonym} do que muito nascido aqui",
          "a avó dele torcendo pros dois lados acabou comigo",
          "imagina o grupo de whatsapp da base dele hoje",
          "o menino aprendeu lá e ensinou aqui",
          r.won ? "e ainda ganhamos, roteiro perfeito" : "pena que não deu o resultado, mas o gol foi dele",
        ],
        away: [
          "criamos ele e ele faz isso com a gente",
          "traidor. nunca mais pisa aqui",
          "calma gente, ele é profissional, qualquer um faria o mesmo",
          "devia ter escolhido a nossa seleção quando teve chance",
          "a base é nossa, o mérito é nosso",
          "se tivesse ficado aqui seria reserva kkk",
          respect ? "pelo menos teve a decência de não comemorar" : "comemorar contra quem te formou é feio, viu",
        ],
      },
      takes: {
        hype: [
          "Que história! Isso é o futebol: um garoto formado {noOpp} castiga os próprios professores com a camisa {doCountry}. Roteiro de cinema!",
          "Ele foi para o jogo carregando duas bandeiras no peito e ainda assim teve frieza para marcar. Isso é personalidade!",
          "Quem duvidava da escolha dele pela seleção {doCountry} tem a resposta. Ele é nosso, e joga como nosso!",
        ],
        corneta: [
          respect
            ? "Não comemorar gol pela seleção? Desculpa, mas para mim isso é meia identidade. Ou é ou não é."
            : celebrated ? "Comemorar daquele jeito contra quem te formou? Faltou um pouquinho de gratidão, vamos ser sinceros." : "Ficou em cima do muro até na comemoração. Seleção não é lugar de dúvida!",
          "O gol foi bonito, mas no resto do jogo ele sumiu. Parecia que estava com o freio de mão puxado contra a antiga casa.",
          "Esse papo de coração dividido é marketing. Jogador profissional não tem casa: tem contrato e tem convocação.",
        ],
        analysis: [
          "Detalhe tático: ele conhece a escola {doOpp} de dentro. Sabe como os zagueiros de lá são formados, como protegem a área, onde abrem espaço. E explorou isso.",
          "O gol veio de um movimento que ele repete desde a base: atacar o espaço entre o lateral e o zagueiro. Os ex-companheiros sabiam, e mesmo assim não conseguiram fechar.",
          "Do ponto de vista emocional, foi um jogo atípico. Ele ficou mais preso no começo e só se soltou depois do gol. A cabeça pesa nesses jogos.",
        ],
      },
      poll: [
        respect
          ? { question: "{surname} fez bem em não comemorar o gol?", yes: "Fez bem", no: "Tinha que comemorar", yesShare: 64 }
          : celebrated
            ? { question: "{surname} fez bem em comemorar o gol?", yes: "Fez bem", no: "Faltou respeito", yesShare: 58 }
            : { question: "Jogador deve comemorar gol contra o país onde foi formado?", yes: "Deve", no: "Não deve", yesShare: 52 },
        { question: "Ele fez a escolha certa ao defender a seleção {doCountry}?", yes: "Certíssima", no: "Devia ser do outro lado", yesShare: 81 },
        { question: "A torcida {doOpp} deve aplaudir {surname} quando ele voltar lá?", yes: "Deve aplaudir", no: "Vaia nele", yesShare: 38 },
      ],
      radio: [
        "Gol! Gol contra a terra onde ele aprendeu a chutar uma bola! Que ironia, ouvinte!",
        "Olha a cara dele! Não sabe se ri ou se chora! É o coração dividido ao vivo!",
        "Ex-companheiros de base do outro lado, e ele não teve piedade!",
        "Aprendeu {noOpp}, aplicou contra eles! É a lei da base, minha gente!",
      ],
      chat: [
        "GOOOL DELE CONTRA A TERRA DA BASE KKKKK",
        "que história mano",
        "ele comemorou ou não? não consegui ver direito",
        respect ? "não comemorou, ficou com a mão levantada" : celebrated ? "comemorou sim, correu pro banco gritando" : "ficou meio sem reação, sei lá",
        "o primo do meu cunhado jogou com ele na base de lá kkkk",
        "mentira",
        "juro, tem foto",
        "manda a foto",
        "nunca mais duvido dele",
      ],
      notifications: [
        "Avó: \"torci por você, meu amor. só por você\"",
        "Ex-companheiro de base: \"Doeu, mas foi bonito. Abraço, irmão.\"",
        "Técnico {doCountry}: \"Orgulho. Você honrou a nossa camisa.\"",
        "Você recebeu milhares de mensagens de perfis {doOpp}, nem todas carinhosas",
        "Assessor: \"Você está na capa dos jornais dos dois países\"",
      ],
      hashtags: ["{surname}", "CoraçãoDividido", "DuasCasas", "LeiDaBase", "{country}", "{opp}"],
      tv: [
        "Um gol com sabor diferente: {player} marcou pela seleção {doCountry} contra {oOpp}, o país onde foi formado.",
        "A reação nos dois países foi dividida. Veja o momento do gol e o que ele disse depois do jogo.",
        "Comemorar ou não? A cena de {surname} depois do gol virou debate nas redes e nas mesas de bar.",
      ],
      cover: ["Duas casas, um coração", "{surname}: o gol mais difícil da vida", "Cria de lá, camisa de cá: a história de {player}"],
    };
  },

  "national-derby": (c) => {
    const r = outcome(c);
    const multi = r.goals >= 2;
    const named = Boolean(c.seed.derby);
    const huge = (c.seed.derby?.intensity ?? 0) >= 5;
    const age = c.seed.player.age;
    const involvement = r.goals >= 2 ? "{matchGoalsExt}" : r.goals === 1 ? (r.assists > 0 ? "um gol e {matchAssists}" : "um gol") : r.assists >= 2 ? "{matchAssists}" : "uma assistência";
    const winLine = r.pens ? "por {pens}" : "por {score}";
    const play = r.goals >= 2
      ? `{surname} marcou {matchGoalsExt}${c.vars.minute ? ", o último {minute}" : ""}. A cada gol, a comemoração ficava mais provocadora, e a torcida {doOpp} mais calada.`
      : r.goals === 1
        ? "{surname} apareceu {minute} para balançar a rede, e fez questão de comemorar bem na frente da torcida {doOpp}."
        : "{surname} não marcou, mas deu o passe que abriu caminho para a vitória. Em clássico, assistência também vale provocação.";
    return {
      kicker: ["CLÁSSICO É CLÁSSICO", "FREGUESIA", "ZOEIRA LIBERADA", "DONO DO CLÁSSICO"],
      title: [
        "{surname} decide o {derby} e a zoeira está liberada",
        "Freguês! {surname} comanda a vitória da seleção sobre {oOpp}",
        r.pens ? "Nos pênaltis, a seleção {doCountry} vence {oOpp} com {surname} decisivo" : "{score} no {derby}: {surname} faz a festa e manda {oOpp} chorar",
        multi ? "{matchGoalsExt} no {derby}: {surname} vira pesadelo {doOpp}" : r.goals === 1 ? "Gol de {surname} no {derby}, e a provocação já começou" : "Passe de {surname}, vitória no {derby}, e a provocação já começou",
        "Chora, {opp}! {surname} ganha o {derby} e sai cantando",
        "O {derby} tem dono, e ele veste a camisa {shirt} {doCountry}",
        huge ? "{surname} cala a torcida {doOpp} no maior clássico de seleções" : "{surname} cala a torcida {doOpp} e faz a festa no {derby}",
        r.final ? "Clássico em final é outra coisa: {surname} derruba {oOpp} e leva a taça" : "No mata-mata, {surname} tira {oOpp} do caminho e faz a festa",
        "Freguesia confirmada: {surname} dá aula no {derby}",
      ],
      shout: ["FREGUÊS!", "CHORA, RIVAL!", "ZOEIRA LIBERADA!", "DONO DO CLÁSSICO!", "É CLÁSSICO, É NOSSO!", "TOMA!"],
      subtitle: [
        `Com ${involvement}, o {pos} {doClub} foi decisivo na vitória da seleção {doCountry} sobre {oOpp} ${winLine}.`,
        "O {derby} é o jogo que nenhum torcedor aceita perder, e a seleção {doCountry} não perdeu.",
        "Nas redes, a provocação começou antes do apito final e não tem hora para acabar.",
        r.final ? "E ainda foi numa final: daquelas vitórias que a torcida vai jogar na cara do rival por gerações." : "Vitória em mata-mata, eliminação do rival: o tipo de resultado que vira piada por anos.",
        r.motm ? "Melhor em campo, ele saiu do gramado sob vaias da torcida rival, e sorrindo." : "Do lado de lá, o silêncio; do lado de cá, uma provocação atrás da outra.",
      ],
      lead: [
        `Clássico é clássico, ${named ? (huge ? "e o {derby} é o maior deles" : "e o {derby} não é um jogo qualquer") : "e esse é dos grandes"}. {player} sabia disso, e jogou como quem sabia: ${involvement} e uma vitória para a torcida {doCountry} jogar na cara do rival.`,
        "Tem jogo que vale classificação. Tem jogo que vale taça. E tem o {derby}: vale o direito de provocar o rival pelos próximos anos.",
        `${r.phase}, a seleção {doCountry} venceu {oOpp} ${winLine}, e quem fez a diferença foi {surname}.`,
        `Do lado {doCountry}, festa. Do lado {doOpp}, silêncio. No meio, {surname}, com ${involvement} e um sorriso de quem já está pensando na provocação.`,
      ],
      body: [
        play,
        named
          ? "O {derby} carrega décadas de provocação, jogos marcantes e torcedores que contam vitórias como quem conta títulos. Agora, tem mais um capítulo com o nome de {surname}."
          : "O clássico entre {oCountry} e {oOpp} carrega décadas de provocação, jogos marcantes e torcedores que contam vitórias como quem conta títulos. Agora, tem mais um capítulo com o nome de {surname}.",
        r.pens
          ? "Depois de um {score} tenso, a vitória veio por {pens}. Sofrimento que só deixa a festa mais gostosa."
          : `O placar de {score} valeu ${r.final ? "a taça" : "a classificação"} e, mais do que isso, o direito de provocar.`,
        "Nas redes, a zoeira não esperou nem o apito final. Memes com o rosto de {surname}, montagens com o rival chorando e a palavra \"freguês\" dominaram as conversas dos dois lados.",
        "Do lado {doOpp}, a reação foi de irritação. A imprensa de lá preferiu falar em \"jogo atípico\" e \"detalhes\", enquanto os torcedores pediam a cabeça do técnico.",
        "No vestiário {doClub}, a resenha está garantida para a volta: depois de um clássico desses, ninguém escapa da provocação, nem os companheiros que torcem pelo outro lado.",
        age <= 22
          ? "Aos {age} anos, ele já tem um {derby} para contar aos netos."
          : age >= 33
            ? "Aos {age} anos, ele sabe o tamanho do que fez: quantos clássicos ainda restam? Esse, pelo menos, ficou para sempre."
            : "Com {goalsText} na temporada, ele chega ao fim do ano como um dos nomes mais quentes do país, agora com o selo de carrasco do rival.",
      ],
      quote: [
        "Clássico não se joga, se ganha. Hoje a gente ganhou.",
        "Eu cresci vendo esse jogo com meu pai. Ganhar e ainda participar dos gols é coisa que eu nem sonhava.",
        "Respeito muito {oOpp}, mas hoje a festa é nossa.",
        "Provocação? Deixo para a torcida. Eu só fiz o meu trabalho, e com prazer.",
        "Tinha amigo do outro lado me mandando mensagem antes do jogo. Agora sumiram todos.",
        r.pens ? "Nos pênaltis eu nem olhava. Quando acabou, só lembro de correr." : "O placar fala por si. Não preciso falar mais nada.",
      ],
      voices: [
        { who: "Técnico {doCountry}", text: "Clássico tem que ser jogado com o coração e com a cabeça. Ele teve as duas coisas." },
        { who: "Zagueiro {doOpp}", text: "Ele provocou o jogo inteiro, mas fez a parte dele. A gente devolve no próximo." },
        { who: "Torcedor símbolo {doCountry}", text: "Vou mandar emoldurar a foto. Esse jogo vai pra parede da sala." },
        { who: "Narrador de rádio", text: "Gritei tanto que perdi a voz no segundo tempo. Valeu cada grito." },
      ],
      fans: {
        home: [
          "FREGUÊS FREGUÊS FREGUÊS",
          "chora {opp} kkkkkkk",
          "{surname} eu te amo, casa comigo",
          "vou printar e mandar pro meu primo que mora {noOpp}",
          "o {derby} é nosso e sempre vai ser",
          "melhor dia do ano, sem discussão",
          "quero ver a imprensa de lá explicando essa",
          "provocação liberada até o próximo clássico",
          "o cara joga clássico como se fosse pelada no quintal",
          "a cara dos torcedores deles no telão kkkkk",
        ],
        away: [
          "sorte. só sorte",
          "o juiz ajudou e todo mundo viu",
          "próximo clássico a gente devolve com juros",
          "jogador marrento, quero ver repetir",
          "comemorando como se fosse copa do mundo, que carência",
          "vocês só vivem disso né",
          "nem foi o melhor em campo, para de inventar herói",
        ],
      },
      takes: {
        hype: [
          "Clássico é pra quem tem coragem! E ele teve: pediu a bola, encarou a marcação e decidiu! Esse é o jogador que a seleção precisava!",
          "Ele entendeu o que é o {derby}! Não é só futebol: é honra, é história, é provocação de família no almoço de domingo!",
          "Escreve aí: a torcida {doOpp} vai lembrar desse nome por muito tempo. E não vai ser com carinho!",
        ],
        corneta: [
          "Calma, foi um jogo. Clássico se decide no detalhe, e o detalhe hoje caiu pro nosso lado. Não vamos fazer estátua ainda.",
          "Muita provocação, muita dancinha. Daqui a pouco tem outro clássico, e aí eu quero ver essa marra.",
          "O rival veio desfalcado e jogou mal. Ganhar desse jeito, qualquer um ganha.",
        ],
        analysis: [
          "A chave do jogo foi a pressão alta. A seleção {doCountry} não deixou {oOpp} sair jogando, e {surname} foi o primeiro a apertar a saída de bola.",
          r.goals > 0
            ? "Repara no posicionamento dele: sempre entre o zagueiro e o lateral, onde a marcação {doOpp} se confunde. Foi dali que saiu o gol."
            : "O passe dele saiu de uma leitura rara: viu o companheiro antes de receber a bola. Em clássico, um segundo a menos de pensamento faz toda a diferença.",
          "Clássico de seleção tem um componente emocional enorme. Quem controla os nervos ganha, e a seleção {doCountry} foi mais fria nos momentos decisivos.",
        ],
      },
      poll: [
        { question: "{surname} já é o maior carrasco {doOpp} da atual geração?", yes: "Já é", no: "Ainda não", yesShare: 62 },
        { question: "A provocação depois do {derby} passou do ponto?", yes: "Passou", no: "Clássico é assim", yesShare: 27 },
        { question: "Vitória no {derby} vale mais que título?", yes: "Vale mais", no: "Título é título", yesShare: 41 },
      ],
      radio: [
        r.goals > 0 ? "É do {surname}! No {derby}! Pode chorar, {opp}, pode chorar!" : "É gol! Passe de {surname}, no {derby}! Pode chorar, {opp}, pode chorar!",
        "Clássico é clássico, ouvinte, e hoje o clássico tem dono!",
        "Freguês! Freguês! A torcida está cantando, e eu canto junto!",
        "Olha a cara do técnico {doOpp}! Não acredita no que está vendo!",
      ],
      chat: [
        "FREGUÊÊÊS",
        "alguém manda o meme do {surname} pro grupo",
        "mandei pro meu primo que mora {noOpp}, ele me bloqueou kkkkk",
        "isso é melhor que título",
        "não é não",
        "é sim, título tem todo ano, isso aqui é honra",
        "o {surname} merece uma estátua",
        "estátua não, um feriado",
        "vou dormir sorrindo hoje",
      ],
      notifications: [
        "Técnico {doCountry}: \"Clássico se ganha assim. Parabéns, guerreiro.\"",
        "Amigo de infância: \"KKKKKK manda um abraço pros perdedores\"",
        "O vídeo da sua comemoração já passou de um milhão de visualizações",
        "Você foi marcado em milhares de memes sobre {oOpp}",
        "Assessor: \"Pega leve na provocação nas redes, por favor\"",
      ],
      hashtags: ["Freguês", "{surname}DoClássico", "ZoeiraLiberada", "{country}", "{derby}", "ChoraRival"],
      tv: [
        `Clássico é clássico: a seleção {doCountry} venceu {oOpp} ${winLine}, com participação decisiva de {player}.`,
        "Nas redes, a provocação já começou. Veja os memes e a reação das duas torcidas depois do {derby}.",
        "O personagem do {derby} foi {surname}. Veja os lances e a comemoração que irritou a torcida {doOpp}.",
      ],
      cover: ["Dono do clássico", "{surname}, o pesadelo {doOpp}", "Clássico é clássico, e este tem a assinatura de {player}"],
    };
  },
};

export default book;
