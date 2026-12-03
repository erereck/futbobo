# Arquitetura da carreira

O `app/page.tsx` é apenas a entrada da rota. A implementação da carreira fica separada por responsabilidade:

- `model.ts`: contrato do save, fases, estatísticas e demais tipos persistidos.
- `shared.ts`: primitivas determinísticas sem dependências do restante da carreira.
- `sponsors.ts`: catálogo de patrocinadores.
- `state.ts`: estado inicial, migração de saves, atributos, rivais e premiações.
- `academy.ts`: nacionalidade, categorias de base e classificação continental.
- `performance.ts`: desempenho, valor, público, saúde e economia.
- `transfer-market.ts`: motor central do mercado. Calcula contexto, elegibilidade, necessidade posicional, papel, taxa real, salário, empréstimo, retorno e registro histórico. As regras de mercado não devem ser recriadas na interface ou na simulação.
- `world-player-model.ts`: contrato persistido dos jogadores fictícios, população agregada, histórico, honrarias e vínculos com rivais.
- `world-players.ts`: geração compacta, migração, avanço anual determinístico e APIs neutras de consulta. Só jogadores relevantes viram entidades completas; o núcleo do elenco atual é materializado como World Players persistentes.
- `team-roster.ts`: projeção neutra de titulares e banco para clube/Seleção. É o contrato visual do modo jogador e a base planejada para o futuro modo treinador.
- `events.ts`: escolha e aplicação de eventos e histórias.
- `press-conferences.ts`: conteúdo determinístico de zona mista, apresentação e reencontro com ex-clube. Cada pergunta sorteia três respostas de pools maiores.
- `cycle-shop.ts`: catálogo, frequência, preço e consequências da loja quadrienal. A interface apenas apresenta e despacha compras.
- `youth-play.ts`: "Jogar a base". Escolha Simular × Jogar, uma fase do Scorebobo por ano de base (em ordem de dificuldade, a revelação é sempre a "Final da Copa"), 3 chances por ano, e o bônus de potencial máximo (0 a +3), aplicado uma única vez. `SCOREBOBO_TRACK` espelha as fases do Scorebobo sem importá-lo.
- `special-training.ts`: Treino especial da QUADRA, grátis. Duas fases sorteadas pela seed e pela temporada, 3 jogadas em cada; 3★ nas duas dá +1 OVR, no padrão do "Salto de nível". Uma vez por ciclo, fora do desafio e só com WebGL.
- `scorebobo-track.ts` e `special-training-status.ts`: as partes que o save e a loja usam (ids e nomes da trilha; a situação do treino). Ficam fora de `youth-play.ts` e `special-training.ts`, que seguem reexportando, para que as transições só baixem com os painéis sob demanda.
- `simulation.ts`: resolução da temporada e simulação Monte Carlo.
- `headlines/`: "A temporada nas manchetes". Ver a seção própria abaixo.

A interface está em `app/components/career/`:

- `CareerGame.tsx`: orquestra estado, ações e telas da carreira.
- `CareerPrimitives.tsx`: escudos, métricas, prêmios e galeria de títulos reutilizáveis.
- `TransferMarketScreen.tsx`: janela enxuta de propostas; consome propostas prontas do domínio e deixa contrato/detalhes sob demanda.
- `PressConferenceDialog.tsx`: pergunta focada para todos os tipos de coletiva.
- `CycleShopDialog.tsx`: loja `QUADRA`, aberta entre ciclos de quatro temporadas.
- `press/PressEdition.tsx`: a edição de manchetes que abre antes do resumo da temporada (e reabre recortes do arquivo). Cada formato fica em `press/formats/`.

## Mercado e compatibilidade

`transferOffers` (IDs) permanece no save como adaptador para eventos e saves antigos. Novos fluxos usam `transferMarketOffers`, que guarda a proposta assinada pelo clube: tipo, taxa, salário, duração, papel e motivo. Uma transferência aceita entra em `transferHistory`; esse histórico é a fonte futura para rankings mundiais.

