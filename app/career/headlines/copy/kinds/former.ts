import type { CopyCtx } from "../context";
import type { CopyBook } from "../types";

/**
 * Ex-clubes e empréstimo: lei do ex, vingança contra a base, gol no clube que ele
 * traiu, e o caso mais específico de todos: emprestado, ele marca no rival do clube
 * dono do passe e vira ídolo de uma torcida para a qual nem joga.
 */

/**
 * Como ele reagiu aos gols contra o ex-clube no jogo de botão: pediu desculpas ("respect"),
 * comemorou na cara ("celebrate"), as duas coisas em gols diferentes ("mixed") ou não se sabe (null).
 */
function moodOf(c: CopyCtx): "respect" | "celebrate" | "mixed" | null {
  const list = c.match?.celebrations ?? [];
  const respect = list.includes("respect");
  const celebrate = list.includes("celebrate");
  if (respect && celebrate) return "mixed";
  if (respect) return "respect";
  if (celebrate) return "celebrate";
  return null;
}

/** Desfecho da partida em foco. Com pênaltis, `won` diz quem levou a disputa e `draw` fica falso. */
function outcomeOf(c: CopyCtx) {
  const pens = Boolean(c.vars.pens);
  const won = c.match?.won ?? true;
  const draw = !won && !pens && (c.match?.draw ?? false);
  return { pens, won, draw };
}

/** "Placar final: Flamengo 3 × 1 Fluminense." (com a disputa de pênaltis, quando houve). */
function scoreLine(c: CopyCtx) {
  const { pens, won } = outcomeOf(c);
  if (!pens) return "Placar final: {club} {score} {opp}.";
  return won ? "Placar final: {club} {score} {opp}, com vitória por {pens}." : "Placar final: {club} {score} {opp}, com derrota por {pens}.";
}

