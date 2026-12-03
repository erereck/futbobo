import type { CopyBook } from "../types";

/**
 * Clássicos: o rival da cidade apanhando (goleada ou os dois turnos), o hat-trick no
 * clássico, a final contra o rival (a glória que vira lenda ou a dor que não passa),
 * o craque que sumiu nos dois clássicos e o duelo com o rival pessoal da carreira.
 */

const POSITION_WORD: Record<string, string> = {
  GOL: "goleiro", LD: "lateral", LE: "lateral", ZAG: "zagueiro", VOL: "volante", MC: "meio-campista",
  MEI: "meia", MD: "meia", ME: "meia", PD: "ponta", PE: "ponta", CA: "centroavante",
};

/** Nome de imprensa do rival pessoal (o último sobrenome, com "Júnior", "Neto"... junto). */
function rivalSurname(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return parts[0] || "o rival";
  const last = parts[parts.length - 1];
  return /^(júnior|junior|jr\.?|neto|filho|sobrinho)$/i.test(last) ? `${parts[parts.length - 2]} ${last}` : last;
}

const scoreOf = (match?: { goalsFor: number; goalsAgainst: number }) => (match ? `${match.goalsFor} × ${match.goalsAgainst}` : "");

const book: CopyBook = {
  // ─────────────────────────────────────────── AMASSANDO O RIVAL ───────────────────────────────────────────
  "derby-thrash": (c) => {
    const n = c.seed.n;
    const goleada = (n.margin ?? 0) >= 3;
    const both = (n.bothWon ?? 0) === 1;
    const huge = (n.margin ?? 0) >= 5;
    const keeper = c.seed.player.position === "GOL";
    const mg = c.match?.playerGoals ?? 0;
    const ma = c.match?.playerAssists ?? 0;
    const dg = n.derbyGoals ?? 0;
    const da = n.derbyAssists ?? 0;
    const clean = c.match?.goalsAgainst === 0;
    const home = c.match?.home;
    const named = Boolean(c.seed.derby);
    const again = c.seed.repeat > 0;
    const vet = c.seed.player.age >= 34;
    const young = c.seed.player.age <= 21;
    const other = c.seed.matches[1];
    const score2 = other?.won ? scoreOf(other) : "";
    const role = keeper && mg === 0 ? "keeper" : mg >= 2 ? "multi" : mg === 1 ? "one" : ma > 0 ? "assist" : "boss";
    const tally = dg > 0 && da > 0 ? "{gols:derbyGoals} e {assist:derbyAssists}" : dg > 0 ? "{gols:derbyGoals}" : da > 0 ? "{assist:derbyAssists}" : "";
    const where = home === true ? "diante da própria torcida" : home === false ? "dentro da casa do rival" : "com a cidade inteira olhando";
    const did = role === "multi" ? "fez {matchGoalsExt}" : role === "one" ? "deixou o dele" : role === "assist" ? (ma >= 2 ? "distribuiu {matchAssists}" : "deu o passe para gol") : role === "keeper" ? (clean ? "fechou o gol" : "comandou a defesa lá de trás") : "mandou no meio-campo";

    const titleGoleada = [
      keeper ? "{oClub} amassa {oOpp}, e {surname} fecha a porta no {derby}" : "{oClub} amassa {oOpp}, e {surname} rege o baile no {derby}",
      role === "multi" ? "{surname} faz {matchGoalsExt}, e {oOpp} leva chocolate no {derby}"
        : role === "one" ? "Tem gol de {surname} no chocolate: {club} {score} {opp}"
          : role === "assist" ? "Garçom do baile: {surname} serve, e {oClub} atropela {oOpp}"
            : role === "keeper" ? (clean ? "{surname} nem sujou a luva: {club} {score} {opp}" : "Lá de trás, {surname} viu o atropelo: {club} {score} {opp}")
              : "{surname} manda no jogo, e {oOpp} leva {score} no {derby}",
      keeper ? "Passeio no {derby}: {club} {score} {opp}, com {surname} de paredão" : "Passeio no {derby}: {club} {score} {opp}, com {surname} no comando",
      "Freguês! {oOpp} apanha de {score}, e a torcida {doClub} canta olé até o fim",
      "Teve olé, teve baile e teve {surname}: {oOpp} sai humilhado do {derby}",
      huge ? "Placar de várzea: {oOpp} leva {score} e vira piada na cidade" : "{oOpp} leva {score}, e o presidente rival entra na berlinda",
      keeper ? "A cidade é {doClub}: {oOpp} não passa por {surname} e leva {score}" : "A cidade é {doClub}: {surname} comanda o atropelo sobre {oOpp}",
      again ? "De novo! {oOpp} volta a apanhar, e {surname} volta a fazer a festa" : "{surname} transforma o {derby} em festa particular",
      both ? "Goleada e dois clássicos vencidos: {oOpp} é freguês de {surname}" : "Sacode histórico: {oOpp} vira saco de pancadas no {derby}",
      keeper ? "{oClub} goleia, e {surname} passa o {derby} tomando sol" : "Chocolate com assinatura: {surname} deixa {oOpp} em pedaços",
    ];
    const titleBoth = [
      named ? "Turno e returno: {surname} vence os dois {derby} e a cidade muda de dono" : "Turno e returno: {surname} vence os dois clássicos e a cidade muda de dono",
      "Dois clássicos, duas vitórias: {oOpp} vira freguês de {surname}",
      "{surname} amassa {oOpp} no turno e no returno",
      "{oOpp} perde os dois clássicos do ano, e o carrasco tem nome: {surname}",
      tally ? `{surname} soma ${tally} contra {oOpp} e faz do {derby} seu quintal` : "{surname} faz do {derby} o seu quintal",
      "100% no {derby}: {oClub} não deixa um ponto sequer para {oOpp}",
      score2 ? `{club} {score} {opp} e ${score2} no returno: o {derby} tem dono` : "Turno, returno e zoeira: o {derby} de {season} tem dono",
      "{oOpp} fecha o ano sem vencer o {derby}, e {surname} ri por último",
      again ? "Freguês de novo: {surname} vence os dois clássicos mais uma vez" : "O ano em que {surname} fez {oOpp} de freguês",
      "Ida, volta e provocação: {oClub} varre {oOpp} com {surname} no comando",
    ];

    const subtitleGoleada = [
      `{club} {score} {opp}: o camisa {shirt} ${did} e transformou o {derby} em passeio ${where}.`,
      "O rival não viu a cor da bola, a arquibancada gritou olé e {surname} saiu de campo com o sorriso de quem sabe exatamente o que fez.",
      tally ? `O {score} foi só a cereja do bolo de um ano com ${tally} de {surname} contra {oOpp}.` : "Na temporada, foram {cleanText} para {surname}, e poucos tão tranquilos quanto esse.",
      "Do outro lado, nota oficial pedindo serenidade, protesto na porta do clube e um presidente que precisou sair pelos fundos.",
      both ? "E não foi só a goleada: {oClub} venceu também o outro clássico do ano e fechou a temporada com 100% contra o rival." : "Placar elástico, provocação nas redes e uma segunda-feira que a torcida {doOpp} vai querer apagar do calendário.",
    ];
    const subtitleBoth = [
      tally ? `{oClub} venceu {oOpp} no turno e no returno, e {surname} somou ${tally} nos dois jogos.` : "{oClub} venceu {oOpp} no turno e no returno, com {surname} no centro das duas vitórias.",
      score2 ? `{club} {score} {opp} no turno, ${score2} no returno: o {derby} de {season} foi inteiro {doClub}.` : "Turno e returno com vitória: o {derby} de {season} foi inteiro {doClub}.",
      "A torcida {doOpp} passou o ano inteiro sem poder provocar, e a culpa tem número de camisa: {shirt}.",
      "Duas vitórias, nenhuma desculpa que cole: o rival termina a temporada como freguês declarado.",
      "Na cidade, o assunto do ano não é tabela nem contratação. É quem manda no clássico, e a resposta tem nome e sobrenome: {player}.",
    ];

    const leadGoleada = [
      "Não foi um clássico, foi um passeio: {club} {score} {opp}, com olé da arquibancada e {player} no centro da festa.",
      role === "multi" ? "{player} fez {matchGoalsExt}, pediu silêncio para a torcida rival e viu {oOpp} desmoronar no {derby}: {club} {score} {opp}."
        : role === "one" ? "{player} deixou o dele, puxou a fila da comemoração e assistiu de camarote {oOpp} afundar: {club} {score} {opp}."
          : role === "assist" ? "Quem fez os gols aparece no resumo, mas quem desenhou o baile foi {player}: {matchAssists} e o {derby} transformado em passeio."
            : role === "keeper" ? (clean ? "{player} passou boa parte do {derby} encostado na trave, só olhando. Lá na frente, {oClub} fazia {score} {noOpp}." : "Do gol, {player} teve a melhor vista da cidade: {oClub} fazendo {score} {noOpp}, com olé da arquibancada.")
              : "{player} não balançou a rede, mas mandou no jogo do primeiro ao último minuto: {club} {score} {opp}.",
      "Tem dia em que o rival entra em campo só para cumprir tabela. {oOpp} viveu um desses: {score}, gritos de olé e {surname} comandando a festa {doClub}.",
      "A semana começou com provocação nas redes e terminou com {oOpp} pedindo desculpas à própria torcida. No meio do caminho, um {derby} que {surname} transformou em baile.",
      vet ? "Aos {age} anos, {player} ainda tem lenha para queimar em clássico, e {oOpp} que o diga: {score}."
        : young ? "Com {age} anos, {player} jogou o {derby} como se fosse pelada de rua, e {oOpp} pagou a conta: {score}."
          : "Na cidade, já tem gente chamando de \"o {derby} do chocolate\". O placar explica, e {surname} assina embaixo.",
    ];
    const leadBoth = [
      "{oOpp} entrou na temporada jurando vingança e saiu dela freguês: perdeu os dois clássicos para {oClub}, e {player} esteve no meio de tudo.",
      tally ? `Turno e returno. Duas vitórias. ${tally} de {surname}. O {derby} de {season} já tem dono, e ele veste a camisa {shirt}.` : "Turno e returno. Duas vitórias. O {derby} de {season} já tem dono, e ele veste a camisa {shirt}.",
      "Ganhar um clássico é bom. Ganhar os dois do ano é coisa de quem manda na cidade, e {oClub} mandou, com {surname} participando de quase tudo.",
      "Não teve placar de várzea, teve coisa pior para o rival: {oOpp} perdeu as duas, ouviu a provocação nas duas e viu {surname} comemorar nas duas.",
      "{player} termina a temporada com 100% de aproveitamento contra {oOpp}. No grupo da torcida {doClub}, o rival já ganhou apelido novo: freguês.",
    ];

    const bodyGoleada = [
      role === "multi" ? `O camisa {shirt} fez {matchGoalsExt}, comemorou com a mão na orelha diante da torcida rival e ainda saiu de campo aplaudido de pé. ${c.vars.minute ? "O último veio {minute}, quando {oOpp} já só pensava no apito final." : "No fim, {oOpp} já só pensava no apito final."}`
        : role === "one" ? `{surname} deixou o dele e comemorou batendo no escudo, de frente para a arquibancada rival. ${c.vars.minute ? "O gol saiu {minute}, mas a essa altura o jogo já era um monólogo." : "A essa altura, o jogo já era um monólogo."} O resto da tarde foi toque de bola e olé.`
          : role === "assist" ? "{surname} não marcou, mas o baile tinha a assinatura dele: {matchAssists}, passe de calcanhar, caneta no meio-campo e um domínio do jogo que deixou a marcação rival tonta. A torcida já elegeu a caneta como o lance do ano."
            : role === "keeper" ? (clean ? "Do outro lado, {oOpp} quase não chegou. Quando chegou, parou em {surname}, que fechou o gol com a calma de quem estava vendo o jogo do sofá de casa." : "{oOpp} até descontou, mas foi só para constar. {surname} organizou a defesa, gritou o jogo inteiro e ainda puxou o coro da torcida no fim.")
              : "{surname} não apareceu no placar, mas apareceu em todo o resto: ditou o ritmo, deu o primeiro passe de quase todas as jogadas e saiu de campo com a camisa suja e o rival destruído.",
      "Na arquibancada, o olé começou cedo e não parou mais. Torcedores {doOpp} deixaram o estádio antes do fim, e os que ficaram viraram as costas para o campo em protesto.",
      "Horas depois, {oOpp} publicou uma nota oficial pedindo \"serenidade\" e prometendo \"uma profunda avaliação do departamento de futebol\". Nas redes, a nota recebeu mais respostas de torcedores {doClub} do que do próprio clube.",
      "O presidente {doOpp} virou o alvo número um. Foi cobrado na saída do estádio, cancelou a entrevista coletiva e, segundo conselheiros, já tem pedido de explicação protocolado para a próxima reunião. A palavra mais usada nos corredores do clube rival foi \"vexame\".",
      both ? `E não foi um tropeço isolado: {oClub} também venceu o outro clássico do ano. Contra {oOpp}, a temporada terminou com 100% de aproveitamento${tally ? `, com ${tally} de {surname} nos dois jogos` : ""}.`
        : tally ? `Na temporada, {surname} soma ${tally} contra {oOpp}. É o tipo de número que vira faixa na arquibancada e argumento eterno na mesa do bar.`
          : "Para {surname}, que fechou a temporada com {cleanText}, poucas tardes foram tão tranquilas. Goleiro de time que goleia rival tem direito a esse tipo de folga.",
      "Na cidade, a segunda-feira foi de camisa {doClub} no escritório, buzina na porta de vizinho rival e figurinha de chocolate em todo grupo de família. Teve torcedor {doOpp} trocando a foto de perfil por uma tela preta.",
      named ? "O {derby} tem história de sobra, mas placar assim não aparece todo ano. Os mais antigos já colocam o jogo na prateleira das tardes que a cidade vai contar por décadas." : "Placar assim em clássico não aparece todo ano. Os mais antigos já colocam o jogo na prateleira das tardes que a cidade vai contar por décadas.",
      keeper ? "{surname} terminou a temporada com {cleanText} e nota média {rating}. Mas, para qualquer torcedor {doClub}, o número do ano é outro: {score}." : "{surname} terminou a temporada com {goalsText}, {assistsText} e nota média {rating}. Mas, para qualquer torcedor {doClub}, o número do ano é outro: {score}.",
    ];
    const bodyBoth = [
      score2 ? `O primeiro aviso veio no turno: {club} {score} {opp}. No returno, ${score2}, e o rival voltou para casa com o mesmo gosto amargo na boca.` : "O primeiro aviso veio no turno: {club} {score} {opp}. No returno, nova vitória, e o rival voltou para casa com o mesmo gosto amargo na boca.",
      tally ? `Nos dois jogos, {surname} somou ${tally}. Não foi um lance de sorte nem uma tarde inspirada: foi um padrão. Sempre que o clássico apertou, a bola passou por ele.` : "Nos dois jogos, {surname} esteve no centro das vitórias. Não foi uma tarde inspirada: foi um padrão. Sempre que o clássico apertou, a bola passou por ele.",
      "Do outro lado, a conta chegou rápido. {oOpp} publicou nota oficial pedindo \"serenidade\", e o presidente do clube passou a ser cobrado em todo evento público. Perder um clássico se explica. Perder os dois, não.",
      "Nas arquibancadas {doOpp}, o grito de \"time sem vergonha\" virou trilha sonora. A organizada pendurou faixa na porta do centro de treinamento, e o técnico rival passou a dar entrevista com a voz baixa.",
      "Na cidade, o efeito foi o de sempre, só que dobrado: duas segundas-feiras de zoeira, dois fins de semana de camisa {doClub} em churrasco de família e uma pilha de apostas pagas em pizza e cerveja.",
      named ? "O {derby} tem anos em que fica dividido e anos em que tem dono. {season} vai para a segunda lista, com o nome de {surname} escrito em letra grande." : "Tem ano em que o clássico fica dividido e ano em que tem dono. {season} vai para a segunda lista, com o nome de {surname} escrito em letra grande.",
      "{surname} terminou a temporada com {goalsText}, {assistsText} e nota média {rating}. Mas, para o torcedor {doClub}, o resumo cabe numa frase: dois clássicos, duas vitórias.",
      again ? "E não é a primeira vez. {surname} já tinha feito o rival sofrer antes, e a torcida {doOpp} começa a desconfiar que o problema tem nome, sobrenome e camisa {shirt}." : "Para o rival, ficam a lição e a dor de cotovelo. Para {surname}, fica um ano inteiro sem pagar o cafezinho da padaria: em cidade de clássico, quem vence o rival duas vezes não paga nada.",
    ];

    return {
      kicker: [
        "AMASSANDO O RIVAL",
        goleada ? (huge ? "PLACAR DE VÁRZEA" : "CHOCOLATE NO CLÁSSICO") : "TURNO E RETURNO",
        goleada ? "BAILE DE GALA" : "DONO DO CLÁSSICO",
        again ? "FREGUÊS DE NOVO" : "A CIDADE TEM DONO",
        keeper ? "PAREDÃO NO CLÁSSICO" : "FREGUESIA",
      ],
      title: goleada ? titleGoleada : titleBoth,
      shout: goleada
        ? ["CHOCOLATE!", "PASSEIO!", "É BAILE!", again ? "FREGUÊS DE CADERNETA!" : "FREGUÊS!", huge ? "MASSACRE!" : "SACODE!", "OLÉ, OLÉ, OLÉ!"]
        : ["FREGUÊS!", "IDA E VOLTA!", "DONO DA CIDADE!", "VARREU!", "100% NO CLÁSSICO", again ? "FREGUÊS DE CADERNETA!" : "DE NOVO, FREGUÊS!"],
      subtitle: goleada ? subtitleGoleada : subtitleBoth,
      lead: goleada ? leadGoleada : leadBoth,
      body: goleada ? bodyGoleada : bodyBoth,
      quote: [
        role === "multi" ? "Clássico a gente não joga, a gente vive. Fazer {matchGoalsExt} nesse jogo é coisa que eu vou contar para os meus filhos."
          : role === "one" ? "O meu gol foi o de menos. Bonito mesmo foi ver a nossa torcida gritando olé até o apito final."
            : role === "assist" ? "Hoje eu fui garçom e fui feliz. O importante é que a bola entrou, e entrou bastante."
              : role === "keeper" ? (clean ? "Quase não trabalhei, e foi uma das melhores tardes da minha vida. Fiquei lá atrás contando gol." : "Goleiro também comemora goleada, viu? Fiquei lá atrás gritando igual torcedor.")
                : "Não precisei marcar para sair feliz. O time jogou o que eu sonhava, e o rival sentiu.",
        both ? "Ganhar um é obrigação. Ganhar os dois é para a torcida tirar onda o ano inteiro. Deixa eles tirarem." : "Respeito o adversário, sempre. Mas hoje não deu para eles, e eu não vou pedir desculpas por isso.",
        "Teve olé? Eu nem ouvi direito. Estava ocupado jogando.",
        "Na semana, me provocaram nas redes. Respondi do único jeito que eu sei: dentro de campo.",
        again ? "Eles sabem o que acontece quando me encontram. Não foi a primeira vez, e eu trabalho para não ser a última." : "Agora a cidade é nossa por um tempo. Aproveita, torcedor, que você merece.",
        young ? "Eu cresci vendo esse clássico pela TV, com meu pai do lado. Hoje ele estava na arquibancada vendo o filho fazer festa." : "Já joguei muito clássico, mas tarde assim a gente guarda numa gaveta especial da memória.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: goleada ? "Pedi respeito ao adversário no intervalo. Os meninos respeitaram tanto que fizeram mais. Futebol é assim." : "Clássico não tem favorito, e mesmo assim vencemos os dois. Isso é mérito de um grupo que entendeu o tamanho do jogo." },
        { who: "Presidente {doOpp}", text: "Não é hora de caça às bruxas. Vamos avaliar tudo com calma, longe do calor do resultado. Peço à torcida que confie no trabalho." },
        { who: "Torcedor símbolo {doClub}", text: "Já vi muita coisa nessa arquibancada, mas esse baile vai para o quadro na parede da sala. Esse menino é nosso!" },
        { who: "Capitão {doOpp}", text: "Não tem explicação. A gente tem que pedir desculpas para a nossa torcida e trabalhar calado até o próximo clássico." },
      ],
      fans: {
        home: [
          mg >= 3 ? "PEDE MÚSICA {surname}!!! PEDE MÚSICA!!!" : "OLÉ, OLÉ, OLÉ, OLÉ!!! FREGUÊS!!!",
          "freguês é freguês, não adianta espernear",
          "chocolate quente pra torcida {doOpp} que o clima tá frio aí né kkkkk",
          "{surname} você é patrimônio dessa cidade",
          "amanhã vou trabalhar com a camisa e o print do placar no fundo de tela",
          "o olé tá ecoando até agora na minha cabeça",
          goleada ? "{score} e ainda foi pouco, perdemos gol feito" : "turno e returno, 100%, a cidade tem dono kkkkk",
          "alguém avisa o presidente deles que ainda dá tempo de pedir demissão",
          keeper ? "o {surname} teve tempo de tirar selfie com a torcida lá atrás kkkkk" : "{surname} deu aula de graça hoje, devia cobrar ingresso",
          "a nota oficial deles foi o melhor momento do dia kkkkkkkk 'serenidade'",
        ],
        away: [
          "não assisti, tava num casamento",
          "presidente FORA, diretoria FORA, todo mundo FORA",
          "o juiz deu tudo pra eles, vocês viram né",
          "{surname} só aparece contra a gente, quero ver contra time grande",
          "ano que vem a gente devolve, anota aí",
          "desliguei o celular, volto na quarta",
          both ? "perder um tudo bem, os dois é sacanagem" : "pior que nem dá pra reclamar, foi baile mesmo",
        ],
      },
      takes: {
        hype: [
          "Gente, isso não foi clássico, foi aula! {surname} jogou de terno, e o rival veio de chinelo!",
          goleada ? "{score} em clássico não é placar, é documento! Isso vai para a parede do clube!" : "Ganhar os dois turnos com {surname} decidindo é coisa de time que manda na cidade. E manda mesmo!",
          "Se eu sou torcedor {doClub}, eu durmo hoje com a camisa {shirt}. Com a camisa e com o pôster na parede!",
        ],
        corneta: [
          "Calma, gente. O rival está tão mal que qualquer time faria isso. Quero ver {surname} repetir numa final, com a taça em jogo.",
          goleada ? "Goleada contra time em crise é fácil. O mérito maior é do outro lado, que montou um elenco fraquíssimo." : "Ganhou os dois, tudo bem. Mas ganhou jogando bonito? Teve sufoco nas duas, e ninguém está falando disso.",
          keeper ? "Goleiro em goleada é figurante de luxo. Vai ganhar elogio por ter ficado olhando?" : "Daqui a pouco vão dar estátua para {surname} por causa de clássico. Calma, que a temporada não é só isso.",
        ],
        analysis: [
          keeper ? "O detalhe tático: {oClub} roubou a bola alto e matou o jogo cedo. Atrás, {surname} só precisou organizar a linha e ganhar o jogo aéreo." : "O detalhe tático: {oOpp} subiu a linha para pressionar e deixou um latifúndio nas costas. {surname} viveu nesse espaço o jogo inteiro.",
          tally ? `Números do confronto na temporada: ${tally} de {surname} contra {oOpp}. Isso é dono de clássico, não é sorte de uma tarde.` : "Números da temporada: {cleanText}. A goleada no clássico é consequência de uma defesa que funcionou o ano todo.",
          goleada ? "O psicológico pesou: depois do segundo gol, {oOpp} desistiu de marcar e passou a esperar o apito. Clássico se ganha na cabeça antes de se ganhar no placar." : "Tem um padrão nos dois jogos: {oClub} deixou o rival ter a bola e matou na transição. E quem acelera a transição é {surname}.",
        ],
      },
      poll: [
        { question: "{surname} já é o maior carrasco do rival na história recente?", yes: "É o carrasco", no: "Calma lá", yesShare: 67 },
        goleada
          ? { question: "O presidente {doOpp} deve cair depois do {score}?", yes: "Tem que cair", no: "Fica", yesShare: 74 }
          : { question: "{oOpp} já pode ser chamado de freguês?", yes: "Freguês", no: "Foi fase", yesShare: 72 },
        { question: goleada ? "Foi o maior baile do {derby} que você já viu?" : "Vencer os dois turnos vale mais que uma goleada?", yes: goleada ? "Foi" : "Vale mais", no: goleada ? "Já vi maior" : "Goleada é goleada", yesShare: goleada ? 58 : 54 },
      ],
      radio: [
        "É baile! É baile no {derby}, minha gente! Pode botar a música, que a festa é toda {doClub}!",
        "Olé! Olé! A torcida já canta, e {oOpp} corre atrás da bola como quem corre atrás do ônibus que já saiu!",
        "Freguês! Freguês de caderneta! Anota aí, ouvinte, que hoje teve chocolate com cobertura!",
        keeper ? "E lá atrás, {surname} encostado na trave! Goleiro de folga em clássico, coisa rara de se ver!" : both ? "Turno e returno, ouvinte! Turno e returno! O rival vai passar o ano inteiro sem poder abrir a boca!" : "Ele de novo! Sempre ele! O camisa {shirt} faz o que quer com a defesa {doOpp}!",
      ],
      chat: [
        goleada ? "ACORDA GRUPO, {score} NO RIVAL" : "ACORDA GRUPO, 100% NO CLÁSSICO KKKKK",
        "alguém tem o vídeo do olé completo?",
        "a nota oficial deles kkkkkkkkkk 'serenidade' kkkkkkkk",
        "meu chefe torce pra eles, amanhã vou chegar cedo só pra dar bom dia",
        "{surname} merece estátua",
        "estátua não, merece rua com o nome dele",
        "galera o presidente deles saiu pelos fundos, tem vídeo rodando",
        "quem apostou com cunhado aí? hora de cobrar",
        "zoeira liberada até o próximo clássico, aproveitem",
      ],
      notifications: [
        "Mãe: \"filho, a vizinha que torce pra eles fechou a janela kkkk\"",
        "Presidente {doClub}: \"Parabéns, craque. A cidade é nossa.\"",
        "+61 mil novos seguidores depois do {derby}",
        "Você foi marcado em 487 vídeos com o olé da torcida",
        keeper ? "Ex-companheiro: \"te pagaram pra ficar olhando? kkkk parabéns\"" : "Ex-companheiro: \"tá maluco, que baile foi esse\"",
      ],
      hashtags: ["Freguês", goleada ? "ChocolateNoRival" : "TurnoEReturno", "{clubAbbr}", "Baile{surname}", "ACidadeTemDono", mg >= 3 ? "PedeMúsica" : "OléNoRival"],
      tv: [
        goleada ? "No {derby}, deu {club}: {score} em cima {doOpp}, com {surname} no comando da festa. O rival já soltou nota oficial." : "{oClub} venceu os dois clássicos do ano contra {oOpp}, e {surname} foi o personagem principal das duas vitórias.",
        goleada ? "A goleada no {derby} abriu crise do outro lado: o presidente {doOpp} foi cobrado na saída do estádio e cancelou a entrevista." : "Do lado {doOpp}, a cobrança é pesada: um ano inteiro sem vencer o rival, e o presidente na berlinda.",
        goleada ? "Veja os lances e o olé que deixou {oOpp} em silêncio, e a provocação do camisa {shirt} na saída de campo." : "Relembre os dois clássicos do ano e a provocação do camisa {shirt} depois do returno.",
      ],
      cover: ["O dono do {derby}", goleada ? "{surname} e a tarde do chocolate" : "{surname} e o ano da freguesia", "A cidade tem dono: o ano de {surname} contra {oOpp}"],
    };
  },

  // ─────────────────────────────────────────── HAT-TRICK NO CLÁSSICO ───────────────────────────────────────────
  "derby-hat-trick": (c) => {
    const g = c.seed.n.matchGoals ?? c.match?.playerGoals ?? 3;
    const result = c.match?.won ? "won" : c.match?.draw ? "draw" : "lost";
    const won = result === "won";
    const pens = Boolean(c.vars.pens);
    const named = Boolean(c.seed.derby);
    const again = c.seed.repeat > 0;
    const pos = c.seed.player.position;
    const defender = pos === "ZAG" || pos === "LD" || pos === "LE";
    const vet = c.seed.player.age >= 34;
    const young = c.seed.player.age <= 21;
    const final = /final/i.test(c.match?.stage ?? "");

    return {
      kicker: [
        g === 3 ? "HAT-TRICK NO CLÁSSICO" : "PÔQUER NO CLÁSSICO",
        "A BOLA É DELE",
        won ? "TRÊS VEZES CARRASCO" : result === "draw" ? "EMPATE COM GOSTO AMARGO" : "HERÓI SEM VITÓRIA",
        again ? "O CARRASCO VOLTOU" : named ? "CLÁSSICO PARTICULAR" : "DIA DE CLÁSSICO",
      ],
      title: [
        "{surname} faz {golsExt:matchGoals} no {derby} e leva a bola do jogo para casa",
        g === 3 ? "Hat-trick no {derby}: {surname} castiga {oOpp} três vezes" : "Mais que hat-trick: {surname} faz {golsExt:matchGoals} {noOpp}",
        won ? "{club} {score} {opp}: o {derby} de {surname}, do primeiro ao último gol" : result === "draw" ? "{surname} faz {golsExt:matchGoals}, mas {oOpp} arranca o empate no {derby}" : "Nem {golsExt:matchGoals} de {surname} bastam: {oOpp} vence o {derby} maluco",
        "{ext:matchGoals} vezes {surname}: {oOpp} não tem resposta para o camisa {shirt}",
        "A bola do {derby} tem dono: {surname} marca {n:matchGoals} vezes no rival",
        defender ? "Zagueiro com {golsExt:matchGoals} em clássico: {surname} faz história no {derby}" : vet ? "Aos {age} anos, {surname} faz {golsExt:matchGoals} no {derby}" : young ? "Com {age} anos, {surname} faz {golsExt:matchGoals} e cala {oOpp}" : "{surname} enfileira {golsExt:matchGoals} e deixa {oOpp} de joelhos",
        won ? "{oOpp} sai do {derby} com a rede furada e o nome de {surname} na cabeça" : "Os gols foram dele; o resultado, não. {surname} marca {n:matchGoals} no {derby}",
        again ? "De novo ele! {surname} volta a fazer estrago no {derby}" : final ? "{golsExt:matchGoals} numa final contra o rival: {surname} entra para a história do {derby}" : "{surname} escreve o próprio nome na história do {derby}",
        won ? "Torcida {doOpp} vai sonhar com {surname} hoje, e não vai ser sonho bom" : "{surname} faz a parte dele e mais um pouco, mas o {derby} escapa",
      ],
      shout: won
        ? ["É TRÊS!", "A BOLA É DELE!", g === 3 ? "HAT-TRICK!" : "PÔQUER!", "CARRASCO!", "TRÊS VEZES NELES!", again ? "DE NOVO ELE!" : "PEDE MÚSICA!"]
        : ["A BOLA É DELE!", g === 3 ? "HAT-TRICK!" : "PÔQUER!", "FEZ A PARTE DELE", "SOZINHO NÃO DÁ", "ESTRAGO PELA METADE"],
      subtitle: [
        result === "won"
          ? (pens ? "O camisa {shirt} marcou {golsExt:matchGoals} no {score} do tempo normal, e {oClub} ainda levou a melhor na marca da cal: {pens}." : "{club} {score} {opp}: o camisa {shirt} marcou {golsExt:matchGoals} e virou, por uma noite, o dono da cidade.")
          : result === "draw" ? "O camisa {shirt} marcou {golsExt:matchGoals}, mas {oOpp} buscou o empate: {club} {score} {opp}." : "O camisa {shirt} marcou {golsExt:matchGoals}, mas nem isso evitou a derrota: {club} {score} {opp}.",
        won ? "Hat-trick em clássico é raro, e a tradição manda: a bola do jogo foi para casa debaixo do braço de {surname}, autografada pelos companheiros." : "A tradição manda levar a bola do jogo para casa depois de um hat-trick. {surname} levou, mas sem sorriso: ela vai para a estante com gosto amargo.",
        won ? "Do outro lado, a defesa {doOpp} vai passar a semana revendo o vídeo, lance por lance, sem entender o que aconteceu." : "Fazer {golsExt:matchGoals} e não vencer o clássico é o tipo de tarde que dói em dobro, e {surname} saiu de campo sem comemorar.",
        named ? "No {derby}, gol vale mais. {golsExt:matchGoals} no mesmo jogo valem uma vaga no folclore da cidade." : "Em clássico, gol vale mais. {golsExt:matchGoals} no mesmo jogo valem uma vaga no folclore da cidade.",
      ],
      lead: [
        won ? "Não era um jogo qualquer, e {player} tratou de lembrar isso a cada chute: {golsExt:matchGoals} no {derby}, a torcida rival indo embora mais cedo e {oOpp} de cabeça baixa." : "{player} fez {golsExt:matchGoals} no {derby}, coisa que pouca gente fez na história do clássico. E mesmo assim saiu de campo sem sorrir.",
        "Tem jogador que marca em clássico. E tem jogador que transforma o clássico em show particular. {surname}, com {golsExt:matchGoals} contra {oOpp}, entrou para o segundo grupo.",
        c.vars.minute ? "O último dos {golsExt:matchGoals} saiu {minute}, e a essa altura a arquibancada já cantava o nome de {surname} como se fosse o hino." : "Quando a bola entrou pela última vez, a arquibancada já cantava o nome de {surname} como se fosse o hino.",
        defender ? "Zagueiro não costuma ser o assunto do clássico. {player} foi: {golsExt:matchGoals} contra {oOpp}, coisa de centroavante, feita por quem deveria estar marcando um." : vet ? "Aos {age} anos, quando muita gente já pensa em pendurar as chuteiras, {player} pendurou {oOpp} na parede: {golsExt:matchGoals} no {derby}." : "{player} acordou no dia do {derby} com a sensação de que seria diferente. Foi: {golsExt:matchGoals} contra {oOpp} e uma noite sem dormir de tanta mensagem.",
      ],
      body: [
        "O primeiro foi aviso. O segundo foi provocação. O terceiro foi documento. {surname} marcou de todos os jeitos possíveis contra {oOpp} e deixou a defesa rival sem saber se marcava em cima ou se rezava.",
        g >= 4 ? "E não parou no terceiro. Com {golsExt:matchGoals}, {surname} saiu do grupo dos que fazem hat-trick em clássico e entrou num clube ainda menor, o dos que fazem a torcida rival pedir para o jogo acabar." : "Com o terceiro, veio a cena que ficou: {surname} pegou a bola no fundo da rede, colocou debaixo da camisa e mandou beijo para a arquibancada rival. A bola do jogo já tinha dono.",
        won ? (pens ? "O jogo foi decidido na marca da cal, e {oClub} venceu por {pens}. Mas ninguém na cidade lembra das cobranças. Todo mundo lembra dos gols de {surname}." : "O placar final, {club} {score} {opp}, conta só parte da história. A outra parte está no vestiário, onde os companheiros fizeram fila para assinar a bola de {surname}.")
          : result === "draw" ? "O drama é que não bastou. {oOpp} reagiu no fim e arrancou o empate em {score}, e o hat-trick virou aquele tipo de recordação agridoce que o jogador guarda, mas não gosta de rever." : "O drama é que não bastou. {oOpp} fez mais, e o placar final ({club} {score} {opp}) transformou uma tarde histórica num desabafo no vestiário: \"Fiz minha parte. Hoje não foi suficiente.\"",
        "Na arquibancada rival, o silêncio depois de cada gol foi a melhor trilha sonora para a torcida {doClub}. No terceiro, teve torcedor {doOpp} indo embora antes de o jogo recomeçar.",
        "Nas redes, o vídeo dos gols virou febre em minutos. A torcida {doClub} editou os lances com trilha de filme de ação; a torcida {doOpp} respondeu com o silêncio de quem sabe que não tem o que dizer.",
        "{surname} fechou a temporada com {goalsText}, {assistsText} e nota média {rating}. Nenhum desses números, porém, vai ser lembrado como os {golsExt:matchGoals} daquele {derby}.",
        named ? "O {derby} já teve muito herói, muito vilão e muita história de bar. Agora tem mais uma, com o nome de {surname} e uma bola autografada em cima da estante." : "Clássico de cidade é feito de história de bar. Agora tem mais uma, com o nome de {surname} e uma bola autografada em cima da estante.",
      ],
      quote: [
        "Eu pedi a bola para o juiz no fim. Vai ficar na sala lá de casa, do lado das fotos da família.",
        won ? "Sonhei com isso a semana inteira. Quando acordei, fui lá e fiz. Às vezes o futebol deixa." : "Fiz {golsExt:matchGoals} e não estou feliz. Clássico é para ganhar, e hoje a gente não ganhou.",
        "Depois do segundo, olhei para a arquibancada deles e entendi que eles já sabiam que vinha mais um.",
        "Os gols são meus, mas a bola vai ter a assinatura de todo mundo. Ninguém faz isso sozinho.",
        again ? "Contra eles eu me sinto em casa. Não sei explicar, mas é assim desde a primeira vez." : "Desde criança eu imaginava marcar num clássico. Nunca imaginei {ext:matchGoals} vezes no mesmo jogo.",
        "Recebi mensagem de gente que eu nem conhecia. Até torcedor deles mandou parabéns, escondido.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: won ? "Eu já vi muito jogador bom. Jogador que faz isso em clássico, com essa pressão, eu conto nos dedos." : "O resultado dói, mas o que ele fez hoje é de outro nível. Vou cobrar o resto do time, não ele." },
        { who: "Pai de {first}", text: "Quando ele era pequeno, chorava quando perdia o clássico na rua. Hoje eu chorei por ele. De alegria." },
        { who: "Goleiro {doOpp}", text: "Ele estava num dia daqueles. Cada chute achava um canto. A gente tem que reconhecer e trabalhar." },
        { who: "Comentarista", text: "Hat-trick em clássico é a prova mais difícil do futebol. Ele passou, e passou com nota alta." },
      ],
      fans: {
        home: [
          "{n:matchGoals} GOLS NO RIVAL. {n:matchGoals}. TÔ PASSANDO MAL",
          "a defesa deles tá procurando o {surname} até agora",
          "{surname} pai, {surname} rei, {surname} dono da cidade",
          "torcida deles foi embora no terceiro, vi com esses olhos",
          "o goleiro deles buscou a bola no fundo da rede mais vezes do que tocou nela kkkkk",
          won ? "zagueiro deles vai ter pesadelo com o camisa {shirt}" : "fez {golsExt:matchGoals} e o resto do time não ajudou, revoltante",
          "melhor jogador desse clássico em muito tempo, nem discute",
          "printa e guarda: o dia em que {surname} fez o rival chorar",
          "já botei a camisa {shirt} no carrinho do site",
          again ? "contra eles o {surname} é outro jogador, não tem explicação" : "eu vi isso ao vivo e meus netos vão ouvir essa história",
        ],
        away: [
          "nossa defesa é uma piada, três gols do mesmo cara",
          "não quero ver resumo, não quero ver nada",
          "um dia inspirado, acontece. ano que vem ele some",
          "quem marcava ele? alguém marcava ele?",
          won ? "desliguei a TV no segundo, fiz bem" : "ele fez três e mesmo assim não ganharam kkkkk chupa",
          "técnico nosso tinha que ter colocado alguém colado nele",
          "respeito, mas odeio",
        ],
      },
      takes: {
        hype: [
          "Hat-trick em clássico, gente! Isso não é gol, é patrimônio histórico da cidade! Tombem esse jogo!",
          "Eu já vi muita coisa nesse {derby}, mas um jogador fazer {golsExt:matchGoals} com essa naturalidade, como se fosse treino? Isso é craque!",
          "{surname} jogou com o rival na mão. Pegou, apertou, soltou quando quis. Atuação de gente grande!",
        ],
        corneta: [
          won ? "Ah, a defesa {doOpp} também ajudou muito, né? Com aquela zaga, até eu fazia dois." : "Fez {golsExt:matchGoals} e perdeu, quer dizer, não perdeu sozinho, mas também não ganhou. Clássico é resultado, gente!",
          "Agora vai virar o maior jogador da história do clube por causa de uma tarde. Calma. Vamos ver o resto do ano.",
          final ? "Bonito, mas final se ganha com time, não com um jogador só. Ele fez a parte dele; o resto foi o rival que entregou." : "Bonito, bonito. Mas eu quero ver fazer isso numa final. Hat-trick em rodada de campeonato, com todo respeito, é outra coisa.",
        ],
        analysis: [
          "Repara nos gols: {surname} atacou o espaço entre o zagueiro e o lateral rival o jogo inteiro. {oOpp} demorou demais para corrigir, e pagou caro.",
          "O dado da temporada: {goalsText} e nota média {rating}. O hat-trick não caiu do céu; é a confirmação de um ano de alto nível.",
          won ? "Taticamente, o primeiro gol mudou tudo: {oOpp} teve de se abrir, e {surname} ganhou espaço para correr. Quem dá espaço para ele, perde." : "O curioso é que {oClub} dependeu demais dele. Quando {surname} não estava na jogada, o time não criava, e isso custou o resultado.",
        ],
      },
      poll: [
        { question: "Foi a maior atuação individual da história recente do {derby}?", yes: "Foi", no: "Já teve maior", yesShare: 62 },
        { question: "A bola do jogo deveria ir para o museu do clube?", yes: "Museu já", no: "É dele", yesShare: 47 },
        won ? { question: "{surname} já é ídolo da torcida {doClub}?", yes: "Ídolo", no: "Ainda falta", yesShare: 76 } : { question: "Faltou time para acompanhar {surname} no clássico?", yes: "Faltou time", no: "Faltou ele", yesShare: 81 },
      ],
      radio: [
        "É dele! De novo dele! O camisa {shirt} está fazendo o que quer com a defesa {doOpp}!",
        "Pode pedir a bola, garoto, que hoje a bola é sua! Hat-trick no {derby}!",
        "Olha a torcida rival indo embora, ouvinte! Não aguentaram ver mais um!",
        won ? "Toca a música, que hoje a festa é {doClub}! E o nome da festa é {surname}!" : "Fez a parte dele, ouvinte! Fez a parte dele e mais um pouco! Mas o placar, ah, o placar...",
      ],
      chat: [
        "GENTEEEE {surname} FEZ {n:matchGoals} NO RIVAL",
        "eu tava no banheiro no segundo, perdi, alguém manda o vídeo",
        "a bola é dele!!! a bola é dele!!!",
        won ? "já pedi folga amanhã, não tenho condição de trabalhar" : "fez três e o time entregou, não acredito",
        "alguém viu a cara do goleiro deles? kkkkkkk",
        "esse menino tem que renovar até 2050",
        "meu tio que torce pra eles saiu do grupo da família",
        "vou fazer quadro com a foto dele segurando a bola",
        "{surname} rei do clássico, não tem pra ninguém",
      ],
      notifications: [
        "Mãe: \"filho, tô rouca de tanto gritar, te amo\"",
        "Ex-técnico da base: \"eu sempre disse que você era de clássico\"",
        "+74 mil novos seguidores desde o terceiro gol",
        "Você foi marcado em 612 vídeos com os gols do {derby}",
        "Empresário: \"o telefone não para. Depois a gente conversa com calma\"",
      ],
      hashtags: ["HatTrickNoClássico", "ABolaÉDele", "{clubAbbr}", "{surname}", "Carrasco", "PedeMúsica"],
      tv: [
        won ? "Que tarde de {surname}! {golsExt:matchGoals} no {derby} e vitória {doClub} por {score}. Veja os gols." : "{surname} fez {golsExt:matchGoals} no {derby}, mas não foi suficiente: {club} {score} {opp}. Veja os lances.",
        "A tradição foi cumprida: depois do hat-trick no clássico, {surname} levou a bola do jogo para casa.",
        "O camisa {shirt} {doClub} virou o assunto da cidade. A gente mostra os gols e a reação das duas torcidas.",
      ],
      cover: ["Três vezes {surname}", "A bola é dele: a tarde em que {surname} parou o {derby}", "{surname}, o pesadelo {doOpp}"],
    };
  },

  // ─────────────────────────────────────────── FINAL CONTRA O RIVAL ───────────────────────────────────────────
  "derby-final": (c) => {
    const won = (c.seed.n.won ?? (c.match?.won ? 1 : 0)) === 1;
    const pens = Boolean(c.vars.pens);
    const extra = c.match?.decision === "extra-time";
    const keeper = c.seed.player.position === "GOL";
    const mg = c.match?.playerGoals ?? 0;
    const ma = c.match?.playerAssists ?? 0;
    const named = Boolean(c.seed.derby);
    const vet = c.seed.player.age >= 34;
    const young = c.seed.player.age <= 21;
    const decided = pens ? "nos pênaltis" : extra ? "na prorrogação" : "no tempo normal";
    const part = mg >= 2 ? "fez {matchGoalsExt}" : mg === 1 ? "marcou" : ma > 0 ? "deu {matchAssists}" : keeper ? "fechou o gol" : "comandou o time";

    if (won) {
      return {
        kicker: ["A FINAL DA CIDADE", "PARA OS NETOS", "TAÇA EM CIMA DO RIVAL", pens ? "GLÓRIA NOS PÊNALTIS" : "GLÓRIA ETERNA"],
        title: [
          "{oClub} vence {oOpp} na final, e {surname} entra para a história do {derby}",
          "A taça é {doClub}, a cidade também: {surname} decide a final contra {oOpp}",
          mg >= 2 ? "{surname} faz {matchGoalsExt} na final e entrega a taça em cima do rival" : mg === 1 ? "Gol de {surname}, taça {doClub}, rival no chão" : keeper ? "{surname} fecha o gol na final e a taça fica {noClub}" : "{surname} rege a final, e {oClub} levanta a taça em cima {doOpp}",
          pens ? "Glória na marca da cal: {oClub} bate {oOpp} por {pens}" : "{club} {score} {opp}: a final que a cidade vai contar para os netos",
          "Campeão em cima do rival: o título {daComp} tem o nome de {surname}",
          "Não tem título mais doce: {oClub} vence o {derby} que valia taça",
          "{oOpp} assiste à festa: {surname} levanta a taça no {derby} decisivo",
          vet ? "Aos {age} anos, {surname} ganha a final que esperou a vida inteira" : young ? "Aos {age} anos, {surname} ganha a final contra o rival e vira lenda" : "Final contra o rival, taça na mão: o dia mais feliz de {surname}",
          named ? "O {derby} mais importante em anos tem dono: {surname}" : "O clássico mais importante em anos tem dono: {surname}",
        ],
        shout: ["É CAMPEÃO!", "A TAÇA É NOSSA!", "CHORA, RIVAL!", pens ? "NOS PÊNALTIS!" : "TAÇA NA CARA!", "PARA OS NETOS!", "A CIDADE É NOSSA!"],
        subtitle: [
          pens ? `Na final {daComp}, {oClub} venceu {oOpp} por {pens}, depois do {score} no tempo normal, e {surname} ${part}.` : `Na final {daComp}, {oClub} venceu {oOpp} por {score}, e {surname} ${part}.`,
          "Ganhar uma final já é enorme. Ganhar uma final contra o maior rival, com a cidade dividida na arquibancada, é coisa que só acontece algumas vezes numa vida.",
          pens ? "Depois de um jogo tenso e de uma disputa de pênaltis de roer as unhas, a festa foi {doClub}, e o silêncio foi {doOpp}." : extra ? "Foi preciso prorrogação, mas no fim a festa foi {doClub}, e o silêncio foi {doOpp}." : "No apito final, a festa foi {doClub}, e o silêncio foi {doOpp}.",
          "A taça {daComp} vai para a sala de troféus. A imagem de levantá-la em cima do rival vai direto para a memória da torcida {doClub}, e de lá não sai mais.",
          "Por décadas, essa final vai ser a resposta definitiva em qualquer discussão de bar entre as duas torcidas.",
        ],
        lead: [
          "Existem títulos, e existem títulos ganhos em cima do rival. {oClub} conquistou o segundo tipo: venceu {oOpp} na final {daComp}, e {player} viveu a noite mais importante da carreira.",
          "A cidade parou. Metade dela chorou de alegria, a outra metade desligou a TV. {oClub} é campeão {daComp} em cima {doOpp}, e {surname} esteve no centro de tudo.",
          pens ? "A final foi para a marca da cal, e o coração da cidade foi junto. Terminou {pens}: {oClub} campeão em cima do rival, e {player} chorando abraçado aos companheiros." : "{club} {score} {opp}. O placar vai para os livros, mas a lembrança vai para outro lugar: a mesa de jantar, onde avós vão contar aos netos como {player} decidiu a final contra o rival.",
          vet ? "Aos {age} anos, {player} já tinha visto quase tudo no futebol. Faltava ganhar uma final contra o rival. Não falta mais." : "Tem final que vale uma taça. A de {season} valeu uma cidade: {oClub} bateu {oOpp}, e {player} virou personagem eterno do {derby}.",
          mg >= 2 ? "{player} fez {matchGoalsExt} na final contra {oOpp}, e a cidade inteira já sabe de cor a escalação daquela noite."
            : mg === 1 ? "Um gol numa final contra o rival vale mais do que muita temporada inteira. {player} fez o dele, {oClub} é campeão {daComp}, e a rede {doOpp} ainda balança."
              : keeper ? "{player} segurou o rival quando a final apertou, e {oOpp} saiu da decisão sem encontrar o caminho da taça."
                : `{player} não precisou de gol para virar herói: comandou o time na final contra {oOpp}, e {oClub} é campeão {daComp}, decidido ${decided}.`,
        ],
        body: [
          mg >= 2 ? `{surname} fez {matchGoalsExt} na decisão. ${c.vars.minute ? "O último saiu {minute}, e a essa altura" : "Com o último,"} a arquibancada já cantava que era campeã.`
            : mg === 1 ? `O gol de {surname} ${c.vars.minute ? "saiu {minute} e" : ""} mudou o jogo. Daquele momento em diante, a final ficou com cara de festa {doClub}.`
              : ma > 0 ? "{surname} não marcou, mas a final passou pelos pés dele: {matchAssists} e o controle de um jogo que tinha tudo para ser nervoso. Foi o cérebro da conquista."
                : keeper ? "{surname} foi o dono da área na final. Cada bola alçada era dele, cada chute rival parava nas mãos dele. Num jogo desse tamanho, goleiro seguro vale título."
                  : "{surname} foi a peça que segurou o time nos momentos de pressão. Não apareceu no placar, mas apareceu em todas as conversas de vestiário depois da festa.",
          pens ? "A disputa na marca da cal foi um capítulo à parte. A cada cobrança, metade do estádio fechava os olhos. Depois do {pens}, a metade {doClub} abriu os olhos para comemorar." : extra ? "A prorrogação foi uma tortura para as duas torcidas. Mas, quando o jogo esticou, {oClub} teve mais perna, mais cabeça e mais {surname}." : "{oOpp} até tentou reagir, mas {oClub} administrou a vantagem com a calma de quem sabia que aquela noite era dele.",
          "No apito final, os jogadores {doClub} correram para a arquibancada. {surname} subiu no alambrado, beijou o escudo e apontou para o setor da torcida rival, que já estava vazio.",
          "Do outro lado, o vestiário {doOpp} ficou em silêncio por longos minutos. O técnico rival saiu sem falar com a imprensa, e o presidente rival mandou um comunicado curto parabenizando o adversário \"pela conquista\". Doeu escrever.",
          "Na cidade, a festa entrou pela madrugada. Buzinaço, gente na rua, bandeira pendurada em janela de prédio. E, em cada esquina, alguém repetindo a mesma frase: \"Ganhamos deles. Na final.\"",
          named ? "O {derby} tem décadas de história, mas poucas páginas como essa. Final contra o rival é aquela que separa os jogadores que passaram pelo clube dos que ficaram para sempre." : "O clássico tem décadas de história, mas poucas páginas como essa. Final contra o rival é aquela que separa os jogadores que passaram pelo clube dos que ficaram para sempre.",
          "{surname} fecha a temporada com {goalsText}, {assistsText} e nota média {rating}. A estatística que importa, porém, cabe numa palavra: campeão. Em cima deles.",
        ],
        quote: [
          "Eu sonhei com essa final a vida inteira. Contra eles, valendo taça. Não tem como ser maior que isso.",
          "Pode ganhar o que for na carreira, essa aqui vai ser sempre a mais especial.",
          "Vou guardar a camisa dessa final do jeito que está, com suor e tudo. Não lava nunca mais.",
          pens ? "Nos pênaltis eu não conseguia nem olhar. Quando acabou, eu só lembro de correr e de ninguém me segurar." : "Quando o juiz apitou, eu olhei para a arquibancada deles. Não tinha mais ninguém. Aí eu entendi o que a gente tinha feito.",
          "Essa taça é da torcida. Ela aguentou provocação o ano inteiro. Agora é a vez dela.",
          young ? "Tenho {age} anos e já ganhei uma final contra o rival. Eu nem sei direito o que isso significa ainda." : "Já ganhei outras coisas, mas ganhar deles numa final é diferente. Isso fica na pele.",
        ],
        voices: [
          { who: "Técnico {doClub}", text: "Final contra o rival não se joga só com a perna. Esse grupo jogou com a cabeça e com o coração. E ele foi o nosso maestro." },
          { who: "Presidente {doClub}", text: "É um dia histórico. Vamos colocar a foto dessa taça na entrada do clube, para todo mundo lembrar onde ela foi conquistada." },
          { who: "Avó de {first}", text: "Eu vi o meu neto levantar a taça na TV e chorei igual criança. Ele sempre disse que ia ganhar deles." },
          { who: "Capitão {doOpp}", text: "Final é assim, um ganha e outro perde. Hoje perdemos para eles, e isso dói mais do que qualquer outra coisa." },
        ],
        fans: {
          home: [
            "CAMPEÃO EM CIMA DELES!!! EM CIMA DELES!!!",
            "minha avó ligou chorando, esperou a vida inteira por isso",
            "a cidade é nossa e a taça também",
            "{surname} você tem lugar garantido no céu e no museu do clube",
            "não tem título mais gostoso que esse, desculpa",
            pens ? "eu não respirei nos pênaltis, alguém me confirma que ganhamos" : "nunca abracei tanto desconhecido na vida",
            "a torcida deles saiu antes da taça subir, que coisa feia kkkkk",
            "{season}: o ano em que ganhamos deles na final",
            "já tô procurando onde fazer a tatuagem da taça",
            "quero ver abrir a boca agora, quero ver",
          ],
          away: [
            "pior dia da minha vida como torcedor",
            "não falo com ninguém até o ano que vem",
            "perder final pra eles é castigo",
            "a diretoria tem que responder por isso",
            pens ? "pênalti é loteria, só isso" : "o juiz decidiu, todo mundo viu",
            "vou ter que ouvir isso pro resto da vida, que ódio",
            "parabéns pra eles. mentira, não dou parabéns nenhum",
          ],
        },
        takes: {
          hype: [
            "Final contra o rival, taça na mão! Não tem conquista maior para uma torcida! Isso é para a eternidade!",
            "{surname} entrou para a galeria dos imortais do clube hoje! Não tem discussão!",
            pens ? "Que final! Que pênaltis! Que coração dessa torcida! Futebol é isso, gente!" : "Esse time jogou a final como se já soubesse o resultado. Personalidade de campeão!",
          ],
          corneta: [
            "Ganhou, parabéns. Mas o rival estava tão desfalcado que eu esperava um placar maior.",
            pens ? "Ganhar nos pênaltis é ótimo, mas não vamos fingir que foi um passeio. Foi sofrido, e o time quase entregou." : "Não vamos exagerar no herói da final. Teve gente que trabalhou mais e vai sair na foto menor.",
            "Taça em cima do rival é lindo, mas o planejamento do clube segue uma bagunça. A festa não pode esconder isso.",
          ],
          analysis: [
            "A final foi decidida no meio-campo. {oClub} ganhou a segunda bola, e quando ganha a segunda bola, {surname} recebe de frente. Aí acabou.",
            "O número que explica: {surname} fecha o ano com nota média {rating}. É regularidade de quem chega pronto nos jogos grandes.",
            pens ? "Nos pênaltis, preparação conta. A comissão {doClub} estudou cada cobrador rival, e isso apareceu na disputa." : "O ponto-chave foi o primeiro gol. {oOpp} teve que se abrir, e um time aberto contra {oClub} é um convite para a goleada.",
          ],
        },
        poll: [
          { question: "Foi o título mais importante da história recente {doClub}?", yes: "Foi", no: "Já teve maior", yesShare: 79 },
          { question: "{surname} já é ídolo eterno da torcida?", yes: "Eterno", no: "Ainda não", yesShare: 73 },
          { question: "Final contra o rival vale mais que título de liga?", yes: "Vale mais", no: "Liga é liga", yesShare: 61 },
        ],
        radio: [
          "Acabou! Acabou! É campeão! Campeão em cima do maior rival! Pode chorar, torcedor, que hoje é permitido!",
          pens ? "Bateu, é gol! É campeão nos pênaltis! A cidade explode, ouvinte!" : "Apita o árbitro! Não tem mais jogo! A taça é {doClub}!",
          "Olha a festa! Olha a festa! E a torcida rival já foi para casa faz tempo!",
          "Esse jogo vai passar de pai para filho, ouvinte! Esse é o jogo que vai para o livro!",
        ],
        chat: [
          "CAMPEÃOOOOOOOOO",
          "EM CIMA DELES MEU DEUS",
          "alguém tá na rua? onde é a festa?",
          "eu tô chorando no banheiro do bar",
          "vou mandar print pro meu cunhado todo dia até o ano que vem",
          "{surname} imortal, sem discussão",
          "quem tiver foto da taça subindo manda aqui",
          pens ? "meu coração não aguenta mais pênalti, juro" : "o apito final foi a coisa mais linda que eu já ouvi",
          "dia de feriado na cidade, ninguém trabalha amanhã",
        ],
        notifications: [
          "Mãe: \"meu filho é campeão em cima deles, não acredito\"",
          "Presidente {doClub}: \"Você está na história. Obrigado.\"",
          "+120 mil novos seguidores desde o apito final",
          "Você foi marcado em 1.204 fotos com a taça",
          "Ex-companheiro da base: \"lembra quando a gente sonhava com isso? você fez\"",
        ],
        hashtags: ["ÉCampeão", "TaçaEmCimaDoRival", "{clubAbbr}", "{surname}Eterno", "FinalDaCidade", "ParaOsNetos"],
        tv: [
          "É campeão! {oClub} vence {oOpp} na final {daComp}, e {surname} vira herói da cidade.",
          pens ? "Final decidida na marca da cal: {oClub} bate o rival por {pens} e levanta a taça {daComp}." : "{club} {score} {opp} na final: veja os lances e a festa que tomou conta da cidade.",
          "A taça ficou com {oClub}, a dor ficou com {oOpp}. A gente mostra a reação das duas torcidas depois do {derby} decisivo.",
        ],
        cover: ["Campeão em cima do rival", "{surname} e a final que a cidade nunca vai esquecer", "A noite eterna {doClub}"],
      };
    }

    // perdeu a final para o rival
    return {
      kicker: ["A FINAL DA CIDADE", "DOR QUE NÃO PASSA", "O RIVAL LEVOU", pens ? "PERDEU NOS PÊNALTIS" : "NOITE AMARGA"],
      title: [
        "{oOpp} vence a final, e a taça fica com o rival: a noite amarga de {surname}",
        pens ? "Na marca da cal, a dor: {oClub} perde a final para {oOpp}" : "{club} {score} {opp}: a final que a torcida vai querer esquecer",
        mg > 0 ? "{surname} marca, mas {oOpp} leva a taça no {derby} decisivo" : "{surname} não consegue evitar: {oOpp} é campeão em cima {doClub}",
        "Pior que perder final é perder para o rival: {oClub} sai sem a taça",
        "{oOpp} faz a festa, e {surname} chora no gramado",
        "A taça {daComp} vai para o lado errado da cidade",
        named ? "O {derby} que valia taça foi do rival, e {surname} carrega a dor" : "O clássico que valia taça foi do rival, e {surname} carrega a dor",
        vet ? "Aos {age} anos, {surname} vê escapar a final contra o rival" : "Final perdida para o rival: {surname} promete volta por cima",
        "Silêncio na metade da cidade: {oClub} perde a decisão para {oOpp}",
      ],
      shout: ["NOITE AMARGA", "DOEU!", "A TAÇA FOI PRA LÁ", pens ? "PERDEU NOS PÊNALTIS" : "SILÊNCIO", "O RIVAL LEVOU", "LÁGRIMAS"],
      subtitle: [
        `Na final {daComp}, {oClub} perdeu para {oOpp} ${pens ? "nos pênaltis, depois do {score} no tempo normal" : "por {score}"}, e a torcida vai ter de conviver com a provocação por muito tempo.`,
        mg > 0 ? "{surname} até marcou e fez o que pôde, mas não foi o suficiente para segurar a taça do lado de cá." : "{surname} tentou, correu, cobrou os companheiros, mas não conseguiu mudar a história da noite.",
        "Perder uma final já dói. Perder para o rival, com a cidade dividida na arquibancada, é a dor que o torcedor carrega por anos.",
        pens ? "A decisão foi para os pênaltis, e a sorte escolheu o outro lado. A volta para casa foi a mais longa do ano." : "O apito final foi o começo de uma longa semana para a torcida {doClub}.",
        "No vestiário, ninguém falou. Na rua, a torcida rival não parou de falar.",
      ],
      lead: [
        "Existem derrotas, e existem derrotas em final contra o rival. {oClub} viveu a segunda: perdeu a decisão {daComp} para {oOpp}, e {player} saiu de campo com o olhar perdido.",
        "A cidade parou. Metade dela soltou foguete, a outra metade desligou a TV. {oOpp} é campeão {daComp} em cima {doClub}, e {surname} vai ter de conviver com essa noite.",
        pens ? "A final foi para a marca da cal, e o coração da cidade foi junto. Quando a última cobrança terminou, {player} estava ajoelhado no gramado, enquanto o rival corria para a festa." : "{club} {score} {opp}. O placar vai para os livros, e a torcida {doClub} vai fingir por muito tempo que esse livro não existe.",
        mg > 0 ? "{player} fez a parte dele na final: {matchGoals} e muita entrega. Não bastou. A taça ficou com {oOpp}, e a dor ficou com quem jogou." : "{player} correu como nunca e não conseguiu mudar o rumo da final. A taça ficou com {oOpp}, e a dor ficou com ele.",
      ],
      body: [
        mg > 0 ? `{surname} ainda ${mg >= 2 ? `fez {matchGoalsExt} na decisão${c.vars.minute ? ", o último {minute}" : ""}` : `marcou na decisão${c.vars.minute ? " {minute}" : ""}`}, e por um momento parecia que a noite seria dele. Não foi. {oOpp} respondeu, e o futebol mostrou o lado mais cruel.` : ma > 0 ? "{surname} até criou, deu {matchAssists} e tentou puxar o time. Mas, numa final contra o rival, só o placar conta, e o placar foi do outro lado." : "{surname} correu, pediu a bola, tentou de todos os jeitos. Mas a final foi travada, nervosa, e quem saiu sorrindo foi o rival.",
        pens ? "A disputa de pênaltis foi cruel. A cada cobrança, a torcida {doClub} acreditava um pouco mais, até o momento em que deixou de acreditar. Do outro lado, a explosão." : extra ? "A prorrogação foi uma tortura. {oClub} teve chances de virar a história, mas a final escolheu o lado errado da cidade." : "{oClub} pressionou no fim, rondou a área, teve chance de mudar a história. A bola não entrou, e o apito final soou como sentença.",
        "No apito, os jogadores {doOpp} correram para provocar a torcida {doClub}. {surname} ficou parado no meio do campo, com as mãos na cabeça, antes de ser consolado pelos companheiros.",
        "O vestiário {doClub} ficou em silêncio. O técnico falou pouco na coletiva, e o presidente cancelou a entrevista. Nas redes, a torcida pediu cabeças.",
        "Na cidade, a semana vai ser longa. Buzinaço do lado de lá, janela fechada do lado de cá. E, em cada esquina, o torcedor rival repetindo a frase que mais dói: \"Ganhamos de vocês. Na final.\"",
        named ? "O {derby} tem décadas de história, e essa final vai entrar nela, do jeito que a torcida {doClub} menos queria. Mas o futebol tem revanche, e {surname} já sabe disso." : "O clássico tem décadas de história, e essa final vai entrar nela, do jeito que a torcida {doClub} menos queria. Mas o futebol tem revanche, e {surname} já sabe disso.",
        "{surname} fecha a temporada com {goalsText}, {assistsText} e nota média {rating}. Números bons, que hoje parecem pequenos diante de uma taça perdida para o rival.",
      ],
      quote: [
        "Dói demais. Perder final já é difícil, perder para eles é pior. Mas vou levantar a cabeça.",
        "Peço desculpas à nossa torcida. Ela merecia essa taça mais do que ninguém.",
        "Vou guardar essa dor e usar como combustível. Eles vão ver a gente de novo.",
        pens ? "Pênalti é cruel. Não tem como explicar uma derrota assim. Só dá para sentir." : "A gente teve chance, não aproveitou, e eles aproveitaram. Final é isso.",
        "Não vou dormir hoje. Vou passar a noite revendo cada lance. Mas amanhã eu levanto.",
        young ? "Tenho {age} anos e vou ter outras finais. Prometo que a próxima contra eles vai ser diferente." : "Já ganhei e já perdi muita coisa na carreira. Essa vai demorar para sair da cabeça.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Não é momento de apontar culpados. O grupo deu tudo. Hoje o futebol não sorriu para a gente." },
        { who: "Pai de {first}", text: "Ele me ligou do vestiário e não conseguia falar. Eu disse que tenho orgulho dele. Hoje e sempre." },
        { who: "Torcedor símbolo {doClub}", text: "Vou sofrer a semana inteira, mas não abandono. Ano que vem tem mais, e esse menino vai dar a volta por cima." },
        { who: "Capitão {doOpp}", text: "Respeito muito eles e respeito o {surname}. Mas hoje a festa é nossa, e a gente vai aproveitar." },
      ],
      fans: {
        home: [
          "não quero falar com ninguém hoje",
          "perder final pra eles é a pior coisa do mundo",
          "{surname} fez o que pôde, o resto do time não acompanhou",
          "ano que vem a gente devolve, guardem esse print",
          "vou ficar fora das redes uma semana",
          pens ? "pênalti é loteria, perdemos na loteria, só isso" : "o juiz pesou a mão, mas também jogamos mal",
          "diretoria tem que se explicar, não dá pra perder final assim",
          "mesmo assim eu amo esse time, que dor",
          "{surname} não tem culpa, cobrem os outros",
        ],
        away: [
          "CAMPEÃO EM CIMA DELES KKKKKKKKK",
          "chora mais, chora mais",
          "a cidade é nossa e a taça também",
          "{surname} vai sonhar com essa final o resto da vida",
          "vou mandar print pra cada um dos meus colegas de trabalho",
          "freguês até em final, que coisa",
          "levanta a cabeça que dá pra ver a taça daqui kkkkk",
        ],
      },
      takes: {
        hype: [
          "O {surname} foi o único que jogou essa final como se fosse a última da vida. Não dá para culpar ele!",
          "Perdeu, mas perdeu de pé! Esse time vai voltar mais forte, e o {surname} vai liderar essa volta!",
          "Tem jogador que some na final, e tem jogador que aparece. Ele apareceu. O resultado é outra conversa.",
        ],
        corneta: [
          "Final contra o rival não se perde! Não se perde! Alguém tem que ser responsabilizado por isso!",
          mg > 0 ? "Fez gol, legal. Mas craque de verdade decide final. Ele não decidiu." : "Cadê o craque na hora que precisava? Final é para quem decide, e ele não decidiu.",
          "Esse time é bom para ganhar jogo de rodada. Na hora da final, contra o rival, tremeu de novo.",
        ],
        analysis: [
          "O jogo foi decidido no meio-campo: {oOpp} ganhou a segunda bola, e {oClub} passou a correr atrás. Assim, fica difícil para {surname} receber de frente.",
          pens ? "Nos pênaltis, o detalhe: o rival estudou melhor os nossos cobradores. É isso que separa o campeão do vice nessas noites." : "O dado que pesou: {oClub} finalizou mais e acertou menos. Em final, eficiência vale mais que volume.",
          "{surname} fecha o ano com nota média {rating}. Não é a temporada que se perde; é uma noite. Mas é a noite que a torcida mais lembra.",
        ],
      },
      poll: [
        { question: "A torcida deve perdoar o time pela final perdida para o rival?", yes: "Perdoa", no: "Não perdoa", yesShare: 44 },
        { question: "{surname} tem culpa pela derrota na final?", yes: "Tem", no: "Não tem", yesShare: 23 },
        { question: "{oClub} vai se vingar na próxima decisão contra {oOpp}?", yes: "Vai", no: "Freguês", yesShare: 61 },
      ],
      radio: [
        "Acabou. Acabou, ouvinte. A taça vai para o outro lado da cidade, e o silêncio toma conta da nossa torcida.",
        pens ? "Bateu, e o goleiro pegou! É deles! É deles, ouvinte, nos pênaltis!" : "Apita o árbitro. Não tem mais jogo. A final é {doOpp}.",
        "Olha o {surname} ajoelhado no gramado. Não tem palavra que console agora, ouvinte.",
        "O futebol é cruel, minha gente. Mas o futebol dá revanche. Guarda essa dor, torcedor.",
      ],
      chat: [
        "não acredito",
        "alguém fala alguma coisa, tô em choque",
        "vou sair desse grupo por uma semana",
        "meu cunhado já mandou 14 figurinhas, vou bloquear",
        "{surname} jogou muito, não foi culpa dele",
        "a culpa é da diretoria que não reforçou o time",
        pens ? "pênalti de novo, nosso carma" : "o juiz pesou, mas a gente também jogou mal",
        "ano que vem tem revanche, guardem esse print",
        "boa noite pra quem consegue dormir",
      ],
      notifications: [
        "Mãe: \"filho, eu te amo. Vem pra casa\"",
        "Técnico {doClub}: \"cabeça erguida. Amanhã conversamos\"",
        "Ex-companheiro: \"perder pra eles dói, mas você é gigante\"",
        "Você foi marcado em 342 memes da torcida rival",
        "Empresário: \"descansa. Nada de redes hoje\"",
      ],
      hashtags: ["FinalDaCidade", "{clubAbbr}", "CabeçaErguida", "Revanche", "{surname}", "NoiteAmarga"],
      tv: [
        "{oOpp} é campeão {daComp} em cima {doClub}. A final teve {surname} como protagonista do lado derrotado.",
        pens ? "Depois do {score} no tempo normal, a decisão foi para os pênaltis, e o rival levou a melhor. Veja o drama da final." : "{club} {score} {opp}: veja os lances da final e a frustração da torcida {doClub}.",
        "Do lado {doClub}, silêncio e cobrança. Do lado {doOpp}, a festa que tomou conta da cidade.",
      ],
      cover: ["A noite amarga de {surname}", "A final que escapou para o rival", "{surname}: da dor à revanche"],
    };
  },

  // ─────────────────────────────────────────── SUMIU NO CLÁSSICO ───────────────────────────────────────────
  "derby-ghost": (c) => {
    const named = Boolean(c.seed.derby);
    const again = c.seed.repeat > 0;
    const other = c.seed.matches[1];
    const score2 = other ? scoreOf(other) : "";
    const goals = c.seed.n.goals ?? 0;
    const scorer = goals >= 10;
    const vet = c.seed.player.age >= 34;
    const young = c.seed.player.age <= 21;

    return {
      kicker: ["SUMIU NO CLÁSSICO", "CADÊ ELE?", again ? "SUMIU DE NOVO" : "PIPOCOU?", "CORNETA LIGADA", "APAGÃO NO CLÁSSICO"],
      title: [
        "Cadê {surname}? Craque some, e {oClub} perde os dois clássicos do ano",
        "Duas derrotas para {oOpp} e nenhum lance de {surname}: a corneta está ligada",
        scorer ? "{surname} faz {goalsText} na temporada e nenhum contra {oOpp}" : "Nenhum gol, nenhuma assistência: {surname} passa em branco no {derby}",
        "Pipoqueiro de clássico? {surname} passa em branco nos dois jogos contra {oOpp}",
        "O {derby} engoliu {surname}: zero gol, zero assistência, duas derrotas",
        "Torcida {doClub} cobra o craque que sumiu quando o rival apareceu",
        "{surname} amarela no {derby}, e a torcida rival agradece",
        "Bom de rodada, sumido no clássico? O caso {surname} divide a mesa",
        "Desaparecido: {surname} não foi visto nos dois jogos contra {oOpp}",
        again ? "De novo? {surname} volta a sumir no {derby}" : "Clássico não perdoa: {surname} sai do ano devendo à torcida",
      ],
      shout: ["CADÊ ELE?", "SUMIU!", "PIPOCOU!", "AMARELOU!", "DESAPARECIDO!", "PROCURA-SE!"],
      subtitle: [
        score2 ? `{club} {score} {opp} no turno, ${score2} no returno, e o camisa {shirt} não participou de nenhum gol.` : "{oClub} perdeu os dois clássicos do ano, e o camisa {shirt} não participou de nenhum gol.",
        scorer ? "Ele terminou a temporada com {goalsText}. Contra o rival, nenhum. A conta que a torcida faz é simples, e cruel." : "Contra o rival, nem gol nem assistência. Em clássico, a torcida não perdoa esse tipo de ausência.",
        "Na mesa redonda, a corneta veio pesada. Mas teve quem defendesse: \"ninguém ganha clássico sozinho, e ninguém perde sozinho\".",
        "O craque {doClub} passou em branco nos dois jogos mais importantes da temporada para a torcida, e a cobrança começou antes do apito final.",
      ],
      lead: [
        "Em dois clássicos contra {oOpp}, {player} não fez gol, não deu assistência e viu o time perder as duas. Para um jogador do tamanho dele, a conta não fecha.",
        scorer ? "{player} fez {goalsText} na temporada. Contra {oOpp}, nenhum. É o tipo de estatística que a torcida grava, imprime e cola na geladeira." : "{player} foi peça importante {doClub} na temporada. Contra {oOpp}, sumiu. E clássico é o jogo que a torcida não esquece.",
        "Craque que é craque aparece no clássico. Essa é a régua da arquibancada, e {surname}, em {season}, ficou abaixo dela nos dois jogos contra o rival.",
        "Duas derrotas no {derby}, zero participação em gol do principal jogador do time. A mesa redonda de domingo já sabia o assunto da noite.",
        vet ? "Aos {age} anos, {player} sabe que clássico não perdoa. Ainda assim, passou em branco nos dois jogos contra {oOpp}, e a pergunta voltou: o tempo chegou?" : young ? "Com {age} anos, {player} sentiu o peso do clássico pela primeira vez de verdade. Dois jogos, duas derrotas, nenhuma participação em gol." : "{player} é titular, é referência e é caro. No {derby}, não foi nada disso. A torcida quer saber por quê.",
      ],
      body: [
        "No primeiro jogo, {surname} tocou pouco na bola e foi substituído sob vaias de parte da própria torcida. No segundo, prometeu reação na entrevista da semana. A reação não veio.",
        score2 ? `Os placares, {score} e ${score2}, não deixam dúvida sobre quem mandou no {derby} da temporada. O que incomoda a torcida {doClub} é a ausência do craque nos momentos em que ele mais seria necessário.` : "Os placares não deixam dúvida sobre quem mandou no clássico da temporada. O que incomoda a torcida {doClub} é a ausência do craque nos momentos em que ele mais seria necessário.",
        scorer ? "O contraste é o que mais dói: {surname} fez {goalsText} e deu {assistsText} na temporada. Contra times pequenos, decidiu. Contra o rival, desapareceu. A torcida já criou o apelido maldoso: \"craque de segunda-feira\"." : "O contraste é o que mais dói: em rodada comum, {surname} aparece. Contra o rival, desapareceu. A torcida já criou o apelido maldoso: \"craque de segunda-feira\".",
        "Na mesa redonda, o debate esquentou. Um comentarista chamou de \"pipoqueiro de clássico\". Outro saiu em defesa: \"o time inteiro foi mal, não dá para crucificar um jogador só\". O programa terminou sem acordo.",
        "Do lado {doOpp}, a zoeira foi imediata. Torcedores rivais fizeram cartaz de \"procura-se\" com a foto de {surname} e espalharam pelas redes. Um deles virou figurinha no grupo de quase todo torcedor da cidade.",
        "O técnico {doClub} saiu em defesa do jogador: disse que ele foi muito marcado, que abriu espaço para os companheiros e que não vai tirar ninguém do time por causa de dois jogos.",
        named ? "O {derby} tem um jeito próprio de separar os jogadores. Alguns crescem, outros encolhem. Em {season}, {surname} encolheu, e agora tem uma temporada inteira para provar que foi só uma fase." : "O clássico tem um jeito próprio de separar os jogadores. Alguns crescem, outros encolhem. Em {season}, {surname} encolheu, e agora tem uma temporada inteira para provar que foi só uma fase.",
      ],
      quote: [
        "Não fugi da responsabilidade. Não consegui ajudar nos clássicos, e isso me incomoda mais do que a qualquer um.",
        "Sei o que a torcida sente. Eu sinto igual. Ano que vem tem clássico de novo, e eu vou estar lá.",
        "Não vou dar desculpa. Fui mal nos dois jogos. Ponto.",
        "A crítica é justa. Mas quem me conhece sabe que eu não me escondo de jogo nenhum.",
        "Fui muito marcado, mas não é desculpa. Craque tem que achar um jeito, e eu não achei.",
        again ? "Já ouvi isso antes e já respondi antes. Vou responder de novo, dentro de campo." : "Vou guardar essas duas derrotas na cabeça. Quando o próximo clássico chegar, vai ser diferente.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Ele foi marcado em cima o tempo todo e abriu espaço para os outros. Não vou crucificar um jogador por dois jogos." },
        { who: "Comentarista", text: "Craque se mede em clássico. Com todo respeito, ele não se mediu bem em nenhum dos dois." },
        { who: "Ex-companheiro de {first}", text: "Eu conheço bem o {surname}. Ele está remoendo isso mais do que qualquer torcedor. Vai voltar mais forte." },
        { who: "Torcedor símbolo {doClub}", text: "Eu defendo esse menino o ano inteiro. Mas no clássico ele tem que aparecer. Tem que aparecer!" },
      ],
      fans: {
        home: [
          "cadê o {surname} no clássico? alguém viu?",
          "craque de time pequeno, contra o rival some",
          scorer ? "{goalsText} na temporada e nenhum no rival, explica isso" : "nenhum gol, nenhuma assistência, no clássico, inacreditável",
          "calma galera, ele carregou o time o ano inteiro",
          "eu defendo ele, mas clássico é clássico",
          "no clássico ele some igual sinal de celular no metrô",
          "vai ter outro clássico, cobrem lá",
          "deixa o menino, foi dois jogos ruins",
          "salário de craque, desempenho de reserva no clássico",
        ],
        away: [
          "alguém avisa o {surname} que o clássico acabou, ele já pode entrar em campo kkkk",
          "melhor jogador deles? contra a gente ele vira torcedor",
          "obrigado {surname}, a gente agradece a ajuda",
          "pode renovar com ele, por favor",
          "clássico tem dono e não é ele kkkkk",
          "ele tava em campo? sério?",
        ],
      },
      takes: {
        hype: [
          "Gente, calma! Vocês vão crucificar o melhor jogador da temporada por dois jogos? Dois jogos!",
          scorer ? "{goalsText} na temporada! Quem tem esse número não precisa provar nada para ninguém!" : "Esse menino ainda vai decidir muito clássico. Guardem o que eu estou falando!",
          "Craque também tem dia ruim. Ele teve dois, por coincidência, nos clássicos. Ano que vem ele dá o troco!",
        ],
        corneta: [
          "Amarelou! Amarelou bonito! Em clássico tem que aparecer, e ele sumiu nos dois!",
          "Pipoqueiro de clássico! Faz gol em time pequeno e some quando o jogo pega fogo. Isso não é craque, é jogador de rodada!",
          "Eu quero saber quanto ganha esse rapaz. Porque, se ganha como craque, tem que jogar como craque no clássico!",
        ],
        analysis: [
          "Taticamente, {oOpp} montou uma marcação individual em cima de {surname}. Faltou ao time {doClub} um plano B para explorar o espaço que isso abria.",
          "O número da temporada é bom: {goalsText}, {assistsText}, nota média {rating}. O problema é a concentração: pouca participação nos jogos grandes.",
          "Não é só ele. {oClub} criou pouco nos dois clássicos. Mas quem é a referência do time carrega a cobrança maior, e isso faz parte.",
        ],
      },
      poll: [
        { question: "{surname} amarelou nos clássicos?", yes: "Amarelou", no: "Foi o time", yesShare: 57 },
        { question: "{surname} deve continuar titular no próximo clássico?", yes: "Continua", no: "Banco", yesShare: 68 },
        { question: "A corneta com {surname} é exagerada?", yes: "É exagero", no: "É justa", yesShare: 49 },
      ],
      radio: [
        "Cadê o {surname}, ouvinte? O nosso camisa {shirt} não aparece no jogo!",
        "Toca para ele, toca para ele! Ele não está pedindo a bola, minha gente!",
        "E sai {surname}, debaixo de vaias de parte da torcida. Clássico não perdoa!",
        "O rival anulou o nosso craque. Anulou completamente, ouvinte!",
      ],
      chat: [
        "alguém viu o {surname} no clássico? perguntando sério",
        "pipoqueiro, falei e vocês riram",
        "calma gente, o time todo foi mal",
        "o time todo foi mal mas ele é o craque, tem que aparecer",
        "a torcida deles fez cartaz de procura-se kkkk eu ri, desculpa",
        "mandaram no grupo do trabalho, tô com vergonha",
        "ano que vem ele dá o troco, confia",
        "confio nada, quero ver",
        "vou ficar quieto até o próximo clássico",
      ],
      notifications: [
        "Você foi marcado em 218 memes com a legenda \"cadê?\"",
        "Mãe: \"filho, não lê comentário. Te amo\"",
        "Técnico {doClub}: \"cabeça boa. Conversamos amanhã\"",
        "Empresário: \"evita as redes essa semana\"",
        "Ex-companheiro: \"a corneta tá brava, mas você vai dar a volta\"",
      ],
      hashtags: ["CadêO{surname}", "ProcuraSe", "{clubAbbr}", "Corneta", "SumiuNoClássico"],
      tv: [
        "Dois clássicos, duas derrotas e nenhuma participação em gol de {surname}. O craque {doClub} vira alvo da torcida.",
        "Na mesa redonda, o debate: {surname} amarelou ou foi vítima de um time que não jogou?",
        "Do lado {doOpp}, a zoeira: torcedores rivais agradeceram ao camisa {shirt} pela \"ajuda\" nos dois clássicos.",
      ],
      cover: ["Procura-se: {surname}", "O craque que sumiu no clássico", "{surname} e a dívida com o {derby}"],
    };
  },

  // ─────────────────────────────────────────── RIVAL PESSOAL ───────────────────────────────────────────
  "personal-rival-duel": (c) => {
    const n = c.seed.n;
    const rival = c.seed.t.rival ?? "o rival";
    const rs = rivalSurname(rival);
    const rivalPos = POSITION_WORD[c.seed.t.rivalPosition ?? ""] ?? "jogador";
    const rivalKeeper = c.seed.t.rivalPosition === "GOL";
    const keeper = c.seed.player.position === "GOL";
    const samePos = c.seed.t.rivalPosition === c.seed.player.position;
    const final = /final/i.test(c.match?.stage ?? "");
    const mg = c.match?.playerGoals ?? 0;
    const ma = c.match?.playerAssists ?? 0;
    const won = c.match?.won ?? true;
    const pens = Boolean(c.vars.pens);
    const ahead = (n.overall ?? 0) >= (n.rivalOverall ?? 0);
    const compareGoals = !keeper && !rivalKeeper;
    const moreGoals = (n.goals ?? 0) > (n.rivalGoals ?? 0);
    const did = mg >= 2 ? "fez {matchGoalsExt}" : mg === 1 ? "marcou" : ma > 0 ? "deu {matchAssists}" : keeper ? "fechou o gol" : "mandou no jogo";
    const rivalPosPlural = rivalPos.endsWith("l") ? `${rivalPos.slice(0, -1)}is` : `${rivalPos}s`;
    const beat = won ? (pens ? "venceu {oOpp} por {pens}, depois do {score} no tempo normal" : "venceu {oOpp} por {score}") : "encarou {oOpp} ({club} {score} {opp})";

    return {
      kicker: ["DUELO PARTICULAR", "RIVAL DE GERAÇÃO", "ACERTO DE CONTAS", final ? "FINAL COM DONO" : "MANO A MANO"],
      title: [
        `{surname} vence o duelo particular com ${rs}, e {oClub} derruba {oOpp}`,
        mg >= 2 ? `{surname} faz {matchGoalsExt} e ganha o round contra ${rs}` : final ? `Final de {surname}: o rival de geração ${rs} sai sem a taça` : mg === 1 ? `Gol de {surname}, vitória {doClub} e ${rs} calado` : keeper ? `{surname} fecha o gol e leva a melhor sobre ${rs}` : `{surname} manda no jogo e leva a melhor sobre ${rs}`,
        `{surname} x ${rs}, capítulo {season}: deu {surname}`,
        samePos ? `Dois ${rivalPosPlural}, um só assunto: {surname} supera ${rs}` : `{surname} contra o ${rivalPos} ${rs}: deu {club}`,
        compareGoals ? (moreGoals ? `{surname} vence ${rs} no campo e na artilharia: {goalsText} contra {n:rivalGoals}` : `${rs} tem mais gols na temporada, mas o duelo direto foi de {surname}`) : `${rs} e {surname}: o duelo que move a temporada teve um vencedor`,
        final ? "{surname} vence {oOpp} na decisão e manda recado para o rival de sempre" : `O recado de {surname} para ${rs}: o confronto direto é meu`,
        ahead ? `{surname} confirma que está um passo à frente de ${rs}` : `${rs} é mais badalado, mas o confronto direto disse {surname}`,
        `Provocação nas redes, resposta no campo: {surname} cala ${rs}`,
        `{surname} leva o round, e ${rs} vai ter de esperar a revanche`,
      ],
      shout: ["ROUND DELE!", "DUELO DE GERAÇÃO", "RECADO DADO!", final ? "A FINAL É DELE!" : "MANO A MANO!", "ACERTO DE CONTAS"],
      subtitle: [
        `{oClub} ${beat}, e {surname} ${did}, num jogo que tinha o duelo com ${rival} como pano de fundo.`,
        `Desde a base, os dois são comparados. Em {season}, no confronto direto, quem saiu sorrindo foi {surname}.`,
        compareGoals ? `Na temporada, {surname} tem {goalsText}; ${rs}, {gols:rivalGoals}. O duelo dos números continua aberto; o do campo, desta vez, teve dono.` : `Os dois se conhecem de longe e se estudam de perto. No confronto direto de {season}, deu {surname}.`,
        "Nas redes, as torcidas transformaram o jogo num ringue, e a provocação só esfriou no apito final.",
      ],
      lead: [
        `Tem rivalidade de clube e tem rivalidade de geração. {player} e ${rival} vivem a segunda, e em {season} o capítulo do confronto direto foi de {surname}.`,
        final ? `Uma final, dois nomes no centro do cartaz: {surname} de um lado, ${rs} do outro. No fim, {oClub} ficou com a taça, e {surname} com o direito de provocar.` : `O jogo era {oClub} contra {oOpp}, mas todo mundo falava de outra coisa: {surname} contra ${rs}. E {surname} ganhou.`,
        mg > 0 ? `{player} ${did} contra {oOpp} e deixou claro para ${rival}, o rival de sempre, quem mandou na noite.` : `{player} não precisou de gol para vencer o duelo com ${rival}: o resultado de {score} falou por ele.`,
        ahead ? `{player} chegou ao jogo como favorito na comparação com ${rs}, e confirmou em campo o que os números já diziam.` : `${rival} chegou ao jogo mais bem avaliado e com mais holofote. Saiu derrotado, e {player} saiu com o melhor argumento do ano.`,
      ],
      body: [
        `A comparação entre {surname} e ${rs} vem de longe: mesma geração, trajetórias paralelas, torcidas que não se suportam e uma disputa permanente pelo posto de melhor ${samePos ? rivalPos : "jogador"} da sua idade.`,
        mg > 0 ? `No jogo, {surname} ${did}${mg >= 2 && c.vars.minute ? ", o último {minute}" : c.vars.minute ? " {minute}" : ""}, e comemorou com um gesto de silêncio que muita gente interpretou como recado direto para ${rs}.` : `No jogo, {surname} ${did} e ganhou o duelo de forma mais discreta, mas não menos clara: ${rs} quase não apareceu.`,
        final ? `A decisão {daComp} deu ao duelo um tamanho ainda maior. ${pens ? "A disputa na marca da cal, vencida por {pens}, levou o drama até o último chute, e no fim a taça ficou com {oClub}." : "No fim, a taça ficou com {oClub}, e o rival de geração assistiu à festa do lado de lá."}` : `{oClub} ${beat}, e o jogo deu a {surname} o argumento que faltava na discussão eterna com ${rs}.`,
        compareGoals ? `Os números da temporada seguem apertados: {surname} tem {goalsText} e {assistsText}; ${rs} tem {gols:rivalGoals}. Nas avaliações técnicas, {n:overall} contra {n:rivalOverall}. A disputa está longe de acabar.` : `Nas avaliações técnicas, {surname} aparece com {n:overall}, e ${rs} com {n:rivalOverall}. A disputa está longe de acabar.`,
        `Nas redes, as torcidas transformaram o duelo em guerra de vídeo. De um lado, montagens com os lances de {surname}; do outro, a defesa ferrenha de ${rs} e a promessa de revanche.`,
        `${rs} saiu sem falar com a imprensa. Pessoas próximas ao jogador dizem que ele já marcou o próximo confronto no calendário, e não é para fazer amizade.`,
        keeper ? "{surname} fecha a temporada com {cleanText} e nota média {rating}. E com uma vitória que, para ele, vale um pouco mais do que as outras." : "{surname} fecha a temporada com {goalsText}, {assistsText} e nota média {rating}. E com uma vitória que, para ele, vale um pouco mais do que as outras.",
      ],
      quote: [
        `Respeito muito o ${rs}. Por isso mesmo, ganhar dele tem um gosto diferente.`,
        "Não jogo contra um jogador, jogo contra um time. Mas não vou mentir que esse jogo eu queria muito.",
        `A gente se conhece desde garoto. Ele vai voltar mais forte, e eu vou estar esperando.`,
        "As comparações vão continuar, e é bom que continuem. Me fazem melhor.",
        final ? "Ganhar uma final já é enorme. Ganhar contra ele, então, é para guardar." : "Hoje foi a minha vez. A próxima a gente vê.",
        "Não falei nada antes do jogo. Preferi falar em campo.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: `Ele sabia o que esse jogo significava e não deixou a pressão atrapalhar. Ganhou o duelo com ${rs} e ajudou o time a ganhar.` },
        { who: `${rival}`, text: "Hoje ele foi melhor, parabéns. Mas a temporada é longa, e a carreira é mais longa ainda." },
        { who: "Comentarista", text: `É a rivalidade individual mais interessante da geração. {surname} e ${rs} se puxam para cima, e quem ganha é o futebol.` },
        { who: "Mãe de {first}", text: `Desde pequeno ele fala desse ${rs}. Hoje ele me ligou e disse só uma coisa: \"ganhei, mãe\".` },
      ],
      fans: {
        home: [
          `{surname} > ${rs}, sempre foi e sempre vai ser`,
          `cadê o ${rs}? alguém viu?`,
          "o duelo de geração tem dono e é nosso",
          `${rs} vai precisar de terapia depois dessa kkkk`,
          "recado dado, recado entendido",
          compareGoals && moreGoals ? `{goalsText} contra {n:rivalGoals}, discussão encerrada` : "deixa os números pra lá, no campo deu {surname}",
          "a gente sabe quem é o melhor da geração",
          final ? "ganhou dele numa final, isso fica pra sempre" : "e ainda tem o returno pra humilhar de novo",
          `print do ${rs} de cabeça baixa já é meu papel de parede`,
        ],
        away: [
          `${rs} é melhor e todo mundo sabe`,
          "um jogo não define nada",
          "{surname} só cresce contra a gente, contra os outros some",
          "a revanche vem, anota",
          ahead ? "tão comemorando como se fosse título kkk" : "nos números o nosso é melhor, chora",
          "o juiz ajudou eles o jogo inteiro",
        ],
      },
      takes: {
        hype: [
          `Isso é rivalidade de verdade, gente! {surname} e ${rs} são o melhor roteiro do futebol hoje, e hoje o roteiro foi de {surname}!`,
          final ? "Ganhar a final contra o rival de geração? Isso é coisa de quem vai ser lembrado por muito tempo!" : `{surname} chegou e mostrou que o duelo com ${rs} tem um favorito!`,
          "Craque gosta de jogo grande, e jogo contra rival pessoal é o maior de todos!",
        ],
        corneta: [
          `Um jogo não muda nada. ${rs} ${compareGoals && !moreGoals ? "fez mais gols na temporada" : "tem números tão bons quanto"}, e a comparação continua aberta.`,
          "Essa rivalidade é mais invenção das redes do que outra coisa. Os dois nem se marcaram direito.",
          "Venceu o duelo, parabéns. Mas quem joga num time melhor ganha esse tipo de confronto mais fácil.",
        ],
        analysis: [
          rivalKeeper ? `Taticamente, {oClub} chutou de fora sempre que pôde e testou ${rs} o jogo inteiro. Do outro lado, {surname} respondeu melhor.` : keeper ? `Taticamente, {oClub} fechou os espaços de ${rs} e deixou para {surname} só as bolas difíceis. Ele pegou as que importavam.` : `Taticamente, o time {doClub} isolou ${rs} e liberou {surname}. Duelo individual também se ganha no quadro-negro.`,
          compareGoals ? `Números da temporada: {surname} com {goalsText}, ${rs} com {gols:rivalGoals}. Avaliação técnica: {n:overall} contra {n:rivalOverall}. É uma disputa equilibrada, e por isso tão boa.` : `Avaliação técnica: {n:overall} contra {n:rivalOverall}. É uma disputa equilibrada, e por isso tão boa.`,
          "O que diferencia {surname} nesses jogos é o controle emocional. Ele não caiu nas provocações e jogou o próprio jogo.",
        ],
      },
      poll: [
        { question: `Quem é o melhor da geração: {surname} ou ${rs}?`, yes: "{surname}", no: `${rs}`, yesShare: ahead ? 64 : 53 },
        { question: `${rs} vai dar o troco no próximo confronto?`, yes: "Vai", no: "Não vai", yesShare: 46 },
        { question: "A rivalidade é real ou criação das redes?", yes: "É real", no: "É das redes", yesShare: 71 },
      ],
      radio: [
        `É dele! É do {surname}, no duelo particular com ${rs}!`,
        `Olha o recado, ouvinte! Olha o recado para o ${rivalPos} do outro lado!`,
        final ? "Apita o árbitro! A final é {doClub}, e o duelo de geração também!" : "Apita o árbitro! Deu {club}, e o duelo particular também!",
        `E ${rs} sai de campo de cabeça baixa. Hoje não foi o dia dele!`,
      ],
      chat: [
        `{surname} PASSOU O ${rs.toLocaleUpperCase("pt-BR")} NO BOLSO`,
        "alguém tem o vídeo do gesto de silêncio?",
        `o ${rs} vai ter que assistir ao replay até decorar kkkk`,
        "duelo de geração tem dono",
        "o grupo dos rivais tá em silêncio kkkkk",
        "ano que vem tem revanche, não se empolguem",
        "empolgar é o que mais vou fazer",
        `mandei pro meu primo que é fã do ${rs}, ele me bloqueou`,
        "{surname} é o melhor da geração e acabou",
      ],
      notifications: [
        `${rival} deixou de te seguir`,
        c.seed.repeat > 0 ? "Mãe: \"ganhou do menino de novo, hein\"" : "Mãe: \"ganhou do menino, hein. Agora vai dormir\"",
        "+52 mil novos seguidores depois do duelo",
        `Você foi marcado em 401 comparações \"{surname} x ${rs}\"`,
        "Empresário: \"esse jogo valeu mais do que parece. Liga depois\"",
      ],
      hashtags: [`{surname}X${rs}`, "DueloDeGeração", "{clubAbbr}", "RecadoDado", "{surname}"],
      tv: [
        `No duelo particular, deu {surname}: {oClub} venceu {oOpp}, e ${rival} saiu derrotado.`,
        `A rivalidade de geração entre {surname} e ${rs} ganhou mais um capítulo. Veja os lances.`,
        final ? "Final com cara de duelo pessoal: {surname} levou a taça e o direito de provocar." : "{surname} ganhou o confronto direto e deixou o recado para o rival de sempre.",
      ],
      cover: [`{surname} x ${rs}: a rivalidade da geração`, "O duelo que define uma era", `{surname} vence ${rs} e manda recado`],
    };
  },
};

export default book;
