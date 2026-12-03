import type { CopyCtx } from "../context";
import type { CopyBook } from "../types";

/**
 * Drama e fora de campo: a volta depois da lesão, a lesão grave, a contratação que
 * micou e a que valeu cada euro, o fenômeno das redes, o escândalo que bane do
 * futebol e, por fim, a aposentadoria (a última capa da carreira).
 */

const DEFENSE = new Set(["ZAG", "LD", "LE"]);

/** "a, b e c". */
const joinList = (items: string[]) => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} e ${items[items.length - 1]}`);

/**
 * Nome da lesão pronto para o meio da frase ("ruptura do ligamento cruzado",
 * "lesão no tendão de Aquiles"), com artigo e a parte do corpo.
 */
function injuryWords(c: CopyCtx) {
  const label = c.seed.t.injury?.trim() || "Lesão grave";
  const lower = label.charAt(0).toLocaleLowerCase("pt-BR") + label.slice(1);
  const head = label.split(/\s+/)[0].toLocaleLowerCase("pt-BR");
  const masc = head.endsWith("o") && !head.endsWith("ão");
  const part = /cruzado|menisco|joelho/i.test(label) ? "o joelho"
    : /aquiles|tendão/i.test(label) ? "o tendão"
    : /tíbia|fíbula|perna/i.test(label) ? "a perna"
    : /tornozelo/i.test(label) ? "o tornozelo"
    : "o corpo";
  return { lower, uma: masc ? "um" : "uma", da: masc ? "do" : "da", part };
}

/** O que a temporada dele mostra, conforme a posição. */
function seasonLine(c: CopyCtx) {
  const position = c.seed.player.position;
  if (position === "GOL") return "{cleanText} na temporada";
  if (DEFENSE.has(position)) return "nota média {rating} em {appsText}";
  return "{goalsText} e {assistsText} em {appsText}";
}

const book: CopyBook = {
  "injury-comeback": (c) => {
    const inj = injuryWords(c);
    const keeper = c.seed.player.position === "GOL";
    const scorer = !keeper && (c.seed.n.goals ?? 0) >= 12;
    const age = c.seed.player.age;
    const veteran = age >= 32;
    const young = age <= 21;
    const full = keeper ? "{appsText}, {cleanText} e nota média {rating}" : "{goalsText} e {assistsText} em {appsText}, com nota média {rating}";
    const headStat = keeper ? "{cleanText}" : scorer ? "{goalsText}" : "Nota {rating}";
    return {
      kicker: ["A VOLTA POR CIMA", "RENASCIDO", "DO DM PARA A CAPA", "SUPERAÇÃO"],
      title: [
        `Um ano depois ${inj.da} ${inj.lower}, {surname} voltou maior`,
        `${headStat} depois do pesadelo: a volta por cima de {surname}`,
        "Do departamento médico para a capa: {surname} está de volta",
        "{surname} venceu o medo, a fisioterapia e o calendário",
        "Quem duvidou perdeu: {surname} renasce {noClub}",
        "{surname} pediu paciência. Agora pede a bola",
        keeper ? "As madrugadas de fisioterapia viraram defesas: {surname} fecha o gol" : scorer ? "As madrugadas de fisioterapia viraram {goalsText}" : "As madrugadas de fisioterapia viraram nota {rating}",
        `${inj.part} aguentou, e {surname} voltou a decidir {peloClub}`,
        veteran ? "Aos {age} anos, depois de uma lesão grave, {surname} ainda manda em campo" : young ? "Aos {age} anos, {surname} já sabe o que é cair e levantar" : "Fim do pesadelo: {nick} está de volta",
        c.seed.repeat > 0 ? "{surname} volta por cima de novo, e o departamento médico aplaude" : "A cicatriz ficou. O medo, não: {surname} está de volta",
      ],
      shout: ["VOLTOU!", "RENASCEU!", "DE PÉ DE NOVO!", "O PESADELO ACABOU", "VOLTA POR CIMA!", "VOLTOU MAIOR!"],
      subtitle: [
        `Depois ${inj.da} ${inj.lower}, que o tirou de campo na temporada passada, o camisa {shirt} fechou {season} com ${full}.`,
        "Meses de fisioterapia, dúvida e silêncio terminaram numa temporada de nota {rating}.",
        "{oClub} esperou, a torcida esperou, e o retorno de {surname} pagou a espera com juros.",
        "Os médicos falavam em retorno cauteloso; ele respondeu com {appsText} e protagonismo.",
        "Da muleta à ovação: a temporada em que {surname} provou que ainda tinha muito futebol.",
      ],
      lead: [
        `Há um ano, {player} saía de campo amparado, com o diagnóstico de ${inj.lower} confirmado pelos exames e uma pergunta que ninguém tinha coragem de fazer em voz alta: ele volta a ser o mesmo? A resposta veio em {season}.`,
        "A temporada {season} {doClub} teve muitos personagens, mas nenhum com uma história como a de {surname}: o camisa {shirt} passou o ano anterior entre maca, academia e piscina de recuperação, e terminou este como um dos pilares do time.",
        `Primeiro foi a dor. Depois, o diagnóstico: ${inj.lower}. Vieram a cirurgia, os meses de fisioterapia e o medo. E então veio {season}, a temporada da resposta.`,
        `Quem acompanhou de perto a recuperação de {player} diz que o mais difícil não foi ${inj.part}, foi a cabeça. Pois a cabeça também voltou: ${full}.`,
        young ? "Aos {age} anos, {surname} já tem uma história de superação para contar, e ela termina com o estádio cantando o nome dele." : "Tem jogador que volta de lesão grave. E tem jogador que volta de lesão grave para jogar a melhor bola da vida. {surname}, em {season}, escolheu a segunda opção.",
      ],
      body: [
        "O exame confirmou o pior, e no vestiário o silêncio dizia tudo. {surname} foi o último a sair, de muletas, e prometeu a um funcionário do clube que voltaria antes do previsto. Não voltou antes, voltou no tempo certo, e isso, hoje, ele diz que foi a maior lição.",
        `A recuperação teve rotina de quartel: academia cedo, fisioterapia à tarde, piscina no fim do dia. Nas madrugadas sem sono, ele assistia aos ${keeper ? "próprios vídeos de defesas" : "próprios gols antigos"} no celular, "para lembrar o corpo do que ele sabia fazer".`,
        "Houve recaídas. Houve um dia, contam pessoas próximas, em que ele pensou em parar. A família segurou a barra: a mãe passou semanas por perto, e o pai cuidava das idas e vindas da clínica sem deixar transparecer o próprio medo.",
        `Em {season}, a resposta veio em campo: ${full}. Números que muito jogador sem histórico de lesão não alcança, e que recolocam o camisa {shirt} entre os destaques do campeonato.`,
        keeper
          ? "A primeira defesa difícil depois da volta foi comemorada como gol: {surname} levantou do chão, bateu no peito e apontou para a cicatriz. Na arquibancada, teve torcedor chorando abraçado com desconhecido."
          : scorer
            ? "O primeiro gol depois da volta foi comemorado de um jeito diferente: {surname} se ajoelhou, bateu na cicatriz e apontou para o céu. Na arquibancada, teve torcedor chorando abraçado com desconhecido."
            : "O primeiro jogo inteiro depois da volta terminou com {surname} sentado no gramado, sozinho, olhando para a arquibancada. Ninguém foi apressá-lo. Os companheiros entenderam que aquele momento era dele.",
        "Quem acompanhou cada etapa diz que nunca viu alguém tão obcecado. \"Ele chegava antes de mim e saía depois. Tive que esconder a chave da academia\", conta, rindo, o fisioterapeuta que conduziu a reabilitação.",
        "Teve quem criticasse a aposta {doClub} num jogador vindo de lesão grave. Teve conselheiro pedindo cautela e comentarista falando em risco. Hoje, a discussão mudou de assunto: a pergunta é quanto tempo dura o contrato.",
        veteran
          ? "Aos {age} anos, a volta tem um peso extra: lesões assim costumam encerrar carreiras nessa idade. {surname} preferiu escrever outro final, e avisa que ainda não pensa em ponto final nenhum."
          : young
            ? "Aos {age} anos, {surname} passou por algo que muito veterano nunca enfrentou, e saiu dele com uma maturidade rara para a idade. No vestiário, já é ele quem acalma os mais novos depois de uma pancada."
            : "Os médicos avisam que o acompanhamento continua: fortalecimento diário, carga controlada, exames periódicos. {surname} não reclama. \"Já fiquei tempo demais sem jogar. Agora eu faço o que mandarem.\"",
      ],
      quote: [
        "Teve noite que eu acordava de madrugada e ficava olhando para o teto, pensando se ia voltar. Hoje eu durmo tranquilo.",
        "A fisioterapia é um jogo sem torcida. Ninguém vê, ninguém aplaude. Esse ano eu ganhei esse jogo.",
        keeper ? "Eu tinha medo de sair do gol na primeira bola alta. Depois que saí, o medo foi embora e o goleiro voltou." : "Eu tinha medo de dividir a primeira bola. Depois que dividi, o medo foi embora e o futebol voltou.",
        "Minha mãe chorou mais na minha volta do que no dia da lesão. Essa temporada é dela.",
        "Não voltei para provar nada a ninguém. Voltei porque não sei fazer outra coisa da vida.",
        "Agradeço aos médicos, aos fisioterapeutas e a cada torcedor que mandou mensagem quando eu estava de muleta. Isso aqui é de vocês.",
      ],
      voices: [
        { who: "Fisioterapeuta que acompanhou a recuperação", text: "Já trabalhei com muito atleta. Poucos tiveram essa cabeça. Ele transformou a reabilitação numa pré-temporada." },
        { who: "Técnico {doClub}", text: "Eu falei para ele: sem pressa. Ele não me ouviu, mas fez tudo certo. Voltou mais inteligente, escolhendo melhor cada esforço." },
        { who: "Mãe de {surname}", text: "Eu segurei a mão dele no dia da cirurgia e prometi que ia estar na arquibancada na volta. Estive em todas." },
        { who: "Ortopedista e comentarista convidado", text: "Uma lesão dessas costuma custar ao atleta mais um ano de readaptação. Ele encurtou esse caminho sem pular etapa." },
      ],
      fans: {
        home: [
          "chorei vendo ele comemorar, não tenho vergonha",
          "quem lembra dele de muleta? olha agora",
          "{surname} é exemplo pra qualquer um que já pensou em desistir",
          "o departamento médico merece faixa no estádio",
          "eu tava com medo dele não voltar o mesmo. voltou melhor",
          keeper ? "voltou fechando o gol, {cleanText}. respeita" : scorer ? "{goalsText} de quem tava de muleta ano passado. respeita" : "nota {rating} de quem tava de muleta ano passado. respeita",
          "manda o vídeo dele na fisioterapia pra todo mundo que reclama de segunda-feira",
          "a cicatriz virou medalha",
          "nunca duvidei (duvidei um pouco)",
          "renova com esse homem até ele cansar",
        ],
        away: [
          "voltou bem, mas quero ver aguentar o ano que vem",
          "bonita história, agora para de jogar contra a gente",
          "ninguém merece lesão, mas o hype tá exagerado",
          "jogou bem porque o campeonato tá fraco",
          "respeito, mas ainda acho que ele perdeu velocidade",
          `${inj.part} voltou, a humildade nem tanto kkk`,
          "feliz por ele, triste pelo meu time que vai ter que enfrentar",
        ],
      },
      takes: {
        hype: [
          "Isso aqui é história de filme! O cara estava de muleta há um ano e hoje carrega o time nas costas. Tira o chapéu!",
          `Pega os números: ${full}. Depois de ${inj.uma} ${inj.lower}! Tem jogador inteiro que não faz isso em três temporadas!`,
          "Eu quero ver quem vai ter coragem de dizer de novo que ele estava acabado. Porque teve gente aqui nessa mesa que disse, hein!",
        ],
        corneta: [
          "Vamos com calma. Lesão dessas deixa marca, e o corpo cobra a conta mais na frente. Eu não daria contrato longo, não.",
          "Voltou bem num campeonato que exige pouco. Quero ver jogo grande, jogo pegado, bola dividida de verdade.",
          "Tá todo mundo emocionado, mas futebol não é novela. Temporada boa é obrigação de quem ganha o que ele ganha.",
        ],
        analysis: [
          "Repara como ele mudou o jeito de jogar: menos arrancada, mais leitura. Aprendeu a economizar o corpo, e isso o deixou mais eficiente.",
          keeper ? "No gol, a mudança está no posicionamento: ele sai menos, antecipa mais e escolhe melhor a hora de ir ao chão." : "Foram {appsText} na temporada. Quem volta de lesão grave costuma ter a minutagem controlada; a carga foi bem administrada e ele respondeu.",
          "O dado que fecha a discussão é a nota média {rating}. Não é número de quem está se readaptando, é número de quem já se readaptou.",
        ],
      },
      poll: [
        { question: "{surname} voltou melhor do que antes da lesão?", yes: "Voltou melhor", no: "Ainda não", yesShare: 67 },
        { question: "{oClub} deve renovar com {surname} agora?", yes: "Renova já", no: "Espera mais", yesShare: 74 },
        { question: "A volta de {surname} é a história da temporada?", yes: "É sim", no: "Teve maiores", yesShare: 61 },
      ],
      radio: [
        "Ele está de volta, minha gente! Quem ficou um ano sem ele sabe o tamanho disso!",
        "Olha a força do camisa {shirt}! Parece que nunca saiu de campo!",
        keeper ? "Que defesa! E pensar que um ano atrás ele mal conseguia andar!" : scorer ? "Pode soltar o grito, torcedor! O homem da fisioterapia virou o homem do gol!" : "Que jogada! E pensar que um ano atrás ele mal conseguia andar!",
        "Tira o chapéu, ouvinte! Esse aí venceu a dor antes de vencer os adversários!",
      ],
      chat: [
        "gente o {surname} TÁ VOLTANDO VOANDO",
        "lembro do dia da lesão, desliguei a TV e fui dormir triste",
        "eu falei que ele ia voltar, tá no histórico do grupo",
        "procura aí, ano passado tu disse que ele tava acabado kkkkk",
        "apaga isso pelo amor de deus",
        "o fisioterapeuta merece busto na sede",
        keeper ? "esse goleiro voltou fechando tudo" : scorer ? "{goalsText} na volta, eu tô passado" : "nota {rating} na volta, eu tô passado",
        "renova com ele antes que alguém de fora apareça",
        "vou levar minha filha no próximo jogo só pra ver ele de perto",
      ],
      notifications: [
        "Fisioterapeuta: \"Lembra daquele dia que você quis desistir? Olha onde a gente chegou\"",
        "Mãe: \"Guardei a muleta. Vai virar enfeite da sala\"",
        "{oClub} publicou um vídeo da sua recuperação. A torcida está chorando nos comentários",
        "Ex-companheiro: \"Monstro. Eu vi você chorando na academia. Merece tudo\"",
        "Empresário: \"Telefone não para. E ninguém pergunta mais da lesão\"",
      ],
      hashtags: ["Voltou{surname}", "VoltaPorCima", c.seed.clubId ? "{clubAbbr}" : "Superação", "ForçaNaFisio", "DoDMParaACapa", "Renascido"],
      tv: [
        "Uma história de superação marcou a temporada: um ano depois de uma lesão grave, {player} voltou a ser decisivo {noClub}.",
        `Ele sofreu ${inj.uma} ${inj.lower}, passou meses em recuperação e, em {season}, respondeu em campo: ${full}.`,
        "Do departamento médico para o centro das atenções. Acompanhe a volta por cima de {surname}, o camisa {shirt} {doClub}.",
      ],
      cover: ["A volta por cima de {surname}", "{surname}: \"Teve noite que eu achei que não voltava\"", "Cicatriz, fisioterapia e glória"],
    };
  },

  "serious-injury": (c) => {
    const inj = injuryWords(c);
    const position = c.seed.player.position;
    const keeper = position === "GOL";
    const defender = DEFENSE.has(position);
    const age = c.seed.player.age;
    const veteran = age >= 32;
    const young = age <= 21;
    const line = seasonLine(c);
    return {
      kicker: ["BOLETIM MÉDICO", "PLANTÃO DO DM", "GOLPE DURO", "CORRENTE DE FORÇA"],
      title: [
        `{surname} sofre ${inj.lower} e fica {n:months} meses fora`,
        "Pesadelo {noClub}: {surname} vai passar por cirurgia",
        "Boletim confirma: {surname} só volta daqui a {ext:months} meses",
        "{oClub} perde {surname} por cerca de {jogos:missed}",
        "Corrente de força: rivais, ex-companheiros e torcida abraçam {surname}",
        "Silêncio no estádio: a lesão que parou {surname}",
        keeper ? "{oClub} perde o seu goleiro: {surname} fora por {ext:months} meses" : "{oClub} perde o camisa {shirt} por {ext:months} meses",
        "\"Eu volto\": a promessa de {surname} depois do diagnóstico",
        veteran ? "Aos {age} anos, {surname} encara cirurgia e uma longa espera" : young ? "Aos {age} anos, {surname} encara a maior prova da carreira fora de campo" : "{ext:months} meses de espera: o drama de {surname} começa agora",
        c.seed.repeat > 0 ? "De novo, não: {surname} sofre mais uma lesão grave" : "Maca, lágrimas e aplauso das duas torcidas: a noite triste de {surname}",
      ],
      shout: ["FORÇA, GUERREIRO!", "QUE PESADELO!", "SEGURA FIRME!", "VOLTA LOGO!", "GOLPE DURO", "TAMO JUNTO!"],
      subtitle: [
        `O departamento médico {doClub} confirmou ${inj.lower}: {n:months} meses de recuperação e cerca de {jogos:missed} fora.`,
        "{surname} passa por cirurgia nos próximos dias; família, companheiros e até rivais mandam mensagens de apoio.",
        "O camisa {shirt} deixou o campo de maca, sob aplausos das duas torcidas, e já iniciou o tratamento.",
        keeper ? "Sem o seu goleiro, {oClub} precisa se reinventar para o resto do calendário." : "Sem o jogador, {oClub} precisa se reinventar para o resto do calendário.",
      ],
      lead: [
        `O silêncio no estádio disse tudo antes do boletim médico. {player} caiu, levou as mãos ao rosto e saiu de maca. Horas depois, o exame confirmou ${inj.uma} ${inj.lower}, e o camisa {shirt} {doClub} só volta a jogar daqui a {ext:months} meses.`,
        `Foi o tipo de notícia que ninguém queria dar: {surname} sofreu ${inj.uma} ${inj.lower} e vai desfalcar {oClub} por cerca de {jogos:missed}.`,
        "Atenção, torcedor {doClub}: o boletim médico de {surname} saiu, e não é bom. São {n:months} meses de recuperação pela frente, com cirurgia já marcada.",
        "{surname} chegou ao hospital de muletas e saiu com data de cirurgia e um prazo que assusta: {ext:months} meses longe dos gramados.",
        `A temporada de {player} ficou pela metade, e de um jeito cruel. O diagnóstico, ${inj.lower}, tira o jogador de cerca de {jogos:missed}.`,
      ],
      body: [
        `O lance pareceu inofensivo. {surname} tentou uma mudança de direção, sentiu ${inj.part} e foi ao chão. Os companheiros entenderam na hora: dois deles pediram a maca antes mesmo de o médico entrar em campo.`,
        `O boletim divulgado {peloClub} foi direto: ${inj.lower}, com previsão de {n:months} meses de recuperação. A cirurgia deve acontecer nos próximos dias, e o retorno aos treinos com bola só será discutido mais adiante, etapa por etapa.`,
        "A corrente de apoio começou ainda no estádio. Torcedores das duas equipes aplaudiram a saída de maca, e jogadores adversários passaram pelo vestiário para deixar um abraço. Nas redes, até perfis de clubes rivais publicaram mensagens de força.",
        "A família chegou ao hospital antes da diretoria. A mãe publicou uma foto antiga dele, criança, com a legenda: \"Ele já caiu muitas vezes. Sempre levantou.\" A postagem virou a mais compartilhada do dia entre torcedores {doClub}.",
        keeper
          ? `Em campo, a perda é enorme. {surname} era o dono do gol, com ${line}, e a comissão técnica terá de confiar no reserva por um bom tempo.`
          : defender
            ? `Em campo, a perda é enorme. {surname} era peça fixa da defesa, com ${line}, e a comissão técnica já estuda como recompor a linha sem ele.`
            : `Em campo, a perda é enorme. {surname} tinha ${line} na temporada, e a comissão técnica já estuda como redesenhar o time sem ele.`,
        "Os médicos pedem cautela com prazos. Lesões desse tipo têm etapas bem definidas: cicatrização, recuperação de movimento, fortalecimento e, só no fim, o retorno ao campo. Pular etapa é o caminho mais curto para uma recaída.",
        veteran
          ? "Aos {age} anos, a lesão inevitavelmente levanta perguntas sobre o futuro. Pessoas próximas garantem que aposentadoria nem entrou na conversa: \"Ele já pediu o cronograma da fisioterapia.\""
          : young
            ? "Aos {age} anos, {surname} tem o tempo a seu favor. Os médicos lembram que atletas jovens costumam responder melhor à reabilitação, mas avisam: a pressa é a maior inimiga."
            : "Aos {age} anos, no auge físico, {surname} perde uma parte importante do calendário. No clube, a palavra é uma só: paciência.",
        "Enquanto isso, o vestiário já escolheu o gesto: na próxima partida, os jogadores vão entrar em campo com a camisa {shirt} de {surname} nas mãos.",
      ],
      quote: [
        "Doeu muito, mas dói mais ficar longe do grupo. Vou fazer tudo certo para voltar o quanto antes.",
        "Já chorei o que tinha que chorar. Agora é cirurgia, fisioterapia e cabeça no lugar.",
        "Obrigado a cada mensagem, inclusive dos rivais. Dentro de campo a gente briga, fora a gente se respeita.",
        "Os médicos falaram em {ext:months} meses. Eu ouvi como um desafio.",
        "Minha família está aqui comigo. Com eles do lado, nenhuma recuperação é longa demais.",
        "Não vou prometer data. Vou prometer que vou voltar.",
      ],
      voices: [
        { who: "Médico {doClub}", text: "A cirurgia é necessária e o prognóstico é bom. O que vai definir o prazo é a resposta dele em cada etapa da reabilitação." },
        { who: "Técnico {doClub}", text: "Perdemos um jogador fundamental, mas antes disso é um ser humano que está sofrendo. Primeiro a gente cuida da pessoa." },
        { who: "Capitão de um clube rival", text: "Mandei mensagem para ele logo depois do jogo. Ninguém quer ver um colega de profissão sair de maca. Volta forte, irmão." },
        { who: "Pai de {surname}", text: "Ele me ligou do hospital e a primeira pergunta foi sobre o resultado do jogo. Aí eu tive certeza de que ele vai voltar." },
      ],
      fans: {
        home: [
          "não acredito, justo agora",
          "força {surname}, a gente espera o tempo que for",
          "o estádio inteiro aplaudindo ele saindo de maca, que tristeza",
          "{n:months} meses passam rápido, guerreiro",
          "chorei com a foto que a mãe dele postou",
          "diretoria tem que dar todo suporte, esse cara é nosso",
          "vamos fazer mosaico com a camisa {shirt} no próximo jogo",
          keeper ? "o reserva que me perdoe, mas vai ser um sofrimento sem ele no gol" : "o time sem ele vai sofrer, não adianta mentir",
          "fica bem, campeão. o resto a gente segura",
          "volta inteiro, não volta com pressa",
        ],
        away: [
          "rivalidade fica de lado, força {surname}",
          "ninguém merece isso, nem jogando contra a gente",
          "torço contra o time dele, nunca contra a saúde",
          "o campeonato abriu, mas eu não queria que fosse assim",
          "volta logo pra gente ganhar de vocês completos kkk",
          "respeito total, recupera bem",
        ],
      },
      takes: {
        hype: [
          "Eu conheço a cabeça desse menino. Ele vai voltar, e vai voltar voando. Podem guardar a fita dessa mesa!",
          "A medicina esportiva evoluiu muito. Lesão dessas, hoje, tem caminho de volta conhecido. Ele volta no nível em que estava!",
          "Tem jogador que voltou maior desse tipo de lesão. {surname} tem talento e cabeça para ser mais um.",
        ],
        corneta: [
          "Eu vou ser o chato da mesa: esse calendário mata jogador. Escalaram ele no sacrifício semana após semana e a conta chegou.",
          "Tem que ter coragem de falar: o clube errou na gestão de carga. Não foi azar, foi desgaste.",
          "E o reserva? Ninguém pensou em reposição? Agora vai correr atrás no mercado em cima da hora.",
        ],
        analysis: [
          `O time perde muito sem ele: ${line}. Não tem peça igual no elenco.`,
          "Previsão de {n:months} meses é o prazo médico. Retomar ritmo de jogo é outra conversa: somem mais algumas semanas até ele voltar a ser o {surname} de antes.",
          keeper ? "Sem ele, a defesa perde a voz de comando e a segurança no jogo aéreo. O reserva vai precisar de muito apoio." : defender ? "Sem ele, a linha defensiva perde velocidade na cobertura e liderança na bola parada. A comissão vai ter que mexer no desenho." : "Sem ele, o time perde a principal fonte de desequilíbrio e vai precisar de mais gente chegando na frente.",
        ],
      },
      poll: [
        { question: "{oClub} deve contratar um substituto para {surname}?", yes: "Contrata já", no: "Confia no elenco", yesShare: 58 },
        { question: "{surname} volta no mesmo nível?", yes: "Volta melhor", no: "Vai demorar", yesShare: 69 },
      ],
      radio: [
        "Atenção, atenção: notícia ruim chegando do departamento médico {doClub}...",
        "Silêncio no estádio, ouvinte. {surname} no chão, pedindo a maca. Isso não é bom.",
        "As duas torcidas aplaudem de pé! Que cena bonita num momento tão triste!",
        "Vai com Deus, camisa {shirt}! Volta logo que o futebol precisa de você!",
      ],
      chat: [
        "GENTE O {surname} SAIU DE MACA",
        "alguém tem notícia? meu primo tá no estádio e disse que foi feio",
        "saiu o boletim: {n:months} meses",
        "{n:months} MESES????",
        "a gente vai ter que se virar com o reserva, que deus nos proteja",
        "mandem energia positiva, sem piadinha hoje",
        "até a torcida rival mandou força, isso aí é futebol",
        "vamo fazer uma faixa pro próximo jogo, quem topa racha?",
        "eu topo. \"força {surname}, a camisa {shirt} te espera\"",
      ],
      notifications: [
        "Mãe: \"Filho, tô pegando o primeiro voo. Não sai daí\"",
        "Departamento médico: \"Cirurgia confirmada. Jejum a partir da meia-noite\"",
        "Capitão do time rival: \"Força, irmão. Do outro lado do campo, mas com você\"",
        "Técnico: \"Você não está sozinho. O grupo inteiro vai estar aí amanhã\"",
        "Grupo da família: 99+ mensagens não lidas",
        "Ex-companheiro: \"Passei por isso. Liga quando quiser, eu te conto o caminho\"",
      ],
      hashtags: ["Força{surname}", "VoltaLogo{surname}", c.seed.clubId ? "{clubAbbr}" : "Recuperação", "TodosCom{surname}", "Camisa{shirt}"],
      tv: [
        `Notícia triste no esporte: {player} sofreu ${inj.uma} ${inj.lower} e vai ficar {ext:months} meses afastado.`,
        "O boletim médico {doClub} confirmou a gravidade da lesão de {surname}. A previsão é de cerca de {jogos:missed} fora.",
        "Rivais, ex-companheiros e torcedores se uniram numa corrente de apoio ao camisa {shirt}, que passa por cirurgia nos próximos dias.",
      ],
      cover: ["A longa volta de {surname}", "{surname}: \"Não vou prometer data. Vou prometer que vou voltar\"", "{ext:months} meses contra o relógio"],
    };
  },

  "flop-signing": (c) => {
    const position = c.seed.player.position;
    const keeper = position === "GOL";
    const defender = DEFENSE.has(position);
    const goals = c.seed.n.goals ?? 0;
    const fee = c.seed.n.fee ?? 0;
    const dry = !keeper && !defender && goals + (c.seed.n.assists ?? 0) < 8;
    const age = c.seed.player.age;
    const production = goals === 0 ? "nenhum gol e {assistsText} em {appsText}" : "{goalsText} e {assistsText} em {appsText}";
    const perGoal = goals > 0 ? (Math.round((fee / goals) * 10) / 10).toString().replace(".", ",") : "";
    return {
      kicker: ["FURADA MILIONÁRIA", "CADÊ O CRAQUE?", "MICO DO ANO", "CHEQUE SEM RETORNO"],
      title: [
        "€{n:fee} milhões depois, a torcida {doClub} pergunta: cadê {surname}?",
        "{oOpp} agradece: {surname} custou {n:fee} milhões de euros e não rendeu",
        dry
          ? goals === 0 ? "Nenhum gol por €{n:fee} milhões: a conta de {surname} não fecha" : "{goalsText} por €{n:fee} milhões: a conta de {surname} não fecha"
          : keeper ? "Goleiro de €{n:fee} milhões, nota {rating}: a conta não fecha" : "Nota {rating} por €{n:fee} milhões: a conta de {surname} não fecha",
        "Contratação milionária, decepção do mesmo tamanho: o ano de {surname}",
        "Do outro lado, só risada: {oOpp} vendeu {surname} na hora certa",
        "{surname} vale o que custou? A torcida {doClub} já respondeu",
        "Corneta liberada: o mico de {n:fee} milhões de euros {doClub}",
        "{oClub} pagou caro e levou pouco: {surname} decepciona",
        "Dinheiro na conta {doOpp}, dor de cabeça {noClub}",
        "Ainda dá tempo? {surname} fecha a primeira temporada no vermelho",
      ],
      shout: ["CADÊ O CRAQUE?", "FURADA!", "MICO DE OURO!", "DEVOLVE!", "PREJUÍZO!", "QUE FASE!"],
      subtitle: [
        "Contratado junto {aoOpp} por €{n:fee} milhões, o camisa {shirt} fechou a temporada com nota média {rating} e virou alvo da torcida.",
        dry ? `${production}: pouco para quem chegou com status de salvador.` : keeper ? "Só {cleanText} em toda a temporada, e falhas demais para quem custou tanto." : "Nota média {rating} em {appsText}: pouco para quem chegou com status de salvador.",
        "Enquanto isso, {oOpp} reinvestiu o dinheiro da venda e agradece pela negociação.",
        "A diretoria {doClub} defende a contratação e pede paciência; a arquibancada já não tem.",
      ],
      lead: [
        "Quando {player} foi apresentado {noClub}, havia faixa na porta do estádio, camisa esgotada na loja e promessa de temporada histórica. {season} acabou, e o que sobrou foi uma conta de €{n:fee} milhões e uma pergunta: o que aconteceu?",
        "{n:fee} milhões de euros. Esse foi o preço que {oClub} pagou {aoOpp} por {surname}. O retorno, até aqui, ficou muito abaixo do investimento.",
        "Do lado {doOpp}, a temporada de {surname} é acompanhada com um sorriso discreto: o clube vendeu o jogador por €{n:fee} milhões, e o comprador ainda espera ver o craque que pagou.",
        dry
          ? `Faltou o principal: ${production}. Para uma contratação de €{n:fee} milhões, a torcida {doClub} esperava muito mais do camisa {shirt}.`
          : "Nota média {rating}. Para quem custou €{n:fee} milhões, é boletim de aluno em recuperação, e a torcida {doClub} não perdoou.",
      ],
      body: [
        "A apresentação foi de gala: estádio aberto, fogos, camisa {shirt} estendida pelo presidente e discurso sobre \"novo patamar\". Na arquibancada, milhares de torcedores gritavam o nome dele antes mesmo de ele tocar na bola.",
        dry
          ? `Em campo, a história foi outra: ${production}.${perGoal ? ` Na conta fria das mesas redondas, cada gol saiu por €${perGoal} milhões.` : " Na conta fria das mesas redondas, nem dá para calcular o preço por gol."} Nos jogos grandes, ele apareceu mais reclamando com a arbitragem do que perto da área.`
          : keeper
            ? "Debaixo das traves, a história foi outra: só {cleanText} na temporada, nota média {rating} e uma coleção de falhas que virou figurinha nas redes. A cada bola alta, a arquibancada prendia a respiração."
            : defender
              ? "Em campo, a história foi outra: nota média {rating} em {appsText}, erros de posicionamento em jogos decisivos e uma lentidão na cobertura que os adversários aprenderam a explorar."
              : goals >= 3
                ? "Em campo, a história foi outra: nota média {rating} em {appsText}. Até teve {goalsText}, mas ele sumiu justamente nos jogos grandes, e a irregularidade virou a marca da temporada."
                : "Em campo, a história foi outra: nota média {rating} em {appsText}. Faltou presença perto da área, sobrou irregularidade, e ele sumiu justamente nos jogos grandes.",
        "Do outro lado, a festa é discreta, mas existe. {oOpp} usou o dinheiro da venda para reforçar o elenco e equilibrar as contas. Um dirigente {doOpp}, entre risos, resumiu: \"A gente vendeu um jogador. Eles compraram uma expectativa.\"",
        "Nas mesas redondas, o caso virou pauta fixa. Teve quem comparasse o valor ao preço de um centro de treinamento novo, teve quem fizesse a conta em salários do elenco inteiro e teve quem, com mais calma, lembrasse que adaptação leva tempo.",
        "A diretoria {doClub} sustenta a aposta. O argumento oficial é que a primeira temporada num clube novo nunca é a régua certa, e que o jogador precisou se adaptar a outro esquema, outra cidade e outra pressão.",
        "Nos bastidores, o clima é mais tenso. Conselheiros já cobram explicações sobre o processo de contratação, e há quem defenda negociar o jogador na próxima janela, mesmo com prejuízo.",
        age <= 23
          ? "A favor dele, a idade: aos {age} anos, ainda há tempo de sobra para transformar o mico em investimento. Mas a paciência da arquibancada costuma durar menos que um contrato."
          : age >= 30
            ? "Contra ele, o relógio: aos {age} anos, não há muito tempo para curva de adaptação. Ou ele responde já, ou vira o exemplo que todo diretor vai citar quando quiser evitar uma contratação cara."
            : "Aos {age} anos, {surname} está na idade em que se espera rendimento imediato. A próxima temporada vai dizer se foi tropeço ou erro de avaliação.",
        "{surname} evita o assunto. Nas poucas entrevistas, repetiu que o preço \"não entra em campo\" e que vai responder jogando. A torcida, por enquanto, responde com vaias e memes.",
      ],
      quote: [
        "Eu não escolhi o valor. Eu escolhi o clube. O preço não entra em campo comigo.",
        "Sei que não fiz a temporada que eu queria. Sou o primeiro a me cobrar.",
        "Pode vaiar. Vaia faz parte. Eu vou trabalhar em dobro para transformar isso em aplauso.",
        "Adaptação não é desculpa, mas é real. Ano que vem vão ver outro jogador.",
        "Eu leio tudo, sim. E guardo. Um dia vou lembrar de cada comentário.",
        "Tenho respeito {peloOpp}, mas não me arrependo de nada. Vim para ganhar aqui.",
      ],
      voices: [
        { who: "Presidente {doClub}", text: "Ninguém avalia um investimento desse tamanho em uma temporada. Eu continuo acreditando no jogador e no projeto." },
        { who: "Dirigente {doOpp}", text: "Foi um ótimo negócio para nós. Desejo sorte a ele, de coração. E agradeço a gentileza do pagamento em dia." },
        { who: "Comentarista de mesa redonda", text: "Com esse dinheiro dava para montar meio time. Escolheram comprar um jogador, e o futebol dele não veio junto na transferência." },
        { who: "Ex-companheiro de {surname}", text: "Eu joguei com ele, eu sei o que ele sabe fazer. Isso é fase. Quem rir agora vai ter que engolir depois." },
      ],
      fans: {
        home: [
          "{n:fee} milhões de euros pra isso, eu tô passando mal",
          "devolve e pede o dinheiro de volta",
          "o cara joga de terno, só pode",
          dry ? (goals === 0 ? "nenhum gol na temporada. NENHUM" : "{goalsText} na temporada. o reserva do reserva faz isso") : keeper ? "cada chute no gol é um susto, que ano" : "nota {rating}, a nota da minha redação era maior",
          "gente calma, primeiro ano é adaptação",
          "diretoria que contratou tem que ser cobrada também",
          "comprei a camisa {shirt}, agora é pano de chão",
          "dá mais uma temporada pra ele, ninguém desaprende do nada",
          "{oOpp} tá rindo até agora",
          "vende na próxima janela e esquece",
        ],
        away: [
          "obrigado pelos {n:fee} milhões, volte sempre kkkkk",
          "vendemos na hora certa, diretoria nossa é gênio",
          "melhor venda da história do clube",
          "a gente já sabia, só vocês não",
          "manda mais dinheiro que a gente manda outro desse",
          "aqui ele jogava bem, deve ser o time de vocês kkk",
          "quem quiser mais um, temos promoção",
        ],
      },
      takes: {
        hype: [
          "Calma, gente! Primeira temporada num clube grande, pressão do valor, tudo novo. Eu já vi muita contratação cara virar ídolo no segundo ano!",
          "Eu defendo! Esse jogador tem qualidade, ninguém perde futebol de uma hora para outra. Dá estrutura, dá confiança, e ele devolve!",
          "Vocês esquecem que o preço não é culpa dele. Jogador não assina o cheque. Ele assina o contrato e entra em campo.",
        ],
        corneta: [
          "Pra mim é a pior contratação da temporada, e não é nem perto! {n:fee} milhões de euros num jogador que some quando o jogo aperta!",
          dry
            ? `Faz a conta comigo: €{n:fee} milhões, ${goals === 0 ? "nenhum gol" : "{goalsText}"}. Isso não é contratação, é investimento com rendimento negativo!`
            : keeper ? "Goleiro de €{n:fee} milhões tem que pegar pênalti de olho fechado. Esse aí não pega nem resfriado!" : "Nota {rating}! Com esse dinheiro eu contratava três titulares e ainda sobrava para reformar o vestiário!",
          "O maior vencedor dessa transferência foi {oOpp}. Pegou o dinheiro e ainda deixou o problema na porta do vizinho!",
        ],
        analysis: [
          "Taticamente, ele foi mal encaixado. Rendia num time que jogava para ele; aqui, precisou se adaptar a um sistema que não favorece suas características.",
          dry
            ? `O problema está na produção: ${production}. E repara que ele finaliza pouco, sinal de que a bola não chega nas condições certas.`
            : keeper ? "O problema do goleiro é de confiança. Uma falha puxa a outra, e a defesa passa a jogar com medo de recuar a bola para ele." : "A nota {rating} reflete irregularidade mais do que falta de qualidade. Ele alterna bons jogos com atuações apagadas, e é isso que irrita.",
          "O valor de €{n:fee} milhões pesa. Psicologicamente, todo erro vira manchete e todo acerto parece obrigação. É um ambiente difícil para qualquer um.",
        ],
      },
      poll: [
        { question: "{surname} merece mais uma temporada {noClub}?", yes: "Merece", no: "Vende já", yesShare: 41 },
        { question: "Quem ganhou com a transferência de {surname}?", yes: "Quem vendeu", no: "Quem comprou", yesShare: 83 },
        { question: "€{n:fee} milhões foi dinheiro jogado fora?", yes: "Foi", no: "Calma, é cedo", yesShare: 68 },
      ],
      radio: [
        "Lá vai ele, o jogador de {n:fee} milhões de euros! Tenta o drible e perde a bola. De novo.",
        "A torcida começa a se impacientar, ouvinte. O camisa {shirt} não encontra o jogo!",
        "Errou o passe mais fácil da tarde! Isso aí não tem preço... aliás, tem: €{n:fee} milhões!",
        "Vaias para {surname} na saída de campo. A paciência da arquibancada acabou.",
      ],
      chat: [
        "quem foi o gênio que aprovou essa compra",
        "{n:fee} milhões de euros gente. EUROS.",
        "dava pra pagar o salário do elenco inteiro",
        "calma, ano passado ele era o melhor jogador {doOpp}",
        "era. passado. tempo verbal importante",
        "o pessoal {doOpp} mandou figurinha de agradecimento no grupo do trabalho",
        dry ? "vou mutar o grupo até ele fazer um gol" : "vou mutar o grupo até ele jogar uma partida inteira bem",
        "então muta pra sempre kkkkk",
        "eu ainda acredito. ele treina bem, o problema é o técnico",
      ],
      notifications: [
        "Empresário: \"Não lê os comentários. Sério. Não lê\"",
        "Diretor de futebol: \"Reunião amanhã cedo para conversar sobre a próxima temporada\"",
        "Você foi marcado num meme: \"quanto eu acho que vale x quanto pagaram\"",
        "Ex-companheiro {doOpp}: \"Volta pra cá que aqui você era feliz kkk\"",
        "Mãe: \"Filho, desliguei a TV. Aquele homem da mesa redonda é muito chato\"",
      ],
      hashtags: ["Devolve{surname}", "CadêOCraque", c.seed.clubId ? "{clubAbbr}" : "Mercado", "FuradaMilionária", "Obrigado{opp}", "Paciência{surname}"],
      tv: [
        "Contratado por €{n:fee} milhões, {player} termina a temporada sob críticas {noClub}. A nota média de {rating} ficou longe do esperado.",
        "Na casa {doOpp}, clube que vendeu o jogador, o clima é outro: a venda de {surname} já é tratada como um dos melhores negócios da história recente.",
        "A diretoria {doClub} pede paciência com {surname}. A torcida, nem tanto. Veja a repercussão.",
      ],
      cover: ["O mico de €{n:fee} milhões", "{surname}: \"O preço não entra em campo comigo\"", "Quem pagou, chorou: o ano perdido de {surname}"],
    };
  },

  "record-signing": (c) => {
    const position = c.seed.player.position;
    const keeper = position === "GOL";
    const defender = DEFENSE.has(position);
    const age = c.seed.player.age;
    const titles = (c.seed.n.titles ?? 0) > 0;
    const full = keeper ? "{cleanText} e nota média {rating}" : defender ? "nota média {rating} e liderança na defesa" : "{goalsText}, {assistsText} e nota média {rating}";
    const headStat = keeper ? "{cleanText}" : defender ? "Nota {rating}" : "{goalsText}";
    return {
      kicker: ["DINHEIRO BEM GASTO", "VALEU CADA CENTAVO", "INVESTIMENTO DE OURO", "CONTRATAÇÃO DO ANO"],
      title: [
        "€{n:fee} milhões? Saiu barato: {surname} pagou a conta em campo",
        "{surname} vale cada euro: {n:fee} milhões e uma temporada de gala",
        `${headStat} na primeira temporada: {surname} justifica os €{n:fee} milhões`,
        "{oOpp} se arrepende: {surname} brilha com a camisa {doClub}",
        "Contratação do ano: {surname} chegou caro e entregou mais ainda",
        "Do preço à prova: {surname} transforma {n:fee} milhões de euros em espetáculo",
        "{oClub} pagou caro e saiu no lucro",
        "A torcida {doClub} já esqueceu o valor. Só lembra dos lances de {surname}",
        "Arrependimento do outro lado: {oOpp} vendeu {surname} cedo demais",
        "{surname} chegou como aposta milionária e termina o ano como ídolo",
      ],
      shout: ["SAIU BARATO!", "VALEU CADA EURO!", "DINHEIRO BEM GASTO!", "QUE NEGÓCIO!", "PECHINCHA!", "PAGOU E LEVOU!"],
      subtitle: [
        `Contratado junto {aoOpp} por €{n:fee} milhões, o camisa {shirt} fechou a primeira temporada com ${full}.`,
        "A torcida {doClub} esperava um craque. Recebeu um craque com nota média {rating} e fome de jogo grande.",
        "Enquanto {oClub} comemora, {oOpp} tenta explicar à própria torcida por que vendeu.",
        "Dirigentes de outros clubes já usam o caso como exemplo: às vezes, o caro sai barato.",
      ],
      lead: [
        `Quando {oClub} anunciou o pagamento de €{n:fee} milhões por {player}, choveu crítica. Uma temporada depois, os críticos sumiram e ficou só o futebol: ${full}.`,
        "{n:fee} milhões de euros parecia loucura. Hoje parece pechincha. {surname} chegou {aoClub} sob desconfiança e termina {season} como a melhor notícia do ano.",
        "Do lado {doOpp}, a temporada de {surname} é acompanhada com um aperto no peito: o clube vendeu o jogador por €{n:fee} milhões e agora o vê brilhar com outra camisa.",
        "Tem contratação que custa caro. E tem contratação que vale caro. {player} provou, em {season}, que é da segunda categoria.",
      ],
      body: [
        "O anúncio veio cercado de dúvida. Comentaristas falavam em exagero, conselheiros pediam explicações, e até parte da torcida achou que o clube tinha pago demais. A pré-temporada mal tinha terminado quando as primeiras atuações começaram a mudar a conversa.",
        keeper
          ? "Os números contam o resto: {appsText}, {cleanText} e nota média {rating}. Mais do que isso, {surname} virou o porto seguro do time, o jogador que segura as pontas quando o jogo aperta."
          : defender
            ? "Os números contam o resto: nota média {rating} em {appsText}. Mais do que isso, {surname} virou o xerife do time, o jogador que organiza a defesa e sai jogando quando o jogo trava."
            : `Os números contam o resto: ${full} em {appsText}. Mais do que isso, {surname} virou referência técnica do time, o jogador para quem a bola vai quando o jogo trava.`,
        "Do outro lado, o arrependimento é público. Torcedores {doOpp} cobram a diretoria nas redes, e um conselheiro chegou a dizer que a venda \"pagou as contas do ano e hipotecou a próxima década\".",
        "Na diretoria {doClub}, o sorriso é discreto, mas indisfarçável. O diretor de futebol que bancou a negociação, criticado na época, agora é tratado como visionário nos corredores do clube.",
        "No mercado, a valorização já é assunto aberto. Se foi caro na chegada, {surname} hoje vale ainda mais, e o clube não pensa em ouvir propostas.",
        "Quem conhece {surname} garante que o preço nunca foi assunto em casa. \"Ele ria quando falavam do valor. Dizia que quem joga é a perna, não o contrato\", conta um amigo de infância.",
        age <= 23
          ? "Aos {age} anos, ele ainda tem margem para crescer, e é isso que mais assusta os rivais: o investimento talvez nem tenha atingido o teto."
          : age >= 30
            ? "Aos {age} anos, {surname} provou que contratação cara não é só para promessa. Experiência também tem preço, e o dele foi justo."
            : "Aos {age} anos, no auge físico, {surname} encontrou o lugar certo para jogar o melhor futebol da carreira: {oClub}.",
      ],
      quote: [
        "Eu não posso controlar o preço. Posso controlar o que faço em campo. Acho que respondi.",
        "Quando cheguei, ouvi que era caro demais. Guardei isso. Foi combustível o ano inteiro.",
        "Tenho carinho enorme {peloOpp}. Foi lá que eu cresci. Mas aqui eu encontrei o meu lugar.",
        "O valor é número de contrato. O que fica é a torcida cantando meu nome.",
        "Ainda não fiz nada perto do que quero fazer aqui. Esse foi só o começo.",
        "Agradeço à diretoria por ter apostado em mim quando todo mundo dizia que era loucura.",
      ],
      voices: [
        { who: "Presidente {doClub}", text: "Fomos muito criticados. Hoje eu digo com tranquilidade: foi o melhor negócio que este clube fez em muito tempo." },
        { who: "Torcedor {doOpp}", text: "Vender ele foi o maior erro da nossa diretoria. Toda vez que eu vejo um lance dele, dói." },
        { who: "Técnico {doClub}", text: "Ele não é só talento. Chega cedo, sai tarde, conversa com os mais novos. O preço não mede isso." },
        { who: "Analista de mercado", text: "Com esse rendimento, ele já vale mais do que foi pago. Contábil e esportivamente, foi um acerto." },
      ],
      fans: {
        home: [
          "{n:fee} milhões e eu achando pouco",
          "quem criticou a contratação vai pedir desculpa quando?",
          "melhor dinheiro que esse clube já gastou",
          keeper ? "esse goleiro vale o estádio inteiro" : defender ? "zagueiro desse nível não tem preço, tem sorte de achar" : "{goalsText} e ainda tem gente reclamando do preço",
          "{oOpp} chorando no cantinho kkkk",
          "camisa {shirt} esgotada de novo na loja",
          "renovação vitalícia já",
          "eu fui um dos que reclamou. retiro tudo",
          "a diretoria acertou uma, deixa eles comemorarem",
          "valeu cada centavo e ainda sobrou troco",
        ],
        away: [
          "vender ele foi o maior erro da nossa diretoria",
          "aqui ele não jogava assim, juro",
          "manda de volta, a gente devolve o dinheiro",
          "nem quero ver os lances, dói demais",
          "time rico compra pronto, aí é fácil",
          "quero ver repetir no segundo ano",
          "nossa diretoria vendeu o futuro pra pagar o presente",
        ],
      },
      takes: {
        hype: [
          "Contratação do ano, sem discussão! Pagaram caro? Pagaram! E recebem de volta todo domingo!",
          `Olha os números: ${full}. Isso é jogador de prateleira de cima, e quem achava caro hoje sabe que é barato!`,
          "Se colocar na balança o que ele rendeu, o que valorizou e o que vende de camisa, o clube já está no lucro!",
        ],
        corneta: [
          titles
            ? "Bom jogador, ninguém nega. Mas espera o segundo ano, quando a novidade passar e os adversários estudarem ele. Aí a gente conversa."
            : "Bom jogador, ninguém nega. Mas {n:fee} milhões de euros? Com esse valor ele tinha que trazer taça, e taça não veio.",
          "Eu ainda acho que pagaram acima. Rendeu? Rendeu. Mas o mercado inteiro fica inflacionado por causa de negociação assim.",
          "Temporada boa é uma. Quero ver consistência. Muita contratação cara brilha no primeiro ano e some no segundo.",
        ],
        analysis: [
          "O encaixe foi perfeito. O técnico montou o time para potencializar as características dele, e ele respondeu com protagonismo.",
          keeper
            ? "Ele mudou o jeito de o time defender: a linha sobe mais porque confia no goleiro, e a saída de bola ficou mais limpa."
            : defender
              ? "Ele mudou o jeito de o time defender: com ele, a linha sobe mais e o time rouba a bola mais perto do gol adversário."
              : "Repara na participação em gols: ele não só termina jogadas, ele cria. Isso valoriza qualquer investimento.",
          "Do ponto de vista de mercado, o clube comprou um ativo que valorizou. Se um dia vender, provavelmente recebe mais do que pagou.",
        ],
      },
      poll: [
        { question: "{surname} foi a contratação do ano?", yes: "Foi sim", no: "Teve melhor", yesShare: 77 },
        { question: "{oOpp} errou ao vender {surname}?", yes: "Errou feio", no: "Fez o certo", yesShare: 72 },
        { question: "€{n:fee} milhões ficou barato?", yes: "Barato", no: "Preço justo", yesShare: 55 },
      ],
      radio: [
        "Olha o investimento rendendo, ouvinte! Cada toque dele é um euro bem gasto!",
        "Pode pagar o que for! Jogador assim não tem preço!",
        keeper ? "Que defesa! O goleiro de {n:fee} milhões fecha a porta mais uma vez!" : "É dele, é dele! O homem dos {n:fee} milhões de euros resolve mais uma vez!",
        "Torcedor {doOpp}, se estiver ouvindo, desliga o rádio agora!",
      ],
      chat: [
        "o cara joga MUITO",
        "e pensar que teve gente aqui pedindo pra não contratar",
        "quem foi? cita nome",
        "não vou citar, mas começa com o administrador do grupo kkkk",
        "fui eu sim e retiro o que disse",
        "o pessoal {doOpp} sumiu do grupo do trabalho",
        "já comprei a camisa {shirt} pro meu filho",
        "renovação vitalícia já",
        "melhores {n:fee} milhões da história",
      ],
      notifications: [
        "Presidente: \"Obrigado por fazer a gente parecer gênio\"",
        "Empresário: \"Seu valor de mercado disparou. Depois a gente conversa\"",
        "Ex-companheiro {doOpp}: \"Aqui todo mundo sente sua falta. A torcida principalmente\"",
        "Você foi eleito a contratação da temporada pelos torcedores {doClub}",
        "Mãe: \"Lembra quando falaram que você era caro? Eu guardei os recortes\"",
      ],
      hashtags: ["ValeuCadaEuro", "SaiuBarato", c.seed.clubId ? "{clubAbbr}" : "Mercado", "ContrataçãoDoAno", "Obrigado{surname}", "InvestimentoDeOuro"],
      tv: [
        "Contratado por €{n:fee} milhões, {player} fecha a temporada como um dos grandes destaques {doClub}.",
        `{oOpp} vendeu, {oClub} comprou e {surname} respondeu em campo: ${full}.`,
        "A contratação mais comentada do ano transformou desconfiança em aplauso. Veja os melhores momentos de {surname}.",
      ],
      cover: ["{surname} vale quanto pesa", "O craque de €{n:fee} milhões", "{surname}: \"O valor é número de contrato. O que fica é a torcida\""],
    };
  },

  viral: (c) => {
    const position = c.seed.player.position;
    const keeper = position === "GOL";
    const defender = DEFENSE.has(position);
    const age = c.seed.player.age;
    const millions = c.seed.n.followersMillions ?? 1;
    const mega = millions >= 100;
    const seg = millions === 1 ? "1 milhão de seguidores" : "{n:followersMillions} milhões de seguidores";
    const segShort = millions === 1 ? "1 milhão" : "{n:followersMillions} milhões";
    const pitch = keeper ? "{cleanText} na temporada" : defender ? "nota média {rating} em {appsText}" : "{goalsText} na temporada e nota média {rating}";
    const causes = {
      dance: {
        what: "a dancinha da comemoração",
        daWhat: "da dancinha da comemoração",
        title: "A dancinha de {surname} parou a internet {deNovo}",
        lead: "Bastaram alguns segundos de comemoração. {surname} puxou dois companheiros para o canto do campo, ensaiou uns passos meio desengonçados e, sem saber, criou a trend do ano.",
        body: keeper
          ? "Tudo começou depois de um pênalti defendido. {surname} levantou, chamou os zagueiros para o canto do campo e puxou uma coreografia ensaiada no vestiário. O vídeo, gravado da arquibancada, ganhou o país em poucas horas, e logo eram crianças, avós e jogadores de outros clubes repetindo os passos."
          : "Tudo começou numa comemoração de gol. {surname} chamou dois companheiros para o canto do campo e puxou uma coreografia ensaiada no vestiário. O vídeo, gravado da arquibancada, ganhou o país em poucas horas, e logo eram crianças, avós e jogadores de outros clubes repetindo os passos.",
        quote: "A dancinha nasceu no vestiário, de zoeira. Se eu soubesse que ia viralizar, tinha ensaiado mais.",
        fan: "minha avó aprendeu a dancinha antes de aprender a mandar áudio",
        chat: "minha filha passou o jantar inteiro fazendo a dancinha dele",
        notif: "Você foi marcado em mais um vídeo de gente imitando a sua dancinha",
        tag: "DancinhaDo{surname}",
      },
      interview: {
        what: "a entrevista na beira do gramado",
        daWhat: "da entrevista na beira do gramado",
        title: "\"Foi de canela, mas foi com o coração\": {surname} vira bordão nacional",
        lead: "Ele só queria explicar um lance. Microfone na frente, suor escorrendo, {surname} soltou um \"foi de canela, mas foi com o coração\" que, em poucas horas, estava em camiseta, figurinha e até em placa de loja de bairro.",
        body: "Tudo começou na saída de campo. Perguntado sobre o lance mais comentado do jogo, {surname} coçou a cabeça, riu e mandou a frase que virou bordão: \"foi de canela, mas foi com o coração\". O trecho foi recortado da transmissão e, em poucas horas, estava em todos os celulares do país.",
        quote: "Eu nem lembro de ter falado aquilo. Estava cansado, falei o que veio. Agora todo mundo me cumprimenta com a frase.",
        fan: "\"foi de canela mas foi com o coração\" virou meu status",
        chat: "meu professor usou o bordão do {surname} na prova de hoje kkkk",
        notif: "Uma loja de camisetas pediu autorização para estampar \"foi de canela, mas foi com o coração\"",
        tag: "FoiComOCoração",
      },
      meme: {
        what: "a cara de espanto que virou figurinha",
        daWhat: "da cara de espanto que virou figurinha",
        title: "A cara de espanto de {surname} virou a figurinha mais usada do país",
        lead: "Uma bola na trave, uma câmera no lugar certo e a expressão de {surname}: olhos arregalados, boca aberta, mãos na cabeça. Pronto. O país ganhou uma figurinha nova, e ele, uma fama que nenhum lance tinha dado.",
        body: "A cena durou dois segundos na transmissão. Depois de uma bola na trave, a câmera fechou no rosto de {surname}, e a cara de espanto chegou aos grupos de mensagem antes do intervalo. Em uma semana, virou resposta para tudo: boleto, prova surpresa, mensagem do chefe no domingo.",
        quote: "Minha cara virou resposta para boleto. Eu não sei se rio ou se choro. Por enquanto, estou rindo.",
        fan: "usei a figurinha dele pra responder meu chefe e quase fui demitido",
        chat: "manda a figurinha do {surname} pro grupo da família que eles ainda não conhecem",
        notif: "Sua figurinha foi a mais enviada do país nesta semana",
        tag: "CaraDe{surname}",
      },
      play: {
        what: keeper ? "a defesa de calcanhar" : "a caneta seguida de chapéu",
        daWhat: keeper ? "da defesa de calcanhar" : "da caneta seguida de chapéu",
        title: keeper ? "Defesa de calcanhar: o lance de {surname} que o mundo inteiro viu" : "Caneta, chapéu e milhões de views: o lance de {surname} rodou o mundo",
        lead: keeper
          ? "A bola já tinha passado por ele. Já era gol. Até que {surname}, de costas, esticou a perna e tirou de calcanhar em cima da linha. O vídeo rodou o mundo antes do apito final."
          : "Primeiro a caneta. Depois, sem deixar a bola cair, o chapéu. {surname} deixou dois marcadores no chão num lance só, e o vídeo rodou o mundo antes do apito final.",
        body: "O lance foi revisto de todos os ângulos: em câmera lenta, com trilha sonora, com narração em outras línguas. Perfis internacionais compartilharam, ex-craques comentaram, e o vídeo virou o mais assistido da temporada entre os clubes do país.",
        quote: keeper ? "Eu só pensei: vai do jeito que der. Saiu de calcanhar. Se fosse treino, nunca mais saía." : "Na hora eu nem pensei. Quando vi, a bola já estava do outro lado. Fui ver o vídeo depois e achei que era montagem.",
        fan: "assisti o lance umas quarenta vezes e ainda não entendi como",
        chat: "o lance do {surname} passou num programa lá de fora, meu primo que mora fora mandou",
        notif: "Um perfil de futebol internacional compartilhou o seu lance",
        tag: keeper ? "CalcanharDe{surname}" : "CanetaEChapéu",
      },
    };
    const keys = ["dance", "interview", "meme", "play"] as const;
    const v = causes[keys[Math.floor(c.rand("viral-cause") * keys.length) % keys.length]];
    return {
      kicker: ["FENÔMENO DAS REDES", "VIRALIZOU", "O ASSUNTO DO MOMENTO", "EM ALTA NAS REDES"],
      title: [
        v.title,
        `{surname} vira fenômeno nas redes e chega a ${seg}`,
        "Do gramado para o celular de todo mundo: o fenômeno {surname}",
        `${seg}: {surname} já tem mais fã que muito clube`,
        "Internet parada: {surname} vira meme, figurinha e trend",
        "Até a sua tia já compartilhou: {surname} é o rei do engajamento",
        "Fenômeno digital: {surname} ganha seguidores mais rápido do que o time ganha jogo",
        "O país descobriu {surname}, e o país quer mais",
        mega ? "{n:followersMillions} milhões de fãs: {surname} vira estrela global sem sair do campo" : "Fama instantânea: a semana em que {surname} virou celebridade",
      ],
      shout: ["VIRALIZOU!", "PAROU A INTERNET!", "TÁ EM TODO LUGAR", "O PAÍS INTEIRO VIU", "FENÔMENO!", "EXPLODIU!"],
      subtitle: [
        `${v.what} se espalhou pelo país, e o camisa {shirt} {doClub} fechou a temporada com ${seg}.`,
        "Marcas, artistas e até jogadores rivais entraram na brincadeira; o celular dele não para de vibrar.",
        `Em campo, ${pitch}; fora dele, uma avalanche de seguidores que ninguém no clube previa.`,
        "O clube já estuda como aproveitar o fenômeno, e o jogador garante que o foco continua no futebol.",
      ],
      lead: [
        `Começou com ${v.what}. Terminou com ${seg}, o nome de {player} entre os assuntos mais comentados do país e um celular que, segundo amigos, precisou ficar no modo avião para ele conseguir dormir.`,
        v.lead,
        "Ninguém no departamento de comunicação {doClub} estava preparado. Em poucos dias, o perfil de {surname} passou a crescer mais rápido que o do próprio clube, e as mensagens chegavam mais depressa do que a equipe conseguia ler.",
        mega
          ? "{n:followersMillions} milhões de pessoas seguem {surname}. É mais gente do que a população de muitos países, e o número não para de subir."
          : `Ele era conhecido no futebol. Agora é conhecido por quem nunca viu um jogo inteiro: {surname} virou fenômeno, e a conta já marca ${seg}.`,
      ],
      body: [
        v.body,
        "A partir daí, foi efeito dominó. Perfis de humor fizeram montagens, influenciadores repetiram, e o vídeo passou a circular em grupos de família, de escola e de empresa. Gente que nunca tinha acompanhado {oClub} passou a saber quem era o camisa {shirt}.",
        "No clube, a reação foi de surpresa e oportunidade. A loja oficial registrou procura incomum pela camisa {shirt}, e o departamento de marketing já prepara uma linha de produtos inspirada no momento.",
        `Nem todo mundo achou graça. Um ex-jogador, num programa de TV, disse que "no meu tempo jogador ficava famoso por gol, não por vídeo". A resposta veio dos números: ${pitch}.`,
        "A família acompanha tudo com um misto de orgulho e espanto. A mãe criou um perfil só para comentar nas publicações do filho e virou celebridade própria: cada comentário dela junta milhares de curtidas.",
        `Especialistas em marketing esportivo dizem que o caso é raro: o alcance de {surname} já ultrapassa o futebol. Com ${seg}, ele passa a ser disputado por marcas de fora do esporte, de refrigerante a aplicativo de entrega.`,
        "O próprio {surname} tenta manter os pés no chão. Desativou as notificações, deixou a gestão das redes com uma equipe e repete a mesma frase a cada entrevista: o que o trouxe até aqui foi a bola.",
        age <= 22
          ? "Aos {age} anos, ele lida com a fama como a geração dele lida com tudo: pelo celular, com humor e sem muita cerimônia."
          : age >= 32
            ? "Aos {age} anos, {surname} conquistou uma geração que nem era nascida quando ele estreou. \"Meus filhos acham que eu sou famoso por causa do vídeo\", brinca."
            : "Aos {age} anos, {surname} descobriu que o mundo digital tem a sua própria torcida, e essa torcida não para de crescer.",
      ],
      quote: [
        v.quote,
        "Eu desligo o celular antes do jogo. Se deixar ligado, ele vibra até no aquecimento.",
        "Minha mãe agora tem mais seguidor do que muito jogador. Ela que devia dar entrevista.",
        keeper ? "É legal, é divertido, mas seguidor não defende pênalti. Meu trabalho é dentro de campo." : "É legal, é divertido, mas seguidor não faz gol. Meu trabalho é dentro de campo.",
        "Vi criança fazendo vídeo para me imitar. Isso me pegou. Eu já fui essa criança, imitando os meus ídolos no quintal.",
        "Não planejei nada. Acho que o pessoal gostou porque foi de verdade.",
      ],
      voices: [
        { who: "Diretor de marketing {doClub}", text: "Nunca vimos nada parecido. O alcance dele hoje é um patrimônio do clube, e a gente vai cuidar disso com responsabilidade." },
        { who: "Mãe de {surname}", text: "Eu não entendo nada dessas redes, mas comento em tudo. Se falarem mal do meu filho, eu respondo." },
        { who: "Companheiro de time", text: "Agora todo dia tem alguém filmando o treino. Ele leva na esportiva, mas na hora do coletivo é o mesmo de sempre: chato pra marcar." },
        { who: "Comentarista de TV", text: "Tem gente torcendo o nariz, mas é o futebol conversando com quem não acompanha futebol. Isso é bom para todo mundo." },
      ],
      fans: {
        home: [
          "{surname} é o maior influencer que esse clube já teve",
          v.fan,
          "vim pelo vídeo, fiquei pelo futebol",
          "gente ele joga bola também, assistam um jogo",
          "a mãe dele comentando em tudo é a melhor parte",
          `${segShort} de seguidores e ainda responde comentário, humilde demais`,
          "o marketing do clube tem que pagar comissão pra ele",
          "eu sou fã raiz, desde antes de viralizar",
          "ídolo da arquibancada E do celular, raro",
          "contrata um segurança pra esse menino, vai ser parado na rua",
        ],
        away: [
          "jogador de internet",
          "menos vídeo e mais treino",
          "influencer que joga bola nas horas vagas kkkk",
          "seguidor não ganha campeonato",
          "tá, mas e o futebol?",
          "vou deixar de seguir no dia do jogo contra a gente",
          "admito que ri, mas só um pouco",
        ],
      },
      takes: {
        hype: [
          "Isso é marca! O menino virou produto global sem agência, sem estratégia, só sendo ele mesmo. O clube tem que abraçar isso!",
          `Gente, ${seg}! Isso aproxima uma geração inteira do futebol. Criança que só via vídeo agora quer ir ao estádio!`,
          `E jogando bem, hein! Não é só vídeo, não: ${pitch}. O cara entrega em campo e ainda diverte a molecada.`,
        ],
        corneta: [
          "No meu tempo, jogador ficava famoso fazendo gol. Hoje é vídeo de celular. Eu me recuso a discutir isso numa mesa de futebol.",
          "Cuidado. Fama na internet é gasolina: ou acelera a carreira, ou queima o motor. Já vi muito talento se perder no celular.",
          "Quero ver no jogo grande, com a torcida rival zoando cada erro dele. Aí a gente descobre se a cabeça aguenta.",
        ],
        analysis: [
          "Do ponto de vista de mercado, a conta é simples: o valor comercial dele mudou de patamar. Isso pesa em renovação, patrocínio e até no interesse de clubes estrangeiros.",
          "Em campo, não houve queda de rendimento. A nota média {rating} mostra que a exposição não atrapalhou, pelo menos por enquanto.",
          "O desafio agora é gestão. Clubes grandes da Europa têm equipes só para cuidar da imagem de atletas assim. {oClub} vai ter que se profissionalizar nisso.",
        ],
      },
      poll: [
        { question: "A fama nas redes pode atrapalhar {surname} em campo?", yes: "Pode atrapalhar", no: "Ele tira de letra", yesShare: 38 },
        { question: "Você já viu o vídeo de {surname}?", yes: "Vi umas dez vezes", no: "Ainda não", yesShare: 88 },
      ],
      radio: [
        "Olha ele aí, o fenômeno da internet! Hoje sem vídeo, só futebol, ouvinte!",
        "A arquibancada inteira canta o nome do fenômeno das redes! Que festa!",
        "Se essa jogada for parar no celular, prepara, que vem mais um milhão de visualizações!",
        "Ele é viral, ouvinte, mas a bola no pé continua sendo a parte mais bonita!",
      ],
      chat: [
        "gente vocês viram o {surname} no vídeo",
        "VI. umas cinquenta vezes",
        v.chat,
        "meu chefe me mandou o vídeo, meu CHEFE",
        `${segShort} de seguidores, ele vai esquecer da gente`,
        "o perfil do clube tá pegando carona nele kkkk",
        "vou gravar a minha versão com o meu cachorro, aguardem",
        "ninguém precisa ver isso",
        "já postei",
      ],
      notifications: [
        `Parabéns! Sua conta alcançou ${seg}`,
        v.notif,
        "Mãe comentou na sua publicação: \"esse é meu filho!!! orgulho\"",
        "Comunicação {doClub}: \"Por favor, não poste nada sem passar pela gente\"",
        "Empresário: \"Tem marca querendo reunião. Me liga quando acordar\"",
        "Seu técnico da base: \"Eu sempre disse que você era artista\"",
        "Uma cantora famosa começou a seguir você",
        "Zagueiro do time rival: \"Vi o vídeo. No próximo jogo, vou te marcar em dobro\"",
        "Você tem 99+ solicitações de mensagem",
        "Grupo da família: sua tia mandou o seu vídeo pela décima vez",
      ],
      hashtags: [v.tag, "{surname}Viral", c.seed.clubId ? "{clubAbbr}" : "Viralizou", "ParouAInternet", "Fenômeno{surname}"],
      tv: [
        `Ele ficou conhecido no país inteiro por causa ${v.daWhat}. Agora, {player} soma ${seg}.`,
        "Do gramado para as telas: o fenômeno {surname} movimenta as redes e já interessa a marcas de fora do esporte.",
        "O camisa {shirt} {doClub} virou o assunto do momento. Veja como um vídeo mudou a carreira de {surname}.",
      ],
      cover: ["{surname}, o craque da timeline", `${seg} e contando`, "{surname}: \"Não planejei nada. Foi de verdade\""],
    };
  },

  "scandal-ban": (c) => {
    const hasClub = Boolean(c.seed.clubId);
    const ban = c.seed.n.banSeasons ?? 2;
    const betting = ban < 5;
    const long = ban >= 5;
    const age = c.seed.player.age;
    const scheme = betting ? "esquema de manipulação de apostas" : "esquema de compra de resultados";
    return {
      kicker: ["ESCÂNDALO", "CASO DE POLÍCIA", "BANIDO", betting ? "MÁFIA DAS APOSTAS" : "MALA PRETA"],
      title: [
        "{surname} é banido do futebol por {extf:banSeasons} temporadas",
        betting ? "Escândalo das apostas: {surname} está fora do futebol" : "Tentativa de comprar o título termina em banimento para {surname}",
        "Do gramado ao inquérito: a queda de {surname}",
        "{surname} fora: punição de {extf:banSeasons} temporadas choca o futebol",
        hasClub ? "{oClub} rescinde com {surname} após escândalo" : "Sem clube e sem futebol: {surname} pega {extf:banSeasons} temporadas de gancho",
        long ? "{extf:banSeasons} temporadas fora: a carreira de {surname} está em xeque" : "{extf:banSeasons} temporadas fora: a carreira de {surname} fica em suspenso",
        "Caso {surname}: investigação revela esquema e tribunal pesa a mão",
        "Ídolo no banco dos réus: {surname} é banido",
        "A noite em que {surname} deixou de ser jogador",
        "Gancho histórico: {surname} pega {extf:banSeasons} temporadas",
      ],
      shout: ["BANIDO!", "CASO DE POLÍCIA!", "CARTÃO VERMELHO!", "VERGONHA!", betting ? "APOSTOU E PERDEU" : "COMPROU E PERDEU", "FORA DO JOGO!"],
      subtitle: [
        `Investigação aponta participação do jogador num ${scheme}; tribunal esportivo aplica suspensão de {extf:banSeasons} temporadas.`,
        hasClub ? "{oClub} rescinde o contrato, o patrocinador rompe e o camisa {shirt} fica impedido de atuar por qualquer equipe." : "Sem contrato, sem patrocinador e sem poder ser registrado por nenhum clube até cumprir a pena.",
        "A defesa do jogador diz que vai recorrer; nas arquibancadas, a reação mistura decepção e revolta.",
        betting ? "Mensagens, transferências e uma casa de apostas no centro do caso: entenda como o esquema foi descoberto." : "Pagamentos por fora e conversas com intermediários: entenda como a tentativa de garantir o título veio à tona.",
      ],
      lead: [
        `O futebol acordou com a notícia que ninguém queria ler: {player} está banido por {extf:banSeasons} temporadas. Segundo a investigação, o jogador participou de um ${scheme}, e a punição foi confirmada pelo tribunal esportivo.`,
        betting
          ? "Começou com um padrão estranho de apostas. Terminou com {surname} banido do futebol. A investigação cruzou mensagens, movimentações financeiras e lances que, revistos em câmera lenta, ganharam outro significado."
          : "Começou com um pagamento sem explicação. Terminou com {surname} banido do futebol por {extf:banSeasons} temporadas. A investigação concluiu que houve tentativa de garantir o título nacional fora de campo, e o nome do jogador estava no centro do esquema.",
        hasClub
          ? "Até a semana passada, {surname} vestia a camisa {shirt} {doClub}. Hoje, está punido e sem contrato. A queda foi rápida, e barulhenta."
          : "Sem clube, sem patrocinador e agora sem futebol: {player} foi banido por {extf:banSeasons} temporadas após a conclusão das investigações.",
        "No tribunal, a sessão durou horas. Na saída, a decisão cabia numa linha: {surname} fica {extf:banSeasons} temporadas longe do futebol.",
      ],
      body: [
        betting
          ? "Segundo o relatório da investigação, batizada de Operação Cartão Marcado, o esquema funcionava com apostas em lances específicos: cartões, escanteios e pênaltis. Jogadores eram procurados por intermediários e recebiam para forçar situações durante as partidas."
          : "Segundo o relatório da investigação, batizada de Operação Placar Encomendado, o esquema tentava garantir o título nacional fora de campo, com pagamentos a quem pudesse influenciar resultados. O dinheiro, diz a denúncia, passava por contas de terceiros.",
        "O nome de {surname} aparece em mensagens apreendidas durante a investigação. Os diálogos, segundo quem teve acesso ao processo, deixam pouca margem para dúvida, embora a defesa sustente que foram tirados de contexto.",
        hasClub
          ? "A reação {doClub} foi imediata. Em nota oficial, o clube anunciou a rescisão do contrato, afirmou ter \"tolerância zero com qualquer ameaça à integridade do esporte\" e informou que colabora com as autoridades."
          : "Sem clube no momento da decisão, {surname} não contou nem com o apoio de um departamento jurídico. A defesa está a cargo de um escritório particular, que ainda estuda os próximos passos.",
        "O patrocinador pessoal também saiu de cena. A marca, que estampava o rosto do jogador em campanhas, suspendeu o contrato horas depois da decisão e tirou as peças publicitárias do ar.",
        betting
          ? "Na casa de apostas que patrocinava o jogador, ninguém atende o telefone. O contrato, celebrado na época como um dos mais generosos do mercado, agora é peça do processo."
          : "Os investigadores ainda tentam rastrear todo o caminho do dinheiro. Há suspeita de que outras pessoas estejam envolvidas, e novas fases da operação não estão descartadas.",
        "Nas arquibancadas, o sentimento é de traição. Torcedores que guardavam a camisa {shirt} no armário postaram fotos jogando a peça fora; outros pedem calma até o fim dos recursos.",
        long
          ? `Com {extf:banSeasons} temporadas de punição, a pergunta inevitável é se haverá volta. Aos {age} anos, {surname} só poderia retornar ${age + ban >= 34 ? "perto do fim da vida útil de um atleta" : "depois de anos longe do ritmo de jogo"}, e nenhum dirigente se arrisca a dizer se o receberia.`
          : "A pena de {extf:banSeasons} temporadas permite, em tese, um retorno. Mas especialistas lembram que o maior dano não está no calendário: está na imagem, e essa pena não tem prazo para acabar.",
        "O tribunal esportivo informou que o caso serve de \"recado para todo o futebol\". A entidade promete reforçar o monitoramento de apostas e criar um canal de denúncias anônimas para atletas procurados por aliciadores.",
      ],
      quote: [
        "Não vou falar sobre o processo. Meus advogados vão cuidar disso. Só peço que respeitem a minha família.",
        "Eu errei. Não vou fingir que não errei. Vou pagar o que tiver que pagar.",
        "Fui envolvido numa coisa maior do que eu imaginava. Quando percebi, já não tinha saída.",
        "Vou recorrer. Acredito que a verdade completa ainda não apareceu.",
        "Peço desculpas a quem acreditou em mim. Principalmente às crianças que vestiam a minha camisa.",
        "O futebol foi tudo na minha vida. Ficar longe dele é a punição que mais dói.",
      ],
      voices: [
        hasClub
          ? { who: "Presidente {doClub}", text: "Ninguém está acima da instituição. Doeu tomar essa decisão, mas não havia outra." }
          : { who: "Ex-dirigente de um clube por onde ele passou", text: "Trabalhei com ele e jamais imaginaria. É uma tristeza para quem acompanhou a carreira desde o início." },
        { who: "Delegado responsável pelo caso", text: "Não se trata de um erro isolado. Havia método, havia dinheiro e havia gente organizada por trás." },
        { who: "Advogado de defesa", text: "Meu cliente vai provar que não teve a participação que estão atribuindo a ele. Vamos recorrer em todas as instâncias." },
        { who: "Ex-companheiro de equipe", text: "A gente dividia o vestiário. Estou chocado. Se for verdade, ele traiu cada um de nós." },
      ],
      fans: {
        home: [
          "não acredito que defendi esse cara",
          "joguei a camisa {shirt} fora hoje",
          "e quantos jogos ele entregou na nossa cara?",
          "esperem o processo, ninguém viu as provas ainda",
          "{extf:banSeasons} temporadas é pouco",
          "ídolo nada, traidor",
          "minha filha chorou, ele era o jogador favorito dela",
          betting ? "por causa de aposta? com o salário que ele ganhava?" : "comprar título? sério? a gente ia ganhar no campo",
          "vergonha. só isso. vergonha",
          hasClub ? "diretoria fez certo em rescindir na hora" : "ainda bem que não tava em clube nenhum, imagina o estrago",
        ],
        away: [
          "sempre desconfiei daquele pênalti perdido",
          "agora explica muita coisa kkkk",
          "revisão de todos os jogos dele JÁ",
          "o futebol ficou mais limpo hoje",
          "ai ai, o ídolo de vocês hein",
          "punição tinha que ser pra vida inteira",
          "não é caso pra zoeira não, isso mancha o futebol de todo mundo",
        ],
      },
      takes: {
        hype: [
          "Eu quero aplaudir o tribunal! Punição exemplar, rápida e clara. É assim que se protege o futebol!",
          "Calma, gente. Ele tem direito a recurso. Já vi jogador condenado na opinião pública e absolvido depois. Vamos esperar.",
          "Talento ele tem de sobra. Se cumprir a pena, pedir desculpas de verdade e voltar, o futebol sabe perdoar. Já perdoou coisa pior.",
        ],
        corneta: [
          "{extf:banSeasons} temporadas é pouco! Quem mexe com resultado tinha que ser banido para sempre. Para sempre!",
          "E os clubes? Ninguém viu nada? Jogador sozinho não monta esquema. Tem que ir atrás de todo mundo!",
          betting ? "Isso é resultado de casa de apostas estampada em tudo que é camisa. Uma hora a conta ia chegar!" : "Tentar comprar o título! O cara tinha talento para ganhar no campo e escolheu o caminho da mala preta!",
        ],
        analysis: [
          "Juridicamente, a defesa tem pouco espaço: o tribunal se apoiou em provas materiais, não só em depoimentos. Um recurso pode reduzir, mas dificilmente anula a pena.",
          hasClub
            ? "Para {oClub}, o prejuízo é duplo: perde o jogador sem receber nada e ainda tem a imagem arranhada num momento delicado."
            : "Sem clube, o impacto é sobretudo pessoal: ele perde ritmo, mercado e, principalmente, credibilidade.",
          "Esportivamente, {extf:banSeasons} temporadas parado é uma eternidade. Aos {age} anos, um eventual retorno vai exigir praticamente recomeçar do zero.",
        ],
      },
      poll: [
        { question: "A punição de {extf:banSeasons} temporadas foi justa?", yes: "Foi pouco", no: "Foi exagero", yesShare: 79 },
        { question: "{surname} merece uma segunda chance depois da pena?", yes: "Merece", no: "Nunca mais", yesShare: 34 },
      ],
      radio: [
        "Plantão urgente, ouvinte: {surname} está banido do futebol! Repito: banido!",
        "Uma tarde triste para o esporte. O camisa {shirt}, que tantas vezes a gente narrou aqui, agora é caso de tribunal.",
        "Não tem gol, não tem jogada, não tem nada para comemorar hoje. Só o silêncio.",
        "Quem ama o futebol não pode passar pano: apurou, provou, puniu!",
      ],
      chat: [
        "GENTE VOCÊS VIRAM O {surname}",
        "banido??? tá de brincadeira",
        "{extf:banSeasons} temporadas, saiu agora no plantão",
        betting ? "aquele cartão bobo no fim do jogo... agora eu entendo" : "e eu achando que a gente ia ganhar o título no campo",
        "eu avisei que tinha algo estranho, ninguém me ouviu",
        "não avisou nada, tu queria era ele de capitão",
        "alguém sabe se vão tirar pontos do time?",
        "tô com vergonha de sair na rua com a camisa",
        "vou esperar o recurso antes de julgar, mas tá feio",
      ],
      notifications: [
        "Advogado: \"Não fale com a imprensa. Não poste nada. Me ligue\"",
        hasClub ? "Jurídico {doClub}: \"Comparecer amanhã para assinatura da rescisão\"" : "Tribunal esportivo: \"Notificação oficial da decisão em anexo\"",
        "Patrocinador: \"Comunicamos a suspensão imediata do contrato\"",
        "Mãe: \"Filho, atende o telefone. Eu só quero ouvir sua voz\"",
        "Você perdeu milhares de seguidores nas últimas horas",
        "Ex-companheiro: \"Eu confiava em você\"",
      ],
      hashtags: ["Banido", "Caso{surname}", betting ? "MáfiaDasApostas" : "PlacarEncomendado", "FutebolLimpo", "Vergonha", "JustiçaNoFutebol"],
      tv: [
        `Escândalo no futebol: {player} foi banido por {extf:banSeasons} temporadas após investigação sobre um ${scheme}.`,
        hasClub ? "{oClub} já rescindiu o contrato do jogador. A defesa promete recorrer da decisão." : "Sem clube, o jogador fica impedido de assinar com qualquer equipe até cumprir a pena. A defesa promete recorrer.",
        "A investigação aponta que o esquema envolvia intermediários e movimentações financeiras suspeitas. Acompanhe os detalhes do caso {surname}.",
      ],
      cover: ["A queda de {surname}", "Banido: como {surname} jogou a carreira fora", betting ? "A aposta mais cara da vida de {surname}" : "O título que {surname} tentou comprar"],
    };
  },

  retirement: (c) => {
    const hasClub = Boolean(c.seed.clubId);
    const position = c.seed.player.position;
    const keeper = position === "GOL";
    const defender = DEFENSE.has(position);
    const age = c.seed.player.age;
    const early = age <= 31;
    const old = age >= 37;
    const n = c.seed.n;
    const trophies = n.careerTrophies ?? 0;
    const ballon = n.ballon ?? 0;
    const oneClub = (n.clubs ?? 1) <= 1;
    const gear = keeper ? "as luvas" : "as chuteiras";
    const numbers = keeper ? "{jogos:careerApps}" : "{gols:careerGoals} em {jogos:careerApps}";
    const trophyLine = trophies === 0 ? "" : trophies === 1 ? "um título" : "{ext:careerTrophies} títulos";
    const ballonLine = ballon === 0 ? "" : ballon === 1 ? "uma Bola de Ouro" : "{extf:ballon} Bolas de Ouro";
    const clubsLine = oneClub ? "uma camisa só" : "{ext:clubs} clubes";
    const legacy = joinList(["{extf:careerSeasons} temporadas", numbers, trophyLine, ballonLine].filter(Boolean));
    return {
      kicker: ["FIM DE UMA ERA", "A ÚLTIMA PARTIDA", "OBRIGADO POR TUDO", "ADEUS AOS GRAMADOS"],
      title: [
        `{surname} pendura ${gear}`,
        `Aos {age} anos, {player} pendura ${gear}`,
        keeper ? "{jogos:careerApps} depois, {surname} pendura as luvas" : "{gols:careerGoals} depois, {surname} diz adeus",
        ballon ? "Da Bola de Ouro ao último aceno: {surname} se aposenta" : "Fim de uma era: {surname} se despede do futebol",
        oneClub ? "Uma camisa, uma vida: {surname} se despede {doClub}" : "{ext:clubs} clubes, uma história: {surname} se despede",
        "O último ato de {surname}: estádio lotado, lágrimas e aplausos até dos rivais",
        "Acabou. E foi lindo: {surname} se aposenta",
        "{surname} sai de campo e entra para a história",
        "A mãe chorou, o estádio cantou, e {surname} se despediu",
        early ? "Aos {age} anos, {surname} surpreende o futebol e anuncia a aposentadoria" : "{nick} se despede depois de {extf:careerSeasons} temporadas",
      ],
      shout: ["OBRIGADO!", "ETERNO!", "ADEUS, CRAQUE", "FIM DE UMA ERA", "PARA SEMPRE!", "LENDA!"],
      subtitle: [
        `Aos {age} anos, {player} encerra a carreira com ${legacy}.`,
        "Na despedida, o estádio inteiro de pé, rivais aplaudindo e uma faixa que resumia tudo: \"obrigado por cada domingo\".",
        hasClub ? "{oClub} prepara homenagem, ex-companheiros lotam as redes de mensagens e o futebol se despede de um personagem raro." : "Ex-companheiros lotam as redes de mensagens, clubes prestam homenagem e o futebol se despede de um personagem raro.",
        oneClub ? "Foram {extf:careerSeasons} temporadas com uma camisa só, coisa cada vez mais rara no futebol." : "Foram {ext:clubs} clubes, {extf:careerSeasons} temporadas e uma legião de torcedores espalhados por onde passou.",
        "A mãe, o primeiro técnico e os companheiros da base estavam no estádio para ver o último jogo.",
      ],
      lead: [
        `Acabou. Depois de {extf:careerSeasons} temporadas, ${keeper ? "{jogos:careerApps}" : "{gols:careerGoals}"} e incontáveis domingos de estádio cheio, {player} decidiu pendurar ${gear} aos {age} anos.`,
        "Tem jogador que se aposenta e tem jogador que deixa um vazio. {surname} é do segundo tipo. A notícia correu o país e, em poucas horas, torcedores de clubes rivais trocaram as provocações por agradecimentos.",
        "Ele saiu de campo devagar, como quem quer guardar cada passo. Parou no círculo central, olhou para a arquibancada e chorou. Era o último jogo de {player}, e o estádio sabia.",
        `O primeiro técnico guardou a ficha de inscrição da escolinha. A mãe guardou ${keeper ? "as luvas" : "as chuteiras"} do primeiro jogo. O futebol vai guardar o resto: ${legacy}.`,
        ballon
          ? `Dono de ${ballonLine}, {player} anunciou a aposentadoria e encerrou uma das carreiras mais marcantes da sua geração.`
          : "{player} não precisou da Bola de Ouro para virar unanimidade. Anunciou a aposentadoria e encerrou uma carreira construída na regularidade, na entrega e no respeito.",
      ],
      body: [
        "A última partida teve clima de final. O estádio esgotou dias antes, torcedores chegaram cedo com faixas e cartazes, e muitos levaram os filhos \"para poderem dizer que viram\". Quando o nome dele foi anunciado na escalação, o barulho foi de gol.",
        keeper
          ? `Os números contam uma história longa: {jogos:careerApps} em {extf:careerSeasons} temporadas, defendendo ${clubsLine}. Mas quem viveu aquela época lembra de outra coisa: a segurança de saber que, com ele no gol, sempre havia uma chance.`
          : `Os números contam uma história longa: {gols:careerGoals} em {jogos:careerApps}, ao longo de {extf:careerSeasons} temporadas e ${clubsLine}. Mas quem viveu aquela época lembra de outra coisa: a sensação de que, com ele em campo, sempre havia uma chance.`,
        trophies
          ? `Na estante, ${joinList([trophyLine, ballonLine].filter(Boolean))}. Cada conquista tem uma história, e ele sabe contar todas: o lance que ninguém esperava, o sufoco no último minuto, o vestiário em festa até de madrugada.`
          : "Os títulos não vieram na quantidade que o talento merecia, e ele nunca escondeu essa frustração. Mas poucos jogadores foram tão respeitados por companheiros e adversários sem precisar de uma taça para provar nada.",
        "Na arquibancada, a mãe assistiu ao último jogo com a mesma camisa que usou na estreia. \"Ele começou chutando bola na parede de casa. Eu reclamava do barulho. Hoje eu daria tudo para ouvir aquele barulho de novo\", contou, entre lágrimas.",
        "O primeiro técnico, da escolinha do bairro, também estava lá. Trouxe uma foto antiga, um menino magrelo com uma camisa enorme, e entregou ao jogador no túnel. \"Eu disse que ele ia longe. Só não sabia que ia tão longe.\"",
        keeper
          ? "Do outro lado, os rivais. Atacantes que passaram anos tentando vencê-lo fizeram fila para cumprimentá-lo, e torcidas adversárias publicaram mensagens de respeito. Um deles resumiu: \"Ele me tirou muito gol. Vou sentir falta até disso.\""
          : defender
            ? "Do outro lado, os rivais. Atacantes que passaram anos tentando passar por ele fizeram fila para cumprimentá-lo, e torcidas adversárias publicaram mensagens de respeito. Um deles resumiu: \"Ele me deu muita noite sem dormir. Vou sentir falta até disso.\""
            : "Do outro lado, os rivais. Zagueiros que passaram anos tentando pará-lo fizeram fila para cumprimentá-lo, e torcidas adversárias publicaram mensagens de respeito. Um deles resumiu: \"Ele me deu muita noite sem dormir. Vou sentir falta até disso.\"",
        early
          ? "A decisão pegou o futebol de surpresa: aos {age} anos, ele ainda teria lenha para queimar. Pessoas próximas dizem que a escolha foi amadurecida em silêncio e que ele quis sair \"no alto, inteiro e feliz\"."
          : old
            ? "Aos {age} anos, ele desafiou o tempo mais do que qualquer um esperava. Nos últimos anos, cada temporada era tratada como a derradeira, e ele insistia em adiar o ponto final. Desta vez, foi ele quem escolheu."
            : "Aos {age} anos, ele escolheu a hora de parar, privilégio de poucos. Saiu jogando, saiu querido, saiu do jeito que sempre disse que queria sair.",
        "Na entrevista de despedida, ele não falou de números. Falou de gente: dos roupeiros, dos massagistas, dos motoristas do ônibus, dos torcedores que viajavam horas para vê-lo. \"O futebol me deu tudo. Eu só tentei devolver um pouco.\"",
      ],
      quote: [
        "Eu sonhei com isso a vida inteira. Hoje eu acordei e o sonho tinha acabado. Mas que sonho, meu Deus.",
        "Mãe, a parede de casa pode descansar agora. Obrigado por nunca ter reclamado de verdade.",
        keeper ? "Eu não vou sentir falta das defesas. Vou sentir falta do vestiário, da resenha, do ônibus a caminho do estádio." : "Eu não vou sentir falta dos gols. Vou sentir falta do vestiário, da resenha, do ônibus a caminho do estádio.",
        "Aos meus rivais: obrigado por me fazerem melhor. Sem vocês, nada disso teria graça.",
        keeper ? "Pendurei as luvas, mas o coração continua debaixo da trave." : "Pendurei as chuteiras, mas o coração continua de chuteira.",
        "Ao menino que eu fui, chutando bola de meia na rua: deu certo, moleque. Deu certo.",
      ],
      voices: [
        { who: "Mãe de {surname}", text: "Eu lavei cada uniforme dele, da escolinha até hoje. Agora vou guardar o último, sem lavar." },
        { who: "Primeiro técnico de {surname}", text: "Ele chegou na escolinha com um tênis furado e um sorriso enorme. O tênis ele trocou. O sorriso, nunca." },
        { who: "Ex-capitão de um clube rival", text: "Eu o odiei por noventa minutos durante anos. Fora de campo, sempre foi um gigante. O futebol fica menor hoje." },
        hasClub
          ? { who: "Presidente {doClub}", text: "A história deste clube tem um capítulo com o nome dele. As portas estarão sempre abertas, para o que ele quiser." }
          : { who: "Ex-companheiro de equipe", text: "Dividi o vestiário com ele por anos. Era o primeiro a chegar e o último a sair, até na comemoração." },
      ],
      fans: {
        home: [
          "não tô pronto pra domingo sem ele",
          "cresci vendo esse cara jogar, hoje eu choro igual criança",
          "obrigado por cada domingo, {surname}",
          keeper ? "{jogos:careerApps} e eu lembro de cada defesa" : "{gols:careerGoals} e eu lembro de cada um",
          "meu pai me levou no primeiro jogo dele. hoje eu levei meu filho no último",
          oneClub ? "camisa {shirt} tem que ser aposentada {noClub} pra sempre" : "camisa {shirt} tinha que ser aposentada em todo clube que ele passou",
          "a mãe dele na arquibancada acabou comigo",
          "lenda. não tem outra palavra",
          "volta como técnico, por favor",
          ballon ? `${ballonLine} e nunca perdeu a humildade` : "nunca ganhou bola de ouro e nunca precisou",
        ],
        away: [
          "torci contra ele a vida inteira e mesmo assim tô emocionado",
          "finalmente vou poder dormir em paz antes do clássico kkkk",
          "respeito eterno. o maior adversário que eu vi",
          "nunca gostei, mas tem que aplaudir",
          "vai deixar saudade até na gente",
          "meu time agradece a aposentadoria, mas o futebol perde",
          "craque é craque, independente da camisa",
        ],
      },
      takes: {
        hype: [
          "Eu tive o privilégio de comentar a carreira inteira desse jogador. Hoje eu só quero dizer uma coisa: obrigado. O futebol te deve muito!",
          `Bota na mesa: ${legacy}. Isso não é carreira, é patrimônio do esporte!`,
          "Daqui a muitos anos, alguém vai perguntar como era vê-lo jogar. E a gente vai sorrir antes de responder.",
        ],
        corneta: [
          early
            ? "Vou ser o chato: parou cedo demais! Com {age} anos e esse talento, tinha pelo menos mais umas temporadas boas. O torcedor merecia mais."
            : "Vou ser o chato da despedida: a última temporada já mostrava que era a hora. Saiu no momento certo, antes de virar sombra do que foi.",
          "Grande jogador, ninguém discute. Mas \"maior da história\" é exagero de despedida. Vamos com calma nas comparações.",
          trophies
            ? "Lenda, sim. Mas faltou uma taça ou outra que ele tinha obrigação de ganhar, e ele sabe disso."
            : "Talento de sobra, taça de menos. É a única mancha de uma carreira enorme, e não dá para fingir que não existe.",
        ],
        analysis: [
          "O que define a carreira dele é a longevidade: {extf:careerSeasons} temporadas em alto nível exigem disciplina, cuidado com o corpo e capacidade de se reinventar.",
          keeper
            ? "Como goleiro, ele mudou a forma de jogar a posição: saía bem, jogava com os pés e comandava a defesa aos gritos."
            : defender
              ? "Como defensor, era raro: ganhava no tempo de bola, saía jogando e ainda deixou {gols:careerGoals} pelo caminho."
              : "Tecnicamente, ele juntava duas coisas difíceis: frieza na hora de decidir e generosidade para servir. Os {gols:careerGoals} contam só metade da história.",
          oneClub
            ? "Uma camisa só por {extf:careerSeasons} temporadas é coisa quase extinta no futebol moderno. Ele resistiu a propostas e virou símbolo."
            : "Por onde passou, deixou marca. Em {ext:clubs} clubes diferentes, é difícil achar um torcedor que fale mal dele.",
        ],
      },
      poll: [
        { question: "{surname} está entre os maiores da história?", yes: "Lenda absoluta", no: "Grande, mas não tanto", yesShare: 81 },
        { question: "{surname} deveria virar técnico?", yes: "Quero ver", no: "Merece descanso", yesShare: 63 },
        { question: "A camisa {shirt} deve ser aposentada?", yes: "Aposenta", no: "Passa adiante", yesShare: 71 },
      ],
      radio: [
        "Pela última vez, ouvinte: com a camisa {shirt}, ele!",
        "Pode chorar, torcedor, que aqui na cabine ninguém está segurando também!",
        "Fecha o pano! Acaba aqui a carreira de um gigante! Obrigado, {surname}!",
        "O estádio inteiro de pé! Os rivais de pé! O futebol inteiro de pé para ele!",
      ],
      chat: [
        "gente eu não tô bem",
        "ninguém tá. meu pai ligou chorando",
        "lembram daquele jogo na chuva? eu tava lá",
        "quem tiver ingresso pro jogo da despedida me avisa, pago o que for",
        "tô montando um vídeo com os melhores lances, mandem sugestão",
        keeper ? "bota aquela defesa no último minuto, obrigatório" : "bota aquele gol de bicicleta, obrigatório",
        "o primeiro técnico dele dando entrevista acabou comigo",
        "nunca mais vai ter um desse",
        "vamo fazer uma vaquinha pra estátua?",
      ],
      notifications: [
        "Mãe: \"Meu menino. Eu tenho tanto orgulho que nem cabe no peito\"",
        "Primeiro técnico: \"Lembra da escolinha? Guardei sua ficha de inscrição até hoje\"",
        keeper ? "Atacante rival: \"Finalmente vou conseguir fazer gol. Brincadeira. Obrigado por tudo\"" : "Zagueiro rival: \"Finalmente vou ter paz. Brincadeira. Obrigado por tudo, craque\"",
        hasClub ? "{oClub} publicou: \"Para sempre camisa {shirt}\"" : "Seu primeiro clube publicou: \"Obrigado por tudo, {surname}\"",
        "Você foi marcado em milhares de homenagens. Todas dizem a mesma coisa: obrigado",
      ],
      hashtags: ["Obrigado{surname}", "Eterno{surname}", hasClub ? "{clubAbbr}" : "Lenda", "FimDeUmaEra", "Camisa{shirt}Eterna", "AdeusCraque"],
      tv: [
        `Aos {age} anos, {player} anunciou a aposentadoria. A carreira termina com ${legacy}.`,
        "Emoção na despedida: estádio lotado, rivais aplaudindo e a mãe na arquibancada. Veja como foi o último jogo de {surname}.",
        "O futebol se despede de {surname}. Ex-companheiros, adversários e torcedores prestam homenagens ao camisa {shirt}.",
      ],
      cover: ["Obrigado, {surname}", "{surname}: \"Ao menino que eu fui: deu certo, moleque\"", keeper ? "As mãos que pararam uma geração" : "Os pés que encantaram uma geração"],
    };
  },
};

export default book;