const book: CopyBook = {
  "loan-rival-strike": (c) => {
    const won = c.match?.won ?? true;
    const many = (c.seed.n.rivalGoals ?? 1) >= 2;
    const named = Boolean(c.seed.derby);
    return {
      kicker: ["PRESENTE DE EMPRÉSTIMO", "SERVIÇO À DISTÂNCIA", "TORCIDA ADOTIVA", "O EMPRESTADO"],
      title: [
        won ? "Emprestado, {surname} castiga {oOpp} e a torcida {doParent} faz a festa" : "{surname} marca no rival e a torcida {doParent} comemora mesmo de longe",
        "{surname} joga {noClub}, mas o gol contra {oOpp} foi para a torcida {doParent}",
        many ? "{golsExt:rivalGoals} no rival {doParent}: o emprestado que virou ídolo à distância" : "Um gol, duas torcidas felizes: {surname} fura {oOpp}",
        "Dono do passe agradece: {surname} derruba {oOpp}",
        "{surname} veste a camisa {doClub} e lava a alma {doParent}",
        won ? "{oOpp} cai diante do jogador que {oParent} emprestou" : "Nem o resultado apagou: {surname} deixou o dele contra {oOpp}",
        "A torcida {doParent} tem um novo ídolo, e ele nem joga lá",
        named ? "Longe de casa, {surname} decide o {derby} a favor {doParent}" : "Emprestado {aoClub}, {surname} cobra a conta {doOpp}",
      ],
      shout: ["SERVIÇO DE ENTREGA!", "GOL COM ENDEREÇO", "MANDOU LEMBRANÇA!", "DELIVERY!", "TROCO À DISTÂNCIA", many ? "FREGUÊS DE NOVO!" : "PRESENTINHO!"],
      subtitle: [
        "Cedido {peloParent}, o camisa {shirt} {doClub} marcou contra o maior rival do clube que é dono do seu passe.",
        "{surname} pertence {aoParent}, joga {noClub} e, na temporada {season}, fez a alegria de uma torcida que só o viu pela TV.",
        won ? "Resultado: {oClub} venceu por {score}, e a cidade {doParent} amanheceu em festa." : "{oClub} não venceu, mas o gol do emprestado já virou meme do lado {doParent}.",
        "Nas redes {doParent}, o pedido é um só: que ele volte do empréstimo já.",
      ],
      lead: [
        "Ele nem estava vestindo a camisa {doParent}, mas foi a torcida {doParent} quem mais comemorou: {player}, emprestado {aoClub}, balançou a rede {doOpp} e virou assunto na cidade inteira.",
        "Quando {oParent} assinou o empréstimo de {surname} {aoClub}, ninguém imaginava que o capítulo mais comentado da temporada seria escrito contra {oOpp}, o rival de sempre.",
        "Tem gol que vale três pontos. Tem gol que vale um título. E tem o gol que {surname} fez contra {oOpp}: vale um sorriso numa torcida que nem é a do time dele.",
        "{player} tem contrato com {oParent}, joga {noClub} e, em {season}, achou um jeito de servir aos dois: castigou {oOpp}, o rival que a torcida {doParent} mais odeia.",
      ],
      body: [
        "O lance foi {minute}. {surname} recebeu na entrada da área, ajeitou e bateu sem chance para o goleiro {doOpp}. Na comemoração, apontou para o escudo {doClub}, mas as câmeras flagraram torcedores {doParent} comemorando em bares a quilômetros dali.",
        many ? "Não foi um gol isolado: foram {golsExt:rivalGoals} contra {oOpp} na temporada. Para um clube que tem dificuldade de vencer o rival, ver um jogador da casa fazendo isso com outra camisa é, ao mesmo tempo, alegria e saudade." : "Foi um gol só, mas daqueles que mudam a temperatura de uma cidade. Do lado {doParent}, virou figurinha de grupo, vídeo repostado e pedido de volta imediata.",
        "Nos bastidores {doParent}, a diretoria trata o assunto com cuidado: o contrato de empréstimo segue até o fim, e o planejamento é ter {surname} de volta mais rodado. A torcida, porém, já fez as contas, e quer ele de volta antes.",
        "Do outro lado, a irritação é evidente. Torcedores {doOpp} lembraram que o rival {doParent} \"nem entrou em campo\" e mesmo assim saiu com motivo para provocar. Um dirigente {doOpp} chamou a situação de \"terceirização da rivalidade\".",
        "{surname} terminou a temporada com {goalsText} e {assistsText} em {appsText}. Números que, segundo gente próxima ao jogador, foram acompanhados de perto pela comissão técnica {doParent}.",
        named ? "O {derby} é um dos jogos mais pesados do calendário, e a provocação já atravessou a temporada: o emprestado venceu o clássico sem jogar o clássico." : "A rivalidade entre {oParent} e {oOpp} é das mais antigas da região, e agora ganhou um personagem improvável: um jogador que não estava em nenhum dos dois lados do campo.",
        won ? "A vitória {doClub} por {score} já estava encaminhada quando o camisa {shirt} decidiu, de vez, que aquela tarde seria lembrada em outra cidade." : "Nem o placar de {score} esfriou a história. O gol do emprestado se espalhou mais rápido do que o resultado.",
      ],
      quote: [
        "Eu jogo {noClub} e respeito muito essa camisa. Mas não vou mentir: sei o que esse gol significa lá na minha casa.",
        "Recebi muita mensagem do pessoal {doParent}. Foi bonito. Mas meu foco é aqui, até o último dia de contrato.",
        "Gol é gol, não escolhe adversário. Se a torcida {doParent} ficou feliz, fico feliz junto.",
        "Meu pai é torcedor {doParent} desde sempre. Ele me ligou chorando depois do jogo. Só isso já valeu.",
        "Não comemorei por provocação. Comemorei porque fiz um gol. O resto é com a torcida.",
        "Eu sei de onde eu vim. Mas hoje eu defendo {oClub}, e defendi bem.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Ele tem uma motivação extra nesses jogos, isso é natural. Pra gente, o que importa é que entregou." },
        { who: "Dirigente {doParent}", text: "Estamos acompanhando de perto. O {surname} é patrimônio do clube e vai voltar mais pronto." },
        { who: "Torcedor símbolo {doParent}", text: "Esse menino é nosso. Emprestado, mas é nosso. Já mandei fazer a faixa." },
        { who: "Zagueiro {doOpp}", text: "Ele estava do outro lado e fez o trabalho dele. A gente tem que olhar para os nossos erros." },
      ],
      fans: {
        home: [
          "ELE É NOSSO E TÁ SÓ EMPRESTADO kkkkk",
          "melhor empréstimo da história {doParent}",
          "volta logo {surname}, a gente te ama",
          "eu nem torço pro {club} mas hoje eu torci",
          "o rival apanhando e eu nem precisei ligar a TV do meu time",
          "diretoria {doParent} não inventa de vender esse menino",
          "chamando de terceirizado mas tá doendo né kkkk",
          "{surname} tem que ser homenageado no nosso estádio",
          "cria nossa fazendo estrago fora de casa",
          many ? "{golsExt:rivalGoals} no rival. NO RIVAL. emprestado." : "um gol só e a gente já tá fazendo camisa",
        ],
        away: [
          "comemorando gol de jogador emprestado, que fase {doParent}",
          "nem jogaram e tão se achando",
          "foi sorte, quero ver fazer isso de novo",
          "o cara nem é titular no time deles kkkk",
          "terceirizaram a rivalidade, que vergonha",
          "aproveita que ano que vem ele volta pro banco {doParent}",
          "nosso goleiro dormiu, só isso",
        ],
      },
      takes: {
        hype: [
          "Gente, isso é cinema! Um jogador emprestado que vira herói de uma torcida para a qual ele nem está jogando. Isso só acontece no futebol!",
          "Se eu sou {oParent}, eu corto o empréstimo amanhã cedo. Esse garoto tem que estar no clássico vestindo a camisa certa!",
          "{surname} fez mais pela torcida {doParent} jogando fora do que muito titular de lá na temporada inteira!",
        ],
        corneta: [
          "Ah, para! Comemorar gol de jogador de outro time contra o rival é atestado de que o seu time não ganha do rival há muito tempo.",
          "Torcedor {doParent} tá feliz porque não tem motivo dentro de campo. Pegou o gol emprestado junto com o jogador.",
          "Quero ver quando ele voltar e tiver que fazer isso com a camisa {doParent}. Aí é outro jogo, com outra pressão.",
        ],
        analysis: [
          "Tecnicamente, o empréstimo está funcionando: {surname} ganhou minutos, confiança e um repertório de jogos grandes. Contra {oOpp}, explorou a lentidão na recomposição pelo meio.",
          "O dado que importa: {goalsText} em {appsText}. É número de titular em clube grande. {oParent} vai ter uma decisão difícil no fim do contrato.",
          "Repara que ele cresce nesses jogos de ambiente quente. É um traço de personalidade que não se ensina.",
        ],
      },
      poll: [
        { question: "{oParent} deve encerrar o empréstimo e trazer {surname} de volta já?", yes: "Volta já", no: "Deixa amadurecer", yesShare: 71 },
        { question: "A torcida {doParent} pode comemorar gol de jogador de outro time?", yes: "Pode, é nosso", no: "Não, é vergonha", yesShare: 64 },
        { question: "{surname} vai fazer gol no rival quando voltar {aoParent}?", yes: "Vai", no: "Foi sorte", yesShare: 58 },
      ],
      radio: [
        "Atenção, torcida {doParent}, que o gol não é do seu time, mas o presente é seu!",
        "Emprestado, mas com endereço certo! Olha o recado que ele mandou para o rival!",
        "Mandou buscar lá no fundo da rede {doOpp}!",
        "E a cidade inteira {doParent} acaba de soltar foguete sem nem estar jogando!",
      ],
      chatGroup: ["{parentAbbr} ATÉ MORRER", "Resenha {doParent}", "Sócios {doParent} raiz", "Família {parent} (oficial)"],
      chat: [
        "GENTE O {surname} FEZ NO RIVAL",
        "ele é NOSSO, só tá emprestado",
        "mandei o vídeo pro grupo do trabalho, o pessoal {doOpp} tá bravo kkkkk",
        "alguém sabe até quando vai o empréstimo?",
        "contrato até o fim da temporada, já perguntei pro meu primo que trabalha no clube",
        "diretoria tem que trazer de volta AGORA",
        "eu falei que esse menino era diferente desde o primeiro treino",
        "vou comprar a camisa {doClub} só pra usar no dia do clássico",
        "o rival apanhando de jogador nosso emprestado é o melhor gênero de futebol",
      ],
      notifications: [
        "Diretoria {doParent} publicou: \"Esse é nosso. Só está passeando\"",
        "Seu pai: \"filho, a cidade tá em festa, me ligaram de tudo que é lado\"",
        "+38 mil novos seguidores, a maioria torcedores {doParent}",
        "Empresário: \"Liga quando puder. Tem conversa boa sobre o fim do empréstimo\"",
        "Você foi marcado em 214 vídeos com o gol contra {oOpp}",
      ],
      hashtags: ["VoltaLogo{surname}", "EmprestadoMasNosso", "{parentAbbr}", "LeiDoEmprestado", "Presentinho", "Rivalidade"],
      tv: [
        "Uma história curiosa marcou a rodada: emprestado {peloParent}, {surname} marcou contra {oOpp} e foi festejado pela torcida dona do passe dele.",
        "Atenção para esse personagem: {player}, cedido {aoClub}, fez o rival {doParent} sofrer. A torcida {doParent} já pede a volta imediata.",
        "O gol foi {noClub}, mas a festa foi {noParent}. Entenda a história do emprestado que virou ídolo à distância.",
      ],
      cover: ["O ídolo à distância", "{surname}, o emprestado que a torcida {doParent} adotou", "Gol no rival, festa na casa dos outros"],
    };
  },

  "lei-do-ex": (c) => {
    const { pens, won, draw } = outcomeOf(c);
    const mood = moodOf(c);
    const respect = mood === "respect";
    const provoke = mood === "celebrate";
    const mixed = mood === "mixed";
    const inMatch = c.match?.playerGoals ?? 0;
    const brace = inMatch === 2;
    const hat = inMatch >= 3;
    const main = c.seed.n.mainGoals ?? 0;
    const total = c.seed.n.formerGoals ?? main;
    // Mais de um gol no mesmo ex-clube / gols em mais de um ex-clube (com o nome do segundo, quando veio).
    const repeatOffender = main >= 2;
    const serial = (c.seed.n.formerClubs ?? 1) >= 2 && total > main;
    const second = serial && Boolean(c.seed.t.secondFormer);
    const seasons = c.seed.n.seasonsAtFormer ?? 0;
    const final = c.match?.stage === "Final";
    const minute = Boolean(c.vars.minute);
    return {
      kicker: [
        "LEI DO EX",
        "A LEI NÃO FALHA",
        respect ? "GOL SEM COMEMORAÇÃO" : provoke ? "COMEMOROU NA CARA" : mixed ? "RESPEITO E PROVOCAÇÃO" : "REENCONTRO AMARGO",
        serial ? "CAÇADOR DE EX-CLUBES" : "VOLTOU PARA ASSOMBRAR",
      ],
      title: [
        "A lei do ex não perdoa: {surname} castiga {oOpp}",
        repeatOffender ? "{golsExt:mainGoals} no ex-clube: {surname} cobra a conta {doOpp} com juros" : "{surname} reencontra {oOpp} e deixa a assinatura no placar",
        won
          ? pens ? "{surname} marca no ex-clube e {oOpp} cai nos pênaltis" : "Ex-jogador {doOpp}, {surname} volta e derruba o antigo clube"
          : draw ? "{surname} marca no ex-clube e {oOpp} escapa com um empate" : "Mesmo na derrota, {surname} cumpre a lei do ex contra {oOpp}",
        respect
          ? "{surname} marca no ex-clube, pede desculpas e é aplaudido pela antiga torcida"
          : provoke
            ? "{surname} marca, comemora na cara do ex-clube e incendeia o reencontro"
            : mixed ? "Um gol com respeito, outro com grito: o reencontro de {surname} com {oOpp}" : "{surname} não tem dó do ex-clube e faz {oOpp} lembrar dele",
        "Cumpra-se a lei: {surname} balança a rede do antigo clube",
        seasons >= 2
          ? "{extf:seasonsAtFormer} temporadas de casa e nenhuma piedade: {surname} castiga {oOpp}"
          : seasons === 1 ? "Uma temporada lá, um castigo aqui: {surname} pune {oOpp}" : "Passagem curta, lembrança longa: {surname} castiga {oOpp}",
        hat
          ? "Hat-trick no ex-clube: {surname} faz {oOpp} se arrepender"
          : brace ? "{matchGoalsExt} no reencontro: {surname} lembra {aoOpp} o que deixou escapar" : "Um gol e muitas lembranças: {surname} castiga {oOpp}",
        second
          ? "{opp} e {t:secondFormer} na conta: {surname} vira o terror dos ex-clubes"
          : serial ? "{surname} vira o terror dos ex-clubes: {ext:formerClubs} já pagaram a conta" : "{surname} não esquece o endereço: castigo exemplar no ex-clube",
        final ? "Logo na final: {surname} escreve a lei do ex em letras garrafais" : "{oOpp} conhece {surname} como ninguém, e mesmo assim não conseguiu pará-lo",
        "{surname} faz valer a lei do ex {deNovo} contra o antigo clube",
      ],
      shout: [
        "A LEI DO EX!",
        "EX QUE DÓI!",
        "VOLTOU PRA COBRAR!",
        respect ? "GOL DE CABEÇA BAIXA" : provoke ? "SEM DÓ NEM PIEDADE!" : mixed ? "PERDÃO E PROVOCAÇÃO" : "NÃO TEM AMIZADE!",
        hat ? "SACOLADA NO EX!" : brace ? "DOSE DUPLA NO EX!" : "RECADO ENTREGUE!",
        "NEM O EX ESCAPA!",
      ],
      subtitle: [
        seasons >= 2
          ? "Depois de {extf:seasonsAtFormer} temporadas defendendo {oOpp}, o camisa {shirt} {doClub} reencontrou o antigo clube e não aliviou."
          : seasons === 1
            ? "Uma temporada vestindo a camisa {doOpp} não bastou para criar piedade: o camisa {shirt} {doClub} foi para cima do antigo clube."
            : "A passagem {peloOpp} foi curta, mas o camisa {shirt} {doClub} fez questão de deixar a lembrança no placar.",
        serial
          ? "Na temporada {season}, foram {golsExt:formerGoals} contra ex-clubes: {ext:formerClubs} times que já tiveram {surname} no elenco pagaram a conta."
          : "Na temporada {season}, foram {golsExt:mainGoals} contra {oOpp}. Quem conhece a casa não bate na porta: entra.",
        respect
          ? "Ele não comemorou: abaixou a cabeça, ergueu as mãos em pedido de desculpas e foi aplaudido por quem um dia gritou o nome dele."
          : provoke
            ? "E comemorou na frente da antiga torcida, sem cerimônia. A vaia veio na hora, e a polêmica atravessou a semana."
            : mixed
              ? "Num gol, pediu desculpas à antiga torcida; no outro, soltou o grito. O reencontro mexeu com ele, e o estádio inteiro percebeu."
              : "Do lado {doClub}, festa. Do lado {doOpp}, aquele silêncio de quem já viu esse filme antes.",
        c.match
          ? won
            ? pens
              ? "{oClub} empatou em {score} e levou a melhor nos pênaltis, com o ex-jogador {doOpp} como personagem principal."
              : "{oClub} venceu por {score}, e o personagem da partida foi justamente quem um dia teve armário no vestiário do outro lado."
            : draw ? "O jogo terminou {score}, mas o assunto da rodada não foi o resultado: foi o gol do ex." : "{oClub} saiu derrotado, mas o gol do ex foi o lance mais compartilhado da rodada."
          : "O gol do ex foi o lance mais compartilhado da rodada.",
        "A torcida {doOpp} conhece bem o roteiro: ex-jogador em campo, bola na rede e o velho ditado confirmado mais uma vez.",
      ],
      lead: [
        "Ninguém revoga a lei do ex. Na temporada {season}, {player} reencontrou {oOpp}, o clube que já foi a casa dele, e fez o que a antiga torcida mais temia: balançou a rede.",
        seasons >= 2
          ? "Foram {extf:seasonsAtFormer} temporadas vestindo a camisa {doOpp}. Bastou um reencontro para {surname} mostrar que conhece cada atalho daquela defesa."
          : "{surname} conhece o caminho até o gol {doOpp} como quem conhece o corredor de casa, e provou isso no dia em que mais doeu.",
        respect
          ? "A bola entrou, os companheiros correram para o abraço e ele ficou parado, mãos levantadas, olhando para a arquibancada que um dia foi dele. {player} castigou {oOpp}, mas não comemorou."
          : provoke
            ? "{player} balançou a rede {doOpp}, correu em direção à antiga torcida e comemorou como se não houvesse amanhã. A arquibancada respondeu com vaia, e o lance virou o assunto da semana."
            : mixed
              ? "{player} viveu o reencontro com {oOpp} em dois tempos: segurou a comemoração num gol e explodiu no outro. A antiga torcida saiu do estádio sem saber se tinha recebido um carinho ou um tapa."
              : "Tem reencontro que termina em abraço no túnel. O de {player} com {oOpp} terminou com a bola no fundo da rede e a antiga torcida olhando para o chão.",
        second
          ? "{opp}, {t:secondFormer}: a temporada {season} de {player} teve cara de acerto de contas. Foram {golsExt:formerGoals} contra times que um dia o tiveram no elenco."
          : serial
            ? "A temporada {season} de {player} teve cara de acerto de contas: foram {golsExt:formerGoals} contra {ext:formerClubs} ex-clubes, a começar {peloOpp}."
            : "{golsExt:mainGoals} contra {oOpp} numa temporada só. Para {player}, o antigo clube virou o adversário preferido.",
        final
          ? "Era a final {daComp}, e do outro lado estava justamente {oOpp}, o antigo clube. O roteiro parecia escrito por alguém com senso de humor, e {surname} fez questão de cumprir a parte dele: marcou."
          : "No papel, era só mais um jogo {daComp}. Para {surname}, era o reencontro com {oOpp}. E ele tratou de transformar a data num capítulo à parte.",
      ],
      body: [
        (minute ? (brace || hat ? "O último dos {matchGoalsExt} saiu {minute}. " : "O gol saiu {minute}. ") : "")
          + "{surname} apareceu onde a defesa {doOpp} menos esperava, e quem já dividiu vestiário com ele sabia exatamente o que vinha. Ninguém chegou a tempo.",
        respect
          ? "Na hora da comemoração, a surpresa: {surname} parou, abaixou a cabeça e ergueu as mãos em direção à torcida {doOpp}. Os companheiros entenderam e o abraçaram em silêncio. Do lado de lá, parte da arquibancada respondeu com aplausos, coisa rara num reencontro desses."
          : provoke
            ? "Não houve cerimônia. {surname} correu em direção ao setor da torcida {doOpp}, bateu no escudo {doClub} e soltou o grito. A vaia foi imediata, copos voaram perto da bandeirinha de escanteio e o árbitro precisou chamar os dois capitães para conversar."
            : mixed
              ? "A cena dividiu até quem estava do lado dele: num gol, {surname} pediu desculpas à antiga torcida com as mãos levantadas; no outro, correu para a galera e soltou o grito. A torcida {doOpp} passou a semana discutindo qual das duas versões era a verdadeira."
              : "Depois do jogo, ele evitou polêmica: falou em respeito, em história, em \"coisas do futebol\". Mas o vídeo do gol circulou mais entre torcedores {doOpp} do que entre os torcedores {doClub}, e por motivos bem diferentes.",
        seasons >= 2
          ? "{surname} defendeu {oOpp} por {extf:seasonsAtFormer} temporadas. Conhece o roupeiro pelo nome, sabe onde fica cada placa do estádio e, pelo visto, também sabe por onde aquela defesa costuma deixar espaço."
          : seasons === 1
            ? "Foi só uma temporada vestindo a camisa {doOpp}, mas o suficiente para deixar amigos no vestiário e levar embora, na cabeça, um mapa completo do sistema defensivo."
            : "A passagem {peloOpp} durou pouco, e talvez por isso mesmo tenha ficado atravessada. Gente próxima ao jogador conta que ele circulou a data do reencontro no calendário assim que a tabela saiu.",
        second
          ? "E não foi só {oOpp}. Na lista de vítimas da temporada aparece outro ex-clube, {t:secondFormer}, e a conta fechou em {golsExt:formerGoals} contra times que já o tiveram no elenco. Nas redes, a estatística já ganhou apelido: \"lei do ex em série\"."
          : serial
            ? "E não foi só {oOpp}: ao todo, foram {golsExt:formerGoals} contra {ext:formerClubs} ex-clubes diferentes na temporada. Nas redes, a estatística já ganhou apelido: \"lei do ex em série\"."
            : "Contra {oOpp}, foram {golsExt:mainGoals} na temporada. É o tipo de número que a torcida {doClub} imprime, plastifica e cola na porta da geladeira.",
        "No vestiário {doOpp}, o clima foi de constrangimento. Um dirigente, sob reserva, admitiu que a saída do jogador \"podia ter sido conduzida de outro jeito\". Outro preferiu o clássico: \"a gente sabia que um dia isso ia acontecer\".",
        "{surname} fechou a temporada com {goalsText} e {assistsText} em {appsText}. Para a torcida {doOpp}, porém, só os gols do reencontro contam, e esses ninguém vai esquecer tão cedo.",
        c.match
          ? scoreLine(c) + " " + (won
            ? "O antigo clube saiu de campo com a sensação estranha de ter perdido para alguém que conhece o caminho do vestiário de olhos fechados."
            : draw
              ? "O empate teve gosto diferente para cada lado: alívio para {oOpp}, que evitou o pior, e orgulho para a torcida {doClub}, que viu a lei ser cumprida."
              : "A derrota doeu, mas o gol do ex sobreviveu ao resultado e foi o lance mais repetido da noite.")
          : "O resultado, no fim, virou detalhe. O que ficou foi a imagem do ex balançando a rede do antigo clube.",
        "A lei do ex não está no livro de regras e nunca passou pela análise do árbitro de vídeo, mas é cumprida com mais rigor que muito impedimento. {surname} acaba de acrescentar mais um caso à jurisprudência.",
      ],
      quote: [
        respect
          ? "Eu não ia comemorar. Aquela torcida me abraçou quando eu precisava. Fiz o meu trabalho, mas o coração tem memória."
          : provoke
            ? "Comemorei, sim. Eu visto a camisa {doClub} e essa torcida merece o meu grito. Quem vaiou tem o direito de vaiar; eu tenho o direito de comemorar."
            : mixed ? "Num gol eu segurei, por respeito. No outro, a emoção falou mais alto. Sou humano, não sou robô." : "Respeito muito a história que eu tenho lá. Mas hoje eu visto outra camisa, e jogo para ganhar.",
        "Todo mundo fala da lei do ex. Eu só queria jogar bem. Se a bola entrou, é porque tinha que entrar.",
        seasons >= 1
          ? "Tenho amigos lá até hoje, gente que eu considero família. Mandei mensagem para alguns depois do jogo. Uns responderam, outros ainda estão pensando."
          : "Passei pouco tempo lá, mas o suficiente para saber como eles jogam. Usei isso, claro. Quem não usaria?",
        "Ninguém sai de um clube sem deixar um pedaço lá. Hoje eu só fui buscar um pedacinho de volta.",
        serial ? "Já me falaram que eu tenho mania de fazer gol em ex-clube. Não é mania. É coincidência que se repete." : "Quando vi a tabela, eu sabia que esse jogo ia ser diferente. Dormi mal na véspera, confesso.",
        "Não guardo mágoa de ninguém. Mas gol é gol, e o vídeo desse eu vou guardar.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: provoke ? "Comemoração é com ele. O que eu peço é gol, e gol ele entregou." : "Eu sabia que ele ia jogar com uma motivação diferente. Só pedi que não perdesse a cabeça, e ele não perdeu." },
        { who: "Ex-companheiro {doOpp}", text: respect ? "Ele não comemorou, e isso diz muito sobre quem ele é. Mesmo assim, doeu." : "Eu avisei os zagueiros no vestiário: não deixa ele girar. Ele girou." },
        {
          who: "Torcedor símbolo {doOpp}",
          text: respect
            ? "Aplaudi, sim. O rapaz respeitou a camisa que já vestiu. Mas que dói, dói."
            : provoke ? "Comemorar na nossa cara? Aqui ele não pisa mais em paz. Tá anotado." : "Eu sabia. Todo mundo sabia. Ex-jogador contra a gente é gol certo, é praga antiga.",
        },
        { who: "Presidente {doOpp}", text: "Respeitamos a carreira dele. Futebol tem dessas coisas, e lei do ex não é desculpa para defesa mal posicionada. Nosso foco é o próximo jogo." },
      ],
      fans: {
        home: [
          "LEI DO EX NÃO FALHA KKKKKKK",
          "obrigado {opp} pelo estágio que vocês deram pra ele kkkk",
          "o ex chorando e a gente rindo, a vida é linda",
          "{surname} conhece a casa, entrou pela porta da frente",
          respect ? "nem comemorou e mesmo assim humilhou, classe" : provoke ? "comemorou na cara deles, é disso que eu gosto" : "quero ver a cara do presidente deles agora",
          repeatOffender ? "{golsExt:mainGoals} {noOpp} na temporada, isso já é perseguição kkkkk" : "o cara tá fazendo turnê de ex-clube",
          "manda o vídeo pro grupo da família que tem torcedor {doOpp}",
          "ex bom é ex que leva gol",
          serial ? "qual é o próximo ex? quero comprar ingresso" : "no próximo reencontro tem mais, pode anotar",
          hat ? "hat-trick no ex é falta de educação kkkk amei" : "camisa {shirt} vale ouro",
        ],
        away: [
          respect ? "pelo menos teve a decência de não comemorar" : provoke ? "comemorou na nossa cara, nunca mais pisa aqui" : "eu sabia que ia acontecer, sempre acontece",
          "aqui ele não fazia isso nem no treino",
          "nossa zaga dorme pra ex-jogador, impressionante",
          "lei do ex só existe contra a gente",
          "diretoria responsável por essa saída tem que ser cobrada",
          "mercenário, joga onde pagam mais",
          "eu tinha a camisa dele. tinha.",
        ],
      },
      takes: {
        hype: [
          "Gente, isso é a lei do ex na forma mais pura! O cara sabe a senha do wi-fi do CT deles, sabe o nome do cachorro do porteiro, e vai lá e fura a rede!",
          serial
            ? "{golsExt:formerGoals} contra ex-clubes numa temporada! Esse rapaz transformou o currículo numa lista de vítimas!"
            : "{golsExt:mainGoals} contra o mesmo ex-clube numa temporada! Isso não é coincidência, isso é carta registrada com aviso de recebimento!",
          respect
            ? "E o gesto de não comemorar? Isso é grandeza! Faz o gol e respeita a história. Craque dentro e fora de campo!"
            : provoke
              ? "E comemorou mesmo! Tem que comemorar! Ele defende outra camisa, a torcida dele merece o grito!"
              : "Esse é o jogador que todo técnico quer em jogo grande: ele cresce quando tem história em campo!",
        ],
        corneta: [
          "Lei do ex é desculpa de zagueiro preguiçoso. A defesa {doOpp} deixou ele sozinho e agora todo mundo quer fazer poesia.",
          provoke
            ? "Comemorar na cara da torcida que já pagou seu salário? Gol bonito, atitude feia. Faltou educação."
            : respect
              ? "Esse negócio de não comemorar é marketing. Pediu desculpa com a mão e fez o gol com o pé. Então pronto, né?"
              : "Quero ver fazer gol no ex quando o ex estiver jogando bem. Contra essa defesa {doOpp}, até eu marcava.",
          "Fez gol no ex, parabéns. E nos outros jogos? Lei do ex não ganha campeonato, não.",
        ],
        analysis: [
          "O que a lei do ex tem de verdade é informação. {surname} sabe como aquela defesa se comporta, quem sobe, quem demora a voltar, e atacou exatamente o setor onde a recomposição {doOpp} é mais lenta.",
          "Repara no posicionamento: ele se apresentou nas costas do volante o jogo todo, porque sabe que, naquele sistema, o volante sai para pressionar. Conhecimento de dentro.",
          "{goalsText} em {appsText} na temporada. A produção contra o ex-clube não é ponto fora da curva: é a confirmação de um jogador em grande fase.",
        ],
      },
      poll: [
        respect
          ? { question: "Jogador deve deixar de comemorar gol contra ex-clube?", yes: "Deve, é respeito", no: "Gol é pra comemorar", yesShare: 57 }
          : provoke
            ? { question: "{surname} errou ao comemorar na cara da antiga torcida?", yes: "Errou", no: "Fez certo", yesShare: 44 }
            : { question: "A lei do ex existe mesmo?", yes: "Existe", no: "É coincidência", yesShare: 82 },
        { question: "{oOpp} errou ao deixar {surname} sair?", yes: "Errou feio", no: "Foi o certo", yesShare: 73 },
        { question: "{surname} vai marcar de novo no próximo reencontro com {oOpp}?", yes: "Vai", no: "Agora marcam ele", yesShare: 61 },
      ],
      radio: [
        "É dele! É do ex! Aquele que já vestiu a camisa {doOpp}! A lei do ex está em vigor neste estádio!",
        "Pode chamar o tabelião, que essa lei está registrada e com firma reconhecida!",
        respect
          ? "Olha o gesto! Não comemora! Levanta as mãos para a torcida que um dia foi dele! Que momento, minha gente!"
          : provoke ? "E comemora na frente da torcida {doOpp}! Vai ter vaia, vai ter confusão, mas o gol ninguém tira!" : "Conhece a casa, conhece o caminho, sabe até onde guardam a chave! Gol do ex!",
        "{nick} não tem saudade de ninguém! Ninguém contesta, ninguém recorre: lei do ex!",
      ],
      chat: [
        "LEI DO EXXXXXX",
        "eu falei ontem aqui no grupo, quem viu viu",
        "o tio do meu cunhado é {doOpp} e saiu do grupo da família kkkkk",
        respect
          ? "nem comemorou o maluco, respeito demais"
          : provoke ? "ele comemorou na cara deles KKKKKKK" : mixed ? "pediu desculpa num e comemorou no outro, o coração ficou dividido kkkk" : "alguém viu a cara do técnico deles?",
        "printa o placar e manda pros amigos {doOpp}",
        repeatOffender ? "{golsExt:mainGoals} {noOpp} esse ano, tô passando mal" : "um ex por vez, sem pressa kkk",
        "quem foi o gênio deles que liberou esse cara?",
        serial ? "próximo ex na tabela é quem? já quero" : "quando é o próximo jogo contra eles?",
        "figurinha nova: {surname} segurando a placa LEI DO EX",
      ],
      notifications: [
        respect
          ? "Ex-capitão {doOpp}: \"Respeito eterno, irmão. Mas precisava fazer o gol?\""
          : provoke ? "Você foi marcado em 3,4 mil comentários da torcida {doOpp}. Melhor não abrir." : "Ex-companheiro {doOpp}: \"Precisava disso, parceiro? Abraço, seu ingrato\"",
        "Sua mãe: \"filho, fiquei feliz e com dó ao mesmo tempo\"",
        "+52 mil menções com a expressão \"lei do ex\"",
        "Empresário: \"Teu valor subiu. Lá do outro lado devem estar arrependidos\"",
        serial ? "Você foi marcado no vídeo \"Todos os gols dele contra ex-clubes\"" : "Página de memes publicou: \"Torcida {doOpp} assistindo ao próprio ex fazer gol\"",
      ],
      hashtags: ["LeiDoEx", "{surname}", "{clubAbbr}", "ExQueDói", respect ? "RespeitoAoEx" : provoke ? "SemDóDoEx" : "NãoTemAmizade", "ALeiNãoFalha"],
      tv: [
        "Ele já vestiu a camisa {doOpp}, conhece cada canto daquele estádio e, na temporada {season}, voltou para cobrar: {player} fez valer a lei do ex.",
        respect
          ? "Um gesto chamou atenção: depois de marcar contra o ex-clube, {surname} não comemorou e foi aplaudido pela antiga torcida."
          : provoke
            ? "A comemoração que virou polêmica: {surname} marcou contra o ex-clube e festejou na frente da antiga torcida. Teve vaia, teve bate-boca e teve muita repercussão."
            : mixed
              ? "Respeito num gol, grito no outro: o reencontro de {surname} com {oOpp} mexeu com as duas torcidas."
              : "O reencontro de {surname} com {oOpp} teve gol, teve provocação nas arquibancadas e teve aquele velho ditado confirmado.",
        serial
          ? "Levantamento da temporada: {surname} marcou {golsExt:formerGoals} contra ex-clubes. A lei do ex virou especialidade da casa."
          : "{golsExt:mainGoals} contra {oOpp} numa única temporada: veja os lances do ex que virou pesadelo do antigo clube.",
      ],
      cover: [
        "A lei do ex em pessoa",
        "{surname} e o reencontro que virou castigo",
        respect ? "O gol que ele não comemorou" : provoke ? "O grito que dividiu duas torcidas" : mixed ? "Entre o perdão e o grito" : "O ex que ninguém quer reencontrar",
      ],
    };
  },

  "academy-revenge": (c) => {
    const { pens, won, draw } = outcomeOf(c);
    const mood = moodOf(c);
    const respect = mood === "respect";
    const provoke = mood === "celebrate";
    const mixed = mood === "mixed";
    const main = c.seed.n.mainGoals ?? 0;
    const total = c.seed.n.formerGoals ?? main;
    const several = main >= 2;
    const others = total > main;
    // 0 = nunca teve uma temporada no profissional do clube formador (não dizer que foi dispensado).
    const seasons = c.seed.n.seasonsAtFormer ?? 0;
    const neverPro = seasons === 0;
    const proStint = seasons >= 2 ? "{extf:seasonsAtFormer} temporadas" : "uma temporada";
    const minute = Boolean(c.vars.minute);
    return {
      kicker: [
        "CRIA DA CASA",
        "DE VOLTA ÀS ORIGENS",
        "O FEITIÇO VIROU",
        respect ? "GOL COM SAUDADE" : provoke ? "GRITO NA ANTIGA CASA" : mixed ? "CORAÇÃO DIVIDIDO" : "ACERTO COM O PASSADO",
      ],
      title: [
        "{oOpp} formou, {oClub} colheu: {surname} castiga as origens",
        "O menino da base cresceu, e {oOpp} sentiu na pele",
        "{surname} volta à casa onde aprendeu a jogar e balança a rede",
        several ? "{golsExt:mainGoals} no clube que o formou: o aluno deu aula na própria escola" : "Gol contra a própria escola: {surname} castiga o clube onde começou",
        respect
          ? "{surname} marca no clube que o formou e pede desculpas a quem o viu crescer"
          : provoke
            ? "{surname} marca no clube que o formou e comemora sem pedir licença"
            : mixed ? "Entre o respeito e o grito: {surname} marca no clube onde começou" : "{surname} reencontra as origens e não tem piedade {doOpp}",
        neverPro ? "Saiu da base {doOpp} sem jogar no profissional. Voltou e marcou" : "Revelado {peloOpp}, {surname} volta como adversário e castiga a antiga casa",
        "Do alojamento ao castigo: {surname} marca contra {oOpp}",
        won ? "{oOpp} cai, e o algoz é cria da casa" : "Mesmo sem vitória, {surname} deixa o dele contra o clube que o formou",
        "Formado {noOpp}, {surname} devolve o investimento em forma de gol",
        respect ? "Contra a casa que o criou, {surname} marcou com o coração apertado" : "Contra a casa que o criou, {surname} não mostrou saudade",
      ],
      shout: [
        "CRIA DA CASA!",
        "O FEITIÇO VIROU!",
        "A BASE PAGOU!",
        "VOLTOU PRA ESCOLA!",
        respect ? "GOL DE CORAÇÃO APERTADO" : provoke ? "SEM PEDIR LICENÇA!" : "O ALUNO CRESCEU!",
        several ? "DEVER DE CASA FEITO!" : "LIÇÃO APRENDIDA!",
      ],
      subtitle: [
        neverPro
          ? "Formado nas categorias de base {doOpp}, o camisa {shirt} {doClub} saiu antes de ganhar uma temporada no time de cima. O reencontro foi resolvido no placar."
          : "Revelado {peloOpp}, onde jogou " + proStint + " no profissional, o camisa {shirt} {doClub} encarou o clube que o formou e não aliviou.",
        several
          ? "Foram {golsExt:mainGoals} contra {oOpp} na temporada {season}: o clube que o lapidou virou a vítima preferida."
          : "Um gol contra o clube onde começou já bastaria para virar notícia. Na temporada {season}, foram {golsExt:formerGoals} contra ex-clubes.",
        respect
          ? "Ele não comemorou. Olhou para a arquibancada, levantou as mãos e foi aplaudido por quem acompanhou seus primeiros passos."
          : provoke
            ? "E comemorou, de frente para a torcida que o viu crescer. Teve vaia, teve gente com os olhos marejados e teve quem nunca mais vá perdoar."
            : mixed
              ? "Num gol, pediu desculpas; no outro, soltou o grito. O reencontro com as origens mexeu com ele, e não havia como esconder."
              : "A torcida {doOpp} viu crescer o jogador que agora a castiga, e ninguém lá sabe direito se aplaude ou se lamenta.",
        c.match
          ? won
            ? pens ? "{oClub} levou a melhor nos pênaltis, e o clube formador caiu diante do próprio produto." : "{oClub} venceu, e o clube formador saiu de campo derrotado pelo próprio produto."
            : draw ? "O empate em {score} salvou {oOpp} da derrota, mas não da dor de ver a própria cria marcar." : "{oOpp} até ficou com o resultado, mas a imagem que sobrou foi a da cria da casa balançando a rede."
          : "Mais do que o resultado, ficou a imagem da cria da casa balançando a rede.",
        "Nas categorias de base {doOpp}, os garotos assistiram ao jogo no refeitório. Contam que alguns comemoraram em silêncio o gol do ex-colega.",
      ],
      lead: [
        neverPro
          ? "Foi {noOpp} que {player} aprendeu a bater na bola, a dividir e a sonhar. Na temporada {season}, ele voltou a encarar o clube onde começou, com outra camisa, e fez o gol que ninguém de lá queria ver."
          : "{player} subiu da base {doOpp}, jogou no time de cima e um dia foi embora. Na temporada {season}, o reencontro com o clube que o formou terminou do jeito que a torcida de lá mais temia: com a bola na rede.",
        "Todo clube sonha em ver suas crias brilharem. {oOpp} só não contava que o brilho de {surname} fosse aparecer justamente contra ele.",
        respect
          ? "O gol saiu e {surname} não correu. Ficou parado, de mãos levantadas, olhando para a torcida {doOpp}, o clube que o formou. Os aplausos vieram dos dois lados."
          : provoke
            ? "{surname} marcou contra o clube que o formou e não segurou nada: correu, gritou, bateu no escudo {doClub}. A torcida {doOpp}, que o viu de chuteira emprestada nos juniores, não perdoou."
            : mixed
              ? "{surname} marcou mais de uma vez contra o clube que o formou e reagiu de dois jeitos: num gol, pediu desculpas; no outro, explodiu. Foi contraditório como toda volta para casa."
              : "Há reencontros que se resolvem com um abraço no túnel. O de {surname} com {oOpp}, o clube onde ele começou, foi resolvido dentro da área.",
        "Do outro lado do campo, rostos conhecidos: o massagista que cuidou dele nos juniores, o treinador do sub-17 na tribuna. Só a camisa de {surname} era outra, e foi com ela que ele castigou {oOpp}.",
        several
          ? "{golsExt:mainGoals} contra {oOpp}, o clube onde ele começou. A temporada {season} de {player} teve um adversário favorito, e ele tinha o escudo que um dia esteve no peito dele."
          : "Na temporada {season}, {player} marcou contra {oOpp}, o clube onde começou, e fechou a conta com {golsExt:formerGoals} contra ex-clubes. O passado virou alvo.",
      ],
      body: [
        neverPro
          ? "{surname} chegou à base {doOpp} ainda garoto. Passou por peneira, alojamento, treino de manhã cedo e jogo preliminar em estádio vazio. Saiu antes de ganhar uma temporada no profissional, e levou consigo tudo o que aprendeu ali."
          : "{surname} fez a formação {noOpp} e chegou ao time de cima, onde jogou " + proStint + ". Conhece cada canto do CT, cada funcionário, cada vício daquela defesa.",
        (minute ? "O gol saiu {minute}. " : "")
          + "Quando a bola entrou, a transmissão procurou os antigos treinadores dele na tribuna. Um deles, o primeiro a apostar no garoto, cobriu o rosto com as mãos.",
        respect
          ? "Na comemoração, nada. {surname} levantou as mãos, abaixou a cabeça e pediu desculpas a quem o viu crescer. Parte da arquibancada {doOpp} respondeu com aplausos; outra parte, com um silêncio que doeu mais do que vaia."
          : provoke
            ? "Na comemoração, tudo. {surname} correu em direção à torcida {doOpp}, bateu no peito e soltou o grito. A vaia veio forte, e no dia seguinte o assunto nas rádios da cidade era um só: dá para comemorar contra o clube que te formou?"
            : mixed
              ? "As duas reações ficaram registradas: num gol, ele pediu desculpas com as mãos levantadas; no outro, correu para a galera. Nas redes, a torcida {doOpp} se dividiu entre quem guardou o primeiro gesto e quem nunca vai esquecer o segundo."
              : "Depois do jogo, ele evitou falar em revanche. Disse que tem gratidão pelo clube e que gol é gol. Mas quem conhece o jogador garante: a camisa daquele jogo foi guardada numa gaveta separada, longe de todas as outras.",
        "Nos bastidores {doOpp}, a pergunta voltou a circular: como um jogador formado em casa foi parar do outro lado sem que ninguém o segurasse? A diretoria, oficialmente, prefere falar em \"orgulho de ter formado o atleta\".",
        (several ? "Contra {oOpp}, foram {golsExt:mainGoals} na temporada." : "Contra {oOpp}, foi um gol só, mas daqueles que valem por uma temporada.")
          + (others
            ? " Somando os outros ex-clubes, {surname} chegou a {golsExt:formerGoals} contra times que já o tiveram no elenco."
            : " Para o departamento de base, é o tipo de estatística que entra no relatório com um asterisco."),
        "Na temporada, {surname} somou {goalsText} e {assistsText} em {appsText}. São números que a base {doOpp} vai continuar mostrando aos garotos nas palestras, agora com um misto de orgulho e incômodo.",
        c.match
          ? scoreLine(c) + " " + (won
            ? "O clube formador perdeu para o próprio produto, e não há relatório de captação que explique isso."
            : draw
              ? "O empate evitou a derrota, mas não a cena que mais doeu: a cria da casa balançando a rede do lado errado."
              : "{oOpp} saiu com o resultado, mas sem paz: a cria da casa deixou sua marca no placar.")
          : "O resultado virou detalhe. O que ficou foi a cria da casa balançando a rede do lado errado.",
        "A família assistiu dividida. O pai, segundo amigos, vestiu a camisa {doClub} por cima de uma camiseta antiga do clube formador. \"Coração de pai não escolhe lado\", resumiu.",
      ],
      quote: [
        respect
          ? "Eu não ia comemorar. Foi lá que eu aprendi tudo. Tem gente naquele clube que me deu carona para o treino quando eu não tinha dinheiro da passagem."
          : provoke
            ? "Gratidão eu tenho e sempre vou ter. Mas dentro de campo eu defendo quem confia em mim agora. Por isso comemorei."
            : mixed
              ? "Num gol eu segurei, no outro não deu. Foi a emoção de estar ali, de lembrar de tudo o que eu vivi naquele clube."
              : "Tenho gratidão eterna por aquele clube. Mas hoje eu visto outra camisa, e jogo para vencer.",
        "Entrei naquele CT ainda criança, com uma mochila nas costas e uma chuteira furada. Voltar ali como adversário é estranho, não vou mentir.",
        neverPro
          ? "Não cheguei a ter minha chance no profissional de lá. Faz parte. O futebol dá voltas, e hoje a volta passou por aqui."
          : "Vivi coisas lindas no profissional de lá. Isso ninguém apaga, nem esse gol.",
        "Quem me formou me ensinou a fazer gol. Eu fiz. Acho que eles ficaram orgulhosos, do jeito deles.",
        "Mandei mensagem para o meu primeiro treinador depois do jogo. Ele respondeu com uma carinha brava e um coração.",
        "Não é vingança. Não tenho nada contra ninguém lá. É só futebol, e o futebol às vezes é cruel.",
      ],
      voices: [
        { who: "Ex-treinador da base {doOpp}", text: "Eu vi esse menino chegar. Sabia que ia longe. Só não precisava ir tão longe justamente contra a gente." },
        { who: "Técnico {doClub}", text: "Avisei antes: esse jogo é diferente para ele. Ele jogou com o coração e com a cabeça, e as duas coisas funcionaram." },
        { who: "Diretor da base {doOpp}", text: "É um orgulho ter formado um atleta desse nível. Hoje dói, mas amanhã a gente usa o exemplo dele com os garotos." },
        {
          who: "Mãe do jogador",
          text: respect
            ? "Ele me ligou depois e disse: mãe, eu não consegui comemorar. Eu chorei junto."
            : provoke
              ? "Ele comemorou, e eu entendo. Mas na arquibancada tinha gente que levou ele para treinar a vida inteira."
              : "Fiquei dividida. Meu filho fazendo gol no clube que abriu as portas para ele. Chorei duas vezes.",
        },
      ],
      fans: {
        home: [
          "obrigado base {doOpp} pelo presente kkkk",
          "cria deles, ídolo nosso",
          "o professor levando aula do aluno",
          respect ? "nem comemorou, que classe. mas o gol tá lá" : provoke ? "comemorou na cara da escola dele kkkkk sem dó" : "quero ver a base deles formar outro desse",
          several ? "{golsExt:mainGoals} no time que formou ele, roteiro de filme" : "um gol só e a cidade deles em luto kkkk",
          "o cara sabe até o nome da tia do refeitório deles",
          "{surname} é nosso agora, aceitem",
          "jogaram fora uma joia e a joia voltou pra cobrar",
          "formaram pra gente, obrigado pelo serviço",
          "camisa {shirt} com diploma {doOpp} kkkkk",
        ],
        away: [
          "dói mais porque é nosso",
          respect ? "pelo menos respeitou. ainda é cria" : provoke ? "comemorar contra quem te deu tudo? ingrato" : "a gente forma e os outros aproveitam, sempre assim",
          "quem deixou esse menino sair tem nome e sobrenome",
          "na base ele era reserva, juro",
          "nossa base virou fábrica de carrasco",
          "um dia ele volta pra casa, vocês vão ver",
          "não foi ele, foi a nossa zaga que é horrível",
        ],
      },
      takes: {
        hype: [
          "Isso é futebol na veia! O menino que aprendeu a jogar naquele CT volta e balança a rede dos próprios professores! Nenhum roteirista escreveria isso!",
          "Se eu sou torcedor {doOpp}, eu fico dividido: raiva pelo gol, orgulho pela formação. Esse rapaz saiu de lá, gente!",
          several ? "{golsExt:mainGoals} contra o clube que o formou! O aluno passou de ano com nota máxima!" : "Um gol contra a própria escola! O aluno passou de ano com louvor!",
        ],
        corneta: [
          "A culpa é de quem não segurou. Clube que não cuida da própria base merece levar gol da própria base.",
          provoke
            ? "Comemorar contra o clube que te deu chuteira, comida e alojamento? Gol bonito, atitude pequena."
            : respect
              ? "Não comemorou? Para de cena. Respeito mesmo seria ter jogado a carreira inteira lá."
              : "Vingança da base, lei do ex, tudo papo. O zagueiro dormiu, ele fez. Fim.",
          "Fez gol no clube formador e já querem estátua. Quero ver repetir isso numa decisão de verdade.",
        ],
        analysis: [
          "Ele cresceu dentro daquela metodologia. Sabe como aquele time pressiona, quando a linha sobe e onde abre espaço. É vantagem de informação, e ele soube usar.",
          "{goalsText} em {appsText}. O desempenho contra o clube formador é só a vitrine mais emotiva de uma temporada muito consistente.",
          neverPro
            ? "Esse caso escancara um problema antigo: a transição da base para o profissional. O clube formou, mas não abriu espaço, e o produto acabado está brilhando do outro lado."
            : "Repara que ele joga hoje com mais liberdade do que tinha lá. Amadureceu longe, e o clube formador viu o produto acabado do outro lado.",
        ],
      },
      poll: [
        { question: "Jogador pode comemorar gol contra o clube que o formou?", yes: "Pode, é profissional", no: "Não, é falta de respeito", yesShare: 48 },
        { question: "{oOpp} deveria tentar trazer {surname} de volta?", yes: "Traz de volta", no: "Página virada", yesShare: 64 },
        { question: "A base {doOpp} vai revelar outro jogador desse nível?", yes: "Vai", no: "Difícil", yesShare: 41 },
      ],
      radio: [
        "Cria da casa! Aprendeu a chutar ali e acaba de chutar contra eles!",
        "É o feitiço contra o feiticeiro, minha gente! A base formou, a base sofreu!",
        respect
          ? "Não comemora! Pede desculpas para a casa onde cresceu! Isso arrepia!"
          : provoke ? "E comemora! Na frente de quem viu ele crescer! Vai dar o que falar!" : "Conhece aquele gramado desde o tempo do dente de leite!",
        "Alô, categorias de base {doOpp}! Estão vendo o que vocês ensinaram?",
      ],
      chat: [
        "CRIA DELES KKKKKKK",
        "imagina formar o cara e tomar gol dele",
        respect ? "não comemorou, respeito. mas agora é nosso" : provoke ? "a comemoração na cara deles vai virar figurinha" : "alguém tem o vídeo da reação da torcida deles?",
        "meu vizinho é sócio {doOpp} e fechou a janela kkkk",
        "o cara veio de lá, sabia de tudo",
        "printa e manda no grupo da firma",
        "base deles é boa mesmo, pena que formam pra gente",
        several ? "{golsExt:mainGoals} {noOpp} só esse ano" : "quando é o próximo jogo contra eles?",
        "aposto que o coordenador da base deles tá relendo os relatórios agora",
      ],
      notifications: [
        "Seu primeiro treinador: \"Orgulho e raiva. Nessa ordem.\"",
        "Grupo dos juniores: \"lembra de você chorando no alojamento? olha você agora\"",
        respect ? "Diretoria {doOpp} publicou: \"Formado aqui. Respeitado sempre.\"" : "Diretoria {doOpp} publicou: \"Formado aqui. Sempre será.\"",
        "+41 mil novos seguidores desde o apito final",
        "Sua mãe: \"guardei o recorte do jornal junto com a foto da sua primeira peneira\"",
      ],
      hashtags: ["CriaDaCasa", "{surname}", "{clubAbbr}", "FeitiçoContraOFeiticeiro", "ABaseCobra", "DeVoltaÀsOrigens"],
      tv: [
        "Ele aprendeu a jogar {noOpp}. Na temporada {season}, {player} voltou a encarar o clube formador e balançou a rede.",
        respect
          ? "Gol sem comemoração: formado {noOpp}, {surname} marcou contra o clube que o revelou e pediu desculpas à antiga torcida."
          : provoke
            ? "Formado {noOpp}, {surname} marcou contra o clube que o revelou e comemorou na frente da antiga torcida. A cena dividiu opiniões."
            : "Formado na base {doOpp}, {surname} fez a antiga casa sofrer. Veja os gols e a reação da arquibancada.",
        "Cria da casa, carrasco do outro lado: a história de {surname} contra o clube onde tudo começou.",
      ],
      cover: ["O filho que voltou para cobrar", "{surname} e a casa onde tudo começou", "Feito em casa, gol do outro lado"],
    };
  },

  "betrayal-goal": (c) => {
    const { won, draw } = outcomeOf(c);
    const mood = moodOf(c);
    const respect = mood === "respect";
    const provoke = mood === "celebrate";
    const mixed = mood === "mixed";
    const many = (c.seed.n.formerGoals ?? 1) >= 2;
    // Com clássico: o clube traído é rival do clube atual (ele cruzou a linha do clássico).
    const named = Boolean(c.seed.derby);
    const minute = Boolean(c.vars.minute);
    return {
      kicker: ["O TRAIDOR", "FERIDA ABERTA", named ? "TROCOU DE LADO" : "SEM PERDÃO", respect ? "DESCULPA RECUSADA" : provoke ? "PROVOCAÇÃO TOTAL" : "CLIMA DE GUERRA"],
      title: [
        "O traidor voltou e marcou: {surname} fere {oOpp} de novo",
        named ? "Trocou de lado no {derby} e marcou no antigo clube: {surname}, o vilão" : "Ele trocou {oOpp} por um rival. Agora, faz gol neles",
        "Judas de chuteira: {surname} marca e a torcida {doOpp} não perdoa",
        many ? "{golsExt:formerGoals} no clube que o chama de traidor: {surname} não tem remorso" : "Um gol, nenhum perdão: {surname} castiga {oOpp}",
        respect
          ? "Pediu desculpas, não adiantou: {surname} marca e ouve coro de traidor"
          : provoke
            ? "{surname} marca, comemora na cara e a torcida {doOpp} explode"
            : mixed ? "Desculpas num gol, provocação no outro: {surname} acende o barril" : "Segurança reforçada, faixa na arquibancada e gol do traidor",
        "Máscara, faixa e vaia: nada parou {surname} contra {oOpp}",
        won ? "{oOpp} cai diante do ex-ídolo que virou inimigo" : "Nem o resultado alivia: o gol do traidor é o que {oOpp} não esquece",
        "Escolta, vaia e gol: a noite em que {surname} enfrentou o ódio {doOpp}",
        "A torcida {doOpp} chamou de traidor. Ele respondeu com gol",
        named ? "O {derby} pega fogo: o desertor fez o dele" : "O desertor voltou, e voltou cobrando",
      ],
      shout: [
        "JUDAS!",
        "TRAÍRA!",
        "O TRAIDOR ATACA!",
        "O BEIJO DE JUDAS",
        respect ? "PERDÃO NEGADO!" : provoke ? "COMEMOROU NA CARA!" : "TRINTA MOEDAS!",
        many ? "TRAIÇÃO EM SÉRIE!" : "NEM PEDIU LICENÇA!",
      ],
      subtitle: [
        "O camisa {shirt} {doClub} trocou {oOpp} por um rival e nunca foi perdoado pela antiga torcida. Na temporada {season}, deu um novo motivo para o apelido de traidor durar.",
        many
          ? "Foram {golsExt:formerGoals} contra o antigo clube na temporada, cada um recebido com uma vaia mais alta que a anterior."
          : "Foi um gol só, mas suficiente para transformar o estádio num caldeirão de xingamentos.",
        respect
          ? "Ele não comemorou e pediu desculpas com as mãos levantadas. A arquibancada respondeu com mais vaia: gesto nenhum apaga a assinatura com o rival."
          : provoke
            ? "E ele comemorou de frente para a antiga torcida. Foi o que bastou para o jogo ser interrompido por objetos atirados no gramado."
            : mixed
              ? "Pediu desculpas num gol e comemorou no outro. Para a antiga torcida, as duas coisas soaram como deboche."
              : "Na saída, passou pelo túnel sob uma chuva de xingamentos, sem olhar para trás.",
        named
          ? "No {derby}, ele já era o vilão antes de a bola rolar. Depois do gol, virou o inimigo público número um."
          : "Ele entrou em campo sob vaia e saiu sob uma vaia ainda maior. No meio disso, fez o gol.",
        c.match
          ? won
            ? "{oClub} venceu, e a antiga torcida saiu do estádio com dois motivos para odiá-lo."
            : draw ? "O jogo terminou empatado, mas para a antiga torcida o placar que importa é outro: o gol do traidor." : "{oOpp} saiu com o resultado, mas o gol do traidor estragou a festa."
          : "Para a antiga torcida, o resultado pouco importa: o que fica é o gol do traidor.",
      ],
      lead: [
        "A torcida {doOpp} passou a semana preparando a recepção. {player} passou a semana preparando a resposta, e ela terminou no fundo da rede.",
        named
          ? "Ele cruzou a linha que divide o {derby}, e a antiga torcida nunca perdoou. Na temporada {season}, {player} deu mais um motivo: marcou contra {oOpp}."
          : "Para a torcida {doOpp}, {player} tem outro nome desde que assinou com um rival: traidor. Na temporada {season}, o traidor voltou e marcou.",
        respect
          ? "{player} marcou contra {oOpp}, o clube que ele trocou por um rival, e não comemorou. Levantou as mãos, pediu desculpas. Não adiantou: para quem estava na arquibancada, traição não se apaga com gesto."
          : provoke
            ? "{player} marcou contra {oOpp}, o clube que ele trocou por um rival, e comemorou de frente para a antiga torcida. Foi como jogar gasolina numa fogueira que nunca se apagou."
            : mixed
              ? "{player} marcou contra {oOpp} e reagiu de dois jeitos: num gol, pediu desculpas; no outro, soltou o grito. A antiga torcida não aceitou nenhum dos dois."
              : "Segurança reforçada no hotel, escolta até o vestiário e um aviso da polícia antes da partida. Nada disso impediu {player} de fazer o que a antiga torcida mais temia.",
        "Tem jogador que volta ao antigo estádio e ganha placa comemorativa. {surname} ganhou uma faixa com a palavra TRAIDOR, e devolveu com um gol.",
        many
          ? "{golsExt:formerGoals} contra o clube que o chama de Judas. A temporada {season} de {player} foi, para a torcida {doOpp}, um pesadelo com rosto conhecido."
          : "Um gol contra o clube que o chama de Judas. Para a torcida {doOpp}, foi o suficiente para reabrir uma ferida que nunca fechou.",
      ],
      body: [
        "A semana foi de clima pesado. A polícia reforçou o esquema de segurança, o treino da véspera foi fechado e {surname} só falou com a imprensa por meio da assessoria.",
        "Na arquibancada, a antiga torcida caprichou: uma faixa gigante com a palavra TRAIDOR, máscaras com o rosto dele e chifres desenhados, notas falsas com a cara dele e um coro ensaiado que começou antes do aquecimento.",
        (minute ? "O gol saiu {minute}. " : "")
          + "A bola entrou e, por um segundo, o estádio inteiro ficou em silêncio. Depois veio o barulho, só que do pior tipo.",
        respect
          ? "Ele não comemorou. Levantou as mãos, pediu desculpas, olhou para o setor onde um dia ficava a faixa com o nome dele. Não adiantou: a vaia ficou ainda mais alta, e o coro de \"Judas\" acompanhou cada toque dele na bola até o apito final."
          : provoke
            ? "E ele comemorou. Correu em direção à antiga torcida, bateu no escudo {doClub} e abriu os braços. Isqueiros, copos e moedas voaram, o jogo ficou parado e o árbitro anotou tudo na súmula."
            : mixed
              ? "Num gol, ele levantou as mãos e pediu desculpas. No outro, correu para a galera e bateu no escudo {doClub}. A antiga torcida não perdoou nenhuma das duas versões, e as redes passaram a semana discutindo qual era a verdadeira."
              : "Na saída de campo, ele passou pelo túnel sob uma chuva de xingamentos. Não olhou para trás. Para quem estava na arquibancada, nem precisava: o recado já tinha sido dado.",
        named
          ? "A transferência que deu origem a tudo segue como um dos capítulos mais doloridos da história do {derby}. Para um lado, foi uma escolha profissional. Para o outro, foi uma facada nas costas."
          : "A saída dele {doOpp} rumo a um rival nunca foi digerida. Para ele, foi uma decisão de carreira. Para a antiga torcida, foi uma traição que não prescreve.",
        many
          ? "Na temporada, foram {golsExt:formerGoals} contra o antigo clube. Cada um deles foi recebido como uma provocação pessoal, com ou sem comemoração."
          : "Foi o único gol dele contra o antigo clube na temporada. Para a antiga torcida, pesou como uma goleada.",
        c.match
          ? scoreLine(c) + " " + (won
            ? "Para a torcida {doClub}, foi uma noite perfeita. Para a antiga torcida, foi a confirmação de que o traidor ainda sabe onde dói."
            : draw
              ? "O empate não apagou nada. O assunto na saída do estádio era um só, e tinha nome e sobrenome."
              : "A derrota {doClub} virou detalhe nas redes. O que viralizou foi o gol do traidor, repetido à exaustão pelos dois lados.")
          : "O resultado virou detalhe nas redes. O que viralizou foi o gol do traidor, repetido à exaustão pelos dois lados.",
        "Depois do jogo, a diretoria {doOpp} soltou nota pedindo \"respeito a todos os atletas\" e, na mesma frase, lembrando que \"a história do clube é maior do que qualquer jogador\". A torcida organizada respondeu com outra faixa, ainda maior.",
      ],
      quote: [
        respect
          ? "Não comemorei porque tenho respeito pela história que vivi lá. Se mesmo assim me chamam de traidor, paciência."
          : provoke
            ? "Me chamam de traidor faz tempo. Hoje eu respondi do único jeito que eu sei: com gol, e com grito."
            : mixed
              ? "Num gol pedi desculpa, no outro a raiva falou mais alto. Depois de tudo o que eu ouvi, não sou de pedra."
              : "Eu tomei uma decisão de carreira. Quem me xinga hoje um dia vai entender.",
        "Traidor é quem promete e não cumpre. Eu nunca prometi o que não podia cumprir.",
        "Ouvi tudo. A faixa, o coro, a máscara. Guardei e usei como combustível.",
        "Minha família não consegue ir a jogo lá até hoje. Isso dói mais do que qualquer vaia.",
        "Eu não escolhi ser odiado. Escolhi um projeto. O resto, o futebol decide.",
        "Respeito a torcida deles. Mas hoje meu compromisso é com {oClub}, e eu cumpri.",
      ],
      voices: [
        { who: "Presidente {doOpp}", text: "Não vou comentar sobre esse atleta. Nossa história é maior do que qualquer um que saiu pela porta dos fundos." },
        {
          who: "Líder de torcida organizada {doOpp}",
          text: provoke
            ? "Comemorou na nossa cara. Ele sabe que aqui não tem mais perdão, nem nesta vida nem na próxima."
            : respect ? "Pedir desculpa depois de fazer o gol? Guarda pra você. Aqui ele é Judas e vai morrer Judas." : "Pode fazer cem gols. Pra gente, ele vai ser sempre o Judas.",
        },
        { who: "Técnico {doClub}", text: "Eu pedi tranquilidade porque sabia do ambiente. Ele respondeu como profissional: fazendo o trabalho dele." },
        { who: "Ex-companheiro {doOpp}", text: "No vestiário, a gente entende as escolhas de cada um. Na arquibancada, é outra história." },
      ],
      fans: {
        home: [
          "o traidor deles é o nosso herói kkkkk",
          "chamaram de judas e tomaram gol do judas",
          "faixa linda, pena que não defende chute",
          "{surname} leu a faixa e respondeu na rede, cinema",
          respect
            ? "pediu desculpa e xingaram mesmo assim, gente sem coração"
            : provoke ? "comemorou de frente pra eles, PERFEITO" : mixed ? "um gol com respeito e outro com raiva, o cara é completo kkkk" : "nem olhou pra torcida deles, frieza total",
          named ? "no {derby} não tem perdão, ele aprendeu rápido" : "trocou de lado e escolheu o lado certo",
          "segurança reforçada pra proteger ele, quem precisava era o goleiro deles",
          "pode chamar de traidor, a gente chama de camisa {shirt}",
          "o choro deles é música",
          many ? "{golsExt:formerGoals} no ex-time. traidor em série kkkk" : "um gol só e já tão compondo música nova pra xingar ele",
        ],
        away: [
          "JUDAS",
          "trinta moedas e agora isso",
          "nunca mais pisa aqui em paz",
          "traíra, mercenário, sem vergonha",
          respect ? "pedir desculpa depois de fazer o gol é deboche" : provoke ? "comemorou na nossa cara, isso não fica assim" : "nem olhou pra torcida, covarde",
          "um dia ele vai se arrepender e vai querer voltar, aí vocês vão ver",
          "a culpa é de quem deixou ele ir pro rival",
        ],
      },
      takes: {
        hype: [
          "Isso é sangue frio! Estádio inteiro xingando, faixa, máscara, e o cara vai lá e faz! Personalidade é isso!",
          respect
            ? "E ainda pediu desculpas! Fez o gol e mostrou respeito. Quem chama esse cara de traidor não viu o gesto!"
            : provoke ? "E comemorou! Na cara! Isso é postura de quem não deve nada a ninguém!" : "Ninguém joga bem num ambiente desses. Ele jogou. Isso separa o bom jogador do jogador grande!",
          named ? "O {derby} ganhou um personagem para a próxima década! Cada reencontro agora vai ser uma novela!" : "Esse reencontro virou um clássico particular. Pode anotar: o próximo vai ter estádio lotado só para vaiar!",
        ],
        corneta: [
          "Traidor é traidor. Pode fazer gol, pode pedir desculpa, pode chorar. Quem troca pelo rival sabe o preço.",
          "Esse gol só saiu porque a defesa {doOpp} estava mais preocupada em xingar do que em marcar.",
          provoke
            ? "Comemorar na cara de quem já cantou o seu nome? Isso não é personalidade, é provocação barata."
            : "Esse papo de traição é exagero de torcedor. É profissional, foi para onde o projeto era melhor. Agora, que o gol foi feio, foi.",
        ],
        analysis: [
          "Tecnicamente, ele usou o que sabe daquele sistema: o lateral sobe sem cobertura e o volante demora a fechar. Atacou exatamente ali.",
          "Ambiente hostil costuma derrubar rendimento. O dele subiu. Na temporada, foram {goalsText} em {appsText}, e esse jogo ajuda a explicar a personalidade por trás dos números.",
          "O clube acertou ao blindar o jogador durante a semana: menos entrevista, treino fechado, nada de redes sociais. Chegou ao jogo focado.",
        ],
      },
      poll: [
        { question: "{surname} é traidor?", yes: "É traidor", no: "É profissional", yesShare: 52 },
        respect
          ? { question: "Pedir desculpas depois do gol muda alguma coisa?", yes: "Muda", no: "Não muda nada", yesShare: 34 }
          : provoke
            ? { question: "Foi certo comemorar na cara da antiga torcida?", yes: "Foi certo", no: "Passou do ponto", yesShare: 41 }
            : { question: "A antiga torcida exagerou na recepção?", yes: "Exagerou", no: "Ele mereceu", yesShare: 46 },
        { question: "{oOpp} um dia vai perdoar {surname}?", yes: "Um dia", no: "Nunca", yesShare: 12 },
      ],
      radio: [
        "Ele ouviu de tudo durante a semana e responde com a bola na rede!",
        "O homem que eles chamam de traidor acaba de calar o estádio!",
        respect ? "Não comemora! Levanta as mãos, pede desculpas! Mas a vaia não para!" : provoke ? "E comemora na frente deles! Vai pegar fogo isso aqui!" : "Pode xingar, pode vaiar, o placar não ouve!",
        named ? "O {derby} tem um vilão novo, e ele acaba de marcar!" : "Ele trocou de lado, e o lado de lá acaba de sentir!",
      ],
      chat: [
        "JUDAS FEZ KKKKKKKKKKK",
        "vi a faixa deles na TV, gastaram dinheiro à toa",
        "alguém tem o vídeo da torcida deles na hora do gol?",
        respect ? "pediu desculpa e mesmo assim chamaram de judas, gente doente" : provoke ? "a comemoração dele vai virar figurinha agora" : "frieza total, nem olhou pra eles",
        "meu primo é {doOpp} e me bloqueou",
        "vai ter segurança reforçada no próximo também, certeza",
        "traidor pra eles, ídolo pra gente",
        "a máscara de judas esgotou na internet kkkk",
        "se fizer no próximo eu tatuo",
      ],
      notifications: [
        "Assessoria: \"Evite as redes hoje. Está pesado.\"",
        "Segurança do clube: \"Saída pelo portão lateral, o carro já está esperando\"",
        "Mais de mil comentários com a palavra \"Judas\" no seu último post",
        "Sua mãe: \"filho, me liga. Vi a faixa na TV e fiquei nervosa\"",
        "Empresário: \"Polêmica vende. Teu nome é o mais buscado do dia\"",
      ],
      hashtags: ["Judas", "{surname}", "{clubAbbr}", "Traíra", "OTraidorVoltou", "FeridaReaberta"],
      tv: [
        "Clima pesado, segurança reforçada e gol do ex: {surname}, chamado de traidor pela antiga torcida, marcou contra {oOpp}.",
        respect
          ? "Ele pediu desculpas, mas a antiga torcida não aceitou: {surname} marcou contra {oOpp} e ouviu coro de traidor até o fim."
          : provoke
            ? "A comemoração que incendiou o estádio: {surname} marcou contra o antigo clube e festejou na frente da torcida que o chama de traidor."
            : "Faixas, máscaras e vaia: veja como foi o reencontro de {surname} com a torcida que nunca o perdoou.",
        named
          ? "O {derby} ganhou mais um capítulo: o jogador que trocou de lado marcou contra o antigo clube."
          : "Ele trocou {oOpp} por um rival e nunca foi perdoado. Agora, marcou contra o ex-clube. Veja as imagens.",
      ],
      cover: ["O vilão que eles criaram", "{surname} e o peso de ser chamado de traidor", "Faixa, máscara e gol"],
    };
  },

  "loan-vs-parent": (c) => {
    const { won, draw } = outcomeOf(c);
    const mood = moodOf(c);
    const respect = mood === "respect";
    const provoke = mood === "celebrate";
    const mixed = mood === "mixed";
    const many = (c.seed.n.parentGoals ?? 1) >= 2;
    const minute = Boolean(c.vars.minute);
    return {
      kicker: ["SAIA JUSTA", "CONTRA O DONO DO PASSE", "EMPRESTADO E LETAL", "VOLTA OU NÃO VOLTA?"],
      title: [
        "Emprestado, {surname} marca contra o próprio dono do passe",
        "{oParent} empresta, {surname} castiga: o tiro saiu pela culatra",
        "Gol contra o patrão: {surname} fura {oParent}",
        "Mordeu a mão que o alimenta: {surname} marca contra {oParent}",
        many ? "{golsExt:parentGoals} contra o clube dono do passe: {surname} manda recado" : "Um gol, um recado: {surname} castiga o clube que o emprestou",
        won ? "{oParent} perde para o próprio jogador" : "{surname} marca contra {oParent}, e a diretoria fica sem graça",
        "Saia justa: dirigentes {doParent} assistem ao gol do jogador que emprestaram",
        "Volta ou não volta? {surname} marca contra {oParent} e esquenta a conversa",
        "Cedido {aoClub}, {surname} balança a rede de quem o cedeu",
        "O jogador é {doParent}, mas o gol foi {doClub}",
      ],
      shout: ["FOGO AMIGO!", "TIRO NO PÉ!", "SAIU PELA CULATRA!", "MORDEU A MÃO!", "GOL NO PATRÃO!", many ? "DE NOVO NO PATRÃO!" : "RECADO DADO!"],
      subtitle: [
        "Emprestado {peloParent} {aoClub}, o camisa {shirt} marcou contra o clube que é dono do seu passe, e a cena constrangeu a tribuna.",
        many
          ? "Foram {golsExt:parentGoals} contra {oParent} na temporada {season}. O empréstimo saiu caro para quem emprestou."
          : "Um gol só, mas daqueles que fazem dirigente olhar para o chão.",
        c.match
          ? won
            ? "{oClub} venceu, e {oParent} perdeu para um jogador que ainda é seu."
            : draw
              ? "O jogo terminou {score}, e o empate teve gosto amargo para {oParent}: o gol que custou a vitória foi do próprio jogador."
              : "{oParent} até venceu, mas o gol do jogador emprestado estragou a tarde na tribuna."
          : "O resultado pouco importou na tribuna: o gol foi do jogador que o clube emprestou.",
        "A pergunta que ficou no ar: {oParent} vai querer {surname} de volta no fim do empréstimo, ou o empréstimo virou vitrine?",
        respect
          ? "Ele não comemorou: levantou as mãos para a torcida {doParent}, que respondeu com aplausos meio sem graça."
          : provoke
            ? "E comemorou com vontade, de frente para a tribuna onde estavam os dirigentes que o emprestaram."
            : "Na comemoração, apontou para o escudo {doClub}. Na tribuna, os dirigentes {doParent} não sabiam para onde olhar.",
      ],
      lead: [
        "{oParent} emprestou {player} {aoClub} para ele ganhar minutos e experiência. Ganhou. E usou parte dela para marcar contra {oParent}.",
        "Na tribuna, os dirigentes {doParent} se entreolharam. Em campo, o jogador que pertence ao clube deles acabava de balançar a rede deles. {player} viveu na temporada {season} a situação mais desconfortável do futebol: castigar o próprio patrão.",
        "Todo empréstimo tem uma cláusula não escrita: não envergonhar o dono do passe. {player} pulou essa parte do contrato.",
        many
          ? "{golsExt:parentGoals} contra o clube que é dono do seu passe. Na temporada {season}, {player} transformou o empréstimo {aoClub} num constrangimento para {oParent}."
          : "Bastou um gol para o empréstimo de {player} {aoClub} virar assunto de bastidor {noParent}.",
        "Ele treinou naquele CT, conhece aquele vestiário e ainda tem contrato com aquele clube. Mesmo assim, ou justamente por isso, {player} fez o gol que {oParent} não queria ver.",
      ],
      body: [
        (minute ? "O gol saiu {minute}. " : "")
          + "Quando a bola entrou, a câmera da transmissão foi direto para a tribuna, onde o diretor de futebol {doParent} cruzou os braços e não esboçou reação.",
        respect
          ? "{surname} não comemorou. Levantou as mãos em sinal de respeito para a torcida {doParent}, que, depois de alguns segundos de silêncio, aplaudiu. Afinal, o jogador ainda é deles."
          : provoke
            ? "{surname} comemorou com vontade, correndo para a torcida {doClub}. Na arquibancada {doParent}, a reação foi uma mistura de vaia e riso nervoso: afinal, o jogador ainda é deles."
            : mixed
              ? "Num gol, ele pediu desculpas à torcida {doParent}; no outro, correu para a galera {doClub}. A diretoria {doParent} assistiu às duas cenas sem saber qual delas preferia."
              : "Na comemoração, ele apontou para o escudo {doClub} e, logo depois, levantou as mãos para a torcida {doParent}. Gesto de quem sabe que, no fim do ano, pode estar voltando.",
        "O contrato de empréstimo segue em vigor, e {surname} continua pertencendo {aoParent}. Na prática, o clube viu um patrimônio seu jogar contra os próprios interesses, e ainda teve que torcer pela valorização.",
        "Na zona mista, os dirigentes {doParent} adotaram o tom diplomático. \"É sinal de que o empréstimo está funcionando\", disse um deles, sem graça. Outro, sob reserva, foi mais direto: \"Ninguém gosta de levar gol de jogador próprio\".",
        "{surname} fechou a temporada com {goalsText} e {assistsText} em {appsText}. São números que a comissão técnica {doParent} acompanha de perto, agora com um misto de orgulho e incômodo.",
        "A grande questão é o futuro. {oParent} vai querer de volta o jogador que acabou de castigá-lo? Ou a temporada vira vitrine para uma venda? No vestiário {doClub}, a torcida é para que o empréstimo seja renovado.",
        c.match
          ? scoreLine(c) + " " + (won
            ? "Para {oParent}, a derrota teve um sabor esquisito: foi construída por alguém da própria casa."
            : draw
              ? "O empate deixou um gosto estranho {noParent}: o ponto perdido saiu dos pés de um jogador da casa."
              : "{oParent} ficou com o resultado, mas não com a paz: a imagem da noite foi o gol do jogador que o próprio clube emprestou.")
          : "O resultado virou detalhe. A imagem da noite foi o gol do jogador que o próprio clube emprestou.",
        many
          ? "E não foi a única vez: foram {golsExt:parentGoals} contra {oParent} na temporada. A piada nos corredores do CT é que o clube emprestou um jogador e recebeu de volta um adversário."
          : "Nas redes {doParent}, a reação se dividiu: metade quer o jogador de volta já, a outra metade quer saber quem teve a ideia de emprestá-lo justamente para um time que o clube ia enfrentar.",
      ],
      quote: [
        "Tenho contrato com {oParent} e tenho muito respeito pelo clube. Mas aqui eu visto outra camisa e jogo para ganhar.",
        "Não tem como pedir para eu tirar o pé. Seria falta de respeito com {oClub} e até com quem me emprestou.",
        "Depois do jogo, o presidente de lá me mandou mensagem. Disse que estava bravo e orgulhoso ao mesmo tempo.",
        "Se me chamarem de volta, eu volto feliz. Se eu ficar, fico feliz. Hoje eu só queria fazer o meu trabalho.",
        respect
          ? "Não comemorei porque aquela torcida também é minha. Fiz o gol, mas não ia festejar na cara deles."
          : provoke
            ? "Comemorei, sim. Eu jogo aqui, o grito é daqui. Lá eles vão entender."
            : "Foi estranho, não vou mentir. Fazer gol no clube que é dono do meu contrato é uma sensação que eu não sei explicar.",
        "Talvez agora eles lembrem de mim na hora de montar o elenco do ano que vem.",
      ],
      voices: [
        { who: "Diretor de futebol {doParent}", text: "Faz parte. Ele está sendo bem aproveitado, e isso valoriza o patrimônio do clube. Óbvio que eu preferia que fosse contra outro." },
        { who: "Técnico {doClub}", text: "Não existe meio jogador. Enquanto estiver aqui, ele é nosso por inteiro. E hoje mostrou isso." },
        { who: "Técnico {doParent}", text: "Eu acompanho todos os jogos dele. Hoje acompanhei de perto demais." },
        { who: "Conselheiro {doParent}", text: "Quem negociou esse empréstimo sem pensar nesse jogo precisa se explicar no conselho." },
      ],
      fans: {
        home: [
          "o cara é deles e faz gol neles kkkkkk",
          "{oParent} emprestou e agora chora",
          "renova esse empréstimo pelo amor de deus",
          "melhor negócio da diretoria foi esse",
          "emprestado com raça de titular",
          "nem precisou de vingança, só de chute",
          "queria ver o grupo de whatsapp da diretoria deles agora kkkk",
          "compra logo, diretoria, compra logo",
          "{surname} não tem patrão dentro de campo",
          many ? "{golsExt:parentGoals} no dono do passe, isso é carta de demissão pro diretor deles" : "um gol e o dono do passe já tá arrependido",
        ],
        away: [
          "emprestamos pra isso?",
          "volta logo e faz isso por nós",
          "orgulho e raiva, sei lá o que eu tô sentindo",
          "pelo menos tá valorizando, vende caro",
          "joga contra nós como se fosse o último jogo da vida",
          "diretoria amadora, empresta pra quem a gente vai enfrentar",
          respect ? "pelo menos não comemorou, sabe de quem é" : "quando voltar a gente conversa",
        ],
      },
      takes: {
        hype: [
          "Isso é profissionalismo! Ele não pertence a esse clube, mas joga como se tivesse nascido lá. Contra o próprio patrão!",
          "Se eu sou {oParent}, eu trago esse jogador de volta amanhã. Quem faz gol na gente tem que fazer gol pela gente!",
          "O empréstimo deu tão certo que deu errado! Ele evoluiu tanto que voltou para castigar quem o emprestou!",
        ],
        corneta: [
          "Vergonha para a diretoria {doParent}. Empresta jogador para um time que vai enfrentar e depois reclama do gol. Isso é amadorismo.",
          "Daqui a pouco o clube vai pedir desconto no salário dele por gol marcado contra.",
          "Gol de emprestado contra o dono do passe é o futebol rindo da cara de quem planeja.",
        ],
        analysis: [
          "Muito contrato de empréstimo tem cláusula impedindo o jogador de enfrentar o dono do passe. Se não havia uma nesse, foi uma escolha. E a escolha custou caro.",
          "Tecnicamente, ele conhece tudo do modelo de jogo {doParent}: os gatilhos de pressão, a altura da linha, quem cobre quem. Usou cada informação.",
          "{goalsText} em {appsText}. É produção de titular. {oParent} vai ter que decidir se quer o jogador de volta ou se vira vendedor.",
        ],
      },
      poll: [
        { question: "{oParent} deve chamar {surname} de volta no fim do empréstimo?", yes: "Volta", no: "Vende", yesShare: 63 },
        { question: "Jogador emprestado deveria poder enfrentar o dono do passe?", yes: "Deveria", no: "Não deveria", yesShare: 47 },
        { question: "A diretoria {doParent} errou no empréstimo?", yes: "Errou", no: "Acertou", yesShare: 58 },
      ],
      radio: [
        "Gol do jogador que é deles! Que ironia, minha gente!",
        "Emprestado, mas não perdoou! Fura o próprio patrão!",
        "Olha a tribuna! O diretor {doParent} não sabe onde enfiar a cara!",
        "Mandaram ele passear e ele voltou com presente, só que embrulhado para o lado errado!",
      ],
      chatGroup: ["{parentAbbr} ATÉ MORRER", "Resenha {doParent}", "Sócios {doParent} raiz", "Família {parent} (oficial)"],
      chat: [
        "gente o {surname} fez em nós",
        "ele é NOSSO e fez gol em NÓS",
        "quem assinou esse empréstimo?",
        "meu filho tem a camisa dele aqui em casa, não sei se queimo ou emolduro",
        "pelo menos tá jogando muito, volta valorizado",
        "volta no fim do ano? alguém sabe?",
        respect ? "não comemorou pelo menos, tem coração" : provoke ? "e ainda comemorou, tá vendo" : "o técnico conhece ele de cor e mesmo assim deixou ele livre",
        "dizem que o outro time quer comprar, tô sabendo nada",
        "vou esperar ele voltar e cobrar pessoalmente kkkk",
      ],
      notifications: [
        "Diretor de futebol {doParent}: \"Parabéns pelo gol. Precisava ser contra nós?\"",
        "Empresário: \"O telefone não para. Teu valor subiu com esse jogo\"",
        "Sua mãe: \"Filho, os vizinhos torcedores {doParent} não estão falando comigo\"",
        "+27 mil menções com a expressão \"fogo amigo\"",
        "Ex-companheiro {doParent}: \"Te pego no treino quando voltar kkk\"",
      ],
      hashtags: ["FogoAmigo", "{surname}", "{clubAbbr}", "TiroPelaCulatra", "GolNoPatrão", "VoltaOuNãoVolta"],
      tv: [
        "Situação curiosa: emprestado {peloParent}, {surname} marcou justamente contra o dono do passe.",
        "Saia justa na tribuna: os dirigentes {doParent} viram o próprio jogador balançar a rede. E agora, ele volta no fim do empréstimo?",
        "O gol foi {doClub}, mas o jogador é {doParent}. Entenda o empréstimo que virou dor de cabeça.",
      ],
      cover: ["Fogo amigo", "{surname}, o emprestado que castigou o patrão", "Volta ou não volta?"],
    };
  },

  "loan-star": (c) => {
    // Sem partida em foco: só números da temporada.
    const keeper = c.seed.player.position === "GOL";
    const scorer = !keeper && (c.seed.n.goals ?? 0) >= 10;
    const young = c.seed.player.age <= 23;
    const veteran = c.seed.player.age >= 32;
    const stats = keeper ? "{cleanText} e nota média {rating}" : scorer ? "{goalsText} e {assistsText} em {appsText}" : "{assistsText}, {goalsText} e nota média {rating}";
    return {
      kicker: ["FICA OU VOLTA?", "O DILEMA DO EMPRÉSTIMO", "BRILHO EMPRESTADO", "SUCESSO DE EMPRÉSTIMO"],
      title: [
        "Emprestado e indispensável: {surname} brilha e {oParent} terá que decidir",
        "{oParent} emprestou um jogador e ganhou um problema bom",
        "Volta, fica ou é vendido? A temporada de {surname} deixou {oParent} sem saída fácil",
        keeper
          ? "{cleanText}: o goleiro emprestado que virou muralha {noClub}"
          : scorer ? "{goalsText} de um emprestado: {surname} faz {oParent} rever os planos" : "Nota {rating} de um emprestado: {surname} faz {oParent} rever os planos",
        "O melhor negócio {doClub} na temporada tem dono, e o dono é {oParent}",
        "Torcida {doClub} já pede: fica, {surname}!",
        "{surname} brilha emprestado e vira dilema {noParent}",
        "Nota {rating}, festa {noClub} e dúvida {noParent}: o caso {surname}",
        young
          ? "De aposta a joia disputada: o ano de {surname} {noClub}"
          : veteran ? "Aos {age} anos, {surname} brilha emprestado e vira disputa entre dois clubes" : "De aposta a peça disputada: o ano de {surname} {noClub}",
        "Fica ou volta? A novela de {surname} já começou",
      ],
      shout: ["FICA!", young ? "JOIA DE ALUGUEL" : "CRAQUE DE ALUGUEL", "EMPRESTADO DE OURO", "DEVOLVE NÃO!", "NOVELA À VISTA!", "PATRIMÔNIO VALORIZADO"],
      subtitle: [
        "Emprestado {peloParent}, o camisa {shirt} fechou a temporada {season} com " + stats + ", e agora o dono do passe tem uma decisão nas mãos.",
        "Chamar de volta, renovar o empréstimo ou vender no auge? Nenhuma das opções {doParent} é simples, e todas vão desagradar alguém.",
        "A torcida {doClub} já faz campanha para ele ficar; a torcida {doParent} quer vê-lo com a camisa certa no ano que vem.",
        keeper ? "Nota média {rating} e {cleanText}: números de quem não volta para o banco." : "Nota média {rating} na temporada: números de quem não volta para o banco.",
      ],
      lead: [
        "Quando {oParent} assinou o empréstimo de {player} {aoClub}, a ideia era simples: dar minutos ao jogador. No fim da temporada {season}, o problema é outro: como trazê-lo de volta sem partir o coração de uma torcida inteira.",
        "{player} chegou {aoClub} emprestado e terminou a temporada {season} como peça central: " + stats + ". Para {oParent}, é a melhor e a pior notícia ao mesmo tempo.",
        young
          ? "Tem empréstimo que serve para o jogador ganhar rodagem. O de {surname} serviu para outra coisa: provar que ele já não cabe no papel de promessa."
          : veteran
            ? "Muita gente achou que o empréstimo era o começo da despedida. Aos {age} anos, {surname} transformou a temporada {noClub} na prova de que ainda tem muita lenha para queimar."
            : "Tem empréstimo que serve para dar rodagem. O de {surname} serviu para mostrar que ele está pronto para ser protagonista em qualquer lugar.",
        "No celular de {surname}, as mensagens chegam dos dois lados: torcedores {doClub} pedindo para ele ficar, torcedores {doParent} pedindo para ele voltar. O empresário, enquanto isso, só pede calma.",
        "Emprestado, mas protagonista. A temporada de {player} {noClub} antecipou uma conversa que {oParent} só pretendia ter lá na frente.",
      ],
      body: [
        "Ele chegou cercado de desconfiança, como quase todo emprestado. Terminou a temporada como o nome mais gritado da arquibancada {doClub}, com " + stats + ".",
        "Agora, a bola está com {oParent}. São três caminhos: chamar o jogador de volta e apostar nele como titular, renovar o empréstimo por mais uma temporada ou aproveitar a valorização e vender. Cada um tem um preço, e a torcida {doParent} já escolheu o dela.",
        "{oClub} já se mexe nos bastidores. A diretoria quer ao menos renovar o empréstimo, e há quem fale em proposta de compra. O problema é que, depois de uma temporada dessas, o preço subiu.",
        "Na comissão técnica {doParent}, os relatórios sobre {surname} chegaram toda semana. Segundo gente próxima ao clube, o técnico já pediu que o jogador seja incluído no planejamento da próxima temporada.",
        keeper
          ? "Para um goleiro, a temporada é ainda mais rara. Goleiro emprestado costuma ser reserva de luxo; {surname} virou dono da posição e terminou com {cleanText}."
          : young
            ? "Aos {age} anos, ele mostrou maturidade de veterano: chamou a responsabilidade em jogo grande, aguentou pressão e não sumiu nos momentos ruins."
            : veteran
              ? "Aos {age} anos, ele mostrou que o empréstimo não era aposentadoria disfarçada. Correu, decidiu e ainda virou referência para os mais novos do elenco."
              : "Aos {age} anos, {surname} entra na fase mais valorizada da carreira, e sabe disso. O mercado também.",
        "O empresário já recebeu sondagens de outros clubes. Ninguém confirma valores, mas uma coisa é certa: o jogador que volta deste empréstimo não é o mesmo que saiu.",
        "Quando o árbitro apitou o fim do último jogo, a torcida {doClub} cantou o nome dele por minutos. Ele agradeceu com as mãos no peito, sem saber se era um até logo ou uma despedida.",
      ],
      quote: [
        "Eu vim para jogar e joguei. O que vai acontecer agora, quem decide são os clubes. Eu só sei que fui muito feliz aqui.",
        "Tenho contrato com {oParent} e respeito muito isso. Mas não vou mentir: criei raízes {noClub}.",
        "Se me chamarem de volta, volto para brigar por posição. Não volto para ser reserva.",
        "A torcida daqui me abraçou desde o primeiro dia. Isso não tem preço, nem cláusula.",
        "Meu empresário cuida da parte do contrato. Eu cuido de jogar. Este ano eu fiz a minha parte.",
        keeper
          ? "Goleiro precisa de confiança, e aqui eu tive. Cada jogo sem sofrer gol foi resposta a essa confiança."
          : "Cada gol, cada passe que eu dei aqui foi resposta a quem confiou em mim. E foi muita gente.",
      ],
      voices: [
        { who: "Técnico {doClub}", text: "Se depender de mim, ele fica. Já falei com a diretoria, já falei com ele, só falta convencer {oParent}." },
        { who: "Diretor de futebol {doParent}", text: "Ele é patrimônio do clube. Estamos avaliando com calma, e a decisão vai ser a melhor para todos." },
        { who: "Torcedor símbolo {doClub}", text: "Já mandei fazer a faixa: FICA. Se precisar, a gente faz vaquinha." },
        { who: "Pai do jogador", text: "Ele me liga toda semana e pergunta: pai, e agora? Eu digo: filho, agora é com os clubes. Você já fez a sua parte." },
      ],
      fans: {
        home: [
          "não devolve não, diretoria, pelo amor de deus",
          "diretoria compra esse homem agora",
          "renova o empréstimo nem que seja por mais um ano",
          "melhor emprestado da história do clube",
          "faz vaquinha que eu ajudo",
          "se voltar {aoParent} vai esquentar banco, fica aqui",
          keeper ? "goleiro desse nível emprestado é crime" : scorer ? "{goalsText} e ainda tem gente que duvidava" : "nota {rating} e ainda tem gente que duvidava",
          "a gente adotou, agora é nosso",
          "quero ver ele com contrato definitivo ano que vem",
          "a torcida deles nem sabia que tinha esse jogador kkkk",
        ],
        away: [
          "volta {surname}, aqui é tua casa",
          "diretoria, nem pensa em vender",
          "vejo todo jogo dele torcendo pra ele e contra o time dele kkkk",
          "se vender barato eu rasgo a carteirinha de sócio",
          "precisa voltar já, nosso time tá precisando",
          "vai voltar mimado, lá todo mundo passa a mão na cabeça",
          "mais um que a gente empresta e vira craque nos outros",
        ],
      },
      takes: {
        hype: [
          "Isso é jogador pronto sendo tratado como emprestado! {oParent} tem que trazer de volta ontem!",
          "Nota {rating} na temporada! Gente, isso é número de craque! Se eu sou {oClub}, eu vendo o carro, a casa, mas compro esse jogador!",
          "O empréstimo perfeito! O jogador ganhou confiança, o clube ganhou um titular e o dono do passe ganhou um ativo que vale muito mais do que valia!",
        ],
        corneta: [
          "Calma, gente. Brilhar num time onde tudo gira em torno de você é uma coisa. Quero ver voltar e disputar posição com quem já está lá.",
          "Empréstimo é ilusão de ótica. Daqui a um ano vocês vão estar perguntando onde foi parar esse jogador.",
          "{oParent} vai fazer o de sempre: trazer de volta, encostar no banco e vender barato lá na frente. Anota aí.",
        ],
        analysis: [
          "O que mudou? Sequência. Ele teve minutos, confiança e um sistema que favorece as características dele. A pergunta é se {oParent} oferece o mesmo cenário.",
          keeper
            ? "Os números são claros: {cleanText} e nota média {rating}. Mas o mais importante é a regularidade: ele não teve aquela tarde desastrosa que costuma marcar goleiro em temporada de afirmação."
            : "Os números são claros: {goalsText}, {assistsText}, nota média {rating}. Mas o dado que mais pesa é a regularidade: ele manteve o nível do começo ao fim.",
          "Financeiramente, a melhor decisão pode ser vender agora, no pico. Esportivamente, trazer de volta. O clube vai ter que escolher que tipo de clube quer ser.",
        ],
      },
      poll: [
        { question: "{oParent} deve chamar {surname} de volta?", yes: "Chama de volta", no: "Deixa lá mais um ano", yesShare: 61 },
        { question: "Vender {surname} agora, no auge, é bom negócio?", yes: "Vende", no: "Segura", yesShare: 37 },
        { question: "{oClub} deve tentar comprar {surname} em definitivo?", yes: "Compra", no: "Não vale o preço", yesShare: 78 },
      ],
      radio: [
        "Que temporada desse emprestado, minha gente! Veio de passagem e virou dono da casa!",
        "Alô, diretoria {doParent}! Estão ouvindo? É o jogador de vocês que está fazendo a festa aqui!",
        keeper ? "Fechou o gol a temporada inteira! Goleiro emprestado com alma de titular absoluto!" : "Vai, {surname}! Veio emprestado e não quer mais devolver a camisa!",
        "Vai ter novela no fim do ano, e o capítulo final ninguém sabe!",
      ],
      chat: [
        "gente tem como comprar ele??",
        "quanto será que pedem nele?",
        "o grupo do sócio tá dizendo que já tem reunião marcada",
        "fica {surname} por favor",
        "se ele for embora eu vou junto kkkkk",
        "bora fazer campanha nas redes, hashtag e tudo",
        "olha a nota dele na temporada: {rating}",
        "o dono do passe nem sabia o que tinha",
        "já tô vendo a novela: vai, não vai, fica, não fica",
      ],
      notifications: [
        "Empresário: \"Vários clubes ligaram hoje. Me liga quando puder\"",
        "Diretor de futebol {doParent}: \"Precisamos conversar sobre o ano que vem\"",
        "Presidente {doClub}: \"Quero você aqui. Vamos dar um jeito\"",
        "Sua mãe: \"filho, onde você vai jogar ano que vem? preciso saber pra arrumar a casa\"",
        "+64 mil menções com o pedido \"Fica, {surname}\"",
      ],
      hashtags: ["Fica{surname}", "Volta{surname}", "{clubAbbr}", "EmprestadoDeOuro", "NovelaDoEmpréstimo", "DevolveNão"],
      tv: [
        "Emprestado {peloParent}, {player} fez uma temporada de gala {noClub}. Agora, o dono do passe tem uma decisão difícil pela frente.",
        keeper
          ? "{cleanText} na temporada: o goleiro emprestado {doParent} virou ídolo {noClub}. Fica ou volta?"
          : scorer
            ? "{goalsText}, {assistsText} e uma torcida apaixonada: o emprestado {doParent} virou ídolo {noClub}. Fica ou volta?"
            : "Nota {rating}, {assistsText} e uma torcida apaixonada: o emprestado {doParent} virou ídolo {noClub}. Fica ou volta?",
        "A novela do fim de ano já tem protagonista: {surname}, emprestado {aoClub}, divide duas torcidas.",
      ],
      cover: ["O emprestado que ninguém quer devolver", "{surname}: fica, volta ou vai?", "A temporada que mudou os planos {doParent}"],
    };
  },
};

export default book;
