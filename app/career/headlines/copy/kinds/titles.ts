import type { CopyCtx } from "../context";
import type { CopyBook } from "../types";

/**
 * Taças com o clube: tríplice coroa, dobradinha, glória continental, título mundial,
 * a primeira taça da carreira, o herói do acesso, a zebra campeã e o filho que volta
 * para casa e levanta taça no clube que o formou.
 */

const CONTINENTAL = /Libertadores|Sudamericana|Champions League|Europa League|Conference League|Concacaf/;
const NATIONAL = /^(Copa do Mundo|Eurocopa|Copa América|Copa Ouro|Copa da Ásia|Copa Africana|Copa das Nações|Liga das Nações|Nations League|Jogos Olímpicos)/;
/** Divisões que não são a primeira (para saber se o acesso é para a elite). */
const LOWER_DIVISION = /Série [BCD]|League (One|Two)|Championship|Serie B|2\. |Ligue 2|Liga Portugal 2|Segunda|Nacional/;

/** Artigo de um nome de liga que não tem marcador próprio ({t:league}, {t:promotedTo}). */
function article(name: string) {
  return /^(Brasileir|Campeonato|Torneio|Mundial)/.test(name)
    ? { o: "o", do: "do", no: "no", ao: "ao" }
    : { o: "a", do: "da", no: "na", ao: "à" };
}

/** Posição, faixa de idade e a linha de números da temporada (goleiro fala em jogos sem sofrer gol). */
function profile(c: CopyCtx) {
  const position = c.seed.player.position;
  const keeper = position === "GOL";
  const age = c.seed.player.age;
  return {
    keeper,
    defender: ["ZAG", "LD", "LE"].includes(position),
    young: age <= 21,
    veteran: age >= 32,
    stats: keeper ? "{cleanText} em {appsText}" : "{goalsText} e {assistsText} em {appsText}",
  };
}

