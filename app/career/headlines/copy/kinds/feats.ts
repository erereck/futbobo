import type { CopyBook } from "../types";

/**
 * Feitos de posição e idade na temporada: o veterano que não envelhece, o goleiro
 * muralha, o goleiro que fez gol, o defensor artilheiro e o garçom das assistências.
 * Nenhum tem partida nem adversário: são histórias do ano inteiro.
 */
const book: CopyBook = {
  ageless: (c) => {
    const keeper = c.seed.player.position === "GOL";
    const scorer = !keeper && (c.seed.n.goals ?? 0) >= 18;
    const champ = (c.seed.n.titles ?? 0) > 0;
    const again = c.seed.repeat > 0;
    return {
      kicker: ["NÃO ENVELHECE", "IDADE É SÓ UM NÚMERO", "SEM PRAZO DE VALIDADE", again ? "AINDA NÃO FOI DESSA VEZ" : "A APOSENTADORIA ESPERA"],
      title: [
        "Aos {age} anos, {surname} segue decidindo e manda a aposentadoria esperar",
        scorer
          ? "{goalsText} aos {age} anos: {surname} prova que bola não pede certidão"
          : champ
            ? "Campeão aos {age} anos, {surname} prova que bola não pede certidão"
            : keeper
              ? "Aos {age} anos, {surname} fecha o gol e prova que bola não pede certidão"
              : "Nota {rating} aos {age} anos: {surname} prova que bola não pede certidão",
        "{surname} é como vinho: quanto mais o tempo passa, melhor fica",
        "O tempo passou para todo mundo, menos para {surname}",
        "Pediram aposentadoria. Aos {age} anos, {surname} respondeu em campo",
        keeper ? "Aos {age} anos, {surname} segue dono do gol {doClub}" : "Aos {age} anos, {surname} ainda é o primeiro nome da escalação {doClub}",
        "Corneta mandou pendurar as chuteiras. {surname} preferiu amarrar de novo",
        "Veterano de {age} anos, {surname} segue sendo a referência {doClub}",
        again ? "{surname} desafia o calendário {deNovo} e ganha mais um capítulo aos {age}" : "A certidão diz {age} anos. O campo diz outra coisa: {surname} segue no topo",
        champ ? "Taça aos {age}: {surname} levanta troféu e adia a despedida" : "Sem pressa para parar: {surname} fecha {season} entre os melhores {doClub}",
      ],
      shout: ["NÃO ENVELHECE!", "VINHO DE SAFRA RARA!", "PENDURAR? NEM PENSAR!", "VOVÔ GAROTO!", "ETERNO!", scorer ? "O VOVÔ É ARTILHEIRO!" : keeper ? "MURALHA SEM IDADE!" : "TÁ NOVINHO EM FOLHA!"],
      subtitle: [
        "Aos {age} anos, o {pos} {doClub} fecha {season} entre os melhores do elenco e adia, mais uma vez, a conversa sobre pendurar as chuteiras.",
        scorer
          ? "Foram {goalsText} em {appsText}: número de quem está no auge, assinado por um jogador de {age} anos."
          : keeper
            ? "Com nota média {rating} e {cleanText}, o veterano segue dando segurança a uma defesa inteira."
            : "Com nota média {rating} em {appsText}, o veterano segue sendo peça que o técnico não tira do time.",
        "Enquanto a corneta pedia aposentadoria, ele chegava cedo ao CT, cuidava do corpo e respondia dentro de campo.",
        champ
          ? "E ainda teve taça: levantar troféu aos {age} anos, garante ele, tem outro gosto."
          : "Faltou taça, mas sobrou futebol: o veterano foi dos mais regulares {doClub} na temporada.",
        "Nos bastidores, a diretoria {doClub} já sinaliza que a decisão de parar vai ser dele, e de mais ninguém.",
      ],
      lead: [
        "Teve gente que, no começo de {season}, apostou que seria a última temporada de {player}. Errou feio: aos {age} anos, o {pos} {doClub} terminou o ano como um dos nomes mais decisivos do elenco.",
        "Ele chega ao CT antes do roupeiro, passa pela fisioterapia, faz gelo, alongamento e só depois pega na bola. Aos {age} anos, {surname} colhe o que plantou: {season} foi temporada de gente grande.",
        scorer
          ? "{goalsText}. Aos {age} anos. Pode ler de novo, porque o número impressiona: {player} fecha {season} com marca de centroavante no auge."
          : keeper
            ? "Nota média {rating}, {cleanText} e a mesma voz de comando de sempre. Aos {age} anos, {player} segue fechando o gol {doClub}."
            : "Nota média {rating} em {appsText}. Aos {age} anos, {player} terminou {season} jogando como quem ainda tem muito a provar.",
        champ
          ? "Campeão aos {age} anos, {player} transformou {season} numa resposta a quem já tinha encomendado a festa de despedida."
          : "Quem já tinha encomendado a festa de despedida de {player} vai ter que guardar o bolo na geladeira: aos {age} anos, ele segue jogando em alto nível.",
        "Quando o assunto é idade, {surname} faz cara de quem não entendeu a pergunta. Aos {age} anos, segue titular {doClub} e com fôlego para mais.",
      ],
      body: [
        `Os números contam parte da história: ${keeper ? "{n:clean} jogos sem sofrer gol em {n:apps} partidas" : scorer ? "{goalsText} em {appsText}" : "{appsText} e {assistsText}"}, com nota média {rating}. A outra parte está longe das câmeras: dieta regrada, hora certa para dormir, sessões extras de fisioterapia e um preparador físico particular que já virou quase parente.`,
        "No vestiário {doClub}, ele virou uma espécie de professor. Os garotos da base perguntam sobre posicionamento, alimentação, como lidar com vaia. Ele responde com paciência e, quando precisa, com uma bronca daquelas que só veterano pode dar.",
        "A cada fim de temporada, a pergunta volta: é hora de parar? Em {season}, a resposta chegou antes da entrevista coletiva. Bastava olhar a ficha técnica e contar quantas vezes o nome dele apareceu na escalação.",
        "Os filhos viraram presença garantida na arquibancada. O mais novo já tem a camisa {shirt} com o nome do pai nas costas e, segundo gente do clube, é o primeiro a reclamar quando o técnico promove a substituição.",
        "Nem todo mundo se convenceu, claro. Na mesa redonda, sempre aparece quem diga que o veterano está tirando o lugar de um garoto. Os números de {season}, porém, deixam pouca margem para a corneta.",
        "Internamente, a diretoria {doClub} trata o assunto com cuidado. Não há pressa para discutir o futuro: a ideia é deixar que ele escolha o momento de parar, desde que o rendimento continue nesse nível.",
        keeper
          ? "Debaixo das traves, a experiência pesa. {surname} lê o chute antes de o atacante decidir, organiza a zaga aos gritos e compensa com posicionamento o que o tempo levou de explosão."
          : scorer
            ? "Dentro da área, a experiência pesa. {surname} já não arranca como antes, mas aparece no lugar certo com uma frequência que irrita zagueiros bem mais novos. Não corre mais: chega antes."
            : "Em campo, a experiência pesa. {surname} corre menos, mas corre certo. Antecipa, encurta, fala o tempo todo e faz o time inteiro jogar mais perto do gol.",
        champ
          ? "E ainda teve taça. Levantar troféu aos {age} anos tem outro sabor, e ele fez questão de dar a volta olímpica devagar, como quem sabe que cada uma pode ser a última. Ou não."
          : "Faltou a taça para fechar o ano com chave de ouro, mas ninguém {noClub} tem coragem de pôr a conta no veterano. Se dependesse só dele, a história teria sido outra.",
      ],
      quote: [
        "Enquanto eu estiver ajudando, eu sigo. No dia em que eu virar peso, eu mesmo bato na porta do presidente.",
        "Idade? Eu não penso nisso. Penso no próximo treino, no próximo jogo, na próxima bola.",
        "O corpo é minha ferramenta de trabalho. Eu cuido dele como quem cuida de carro antigo: com carinho e muita revisão.",
        "Meus filhos me pediram mais um ano. Como é que eu vou dizer não para eles?",
        "Já me aposentaram várias vezes por aí. Eu sigo aqui, treinando e jogando.",
        "A perna já não é a mesma, mas a cabeça está melhor do que nunca. E futebol se joga com as duas.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Ele é o primeiro a chegar e o último a sair. Se o elenco inteiro tivesse essa cabeça, eu dormia tranquilo." },
        { who: "Preparador físico {doClub}", text: "Os testes dele batem com os de muito garoto do elenco. Não é milagre, é disciplina de anos." },
        { who: "Filho de {surname}", text: "Meu pai prometeu que só para quando eu jogar com ele. Então ele vai ter que aguentar mais um pouco." },
        { who: "Torcedor símbolo {doClub}", text: "Já vi muito craque pendurar a chuteira cedo demais. Esse aí vai jogar até a gente pedir para parar. E a gente não vai pedir." },
      ],
      fans: {
        home: [
          "{age} anos e jogando isso tudo, eu com metade da idade dele já reclamo das costas",
          "vinho. só isso que eu tenho a dizer. vinho",
          "contrato vitalício pro {surname} já, diretoria",
          "cadê quem pediu aposentadoria? tá quietinho agora né",
          "o homem é mais conservado que o fusca do meu avô",
          "vai doer muito quando ele parar. mas não agora, por favor",
          "o segredo é água de coco e dormir cedo, certeza absoluta",
          "meu filho pequeno tem um ídolo de {age} anos, futebol é lindo demais",
          scorer
            ? "{goalsText} com {age} anos. tem atacante novinho que não faz metade disso"
            : keeper
              ? "goleiro é igual vinho mesmo, quanto mais velho mais fecha o gol"
              : "tem garoto por aí com perna de veterano e ele com perna de garoto kkkk",
          champ ? "campeão aos {age}. respeita a história" : "{surname} merece estátua na porta do estádio",
        ],
        away: [
          "tá bom, mas joga andando",
          "quero ver aguentar mais uma temporada inteira",
          "isso aí é cota de veterano, o garoto da base que se vire",
          "respeito a carreira, mas tá na hora de pendurar",
          "coloca um ponta rápido em cima dele pra ver o que acontece",
          "{age} anos e o time ainda depende dele, isso diz muito sobre o time",
          "aposenta no auge que é mais bonito, fica a dica",
        ],
      },
      takes: {
        hype: [
          "Gente, olha a disciplina desse homem! Aos {age} anos, ele é exemplo para qualquer garoto que está começando. Se eu sou técnico, passo o vídeo dele no vestiário!",
          "Esquece a certidão de nascimento! Quem decide é a bola, e a bola continua dizendo que {surname} tem lugar entre os melhores!",
          "Renova agora, diretoria! Não deixa esse homem escapar para um rival por causa de uma discussão boba sobre idade!",
        ],
        corneta: [
          "Com todo o respeito ao que ele já fez, o clube precisa pensar no futuro. Cada minuto que ele joga é um minuto a menos para um garoto da base.",
          "Bonito, emocionante, tudo isso. Agora me mostra ele correndo atrás de um ponta veloz nos minutos finais, com o jogo aberto.",
          "Uma temporada boa não para o relógio. Quero ver na próxima, quando o corpo começar a cobrar a conta.",
        ],
        analysis: [
          "O que mudou foi o jeito de jogar. Ele reduziu os piques longos e passou a jogar mais posicionado. Gasta menos energia e chega inteiro nos momentos que decidem.",
          "Repara nos números: {appsText} e nota média {rating}. Não é jogador poupado, é jogador usado de verdade. Isso só é possível com uma gestão de carga muito bem feita.",
          keeper
            ? "No gol, a experiência compensa a perda de explosão: posicionamento, leitura de cruzamento e comando da defesa. É a posição em que o veterano mais rende."
            : scorer
              ? "Na área, veterano vive de inteligência: ataca o primeiro pau, escolhe a hora de entrar e finaliza de primeira. Não precisa de muitos toques para ser decisivo."
              : "Quando a cabeça trabalha rápido, a idade pesa menos. Ele faz a bola correr e deixa o esforço físico para os mais novos.",
        ],
      },
      poll: [
        { question: "{surname} deve jogar mais uma temporada?", yes: "Mais um ano!", no: "Hora de parar", yesShare: 81 },
        { question: "{oClub} deve renovar com o veterano?", yes: "Renova já", no: "Aposta na base", yesShare: 74 },
        { question: "{surname} é o melhor veterano em atividade?", yes: "É sim", no: "Tem melhores", yesShare: 63 },
      ],
      radio: [
        "Olha ele aí! O tempo passa para todo mundo, mas a bola continua obedecendo esse homem!",
        "Não tem certidão de nascimento que segure! É vinho, minha gente, quanto mais velho, mais encorpado!",
        "Alô, preparador físico! Alô, nutricionista! Tem dedo de vocês nessa jogada!",
        "Quem disse que ele estava acabado? Pode ir buscar a declaração e rasgar no meio!",
      ],
      chat: [
        "{surname} com {age} anos jogando isso tudo, gente",
        "eu subo a escada do estádio bufando e o cara joga noventa minutos",
        "alguém sabe se ele renova?",
        "meu primo trabalha no clube e disse que a diretoria quer mais um ano",
        "renova até ele não aguentar mais",
        "eu chorei no último jogo achando que era despedida. não era kkkkk",
        "manda o vídeo do treino dele de madrugada pros garotos da base",
        scorer ? "{goalsText}!!! com {age} anos!!!" : keeper ? "{cleanText} com {age} anos, respeita" : "nota {rating} com {age} anos, respeita",
        "quando ele parar eu paro de ir no estádio",
      ],
      notifications: [
        "Seu filho: \"pai, a escola inteira falou de você hoje\"",
        "Preparador físico: \"Amanhã cedo, academia. Não falta.\"",
        "Presidente {doClub}: \"Vamos conversar sobre mais um ano?\"",
        "Sua esposa: \"nem pensa em parar agora, eu acabei de comprar a camisa nova\"",
        "Você foi marcado em 3,2 mil vídeos com a legenda \"vinho\"",
      ],
      hashtags: ["NaoEnvelhece", "Vinho{surname}", "{clubAbbr}", "MaisUmAno", "IdadeESoNumero", "Eterno{surname}"],
      tv: [
        "Ele tem {age} anos e não pensa em parar. {player} terminou {season} como um dos destaques {doClub} e virou exemplo de longevidade no futebol.",
        "Dieta, sono e disciplina: o segredo de {surname}, que aos {age} anos segue em alto nível. Nossa reportagem acompanhou a rotina do veterano.",
        "A pergunta que todo mundo faz: até quando? {surname}, de {age} anos, responde com bola no pé e deixa o futuro em aberto.",
      ],
      cover: ["O homem que não envelhece", "{surname}, {age} anos: a ciência e a teimosia por trás do veterano", "Mais um ano? O segredo de quem desafia o relógio"],
    };
  },

  "keeper-wall": (c) => {
    const champ = (c.seed.n.titles ?? 0) > 0;
    const again = c.seed.repeat > 0;
    return {
      kicker: ["PAREDÃO", "PORTA FECHADA", "SEGURANÇA MÁXIMA", again ? "A MURALHA, DE NOVO" : "CADEADO NO GOL"],
      title: [
        "{surname} tranca a meta: {cleanText} em {season}",
        "Muralha {doClub}: {surname} passa {n:clean} jogos sem buscar a bola na rede",
        "Ninguém passa: {surname} transforma o gol {doClub} em cofre",
        "{n:clean} vezes zero: a temporada de {surname} debaixo das traves",
        "Atacantes reclamam, {surname} agradece: {cleanText} na temporada",
        "O paredão {doClub} tem nome: {player}",
        "{surname}, o goleiro que fez da rede {doClub} um lugar proibido",
        "Porta trancada: {surname} termina {season} com {cleanText}",
        champ ? "Título com cadeado: {surname} segura o zero e {oClub} levanta taça" : "Sem taça, mas com cadeado: {surname} foi o porto seguro {doClub}",
        again ? "{surname} fecha a porta {deNovo} e repete a temporada de muralha" : "Teia de aranha na rede: o ano de {surname} no gol {doClub}",
      ],
      shout: ["PAREDÃO!", "AQUI NÃO ENTRA!", "CADEADO NA REDE!", "FECHOU A CASINHA!", "MURALHA!", "PORTA TRANCADA!"],
      subtitle: [
        "O goleiro {doClub} não foi vazado em {n:clean} das {n:apps} partidas que disputou em {season} e virou pesadelo dos atacantes adversários.",
        "Defesas impossíveis, saídas precisas e uma zaga organizada aos gritos: o roteiro de uma temporada de muralha.",
        "Na comissão técnica, a conta é simples: com {surname} no gol, o time começa todo jogo com um ponto no bolso.",
        champ
          ? "Com o zero no placar virando rotina, {oClub} encontrou o caminho do título."
          : "Mesmo sem taça, o goleiro saiu da temporada como o jogador mais regular do elenco.",
        "Entre os atacantes rivais, a piada já circula: chutar no gol {doClub} virou perda de tempo.",
      ],
      lead: [
        "{cleanText}. É esse o número que resume a temporada de {player}, o goleiro que transformou o gol {doClub} num lugar onde a bola simplesmente não entra.",
        "Os atacantes tentaram de tudo: chute de longe, cabeçada, cavadinha, rebote. Em {n:clean} jogos de {season}, o fim foi o mesmo: {surname} com a bola segura e o zero intacto no placar do adversário.",
        "Tem goleiro que aparece pelas defesas. Tem goleiro que aparece porque não aparece. {surname} fez as duas coisas em {season} e terminou o ano com {cleanText}.",
        "Se a rede {doClub} tivesse voz, pediria férias por falta de trabalho. Com {surname} no gol, foram {cleanText} em {season}.",
        "{nick} fechou {season} do jeito que mais gosta: sem buscar a bola no fundo da rede. Foram {cleanText} e um punhado de defesas que já estão nos melhores momentos do ano.",
      ],
      body: [
        "O número impressiona: em {n:apps} partidas, foram {n:clean} sem ser vazado. Em boa parte delas, ele precisou de pelo menos uma defesa difícil para manter o zero. Nas outras, organizou a zaga tão bem que mal sujou o uniforme.",
        "O preparador de goleiros {doClub} conta que o trabalho começa muito antes do apito. {surname} estuda os batedores adversários, anota onde cada atacante gosta de chutar e chega ao jogo sabendo para que lado cair.",
        "Os zagueiros fazem questão de dividir o mérito, mas admitem: jogar com ele atrás dá outra tranquilidade. \"Dá para subir a linha sem medo\", resumiu um companheiro de defesa.",
        "Nas redes, as defesas viraram série. Tem bola tirada do ângulo com a ponta dos dedos, reflexo à queima-roupa, saída do gol no tempo exato. Cada vídeo vem com uma enxurrada de comentários de torcedor rival inconformado.",
        "A corneta, claro, também apareceu. Teve quem dissesse que a defesa {doClub} é que é boa e que qualquer goleiro faria o mesmo. Os números individuais, porém, contam outra história.",
        "Dentro do clube, a renovação do contrato virou prioridade. A diretoria sabe que goleiro desse nível não aparece todo ano, e que a fila de interessados só aumenta.",
        champ
          ? "O zero no placar foi o alicerce do título. Nos jogos grandes, quando o ataque travou, foi lá atrás que {oClub} segurou o resultado, e as luvas de {surname} ajudaram a levantar a taça."
          : "Faltou o título para coroar a temporada, mas ninguém {noClub} põe a conta no goleiro. Sem ele, a campanha teria sido bem mais difícil.",
        "Goleiro bom, diz o velho ditado, é aquele de quem ninguém se lembra. {surname} discorda: em {season}, todo mundo se lembrou dele, principalmente quem estava do outro lado.",
      ],
      quote: [
        "O mérito é de todo mundo. Quando a defesa é boa, o goleiro aparece menos. E quando aparece, tem que resolver.",
        "Eu odeio tomar gol. Até em rachão no treino eu fico bravo.",
        "Goleiro vive de detalhe. Um passo para o lado errado e acabou o trabalho de uma semana.",
        "Agradeço muito ao meu preparador de goleiros. A gente treina o impossível para o difícil parecer normal no domingo.",
        "Não fico contando jogo sem sofrer gol. Quem conta são vocês. Eu penso no próximo chute.",
        "Tem jogo em que eu não faço nenhuma defesa e saio mais cansado do que todo mundo. Goleiro joga com a cabeça o tempo inteiro.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Com ele no gol, a gente começa todo jogo um passo à frente. É o jogador mais importante do elenco, e não tem discussão." },
        { who: "Preparador de goleiros {doClub}", text: "Ele é obsessivo. Pede mais uma série de defesas quando todo mundo já está no vestiário." },
        { who: "Zagueiro {doClub}", text: "Ele grita o jogo inteiro. No começo irritava, hoje eu não sei jogar sem aquela voz atrás de mim." },
        { who: "Atacante rival", text: "Chutei no canto, chutei forte, chutei colocado. Ele pegou tudo. Fazer o quê? Tirar o chapéu." },
      ],
      fans: {
        home: [
          "a rede {doClub} tá criando teia de aranha kkkkk",
          "{surname} é patrimônio, não vende nem a pau",
          "esse goleiro defende até pensamento",
          "{n:clean} jogos sem tomar gol, alguém avisa os atacantes que pode chutar",
          "eu já nem fico nervoso quando o adversário ataca, sei que ele pega",
          "melhor goleiro do mundo e ninguém me convence do contrário",
          "goleiro que fala com a zaga o jogo todo é outro nível",
          "convoca logo, seleção {doCountry}, tá esperando o quê",
          "ele sai do gol no tempo certo toda vez, a gente nem percebe o quanto isso vale",
          "os atacantes adversários já chutam pra fora pra não passar vergonha",
        ],
        away: [
          "goleiro bom com zaga boa é fácil",
          "quero ver contra time grande",
          "sorte não é técnica, uma hora acaba",
          "nosso atacante que é ruim, não ele que é bom",
          "metade dessas defesas é bola no meio do gol",
          "espera a próxima temporada que o frango vem",
          "o time inteiro defende e o prêmio vai pro goleiro, que piada",
        ],
      },
      takes: {
        hype: [
          "Isso é goleiro de seleção! Não dá para ter um cara desse nível fora da lista de convocados. Chama logo!",
          "{cleanText}! Tem clube que passa anos sem ver uma temporada dessas debaixo das traves!",
          "Goleiro decide campeonato, sim! Quem diz que goleiro só evita gol não viu a temporada de {surname}!",
        ],
        corneta: [
          "Calma lá. Com a defesa que {oClub} montou, até eu fechava o gol em metade desses jogos.",
          "Quero ver esse goleiro jogando atrás de uma zaga fraca. Aí é que se separa o bom do ótimo.",
          "Bonito o número, mas jogo sem sofrer gol é estatística do time, não do goleiro. Vamos parar de dar prêmio individual para mérito coletivo.",
        ],
        analysis: [
          "O que chama atenção é o posicionamento. Ele raramente precisa da defesa plástica, porque já está no lugar certo quando a bola sai do pé do atacante.",
          "Repara no jogo com os pés: ele participa da saída de bola e dá à defesa {doClub} a coragem de jogar adiantada. Isso também é evitar gol.",
          "Na bola aérea, ele manda na pequena área. Sai com convicção, soca quando precisa e tira do adversário uma das armas mais perigosas do futebol.",
        ],
      },
      poll: [
        { question: "{surname} é o melhor goleiro da temporada?", yes: "É o melhor", no: "Tem melhores", yesShare: 72 },
        { question: "{surname} merece a camisa 1 da seleção {doCountry}?", yes: "Convoca já", no: "Ainda não", yesShare: 66 },
        { question: "O mérito é mais do goleiro ou da defesa?", yes: "Do goleiro", no: "Da defesa", yesShare: 58 },
      ],
      radio: [
        "Que defesa! Que defesa! Ele foi buscar a bola lá onde a coruja dorme!",
        "Pode chutar de onde quiser, que lá atrás tem um paredão com endereço fixo!",
        "Fecha a porta, apaga a luz e leva a chave para casa, que esse gol hoje não abre!",
        "Mais um jogo, mais um zero do lado de lá! Tem muralha nessa meta!",
      ],
      chat: [
        "mais um jogo sem tomar gol, que fase",
        "esse goleiro tem pacto, não é possível",
        "{n:clean} jogos zerados na temporada gente",
        "a defesa ajuda mas o homem pega tudo",
        "quem lembra quando a gente sofria gol toda rodada? eu não lembro mais kkkk",
        "renova o contrato dele pra sempre",
        "já mandei fazer a faixa: aqui não passa",
        "se a seleção não chamar é perseguição",
        "o atacante deles saiu de campo com a mão na cabeça, eu vi",
      ],
      notifications: [
        "Preparador de goleiros: \"Amanhã tem treino extra. Agora descansa, muralha.\"",
        "Sua mãe: \"filho, toda vez que chutam no seu gol eu fecho os olhos\"",
        "+21 mil seguidores depois do vídeo com as defesas da temporada",
        "Empresário: \"Tem clube grande perguntando de você. Liga quando puder.\"",
        "Você foi marcado num vídeo: \"as defesas mais absurdas de {season}\"",
      ],
      hashtags: ["Paredao{surname}", "AquiNaoEntra", "{clubAbbr}", "Muralha", "PortaFechada", "SaoGoleiro"],
      tv: [
        "No gol {doClub}, um muro: {player} terminou {season} com {cleanText} e entrou de vez na conversa sobre o melhor goleiro da temporada.",
        "Defesas impossíveis, saídas precisas e muita voz de comando. Conheça a rotina do goleiro {surname}, que passou {n:clean} jogos sem sofrer gol.",
        "Os atacantes adversários já sabem: contra {oClub}, o gol tem dono. {surname} foi o grande nome da defesa na temporada.",
      ],
      cover: ["O paredão", "{surname}: a arte de não deixar a bola entrar", "{n:clean} vezes zero"],
    };
  },

  "keeper-goal": (c) => {
    const one = (c.seed.n.goals ?? 1) <= 1;
    const again = c.seed.repeat > 0;
    return {
      kicker: ["GOLEIRO-ARTILHEIRO", "FOI LÁ E FEZ", "INVERSÃO DE PAPÉIS", "VIRALIZOU"],
      title: [
        one ? "O goleiro fez gol: {surname} cruza o campo e vira assunto nas redes" : "{golsExt:goals} de goleiro: {surname} vira artilheiro improvável {doClub}",
        "Até o goleiro marcou: {surname} balança a rede e o vídeo roda o mundo",
        "{surname}, o goleiro que também conhece o caminho do gol",
        "Camisa {shirt} na artilharia: {surname} deixa a meta e marca {peloClub}",
        one ? "Um gol que vale por mil: {surname} entra para o folclore {doClub}" : "Já são {golsExt:goals}: {surname} tem mais gol que muito atacante por aí",
        one ? "O dia em que o goleiro {doClub} virou centroavante" : "Goleiro ou centroavante? {surname} bagunça a ficha técnica {doClub}",
        "Atacantes {doClub}, anotem: o goleiro também marca",
        "Luva, chuteira e faro de gol: {surname} marca e vira febre nas redes",
        "Nem os atacantes acreditaram: o goleiro {surname} fez o dele",
        again ? "{surname} marca {deNovo}: o goleiro {doClub} tomou gosto pela coisa" : "{player} entra para a seleta lista de goleiros que fizeram gol",
      ],
      shout: ["O GOLEIRO FEZ!", "GOLEIRO GOLEADOR!", "PÉ QUENTE NA LUVA!", "GOLEIRO-ARTILHEIRO!", "LUVA DE ARTILHEIRO!", "TROCOU DE EMPREGO?"],
      subtitle: [
        one
          ? "O camisa {shirt} {doClub} deixou a meta, foi ao ataque e marcou o gol mais comentado de {season}."
          : "O camisa {shirt} {doClub} fechou {season} com {golsExt:goals} marcados, número que deixaria muito atacante com inveja.",
        "Ninguém concorda sobre a melhor parte: o gol em si, a comemoração desengonçada ou a cara do goleiro adversário.",
        "O vídeo se espalhou em minutos e virou figurinha em grupo de torcedor de tudo quanto é time.",
        "Os atacantes {doClub} levaram na esportiva. Pelo menos em público.",
        "Para a torcida, já é lenda. Para o técnico, é bom não se acostumar.",
      ],
      lead: [
        one
          ? "Goleiro é contratado para evitar gols. {player} cumpriu o contrato e, num dia de inspiração em {season}, ainda fez um, do outro lado do campo."
          : "Goleiro é contratado para evitar gols. {player} cumpriu o contrato e, de quebra, ainda fez {golsExt:goals} em {season}.",
        one
          ? "Tem lance que a gente conta para os netos. O gol de {surname}, goleiro {doClub}, é desses: a bola entrou, o estádio demorou um segundo para entender e depois explodiu."
          : "Tem lance que a gente conta para os netos. {surname}, goleiro {doClub}, viveu isso {extf:goals} vezes em {season}: a bola entra, o estádio demora um segundo para entender e depois explode.",
        "Foi o vídeo mais compartilhado da temporada no mundo da bola: o goleiro {doClub} cruzando o campo e voltando de lá como artilheiro.",
        one
          ? "{surname} nunca escondeu de ninguém que sabia bater na bola. Em {season}, provou: fez um gol e ganhou o direito de contar essa história para sempre."
          : "{surname} nunca escondeu de ninguém que sabia bater na bola. Em {season}, provou: fez {golsExt:goals} e ganhou o direito de pedir a bola sempre que quiser.",
        "Na súmula, o nome dele apareceu num lugar reservado aos atacantes. {player}, goleiro {doClub}, marcou e virou assunto de mesa de bar a programa de TV.",
      ],
      body: [
        one
          ? "Ninguém sabe dizer exatamente o que passou na cabeça do técnico quando viu o goleiro atravessar o campo. O que todo mundo sabe é como terminou: bola na rede, goleiro {doClub} comemorando e um estádio inteiro sem acreditar."
          : "Ninguém mais se espanta quando ele atravessa o campo, mas a festa continua a mesma: braços abertos, corrida desengonçada e um estádio inteiro rindo de felicidade. Em {season}, foram {golsExt:goals} do goleiro {doClub}.",
        "Nos treinos, ele já dava sinais. Ficava depois da atividade batendo na bola com os atacantes, apostando quem acertava mais o ângulo. Os companheiros riam. Hoje, riem de outro jeito.",
        one
          ? "O goleiro do outro lado foi o mais procurado depois do jogo. Saiu sem falar com a imprensa, mas a cara dele, flagrada pelas câmeras, já virou figurinha."
          : "Do outro lado, os goleiros adversários viraram coadjuvantes de uma história que não pediram para estrelar. Pelo menos um deles saiu de campo sem falar com a imprensa.",
        "Os atacantes {doClub} levaram na brincadeira. Um deles disse, rindo, que vai pedir para treinar no gol, já que o goleiro quer o lugar dele. Outro foi mais direto: \"Agora ele vai querer bater tudo\".",
        "Nas redes, o lance passou de mão em mão em minutos. Torcedores de clubes que nem disputam a mesma liga compartilharam o vídeo, e a conta oficial {doClub} publicou o gol com uma legenda curta: \"Ele pode.\"",
        "O técnico tratou o assunto com bom humor, mas deixou o recado: a principal função de {surname} continua sendo evitar gols, não fazer. \"Gol de goleiro é lindo. Mas eu quero ele inteiro debaixo da trave\", disse.",
        `Os números ajudam a explicar por que ninguém reclamou de verdade: ${one ? "além do gol" : "além dos {golsExt:goals}"}, ele terminou {season} com {cleanText} e nota média {rating}. Um goleiro completo, nos dois sentidos.`,
        one
          ? "Para a história, fica o registro: em {season}, o goleiro {doClub} fez a torcida gritar gol com as luvas nas mãos. E ele garante que guardou a bola em casa, num lugar de honra."
          : "Para a história, fica o registro: em {season}, o goleiro {doClub} fez a torcida gritar gol com as luvas nas mãos mais de uma vez. E ele garante que guardou todas as bolas.",
      ],
      quote: [
        "Eu sempre falei que sabia bater na bola. Ninguém acreditava. Agora vão ter que acreditar.",
        "Quando a bola entrou, eu nem sabia para onde correr. Goleiro não treina comemoração.",
        "Agora vou cobrar dos atacantes, né? Eu fiz a minha parte, falta eles fazerem a deles.",
        "Meu filho disse que agora eu sou atacante. Expliquei que não, que meu emprego continua lá atrás.",
        "Na volta para o gol, a perna tremia mais do que na hora de chutar.",
        "Não vou pedir para bater toda bola parada. Só algumas.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Gol de goleiro é lindo, ninguém tira isso dele. Mas o emprego dele continua sendo evitar gol. Pode escrever." },
        { who: "Centroavante {doClub}", text: "Ele vai ficar insuportável no vestiário. Já está me chamando de reserva." },
        { who: "Goleiro rival", text: "Ser vazado é do jogo. Ser vazado por goleiro, aí é outra coisa. Vou ter que ouvir isso por muito tempo." },
        { who: "Avó de {surname}", text: "Eu sempre disse que ele tinha jeito para atacante. Botaram o menino no gol só porque ele era o mais alto." },
      ],
      fans: {
        home: [
          "O GOLEIRO FEZ GOL KKKKKKKK",
          "foi de cabeça no último minuto, certeza, goleiro só faz gol assim",
          "eu acho que foi de falta, ele treina isso escondido",
          "meu goleiro tem mais moral que o meu centroavante, que fase",
          one ? "um gol só e já é o maior momento da temporada" : "{golsExt:goals} de goleiro. eu repito: de GOLEIRO",
          "contrata um goleiro reserva que esse aí agora é atacante kkkk",
          "já assisti tanto que gastei o vídeo",
          "a comemoração desengonçada foi a melhor parte",
          "{surname} artilheiro do time, pode escrever",
          "manda ele bater pênalti, o pé tá calibrado",
        ],
        away: [
          "se fosse contra a gente eu desligava a TV e ia dormir",
          "nosso goleiro faria igual se deixassem",
          "sorte, bateu de olho fechado",
          "foi frango do outro goleiro, não mérito dele",
          "agora vai virar meme o ano inteiro, que preguiça",
          "goleiro tem que defender, deixa o gol pros atacantes",
          "o time é tão ruim que até o goleiro tem que resolver",
        ],
      },
      takes: {
        hype: [
          "Isso é o futebol na sua forma mais pura! Um goleiro largar tudo, ir lá e fazer o gol? Não tem roteirista que escreva isso!",
          "Tem que ter personalidade para fazer o que ele fez! Goleiro que encara a bola do outro lado do campo tem coragem de sobra!",
          "Esse lance vai passar em retrospectiva por muitos anos! O nome de {surname} entrou para o folclore {doClub}!",
        ],
        corneta: [
          "Bonito, viral, tudo certo. Mas o salário dele é para pegar bola, não para fazer gol. Quero ver quando tomar um frango porque está pensando no ataque.",
          "Se o goleiro precisa fazer gol, o problema é dos atacantes. Isso diz mais sobre o ataque {doClub} do que sobre ele.",
          "Daqui a pouco vai querer bater falta, pênalti, escanteio... Goleiro tem que ficar no gol, gente!",
        ],
        analysis: [
          "Tecnicamente, não é acaso. Ele tem boa batida na bola, coisa que já se via na reposição longa. Quando o fundamento existe, a oportunidade aparece.",
          "Repara que não é só o gol: a temporada dele tem {cleanText} e nota média {rating}. O gol é a cereja; o bolo é o trabalho debaixo das traves.",
          "Goleiro que joga bem com os pés virou exigência no futebol moderno. {surname} só levou isso ao extremo.",
        ],
      },
      poll: [
        { question: "{surname} deveria ter mais chances de bater na bola?", yes: "Deixa ele bater", no: "Lugar de goleiro é no gol", yesShare: 61 },
        { question: "Gol de goleiro foi o momento mais bonito da temporada?", yes: "Sem dúvida", no: "Teve mais bonito", yesShare: 77 },
      ],
      radio: [
        "Olha quem apareceu do outro lado do campo, minha gente! É o goleiro! É o goleiro!",
        "Não acredito! Não acredito no que eu estou vendo! Foi ele! Foi o goleiro!",
        "Volta, goleiro, volta para o seu gol! Mas volta comemorando, que você merece!",
        "Isso não é para qualquer um! Goleiro fazendo gol, e que gol!",
      ],
      chat: [
        "GENTE O GOLEIRO FEZ GOL",
        "eu tava no banheiro e perdi, alguém manda o vídeo",
        "foi de cabeça num escanteio no fim, eu tava lá",
        "mentira, foi pênalti, ele bate todos agora",
        "tanto faz como foi, GOLEIRO FEZ GOL",
        "a cara do goleiro do outro time kkkkkkk",
        "já virou figurinha, tô mandando em todo grupo",
        "quero ver os atacantes com vergonha agora",
        "a camisa dele esgotou na loja, minha mãe foi lá e não tinha",
      ],
      notifications: [
        "Você foi marcado em 1,4 mil vídeos com a legenda \"o goleiro fez\"",
        "Preparador de goleiros: \"Lindo. Agora volta pro gol, por favor.\"",
        "Seu pai: \"eu sempre disse que você batia bem na bola\"",
        "Centroavante {doClub}: \"Ok, você venceu. Amanhã eu fico no gol.\"",
        "+120 mil seguidores em um dia",
      ],
      hashtags: ["GoleiroArtilheiro", "OGoleiroFez", "{clubAbbr}", "Gol{surname}", "GoleiroGoleador", "Viralizou"],
      tv: [
        "Ele é goleiro, mas o lance mais comentado da temporada foi do outro lado do campo. Veja o gol de {player}, que virou febre nas redes.",
        one
          ? "Não é todo dia que se vê isso: o goleiro {doClub}, {surname}, foi lá na frente e balançou a rede. As imagens você confere agora."
          : "Não é todo dia que se vê isso, mas com ele já aconteceu mais de uma vez: o goleiro {doClub}, {surname}, fechou a temporada com {golsExt:goals}.",
        "Os atacantes que se cuidem. Em {season}, até o goleiro {doClub} entrou na briga pela rede adversária.",
      ],
      cover: ["O goleiro que fez gol", "{surname}: luvas, chuteira e um lugar no folclore", one ? "Um gol para a eternidade" : "O goleiro que tomou gosto pelo ataque"],
    };
  },

  "defender-scorer": (c) => {
    const lateral = c.seed.player.position === "LD" || c.seed.player.position === "LE";
    const role = lateral ? "LATERAL" : "ZAGUEIRO";
    const again = c.seed.repeat > 0;
    return {
      kicker: [`${role}-ARTILHEIRO`, "DEFENDE E DECIDE", lateral ? "CHEGADA DE SURPRESA" : "PERIGO NA BOLA PARADA", "ARTILHEIRO DE TRÁS"],
      title: [
        "{goalsText} de um {pos}: {surname} envergonha os atacantes",
        "{surname} defende lá atrás e resolve lá na frente",
        "{pos} com faro de centroavante: {surname} fecha {season} com {goalsText}",
        lateral ? "Pelo corredor e direto para a rede: {surname} chega a {goalsText}" : "Escanteio virou meio gol: {surname} sobe e chega a {goalsText}",
        lateral ? "Ponta que se cuide: o lateral {surname} marca {goalsText} no ano" : "Bola parada é problema dos outros: {surname} marca {goalsText} no ano",
        "O artilheiro escondido {doClub} joga de {pos}",
        "Atacantes {doClub}, cuidado: {surname} quer a artilharia",
        again
          ? "{surname} marca {deNovo} e segue como o {pos}-artilheiro {doClub}"
          : lateral
            ? "Arranca, chuta, comemora: a temporada de gols de {surname}"
            : "Sobe, cabeceia, comemora: a temporada de gols de {surname}",
        lateral ? "Do corredor para a artilharia: a temporada histórica de {surname}" : "Do miolo da zaga para a artilharia: a temporada histórica de {surname}",
        "Ele marca o centroavante e marca gol: {surname}, o {pos} de {goalsText}",
      ],
      shout: [`${role}-ARTILHEIRO!`, lateral ? "CHEGOU CHEGANDO!" : "SOBE QUE É GOL!", lateral ? "PÉ DE OURO!" : "CABEÇA DE OURO!", "ATACANTE DISFARÇADO!", "DEFENDE E FAZ!", "ARTILHEIRO DE TRÁS!"],
      subtitle: [
        "O {pos} {doClub} terminou {season} com {goalsText} em {appsText}, número que muito atacante não alcança.",
        lateral
          ? "Apoio na hora certa, chegada de surpresa na área e chute cruzado: o roteiro de uma temporada fora da curva."
          : "Escanteio, falta lateral, bola levantada na área: quando a bola parada vem, a torcida já sabe para onde olhar.",
        "Na defesa, segue firme. No ataque, virou a arma secreta que já não é segredo para ninguém.",
        "Os atacantes {doClub} levam na brincadeira, mas sentiram o recado.",
        "A comissão técnica já desenha jogadas ensaiadas com um só destinatário.",
      ],
      lead: [
        "{goalsText}. Não é a conta de um centroavante, é a de {player}, {pos} {doClub}, que passou {season} defendendo de um lado e castigando do outro.",
        lateral
          ? "Quando {surname} passa do meio-campo, a defesa adversária fica em dúvida: marca o ponta ou acompanha o lateral? Em {season}, quem escolheu errado pagou caro: foram {goalsText}."
          : "Quando a bola parada vem, a defesa adversária sabe quem marcar, e mesmo assim não consegue. Em {season}, {surname} subiu mais alto que todo mundo e terminou com {goalsText}.",
        "Tem atacante que passou a temporada inteira sonhando com o número que {surname} alcançou jogando lá atrás. O {pos} {doClub} fecha {season} com {goalsText}.",
        "Foi escalado para evitar gols, e evitou. Mas {player} achou que só isso era pouco: o {pos} {doClub} encerra {season} com {goalsText} e fama de artilheiro disfarçado.",
        "Na súmula, o nome dele aparece mais vezes do que o de muito atacante. {surname} transformou {season} na temporada em que o {pos} {doClub} virou garantia de gol.",
      ],
      body: [
        lateral
          ? "O segredo está no tempo da chegada. {surname} espera o ponta puxar a marcação, aparece nas costas do lateral adversário e finaliza antes de a cobertura chegar. Parece simples, mas é treino de anos."
          : "O segredo está no tempo do salto. {surname} nem sempre é o mais alto da área, mas é quem chega primeiro. Ataca a bola no segundo pau, escolhe o canto e, quando acerta a testa, não tem goleiro que segure.",
        lateral
          ? "Na comissão técnica {doClub}, o apoio pelo lado virou capítulo à parte. As jogadas são desenhadas para liberar o corredor para ele, e os adversários já sabem disso. Mesmo assim, não conseguem impedir."
          : "Na comissão técnica {doClub}, a bola parada virou capítulo à parte. As jogadas ensaiadas são desenhadas com um destinatário principal, e os adversários já sabem disso. Mesmo assim, não conseguem impedir.",
        "Os atacantes do elenco levam o assunto na brincadeira. Um deles contou, rindo, que já pediu para treinar finalização com o {pos}. Outro preferiu não comentar, o que, no vestiário, também é uma resposta.",
        "E a defesa? Segue firme. É o ponto que mais impressiona quem acompanha o dia a dia do clube: os gols não vieram às custas da função principal. Ele marca, desarma, corta cruzamento e ainda aparece lá na frente.",
        "A comparação é inevitável. Em {season}, {surname} fez mais gols do que muito centroavante por aí, e isso passando a maior parte do jogo no próprio campo.",
        lateral
          ? "Na arquibancada, a música já mudou. O grito que antes era reservado aos atacantes agora tem o nome do {pos}, e a cada avanço pelo lado a torcida se levanta antes mesmo do cruzamento."
          : "Na arquibancada, a música já mudou. O grito que antes era reservado aos atacantes agora tem o nome do {pos}, e a cada escanteio a torcida se levanta antes mesmo da cobrança.",
        "A corneta, claro, também tem seu espaço. Há quem diga que tanto gol é sinal de que o ataque {doClub} é fraco, e que {pos} bom é {pos} que fica atrás. A torcida responde com os números.",
        "No total, foram {goalsText} e {assistsText} em {appsText}. Números de quem já não é visto apenas como defensor, e que colocam o nome de {surname} na conversa da seleção {doCountry}.",
      ],
      quote: [
        "Eu sou {pos}. Meu trabalho é defender. Se sobrar uma bola lá na frente, aí eu vou buscar, né?",
        lateral
          ? "O professor me dá liberdade para apoiar. Eu só tento aproveitar quando o espaço aparece."
          : "Escanteio para mim é a melhor parte do jogo. É o único momento em que eu posso ser atacante sem levar bronca.",
        "Já falei para os atacantes: eu não quero a vaga de ninguém. Só quero a bola de vez em quando.",
        "Gol de {pos} tem outro gosto. A gente passa o jogo inteiro apanhando lá atrás, aí chega na frente e devolve.",
        "Meu pai jogava de zagueiro na várzea e nunca fez gol. Estou fazendo por ele também.",
        "Primeiro eu defendo. Gol é consequência. Mas que é bom, é.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: lateral ? "A gente monta o lado do campo pensando no apoio dele, não vou mentir. Mas o que eu mais valorizo é que ele não deixou de defender." : "A gente treina a bola parada pensando nele, não vou mentir. Mas o que eu mais valorizo é que ele não deixou de defender." },
        { who: "Centroavante {doClub}", text: "Já falei para ele que a artilharia é minha. Ele riu e fez mais um na semana seguinte." },
        { who: "Goleiro {doClub}", text: "Ele marca o atacante deles, depois vai lá e faz o gol. Eu só assisto de longe e aplaudo." },
        { who: "Torcedor símbolo {doClub}", text: lateral ? "Quando ele pega a bola no corredor, a arquibancada inteira levanta. A gente já sabe o que vem." : "Bola levantada na área agora é festa. A arquibancada inteira levanta e grita o nome dele antes de a bola sair." },
      ],
      fans: {
        home: [
          "{pos} com {goalsText}. e o nosso centroavante, tá fazendo o quê?",
          lateral ? "quando ele passa do meio-campo eu já levanto da cadeira" : "escanteio pra gente agora é praticamente pênalti",
          lateral ? "{surname} chega na área e o goleiro já sabe que vai buscar lá no fundo" : "{surname} sobe e o goleiro já sabe que vai buscar lá no fundo",
          "melhor {pos} do mundo e ainda é artilheiro, para tudo",
          "joga de {pos} mas tem alma de camisa 9",
          "o atacante deles não passa por ele e o goleiro deles não segura ele. completo",
          lateral ? "pé calibrado e pulmão de aço" : "cabeça de ouro, coração de leão",
          "convoca esse {pos} pra seleção, faz favor",
          "{goalsText} de {pos}. guarda esse print",
          "nem precisa de atacante, só cruza na área que ele resolve",
        ],
        away: [
          "a nossa zaga dormiu no ponto, só isso",
          lateral ? "só faz gol porque ninguém acompanha, quero ver contra marcação de verdade" : "só faz gol de bola parada, quero ver com a bola rolando",
          "bom no ataque, mas lá atrás deixa um buraco",
          lateral ? "tá artilheiro porque o ponta faz todo o trabalho e ele só empurra" : "tá artilheiro porque o time cobra todo escanteio na cabeça dele",
          "{pos} com tanto gol assim é sinal de que o ataque deles é fraco",
          lateral ? "pelo nosso lado ele não passa assim não, pode apostar" : "na nossa área ele não sobe assim não, pode apostar",
          "a marcação dos outros times é uma piada",
        ],
      },
      takes: {
        hype: [
          "Isso é jogador de seleção! {pos} que faz {goalsText} numa temporada é raridade, é coisa para guardar em museu!",
          lateral
            ? "Lateral desse jeito vale por dois! O adversário não sabe se marca o ponta ou ele, e enquanto pensa, a bola já está na rede!"
            : "Escanteio a favor {doClub} virou pênalti! O adversário sabe que ele vai subir, todo mundo sabe, e mesmo assim ninguém segura!",
          "Tinha que ser o jogador do ano {doClub}! Defende, sai jogando e ainda resolve lá na frente. O que mais vocês querem?",
        ],
        corneta: [
          "Bonito ver {pos} fazendo gol, mas eu quero ver ele voltando para marcar no contra-ataque. Tem jogo em que a defesa fica descoberta.",
          "Se o {pos} é o artilheiro, alguma coisa está muito errada com os atacantes {doClub}. Isso não é elogio para ele, é crítica para os outros.",
          "Uma temporada assim é ponto fora da curva. Ano que vem os adversários estudam o movimento dele e acabou a festa.",
        ],
        analysis: [
          lateral
            ? "O que faz a diferença é a leitura do momento de apoiar. Ele não sobe toda hora; sobe quando o ponta arrasta a marcação para dentro. Aí a chegada é limpa."
            : "Na bola parada, o segredo é o movimento antes do cruzamento. Ele finge que vai ao primeiro pau, puxa o marcador e ataca o espaço do segundo. É coreografia ensaiada.",
          "Os números completos: {goalsText}, {assistsText} e nota média {rating} em {appsText}. Não é um defensor que virou atacante; é um defensor que acrescentou uma arma ao repertório.",
          lateral
            ? "Para o técnico, é um trunfo tático: obriga o ponta adversário a voltar para acompanhá-lo, e isso tira um jogador do ataque rival e abre espaço para os outros."
            : "Para o técnico, é um trunfo tático: obriga o adversário a deixar um marcador a mais na área em toda bola levantada. Isso abre espaço para os outros.",
        ],
      },
      poll: [
        { question: "{surname} é o melhor {pos} da temporada?", yes: "É o melhor", no: "Tem melhores", yesShare: 69 },
        { question: "{pos} artilheiro: mérito dele ou culpa do ataque?", yes: "Mérito dele", no: "Culpa do ataque", yesShare: 72 },
        { question: "{surname} merece chance na seleção {doCountry}?", yes: "Merece", no: "Ainda não", yesShare: 64 },
      ],
      radio: [
        lateral ? "Lá vem ele pelo corredor, passou do meio, ninguém acompanhou!" : "Levantou na área, subiu o {pos}, subiu mais que todo mundo!",
        "Não é centroavante, não é ponta, é o {pos}! É o {pos}, minha gente!",
        "Olha quem apareceu na área para resolver! Quem defende também sabe atacar!",
        "Pode anotar na súmula, pode anotar no caderninho: o artilheiro mora lá atrás!",
      ],
      chat: [
        "mais um do {surname} gente",
        "nosso {pos} tem quase mais gol que o ataque inteiro",
        lateral ? "quando ele dispara pelo lado eu já grito gol" : "escanteio pra gente eu já comemoro na cobrança",
        "alguém avisa os atacantes que o gol é lá na frente kkkk",
        "{goalsText} na temporada, de {pos}!!!",
        "vou pedir pro técnico botar ele de centroavante kkkk",
        "o técnico tem que dar a braçadeira pra ele",
        "os atacantes deviam pagar aula pra ele",
        "se venderem esse homem eu largo o sócio-torcedor",
      ],
      notifications: [
        "Centroavante {doClub}: \"devolve a artilharia, por favor\"",
        "Seu pai: \"vi todos os gols de novo e chorei em metade deles\"",
        "Técnico: \"Amanhã tem treino de bola parada. Adivinha quem é o alvo.\"",
        "+46 mil seguidores depois da compilação dos gols da temporada",
        "Você foi marcado num vídeo: \"o {pos} mais artilheiro do ano\"",
      ],
      hashtags: [`${lateral ? "Lateral" : "Zagueiro"}Artilheiro`, lateral ? "Voa{surname}" : "Sobe{surname}", "{clubAbbr}", lateral ? "ChegadaDeSurpresa" : "BolaParada", "DefendeEDecide", "ArtilheiroDeTras"],
      tv: [
        "Ele é {pos}, mas terminou {season} com {goalsText}. Conheça {player}, o defensor que virou pesadelo dos goleiros adversários.",
        lateral
          ? "O corredor {doClub} tem dono. {surname} marcou {goalsText} na temporada e virou referência na área adversária."
          : "Bola parada {doClub} tem endereço certo. {surname} marcou {goalsText} na temporada e virou referência na área adversária.",
        "Os atacantes {doClub} que se cuidem: a concorrência pela rede vem lá de trás, e atende pelo nome de {surname}.",
      ],
      cover: ["O {pos} artilheiro", "{surname}: a arte de defender e decidir", "{goalsText} vindos lá de trás"],
    };
  },

  "assist-king": (c) => {
    const scorerToo = (c.seed.n.goals ?? 0) >= 10;
    const again = c.seed.repeat > 0;
    return {
      kicker: ["O GARÇOM", "O MAESTRO", "PASSE DE MESTRE", "SERVIÇO À LA CARTE"],
      title: [
        "{surname} serve {assistsText} e vira o garçom da temporada",
        "Joga de smoking: {surname} fecha {season} com {assistsText}",
        "Os atacantes {doClub} devem uma rodada de jantares a {surname}",
        "Maestro {doClub}, {surname} rege o ataque com {assistsText}",
        "Quem faz o gol agradece: {surname} é o rei das assistências",
        "Passe na medida, gol na conta dos outros: o ano de {surname}",
        "{surname} distribui {assistsText} e deixa o ataque mal acostumado",
        again ? "{surname} serve {deNovo}: o garçom {doClub} não tira o avental" : "Garçom de luxo: {surname} entrega {assistsText} em {season}",
        "Bola açucarada: {surname} é o dono do último passe {doClub}",
        scorerToo ? "{surname} faz {goalsText}, dá {assistsText} e mostra que é completo" : "Gol é detalhe: {surname} prefere servir e fecha {season} com {assistsText}",
      ],
      shout: ["SERVIDO!", "PASSE DE MESTRE!", "MESA POSTA!", "SERVIÇO COMPLETO!", "SAI UM GOL CAPRICHADO!", "O MAESTRO MANDOU!"],
      subtitle: [
        "O {pos} {doClub} terminou {season} com {assistsText} em {appsText} e virou o melhor amigo dos atacantes.",
        "Passe de primeira, enfiada nas costas da zaga, cruzamento na cabeça: o cardápio completo de um garçom de luxo.",
        scorerToo
          ? "E ainda sobrou tempo para fazer {goalsText}, porque garçom bom também belisca."
          : "Gol, ele deixa para os outros. A satisfação dele está no passe.",
        "No vestiário, os atacantes já fizeram as contas e sabem que estão devendo.",
        "A comissão técnica resume: com ele em campo, o time cria mais e o gol fica mais perto.",
      ],
      lead: [
        "{assistsText}. É o número que transformou {player} no jogador mais generoso de {season} e deixou os atacantes {doClub} com uma dívida difícil de pagar.",
        "Tem jogador que vive do gol. {surname} vive do passe que vem antes dele. Em {season}, o {pos} {doClub} serviu os companheiros como poucos e fechou o ano com {assistsText}.",
        "Ele olha para um lado e toca para o outro. Enfia a bola onde ninguém viu o espaço. Em {season}, {surname} fez isso tantas vezes que perdeu a graça para os zagueiros adversários: foram {assistsText}.",
        "Se o futebol tivesse gorjeta, {player} estaria rico. O camisa {shirt} {doClub} terminou {season} servindo bola redonda em bandeja de prata.",
        "Quando a bola chega aos pés de {surname}, a torcida {doClub} prende a respiração e os atacantes começam a correr. Em {season}, o maestro do time terminou o ano com {assistsText}.",
      ],
      body: [
        "O repertório impressiona tanto quanto o número. Tem lançamento de um lado a outro do campo, enfiada rasteira entre dois zagueiros, cruzamento na medida para quem só precisou escorar. Cada assistência parece ter sido desenhada antes.",
        "Os atacantes {doClub} não escondem a gratidão. No vestiário, a brincadeira é que cada um deve pelo menos um jantar a ele. Teve quem prometesse churrasco; teve quem oferecesse a chuteira do próximo gol.",
        "Para a comissão técnica, o segredo está na visão de jogo. {surname} levanta a cabeça antes de receber, sabe onde está cada companheiro e decide em um toque. É o tipo de jogador que faz o time inteiro parecer melhor.",
        scorerToo
          ? "E não foi só servir. {surname} também fez {goalsText} na temporada, o que torna a conta ainda mais assustadora para quem tenta marcá-lo: se fecha o passe, ele chuta; se fecha o chute, ele passa."
          : "Os gols ficaram em segundo plano: foram {goalsText} na temporada, e ninguém está ligando. {surname} parece sentir mais prazer no passe do que na finalização, e a torcida já entendeu que é assim que ele joga.",
        "A corneta, claro, também apareceu. Há quem diga que assistência é estatística inflada, que basta tocar de lado para alguém fazer o gol. Quem viu os jogos sabe que não foi bem assim.",
        "Na arquibancada, ele virou o maestro. A torcida {doClub} aprendeu a se levantar quando a bola chega aos pés dele, porque sabe que alguma coisa vai acontecer.",
        "No mercado, o número chamou atenção. Clubes de fora já pediram informações, e a diretoria {doClub} trata a renovação como prioridade. Garçom desse nível não se encontra em qualquer esquina.",
        "{assistsText} em {appsText}, nota média {rating}. Os números da temporada colocam {surname} entre os nomes mais criativos do futebol, e na conversa da seleção {doCountry}.",
      ],
      quote: [
        "Eu fico mais feliz com uma assistência do que com um gol. Juro. Ver o companheiro comemorando não tem preço.",
        "O passe já está pronto na minha cabeça antes de a bola chegar. Só tenho que executar.",
        "Os atacantes vivem dizendo que me devem alguma coisa. Eu não cobro. Por enquanto.",
        "Assistência é trabalho de time. Eu só coloco a bola onde o companheiro já está correndo.",
        "Quando eu era criança, meu irmão só queria fazer gol. Alguém tinha que passar a bola para ele.",
        "Não sou de comemorar muito. Mas quando o passe sai do jeito que eu imaginei, por dentro é festa.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Ele enxerga o que ninguém enxerga. Às vezes eu vejo o lance no vídeo e só ali entendo o que ele quis fazer." },
        { who: "Centroavante {doClub}", text: "Boa parte dos meus gols tem a assinatura dele. Já avisei: no meu casamento, ele senta na mesa da família." },
        { who: "Técnico de {surname} na base", text: "Desde menino era assim. No rachão, enquanto todo mundo queria chutar, ele procurava o passe." },
        { who: "Zagueiro rival", text: "Você fecha o espaço, ele acha outro. Você fecha o outro, ele inventa um terceiro. É cansativo marcar esse cara." },
      ],
      fans: {
        home: [
          "garçom de luxo, serve até quem não pediu",
          "o centroavante devia dividir o bicho com o {surname}",
          "tem passe dele que eu revejo até hoje",
          "joga de terno e gravata e ainda pede licença pra entrar na área",
          "os atacantes tão mal acostumados, quando ele sair vão chorar",
          "{assistsText}. respeita o maestro",
          "assistência dele devia valer gol e meio",
          "melhor passador do futebol mundial, nem é discussão",
          "eu ensino meu filho a jogar mostrando vídeo do {surname}",
          scorerToo ? "e ainda fez {goalsText}, o homem é completo" : "nem precisa fazer gol, o gol dele é o passe",
        ],
        away: [
          "assistência é fácil quando o atacante faz tudo",
          "toca de lado e ganha assistência, que estatística é essa",
          "na hora do jogo grande some",
          "contra a gente ele não acertou nem um passe",
          "coloca um volante de verdade em cima dele que acaba a festa",
          "joga bonito mas não decide",
          "metade dessas assistências foi chutão que o atacante salvou",
        ],
      },
      takes: {
        hype: [
          "Isso é jogador de outro planeta! {assistsText} numa temporada! Esse homem enxerga o campo de cima, parece que tem uma câmera no alto do estádio!",
          "Se tem prêmio de melhor jogador, tem que passar por ele! O gol começa no pé dele, o resto é só detalhe!",
          "Atacante que joga com {surname} tem obrigação de ser artilheiro! Se não for, devolve a chuteira!",
        ],
        corneta: [
          "Assistência é a estatística mais inflada do futebol. Ele toca de lado, o atacante dribla meio time e faz um golaço, e a assistência vai para a conta dele.",
          "Bonito, criativo, tudo isso. Mas jogador decisivo tem que fazer gol também. Quero ver ele chamar a responsabilidade no jogo grande.",
          "Com o ataque que {oClub} tem, até eu dava assistência. É só colocar a bola perto da área que alguém empurra.",
        ],
        analysis: [
          "O diferencial é o primeiro toque. Ele recebe já virado para o gol, o que elimina um tempo da jogada e pega a defesa desarrumada.",
          "Repara na variedade: assistência de cruzamento, de enfiada, de passe curto na entrada da área. Isso o torna imprevisível, e marcar quem é imprevisível é um pesadelo tático.",
          "Os números: {assistsText} e {goalsText} em {appsText}, nota média {rating}. É o tipo de produção que define a temporada de um clube grande.",
        ],
      },
      poll: [
        { question: "{surname} é o melhor passador da temporada?", yes: "Disparado", no: "Tem melhores", yesShare: 74 },
        { question: "Os atacantes {doClub} devem a artilharia a {surname}?", yes: "Devem tudo", no: "Mérito deles", yesShare: 67 },
        { question: "Assistência deveria valer tanto quanto gol?", yes: "Deveria", no: "Gol é gol", yesShare: 46 },
      ],
      radio: [
        "Olha o passe! Olha o passe! Colocou com a mão, minha gente, colocou com a mão!",
        "Ele não passou a bola, ele entregou em domicílio, com nota fiscal e tudo!",
        "Que visão de jogo! Ele viu o companheiro antes de o companheiro ver a bola!",
        "É o maestro regendo a orquestra! Toca a bola, que a música está bonita!",
      ],
      chat: [
        "{surname} é o melhor garçom que esse clube já teve",
        "o passe de ontem foi uma pintura, alguém tem o vídeo?",
        "os atacantes deviam pagar o aluguel dele",
        "{assistsText} na temporada!!!",
        "se vender o {surname} eu rasgo a carteirinha",
        "imagina ele na seleção dando passe pros nossos atacantes",
        "o homem toca na bola e o tempo para",
        scorerToo ? "e ainda fez {goalsText}, para tudo" : "nem fez muito gol e é o melhor do time, isso é que é craque",
        "artilheiro que não agradece ele no microfone tem que levar multa",
      ],
      notifications: [
        "Centroavante {doClub}: \"meu empresário mandou te agradecer pelo meu contrato novo kkkk\"",
        "Sua mãe: \"filho, por que você não chuta mais?\"",
        "+33 mil seguidores depois da compilação de assistências da temporada",
        "Técnico: \"Amanhã você explica pros atacantes onde eles têm que correr.\"",
        "Você foi marcado num vídeo: \"todos os passes de {surname} em {season}\"",
      ],
      hashtags: ["Garcom{surname}", "Maestro", "{clubAbbr}", "PasseDeMestre", "ServicoCompleto", "ReiDasAssistencias"],
      tv: [
        "Ele faz o jogo andar e os companheiros brilharem. {player} terminou {season} com {assistsText} e virou o grande garçom do futebol.",
        "Passe, visão e inteligência: a temporada de {surname}, {doClub}, que coloca o {pos} entre os mais criativos do ano.",
        "Os atacantes {doClub} agradecem: {surname} foi o dono do último passe na temporada, com {assistsText}.",
      ],
      cover: ["O garçom", "{surname}: a arte de fazer os outros brilharem", "{assistsText} e nenhum egoísmo"],
    };
  },
};

export default book;