Empréstimos usam `activeLoan` como contrato próprio e preservam os campos legados `loanParentClubId`, `loanParentLeagueId` e `loanEndSeason`. Ao aceitar, o vínculo de origem é estendido quando necessário para cobrir a temporada emprestada. O retorno sempre passa por `completeLoanReturn`, inclusive para saves antigos ou quando o vínculo termina. Não implemente retornos paralelos em componentes.

Uma saída forçada de jogador sub-20 vira `youthLoanDecision`: o mercado oferece apenas empréstimos, mas permanecer continua disponível. Se ele ficar, `reducedOpportunitySeason` marca só a temporada seguinte; `simulation.ts` reduz produção e desenvolvimento, consome a marca e a limpa. O custo é deliberadamente oculto na UI.

`clubPositionNeed` é hoje um provedor determinístico leve. Ele existe como ponto de troca para o futuro modo treinador fornecer necessidade real do elenco sem obrigar o mercado a conhecer jogadores fictícios agora.

`rankMarketDestinations` é o contrato neutro usado pelo protagonista e pelos World Players. Sistemas futuros devem fornecer um `MarketPlayerProfile` e consumir esse ranking, sem recriar critérios de força, papel, região, necessidade ou valor.

## World Players

Cada carreira possui seu próprio `worldPlayers`, portanto slots nunca compartilham IDs ou evolução. A maior parte do universo fica em `population`, como coortes agregadas; `players` contém apenas a camada promovida e persistente. Rivais continuam sendo o contrato antigo da carreira, ligados por `rivalLinks`, e podem migrar gradualmente sem quebrar saves ou eventos existentes.

O avanço é idempotente por `lastAdvancedSeason`. Nomes conhecidos de cerimônias podem ser resolvidos ou promovidos com `ensureKnownWorldPlayer`, enquanto `recordWorldPlayerHonor` registra prêmio ou taça sem conhecer critérios, rankings ou interface.

## Manchetes da temporada

Depois de uma temporada memorável, antes do resumo, abre uma edição com as histórias do ano em nove formatos: jornal, jornal popular, revista, vídeo (reels), plantão de TV, mesa redonda, rádio, celular e grupo da torcida.

- `headlines/ledger.ts` lê a temporada (finais do botão, jogos derivados, seleção, ex-clubes, empréstimo) e `headlines/triggers.ts` decide as histórias: 48 tipos, de "4+ gols em decisões" e "lei do ex" a "emprestado que marca no rival do dono do passe". Saem até `MAX_HEADLINES_PER_SEASON` (2) por temporada, uma por família: as de maior feito, descontado o desgaste de já terem saído na carreira (`REPEAT_DECAY`). Título, chapéu e grito giram entre as variações quando a mesma história volta. Taça só vira manchete com temporada sólida (nota 6,8+, titular ou rodando) e, nas taças grandes, com nota 7,4+ ou participação direta na final.
- O save guarda só a semente (`HeadlineSeed`: tipo, formato, números, partida em foco). O texto é montado na hora por `headlines/copy/`, de forma determinística: reabrir um recorte mostra a mesma matéria.
- Os textos ficam em `headlines/copy/kinds/*.ts`, um livro por família, carregados sob demanda (`import()`), para não pesar no carregamento da carreira. `copy/media.ts` tem jornais, canais, programas e perfis, todos fictícios.
- `headlineArchive` guarda os recortes lidos (aba Histórico, "Recortes"); `headlinesSeenSeason` impede que a edição abra duas vezes.
- `/prototipo-manchetes` (fora do índice) abre qualquer tipo, em qualquer formato e cenário. `node scripts/check-headline-copy.mjs` renderiza todos os textos e acusa marcador sobrando, artigo duplicado ou título longo demais.

## Regra para novos updates

Conteúdo e regras pertencem ao módulo do domínio. JSX específico do fluxo fica em `CareerGame`; componentes reutilizáveis vão para `CareerPrimitives` ou para um novo arquivo com responsabilidade clara. A rota não deve voltar a acumular lógica.