const book: CopyBook = {
  treble: (c) => {
    const { keeper, young, veteran, stats } = profile(c);
    const count = c.seed.n.clubTitles ?? 3;
    const crown = count >= 5 ? "coleção de {extf:clubTitles} taças" : count === 4 ? "quádrupla coroa" : "tríplice coroa";
    const crownUp = count >= 5 ? "COLEÇÃO DE TAÇAS" : count === 4 ? "QUÁDRUPLA COROA" : "TRÍPLICE COROA";
    const continental = CONTINENTAL.test(c.seed.competition ?? "");
    return {
      kicker: [crownUp, "ANO PARA EMOLDURAR", "A ESTANTE LOTOU", "TEMPORADA DE OURO"],
      title: [
        "{surname} conduz {oClub} a {extf:clubTitles} taças em {season}",
        `{surname}, o rosto da ${crown} {doClub}`,
        continental ? `{aComp} no topo da pilha: {surname} fecha a ${crown}` : `{aComp} e muito mais: {surname} fecha a ${crown}`,
        "{oClub} de {surname} limpa a prateleira em {season}",
        "O ano em que {oClub} não parou de dar volta olímpica",
        keeper ? "Muralha das taças: {surname} fecha o gol e {oClub} enche a estante" : "{surname} decide, e {oClub} levanta taça atrás de taça",
        `{clubCity} em festa: {surname} e {oClub} completam a ${crown}`,
        "Haja vitrine: {surname} ajuda {oClub} a erguer {extf:clubTitles} taças",
        veteran ? "Aos {age} anos, {surname} vive uma temporada de colecionador" : young ? "Aos {age} anos, {surname} já tem um ano de {extf:clubTitles} taças" : "{extf:clubTitles} taças, um protagonista: a temporada mágica de {surname}",
      ],
      shout: [`${crownUp}!`, "LIMPOU A PRATELEIRA!", "É TAÇA QUE NÃO ACABA!", "VOLTA OLÍMPICA DE NOVO!", "PEDE OUTRA VITRINE!", "ENCHE A ESTANTE!"],
      subtitle: [
        "{t:titleList}: o camisa {shirt} foi peça-chave em todas as campanhas {doClub} em {season}.",
        `Com ${stats}, {surname} foi o fio condutor de um ano que já entrou para a história {doClub}.`,
        continental
          ? "{aComp} coroou um ano de {extf:clubTitles} títulos, e a taça mais pesada também tem as digitais de {surname}."
          : "{oClub} somou {extf:clubTitles} títulos na temporada, com {aComp} como carro-chefe e {surname} como motor.",
        "Da primeira à última volta olímpica, a torcida {doClub} teve um refrão fixo: o sobrenome do camisa {shirt}.",
        "Na cidade {doClub}, a festa emendou uma na outra: foram {extf:clubTitles} taças na mesma temporada.",
      ],
      lead: [
        "Tem temporada boa, tem temporada histórica e tem o que {oClub} fez em {season}: {t:titleList}. No centro de tudo, {player}.",
        "{oClub} terminou {season} sem espaço na sala de troféus. Foram {extf:clubTitles} conquistas ({t:titleList}), e o nome mais cantado nas arquibancadas foi o de {surname}.",
        `A ${crown} {doClub} tem muitos pais, mas um deles veste a camisa {shirt}: {player} atravessou decisão atrás de decisão e saiu da temporada com {extf:clubTitles} taças nas mãos.`,
        continental
          ? `O ano {doClub} teve campeonato, teve copa e teve noite continental. {aComp} foi a peça mais valiosa de uma ${crown} construída também com o futebol de {surname}.`
          : "Não teve noite continental desta vez, e ninguém {noClub} reclama: {aComp} puxou a fila de {extf:clubTitles} títulos, e {surname} foi presença constante em todos eles.",
        keeper
          ? "Foram {cleanText} e {extf:clubTitles} taças. {player} fechou o gol {doClub} numa temporada em que quase tudo terminou em volta olímpica."
          : "Foram {goalsText}, {assistsText} e {extf:clubTitles} taças. {player} viveu o tipo de temporada que muito jogador só vê no videogame.",
      ],
      body: [
        "A lista impressiona até quem acompanhou tudo de perto: {t:titleList}. {oClub} entrou no ano com elenco para brigar em todas as frentes e saiu dele com {extf:clubTitles} troféus, uma história que a arquibancada vai contar por muito tempo.",
        keeper
          ? "Lá atrás, {surname} foi o seguro do time. Fechou o ano com {cleanText} em {appsText}, nota média {rating}, e fez as defesas que não aparecem no placar, mas aparecem na sala de troféus."
          : "{surname} foi o termômetro do time. Terminou o ano com {goalsText} e {assistsText} em {appsText}, nota média {rating}, e cresceu justamente quando havia taça em jogo.",
        continental
          ? "{aComp} foi a mais pesada e a mais desejada. No vestiário, jogadores admitem que, depois dela, o resto da temporada foi jogado com outra confiança, quase com a sensação de que nada mais podia dar errado."
          : "{aComp} foi o título mais celebrado, mas o elenco faz questão de dizer que todos pesaram igual. Cada taça teve seu sufoco, e em cada sufoco alguém apareceu, muitas vezes o camisa {shirt}.",
        "Na comemoração da última taça, o vestiário teve samba, banho de água gelada e discurso curto do capitão. {surname} preferiu um canto mais quieto: passou os primeiros minutos falando com a família por vídeo, com a medalha ainda no pescoço.",
        "A diretoria {doClub} já trata o ano como marco. Há quem fale em mural no estádio, há quem fale em renovação com aumento. Para o torcedor, a conversa é mais simples: ninguém quer ouvir falar em proposta por {surname}.",
        "A corneta, claro, apareceu. Rivais lembram que a tabela ajudou, que o sorteio foi generoso, que um ou outro adversário perdeu peças na hora errada. Mas taça não tem asterisco, e a prateleira {doClub} está aí para quem quiser contar.",
        veteran
          ? "Aos {age} anos, {surname} vive um auge tardio, daqueles que fazem o vestiário inteiro repensar a palavra aposentadoria. Ele mesmo brinca que demorou, mas que veio tudo de uma vez."
          : young
            ? "E pensar que ele tem só {age} anos. Se uma das primeiras grandes temporadas já veio com {extf:clubTitles} taças, a pergunta que corre na torcida é até onde isso vai."
            : "Aos {age} anos, no auge físico, {surname} entra para a lista de nomes que a torcida {doClub} vai recitar daqui a décadas, sempre que alguém perguntar como foi {season}.",
        "{extf:clubTitles} taças numa temporada é o tipo de feito que separa um bom time de um time lembrado. O elenco de {season} já tem lugar garantido no museu do clube, e o camisa {shirt} vai aparecer em quase todas as fotos.",
      ],
      quote: [
        `Quando a gente ganhou a primeira, ninguém falou em ${crown}. Foi jogo a jogo, taça a taça.`,
        "Vou precisar de uma estante nova em casa. Minha mãe já está reclamando de espaço.",
        continental
          ? "{aComp} é o sonho de qualquer um que começou jogando bola na rua. Ganhar isso junto com o resto é coisa de outro mundo."
          : "Cada taça teve uma história diferente. Juntas, elas contam quem foi esse grupo.",
        "Esse grupo não tem vaidade. Ninguém aqui jogou para aparecer, todo mundo jogou para levantar taça.",
        "Tem muita gente que trabalhou calada para isso acontecer: roupeiro, fisioterapeuta, a turma da cozinha. Essas taças são deles também.",
        "Agora é descansar uns dias e voltar com fome. Ano que vem todo mundo vai querer derrubar a gente.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Ele entende o jogo como poucos. Num ano cheio de decisões, foi quem menos sentiu o peso." },
        { who: "Presidente {doClub}", text: "Essa geração já está no nosso museu, e o {surname} ocupa um lugar de destaque nela." },
        { who: "Capitão {doClub}", text: "Ele chegou ouvindo muito e falando pouco. Quando precisou, falou com a bola. É assim que se ganha taça." },
        {
          who: "Torcedor símbolo {doClub}",
          text: count === 3
            ? "Tenho mais tempo de arquibancada do que de casamento e nunca vi nada igual. Vou tatuar as taças: uma em cada braço e a outra nas costas."
            : "Tenho mais tempo de arquibancada do que de casamento e nunca vi nada igual. Vou tatuar todas as taças, nem que precise das costas inteiras.",
        },
      ],
      fans: {
        home: [
          `${crownUp} SIM SENHOR`,
          "se for sonho ninguém me acorda",
          "{surname} pode pedir o que quiser que a torcida dá",
          "vai faltar espaço pra estrela na camisa",
          "rival vendo a gente dar volta olímpica pela {n:clubTitles}ª vez no ano kkkkk",
          "{t:titleList}. só isso. boa noite.",
          "minha vó perguntou se o campeonato não acaba nunca. é que a gente não para de ganhar, vó",
          "chorei nas {extf:clubTitles}, sem vergonha nenhuma",
          keeper ? "nosso goleiro fechou a casinha o ano inteiro, respeita" : "{surname} jogou o ano inteiro como se fosse final",
          "ano que vem tem mais, já tô avisando",
        ],
        away: [
          "tabela de mãe, quero ver repetir",
          "metade dessas taças foi no apito, só eu vejo?",
          "ganharam tudo e continuam jogando feio",
          "{surname} superestimado demais, metade do ano foi sorte",
          "copinha que ninguém liga contando como título, que fase",
          "deixa eles, ano que vem o elenco desmancha",
          "isso tudo e ainda vão perder pra gente no primeiro clássico",
        ],
      },
      takes: {
        hype: [
          "Gente, isso não é temporada, é filme! {extf:clubTitles} taças, e o {surname} jogando como dono do time do primeiro ao último jogo!",
          `Daqui a muito tempo, todo elenco {doClub} vai ser comparado com esse aqui. A ${crown} vira régua!`,
          keeper
            ? "Goleiro que segura {extf:clubTitles} taças num ano tem que estar na próxima convocação, e de titular!"
            : "Se {surname} não for convocado depois disso, eu rasgo minha credencial e vou vender coco na praia!",
        ],
        corneta: [
          "Calma lá. Tem taça nessa lista que o próprio clube tratava como secundária no começo do ano. Na hora de comemorar, virou tudo final de Copa do Mundo.",
          "O time é ótimo, mas não vamos fingir que {surname} ganhou sozinho. Tem elenco caro ali, tem reserva que seria titular em muito clube grande.",
          "Ganhar tudo com essa folha salarial é obrigação. Quero ver repetir quando o dinheiro apertar.",
        ],
        analysis: [
          "O segredo foi a gestão do elenco: rodízio nas fases iniciais, força máxima na hora certa. {surname} somou {appsText} e chegou inteiro nas decisões, o que não é pouca coisa.",
          keeper
            ? "Repare nos números defensivos: {cleanText}. Time que ganha {extf:clubTitles} taças quase sempre tem um goleiro que segura o tranco nos dias ruins, e esse foi o caso."
            : "{goalsText} e {assistsText}: {surname} participou diretamente de uma fatia enorme dos gols do time. É produção de quem decide, não de quem acompanha.",
          continental
            ? "{aComp} muda o patamar. Liga e copa nacional mostram regularidade; o continental mostra que o time sabe jogar mata-mata grande, fora de casa, sob pressão. Esse elenco provou tudo isso."
            : "Sem o continental, alguns vão torcer o nariz. Mas manter o nível para vencer {extf:clubTitles} competições no mesmo ano é o que separa elenco bom de elenco vencedor.",
        ],
      },
      poll: [
        { question: "Essa é a maior temporada da história {doClub}?", yes: "É a maior", no: "Já teve melhor", yesShare: 63 },
        { question: `{surname} foi o principal nome da ${crown}?`, yes: "Foi ele", no: "Foi o grupo", yesShare: 54 },
        { question: "{oClub} consegue repetir a dose na próxima temporada?", yes: "Consegue", no: "Não repete", yesShare: 38 },
      ],
      radio: [
        "Pode soltar o grito que está liberado: é mais uma taça para {oClub}!",
        "Vai contando, torcedor: são {extf:clubTitles} taças na temporada, e o dedo ainda não cansou!",
        "Levanta, {surname}! Levanta essa taça que ela tem o teu suor!",
        `A festa vai até o sol nascer, torcedor, porque {oClub} fecha o ano com a ${crown}!`,
      ],
      chat: [
        "GENTE {n:clubTitles} TAÇAS NUM ANO SÓ",
        "quem vai na festa da cidade amanhã?",
        "eu levo o isopor",
        "alguém sabe se vai ter trio elétrico?",
        "{surname} tem que ser capitão ano que vem",
        "mandei a foto da taça no grupo da família, meu tio rival saiu do grupo kkkkk",
        "já tô com saudade dessa temporada e ela nem acabou direito",
        "print desse grupo pra eternidade",
        "alguém tem o vídeo do {surname} levantando a taça? meu celular travou na hora",
      ],
      notifications: [
        "Presidente {doClub}: \"Obrigado por {season}. Você já é história deste clube.\"",
        "Mãe: \"filho, onde a gente vai guardar tanta medalha?\"",
        "Empresário: \"Ligaram de fora. Mas hoje é festa, amanhã a gente conversa\"",
        "Capitão {doClub} marcou você numa foto: \"{n:clubTitles} taças, uma família\"",
        "Grupo da família: 87 mensagens não lidas",
      ],
      hashtags: [count >= 5 ? "ColeçãoDeTaças" : count === 4 ? "QuádruplaCoroa" : "TrípliceCoroa", "{clubAbbr}Campeão", "Temporada{season}", "{surname}NaHistória", "SalaDeTroféus", "VoltaOlímpica"],
      tv: [
        "Uma temporada para ficar na história: {oClub} conquistou {t:titleList}. {player} foi um dos grandes nomes da campanha.",
        `{clubCity} em festa. {oClub} fecha o ano com a ${crown}, e a torcida já trata {surname} como ídolo eterno.`,
        "{extf:clubTitles} títulos em uma única temporada. Nossa equipe acompanhou a comemoração {doClub} e conversou com {surname}, um dos protagonistas.",
      ],
      cover: [`{surname} e a ${crown}`, "O ano em que tudo deu certo", "{extf:clubTitles} taças, um camisa {shirt}"],
    };
  },

  double: (c) => {
    const { keeper, defender, young, veteran, stats } = profile(c);
    const continental = (c.seed.n.continental ?? 0) === 1;
    const league = article(c.seed.t.league ?? "");
    return {
      kicker: ["DOBRADINHA", continental ? "DOBRADINHA DE OURO" : "LIGA E MAIS UMA", "DOSE DUPLA", "DUAS VOLTAS OLÍMPICAS"],
      title: [
        "Dobradinha! {surname} e {oClub} levam {aComp} e a liga",
        continental ? "Do país ao continente: {surname} assina a dobradinha {doClub}" : "Liga e mais uma taça: {surname} assina a dobradinha {doClub}",
        "Festa em dobro: além da liga, {oClub} leva também {aComp}",
        "Uma taça era pouco: {surname} junta {aComp} ao título da liga",
        "Duas voltas olímpicas no mesmo ano, e {surname} no centro das duas",
        keeper
          ? "Goleiro de duas taças: {surname} fecha o gol na dobradinha {doClub}"
          : defender
            ? "Zaga de campeão: {surname} comanda a defesa na dobradinha {doClub}"
            : "Com {goalsText} no ano, {surname} carrega {oClub} à dobradinha",
        "{clubCity} comemora em dobro, e o nome da festa é {surname}",
        continental ? "{surname} põe {oClub} no topo do país e do continente" : "{surname} põe {oClub} no topo do país, e com taça extra",
        "{surname} em dose dupla: campeão da liga e {daComp}",
      ],
      shout: ["DOBRADINHA!", "DOSE DUPLA!", "DUAS DE UMA VEZ!", "BIS!", continental ? "DOBRADINHA DE OURO!" : "LIGA E TAÇA!", "SALDO: DUAS TAÇAS"],
      subtitle: [
        "{oClub} conquistou {t:titleList} em {season}, e {surname} foi protagonista nas duas campanhas.",
        `Com ${stats}, o camisa {shirt} foi decisivo na liga e também {naComp}.`,
        continental
          ? "Campeão nacional e continental no mesmo ano: o tipo de dobradinha que a torcida {doClub} espera a vida inteira."
          : "Regularidade na liga e frieza na hora de decidir a outra taça: a dobradinha {doClub} exigiu as duas coisas.",
        `${league.o} {t:league} veio na regularidade; {aComp}, na hora do aperto. Nas duas, {surname} deixou a marca.`,
      ],
      lead: [
        "Uma taça já seria motivo de festa. {oClub} quis duas: em {season}, o time levantou {t:titleList}, e {player} fez parte das duas histórias do começo ao fim.",
        `A dobradinha {doClub} tem a cara de {surname}. Com ${stats}, ele foi peça fixa num time que não deixou escapar nem a liga nem {aComp}.`,
        continental
          ? "Ganhar a liga é provar que é o melhor do país. Ganhar {aComp} é provar que é o melhor do continente. {oClub} de {surname} fez as duas coisas no mesmo ano."
          : "Ganhar a liga é provar regularidade. Ganhar {aComp} é provar que sabe decidir. {oClub} de {surname} provou as duas coisas em {season}.",
        `Na cidade, ninguém tirou a bandeira da janela: {oClub} juntou {aComp} ao título ${league.do} {t:league}, e {surname} esteve entre os mais aplaudidos das duas festas.`,
      ],
      body: [
        "Na liga, foram meses de regularidade, aquele trabalho de formiga que não rende vídeo bonito, mas enche a tabela. {surname} somou {appsText} na temporada e raramente saiu do time.",
        continental
          ? "{aComp} foi outro tipo de prova: viagem longa, estádio lotado do lado de lá, jogos em que um erro custa o ano inteiro. O time aguentou, e {surname} cresceu justamente nas noites grandes."
          : "{aComp} foi outro tipo de prova: nenhum dia ruim permitido, cada jogo valendo a temporada. O time passou por todas as etapas, e {surname} cresceu justamente quando a tensão aumentou.",
        keeper
          ? "Os números contam parte da história: {cleanText} em {appsText}, nota média {rating}. A outra parte está nas defesas que não viram estatística, aquelas que evitam o gol que mudaria o ano."
          : "Os números contam parte da história: {goalsText}, {assistsText}, nota média {rating}. A outra parte está nos jogos em que ele não marcou e, mesmo assim, saiu de campo como o melhor.",
        "Para a comissão técnica, a dobradinha confirma uma aposta. Desde a pré-temporada, o plano era disputar as duas frentes sem abrir mão de nenhuma, mesmo com o desgaste. Deu certo.",
        "Nas ruas, a festa teve duas edições. Na primeira, buzinaço e bandeira na janela. Na segunda, ninguém conseguiu dormir, e os bares perto do estádio só fecharam quando acabou o gelo.",
        "A corneta do outro lado da cidade tentou de tudo: arbitragem, tabela, sorte em sorteio. Mas não há argumento que apague duas taças na mesma temporada.",
        "Agora, a pergunta que circula é inevitável: dá para fazer mais? A diretoria evita falar em tríplice coroa, mas o assunto já tomou conta das conversas de arquibancada para a próxima temporada.",
        veteran
          ? "Aos {age} anos, {surname} vive uma temporada que muito jogador não vê na carreira inteira. No vestiário, os mais novos já brincam que ele só vai parar quando ganhar tudo."
          : young
            ? "Com {age} anos, {surname} já tem uma dobradinha no currículo. Os mais experientes do vestiário avisam: o garoto ainda nem chegou no auge."
            : "Aos {age} anos, {surname} chega ao ponto da carreira em que título deixa de ser sonho e vira cobrança. Em {season}, ele pagou a conta em dobro.",
      ],
      quote: [
        "Uma taça você comemora. Duas, você demora a acreditar.",
        continental
          ? "Desde criança eu via essas noites continentais pela TV. Agora estou na foto, com a medalha no peito."
          : "Ganhar a liga e mais uma taça no mesmo ano mostra que esse grupo não relaxa nunca.",
        "Ninguém aqui escolheu competição. A gente entrou em todas para ganhar.",
        "Dedico à minha família, que aguentou minha ausência em tanto jogo e tanta viagem.",
        "Deixa eu aproveitar. Daqui a pouco tem pré-temporada e todo mundo volta para o zero.",
        "A torcida empurrou a gente o ano inteiro. Essas duas taças são deles também.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Dobradinha não nasce numa noite. Nasce no treino de terça-feira que ninguém vê, e ele nunca faltou a um." },
        { who: "Diretor de futebol {doClub}", text: "Montamos o elenco pensando em disputar tudo. Duas taças são a prova de que o planejamento estava certo." },
        { who: "Companheiro de vestiário", text: "Ele é o primeiro a chegar e o último a sair. Quando a bola queima, é ele quem pede." },
        { who: "Torcedora símbolo {doClub}", text: "Fiz promessa: se viesse a dobradinha, ia a pé até o estádio. Já comprei o tênis." },
      ],
      fans: {
        home: [
          "DOBRADINHAAAAA",
          "{surname} vale cada centavo",
          "duas taças e o rival sem nenhuma, que delícia de ano",
          continental ? "campeão do país e do continente, pode ir dormir em paz" : "liga e mais uma taça, ano perfeito pra mim",
          "quem duvidou do {surname} no começo do ano tá quieto agora né",
          "o grito de é campeão saiu duas vezes esse ano, minha garganta não aguenta",
          "ano que vem tríplice coroa, anota aí",
          keeper ? "{surname} pegou tudo, até pensamento" : "{surname} decidindo jogo grande como quem toma café",
          "festa até segunda, chefe que me desculpe",
          "{nick} não tem limite",
        ],
        away: [
          "dobradinha com essa tabela até eu",
          "metade do campeonato foi no apito",
          "ano que vem o elenco desmancha e quero ver",
          "{surname} só jogou bem em jogo fácil",
          continental ? "a liga eles ganharam, o continental foi sorte pura" : "essa segunda taça aí nem conta",
          "vão comemorar até quando? já deu",
          "a gente ganha deles no clássico e fica tudo certo",
        ],
      },
      takes: {
        hype: [
          "Dobradinha é coisa de time grande de verdade! E o {surname} foi o símbolo disso: apareceu na liga e apareceu {naComp}!",
          continental
            ? "Campeão do país e do continente no mesmo ano! Isso aqui vai virar documentário, pode escrever!"
            : "Liga e mais uma taça no mesmo ano! Quem chamava esse elenco de limitado vai ter que pedir desculpas ao vivo!",
          "Se eu sou presidente {doClub}, eu renovo com o {surname} hoje, antes do jantar, com cláusula de estátua!",
        ],
        corneta: [
          "Dobradinha bonita, mas vamos lembrar: os rivais diretos passaram metade do ano se arrastando. Ganhar assim é mais fácil.",
          "O {surname} jogou bem, ninguém nega. Agora, chamar de craque da temporada já é exagero de quem gosta de manchete.",
          continental
            ? "Ganharam o continental, ótimo. Mas eu quero ver esse time no Mundial, contra quem joga bola de verdade."
            : "Sem o continental, essa dobradinha tem gosto de prêmio de consolação para um elenco desse tamanho.",
        ],
        analysis: [
          "A chave foi a profundidade do elenco: o técnico conseguiu rodar sem perder o padrão, e {surname} somou {appsText} sem cair de rendimento.",
          keeper
            ? "O dado mais importante é defensivo: {cleanText}. Em competição de pontos corridos, cada jogo sem sofrer gol é ponto guardado no banco."
            : "{surname} terminou com {goalsText} e {assistsText}. Mais do que o volume, chama atenção o momento: os gols dele saíram quando o placar estava apertado.",
          "Liga e mata-mata exigem coisas diferentes. Na liga, constância; no mata-mata, frieza. Esse time teve as duas, e isso raramente acontece no mesmo ano.",
        ],
      },
      poll: [
        { question: "A dobradinha de {season} é a maior conquista recente {doClub}?", yes: "É a maior", no: "Já teve melhor", yesShare: 61 },
        { question: "{surname} foi o melhor jogador {doClub} na temporada?", yes: "Foi ele", no: "Teve outro", yesShare: 57 },
        { question: "Vem tríplice coroa no ano que vem?", yes: "Vem", no: "Não vem", yesShare: 44 },
      ],
      radio: [
        "É campeão, torcida {doClub}! E pela segunda vez no mesmo ano, que ninguém aqui está sonhando!",
        "Duas taças, um só grito! {oClub} faz a dobradinha!",
        "E lá vem {surname} com a taça na mão, sorrindo de orelha a orelha!",
        continental
          ? "Do campeonato nacional para o continente! {oClub} não cabe mais dentro do próprio país!"
          : "Liga na estante e mais uma taça do lado! {oClub} fecha o ano de cabeça erguida e mão cheia!",
      ],
      chat: [
        "DOBRADINHAAAAAA",
        "eu falei no começo do ano que esse ano era nosso",
        "falou nada kkkkk",
        "alguém vai na festa do clube?",
        "vai ter carreata saindo da praça, bora",
        "{surname} merece renovar até se aposentar",
        "meu chefe é rival e hoje não veio trabalhar kkkk",
        "print da tabela pra guardar",
        continental ? "agora eu quero o mundial" : "ano que vem a gente busca o continental",
      ],
      notifications: [
        "Técnico {doClub}: \"Duas taças. Orgulho de você\"",
        "Pai: \"chorei nas duas, não conta pra ninguém\"",
        "+52 mil novos seguidores desde a última taça",
        "Empresário: \"Seu valor de mercado subiu. Depois a gente conversa\"",
        "Grupo da família mudou o nome para \"Dobradinha {season}\"",
      ],
      hashtags: ["Dobradinha", "{clubAbbr}Campeão", "DoseDupla", "Temporada{season}", "{surname}EmDobro", continental ? "DobradinhaDeOuro" : "LigaEMaisUma"],
      tv: [
        "Dobradinha {doClub}: o time conquistou {t:titleList} na temporada, com {player} entre os destaques.",
        "Festa em dobro para a torcida {doClub}. O time levantou mais uma taça e fechou {season} com dois títulos.",
        continental
          ? "Campeão nacional e continental. Nossa reportagem conta como {surname} ajudou {oClub} a chegar ao topo do país e do continente."
          : "Liga e mais uma taça na mesma temporada. Nossa reportagem conta como {surname} ajudou {oClub} a fazer a dobradinha.",
      ],
      cover: ["Dose dupla", "{surname}, o homem da dobradinha", "Duas taças, um ano para guardar"],
    };
  },

  "continental-glory": (c) => {
    const { keeper, defender, young, veteran, stats } = profile(c);
    const m = c.match;
    const comp = c.seed.competition ?? "";
    const lib = /Libertadores/.test(comp);
    const ucl = comp === "Champions League";
    const top = lib || /Champions League|Concacaf/.test(comp);
    const trophy = lib ? "a Glória Eterna" : ucl ? "a orelhuda" : "a taça continental";
    const prize = top ? "o título mais cobiçado do continente" : "uma taça continental";
    const beat = Boolean(m?.won && !m.draw);
    const pens = Boolean(m && c.vars.pens);
    const goals = m?.playerGoals ?? 0;
    const scored = goals > 0;
    const lastGoal = c.vars.minute ? (goals > 1 ? ", o último deles {minute}" : " {minute}") : "";
    const again = c.seed.repeat > 0;
    const finalBit = !m ? "" : beat ? "na vitória por {score} sobre {oOpp} na final" : pens ? "na final contra {oOpp}, decidida nos pênaltis" : "na final contra {oOpp}";
    return {
      kicker: [lib ? "GLÓRIA ETERNA" : ucl ? "NOITE DE ORELHUDA" : "TAÇA CONTINENTAL", "CAMPEÃO CONTINENTAL", "O CONTINENTE É DELE", m ? "NOITE DE FINAL" : "CAMPANHA HISTÓRICA"],
      title: [
        "{surname} põe {oClub} no topo do continente",
        beat
          ? "{oClub} vence {oOpp} por {score} e conquista {aComp}"
          : pens
            ? "Nos pênaltis, {oClub} bate {oOpp} e conquista {aComp}"
            : m
              ? "{oClub} supera {oOpp} e conquista {aComp}"
              : "{oClub} conquista {aComp}, e {surname} é o rosto do título",
        scored ? "{surname} marca na final, e {aComp} é {doClub}" : keeper ? "{surname} fecha o gol, e {aComp} é {doClub}" : "{surname} comanda, e {aComp} é {doClub}",
        lib ? "Glória Eterna: {surname} e {oClub} conquistam a América" : ucl ? "A orelhuda é {doClub}, e tem as digitais de {surname}" : "{aComp} é {doClub}, com a assinatura de {surname}",
        "Rei do continente: {surname} ergue {aComp}",
        "{clubCity} não dorme: {oClub} é campeão {daComp}",
        again ? "De novo! {surname} volta a erguer {aComp}" : "{surname} cruza fronteiras e volta com {aComp} na bagagem",
        veteran
          ? "Aos {age} anos, {surname} ainda decide e ergue {aComp}"
          : young
            ? "Aos {age} anos, {surname} já é campeão {daComp}"
            : "{surname} vive a noite mais importante do continente, e vence",
      ],
      shout: [lib ? "GLÓRIA ETERNA!" : ucl ? "A ORELHUDA É NOSSA!" : "TAÇA CONTINENTAL!", "DONO DO CONTINENTE!", "NOITE HISTÓRICA!", "PODE BORDAR A ESTRELA!", m ? "FINAL É COM ELE!" : "É CAMPEÃO!", "CONTINENTE A SEUS PÉS"],
      subtitle: [
        m
          ? `O camisa {shirt} esteve em campo ${finalBit}. Agora, tem ${prize} no currículo.`
          : `O camisa {shirt} foi peça central da campanha e agora tem ${prize} no currículo.`,
        `Com ${stats} na temporada, {surname} ajudou {oClub} a conquistar {aComp} em {season}.`,
        scored
          ? "Na final, {surname} marcou {matchGoalsExt} e saiu de campo como o nome da noite."
          : m && keeper
            ? "Na final contra {oOpp}, {surname} segurou a pressão quando o título parecia em risco."
            : m
              ? "Na final contra {oOpp}, {surname} jogou como se fosse a última partida da vida."
              : "Do primeiro ao último jogo da campanha, {surname} esteve à altura de cada noite grande.",
        "A madrugada virou festa: {oClub} é campeão {daComp}, e {surname} é um dos donos da taça.",
        `${trophy} tem novo dono, e a torcida {doClub} já canta o sobrenome do camisa {shirt}.`,
      ],
      lead: [
        beat
          ? "Foi {score} sobre {oOpp}, e foi histórico. {oClub} é campeão {daComp}, e {player} esteve no centro de uma das noites mais importantes da vida do clube."
          : pens
            ? "Foi no limite, como manda a tradição das finais: {score} no tempo normal e {pens} contra {oOpp}. {oClub} é campeão {daComp}, e {player} está na foto."
            : m
              ? "Não foi fácil, nem bonito, mas final não se joga para ser bonita. {oClub} superou {oOpp} e é campeão {daComp}, com {player} em campo."
              : "Campanha longa, viagens cansativas, noites de estádio hostil: {oClub} passou por tudo e é campeão {daComp}. No meio do caminho, {player} virou o nome que a torcida aprendeu a gritar.",
        `${trophy} tem endereço novo: {clubCity}. {oClub} conquistou {aComp} em {season}, e {surname}, com ${stats}, foi um dos pilares da campanha.`,
        scored
          ? `Na noite mais importante da temporada, {surname} fez o que se espera dos grandes: marcou {matchGoalsExt} ${finalBit} e entregou {aComp} {aoClub}.`
          : keeper
            ? `Na noite mais importante da temporada, {surname} fez o que se espera dos grandes goleiros: segurou a pressão ${finalBit} e garantiu {aComp} {aoClub}.`
            : "Na noite mais importante da temporada, {surname} fez o que se espera dos grandes: não se escondeu do jogo e ajudou a entregar {aComp} {aoClub}.",
        again
          ? "{player} volta a ser campeão continental. {oClub} conquistou {aComp}, e ele, que já conhecia o caminho, foi um dos guias do elenco."
          : veteran
            ? "Tem jogador que passa a carreira inteira esperando uma noite assim. {player}, aos {age} anos, viveu a dele: {oClub} é campeão {daComp}."
            : young
              ? "Com {age} anos, {player} já sabe o que é levantar {aComp}. {oClub} é campeão continental, e o garoto foi parte importante da campanha."
              : "{player} viveu em {season} a noite com que todo jogador sonha: {oClub} é campeão {daComp}, e ele está entre os protagonistas.",
      ],
      body: [
        beat
          ? "O placar de {score} conta só parte da história. Houve nervosismo nos primeiros minutos, silêncio nas arquibancadas, e então o time encontrou o jogo e não largou mais."
          : pens
            ? "A disputa de pênaltis teve de tudo: goleiro adivinhando o canto, cobrança com o coração na boca, torcedor de costas sem coragem de olhar. No fim, {pens}, e o banco inteiro invadiu o gramado."
            : m
              ? "Não teve goleada nem show. Teve suor, cartão, falta tática e um time inteiro disposto a sangrar pela taça. Contra {oOpp}, era isso que a final pedia."
              : "Foi uma campanha de sobrevivência: jogos fora de casa em ambiente hostil, viradas, noites em que tudo parecia perdido. {oClub} sobreviveu a todas e terminou com a taça.",
        scored
          ? `{surname} marcou {matchGoalsExt} na final${lastGoal}. Na comemoração, correu para a torcida e apontou para o céu, do jeito que fazia nos tempos de base.`
          : keeper
            ? "{surname} não precisou de milagre a cada minuto, mas fez as defesas que importavam, sempre na hora em que o adversário cresceu. Goleiro de final é isso: aparecer pouco e aparecer certo."
            : defender
              ? "Lá atrás, {surname} foi um muro. Ganhou dividida, cortou cruzamento, organizou a linha e, nos minutos finais, era quem mais gritava com os companheiros."
              : m
                ? "Mesmo sem marcar na final, {surname} foi peça fundamental: ocupou espaço, ganhou disputa, segurou a bola quando o time precisava respirar."
                : "Sem precisar de holofote, {surname} foi peça fundamental na campanha: ocupou espaço, ganhou disputa, segurou a bola quando o time precisava respirar.",
        `Na temporada, {surname} somou ${stats}, nota média {rating}. Nos jogos do continental, a régua subiu, e ele subiu junto.`,
        lib
          ? "{aComp} tem um peso que não se explica para quem não viveu: viagem, catimba, estádio que treme. Ganhar a Glória Eterna é entrar para um grupo muito pequeno de jogadores que a torcida nunca esquece."
          : ucl
            ? "{aComp} é o palco onde todo jogador quer estar. Ganhar a orelhuda é entrar para uma galeria de nomes que o futebol inteiro respeita, e {surname} agora tem lugar nela."
            : top
              ? "{aComp} é o topo do continente, e {oClub} está lá em cima. Para quem acompanhou a campanha desde o primeiro jogo, ninguém chegou tão longe por acaso."
              : "Tem quem chame de torneio de segundo escalão. Pergunte à torcida {doClub} se ela concorda. Taça continental é taça continental, e o nome do clube está gravado nela para sempre.",
        "Na cidade, a festa começou antes do apito final e não tinha hora para acabar. Telões na praça, buzinaço, fogos. Quem não conseguiu ingresso assistiu de qualquer jeito: no bar, no celular, no rádio de pilha do avô.",
        "Nos bastidores, o título vale mais que a taça: premiação, vaga em novas competições, vitrine para o elenco. {surname}, segundo pessoas próximas, já recebeu sondagens, mas o discurso é de quem quer continuar fazendo história {noClub}.",
        m
          ? "Do lado {doOpp}, o silêncio. Jogadores sentados no gramado, torcedores olhando para o nada. Final é assim: alguém precisa chorar, e desta vez não foi a torcida {doClub}."
          : "Pelo caminho ficaram adversários tradicionais e favoritos de todo começo de temporada. {oClub} eliminou um a um, sem pedir licença.",
        again
          ? "Para {surname}, a sensação é conhecida, mas não menos especial. Ser campeão continental {deNovo} é coisa para pouca gente, e ele faz questão de dizer que esta vale tanto quanto a primeira."
          : veteran
            ? "Aos {age} anos, {surname} ouviu mais de uma vez que o tempo dele tinha passado. Respondeu na noite mais importante do continente, com a medalha no peito."
            : "No vestiário, a festa teve música alta, banho de água gelada e um coro com o sobrenome do camisa {shirt}. Ele riu, chorou e só largou a taça para tirar foto com a família.",
      ],
      quote: [
        lib
          ? "Desde moleque eu sonhava com a Glória Eterna. Hoje eu toquei nela."
          : ucl
            ? "Eu ouvia aquela música antes dos jogos pela TV e ficava arrepiado. Hoje eu levantei a taça."
            : "Taça continental não se ganha todo ano. Eu vou guardar essa noite pelo resto da vida.",
        m ? "Quando o juiz apitou, eu não sabia se ria ou se chorava. Fiz os dois." : "Quando a ficha caiu, eu não sabia se ria ou se chorava. Fiz os dois.",
        "Esse título é de quem acreditou quando ninguém apostava na gente lá no começo da competição.",
        scored
          ? "O gol é meu, mas a taça é de todo mundo. Sem os companheiros, eu não chego nem perto da área."
          : keeper
            ? "Goleiro só aparece quando falha. Hoje eu quero aparecer só na foto com a taça."
            : "Não importa quem marca. Importa quem levanta a taça, e hoje fomos todos nós.",
        "Liguei para a minha mãe antes de entrar no ônibus. Ela só conseguia dizer meu nome e chorar.",
        top ? "Agora quero o mundo. Sem pressa, mas quero." : "Agora eu quero a taça principal do continente. Sem pressa, mas quero.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Ele tem estômago para final. Tem jogador que trava, ele cresce. Isso não se ensina." },
        { who: "Presidente {doClub}", text: "O nome dele já está gravado na história do clube. Vamos fazer tudo para que continue aqui." },
        m
          ? { who: "Técnico {doOpp}", text: "Perdemos para um grande time. O {surname} foi um problema que a gente não conseguiu resolver." }
          : { who: "Ex-companheiro de base", text: "Desde pequeno ele dizia que ia ganhar o continente. A gente ria. Ninguém ri mais." },
        { who: "Torcedor símbolo {doClub}", text: "Viajei de ônibus, dormi na rodoviária, gastei o que não tinha. Valeu cada centavo." },
      ],
      fans: {
        home: [
          lib ? "GLÓRIA ETERNAAAAA" : ucl ? "A ORELHUDA É NOSSAAAA" : "CAMPEÃO CONTINENTAL, SIM SENHOR",
          "{surname} você é eterno",
          "pode bordar mais uma estrela no escudo",
          beat ? "{score} na final, nem dá pra acreditar" : pens ? "nos pênaltis pra ter mais emoção, é a cara do nosso time" : "não precisa ser bonito, precisa ganhar",
          "chorei igual criança no sofá",
          top ? "mundial, estamos chegando" : "ano que vem é a principal, anota",
          "quem viu, viu. quem não viu vai ouvir falar pro resto da vida",
          "eu falei que esse ano era nosso desde a primeira fase",
          scored ? "o gol do {surname} vai passar no meu velório" : keeper ? "{surname} fechou a casinha na hora que precisava" : "{surname} jogou por três hoje",
          "vou trabalhar amanhã de camisa e ninguém me tira",
        ],
        away: [
          "comemorando taça continental como se fosse copa do mundo",
          "foi no apito e todo mundo viu",
          m ? "{oOpp} entregou, só isso" : "pegaram chave fácil o torneio inteiro",
          top ? "quero ver no mundial, lá o buraco é mais embaixo" : "taça de segunda prateleira e já tão se achando",
          "{surname} supervalorizado, decidiu nada",
          "ano que vem vão cair cedo, anota",
          "chorei de rir com a festa deles, parece que nunca ganharam nada",
        ],
      },
      takes: {
        hype: [
          "Isso é tamanho de clube! {oClub} no topo do continente, e o {surname} jogando como veterano de mil finais!",
          lib
            ? "A Glória Eterna não é para qualquer um! Tem que ter coração, tem que ter catimba, tem que ter camisa. {oClub} teve tudo isso!"
            : "Pode falar o que quiser, mas taça continental muda a história de um clube. Hoje {oClub} virou outro clube!",
          scored
            ? "Gol em final continental! Isso fica na parede de casa, no álbum, na memória do torcedor. {surname} está eternizado!"
            : "Não precisa fazer gol para ser o melhor da final! O {surname} jogou demais, e quem entende de futebol viu!",
        ],
        corneta: [
          "Calma. O adversário da final estava longe de ser um bicho-papão. Ganhar é mérito, mas não vamos vender como façanha do século.",
          "O {surname} foi bem na reta final, beleza. Mas na primeira fase eu vi ele sumido em jogo importante. Memória curta não é comigo.",
          top
            ? "Agora é pagar o preço: Mundial, calendário apertado, elenco cansado. Vamos ver se a comemoração não vira ressaca."
            : "Taça bonita, mas é a segunda prateleira do continente. O torcedor que comemore, mas a diretoria tem que mirar mais alto.",
        ],
        analysis: [
          "O que decidiu a campanha foi a solidez fora de casa. O time aprendeu a sofrer sem perder a organização, e {surname} foi peça-chave nesse equilíbrio.",
          keeper
            ? "Os números do {surname} explicam muito: {cleanText} na temporada. Em mata-mata, goleiro seguro vale meio título."
            : "Na temporada, {surname} somou {goalsText} e {assistsText}. No mata-mata, o volume cai e o peso de cada lance aumenta. Ele soube escolher os momentos.",
          m
            ? "Na final, o detalhe tático foi o controle do meio-campo nos momentos de pressão {doOpp}. {oClub} não se desesperou e esperou a hora certa."
            : "Campanha continental se ganha com elenco: rodízio no campeonato nacional, força máxima nas noites de mata-mata. A comissão técnica administrou isso muito bem.",
        ],
      },
      poll: [
        { question: "Esse é o maior título da carreira de {surname}?", yes: "É o maior", no: "Vem coisa maior", yesShare: 66 },
        top
          ? { question: "{oClub} vai ganhar o Mundial?", yes: "Vai", no: "Não vai", yesShare: 47 }
          : { question: "{oClub} vai brigar pela taça principal do continente no ano que vem?", yes: "Vai", no: "Não vai", yesShare: 42 },
        { question: "Quem foi o nome da campanha?", yes: "{surname}", no: "O técnico", yesShare: 58 },
      ],
      radio: [
        "Acabou! Acabou! {oClub} é campeão {daComp}!",
        "Pode chorar, torcedor, que hoje o choro é de alegria!",
        lib ? "É da América! A Glória Eterna é {doClub}!" : "O continente inteiro se curva: {oClub} é o campeão!",
        scored ? "E o nome da noite tem sobrenome: {surname}! Gol dele na final, taça na mão!" : "Olha {surname} abraçado na taça, não solta por nada!",
      ],
      chat: [
        "CAMPEÃÃÃÃO",
        "to tremendo até agora",
        "alguém filma a festa na praça e manda aqui",
        "MEU PAI TÁ CHORANDO",
        "nunca mais reclamo do técnico, juro",
        "jurou nada kkkkkk",
        beat ? "{score} NA FINAL, VOCÊS TÊM NOÇÃO?" : pens ? "meu coração não aguenta mais pênalti, mas valeu" : "sofri o ano inteiro e valeu cada minuto",
        "{surname} merece um busto na sede",
        top ? "agora bora pro mundial" : "ano que vem a gente vai atrás da principal",
      ],
      notifications: [
        "Mãe: \"meu filho campeão continental, ainda não acredito\"",
        "Você foi marcado em milhares de vídeos da festa",
        "Presidente {doClub}: \"Obrigado. Você é eterno nesta casa.\"",
        "Empresário: \"Agora o telefone não para. Comemora que amanhã a gente fala\"",
        m ? "Capitão {doOpp}: \"Parabéns, mereceram\"" : "Ex-técnico da base: \"Eu sabia. Sempre soube.\"",
      ],
      hashtags: [lib ? "GlóriaEterna" : ucl ? "Orelhuda" : "CampeãoContinental", "{clubAbbr}Campeão", "{surname}Eterno", "NoiteHistórica", "Temporada{season}", "DonoDoContinente"],
      tv: [
        "{oClub} é campeão {daComp}. {player} foi um dos destaques da campanha, e a festa toma conta das ruas.",
        m
          ? "Noite histórica: na final contra {oOpp}, {oClub} garantiu {aComp}. Veja os melhores momentos e a festa da torcida."
          : "Noite histórica para {oClub}, que conquistou {aComp}. Veja a trajetória do time e a festa da torcida.",
        "O continente tem novo campeão. Nossa equipe acompanhou a comemoração {doClub} e conversou com {surname}.",
      ],
      cover: ["{surname}, dono do continente", lib ? "A Glória Eterna de {surname}" : "{surname} e a noite que valeu uma carreira", "O continente a seus pés"],
    };
  },

  "club-world-champion": (c) => {
    const { keeper, defender, young, veteran, stats } = profile(c);
    const m = c.match;
    const beat = Boolean(m?.won && !m.draw);
    const pens = Boolean(m && c.vars.pens);
    const goals = m?.playerGoals ?? 0;
    const scored = goals > 0;
    const lastGoal = c.vars.minute ? (goals > 1 ? ", o último deles {minute}" : " {minute}") : "";
    const again = c.seed.repeat > 0;
    return {
      kicker: ["CAMPEÃO DO MUNDO", "TOPO DO PLANETA", "AGORA TEM MUNDIAL", m ? "NOITE MUNDIAL" : "O MUNDO É DELES"],
      title: [
        "{surname} e {oClub} são campeões do mundo",
        beat
          ? "{oClub} vence {oOpp} por {score} e conquista o mundo"
          : pens
            ? "Nos pênaltis, {oClub} bate {oOpp} e é campeão do mundo"
            : m
              ? "{oClub} supera {oOpp} e é campeão do mundo"
              : "{oClub} é campeão do mundo, e {surname} é o rosto do título",
        "O mundo é {doClub}, com a assinatura de {surname}",
        scored
          ? "{surname} marca na final, e {oClub} vai ao topo do planeta"
          : keeper
            ? "{surname} fecha o gol, e {oClub} vai ao topo do planeta"
            : "{surname} comanda, e {oClub} vai ao topo do planeta",
        "Agora tem Mundial: {oClub} de {surname} é campeão do mundo",
        "{clubCity}, capital do mundo: {oClub} conquista {aComp}",
        "{surname} leva {oClub} ao título mais alto que um clube pode sonhar",
        veteran ? "Aos {age} anos, {surname} chega ao topo do mundo" : young ? "Aos {age} anos, {surname} já é campeão do mundo" : "{surname} encerra o ano no topo do planeta com {oClub}",
        "Não cabe mais no país: {oClub} de {surname} é dono do mundo",
      ],
      shout: ["CAMPEÃO DO MUNDO!", "O MUNDO É NOSSO!", "AGORA TEM MUNDIAL!", "TOPO DO PLANETA!", "DONO DO MUNDO!", "O PLANETA SE CURVA!"],
      subtitle: [
        m
          ? "Na final contra {oOpp}, {oClub} confirmou o título mundial, e {surname} esteve no centro da festa."
          : "{oClub} conquistou {aComp}, e {surname} esteve no centro da campanha.",
        `Com ${stats} na temporada, o camisa {shirt} fechou o ano no lugar mais alto que um clube pode alcançar.`,
        "A torcida {doClub} não precisa mais ouvir a pergunta que todo rival adora fazer: agora tem Mundial.",
        scored
          ? "Na decisão, {surname} marcou {matchGoalsExt} e virou personagem de uma noite que vai ser contada por gerações."
          : keeper
            ? "Na decisão, {surname} segurou o que tinha de segurar e virou personagem de uma noite que vai ser contada por gerações."
            : "Para a torcida {doClub}, a madrugada virou carnaval: o clube é campeão do mundo.",
      ],
      lead: [
        beat
          ? "Foi {score} sobre {oOpp} na final, e o mundo ficou pequeno. {oClub} é campeão {daComp}, e {player} está no meio da foto."
          : pens
            ? "Foi preciso ir aos pênaltis: {score} no tempo normal e {pens} contra {oOpp}. {oClub} é campeão do mundo, e {player} viveu cada segundo."
            : m
              ? "Final de Mundial não é para ser bonita, é para ser ganha. {oClub} superou {oOpp} e é campeão do mundo, com {player} em campo."
              : "{oClub} é campeão {daComp}. Depois de uma campanha sem margem para erro, {player} pode dizer que, por uma temporada, fez parte do melhor time do planeta.",
        "Tem título que se comemora na cidade. Tem título que se comemora no país. E tem o que {oClub} conquistou em {season}: o mundo inteiro. {surname} foi um dos responsáveis.",
        `O camisa {shirt} fecha a temporada com ${stats} e uma medalha que pouquíssimos jogadores têm em casa: a de campeão do mundo.`,
        veteran
          ? "Aos {age} anos, {player} ainda tinha um degrau para subir. Subiu: {oClub} é campeão do mundo."
          : young
            ? "Com {age} anos, {player} já está no topo do mundo. {oClub} conquistou o Mundial, e o garoto teve participação de gente grande."
            : "Do campinho de bairro ao topo do planeta: {player} é campeão do mundo com {oClub}.",
      ],
      body: [
        beat
          ? "O placar de {score} não mostra o nervosismo dos primeiros minutos. Do outro lado estava {oOpp}, time acostumado a decisões, e {oClub} precisou de paciência antes de impor o próprio jogo."
          : pens
            ? "Os pênaltis foram uma tortura à parte. Cada cobrança parecia durar um minuto inteiro. No fim, {pens}, e o banco inteiro invadiu o gramado."
            : m
              ? "Não foi uma final de lances bonitos. Foi de disputa, de entrega, de cada dividida tratada como a última. Contra {oOpp}, {oClub} não piscou."
              : "A campanha no Mundial foi curta e implacável: poucos jogos, nenhuma margem para erro, adversários que só aparecem uma vez na vida. {oClub} passou por todos.",
        scored
          ? `{surname} marcou {matchGoalsExt} na final${lastGoal}. Correu para a bandeirinha de escanteio, ajoelhou e ficou ali, olhando para a arquibancada, como quem quer gravar a cena para sempre.`
          : keeper
            ? "{surname} foi a calma de um time que tremia nos primeiros minutos. Cada bola segura no alto, cada saída rápida com as mãos, devolvia o ar para os companheiros."
            : defender
              ? "{surname} foi a calma lá atrás. Ganhou no alto, antecipou, cobrou posicionamento e, quando a pressão apertou, foi quem mais falou dentro de campo."
              : m
                ? "{surname} não marcou na final, mas foi dos que mais correram. Quando o time precisava de alguém para segurar a bola e ganhar tempo, era nele que a bola parava."
                : "{surname} foi dos que mais correram na campanha. Quando o time precisava de alguém para segurar a bola e ganhar tempo, era nele que a bola parava.",
        "Para o torcedor {doClub}, o título tem sabor de resposta a toda zoeira de rival. Na sala de troféus, a taça nova brilha mais que todas.",
        `Na temporada, {surname} somou ${stats}, nota média {rating}. Mas número nenhum descreve a sensação de ouvir o próprio nome entre os campeões do mundo.`,
        "A cidade parou. Telões, carreata, gente de pijama na rua de madrugada. Na volta da delegação, o aeroporto foi tomado por uma multidão que cantava o nome de cada jogador, e o do camisa {shirt} foi dos mais gritados.",
        "Nos bastidores, a conquista muda patamares: premiação, ranking, vitrine para o mundo inteiro. Empresários do exterior já perguntam por {surname}, mas a diretoria {doClub} avisa que não há negociação em pauta.",
        m
          ? `Do lado {doOpp}, a frustração era visível. Um dos jogadores, ainda no gramado, admitiu: "A gente sabia que eles tinham o {surname} e mesmo assim não conseguimos ${keeper ? "passar por ele" : "segurar"}."`
          : "Os favoritos ficaram pelo caminho, e as previsões de antes do torneio viraram piada nas redes da torcida {doClub}.",
        again
          ? "Para {surname}, a sensação não é nova, mas não cansa: é campeão do mundo {deNovo}, coisa para pouquíssima gente."
          : veteran
            ? "Aos {age} anos, {surname} ouve a palavra aposentadoria cada vez mais perto. Se ela chegar, chega com o título mais alto possível no currículo."
            : young
              ? "Com {age} anos, ele já tem no currículo o que muitos craques nunca conseguiram. O desafio agora é outro: não se acostumar."
              : "Aos {age} anos, {surname} vive a melhor fase da carreira. E fase boa, no futebol, tem cara de taça: a mais alta de todas, erguida com a camisa {doClub}.",
      ],
      quote: [
        "Campeão do mundo. Eu vou repetir isso a noite toda para ver se acredito.",
        "Quando eu era criança, jogava bola na rua e narrava: final do Mundial, ele domina, ele chuta... Hoje não precisei narrar.",
        m ? "Respeito muito {oOpp}. Mas hoje era o nosso dia, a gente sentiu isso desde o aquecimento." : "A gente sentiu desde a chegada que era o nosso ano. Ninguém deixou o pé tremer.",
        scored
          ? "Fiz gol em final de Mundial. Pode me chamar de sonhador, mas eu já tinha visto esse gol na minha cabeça."
          : keeper
            ? "Goleiro não comemora defesa no Mundial, comemora taça. Hoje eu comemorei as duas coisas."
            : "Não importa quem fez o gol. A medalha é a mesma para todo mundo, e ela é linda.",
        "Minha família está aqui. Meu pai me deu a primeira bola, e hoje eu dei a ele uma medalha.",
        "Agora ninguém tira isso da gente. Pode passar o tempo que for: campeão do mundo.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Ele joga final como quem joga pelada com os amigos. Leve, solto, sem medo. Isso é raro." },
        { who: "Presidente {doClub}", text: "Hoje o nome do nosso clube é lido em todo canto do planeta. E o {surname} faz parte disso para sempre." },
        m
          ? { who: "Zagueiro {doOpp}", text: keeper ? "Chutamos de todo jeito, e ele estava sempre lá. Hoje ele fechou o gol." : "Ele não deu sossego para a gente a noite inteira. Tem que dar os parabéns." }
          : { who: "Ex-treinador da base", text: "Eu levava ele de carona para o treino. Hoje assisti pela TV e chorei como se fosse meu filho." },
        { who: "Torcedor símbolo {doClub}", text: "Atravessei meio mundo para ver isso. Vendi o carro. Faria tudo de novo amanhã." },
      ],
      fans: {
        home: [
          "CAMPEÃO DO MUNDOOOOO",
          "agora tem mundial, pode perguntar de novo",
          "o planeta é nosso e o {surname} tem a chave",
          "eu chorei, minha mãe chorou, o cachorro latiu, a família toda emocionada",
          "mundial no peito, rival no chão",
          beat ? "{score} na final do mundo, ninguém segura" : pens ? "mundial nos pênaltis, tem que ter coração forte pra torcer pra esse time" : "campeão do mundo do jeito que der",
          "vou emoldurar o jornal de amanhã",
          "{surname} nunca mais paga um café nessa cidade",
          "o mundo é pequeno pra gente",
          "tem rival apagando as redes sociais agora, que delícia",
        ],
        away: [
          "mundial de verdade era o de antigamente",
          "torneio de fim de ano valendo título mundial kkkk",
          "comemorando como se fosse copa do mundo, calma",
          m ? "{oOpp} veio de férias, só pode" : "pegaram chave facinha, quero ver no ano que vem",
          "{surname} só apareceu porque o resto do time carregou",
          "daqui a um mês ninguém lembra",
        ],
      },
      takes: {
        hype: [
          "Campeão do mundo! Não existe título acima disso para um clube! {oClub} está no topo do planeta, e o {surname} está na foto, no centro!",
          "Quem disse que não dava para competir com os gigantes do mundo? Isso aqui é resposta dentro de campo!",
          scored
            ? "Gol em final de Mundial! Tem jogador que passa a vida inteira jogando e não chega nem perto disso!"
            : "Não precisa de gol para ser gigante numa final de Mundial! O {surname} jogou com a maturidade de quem já nasceu pronto!",
        ],
        corneta: [
          "Respeito o título, mas vamos com calma: Mundial com poucos jogos tem muito de sorte de sorteio. Não dá para transformar isso em hegemonia.",
          "O {surname} foi bem, mas o melhor em campo foi outro. A imprensa adora escolher o protagonista antes do jogo.",
          "Agora quero ver segurar o elenco. Depois de título mundial, o telefone toca e o vestiário começa a sonhar com outros ares.",
        ],
        analysis: [
          "A estratégia foi clara: bloco compacto nos primeiros minutos, saída rápida pelos lados e muita paciência. {oClub} não tentou ser quem não é, e isso fez a diferença.",
          keeper
            ? "Em torneio curto, goleiro decide. {surname} chegou com {cleanText} na temporada e manteve o nível quando a pressão era máxima."
            : "Em torneio curto, o detalhe decide. {surname} terminou a temporada com {goalsText} e {assistsText}, mas o mais importante foi a tomada de decisão nas jogadas que valiam o mundo.",
          "O título mundial é o reflexo de um projeto: elenco montado com antecedência, comissão técnica estável e jogadores que chegaram no auge na hora certa.",
        ],
      },
      poll: [
        { question: "Este é o maior título da história {doClub}?", yes: "É o maior", no: "Tem outro", yesShare: 72 },
        { question: "{surname} merecia ser eleito o melhor jogador do torneio?", yes: "Merecia", no: "Teve melhor", yesShare: 55 },
        { question: "O elenco campeão do mundo vai se manter para a próxima temporada?", yes: "Vai", no: "Vai desmanchar", yesShare: 36 },
      ],
      radio: [
        "Acabou! O mundo é {doClub}!",
        "Pode soltar o foguete, torcedor, que hoje é dia de campeão do mundo!",
        scored ? "E tem o dedo de {surname} nessa taça, tem o gol dele no Mundial!" : "Olha {surname} chorando abraçado à taça, emoção pura!",
        "Do bairro mais distante da cidade até o outro lado do planeta, todo mundo ouviu: {oClub} campeão do mundo!",
      ],
      chat: [
        "CAMPEÃO DO MUNDO, GENTE",
        "to sem voz",
        scored ? "manda o vídeo do gol do {surname} aí" : "manda o vídeo da taça subindo aí",
        "alguém aí tá no aeroporto esperando o time?",
        "eu vou, levo bandeira",
        "{surname} PRA PRESIDENTE",
        "meu filho vai se chamar {surname}, já decidi",
        "minha esposa disse que não kkkkk",
        "quem perguntar se tem mundial, manda print desse grupo",
      ],
      notifications: [
        "Mãe: \"campeão do mundo, meu filho. CAMPEÃO DO MUNDO.\"",
        "Presidente {doClub}: \"Gratidão eterna. Você colocou nosso nome no mapa do mundo.\"",
        "Você ganhou milhares de seguidores de outros países desde a final",
        "Técnico da seleção {doCountry} curtiu sua foto com a taça",
        "Empresário: \"Tem clube grande ligando de fora. Comemora, amanhã a gente vê\"",
      ],
      hashtags: ["CampeãoDoMundo", "AgoraTemMundial", "{clubAbbr}NoTopo", "{surname}Mundial", "Temporada{season}", "DonoDoMundo"],
      tv: [
        "{oClub} é campeão do mundo. {player} foi um dos destaques do título, que parou a cidade.",
        m
          ? "Na final contra {oOpp}, {oClub} chegou ao título mundial. Veja os lances decisivos e a comemoração no vestiário."
          : "{oClub} conquistou {aComp}. Veja os lances decisivos da campanha e a comemoração no vestiário.",
        "Festa mundial: milhares de torcedores {doClub} tomaram as ruas. Nossa equipe acompanhou a chegada dos campeões.",
      ],
      cover: ["{surname}, campeão do mundo", "O mundo a seus pés", "A noite em que {oClub} conquistou o planeta"],
    };
  },

  "first-title": (c) => {
    const { keeper, young, veteran, stats } = profile(c);
    const national = c.seed.n.national === 1 || NATIONAL.test(c.seed.competition ?? "");
    const team = national ? { do: "{doCountry}", pelo: "{peloCountry}" } : { do: "{doClub}", pelo: "{peloClub}" };
    return {
      kicker: ["PRIMEIRA TAÇA", "O PRIMEIRO NINGUÉM ESQUECE", veteran ? "VALEU A ESPERA" : young ? "PRIMEIRA DE MUITAS?" : "ENFIM CAMPEÃO", "MEDALHA NO PESCOÇO"],
      title: [
        "Primeiro título da carreira: {surname} conquista {aComp}",
        "O primeiro ninguém esquece: {surname} é campeão {daComp}",
        veteran
          ? "Aos {age} anos, {surname} enfim levanta a primeira taça"
          : young
            ? "Aos {age} anos, {surname} já tem a primeira taça na estante"
            : "{surname} desencanta e levanta a primeira taça da carreira",
        "Do campinho de terra à taça: {surname} é campeão pela primeira vez",
        `Choro liberado: {surname} ganha o primeiro título ${team.pelo}`,
        "Primeira taça, primeira volta olímpica: {surname} chora como campeão",
        "{surname} tira o zero da estante: é campeão {daComp}",
        "A primeira medalha de {surname} tem gosto de {comp}",
        "{surname} entra para a lista dos campeões, e a família inteira chora junto",
      ],
      shout: ["É CAMPEÃO, MÃE!", young ? "ESTREIA DE OURO!" : "DESENCANTOU!", "PRIMEIRA DE MUITAS!", young ? "CHORA, MENINO!" : "CHORA, CAMPEÃO!", "MEDALHA NO PEITO!", "TÁ NA ESTANTE!"],
      subtitle: [
        veteran
          ? `Depois de muita estrada, o camisa {shirt} conquista {aComp} ${team.pelo} e, aos {age} anos, ganha o primeiro título da carreira.`
          : young
            ? `Com apenas {age} anos, o camisa {shirt} conquista {aComp} ${team.pelo} e abre a galeria de troféus.`
            : `O camisa {shirt} conquista {aComp} ${team.pelo} e, enfim, abre a galeria de troféus da carreira.`,
        `Com ${stats} na temporada, {surname} tem agora o que faltava: uma medalha de campeão.`,
        "A primeira taça de {surname} veio {naComp}, e a primeira pessoa para quem ele ligou foi a mãe.",
        "No celular, mensagens de todo canto: o técnico da escolinha, os amigos de infância, a professora do colégio. Todo mundo quis dar parabéns.",
      ],
      lead: [
        "Ele já tinha vivido gol, vitória e aplauso. Faltava uma coisa. Em {season}, {player} conquistou {aComp} e, agora, pode dizer: sou campeão.",
        `O primeiro a gente nunca esquece. {player} levantou {aComp} ${team.pelo} e viveu, aos {age} anos, a noite com que sonhava desde que calçou a primeira chuteira.`,
        veteran
          ? "Tem jogador que ganha título cedo. Tem jogador que espera. {player} esperou, e aos {age} anos a recompensa chegou: {aComp}, a primeira taça da carreira."
          : young
            ? "Tem jogador que espera uma carreira inteira. {player} não precisou: aos {age} anos, já levantou {aComp}, a primeira taça de uma galeria que promete crescer."
            : "Não foi cedo nem tarde: foi na hora certa. Aos {age} anos, {player} conquistou {aComp}, o primeiro título da carreira.",
        "Quando o apito final soou, {surname} se ajoelhou no gramado e ficou ali um tempo, sozinho, enquanto a festa acontecia em volta. Era o primeiro título da carreira, e ele queria guardar cada segundo.",
      ],
      body: [
        "A história começa bem antes de {season}. Começa num campinho de terra, com trave de chinelo e bola murcha, onde um menino jurava para os amigos que um dia seria campeão. Os amigos riam. Hoje, mandam mensagem de parabéns.",
        "A mãe lavava o uniforme toda noite, porque ele só tinha um. O pai fazia hora extra para pagar a passagem até o treino. Na primeira entrevista como campeão, foi neles que {surname} pensou.",
        `Dentro de campo, a temporada foi de afirmação: ${stats}, nota média {rating}. Números de quem não chegou ao título de carona, mas ajudou a construí-lo.`,
        veteran
          ? "Aos {age} anos, {surname} já tinha ouvido que o tempo dele tinha passado. Não deu ouvidos. Continuou treinando como se a primeira taça estivesse logo ali, e estava."
          : young
            ? "Com {age} anos, {surname} ainda tem cara de menino, e chorou como menino quando a taça chegou às mãos dele. Os veteranos do elenco fizeram questão de deixá-lo levantar primeiro."
            : "Aos {age} anos, {surname} já era respeitado, mas carregava o rótulo incômodo de jogador sem título. Esse peso ficou no vestiário, junto com a camisa encharcada.",
        national
          ? "Vestir a camisa {doCountry} já era um sonho. Ganhar com ela é outra coisa: é ouvir o hino com a medalha no peito e saber que o país inteiro comemora junto."
          : "No vestiário, os companheiros prepararam o trote clássico de primeira taça: banho de água gelada, refrigerante na cabeça e um coro com o sobrenome dele. {surname} aguentou tudo rindo.",
        "Do outro lado da linha, a família. A chamada de vídeo tinha a avó, os tios, os primos e um cachorro latindo. A mãe não conseguia falar. O pai só repetia: \"eu falei, eu falei\".",
        "A medalha, segundo ele, vai ficar na casa dos pais, ao lado da primeira chuteira e de uma foto da escolinha. \"É lá que ela tem que estar\", explicou, já com a voz falhando.",
        "Agora vem a parte difícil: ganhar de novo. Mas isso fica para outra temporada. Hoje, {surname} só quer dormir com a medalha no pescoço.",
      ],
      quote: [
        "Eu sonhei com isso a vida inteira. Agora que aconteceu, parece que ainda estou sonhando.",
        "A primeira pessoa que eu liguei foi minha mãe. Ela não conseguiu falar nada, só chorava. Eu também.",
        veteran
          ? "Muita gente me disse que eu ia parar sem título. Eu nunca acreditei nisso."
          : young
            ? "Eu ainda sou novo, sei que tenho muito a aprender. Mas essa ninguém tira de mim."
            : "Eu cansei de ver os outros levantando taça. Hoje fui eu.",
        "Essa medalha vai para a casa dos meus pais. Eles merecem mais do que eu.",
        "Lembrei do campinho perto de casa, da bola murcha, dos meus amigos. Isso aqui é de todos eles.",
        national
          ? "Ganhar com a camisa {doCountry} é a maior honra que existe. Meu primeiro título tinha que ser assim."
          : "Ganhar com essa camisa, nesse clube, com essa torcida... meu primeiro título não podia ser em outro lugar.",
      ],
      voices: [
        { who: "Mãe de {surname}", text: "Ele dormia abraçado na bola. Eu dizia: um dia você vai abraçar uma taça. Hoje ele abraçou." },
        { who: `Técnico ${team.do}`, text: "Fiquei feliz por todos, mas confesso que por ele um pouco mais. Ele merecia esse título." },
        { who: "Primeiro treinador de {surname}", text: "Na escolinha ele já era o último a ir embora. Pedia para treinar até escurecer." },
        { who: "Amigo de infância", text: "A gente jogava descalço na rua. Hoje ele é campeão e ainda responde no grupo dos amigos. É o mesmo cara." },
      ],
      fans: {
        home: [
          veteran ? "o veterano é campeão!!!" : "o menino é campeão!!!",
          young ? "primeira de muitas, anota" : veteran ? "demorou mas chegou, ninguém merece mais" : "tava devendo essa pra ele mesmo",
          "{surname} chorando no gramado acabou comigo",
          "a mãe dele no vídeo me quebrou",
          "lembro dele estreando e errando passe, olha ele agora",
          "sempre acreditei nesse cara",
          "mentira, você xingava ele toda semana kkkk",
          "primeira taça a gente nunca esquece, nem a gente nem ele",
          keeper ? "nosso goleiro campeão, que orgulho" : "{surname} merecia demais",
          "agora é colecionar",
        ],
        away: [
          "primeiro título e já acha que é craque",
          "taça é do time, ele só tava em campo",
          "pra quem tinha zero, um parece muito",
          "chorou mais que jogou kkkk",
          "ainda tá devendo muito",
          "vamo ver se ganha a segunda",
          "essa competição aí nem conta",
        ],
      },
      takes: {
        hype: [
          "Que história! Ver um jogador ganhar o primeiro título é diferente, o choro é outro. E o {surname} mereceu cada lágrima!",
          young
            ? "Com {age} anos e já campeão! Esse garoto vai encher uma estante, pode guardar o que estou falando!"
            : veteran
              ? "Aos {age} anos, primeira taça! Isso é lição de vida para todo jovem que acha que o futebol acabou porque não ganhou nada cedo!"
              : "Agora ninguém mais pode falar que {surname} é jogador sem título! Tirou o peso das costas, e jogador leve joga o dobro!",
          "Eu quero ver quem vai ter coragem de dizer que ele não decide! Campeão {daComp}, e com participação de protagonista!",
        ],
        corneta: [
          "Bonito, emocionante, mas vamos lembrar que título é do grupo. O {surname} foi bem, só que tinha muita gente carregando aquele time.",
          "Primeiro título e já estão falando em ídolo? Calma. Ídolo ganha várias, não uma.",
          veteran
            ? "Com todo respeito, mas demorar tanto para ganhar a primeira diz muito sobre as escolhas de carreira dele."
            : "Vamos ver como ele lida com isso. Tem jogador que ganha a primeira e acha que já chegou lá.",
        ],
        analysis: [
          "O título coroa uma evolução clara: {surname} ganhou consistência, errou menos e passou a decidir mais. A nota média {rating} mostra isso.",
          keeper
            ? "Para um goleiro, {cleanText} numa temporada de título é número de quem foi peça central, não coadjuvante."
            : "{goalsText} e {assistsText} na temporada. É número de quem foi peça central, não coadjuvante.",
          "O peso psicológico do primeiro título não pode ser ignorado. Jogador que ganha uma vez perde o medo da decisão. A tendência é {surname} crescer ainda mais.",
        ],
      },
      poll: [
        { question: "Esta foi a primeira de muitas taças de {surname}?", yes: "Primeira de muitas", no: "Difícil repetir", yesShare: 74 },
        { question: "{surname} merecia esse título mais do que todo mundo no elenco?", yes: "Merecia", no: "Todos mereciam", yesShare: 46 },
      ],
      radio: [
        "É campeão! E tem gente estreando na galeria dos campeões hoje!",
        "Olha {surname} de joelhos no gramado, chorando como criança! O primeiro título a gente nunca esquece!",
        "Sobe a medalha no peito do camisa {shirt}! Primeira da carreira!",
        "Lá na casa dele, tem alguém chorando abraçado no rádio agora! Parabéns à família de {surname}!",
      ],
      chat: [
        "viram o {surname} chorando?",
        "eu chorei junto, não tenho vergonha",
        "o vídeo da mãe dele já tá rodando em tudo que é grupo",
        veteran ? "primeira taça do veterano, que coisa linda" : "primeira taça do menino, que coisa linda",
        "agora não para mais",
        "eu lembro quando ele chegou e ninguém dava nada",
        "eu dava!",
        "dava nada kkkkk você queria vender ele",
        "respeita o campeão {surname}",
      ],
      notifications: [
        "Mãe: \"filho, eu não paro de chorar. você é campeão!!!\"",
        "Pai: \"eu falei que um dia ia chegar. eu falei.\"",
        "Grupo \"Amigos da rua\": 312 mensagens não lidas",
        "Primeiro treinador: \"Lembra da escolinha? Olha você agora. Orgulho.\"",
        "Você foi marcado em uma foto: \"o primeiro a gente nunca esquece\"",
      ],
      hashtags: ["PrimeiraTaça", "{surname}Campeão", "OPrimeiroNinguémEsquece", "ÉCampeão", "Temporada{season}", national ? "{country}" : "{clubAbbr}"],
      tv: [
        `{player} conquistou o primeiro título da carreira: {aComp}, ${team.pelo}. As lágrimas do jogador tomaram conta das redes.`,
        "Primeira taça na carreira de {surname}. Nossa reportagem foi até a casa da família, onde a festa ainda não tem hora para acabar.",
        "Aos {age} anos, {surname} é campeão pela primeira vez. Veja o momento em que ele recebe a medalha.",
      ],
      cover: ["O primeiro a gente nunca esquece", young ? "{surname}, campeão de primeira" : "{surname}: enfim, campeão", "A primeira taça de {surname}"],
    };
  },

  "promotion-hero": (c) => {
    const { keeper, defender, young, veteran, stats } = profile(c);
    const target = c.seed.t.promotedTo || "elite";
    const up = article(target);
    const from = article(c.seed.t.league ?? "");
    const playoff = (c.seed.n.playoff ?? 0) === 1;
    const elite = !LOWER_DIVISION.test(target);
    return {
      kicker: ["ACESSO CONFIRMADO", playoff ? "ACESSO NO MATA-MATA" : "ACESSO NA TABELA", elite ? "PASSAPORTE PARA A ELITE" : "UM DEGRAU ACIMA", "O HERÓI DO ACESSO"],
      title: [
        `{surname} comanda o acesso, e {oClub} está ${up.no} {t:promotedTo}`,
        `Subiu! Com {surname} decisivo, {oClub} garante vaga ${up.no} {t:promotedTo}`,
        playoff ? "Acesso no sufoco: nos playoffs, {oClub} de {surname} sobe de divisão" : "{oClub} de {surname} faz a campanha do acesso e sobe de divisão",
        elite ? "Passaporte carimbado: {surname} leva {oClub} à elite" : "Passaporte carimbado: {surname} leva {oClub} um degrau acima",
        keeper ? "Paredão do acesso: {surname} fecha o gol e {oClub} sobe" : "Acesso com assinatura: {surname} empurra {oClub} para cima",
        `Adeus, {t:league}: {oClub} de {surname} sobe para ${up.o} {t:promotedTo}`,
        "{clubCity} em festa: {oClub} sobe, e {surname} é o herói",
        "O acesso tem nome e sobrenome: {surname}",
        young ? "Aos {age} anos, {surname} vira herói do acesso {doClub}" : veteran ? "Aos {age} anos, {surname} lidera o acesso {doClub}" : "Ano de virada: {surname} faz {oClub} subir de divisão",
      ],
      shout: ["SUBIU!", "ACESSO!", "ADEUS, PORÃO!", "SOBE, SOBE, SOBE!", playoff ? "NO SUFOCO!" : "ELEVADOR PRA CIMA!", "PASSAPORTE CARIMBADO!"],
      subtitle: [
        `Com ${stats}, {surname} foi o nome da campanha que levou {oClub} ${up.ao} {t:promotedTo}.`,
        playoff
          ? "O acesso veio nos playoffs, do jeito mais sofrido possível, e com o camisa {shirt} entre os protagonistas."
          : "O acesso veio na tabela, rodada após rodada, e o camisa {shirt} esteve entre os protagonistas da arrancada.",
        `Depois de uma temporada ${from.no} {t:league}, a torcida {doClub} volta a sonhar alto, e muito disso tem a ver com {surname}.`,
        `Na próxima temporada, {oClub} disputa ${up.o} {t:promotedTo}, e a torcida já sabe quem quer ver com a camisa {shirt}.`,
      ],
      lead: [
        `Tem conquista que vale taça. E tem conquista que vale uma divisão inteira. {oClub} garantiu o acesso ${up.ao} {t:promotedTo} em {season}, e {player} foi o grande nome dessa subida.`,
        playoff
          ? "Foi no mata-mata, com unha roída e coração na mão. {oClub} conquistou o acesso nos playoffs, e {player} chegou à fase decisiva no melhor momento da temporada."
          : "Não teve milagre de última hora, teve trabalho. Rodada após rodada, {oClub} construiu o acesso, e {player} foi um dos pilares da campanha.",
        `A torcida esperava por esse dia. {oClub} sobe para ${up.o} {t:promotedTo}, e o herói da subida tem nome: {surname}, com ${stats}.`,
        keeper
          ? "Acesso se constrói de trás para a frente. {player} fechou o gol {doClub} durante a temporada inteira, com {cleanText}, e agora comemora a subida."
          : "Acesso se constrói com gol, suor e paciência. {player} entregou tudo isso: {goalsText}, {assistsText} e uma subida para comemorar.",
      ],
      body: [
        `Quem conhece divisão de acesso sabe: o campo é pior, a viagem é mais longa, a canela apanha mais. ${from.o} {t:league} não perdoa ninguém, e {oClub} precisou de casca grossa para sair de lá.`,
        keeper
          ? "{surname} foi o porto seguro: {cleanText} em {appsText}, nota média {rating}. Em campeonato de detalhe, cada jogo sem sofrer gol valeu ouro."
          : "{surname} foi o diferencial: {goalsText} e {assistsText} em {appsText}, nota média {rating}. Em campeonato de detalhe, os gols dele valeram ponto, e ponto vale acesso.",
        playoff
          ? "Os playoffs foram uma prova de nervos. Jogo tenso, arquibancada que não sentou um minuto, prancheta riscada até o fim. {oClub} passou, e o vestiário desabou em lágrimas no apito final."
          : "Na tabela, o time foi se descolando aos poucos dos adversários diretos até que a matemática virou festa. No vestiário, o grito de \"subiu\" ecoou por minutos.",
        `Para o clube, o acesso muda tudo: cota de TV, patrocínio, bilheteria, calendário. Para a torcida, muda o principal: ${elite ? "o orgulho de enfrentar os grandes do país" : "o orgulho de subir mais um degrau"}.`,
        "A diretoria {doClub} já trabalha para manter a base do elenco. O primeiro nome da lista de renovação, segundo dirigentes, é o de {surname}. Nas redes, a campanha \"Fica, {surname}\" ganhou força.",
        "Na cidade, a festa teve carreata, buzinaço e gente de camisa no trabalho no dia seguinte. Por ali, acesso é tratado como título, e com razão: foi um ano inteiro de sofrimento até o grito.",
        veteran
          ? "Aos {age} anos, {surname} virou referência num vestiário cheio de garotos. Nos momentos de tensão, era ele quem segurava a bola e acalmava o time."
          : young
            ? `Aos {age} anos, {surname} ganhou rodagem numa divisão que não perdoa. Agora, vai testar o talento ${up.no} {t:promotedTo}, e olheiros já anotaram o nome.`
            : `Aos {age} anos, {surname} encontrou no acesso a temporada da afirmação. Agora vai provar ${up.no} {t:promotedTo} que o nível dele é esse.`,
        "O desafio agora é outro. Subir é difícil; ficar é mais. Mas, por enquanto, ninguém {noClub} quer saber de planejamento: é hora de comemorar.",
      ],
      quote: [
        "Acesso é título, sim. Quem fala que não é nunca jogou uma divisão de acesso.",
        playoff ? "Eu não consegui ver os últimos minutos. Fiquei olhando para o chão e rezando." : "A gente sabia que ia sofrer. Sofreu, ganhou, subiu. Simples assim.",
        `Agora quero jogar ${up.no} {t:promotedTo} com essa camisa. Eu mereço, e essa torcida merece.`,
        "Joguei com dor, joguei cansado, joguei no barro. Tudo valeu a pena.",
        "Esse acesso é da cidade inteira. Vi gente chorando na rua.",
        "Agradeço aos companheiros que aguentaram meu mau humor nos dias de derrota. Hoje a pizza é por minha conta.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Ele foi o jogador mais regular do nosso elenco. Quando o time oscilou, ele não oscilou." },
        { who: "Presidente {doClub}", text: "Esse acesso salva o clube. Não é exagero: muda nossa vida financeira e devolve o orgulho para a cidade." },
        { who: "Roupeiro {doClub}", text: "Lavo camisa aqui há muito tempo. A dele sempre voltava a mais suja do time. Era sinal de que deu tudo." },
        { who: "Torcedor símbolo {doClub}", text: "Prometi que, se subisse, ia raspar a cabeça. Já raspei. E ainda mandei escrever o nome dele na nuca." },
      ],
      fans: {
        home: [
          "SUBIUUUUUU",
          "{surname} é patrimônio da cidade",
          "chorei mais que no meu casamento",
          `ano que vem ${up.no} {t:promotedTo}, quem diria`,
          playoff ? "meu coração não foi feito pra playoff" : "acesso sem susto, do jeito que eu gosto",
          "renova com o {surname} AGORA diretoria",
          "adeus porão, não vou sentir saudade",
          "quem chamou esse time de pangaré agora vai ter que engolir",
          "tô rouco de tanto cantar",
          keeper ? "{surname} pegou tudo nessa temporada, monstro" : "{surname} com a camisa grudada de barro, isso é amor",
        ],
        away: [
          "subiu pra cair de novo ano que vem",
          `quero ver aguentar ${up.o} {t:promotedTo}, lá o buraco é mais embaixo`,
          "time elevador, já vi esse filme",
          "{surname} é bom na divisão de baixo, quero ver lá em cima",
          "comemorando acesso como se fosse título, coitados",
          "um ano e voltam pro lugar deles",
          playoff ? "subiu no playoff, na sorte" : "subiu porque a divisão tava fraca",
        ],
      },
      takes: {
        hype: [
          "Acesso é título, e ponto final! Quem nunca sofreu numa divisão de baixo não sabe o que é futebol de verdade!",
          `O {surname} jogou essa divisão como se estivesse um nível acima. E agora vai estar! Quero ver ele brilhando ${up.no} {t:promotedTo}!`,
          elite
            ? "Clube que sobe para a elite com um jogador desses no elenco tem tudo para surpreender. Pode anotar!"
            : "Mais um degrau! Esse clube está fazendo o caminho certo, e com {surname} vai querer subir mais um!",
        ],
        corneta: [
          "Calma, gente. Subir é metade do trabalho. A outra metade é não cair no ano seguinte, e esse elenco precisa de reforço urgente.",
          `O {surname} foi bem, mas na divisão de baixo qualquer jogador com um pouco de técnica parece craque. Quero ver contra ${keeper || defender ? "atacante" : "zagueiro"} de verdade.`,
          playoff
            ? "Subiu nos playoffs, ou seja, nem foi dos melhores da tabela. Bom, mas não vamos exagerar."
            : "Com o investimento que esse clube fez, subir era obrigação. Não é façanha nenhuma.",
        ],
        analysis: [
          "O padrão de jogo foi o grande trunfo: time compacto, que sofria pouco e sabia explorar a bola parada. {surname} encaixou perfeitamente nesse modelo.",
          keeper
            ? "Os números do {surname} explicam o acesso: {cleanText} em {appsText}. Em divisão de acesso, defesa sólida é meio caminho andado."
            : "Os números do {surname} explicam muito: {goalsText} e {assistsText} em {appsText}. Em divisão de acesso, ter um jogador que decide sozinho é ouro.",
          `A dúvida agora é a adaptação. ${up.o} {t:promotedTo} tem outra intensidade, outro ritmo. Para {surname}, nota média {rating} nesta temporada, é a chance de mostrar que o teto dele é mais alto.`,
        ],
      },
      poll: [
        { question: `{oClub} se mantém ${up.no} {t:promotedTo} na próxima temporada?`, yes: "Se mantém", no: "Cai", yesShare: 52 },
        { question: "{surname} tem nível para brilhar na divisão de cima?", yes: "Tem", no: "Não tem", yesShare: 68 },
        { question: "Acesso vale como título?", yes: "Vale", no: "Não vale", yesShare: 77 },
      ],
      radio: [
        `Subiu! Subiu! {oClub} está ${up.no} {t:promotedTo}!`,
        "Pode tirar a camisa da gaveta e pendurar na janela, torcedor: o acesso é nosso!",
        playoff
          ? "Que sofrimento, minha gente, que sofrimento! Mas valeu: {oClub} sobe no mata-mata!"
          : "Foi rodada a rodada, tijolo a tijolo, e hoje a casa está pronta: acesso confirmado!",
        "E o herói dessa subida veste a camisa {shirt}: {surname}, o nome da campanha!",
      ],
      chat: [
        "SUBIMOSSSS",
        `ano que vem ${up.no} {t:promotedTo}, gente, a gente vai jogar ${up.no} {t:promotedTo}`,
        "quem vai na carreata?",
        "eu vou, levo bandeira e buzina",
        "{surname} tem que renovar até se aposentar",
        "meu vô esperou muito por isso",
        "ninguém dorme hoje",
        "já tô vendo preço de passagem pros jogos fora ano que vem",
        "print do grupo pra mostrar pros netos",
      ],
      notifications: [
        "Presidente {doClub}: \"Obrigado por devolver o orgulho para a nossa cidade.\"",
        "Mãe: \"filho, a rua inteira está buzinando aqui\"",
        "Empresário: \"Seu nome subiu junto com o clube. Me liga.\"",
        "Grupo \"Elenco {clubAbbr}\": \"pizza hoje por conta do {surname}?\"",
        "Você foi marcado em um vídeo: \"o herói do acesso\"",
      ],
      hashtags: ["Subiu", "Acesso{clubAbbr}", "{surname}HeróiDoAcesso", "AdeusPorão", "Temporada{season}", playoff ? "AcessoNoSufoco" : "RumoAoTopo"],
      tv: [
        `{oClub} garantiu o acesso ${up.ao} {t:promotedTo}. {player} foi o grande destaque da campanha.`,
        "{clubCity} em festa: a torcida tomou as ruas para comemorar a subida {doClub}. Nossa equipe estava lá.",
        playoff
          ? `Acesso no sufoco: nos playoffs, {oClub} garantiu a vaga ${up.no} {t:promotedTo}. Veja os bastidores da decisão.`
          : "Campanha sólida e acesso garantido: veja como {oClub} construiu a subida, com {surname} como protagonista.",
      ],
      cover: ["O herói do acesso", "{surname} e a subida {doClub}", "Próxima parada: {t:promotedTo}"],
    };
  },

  "underdog-title": (c) => {
    const { keeper, defender, young, veteran, stats } = profile(c);
    const absurd = (c.seed.n.gap ?? 10) >= 14;
    return {
      kicker: [absurd ? "ZEBRA HISTÓRICA" : "DEU ZEBRA", "CONTO DE FADAS", "DAVI VENCEU GOLIAS", "O AZARÃO É CAMPEÃO"],
      title: [
        absurd ? "Zebra histórica: {oClub} é campeão {daComp}" : "Deu zebra! {oClub} é campeão {daComp}",
        "{clubCity} vive um conto de fadas: {surname} leva {oClub} ao título",
        "Davi venceu Golias: {oClub} desbanca os gigantes e leva a liga",
        "Ninguém apostava, {surname} acreditou: {oClub} é campeão",
        "Com orçamento de clube pequeno, {oClub} de {surname} faz história",
        keeper ? "Paredão da zebra: {surname} segura {oClub} até o título" : "{surname} desmonta os favoritos e põe {oClub} no topo",
        "Os gigantes olham de baixo: {oClub} é campeão com {surname}",
        "O título que nenhuma planilha previu: {oClub} é campeão",
        absurd ? "A maior zebra dos últimos tempos? {oClub} de {surname} é campeão" : "Azarão no topo: {surname} e {oClub} levam {aComp}",
      ],
      shout: ["DEU ZEBRA!", "CONTO DE FADAS!", "O AZARÃO É REI!", "GOLIAS NO CHÃO!", "TOMA, FAVORITO!", "RASGUEM A PLANILHA!"],
      subtitle: [
        "Com elenco modesto e folha salarial longe dos gigantes, {oClub} conquistou {aComp}, e {surname} foi o símbolo da campanha.",
        `Com ${stats}, o camisa {shirt} liderou uma das campanhas mais improváveis da história {daComp}.`,
        absurd
          ? "A distância para os clubes mais ricos da liga era absurda. Em campo, ela simplesmente desapareceu."
          : "A distância para os clubes mais ricos da liga era grande. Em campo, ninguém percebeu.",
        "No começo da temporada, a meta declarada era uma campanha tranquila. Terminou com volta olímpica.",
        "Ninguém acredita ainda: o time da cidade é campeão {daComp}, e o nome mais gritado nas ruas é o de {surname}.",
      ],
      lead: [
        "Ninguém apostava. Nem os comentaristas, nem as casas de aposta, nem parte da própria torcida. Mas {oClub} é campeão {daComp}, e {player} esteve no coração de uma das maiores zebras dos últimos tempos.",
        "Tem time que ganha porque tem mais dinheiro. Tem time que ganha porque tem mais camisa. E tem {oClub} de {season}, que ganhou porque acreditou mais. {surname} foi a cara disso.",
        `Quando a temporada começou, {oClub} era apontado no máximo como candidato a surpresa. Terminou como campeão {daComp}, à frente de elencos que custam ${absurd ? "muitas vezes mais" : "bem mais"}. No centro da história, {player}.`,
        keeper
          ? "Contra o ataque dos gigantes, uma muralha: {player} fechou o gol {doClub} com {cleanText} e ajudou a construir um dos títulos mais improváveis da história {daComp}."
          : "Contra o dinheiro dos gigantes, o futebol de um camisa {shirt}: {player} terminou com {goalsText} e {assistsText} e ajudou a construir um dos títulos mais improváveis da história {daComp}.",
      ],
      body: [
        absurd
          ? "Os números da pré-temporada eram cruéis. A folha salarial {doClub} era uma fração da dos favoritos, o elenco tinha jogadores que ninguém conhecia fora da cidade, e o orçamento de contratações mal pagava um reserva dos grandes."
          : "A folha salarial {doClub} estava longe da dos favoritos, e o elenco não tinha estrelas de seleção. Na pré-temporada, ninguém colocava o time entre os candidatos ao título.",
        "O segredo, segundo o vestiário, foi o grupo. Ninguém se achava maior que ninguém, todo mundo corria pelo outro. O técnico resumiu numa frase pendurada na parede: \"aqui ninguém é estrela, todo mundo é operário\".",
        keeper
          ? "{surname} foi a muralha de um time que sabia sofrer: {cleanText} em {appsText}, nota média {rating}. Em jogo contra gigante, era ele quem segurava o resultado até o contra-ataque resolver."
          : defender
            ? "{surname} foi o líder de um time operário: {goalsText} em {appsText}, nota média {rating}. Em jogo contra gigante, era ele quem organizava a linha, ganhava no alto e puxava o grito."
            : "{surname} foi a referência técnica de um time operário: {goalsText} e {assistsText} em {appsText}, nota média {rating}. Em jogo contra gigante, era nos pés dele que o time buscava a saída.",
        "Os jogos contra os favoritos viraram símbolo da campanha. Estádio cheio, torcida rival confiante, e no fim o mesmo roteiro: {oClub} pontuando onde ninguém esperava. Rodada a rodada, a desconfiança virou medo do lado dos grandes.",
        "Nas últimas rodadas, a cidade parou. Telão na praça, bares lotados, crianças com a camisa {doClub} na escola. Quando o título se confirmou, ninguém dormiu: foi uma noite que vai ser contada por gerações.",
        "Agora, o problema é outro: o assédio. Clubes ricos já sondam os destaques do elenco, e {surname} é o primeiro da lista. A diretoria {doClub} promete resistir, mas sabe que conto de fadas também tem final.",
        "Nas redes dos favoritos, a reação misturou incredulidade e corneta. Uns falam em sorte, outros em tropeços inexplicáveis dos grandes. Mas a tabela não aceita desculpa: {oClub} terminou na frente de todo mundo.",
        veteran
          ? "Aos {age} anos, {surname} virou o símbolo de experiência de um elenco que ninguém respeitava. Nos dias ruins, era ele quem lembrava aos mais novos que dava para sonhar."
          : young
            ? "Aos {age} anos, {surname} vira a cara de uma zebra que vai entrar para os livros. O risco agora é perder o garoto para um gigante logo na próxima janela."
            : "Aos {age} anos, {surname} viveu a temporada da vida. Não no clube mais rico, nem no mais famoso, mas naquele que ninguém vai esquecer daqui para a frente.",
      ],
      quote: [
        "Ninguém acreditava na gente. Nem sei se eu acreditava no começo. Mas esse grupo foi ganhando confiança e não parou mais.",
        "A gente não tem as estrelas deles, mas tem uma coisa que dinheiro não compra: vontade.",
        "Toda vez que alguém dizia que a gente ia cair de produção, a gente usava isso como motivação no vestiário.",
        "Esse título é da cidade. Do seu João da padaria, da dona Maria que lava as camisas. É de todo mundo.",
        keeper
          ? "Contra esses ataques milionários, cada defesa parecia um gol. Hoje eu entendo por que goleiro também chora."
          : "Quando a bola chegava no meu pé contra um gigante, eu pensava: é agora ou nunca. Muitas vezes foi agora.",
        "Os grandes vão se reforçar, e ano que vem vai ser mais difícil. Mas hoje deixa a gente sonhar acordado.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Me chamavam de louco quando eu dizia que dava para brigar lá em cima. Eu não sou louco. Eu só conhecia esse grupo." },
        { who: "Presidente {doClub}", text: "Fizemos isso com uma folha que não paga o banco de reservas de um gigante. Isso é gestão, mas é principalmente coração." },
        { who: "Dirigente de um rival rico", text: "Precisamos admitir: eles foram melhores. Agora é olhar para os nossos erros, que foram muitos." },
        { who: "Dono do bar em frente ao estádio", text: "Vendi mais cerveja nesta semana do que no ano inteiro. E dei de graça para o {surname} quando ele passou aqui." },
      ],
      fans: {
        home: [
          "NINGUÉM ACREDITAVA",
          "time de operário campeão, que orgulho",
          "rasgaram a planilha dos especialistas kkkkk",
          "{surname} se for embora agora eu entendo, mas fica mais um ano vai",
          "os gigantes gastaram uma fortuna e ficaram atrás da gente",
          "quero ver comentarista explicar isso agora",
          absurd ? "maior zebra que eu já vi e eu vivi pra ver" : "zebra nada, a gente foi melhor mesmo",
          "meu avô chorou e disse que agora pode morrer feliz kkkk calma vô",
          "a cidade inteira na rua, nunca vi isso",
          keeper ? "{surname} fez atacante milionário chorar" : "{surname} jogou mais que muito craque de seleção",
        ],
        away: [
          "sorte de campeonato, ano que vem cai",
          "os grandes tropeçaram todos, só por isso",
          "time de meia dúzia de jogador bom e o resto esforçado",
          "aproveita que é a única vez",
          "{surname} vai ser vendido na janela e acabou o conto de fadas",
          "nosso técnico tinha que ser demitido por perder pra esse time",
          "comemorando como se fossem gigantes kkkk",
        ],
      },
      takes: {
        hype: [
          "Isso é o futebol! Isso é o que faz a gente amar esse esporte! Dinheiro não ganha jogo sozinho, e {oClub} provou isso na cara de todo mundo!",
          absurd
            ? "Eu cubro futebol há muito tempo e não lembro de uma zebra desse tamanho! Isso tem que virar filme!"
            : "Que campanha! Ninguém colocava esse time nem no pelotão de cima, e olha aí!",
          "O {surname} jogou como craque de time grande num time que ninguém respeitava. Hoje todo mundo respeita!",
        ],
        corneta: [
          "Bonito, emocionante, mas não vamos fingir que os grandes não entregaram. Teve gigante tropeçando em casa contra time da parte de baixo. O título também é mérito dos erros alheios.",
          "Quero ver no ano que vem, com calendário cheio e os rivais reforçados. Conto de fadas não tem segunda temporada.",
          "O {surname} jogou muito, mas na próxima janela está vendido e o clube volta para o meio da tabela.",
        ],
        analysis: [
          "O modelo foi claro: bloco compacto, transição rápida e bola parada muito bem treinada. Contra elencos superiores, a organização compensou a diferença técnica.",
          keeper
            ? "{surname} foi decisivo: {cleanText} numa liga com ataques muito mais caros. Time pequeno campeão quase sempre tem goleiro em fase iluminada."
            : "{surname} foi o ponto fora da curva: {goalsText} e {assistsText}. Time pequeno campeão quase sempre tem um jogador que rende acima do próprio contexto.",
          absurd
            ? "Pela diferença de investimento, é um dos resultados mais improváveis que já vimos. Isso não diminui o mérito, aumenta."
            : "A diferença de elenco era real, mas não intransponível. O que pesou foi a regularidade: o time quase não teve sequência ruim.",
        ],
      },
      poll: [
        absurd
          ? { question: "É a maior zebra da história {daComp}?", yes: "É a maior", no: "Já teve maior", yesShare: 71 }
          : { question: "Foi a maior surpresa da temporada?", yes: "Foi", no: "Nem tanto", yesShare: 64 },
        { question: "{surname} deve ficar {noClub} para defender o título?", yes: "Fica", no: "Vai pra um gigante", yesShare: 58 },
        { question: "{oClub} consegue brigar lá em cima de novo no ano que vem?", yes: "Consegue", no: "Foi um ano só", yesShare: 39 },
      ],
      radio: [
        "É campeão! O azarão é campeão! Pode beliscar que não é sonho!",
        "Contra tudo e contra todos, {oClub} é o dono {daComp}!",
        "Rasga a planilha, joga fora a previsão: deu zebra, e a zebra é linda!",
        "Ele não custou fortuna, não tem fama de estrela, mas hoje é rei: {surname}!",
      ],
      chat: [
        "GENTE A GENTE É CAMPEÃO",
        "eu juro que não to acreditando",
        "lembra que no começo do ano a gente só queria não passar vergonha?",
        "kkkkkk eu falei que dava",
        "falou nada, você queria demitir o técnico",
        "alguém salva os prints dos comentaristas falando que a gente ia brigar pra não cair",
        "{surname} merece estátua na praça",
        "vou pintar o muro de casa com as cores do time",
        "melhor dia da minha vida e eu nem tô exagerando",
      ],
      notifications: [
        "Presidente {doClub}: \"Você fez uma cidade inteira acreditar. Obrigado.\"",
        "Empresário: \"Clube grande ligando. Calma, comemora primeiro\"",
        "Mãe: \"a vizinha que dizia que você tava num time pequeno veio dar parabéns kkkk\"",
        "Você foi marcado em um meme: \"o operário que derrubou os milionários\"",
        "Técnico {doClub}: \"Te falei na pré-temporada. Agora acredita?\"",
      ],
      hashtags: ["DeuZebra", "ContoDeFadas", "{clubAbbr}Campeão", "{surname}Herói", "Temporada{season}", "DaviVenceuGolias"],
      tv: [
        "Uma das maiores surpresas dos últimos anos: {oClub} é campeão {daComp}, com {player} entre os destaques.",
        "Ninguém apostava neles. Nossa reportagem conta como o elenco modesto {doClub} superou os gigantes.",
        "A festa não tem hora para acabar. A cidade comemora o título mais improvável da temporada.",
      ],
      cover: ["O conto de fadas de {surname}", "A zebra mais bonita do ano", "Contra os gigantes"],
    };
  },

  "homecoming-title": (c) => {
    const { keeper, young, veteran, stats } = profile(c);
    const national = c.seed.n.national === 1 || NATIONAL.test(c.seed.competition ?? "");
    const away = Boolean(c.seed.t.awayClubs);
    const seasonsAway = c.seed.n.seasonsAway ?? 0;
    return {
      kicker: ["A VOLTA PARA CASA", "CRIA DA CASA", "O FILHO VOLTOU", "VOLTOU E GANHOU"],
      title: [
        "De volta para casa, {surname} levanta {aComp}",
        "A cria voltou, e voltou campeã: {surname} conquista {aComp}",
        "{surname} rodou, voltou {aoClub} e ergueu {aComp}",
        "O filho pródigo está em casa, e com medalha no peito",
        "Da base ao título: {surname} completa a volta ao lar",
        "Saiu menino, voltou campeão: {surname} conquista {aComp}",
        national
          ? "O filho voltou {aoClub} e fechou o ano com {aComp}"
          : "{oClub} recebe o filho de volta, e o filho devolve uma taça",
        "Na casa onde tudo começou, {surname} vive a noite mais bonita da carreira",
        veteran ? "Aos {age} anos, {surname} volta às origens e levanta {aComp}" : "Volta às origens com taça: {surname} é campeão {daComp}",
      ],
      shout: ["O FILHO VOLTOU!", "CRIA DA CASA!", "VOLTOU CAMPEÃO!", "LAR, DOCE TAÇA!", "TÁ EM CASA!", "SAIU MENINO, VOLTOU REI"],
      subtitle: [
        away
          ? `Revelado na base {doClub}, o camisa {shirt} passou por {t:awayClubs} antes de voltar. Agora, é campeão {daComp}.`
          : "Revelado na base {doClub}, o camisa {shirt} rodou por outros clubes antes de voltar. Agora, é campeão {daComp}.",
        seasonsAway >= 2
          ? `Foram ${seasonsAway} temporadas longe de casa. Na volta, {surname} precisou de pouco tempo para levantar {aComp}.`
          : "A volta mal começou e já tem taça: {surname} é campeão {daComp} com a camisa que o formou.",
        `Com ${stats}, {surname} transformou a volta para casa em conquista.`,
        "Na arquibancada, gente que o viu jogar nas categorias de base chorou junto com ele.",
        national
          ? "De volta ao clube que o formou, {surname} fechou o ano com taça: levantou {aComp} {peloCountry}."
          : "Os mesmos funcionários que o viram chegar menino ao clube estavam no gramado para a festa da taça.",
        "Na cidade, a história do menino que saiu, rodou e voltou para ganhar já virou conversa de padaria.",
      ],
      lead: [
        "Ele saiu daqui menino, com uma mala e um sonho. Rodou por outros clubes, outras cidades, outras torcidas. Agora, de volta para casa, {player} é campeão {daComp}.",
        "Há histórias que o futebol escreve com capricho. {player}, revelado {peloClub}, voltou ao clube depois de rodar por outros lugares e agora conquistou {aComp}.",
        national
          ? `Tem temporada que vale mais. Para {surname}, cria da base {doClub}, o ano de {season} teve sabor de casa: ${stats} pelo clube e {aComp} {peloCountry}.`
          : `Tem título que vale mais. Para {surname}, cria da base {doClub}, {aComp} tem sabor de casa: ${stats} e uma taça erguida diante de quem o viu crescer.`,
        veteran
          ? "Aos {age} anos, {player} fechou o ciclo do jeito que todo menino de base sonha: de volta ao clube que o formou, com uma taça nas mãos."
          : "{player} sempre disse que voltaria. Voltou, e com {aComp} no currículo da volta: o filho da casa é campeão.",
      ],
      body: [
        "A história começa nas categorias de base, quando um menino magrinho chegava antes de todo mundo para treinar. Os funcionários do clube lembram: ele pedia para ficar depois do horário, chutando bola contra o muro do vestiário.",
        away
          ? "Depois veio a estrada: {t:awayClubs}. Em cada lugar, {surname} aprendeu alguma coisa, mas nas entrevistas sempre deixava escapar: um dia eu volto."
          : "Depois veio a estrada. Outros clubes, outras camisas, outras torcidas. Em cada lugar, {surname} aprendeu alguma coisa, mas nas entrevistas sempre deixava escapar: um dia eu volto.",
        `De volta, ele encontrou um clube diferente e uma torcida que nunca o esqueceu. A temporada de {season} foi a resposta dentro de campo: ${stats}, nota média {rating}.`,
        national
          ? "O título {daComp} veio com a camisa {doCountry}, mas a festa teve endereço certo: a torcida {doClub} fez questão de celebrar como se fosse dela. Afinal, o filho é da casa."
          : "Quando a taça subiu, o estádio cantou o nome dele como cantava nos tempos de base, quando poucos ainda sabiam quem ele era. Desta vez, todo mundo sabia.",
        "Na arquibancada, a família. O pai, que o levava de ônibus para os treinos da base, chorava abraçado ao primeiro treinador do filho. Os dois se conhecem há muito tempo. Os dois sabiam que esse dia ia chegar.",
        "Para a diretoria {doClub}, a volta de {surname} foi uma aposta com risco. Havia quem dissesse que era contratação de coração, não de cabeça. A taça encerrou a discussão.",
        "Nas categorias de base, o efeito foi imediato. Os meninos agora treinam com uma foto dele no mural, ao lado de uma frase: \"daqui saiu um campeão, e para cá ele voltou\".",
        veteran
          ? "Aos {age} anos, {surname} não esconde que pensa em encerrar a carreira em casa. Se for assim, o final perfeito já está encaminhado."
          : young
            ? "Aos {age} anos, {surname} voltou cedo. Tem tempo de sobra para escrever mais capítulos em casa, e a torcida já pediu: não sai mais."
            : "Aos {age} anos, {surname} está em casa e em alta. A torcida não quer nem ouvir falar em proposta: o filho voltou, e vai ficar.",
      ],
      quote: [
        "Eu prometi para a minha mãe que um dia voltaria para ganhar aqui. Promessa cumprida.",
        "Conheço cada canto desse clube. O roupeiro, a cozinheira, o porteiro. Ganhar aqui é ganhar em família.",
        "Rodei bastante, aprendi muito fora daqui. Mas nenhuma taça vai ter o gosto dessa.",
        "Quando eu era da base, ficava na arquibancada vendo os profissionais levantarem taça. Hoje um menino da base me viu levantar. O ciclo fechou.",
        veteran
          ? "Teve gente que falou que eu voltei para me aposentar. Voltei para ganhar."
          : "Teve gente que achou que eu voltei porque não deu certo fora. Voltei porque aqui é o meu lugar.",
        "Esse escudo eu beijo desde criança. Hoje beijei com uma medalha no peito.",
      ],
      voices: [
        { who: "Primeiro técnico de {surname} na base", text: "Ele chegou aqui criança, tímido, com uma chuteira emprestada. Hoje voltou campeão. Não tem dinheiro que pague isso." },
        { who: "Presidente {doClub}", text: "Trazer ele de volta foi uma decisão de coração e de cabeça. O título provou que acertamos nas duas." },
        { who: "Mãe de {surname}", text: "Quando ele foi embora, eu chorei na rodoviária. Hoje eu chorei de novo, mas de alegria, e em casa." },
        { who: "Funcionária {doClub}", text: "Eu fazia o lanche dele na base. Hoje ele veio me abraçar com a medalha no pescoço. Não consegui falar nada." },
      ],
      fans: {
        home: [
          "O FILHO VOLTOU E VOLTOU CAMPEÃO",
          "cria da casa é outra coisa",
          "eu vi esse menino jogar no sub-15, ninguém me tira isso",
          "sempre foi nosso, só tava emprestado pro mundo",
          "{surname} beijando o escudo me quebrou",
          "falei que ele ia voltar e ganhar, quem duvidou paga a cerveja",
          "que todo menino da base veja isso",
          "não deixa ele sair nunca mais",
          keeper ? "o goleiro que a gente formou fechando o gol na taça, que orgulho" : "{surname} jogando com a alma, porque aqui é a casa dele",
          "chorei com a mãe dele na arquibancada",
        ],
        away: [
          "voltou porque lá fora ninguém quis",
          "ganhou uma taça e já virou santo",
          "lá fora ele não fazia nem metade disso",
          "emoção demais pra um título só, calma",
          "vai durar uma temporada esse romance",
          "amor à camisa até a próxima proposta",
        ],
      },
      takes: {
        hype: [
          "Essa é a história mais bonita do ano! O menino sai da base, roda, aprende e volta para dar uma taça para o clube que o formou! Isso é futebol!",
          "Cria da casa tem outro peso! O torcedor olha para o {surname} e se vê nele. Por isso a festa foi diferente!",
          veteran
            ? "Aos {age} anos, voltar e ganhar é para quem tem caráter! Muito jogador volta para descansar. Ele voltou para decidir!"
            : "E ele ainda tem muita lenha para queimar! Imagina o que vem por aí com ele jogando em casa!",
        ],
        corneta: [
          "Lindo, emocionante, mas vamos ser honestos: ele saiu porque não aguentou a pressão de jogar aqui quando era novo. Agora é fácil.",
          "Contratação de coração costuma dar errado. Deu certo desta vez. Não vamos transformar isso em regra.",
          "O título é do grupo. Estão colocando o {surname} no centro da foto só porque a história é bonita para a televisão.",
        ],
        analysis: [
          "Ele voltou um jogador mais completo: leitura de jogo, posicionamento, liderança. Os anos fora fizeram bem, e a nota média {rating} mostra isso.",
          keeper
            ? "{cleanText} na temporada. Goleiro que conhece o clube, o estádio e a torcida tem uma vantagem que não aparece no scout."
            : "{goalsText} e {assistsText} na temporada. Jogador que conhece o clube, o estádio e a torcida tem uma vantagem que não aparece no scout.",
          "O impacto vai além do campo: o retorno dele valorizou a base, aproximou a torcida e deu identidade ao elenco. Isso também ganha título.",
        ],
      },
      poll: [
        { question: "{surname} deve encerrar a carreira {noClub}?", yes: "Fica até o fim", no: "Pode sair de novo", yesShare: 69 },
        { question: "Esse título vale mais por ser de um cria da casa?", yes: "Vale mais", no: "Taça é taça", yesShare: 62 },
      ],
      radio: [
        "É campeão! E o filho da casa está com a taça na mão!",
        "Saiu daqui garoto, voltou homem feito e campeão! Que história, torcedor!",
        "Olha {surname} beijando o escudo! Esse é da casa, esse é nosso!",
        "Pode avisar na base: o menino que treinava ali do lado acabou de ser campeão!",
      ],
      chat: [
        "o {surname} beijando o escudo, eu to destruído",
        keeper ? "lembro dele no sub-17, magrelo e pegando tudo" : "lembro dele no sub-17, magrelo e driblando todo mundo",
        "eu tenho foto com ele na base!!! vou postar",
        "posta aí",
        "que foto linda, ele não mudou nada",
        "mudou sim, agora é campeão kkkk",
        "não deixa ele sair nunca mais diretoria",
        "vou levar meu filho no próximo treino da base",
        "cria da casa é cria da casa",
      ],
      notifications: [
        "Mãe: \"meu filho voltou pra casa e trouxe taça. obrigada, Deus\"",
        "Primeiro treinador da base: \"Sabia que ia ser aqui. Orgulho.\"",
        "Presidente {doClub}: \"A casa é sua. Sempre foi.\"",
        "Grupo \"Velha guarda da base\": 214 mensagens não lidas",
        "Você foi marcado em um vídeo: \"do sub-15 à taça\"",
      ],
      hashtags: ["CriaDaCasa", "OFilhoVoltou", "{surname}EmCasa", "{clubAbbr}", "Temporada{season}", "LarDoceTaça"],
      tv: [
        "Cria da base {doClub}, {player} voltou ao clube e agora comemora {aComp}. Uma história de ida e volta com final feliz.",
        "Ele saiu menino e voltou campeão. Nossa reportagem acompanhou o reencontro de {surname} com a família e os antigos treinadores.",
        "{clubCity} em festa: o filho da casa é campeão {daComp}. Veja a emoção de {surname} ao beijar o escudo.",
      ],
      cover: ["O filho voltou", "{surname}: lar, doce taça", "Saiu menino, voltou campeão"],
    };
  },
};

export default book;
