import type { CopyCtx } from "../context";
import type { CopyBook } from "../types";

/**
 * Temporada e marcas: o ano artilheiro histórico, o número redondo da carreira, a Bola de
 * Ouro, a Chuteira de Ouro e a joia de 19 anos ou menos. Nenhum desses tipos tem partida
 * nem adversário: os textos falam da temporada inteira, nunca de um jogo.
 */

/** Perfil do protagonista: goleiro, defensor, veterano ou garoto mudam o tom do texto. */
function profile(c: CopyCtx) {
  const position = c.seed.player.position;
  const age = c.seed.player.age;
  return {
    keeper: position === "GOL",
    defender: ["ZAG", "LD", "LE"].includes(position),
    veteran: age >= 33,
    young: age <= 21,
    minor: age <= 17,
  };
}

const book: CopyBook = {
  "season-record": (c) => {
    const { defender, veteran } = profile(c);
    const goals = c.seed.n.goals ?? 0;
    const prev = c.seed.n.previousBest ?? 0;
    // Sem marca anterior (início de carreira), recorde pessoal batido, ou mais um ano enorme que nem é o recorde dele.
    const rookie = prev === 0;
    const beat = !rookie && goals > prev;
    const peak = rookie || beat;
    return {
      kicker: ["TEMPORADA HISTÓRICA", "MÁQUINA DE GOLS", "NÚMEROS DE OUTRO PLANETA", beat ? "RECORDE PESSOAL" : rookie ? "CARTÃO DE VISITAS" : "ROTINA DE ARTILHEIRO"],
      title: [
        "{surname} fecha a temporada com {goalsText} e entra para a história {doClub}",
        beat
          ? "{goalsText}: {surname} pulveriza a própria marca de {n:previousBest}"
          : rookie
            ? "{goalsText} logo de cara: {surname} se apresenta ao futebol"
            : "{goalsText}, e nem é o recorde dele: {surname} vive em outro patamar",
        "A temporada em que {surname} não parou de fazer gol",
        "{goalsText} em {appsText}: a conta absurda de {surname} em {season}",
        peak ? "{surname} transforma {season} no ano mais goleador da carreira" : "{surname} repete a dose e volta a passar da conta em {season}",
        defender ? "Um {pos} com faro de centroavante: {surname} termina {season} com {goalsText}" : "Rede, rede, rede: {surname} encerra {season} com {goalsText}",
        "Ninguém segura: {nick} termina o ano com {goalsText}",
        "{oClub} tem um artilheiro de época: {surname} e seus {goalsText}",
        "{goalsText} e uma pergunta: até onde vai {surname}?",
        veteran ? (peak ? "Aos {age} anos, {surname} vive a temporada mais goleadora da vida" : "Aos {age} anos, {surname} continua com fome de gol e assusta as defesas") : "Haja rede: {surname} chega a {goalsText} e deixa a torcida {doClub} sem adjetivo",
      ],
      shout: ["MÁQUINA!", "HAJA REDE!", "IMPARÁVEL!", "FÁBRICA DE GOLS", "NÃO CANSA DE MARCAR", beat ? "RECORDE QUEBRADO!" : "DE OUTRO PLANETA"],
      subtitle: [
        beat
          ? "A melhor marca anterior do camisa {shirt} era de {gols:previousBest}. Em {season}, ele foi além: {goalsText} em {appsText}."
          : rookie
            ? "Sem nenhuma temporada goleadora no currículo até aqui, ele chegou de uma vez: {goalsText} em {appsText}."
            : "A melhor marca dele ainda é de {gols:previousBest}, mas os {goalsText} de {season} mantêm {surname} num clube muito restrito.",
        "Além dos gols, {assistsText} e nota média {rating}: uma temporada para emoldurar.",
        "Na torcida {doClub}, a discussão já não é se ele é bom, mas onde ele vai parar.",
        "Os números de {season} colocam {surname} na prateleira de cima da história {doClub}.",
        defender ? "E tem um detalhe que deixa tudo mais absurdo: ele é {pos}." : "Gol de cabeça, de fora da área, de pé trocado: o repertório do camisa {shirt} parece não ter fim.",
      ],
      lead: [
        "Teve gol de cabeça, de pé trocado, de rebote e de fora da área. Quando a temporada {season} terminou, {player} tinha {goalsText} na conta e um lugar garantido na conversa sobre os grandes artilheiros {doClub}.",
        beat
          ? "Até aqui, o número a ser batido por {surname} era o dele mesmo: {gols:previousBest}. Em {season}, o camisa {shirt} deixou essa marca para trás e fechou o ano com {goalsText}."
          : rookie
            ? "Não havia recorde pessoal para quebrar, então {surname} resolveu criar um: {goalsText} na temporada {season}, num ano que mais parece cartão de visitas."
            : "{goalsText} na temporada e, acredite, ainda não é o recorde dele. {player} viveu mais um ano de artilheiro implacável, sem nem precisar superar a própria marca de {gols:previousBest} para impressionar.",
        peak
          ? "Aos {age} anos, {surname} viveu a temporada mais goleadora da carreira, e fez isso com cara de quem ainda tem muito para mostrar."
          : "Aos {age} anos, {surname} provou que temporada de artilheiro, na carreira dele, não é acidente: é hábito.",
        "{appsText}, {goalsText}, {assistsText}. Os números de {surname} em {season} cabem numa linha, mas vão precisar de um capítulo inteiro na história {doClub}.",
      ],
      body: [
        "Foi uma temporada sem jejum longo. {surname} marcou em sequência, marcou em jogo truncado, marcou quando o time jogava mal. Ao fim, a planilha da comissão técnica registrava {goalsText} em {appsText}, uma média que poucos jogadores em atividade conseguem sustentar.",
        beat
          ? "A marca anterior, de {gols:previousBest}, era a régua da carreira dele. Superá-la exigiu regularidade: segundo gente do departamento de análise {doClub}, ele finalizou mais, e melhor, do que em qualquer outro ano."
          : rookie
            ? "Até aqui, ninguém tinha visto {surname} empilhar gols assim. Não havia uma temporada de referência, nem uma marca para perseguir. Ele simplesmente apareceu e transformou cada jogo numa ameaça."
            : "O detalhe curioso é que os {goalsText} não superam o melhor ano dele, de {gols:previousBest}. Em qualquer outro elenco, seria a temporada da vida. Para {surname}, é mais uma prova de consistência.",
        "Os companheiros contam que o camisa {shirt} é o último a deixar o treino. Fica batendo na bola parada, ensaiando a finalização de primeira, pedindo ao goleiro reserva mais meia hora. \"Ele não aceita perder nem rachão\", contou um colega de elenco.",
        defender
          ? "Para um {pos}, os números são quase absurdos. {surname} aparece na área adversária nas bolas paradas, mas também chega de surpresa em jogada trabalhada, para desespero de quem tenta marcá-lo. E ainda sobrou fôlego para {assistsText}."
          : "Além dos gols, {surname} deu {assistsText} e terminou o ano com nota média {rating}. É o retrato de um jogador que não vive só de esperar a bola: participa, volta, puxa contra-ataque e aparece na hora de empurrar para a rede.",
        "Na diretoria {doClub}, a temporada já tem efeito colateral: o telefone não para de tocar. Empresários sondam, clubes de fora fazem perguntas, e a resposta oficial é sempre a mesma: \"Ele não está à venda\".",
        "Na arquibancada, a camisa {shirt} virou a mais procurada da loja oficial, e o nome dele passou a ser cantado antes mesmo do apito inicial. Na cidade, criança que joga bola na rua agora quer ser {surname}.",
        peak
          ? "Para o próximo ano, a pergunta é inevitável: dá para repetir? Quem acompanha o dia a dia do jogador diz que sim. Quem já viu muito artilheiro de uma temporada só prefere esperar."
          : "Quem duvidava agora tem um problema: não foi fogo de palha. Ele já tinha feito {gols:previousBest} em outro ano e voltou a passar da conta. A cobrança, agora, é outra: transformar tanto gol em taça.",
      ],
      quote: [
        "Eu não contava gol durante a temporada. Fui saber o número no vestiário, quando o pessoal colou um papel no meu armário.",
        beat
          ? "Bater a minha própria marca era um objetivo silencioso. Não falei pra ninguém, mas eu pensava nisso toda noite."
          : rookie
            ? "Eu sabia que podia fazer gol, mas não imaginava esse número logo agora. Ainda tô processando."
            : "Já fiz mais em outro ano, eu sei. Mas essa temporada teve um peso diferente pra mim.",
        "Gol é consequência. Quem merece metade desse número é o pessoal que me deixa na cara do goleiro.",
        "Minha mãe guarda todos os recortes. Esse ano ela vai precisar de outra pasta.",
        "Não acabou. Ano que vem eu quero mais, e o grupo sabe disso.",
        "Tem gol que eu nem lembro direito. Teve um que eu só fui entender vendo o vídeo em casa, de tão rápido que foi.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Eu só peço uma coisa: que ele continue com fome. O resto ele resolve sozinho." },
        { who: "Presidente {doClub}", text: "Número desse tamanho a gente não vê toda década. Ele já tem lugar garantido na galeria do clube." },
        { who: "Goleiro reserva {doClub}", text: "Quem sofre sou eu, que fico depois do treino com ele todo santo dia. Mas valeu a pena, hein." },
        { who: "Comentarista de TV", text: "Temporada de {goalsText} não é sorte. É repertório, posicionamento e uma frieza que não se ensina." },
      ],
      fans: {
        home: [
          "{goalsText} mds eu to passando mal",
          "artilheiro de verdade é isso aí, o resto é conversa",
          "{surname} não erra, ele só demora pra fazer o próximo",
          "pode botar estátua na porta do estádio",
          "eu vi quase todos ao vivo, sou testemunha da história",
          "o goleiro adversário já entra em campo pedindo desculpa kkkk",
          "camisa {shirt} esgotada, alguém tem pra vender?",
          beat ? "passou os {n:previousBest} dele mesmo, o cara compete consigo próprio" : "e ele ainda nem chegou no auge, guardem isso",
          "presidente, contrato vitalício pra esse homem JÁ",
          "{goalsText} e ainda tem gente que chamava de perna de pau, cadê vocês?",
        ],
        away: [
          "só fez gol em time pequeno, quero ver em jogo grande",
          "metade foi de pênalti, confia",
          "temporada da vida, ano que vem some",
          "contra o meu time ele não fez nada, então não conta",
          "artilheiro de liga fraca",
          "vai ser vendido e vocês vão chorar",
          "queria ver fazer isso sem aquele meio-campo servindo",
        ],
      },
      takes: {
        hype: [
          "Eu tô no futebol há muito tempo e não lembro de alguém fazendo isso com essa naturalidade. {goalsText}! Tem que parar o programa e aplaudir!",
          "Isso é número de videogame! E não foi um gol bonito aqui, outro ali: foi semana após semana, jogo após jogo!",
          "Em outra época, já tinha marchinha de carnaval, já tinha estátua, já tinha nome de rua. {surname} é o nome da temporada e ponto final.",
        ],
        corneta: [
          "Calma, gente. Muitos desses gols foram empurrando pra rede depois de jogada pronta. Quero ver decidir quando aperta.",
          "Artilheiro bom é o que ganha título. Gol em rodada morta enche estatística, não enche sala de troféus.",
          "Mais um ano assim e ele vai embora, e aí a mesma torcida que hoje bajula vai chamar de mercenário.",
        ],
        analysis: [
          "{goalsText} em {appsText} dá uma média altíssima. O mais impressionante é a variedade: pé direito, pé esquerdo, cabeça, bola parada.",
          defender
            ? "Repara na bola parada: {surname} ataca o primeiro pau com uma convicção que não se ensina. No jogo corrido, aparece de surpresa quando a marcação já se desligou dele."
            : "Repara no movimento sem bola. {surname} ataca o espaço entre o lateral e o zagueiro no tempo certo. É isso que transforma meia chance em gol.",
          "Além dos gols, {assistsText}. Não é um finalizador egoísta: ele lê o jogo e escolhe a melhor opção, e quase sempre a melhor opção é ele mesmo.",
        ],
      },
      poll: [
        { question: "{surname} repete essa temporada no ano que vem?", yes: "Repete", no: "Foi o auge", yesShare: 62 },
        { question: "{oClub} deve recusar qualquer proposta por {surname}?", yes: "Não vende", no: "Depende do valor", yesShare: 74 },
        { question: "É a melhor temporada de um artilheiro {doClub} que você já viu?", yes: "A melhor", no: "Já vi melhor", yesShare: 57 },
      ],
      radio: [
        "Mais um dele! Vai buscar, goleiro, que a rede já tá acostumada com {surname}!",
        "Ele não se cansa! O camisa {shirt} assina outra vez e a conta da temporada não para de subir!",
        "Chama o rapaz da estatística, que hoje ele vai ter trabalho! {surname} de novo!",
        "Anota aí, ouvinte: é gol de {surname}, e eu já perdi a conta neste ano!",
      ],
      chat: [
        "{goalsText} GALERA",
        "alguém fez a conta de quantos foi de cabeça?",
        "tô montando um vídeo com todos, vai ficar maior que filme kkkk",
        "vocês lembram quando chamavam ele de pipoqueiro? eu lembro",
        "já comprei a camisa {shirt}, a do meu filho também",
        "se vender esse homem eu rasgo minha carteirinha de sócio",
        "o goleiro do rival tem pesadelo com ele",
        beat ? "bateu o próprio recorde, o maior adversário dele é ele mesmo" : rookie ? "e pensar que ninguém dava nada por ele no começo do ano" : "e o pior é que ele já fez mais em outro ano kkkk",
        "próxima temporada eu quero mais, tô mal acostumado já",
      ],
      notifications: [
        "Analista de desempenho {doClub}: \"Fechamos a planilha: {goalsText}. Parabéns!\"",
        "Mãe: \"filho, a vizinha disse que você tá em todos os jornais\"",
        "Empresário: \"Três clubes ligaram hoje. Me liga quando puder\"",
        "+52 mil novos seguidores depois do vídeo com os gols da temporada",
        "Capitão {doClub}: \"o churrasco de fim de ano é por sua conta, artilheiro\"",
      ],
      hashtags: ["Artilheiro{season}", "{surname}{goalsText}", "MaquinaDeGols", "{clubAbbr}", "TemporadaHistorica", beat ? "Recorde{surname}" : "HajaRede"],
      tv: [
        "Números impressionantes: {player} fecha a temporada com {goalsText} em {appsText} e vira o assunto do futebol.",
        beat
          ? "O camisa {shirt} {doClub} superou a própria melhor marca, de {gols:previousBest}, e encerra {season} com {goalsText}. A gente mostra os principais."
          : "Fim de temporada e um nome em destaque: {surname}. Foram {goalsText}, {assistsText} e uma pergunta no ar: quanto vale esse jogador?",
        "Na torcida {doClub}, já tem quem compare a temporada de {surname} às dos grandes ídolos do passado. Veja os números.",
      ],
      cover: [
        "{goalsText}: o ano em que {surname} não parou",
        beat ? "O artilheiro que compete com ele mesmo" : rookie ? "{surname}: o artilheiro que chegou chegando" : "{surname} e a rotina de fazer história",
        peak ? "Por dentro da temporada mais goleadora de {surname}" : "Como {surname} faz parecer fácil",
      ],
    };
  },

  "career-milestone": (c) => {
    const { defender, veteran, young } = profile(c);
    const goals = c.seed.t.metric === "gols";
    const milestone = c.seed.n.milestone ?? 100;
    const big = milestone >= 500;
    const thousand = milestone >= 1000;
    if (!goals) {
      // Goleiro: a marca é de jogos sem sofrer gol.
      return {
        kicker: ["MARCA HISTÓRICA", "PAREDÃO HISTÓRICO", "NÚMERO REDONDO", "PARA A GALERIA"],
        title: [
          "{surname} chega a {n:milestone} jogos sem sofrer gol na carreira",
          "{n:milestone} vezes sem ser vazado: {surname} vira muralha histórica",
          "O paredão chegou a {n:milestone}: {surname} alcança a marca que todo goleiro sonha",
          "{n:milestone} jogos de rede intacta: a obra de {surname} debaixo da trave",
          "Placar zerado {n:milestone} vezes: {surname} entra na galeria dos grandes goleiros",
          "{surname} fecha o gol pela {n:milestone}ª vez na carreira e é festejado {noClub}",
          young ? "Com só {age} anos, {surname} já soma {n:milestone} jogos sem sofrer gol" : veteran ? "Aos {age} anos, {surname} chega a {n:milestone} jogos sem sofrer gol" : "No auge, {surname} chega a {n:milestone} jogos sem buscar a bola na rede",
          "{oClub} celebra a marca de {n:milestone} jogos sem sofrer gol de {surname}",
          "Ninguém passa: {nick} completa {n:milestone} jogos com a rede intacta",
        ],
        shout: ["{n:milestone} VEZES ZERO", "MURALHA!", "FECHOU A CASINHA", "NINGUÉM PASSA!", "É PRA EMOLDURAR", "SÃO {n:milestone}!"],
        subtitle: [
          "O goleiro {doClub} alcançou em {season} a marca de {n:milestone} jogos sem sofrer gol na carreira.",
          "Foram {cleanText} só nesta temporada, o suficiente para cruzar a linha dos {n:milestone}.",
          "A luva do jogo histórico já foi pedida para o memorial do clube.",
          "Para os atacantes adversários, o número confirma o que eles já sentiam: furar {surname} é tarefa para poucos.",
        ],
        lead: [
          "Goleiro não comemora gol, comemora placar em branco. E {player} acaba de chegar ao {n:milestone}º jogo da carreira sem ser vazado.",
          "Tem marca que não aparece nos melhores momentos, mas pesa na história. {surname} completou em {season} a conta de {n:milestone} jogos sem sofrer gol.",
          "{cleanText} só nesta temporada. Foi o que faltava para {surname} alcançar a marca de {n:milestone} na carreira e entrar na galeria dos grandes goleiros.",
          young
            ? "Com apenas {age} anos, {surname} já tem uma marca que muito goleiro veterano não alcançou: {n:milestone} jogos sem sofrer gol."
            : veteran
              ? "Aos {age} anos, {surname} segue fazendo o que sempre fez: fechar o gol. A diferença é que agora a conta chegou a {n:milestone}."
              : "No auge, aos {age} anos, {surname} cravou o número redondo: {n:milestone} jogos sem sofrer gol, e com cara de quem ainda vai longe.",
        ],
        body: [
          "A contagem de {surname} tem de tudo: defesa à queima-roupa, pênalti pegado, saída do gol no tempo certo e tarde inteira sem ser incomodado. A marca de {n:milestone} veio em {season}, numa temporada que terminou com {cleanText}.",
          "No vestiário, os zagueiros fizeram questão de levantar o goleiro nos ombros. \"Metade é nossa\", brincou um deles. {surname} riu e devolveu: \"A metade difícil é minha\".",
          "Goleiro raramente vira manchete por aquilo que não acontece. Mas {n:milestone} jogos de rede intacta são uma obra de constância: concentração do primeiro ao último minuto, mesmo quando a bola passa meia hora sem chegar.",
          "O primeiro jogo sem sofrer gol, lembra quem viu, foi quase por acaso, com o time inteiro recuado. Hoje, a tranquilidade dele organiza a defesa, e o grito de \"deixa!\" virou uma das trilhas sonoras do estádio.",
          "O preparador de goleiros {doClub} guarda uma planilha com cada um desses jogos. Ali estão anotadas as defesas mais difíceis, os cruzamentos cortados e até as vezes em que ele precisou sair da área. A planilha agora tem {n:milestone} linhas.",
          "A diretoria {doClub} prepara uma homenagem antes do próximo jogo em casa, com placa, camisa comemorativa e mosaico da torcida. Nas redes, o clube publicou um vídeo com as defesas mais bonitas da carreira, que viralizou em poucas horas.",
          "Nem todo mundo se emociona com estatística. Alguns comentaristas lembram que goleiro também é julgado pelos jogos em que sofre gol, e que a marca não apaga falhas de outras temporadas. Ele parece não se importar: no dia seguinte, estava no CT antes de todo mundo.",
        ],
        quote: [
          "Goleiro não tem gol pra comemorar. Então eu comemoro cada jogo em que a gente sai sem levar. Chegar a {n:milestone} é emocionante.",
          "Isso é da defesa inteira. Zagueiro, lateral, volante, todo mundo que se jogou na frente da bola por mim.",
          "Meu primeiro treinador de goleiros dizia que goleiro bom é o que ninguém percebe. Hoje eu entendi.",
          "Minha mãe não consegue assistir pênalti. Ela vai ficar feliz com esse número, mas não vai ver o próximo.",
          "Pedi a luva do jogo. Vai pra estante, do lado da primeira luva que eu ganhei.",
          "Não vou ficar olhando pra trás. Amanhã tem treino, e o próximo jogo sem levar gol é o único que importa.",
        ],
        voices: [
          { who: "Técnico {doClub}", text: "Ter ele atrás muda o jeito do time jogar. A gente pode arriscar mais, porque sabe quem está lá." },
          { who: "Capitão {doClub}", text: "Jogar na frente dele dá uma segurança absurda. Esse número é a prova." },
          { who: "Primeiro treinador de {first}", text: "Ele chorava quando tomava gol em treino de criança. Chorava de raiva. Ali eu vi que tinha goleiro." },
          { who: "Centroavante rival", text: "Você acha que fez tudo certo, chuta no canto e ele está lá. Dá raiva, mas é respeito." },
        ],
        fans: {
          home: [
            "{n:milestone} jogos sem levar gol, paredão de respeito",
            "eu tava no estádio no primeiro e tô aqui agora, chorei",
            "atacante adversário treina a semana toda pra perder pra ele",
            "luva comemorativa já tá na loja? quero",
            "quem fala mal do {surname} nunca viu ele pegar uma daquelas",
            "bota a luva no museu do clube",
            "nossa zaga erra e ele salva, toda santa semana",
            "{n:milestone} vezes fechando o gol e humildade sempre",
            young ? "{age} anos e já com essa marca? meu deus" : veteran ? "{age} anos e pegando tudo, vinho bom" : "goleiro de seleção, só não vê quem não quer",
          ],
          away: [
            "com aquela zaga até minha avó fecha o gol",
            "quero ver contar os frangos também",
            "{n:milestone} jogos contra ataque fraco",
            "parabéns, mas contra a gente ele leva",
            "goleiro bom pega pênalti, cadê?",
            "respeito, mas não é tudo isso não",
          ],
        },
        takes: {
          hype: [
            "{n:milestone} jogos sem sofrer gol! Gente, goleiro não tem manchete fácil, e esse aí obrigou o futebol inteiro a olhar pra ele!",
            "É o tipo de marca que só os gigantes da posição alcançam. {surname} já está nessa prateleira, e ainda tem lenha pra queimar!",
            "Eu fico impressionado com a calma. Nunca vi {surname} desesperado. Isso passa pra defesa, passa pro time inteiro!",
          ],
          corneta: [
            "Bonito o número, mas com aquele sistema defensivo, qualquer goleiro razoável ia ter marca parecida.",
            "Goleiro se mede em jogo grande. Eu lembro de bola defensável que ele levou em mata-mata, e aí nenhuma planilha salva.",
            "Daqui a pouco vão querer fazer estátua de goleiro por jogo em que a bola não chegou. Calma, gente.",
          ],
          analysis: [
            "{cleanText} nesta temporada. O segredo está no posicionamento: ele quase não precisa voar, porque já está no lugar certo.",
            "Repara na saída do gol. {surname} corta cruzamento que outros goleiros deixam pro zagueiro, e isso tira muita bola perigosa antes de virar finalização.",
            "Marca de constância e de liderança. Goleiro que organiza a linha de defesa sofre menos chute, e sofre menos gol.",
          ],
        },
        poll: [
          { question: "{surname} é o melhor goleiro em atividade?", yes: "É o melhor", no: "Tem melhor", yesShare: 56 },
          { question: "{surname} chega ao próximo número redondo?", yes: "Chega fácil", no: "Vai parar antes", yesShare: 66 },
          { question: "{oClub} deve aposentar a camisa {shirt} quando ele parar?", yes: "Aposenta", no: "Não precisa", yesShare: 48 },
        ],
        radio: [
          "Apita o árbitro! Acabou! E {surname} sai de campo mais uma vez sem buscar a bola no fundo da rede: são {n:milestone}!",
          "Que defesa! Ele não deixa! O paredão segue de pé, e a marca histórica está garantida!",
          "Anota, ouvinte, anota com caneta de ouro: {n:milestone} jogos sem sofrer gol!",
          "Fecharam a casinha! O camisa {shirt} é aplaudido de pé pela torcida inteira!",
        ],
        chat: [
          "{n:milestone} JOGOS SEM LEVAR GOL GENTE",
          "alguém sabe se vai ter homenagem no próximo jogo?",
          "eu quero a luva comemorativa pro meu filho",
          "lembra quando falavam que ele era baixo pra goleiro? kkkk",
          "goleiro desse nível a gente só vê de geração em geração",
          "a zaga devia pagar um almoço pra ele toda semana",
          "o grupo do rival tá em silêncio hoje",
          "se vender esse goleiro eu paro de ir no estádio",
          "próximo número redondo já tá chegando, anota",
        ],
        notifications: [
          "Preparador de goleiros: \"Planilha atualizada: {n:milestone}. Orgulho demais\"",
          "Mãe: \"filho, fizeram um bolo com uma luva em cima, vem buscar\"",
          "Clube publicou: \"{n:milestone} vezes {surname}\"",
          "+41 mil novos seguidores depois do vídeo das defesas",
          "Zagueiro {doClub}: \"metade é nossa, hein\"",
        ],
        hashtags: ["Paredao{n:milestone}", "{surname}{n:milestone}", "{clubAbbr}", "MarcaHistorica", "NinguemPassa", "Muralha"],
        tv: [
          "Marca histórica no gol {doClub}: {player} completa {n:milestone} jogos sem sofrer gol na carreira.",
          "Goleiro não faz gol, mas faz história. {surname} chega aos {n:milestone} jogos de rede intacta, e a torcida prepara a festa.",
          "Veja as defesas mais bonitas da trajetória de {surname}, o goleiro que chegou a {n:milestone} jogos sem ser vazado.",
        ],
        cover: ["{n:milestone} vezes zero", "{surname}, o goleiro que ninguém fura", "Por dentro da muralha: como {surname} fecha o gol"],
      };
    }
    return {
      kicker: ["MARCA HISTÓRICA", "NÚMERO REDONDO", "GOL {n:milestone}", "PARA A GALERIA"],
      title: [
        "{surname} chega a {n:milestone} gols na carreira e entra num clube seleto",
        "Gol {n:milestone}! {surname} alcança a marca redonda em {season}",
        "{n:milestone} vezes {surname}: a contagem que começou num campinho chega ao número redondo",
        "A bola do {n:milestone}º gol já tem destino: a estante de {surname}",
        thousand ? "Mil gols! {surname} entra de vez para a lenda do futebol" : big ? "{n:milestone} gols: {surname} já fala a língua dos imortais" : "{n:milestone} gols e contando: {surname} não pensa em parar",
        defender ? "Um {pos} artilheiro: {surname} chega a {n:milestone} gols na carreira" : "{surname} carimba o gol {n:milestone} e pede a bola de lembrança",
        "Do primeiro ao {n:milestone}º: a trajetória de gols de {surname}",
        "{oClub} celebra o gol {n:milestone} de {surname}",
        young ? "Com só {age} anos, {surname} já soma {n:milestone} gols" : veteran ? "Aos {age} anos, {surname} alcança os {n:milestone} gols" : "{surname} alcança os {n:milestone} gols no auge da carreira",
      ],
      shout: ["GOL {n:milestone}!", "NÚMERO REDONDO!", "MARCA HISTÓRICA", "CONTA DE LENDA", "ANOTA AÍ!", "É PRA EMOLDURAR"],
      subtitle: [
        "O camisa {shirt} {doClub} alcançou a marca de {n:milestone} gols na carreira durante a temporada {season} e já soma {gols:careerGoals}.",
        "Foram {goalsText} só neste ano, o suficiente para cruzar a linha dos {n:milestone} e entrar num grupo restrito.",
        "A bola do gol histórico foi guardada pelo roupeiro e deve ganhar lugar de honra na casa da família.",
        defender
          ? "Para um {pos}, é uma marca quase surreal: muito centroavante encerra a carreira sem chegar lá."
          : "Da escolinha aos estádios lotados, a contagem de {surname} chegou ao número que todo artilheiro sonha em ver.",
      ],
      lead: [
        "Começou num gol qualquer, numa partida que pouca gente lembra. Em {season}, {player} chegou ao {n:milestone}º gol da carreira e transformou a contagem em monumento.",
        "Tem número que só aparece em biografia de ídolo. {surname} acaba de escrever o dele: {n:milestone} gols na carreira, uma marca que coloca o camisa {shirt} {doClub} em outro patamar.",
        "{gols:careerGoals} na carreira, {goalsText} só em {season}. Em algum momento deste ano, {surname} passou pela marca dos {n:milestone}, e o futebol parou para contar.",
        young
          ? "Com apenas {age} anos, {surname} já tem uma marca que muito veterano não alcançou: {n:milestone} gols na carreira."
          : veteran
            ? "Aos {age} anos, {surname} segue fazendo o que sempre fez: gol. A diferença é que agora a conta chegou a {n:milestone}."
            : "No auge, aos {age} anos, {surname} cravou o número redondo: {n:milestone} gols na carreira, e com cara de quem ainda vai longe.",
      ],
      body: [
        "A contagem de {surname} tem de tudo: gol de cabeça em escanteio, chute de fora da área, pênalti com paradinha, rebote empurrado com a canela. O {n:milestone}º veio em {season}, numa temporada que terminou com {goalsText}.",
        "No vestiário, os companheiros prepararam uma camisa especial com o número {n:milestone} nas costas. {surname} posou para a foto, agradeceu ao grupo e pediu que a bola do jogo fosse entregue ao pai, que estava na arquibancada.",
        defender
          ? "Para um {pos}, é uma marca quase surreal. {surname} construiu a conta em bola parada, em cabeçada no primeiro pau e em chegada de surpresa, enquanto os atacantes adversários se perguntavam quem deveria marcá-lo."
          : big
            ? "Pouquíssimos jogadores chegaram a esse número em atividade. A partir de agora, o nome de {surname} aparece em listas que antes só tinham lendas de pôster na parede."
            : "É uma marca que separa o jogador que faz gol do artilheiro de carreira. A partir de agora, o nome de {surname} aparece em listas que antes pareciam distantes demais.",
        "O primeiro gol, lembra quem viu, foi meio sem jeito, quase sem comemoração. {surname} era um garoto tentando se firmar. Hoje, cada gol é contado, filmado e comentado, mas a comemoração continua a mesma: braços abertos e o olhar procurando a família.",
        "A diretoria {doClub} prepara uma homenagem antes do próximo jogo em casa, com placa e mosaico da torcida. Nas redes, o clube publicou um vídeo com uma seleção dos gols da carreira, que viralizou em poucas horas.",
        "Agora, a carreira de {surname} soma {gols:careerGoals}, e a pergunta da torcida {doClub} é simples: quando vem o próximo número redondo?",
        "Nem todo mundo se emociona com estatística. Alguns comentaristas lembram que marca individual não ganha campeonato, e que o desafio de {surname} é transformar gol em taça. Ele parece não se importar: no dia seguinte, estava no CT antes de todo mundo.",
      ],
      quote: [
        "Eu lembro do primeiro como se fosse ontem. Chegar a {n:milestone} é coisa que eu nem sonhava quando era moleque.",
        "Esse gol é da minha família. Eles aguentaram as viagens, as derrotas, as lesões. Esse número é nosso.",
        "Não vou parar pra ficar admirando. Amanhã tem treino, e o próximo gol já é o mais importante.",
        "Agradeço a cada companheiro que me deu um passe. Ninguém faz {n:milestone} gols sozinho.",
        "Meu pai contava os gols num caderno. Acho que ele vai precisar de um caderno novo.",
        "Pedi a bola do jogo. Vai pra estante, do lado da chuteira do primeiro gol.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Marca de jogador diferente. E ele já está pensando no próximo gol, que é o que mais me agrada." },
        { who: "Capitão {doClub}", text: "A gente brinca que ele conta gol até em rachão. Agora ele tem motivo pra contar." },
        { who: "Primeiro treinador de {first}", text: "Ele era um menino magrinho e já pedia pra bater todos os pênaltis. Eu sabia que vinha coisa grande." },
        { who: "Comentarista de TV", text: "Números redondos são simbólicos, mas este diz muito sobre regularidade. Ninguém chega lá vivendo de uma temporada boa." },
      ],
      fans: {
        home: [
          "{n:milestone}!!!! que honra ver esse cara jogar",
          "eu tava no estádio no primeiro e tô aqui no {n:milestone}º, chorei",
          "monstro, lenda, ídolo, escolhe aí",
          "camisa comemorativa já tá na loja? quero três",
          "{gols:careerGoals} na carreira e ainda tem gente que duvida",
          "rumo ao próximo número redondo",
          "quem ri do {surname} nunca viu ele de perto",
          "bota a bola no museu do clube",
          "meu filho já sabe a música dele de cor",
          veteran ? "{age} anos e fazendo gol como menino" : "e ainda tem muita lenha pra queimar",
        ],
        away: [
          "metade desses gols foi em jogo sem valor",
          "{n:milestone} gols e quantos em final?",
          "com aquele time servindo até eu fazia",
          "parabéns, mas contra a gente ele sempre some",
          "conta gol de pênalti também? ah tá",
          "marca bonita, quero ver taça",
          "respeito, mas não é tudo isso não",
        ],
      },
      takes: {
        hype: [
          "{n:milestone} gols! Tem que levantar e aplaudir! Isso é carreira de quem vai ter nome em placa de estádio!",
          thousand
            ? "Mil gols, minha gente! Isso é coisa que a gente achava que nunca mais ia ver! É lenda viva!"
            : "Eu me lembro de {surname} chegando, desconfiado, e hoje é isso: {n:milestone} gols. Eu me sinto privilegiado de ter acompanhado!",
          "Não é só quantidade, é qualidade. Tem gol decisivo, tem gol bonito, tem gol em clássico. A coleção de {surname} é completa!",
        ],
        corneta: [
          "Bonito, mas número redondo não ganha jogo. Quantos desses gols valeram taça? É essa a conta que eu faço.",
          "Muita gente aí infla a conta com pênalti e gol em jogo já decidido. Eu respeito, mas não me venha falar em lenda.",
          "Agora vai ficar todo mundo esperando o próximo número redondo, e ele vai começar a jogar para a estatística. Já vi esse filme.",
        ],
        analysis: [
          "O dado mais interessante é a constância: {gols:careerGoals} na carreira e {goalsText} só nesta temporada. Não é pico, é platô alto.",
          defender
            ? "Para um {pos}, o volume é raríssimo. A explicação está no jogo aéreo e no tempo de chegada à área, que ele aprimorou ao longo dos anos."
            : "Repara na evolução: no começo da carreira, ele dependia muito da velocidade. Hoje, faz gol com posicionamento e leitura, e é isso que dá longevidade.",
          "Marca individual também é reflexo de saúde: para chegar a {n:milestone}, é preciso estar em campo. {surname} quase não para no departamento médico.",
        ],
      },
      poll: [
        { question: "{surname} chega ao próximo número redondo?", yes: "Chega fácil", no: "Vai parar antes", yesShare: 68 },
        { question: "{surname} já é o maior artilheiro que você viu jogar?", yes: "Já é", no: "Ainda não", yesShare: 45 },
        { question: "{oClub} deve fazer uma estátua de {surname}?", yes: "Estátua já", no: "Calma lá", yesShare: 55 },
      ],
      radio: [
        "Guarda essa bola, que ela vai para o museu! Gol de número {n:milestone} de {surname}!",
        "Pode soltar o foguete, pode estourar o champanhe: chegou o {n:milestone}º!",
        "Anota, ouvinte, anota com caneta de ouro: {n:milestone} gols na carreira!",
        "É histórico! O camisa {shirt} chega ao número redondo e o estádio inteiro canta o nome dele!",
      ],
      chat: [
        "GOL {n:milestone} GALERA",
        "alguém gravou a comemoração? tô sem sinal aqui",
        "eu vou emoldurar a capa do jornal amanhã",
        "lembra quando falavam que ele não sabia fazer gol? kkkk",
        "a camisa com o número {n:milestone} tem que virar uniforme oficial",
        "o pai dele na arquibancada chorando acabou comigo",
        "o grupo do rival tá em silêncio hoje",
        "próximo número redondo já tá na mira",
        "se esse homem sair do clube eu paro de torcer",
      ],
      notifications: [
        "Clube publicou: \"{n:milestone} vezes {surname}\"",
        "Pai: \"guardei a bola. o caderno acabou, vou comprar outro\"",
        "Ex-técnico da base: \"Eu sempre soube. Parabéns, campeão\"",
        "+64 mil novos seguidores depois do vídeo com os gols da carreira",
        "Roupeiro {doClub}: \"a camisa {n:milestone} tá separada, ninguém toca\"",
      ],
      hashtags: ["Gol{n:milestone}", "{surname}{n:milestone}", "{clubAbbr}", "MarcaHistorica", "NumeroRedondo", "Lenda"],
      tv: [
        "Marca histórica: {player} chega a {n:milestone} gols na carreira e é festejado pela torcida {doClub}.",
        "Do primeiro ao {n:milestone}º: relembre a trajetória de gols de {surname}, que alcançou o número redondo nesta temporada.",
        "No vestiário, camisa especial e muita emoção. Veja como {surname} comemorou a marca de {n:milestone} gols.",
      ],
      cover: [thousand ? "O homem dos mil gols" : "O homem dos {n:milestone} gols", "{surname} e a contagem que virou monumento", thousand ? "Mil vezes {surname}" : "Do campinho ao gol {n:milestone}"],
    };
  },

  "ballon-dor": (c) => {
    const { keeper, defender, veteran, young } = profile(c);
    const count = c.seed.n.count ?? 1;
    const first = count <= 1;
    const clean = c.seed.n.clean ?? 0;
    const cleanTimes = clean === 1 ? "uma vez" : "{n:clean} vezes";
    return {
      kicker: ["MELHOR DO MUNDO", first ? "O TOPO DO PLANETA" : "DE NOVO NO TOPO", "BOLA DE OURO", "NOITE DE GALA"],
      title: [
        first ? "{surname} é o melhor jogador do mundo" : "{surname} é o melhor do mundo pela {n:count}ª vez",
        first ? "A Bola de Ouro é de {surname}" : "{extf:count} Bolas de Ouro: {surname} entra no panteão do futebol",
        "{surname} conquista a Bola de Ouro e coloca {oCountry} no topo do planeta",
        first ? "Do campinho ao topo do mundo: {surname} conquista a Bola de Ouro" : "Coleção de ouro: {surname} soma {extf:count} Bolas de Ouro",
        keeper
          ? "Um goleiro no topo do mundo: {surname} quebra a lógica e leva a Bola de Ouro"
          : defender
            ? "Um {pos} melhor do mundo: {surname} quebra a lógica e leva a Bola de Ouro"
            : "{goalsText} e a Bola de Ouro: {surname} fecha {season} no topo do mundo",
        "Noite de gala: {surname} sobe ao palco e desce com a Bola de Ouro",
        "{oClub} tem o melhor jogador do planeta",
        veteran ? "Aos {age} anos, {surname} é eleito o melhor do mundo" : young ? "Com {age} anos, {surname} já é o melhor do mundo" : "No auge, {surname} conquista o mundo com a Bola de Ouro",
        "Ouro puro: {surname} é eleito o melhor jogador do planeta em {season}",
        first ? "O mundo se rende a {surname}" : "{surname} de novo: o mundo continua aos pés dele",
      ],
      shout: ["MELHOR DO MUNDO!", "OURO PURO!", "O MUNDO É DELE!", first ? "REI DO PLANETA" : "DE NOVO, O REI!", "BOLA DE OURO!", "NO TOPO DO MUNDO"],
      subtitle: [
        "Eleito em votação de jornalistas e técnicos de todo o planeta, o camisa {shirt} {doClub} superou os outros finalistas e levou o prêmio mais cobiçado do futebol.",
        keeper
          ? "Com {cleanText} e nota média {rating}, o goleiro convenceu os jurados de que defender também decide."
          : "{goalsText}, {assistsText} e nota média {rating}: os números que convenceram os jurados.",
        first ? "É a primeira Bola de Ouro da carreira, e a família estava na plateia para ver." : "É a {n:count}ª Bola de Ouro da carreira, e desta vez ninguém na plateia pareceu surpreso.",
        first ? "A premiação encerra uma temporada de sonho e abre outra conversa: até onde ele pode chegar?" : "A coleção cresce, e a conversa agora é sobre o lugar dele entre os maiores da história.",
        "A conquista coroa uma temporada em que {surname} foi, para muita gente, simplesmente imparável.",
      ],
      lead: [
        first
          ? "O envelope foi aberto, o apresentador fez suspense e o nome ecoou no salão: {player}. O camisa {shirt} {doClub} é o melhor jogador do mundo em {season}."
          : "O envelope foi aberto, o apresentador fez suspense e o nome ecoou no salão, de novo: {player}. Pela {n:count}ª vez, o camisa {shirt} {doClub} é o melhor jogador do mundo.",
        "Do lado de fora do salão de gala, a torcida {doClub} já fazia festa antes de o apresentador falar. Lá dentro, {surname} ajeitou o paletó, subiu ao palco e segurou a Bola de Ouro como quem segura um filho.",
        first
          ? "Tem prêmio que coroa uma temporada. A Bola de Ouro de {surname} coroa uma vida inteira de esforço, do campinho de terra ao palco mais famoso do futebol."
          : "Ganhar uma vez já coloca qualquer jogador na história. Com {extf:count} Bolas de Ouro, {surname} passa a disputar outra conversa: a dos maiores de todos os tempos.",
        keeper
          ? "Goleiro quase nunca ganha esse prêmio. {surname} ganhou. Com {cleanText} e defesas que rodaram o mundo, ele quebrou a lógica de uma premiação feita para quem faz gol."
          : "Foram {goalsText}, {assistsText} e uma coleção de atuações que não deixaram dúvida. {player} é o dono da Bola de Ouro de {season}.",
        veteran
          ? "Aos {age} anos, quando muitos colegas de geração já penduraram as chuteiras, {surname} foi eleito o melhor jogador do planeta. O relógio, pelo visto, não manda nele."
          : young
            ? "Com apenas {age} anos, {surname} chegou aonde a maioria dos craques nunca chega. E o mais assustador, para os rivais, é que ele ainda está aprendendo."
            : "No auge físico e técnico, aos {age} anos, {surname} transformou uma temporada brilhante no prêmio mais desejado do futebol.",
      ],
      body: [
        "A cerimônia teve tapete vermelho, orquestra e um salão lotado de estrelas. Quando os três finalistas foram chamados ao palco, {surname} parecia o mais tranquilo. Só perdeu a pose quando ouviu o próprio nome: levou as mãos ao rosto e precisou de alguns segundos para caminhar até o troféu.",
        keeper
          ? `A temporada justificou a escolha. Em {appsText}, ele passou ${cleanTimes} sem ser vazado, teve nota média {rating} e fez uma série de defesas que viraram vídeo obrigatório nas redes. Os jurados destacaram a regularidade: em jogo grande, ele quase nunca falhou.`
          : "A temporada justificou a escolha. Foram {goalsText} e {assistsText} em {appsText}, nota média {rating} e um punhado de atuações que viraram referência. Os jurados destacaram a regularidade: em jogo grande, ele apareceu.",
        first
          ? `No discurso, ele lembrou da infância, do primeiro par de ${keeper ? "luvas" : "chuteiras"}, que era emprestado, e dos treinadores que o enxergaram antes de todo mundo. A mãe, na primeira fila, chorou do começo ao fim.`
          : "No discurso, já mais à vontade no palco, ele dedicou o troféu aos companheiros e brincou com a família: \"Vai ter que abrir espaço na estante de novo\". A mãe, na primeira fila, chorou como da primeira vez.",
        "{noCountry}, a madrugada foi de festa. Telões em praças, buzinaço, fogos. Nas redes, o nome de {surname} passou horas entre os assuntos mais comentados do planeta, e a camisa {shirt} {doCountry} esgotou em lojas de várias cidades.",
        "Na sede {doClub}, a diretoria já prepara uma homenagem para o próximo jogo em casa. O troféu deve ser exibido no gramado antes de a bola rolar, e o clube estuda uma edição especial da camisa com detalhes dourados.",
        "Nem todo mundo concordou. Torcedores de clubes rivais e parte da imprensa estrangeira defenderam outros finalistas, e a votação virou assunto de debate acalorado nos programas esportivos. Faz parte: Bola de Ouro sem polêmica ainda não foi inventada.",
        first
          ? "O prêmio muda o patamar da carreira. A partir de agora, cada jogo de {surname} será tratado como o jogo do melhor do mundo, com tudo o que isso traz de holofote e de cobrança."
          : "Com {extf:count} Bolas de Ouro, {surname} entra num grupo raríssimo da história do futebol. A comparação com as lendas do passado, que antes parecia exagero, agora é pauta séria.",
        keeper
          ? "Para os goleiros, a noite teve gosto de revanche coletiva. Ex-goleiros e preparadores lotaram as redes de mensagens: finalmente, alguém debaixo da trave foi reconhecido como o melhor de todos."
          : defender
            ? "Para os defensores, a noite teve gosto de revanche coletiva. Num prêmio quase sempre dado a quem faz gol, um {pos} foi reconhecido como o melhor de todos."
            : "Os números da carreira ajudam a dimensionar o momento: {gols:careerGoals} como profissional, e a sensação de que o melhor ainda está por vir.",
      ],
      quote: [
        first
          ? "Quando eu era criança, eu ensaiava esse discurso no espelho do banheiro. Hoje esqueci tudo que tinha ensaiado."
          : "Ganhar de novo é diferente. A primeira é sonho. As outras são trabalho.",
        "Essa bola é da minha mãe. Ela acordou cedo a vida inteira pra eu poder treinar.",
        "Divido esse prêmio com cada companheiro {doClub}. Sem eles, eu não estaria aqui.",
        keeper
          ? "Dizem que esse prêmio não é pra goleiro. Hoje ele foi. Isso é pra todo menino que escolheu ficar debaixo da trave."
          : "Os outros finalistas são gigantes. Estar entre eles já seria uma honra. Ganhar é outra coisa.",
        "Amanhã eu volto pro treino. O troféu fica em casa, a fome vem comigo.",
        "Esse prêmio é de todo torcedor {demonym} que acordou cedo pra me ver jogar.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Eu vejo ele todos os dias. Pra mim, ele já era o melhor do mundo faz tempo; agora é oficial." },
        { who: "Mãe de {first}", text: "Eu só pedia que ele fosse feliz jogando bola. Ele foi um pouquinho além, né?" },
        { who: "Técnico {doCountry}", text: "Ter o melhor do mundo no grupo é privilégio e responsabilidade. Ele sabe lidar com as duas coisas." },
        { who: "Um dos finalistas", text: "Ele mereceu, e eu fui o primeiro a abraçar. Ano que vem a gente se encontra aqui de novo." },
      ],
      fans: {
        home: [
          "o melhor do mundo veste a camisa {shirt} {doClub}, repete comigo",
          "chorei vendo a mãe dele na plateia",
          "quem duvidou que venha pedir desculpa",
          "eu sabia desde o primeiro jogo, tenho print",
          "bola de ouro e humildade, que homem",
          first ? "a primeira de muitas, anota aí" : "{extf:count} bolas de ouro, segura essa",
          "acordei a rua inteira gritando",
          keeper ? "goleiro melhor do mundo sim senhor, aprendam" : "{goalsText} e ainda tinha gente votando em outro kkkk",
          "{surname} no telão da praça e o povo chorando, que noite",
          "vou tatuar, tá decidido",
        ],
        away: [
          "roubado, o outro finalista merecia mais",
          "deram pelo carisma, só pode",
          "quero ver repetir em mata-mata",
          "votação comprada, confia",
          "ok, ele é bom. mas melhor do mundo??",
          "nem foi o melhor do campeonato dele",
          "contra a gente ele não fez nada, então não vale",
        ],
      },
      takes: {
        hype: [
          "É histórico! O melhor jogador do planeta! Quem viu {surname} começar sabe o tamanho disso!",
          "Eu quero ver alguém nessa mesa dizer que não mereceu! Ninguém? Ninguém. Fim do debate.",
          first
            ? "A primeira Bola de Ouro é a que muda tudo. A partir de hoje, {surname} não é mais candidato a nada: é referência mundial."
            : "{extf:count} Bolas de Ouro! A gente está falando de um dos maiores da história, e tem gente que ainda não percebeu.",
        ],
        corneta: [
          "Mereceu? Mereceu. Mas eu daria para outro finalista. Bola de Ouro virou prêmio de marketing faz tempo.",
          "Melhor do mundo tem que decidir final, e eu lembro de jogo grande em que ele sumiu. Vou ser o chato da mesa, sim.",
          "Agora vem a parte difícil: jogar toda semana com o peso de ser o melhor do mundo. Muita gente boa se perdeu aí.",
        ],
        analysis: [
          keeper
            ? "Os jurados premiaram a consistência: {cleanText} e média {rating}. É raro ver goleiro reconhecido assim, mas os números sustentam."
            : "Os números sustentam: {goalsText}, {assistsText} e média {rating}. Mais do que o volume, impressiona o peso das atuações em jogo decisivo.",
          "Taticamente, {surname} virou o eixo {doClub}. O time joga a partir dele e, quando ele não está bem, todo mundo sente. É o tipo de dependência que só os grandes geram.",
          "O prêmio também reconhece maturidade: ele aprendeu a escolher os momentos, a se poupar em jogo resolvido e a crescer quando o jogo pega fogo.",
        ],
      },
      poll: [
        { question: "{surname} mereceu a Bola de Ouro?", yes: "Mereceu", no: "Era de outro", yesShare: 76 },
        first
          ? { question: "{surname} vai ganhar outra Bola de Ouro?", yes: "Vai", no: "Foi a única", yesShare: 63 }
          : { question: "{surname} já está entre os maiores da história?", yes: "Já está", no: "Ainda falta", yesShare: 58 },
        { question: "{surname} deve trocar de clube depois do prêmio?", yes: "Fica onde está", no: "Hora de sair", yesShare: 61 },
      ],
      radio: [
        "É dele! A Bola de Ouro é de {surname}! O melhor do mundo veste a camisa {shirt}!",
        "Pode acordar a vizinhança, ouvinte! Temos o melhor jogador do planeta!",
        first ? "Primeira Bola de Ouro! Chegou ao topo do mundo, e chegou pra ficar!" : "Mais uma! Esse homem coleciona o mundo!",
        "Atenção, {clubCity}: o melhor jogador do mundo mora aí!",
      ],
      chat: [
        "MELHOR DO MUNDO MANOOOO",
        "quem tava vendo a cerimônia ao vivo?",
        "a mãe dele chorando acabou comigo",
        "vou imprimir a foto e colar na parede do bar",
        "segunda-feira ninguém trabalha",
        "agora a diretoria tem que blindar esse homem",
        "o grupo do rival tá em silêncio kkkkk",
        first ? "primeira de muitas, guarda esse print" : "{extf:count}!! já perdi a conta",
        "alguém sabe se o troféu vai ser exibido no estádio?",
      ],
      notifications: [
        "Mãe: \"filho, tô chorando desde que falaram seu nome\"",
        "Técnico {doCountry}: \"Parabéns, craque. Orgulho de todos nós\"",
        "+1,2 milhão de novos seguidores nas últimas horas",
        "Empresário: \"Três marcas querem fechar contrato amanhã. Dorme cedo\"",
        "Capitão {doClub}: \"traz a bola pro vestiário, o grupo quer foto\"",
      ],
      hashtags: ["BolaDeOuro{surname}", "MelhorDoMundo", "{clubAbbr}", "OuroPuro", "{surname}", first ? "APrimeiraDeMuitas" : "ColecaoDeOuro"],
      tv: [
        first
          ? "Boa noite. O futebol tem um novo rei: {player} é o vencedor da Bola de Ouro de {season}."
          : "Boa noite. {player} é, pela {n:count}ª vez, o vencedor da Bola de Ouro.",
        "Festa nas ruas: o camisa {shirt} {doClub} é eleito o melhor jogador do mundo. Nossa equipe acompanhou a emoção da família.",
        "Veja como foi a noite de gala que consagrou {surname}, e o que os jurados destacaram na temporada do craque.",
      ],
      cover: [
        "O melhor do mundo",
        first ? "{surname}: a noite em que o mundo se curvou" : "{surname} e a coleção de ouro",
        first ? "Por dentro da noite mais importante da vida de {surname}" : "Como {surname} voltou ao topo do mundo",
      ],
    };
  },

  "golden-shoe": (c) => {
    const { defender, keeper } = profile(c);
    const count = c.seed.n.count ?? 1;
    const first = count <= 1;
    // Goleiro e defensor não deveriam ganhar, mas o texto tem que aguentar.
    const unusual = defender || keeper;
    return {
      kicker: ["CHUTEIRA DE OURO", "O MAIOR ARTILHEIRO", first ? "PÉ DE OURO" : "COLECIONADOR DE OURO", "FARO DE GOL"],
      title: [
        first ? "{surname} ganha a Chuteira de Ouro com {goalsText}" : "{surname} conquista a {n:count}ª Chuteira de Ouro com {goalsText}",
        "Ninguém fez mais gols: {surname} é o maior artilheiro das grandes ligas",
        "Pé de ouro: com {goalsText}, {surname} chega ao topo dos goleadores",
        "A Chuteira de Ouro tem dono: {surname}",
        first ? "Primeira Chuteira de Ouro: {surname} entra na elite dos goleadores" : "{extf:count} Chuteiras de Ouro: {surname} vira colecionador de artilharias",
        "{oClub} tem o goleador mais letal das grandes ligas",
        "Chuteira dourada no pé: {surname} termina {season} como o maior goleador",
        unusual ? "Um {pos} com a Chuteira de Ouro: {surname} desafia a lógica" : "{goalsText} e ninguém por perto: a Chuteira de Ouro é de {surname}",
        "Artilheiro dos artilheiros: {surname} fica com a Chuteira de Ouro de {season}",
      ],
      shout: ["PÉ DE OURO!", "ARTILHEIRO DOS ARTILHEIROS", "DOURADA!", "CHUTEIRA DE OURO!", first ? "BRILHOU!" : "OUTRA DOURADA!", "MIRA CALIBRADA"],
      subtitle: [
        "Com {goalsText} em {appsText}, o camisa {shirt} {doClub} terminou a temporada como o maior goleador entre as grandes ligas.",
        first
          ? "É a primeira Chuteira de Ouro da carreira de {surname}, que já soma {gols:careerGoals} como profissional."
          : "É a {n:count}ª Chuteira de Ouro da carreira de {surname}, que já soma {gols:careerGoals} como profissional.",
        "Os concorrentes até tentaram acompanhar, mas a reta final da temporada foi um monólogo do artilheiro {doClub}.",
        "O prêmio reconhece quem mais balançou as redes, com peso maior para os campeonatos mais fortes.",
      ],
      lead: [
        "Contar gol virou rotina para quem acompanha {player}. Em {season}, a soma chegou a {goalsText}, mais do que qualquer outro jogador das grandes ligas, e rendeu a Chuteira de Ouro.",
        "Existem artilheiros. E existe o artilheiro dos artilheiros. Em {season}, esse título informal tem nome, sobrenome e camisa {shirt}: {surname}, {doClub}.",
        first
          ? "A primeira Chuteira de Ouro a gente nunca esquece. {surname} recebeu o troféu dourado com a família ao lado e um sorriso de quem ainda não acreditava."
          : "Já virou costume: {surname} terminou mais uma temporada no topo da artilharia e levou para casa a {n:count}ª Chuteira de Ouro da carreira.",
        "{goalsText} em {appsText}. Atrás dele na lista de goleadores, sobrou só poeira: {surname} é o dono da Chuteira de Ouro de {season}.",
      ],
      body: [
        "A disputa pela artilharia teve nomes fortes na largada, mas {surname} disparou ainda na primeira metade da temporada e não deixou mais ninguém encostar. Na reta final, a dúvida não era se ele levaria a Chuteira de Ouro, mas por quantos gols de diferença.",
        unusual
          ? "Para um {pos}, o feito é quase inexplicável. Os analistas {doClub} apontam a bola parada e a chegada de surpresa como segredos: ninguém marca quem não deveria estar ali."
          : "Os gols vieram de todos os jeitos: de cabeça, de falta, de pênalti, de primeira na pequena área. Os analistas {doClub} apontam a melhora no posicionamento como o grande segredo: ele aprendeu a chegar na hora certa, nem antes nem depois.",
        "O troféu, uma chuteira dourada montada sobre uma base de mármore, foi entregue numa cerimônia discreta, com família e companheiros. {surname} pediu que o restante do elenco subisse ao palco: \"Sem passe, não tem gol\".",
        first
          ? "Para {surname}, o prêmio tem gosto especial: é a primeira vez que o nome dele aparece no topo da lista de goleadores de todas as grandes ligas. A chuteira vai para a casa da família, em lugar de destaque."
          : "Com {extf:count} Chuteiras de Ouro, {surname} entra num grupo muito restrito de goleadores que repetiram o feito. A sala de troféus da família já ganhou uma prateleira só para elas.",
        "A torcida {doClub} fez festa nas redes, com montagens da chuteira dourada no pé do camisa {shirt}. No estádio, uma faixa enorme resumiu o sentimento: \"Nosso pé de ouro\".",
        "Do lado dos rivais, sobrou ironia: houve quem lembrasse que muitos gols saíram em jogos já decididos, e quem cobrasse o mesmo faro nos mata-matas. {surname} não respondeu. Preferiu postar uma foto do troféu sem legenda.",
        "Fora de campo, o prêmio aquece o mercado. Clubes interessados sabem que artilheiro com Chuteira de Ouro não sai barato, e a diretoria {doClub} avisa que só conversa diante de uma proposta fora da curva.",
      ],
      quote: [
        "Eu durmo pensando em gol e acordo pensando em gol. Essa chuteira é o resultado disso.",
        "Sem os meus companheiros, eu era só um cara parado na área. Metade dessa chuteira é deles.",
        first ? "Quando era criança, eu pintava a chuteira com tinta dourada. Agora tenho uma de verdade." : "A primeira foi emoção. Essa aqui é confirmação.",
        "Não fico olhando a artilharia durante o ano. Só olho no fim, e esse ano o fim foi bonito.",
        "Meu pai sempre disse: quem chuta mais, faz mais. Eu chuto muito.",
        "A chuteira vai pra casa da minha mãe. Era ela que lavava as minhas quando eu era moleque.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Ele tem uma coisa que não se treina: sabe onde a bola vai cair antes de ela cair." },
        { who: "Zagueiro adversário", text: "Você marca ele o jogo inteiro, ele some por dois segundos e pronto, é gol." },
        { who: "Roupeiro {doClub}", text: "Ele usa a mesma chuteira até rasgar. Agora vai ter uma que não pode usar." },
        { who: "Comentarista de TV", text: "Chuteira de Ouro é prêmio de regularidade. Ninguém ganha com um mês bom." },
      ],
      fans: {
        home: [
          "pé de ouro é pouco, esse homem é de diamante",
          "{goalsText} e ainda acham pouco",
          first ? "a primeira de muitas chuteiras" : "{extf:count} chuteiras de ouro, coleção completa vem aí",
          "os goleiros da liga deviam abrir um grupo de apoio kkkk",
          "eu vi quase todos ao vivo, sou privilegiado",
          "quero ver alguém tirar a artilharia dele",
          "bota a chuteira no museu do clube",
          "artilheiro nato, desde a base",
          "o cara não desperdiça nada, que eficiência",
          "vender esse homem é crime",
        ],
        away: [
          "artilheiro de pênalti",
          "fez gol em time pequeno, grandes coisas",
          "quero ver fazer isso em final",
          "com aquele time até eu",
          "chuteira de ouro não ganha campeonato",
          "sumiu quando o jogo valia",
        ],
      },
      takes: {
        hype: [
          "Isso é artilheiro de verdade! {goalsText}! E não foi em campeonato fraco não, foi contra algumas das melhores defesas do mundo!",
          "Quem tem {surname} começa o jogo ganhando de um a zero. Não tem outro jeito de explicar.",
          first
            ? "A primeira Chuteira de Ouro é só o começo. Esse cara tem uma fome de gol que eu não via há muito tempo."
            : "{extf:count} Chuteiras de Ouro! Me fala quantos artilheiros na história têm isso. Pouquíssimos!",
        ],
        corneta: [
          "Chuteira de Ouro bonita, mas eu queria ver esse faro todo nos mata-matas. Gol em jogo decidido enche planilha.",
          "Vai ser vendido na próxima janela. Artilheiro premiado é vitrine, não é ídolo.",
          "Metade dos gols é mérito do meio-campo, que deixa ele na cara do gol. Quero ver ele criando sozinho.",
        ],
        analysis: [
          "{goalsText} em {appsText}. A média é absurda, mas o dado mais interessante é a conversão: ele precisa de poucas chances para marcar.",
          unusual
            ? "Repara na bola aérea. {surname} ataca o espaço com um tempo de salto que pouca gente tem, e a marcação adversária nunca sabe quem deve pegá-lo."
            : "Repara no primeiro passo. {surname} ganha do zagueiro no arranque curto, de um ou dois metros, e é ali que o gol nasce.",
          "O prêmio pesa no mercado: um goleador desse nível dita o preço das propostas. {oClub} vai ter que decidir se é vendedor ou comprador.",
        ],
      },
      poll: [
        { question: "{surname} leva a Chuteira de Ouro de novo no ano que vem?", yes: "Leva", no: "Alguém tira", yesShare: 59 },
        { question: "{surname} é o melhor finalizador em atividade?", yes: "É o melhor", no: "Tem melhor", yesShare: 52 },
        { question: "{oClub} deve vender {surname} se vier proposta recorde?", yes: "Não vende", no: "Vende e reforça", yesShare: 66 },
      ],
      radio: [
        "Gol! Mais um para a coleção do pé de ouro!",
        "Ele não perdoa! O camisa {shirt} segue disparado na artilharia!",
        "Pode dourar a chuteira, que esse pé é abençoado!",
        "Olha o faro de gol! Estava ali, no lugar certo, como sempre!",
      ],
      chat: [
        "CHUTEIRA DE OURO É NOSSAAAA",
        "{goalsText} meu deus",
        "eu falei no começo do ano que ele ia ser artilheiro, ninguém acreditou",
        "alguém tem o vídeo da entrega?",
        "vou comprar uma chuteira dourada pro meu filho",
        "a diretoria TEM que renovar",
        "o pessoal do rival tá quieto hoje né",
        first ? "primeira de muitas" : "{extf:count} já, colecionador",
        "próximo passo é a bola de ouro, anota",
      ],
      notifications: [
        "Assessoria: \"Cerimônia confirmada. Leva a família\"",
        "Mãe: \"filho, onde eu coloco a chuteira? na estante ou no seu quarto?\"",
        "Empresário: \"Me liga. O telefone não para\"",
        "+87 mil novos seguidores depois do anúncio",
        "Goleiro {doClub}: \"parabéns, mas no treino eu ainda pego tudo\"",
      ],
      hashtags: ["ChuteiraDeOuro", "PeDeOuro", "{surname}{goalsText}", "{clubAbbr}", "Artilheiro", "Goleador{season}"],
      tv: [
        "O maior artilheiro das grandes ligas na temporada {season} é {player}. Foram {goalsText}, e a Chuteira de Ouro.",
        first
          ? "Festa {noClub}: o camisa {shirt} recebe a Chuteira de Ouro pela primeira vez na carreira."
          : "Festa {noClub}: o camisa {shirt} recebe a Chuteira de Ouro pela {n:count}ª vez na carreira.",
        "Veja os gols da temporada de {surname}, o dono da Chuteira de Ouro.",
      ],
      cover: ["Pé de ouro", "{surname} e a ciência do gol", first ? "A primeira chuteira dourada de {surname}" : "{surname}, colecionador de artilharias"],
    };
  },

  "young-phenom": (c) => {
    const { keeper, minor } = profile(c);
    // A temporada pode ter brilhado pelos gols, pelas assistências ou só pela nota.
    const scorer = !keeper && (c.seed.n.goals ?? 0) >= 12;
    const line = keeper ? "{cleanText}" : scorer ? "{goalsText} e {assistsText}" : "{assistsText} e nota média {rating}";
    return {
      kicker: ["JOIA RARA", "MENINO DE OURO", "FENÔMENO PRECOCE", keeper ? "PAREDÃO DE {age} ANOS" : "O FUTURO CHEGOU"],
      title: [
        "{age} anos e jogando como gente grande: {surname} é a joia da temporada",
        "Aos {age} anos, {surname} vira o nome mais falado do futebol",
        keeper
          ? "Um goleiro de {age} anos com frieza de veterano: conheça {surname}"
          : scorer
            ? "{goalsText} aos {age} anos: {surname} queima etapas e assusta a concorrência"
            : "Aos {age} anos, {surname} joga com a cabeça de um veterano",
        "Gigantes de olho: {surname}, de {age} anos, é o alvo do mercado",
        minor ? "Nem tirou carteira de motorista e já decide jogo: {surname} encanta" : "Ainda com cara de menino, já carrega o time: {surname} encanta",
        "Já comparam com lendas, mas {surname} tem só {age} anos",
        "{oClub} descobriu uma joia: {surname} explode aos {age} anos",
        "O garoto que virou gente grande: a temporada mágica de {surname}",
        keeper ? "De promessa a titular absoluto: {surname} tem {age} anos e o futuro nas luvas" : "De promessa a realidade: {surname} tem {age} anos e o futuro nos pés",
      ],
      shout: ["JOIA RARA!", "O FUTURO É AGORA", "MENINO PRODÍGIO", "QUE GAROTO!", keeper ? "PAREDÃO PRECOCE" : "FENÔMENO!", "NASCEU PRONTO"],
      subtitle: [
        keeper
          ? "Com apenas {age} anos, o goleiro {doClub} terminou a temporada com {cleanText} e nota média {rating}."
          : `Com apenas {age} anos, o camisa {shirt} {doClub} terminou a temporada com ${line} em {appsText}.`,
        "Clubes gigantes já mandaram observadores; a diretoria {doClub} corre para blindar a joia com uma multa altíssima.",
        "Na comparação com lendas do passado na mesma idade, os números do garoto impressionam até os mais céticos.",
        minor
          ? "Fora de campo, ele ainda divide a rotina entre o treino e as provas da escola."
          : "Fora de campo, a vida mudou rápido: primeiro contrato profissional, primeiro carro, e a mãe ainda ligando para lembrar do agasalho.",
        "No time principal há pouco tempo, ele já é dono da posição e da camisa {shirt}.",
      ],
      lead: [
        "Até pouco tempo atrás, {player} era só mais um nome na lista de promessas do futebol. Aos {age} anos, terminou a temporada como o jogador mais comentado do país.",
        keeper
          ? "Goleiro costuma amadurecer tarde. {surname} não quis esperar: aos {age} anos, somou {cleanText}, assumiu a camisa {shirt} e virou titular absoluto {doClub}."
          : `Tem jogador que leva anos para se firmar. {surname} levou uma temporada: aos {age} anos, virou peça indispensável {doClub}, com ${line}.`,
        minor
          ? "Ele ainda não pode dirigir, mas já resolve jogo. {surname}, de {age} anos, é a sensação da temporada {season}, e o motivo de muito torcedor rival perder o sono."
          : "Ele ainda tem cara de menino, mas já resolve jogo. {surname}, de {age} anos, é a sensação da temporada {season}, e o motivo de muito torcedor rival perder o sono.",
        "Os olheiros que lotaram as tribunas {doClub} este ano tinham um único alvo: um garoto de {age} anos que joga como se já tivesse visto de tudo no futebol.",
        "Já tem quem compare com as lendas que só aparecem de geração em geração. {surname}, {age} anos, prefere nem ouvir: \"Eu só quero jogar\".",
      ],
      body: [
        keeper
          ? "{surname} começou na escolinha do bairro, levado pelo pai depois do trabalho. Os treinadores da época lembram de um menino comprido e desengonçado, que se atirava em todas as bolas e voltava para casa com o joelho ralado e o sorriso aberto."
          : "{surname} começou na escolinha do bairro, levado pelo pai depois do trabalho. Os treinadores da época lembram de um menino franzino, que ninguém notava no aquecimento e todo mundo notava quando a bola rolava.",
        keeper
          ? "Em {season}, ganhou a vaga de titular e não largou mais: {cleanText}, nota média {rating} e defesas que viraram vídeo obrigatório nas redes. Os zagueiros mais experientes contam que ele fala mais do que todo mundo em campo."
          : scorer
            ? "Em {season}, ganhou a vaga de titular e não largou mais: {goalsText}, {assistsText} e nota média {rating} em {appsText}. Em muitas partidas, foi o melhor em campo com folga."
            : "Em {season}, ganhou a vaga e não largou mais: nota média {rating}, {assistsText} e um repertório de jogadas que costuma levar anos para amadurecer.",
        "As comparações chegaram rápido. Comentaristas falam em \"um daqueles que aparecem a cada geração\" e lembram de lendas que estouraram com a mesma idade. O próprio jogador foge do assunto: diz que ainda tem muito a aprender.",
        "O assédio é inevitável. Observadores de clubes gigantes de várias ligas viraram presença fixa nos jogos {doClub}, e o empresário do garoto recebe ligações quase diárias. A diretoria trabalha numa renovação com multa altíssima para evitar uma saída precoce.",
        minor
          ? "Em casa, pouca coisa mudou. A mãe ainda acompanha as notas da escola e exige que ele termine o ensino médio. \"Futebol é futebol, escola é escola\", repete ela, que não perde um jogo e grita mais que a torcida organizada."
          : "Em casa, a mãe tenta manter os pés dele no chão. Ainda manda mensagem antes de cada jogo, lembrando de rezar e de comer direito, e não perde uma partida no estádio, onde grita mais que a torcida organizada.",
        "O primeiro contrato profissional, assinado há pouco tempo, foi comemorado com um churrasco na casa da avó. O primeiro salário, conta um amigo de infância, foi direto para a reforma da casa da família.",
        "Nem todos embarcam no oba-oba. Gente experiente do futebol lembra quantas promessas se perderam entre a primeira temporada brilhante e a consolidação. A comissão técnica {doClub} concorda e trata o garoto com cuidado: conversa diária, acompanhamento psicológico e pouca entrevista.",
      ],
      quote: [
        "Eu ainda nem acredito. Ontem eu tava jogando no campinho do bairro, hoje é estádio cheio.",
        "Minha mãe falou que se eu ficar metido ela me busca de volta pra casa. Então eu tô tranquilo.",
        "Comparação com lenda eu nem escuto. Eles fizeram história. Eu tô começando.",
        minor
          ? "Tenho prova de matemática semana que vem. Isso me dá mais medo do que qualquer jogo."
          : "Meu primeiro salário foi pra reformar a casa da minha mãe. O resto é detalhe.",
        "Não penso em sair agora. Quero ganhar alguma coisa aqui antes.",
        keeper
          ? "Goleiro novo não pode errar, porque ninguém perdoa. Eu sei disso e treino pra isso."
          : "Os mais velhos me ajudam muito. Quando eu erro, ninguém grita: eles vêm e me explicam.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Tenho que segurar a empolgação dele e a de vocês. É um menino especial, mas é um menino." },
        { who: "Mãe de {first}", text: "Pra mim ele continua sendo o meu caçula que larga a toalha molhada em cima da cama." },
        {
          who: "Treinador da escolinha",
          text: keeper
            ? "Ele era o único da categoria que pedia pra ir pro gol. Os outros fugiam, ele brigava pela vaga."
            : "Na base, a gente tinha que tirar a bola dele no fim do treino, senão ele ficava até escurecer.",
        },
        { who: "Capitão {doClub}", text: "Ele chegou calado, pedindo licença. Hoje já cobra a gente em campo. É assim que nasce um líder." },
      ],
      fans: {
        home: [
          "esse menino é nosso e ninguém tira",
          "{age} anos e jogando isso tudo, eu nessa idade não sabia nem fritar ovo",
          "diretoria, renova esse menino até a aposentadoria",
          "a mãe dele merece estátua também",
          "lembro dele na base, já era diferente",
          "se vender pra fora eu choro",
          "o futuro chegou e veste a {shirt}",
          keeper ? "goleiro de {age} anos com essa frieza? tá de brincadeira" : "drible de veterano no corpo de moleque",
          "já tem gente comparando com lenda e eu concordo",
          "cria da casa, orgulho demais",
        ],
        away: [
          "uma temporada boa e já tão chamando de fenômeno kkkk",
          "vai sumir igual todos os outros",
          "contra a gente ele nem apareceu",
          "joia? espera ele pegar uma zaga de verdade",
          "hype da imprensa, vamo ver ano que vem",
          "deixa ele ir pra fora e esquentar banco",
          "menino bom, mas time fraco ajuda a aparecer",
        ],
      },
      takes: {
        hype: [
          "Eu vi muita promessa nesta vida, e esse menino é diferente! A leitura de jogo dele não é de quem tem {age} anos!",
          "Isso é coisa de geração! Daqui a alguns anos a gente vai mostrar essa temporada como o começo de tudo!",
          keeper
            ? "Goleiro de {age} anos segurando o time desse jeito? Eu não lembro de ter visto. É frieza de veterano!"
            : "Ele joga sem medo! Pega a bola, encara, tenta o difícil. Isso não se ensina, meu amigo, isso vem de berço!",
        ],
        corneta: [
          "Calma! Uma temporada não faz carreira. Já vi muito fenômeno de {age} anos virar história de bar pouco tempo depois.",
          "A imprensa vai estragar esse garoto. Já tem capa de revista, já tem comparação com lenda. Deixa o menino jogar!",
          "Se ele sair agora para um gigante, vai esquentar banco. Tem que ficar mais um ano, no mínimo.",
        ],
        analysis: [
          keeper
            ? "O que impressiona é o posicionamento: ele não precisa voar, porque já está no lugar certo. Com {cleanText} na temporada, fecha o ângulo como veterano."
            : `O que impressiona é a tomada de decisão: ele escolhe o passe certo, ou a finalização certa, quase sempre. ${line} na temporada mostram isso.`,
          "Fisicamente ele ainda vai crescer. Se a parte de força acompanhar a técnica, estamos falando de um jogador de nível mundial.",
          "O ponto de atenção é a gestão: minutagem, contrato, assédio. O clube que souber cuidar dele vai colher por muito tempo.",
        ],
      },
      poll: [
        { question: "{surname} deve recusar propostas e ficar mais um ano {noClub}?", yes: "Fica", no: "Vai agora", yesShare: 67 },
        { question: "{surname} vai ser o melhor do mundo um dia?", yes: "Vai", no: "Calma lá", yesShare: 54 },
        { question: "Já dá para comparar {surname} com as lendas?", yes: "Já dá", no: "Cedo demais", yesShare: 31 },
      ],
      radio: [
        "Olha o menino! Olha o menino! Com {age} anos, joga como se fosse dono do estádio!",
        keeper
          ? "Que defesa do garoto! Voou no ângulo e buscou! {age} anos, meu ouvinte!"
          : "Que lance do garoto! Passou pela marcação como quem atravessa o corredor da escola!",
        "Escreve aí, ouvinte: você está ouvindo o começo de uma história!",
        "Vai, menino! A joia {doClub} brilhou de novo!",
      ],
      chat: [
        "vcs viram o menino ontem??",
        "{age} ANOS GENTE",
        "meu tio que é olheiro disse que tem clube de fora ligando todo dia",
        "diretoria tem que colocar multa bilionária JÁ",
        "a mãe dele postou foto dele pequeno com a camisa {doClub}, chorei",
        "esse é o futuro da seleção, guarda esse print",
        minor ? "ele ainda vai pra escola de manhã sabia?" : "ele comprou uma casa pra mãe com o primeiro contrato, que orgulho",
        "parem de comparar com lenda, deixa o menino em paz kkkk",
        "a camisa {shirt} já é dele, o resto é história",
      ],
      notifications: [
        "Mãe: \"filho, tá agasalhado? e não esquece de agradecer o técnico\"",
        minor ? "Escola: \"Lembrete: entrega do trabalho de história na segunda\"" : "Banco: \"Parabéns! Seu primeiro salário como profissional foi creditado\"",
        "Empresário: \"Tem clube grande de fora querendo reunião. Não fala com ninguém\"",
        "+300 mil novos seguidores esta semana",
        "Capitão {doClub}: \"bom demais, moleque. agora é cabeça no lugar\"",
      ],
      hashtags: ["Joia{clubAbbr}", "{surname}", "OFuturoEAgora", "MeninoDeOuro", "{clubAbbr}", "Fenomeno{season}"],
      tv: [
        "Ele tem só {age} anos e já é o assunto do futebol: conheça {player}, a joia {doClub}.",
        "Clubes gigantes de olho no garoto {doClub}. A diretoria promete resistir.",
        minor
          ? "A mãe, a escola, o primeiro contrato: nossa equipe foi conhecer de perto a rotina de {surname}."
          : "A mãe, o bairro, o primeiro contrato: nossa equipe foi conhecer de perto a rotina de {surname}.",
      ],
      cover: ["O menino de ouro", "{surname}, {age} anos: o futuro chegou", "Por que todo mundo quer {surname}"],
    };
  },
};

export default book;
