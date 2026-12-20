/* =====================================================================
   NOSSA HISTÓRIA — Edição 2D Fiel das Cartinhas & do Livrinho Artesanal
   Reproduz com nitidez total no iPhone cada página de "O começo de nós"
   e as 4 peças do 1º Dia dos Namorados, preservando cor do papel, tinta,
   desenhos, setinhas, corretivo, mancha Bobbie Goods e foto real!
   ===================================================================== */

window.BOOK_PAGES_2D = [
  // 6.01 — Capa externa
  {
    src: "media/cartinhas/20261220_115802.jpg",
    cap: "o começo de nós ♥ 2026: capa",
    theme: "paper-cover",
    html: `
      <div class="cover-2d">
        <div class="cover-2d-title">O começo de nós</div>
        <div class="cover-2d-heart" aria-hidden="true">♡</div>
        <div class="cover-2d-photo">
          <img src="media/photos/0315_wa_ring_show.jpg" alt="Foto colada na capa do livrinho" />
        </div>
        <div class="cover-2d-year">2026</div>
      </div>
    `,
  },

  // 6.02 — Contracapa interna esquerda (florzinha)
  {
    src: "media/cartinhas/20261220_115807.jpg",
    cap: "contracapa interna: florzinha",
    theme: "paper-cover-inside",
    html: `
      <div class="inside-cover-2d">
        <svg class="coral-flower-svg" viewBox="0 0 120 120" width="96" height="96" aria-hidden="true">
          <g transform="translate(60,60)">
            <ellipse cx="0" cy="-26" rx="18" ry="26" fill="#F2856D" />
            <ellipse cx="0" cy="-26" rx="18" ry="26" fill="#F07A62" transform="rotate(72)" />
            <ellipse cx="0" cy="-26" rx="18" ry="26" fill="#F48F78" transform="rotate(144)" />
            <ellipse cx="0" cy="-26" rx="18" ry="26" fill="#ED755D" transform="rotate(216)" />
            <ellipse cx="0" cy="-26" rx="18" ry="26" fill="#F5967E" transform="rotate(288)" />
            <circle cx="0" cy="0" r="11" fill="#FBE1A2" />
            <circle cx="-3" cy="-2" r="1.8" fill="#D99B4E" />
            <circle cx="3" cy="-3" r="1.6" fill="#D99B4E" />
            <circle cx="1" cy="4" r="1.8" fill="#D99B4E" />
          </g>
        </svg>
        <p class="ghost-mirror">són ed oçemoc O</p>
        <p class="tiny-page-note">vire a página para começar a ler ♥</p>
      </div>
    `,
  },

  // 6.03 — Página 1 (Rosa claro)
  {
    src: "media/cartinhas/20261220_115811.jpg",
    cap: "página 1: de fato, como tudo começou",
    theme: "paper-pink",
    html: `
      <h3 class="p-title ink-pink-strong">De fato,<br><span>como tudo começou.</span></h3>
      <p>Asafe, para fins didáticos e para te descontrair, imagine que eu esteja lendo isso em voz alta agora. Com todas as entonações, pausas e algumas risadas. Porque, no fundo, é exatamente isso que eu faria se estivesse contando essa história olhando para você.</p>
      <p class="stairs-block">
        Aliás, me desculpa por escrever e às vezes sair<br>
        <span>o texto</span><br>
        <span class="st-1">assim. É porque tenho zero</span><br>
        <span class="st-2">senso de</span><br>
        <span class="st-3"><u>espaço de</u></span><br>
        <span class="st-4"><u>escrita.</u></span>
      </p>
      <p>Não é um poema neoconcreto do Décio Pignatari (abra o “google” e pesquise: “Beba Coca-Cola”). Você vai entender do que eu estou falando. Caso não tenha entendido, é porque o Neoconcretismo dispõe visualmente as palavras de forma diferente. E eu escrevo esse livrinho assim, meio tortinho. Não entendeu ainda? Depois te explico!</p>
    `,
  },

  // 6.04 — Página 2 (Rosa claro) — Print manuscrito 21/12, 00:06;
  {
    src: "media/cartinhas/20261220_115823.jpg",
    cap: "página 2: 21/12, 00:06;",
    theme: "paper-pink",
    html: `
      <div class="dm-header-2d">21/12, 00:06;</div>
      <div class="dm-col-wrap">
        <div class="dm-msg dm-r"><span class="dm-meta">você respondeu ao story</span>– acho que você gosta de academia</div>
        <div class="dm-msg dm-l">– kkkkkkk acho que sim<br>Tem época que dou uma desanimada</div>
        <div class="dm-msg dm-r">– Hahaha, que tudooo</div>
        <div class="dm-msg dm-l">– Mas agora tô voltando a ir</div>
        <div class="dm-msg dm-r"><span class="dm-meta">você respondeu: “tem epoca que dou uma desanimada”</span>fala não <span class="ink-sad">☹</span></div>
        <div class="dm-msg dm-l">– Vc tbm gosta ?</div>
        <div class="dm-msg dm-r"><span class="dm-meta">você respondeu</span>– que desânimo que dá né<br>– gostar é forte né<br>eu estaria mentindo<br>mas eu vou <span class="ink-red-heart">♥</span></div>
        <div class="dm-msg dm-l"><span class="dm-meta">respondeu a você: “gostar é forte né”</span>Ahuahauahauh<br>Aaah não eu gosto <span class="ink-red-heart">♥</span></div>
        <div class="dm-msg dm-r"><span class="dm-meta">você respondeu</span>– QUE<br>Meu Deus acho que sou oposto</div>
        <div class="dm-msg dm-l">– kkkkkk</div>
      </div>
    `,
  },

  // 6.05 — Página 3 (Azul claro)
  {
    src: "media/cartinhas/20261220_115827.jpg",
    cap: "página 3: o início de tudo",
    theme: "paper-blue",
    html: `
      <p>Você acabou de ler o início de tudo. Estou ignorando o correio elegante que nossas mães fizeram e contando apenas sobre nós. Não dispenso a importância desse “troca-troca” de mensagens e iniciativas de Josy e Regina e todo o incentivo que elas deram, mas quero focar apenas em nós. Foi ótimo e engraçado tudo que essas duas fizeram! Voltando….</p>
      <p>Ai, Asafe! Lembro-me de ter enviado essa mensagem dois dias após minha mãe dizer que você é tímido e para eu ter uma iniciativa. Bati o pé e disse: “Eu? NUNCA! Ele é o homem”. Fui insolente, e confundi puxar assunto com ter iniciativa. Mas, mudei de ideia rapidinho ao “stalkear” seu “Instagram”. Fiquei encantada e disse para mim mesma: Se eu casar e ter filhos com ele, não vou precisar pagar “Kumon” de Matemática nem reforço particular. Cientista da computação, pela UFMG? Nem sabia que esse povo existia, para mim é tipo quem passa na USP para Medicina: lenda urbana purinha! Meu encantamento inicial foi a beleza e, depois, a inteligência. Não pareceu nem ser real. Inacreditável. <span class="pen-thicker">O melhor de tudo foi você ser cristão. Me empolguei depois que vi o combo <sup class="ink-obs">obs!</sup> completo. Aliás, percebeu que troquei de caneta? A tinta da outra estava acabando.</span></p>
    `,
  },

  // 6.06 — Página 4 (Azul claro)
  {
    src: "media/cartinhas/20261220_115834.jpg",
    cap: "página 4: conversas à distância",
    theme: "paper-blue",
    html: `
      <p>Começamos a conversar todos os dias, 100% a distância e <del>outro</del> <strong>cada</strong> <em class="ink-aside">(errei, fiquei empolgada que escrevi errado)</em> dia mais ficava fascinada! Parecia miragem, loucura. No início, confesso, comecei para te conhecer, mas nada muuuito sério. Minhas expectativas não estavam tão altas inicialmente (3–5 dias de diálogo), só que depois de ver o quão divertido, simpático e diversificado nos assuntos, comecei a me encantar mais e mais por você. Tu começaste (usando a 2ª pessoa do singular para não repetir o “você”) a ocupar minha mente 100%. Ia à praia e pensava em ti, orava e te incluía nas minhas orações e comentava com minha liderança/amigas próximas. Quando me dei conta, você, mesmo estando distante, estava fazendo parte do meu dia a dia.</p>
      <p>Andei a cavalo pela 2ª vez na vida, e pensei: Nossa, o Asafe precisa de saber que estou andando a cavalo.</p>
      <p>Comi aratu, polvo e camarão, sorvete de cupuaçu e outras coisas mais exóticas. E tudo que eu queria era te ligar e contar minhas experiências exóticas com os alimentos mais diferentões!</p>
      <p>Daí para frente, percebi que só queria conversar e te conhecer mais.</p>
    `,
  },

  // 6.07 — Página 5 (Amarelo claro) — Print real da DM + setinhas!
  {
    src: "media/cartinhas/20261220_115842.jpg",
    cap: "página 5: print colado + setinhas",
    theme: "paper-yellow",
    html: `
      <p class="margin-note ink-orange note-center">contando os dias para chegar em BH e te ver! ⤵</p>
      <div class="ig-print-card">
        <div class="ig-print-top"><span>19:28</span><span>asafe.medeiros</span><span>28%</span></div>
        <div class="ig-p-msg ig-p-r">Eu volto dia 6 <span class="ig-react">♥</span></div>
        <div class="ig-p-msg ig-p-l">▸ áudio • 0:05</div>
        <div class="ig-p-msg ig-p-r">Sim inclusive quando a gente voltar podíamos sair pra comer alguma coisa<br>Que tal<br>?</div>
        <div class="ig-p-note ink-orange">↰ pulei de alegria e tentei disfarçar!</div>
        <div class="ig-p-msg ig-p-l">uai<br>eu acho legal demaisssss</div>
        <div class="ig-p-note ink-dark">↰ SUPER BACANA!</div>
        <div class="ig-p-msg ig-p-l"><u>voce quem sabe!</u></div>
        <div class="ig-p-note ink-dark">↰ morrendo de ansiedade!</div>
        <div class="ig-p-msg ig-p-l">ai vc escolhe um lugar bem legal pra nós</div>
        <div class="ig-p-note ink-dark">↰ “morrendo de medo de escolher um fastfood.”</div>
      </div>
    `,
  },

  // 6.08 — Página 6 (Amarelo claro)
  {
    src: "media/cartinhas/20261220_115849.jpg",
    cap: "página 6: preparativos e Ana",
    theme: "paper-yellow",
    html: `
      <p>Você leu o print da página anterior? (Olha eu escrevendo de maneira torta, de novo) Foi de quando, finalmente me chamou para sair. Estava viajando ainda, mas quando recebi o convite fiquei ansiosa. Só podia pensar em onde iríamos e que dia iríamos!</p>
      <p>Quando (se fosse a redação do Enem, teria perdido ponto na C4 pela repetição demasiada da palavra “quando”) cheguei em Belo Horizonte, só podia pensar no dia 10/01, que seria no sábado. O sábado mais feliz do ano. Foi a semana mais intensa e agitada; arrumei cabelo, unha da mão e pé, sobrancelha, escolhi o vestido nunca antes usado, abri o rímel novo e o batom equilibrado: Nem vermelhão para não parecer oferecida e nem muito claro para ser apagada. Veio o dilema das cores. Nesse meio tempo, estive conversando com sua irmã incessantemente! Viramos <span class="whiteout-blue">amicíssimas</span> e confidentes uma da outra. Ela me ajudava a selecionar o que usar, o tom do esmalte, até o sapato. Desabafei minhas inseguranças com a Ana e meus medos. Aliás, você é mais velho que eu (20 / 25 anos, em 2026) e poderíamos ter ambições diferentes.</p>
      <p class="p-highlight-end">Spoiler: Não tínhamos ambições diferentes.</p>
    `,
  },

  // 6.09 — Página 7 (Amarelo claro)
  {
    src: "media/cartinhas/20261220_115856.jpg",
    cap: "página 7: o Uber branco e o buquê",
    theme: "paper-yellow",
    html: `
      <p>Dia 10 chegou. Você, por motivos de ciúme do meu pai, veio aqui em casa. Estava ansiosa e nem consegui dormir o dia anterior direito. Quando recebo sua mensagem: “cheguei”; nunca tive taanta ansiedade e taquicardia! Saio do quarto e me deparo com um buquê <strong class="ink-red">LINDO</strong> de flores. Tive que te dar um abraço e voltar correndo para meu recinto. Motivos: chorei igual criança. Me vi ali uma garotinha de 9 anos amante de filmes de romance com finais felizes, recebendo um buquê de seu príncipe no cavalo branco. Meu príncipe se chama Asafe, e seu cavalo no dia era um Uber branco (quase igual). Chorei, fotografei e retornei a chorar. A mari independente e que (achava) <span class="whiteout-soft">que</span> não precisava de ser mimada foi embora e se permitiu ser cuidada, pela 1ª vez, da maneira correta.</p>
      <p>Conversamos muito, eu falei horrores e você ouvindo pacientemente. Chegamos na parte dos assuntos complicados, mas necessários. Contei a você da realidade possível de eu passar longe, que Medicina era meu sonho e, caso eu fosse aprovada em outra cidade/estado, teria que ir.</p>
      <p>Você, de forma atenta, me ouviu e entendeu meu lado. Contou suas experiências passadas não tão agradáveis e expôs que seria necessário nos conhecermos mais. Confesso, fiquei frustrada. Esperava, inicialmente, você virar para mim e dizer: “Mari, minha linda! É óbvio que te espero e entendo. Passe até no Acre que irei até você, princesa”. Bom, isso não ocorreu, e recebi uma resposta um tanto quanto sensata: <strong>Vamos orar.</strong> Não era o que esperava, mas era a decisão mais sábia.</p>
    `,
  },

  // 6.10 — Página 8 (Amarelo claro) — ENEM C4!
  {
    src: "media/cartinhas/20261220_115910.jpg",
    cap: "página 8: -40 pts na C4 do ENEM!",
    theme: "paper-yellow",
    html: `
      <p>Até porque, quando se trata de relacionamento, muitas coisas precisam ser observadas. Caráter, vida com Deus, forma de tratar os pais, como lida diante das frustrações e óbices do cotidiano.</p>
      <p>Do macro ao micro: tudo foi esmiuçado. Eu orei, esperei, busquei conselho. Tem gente que acha que por ser extremamente simpática e brincalhona, <span class="box-orange">sou</span>* tapada. Te garanto, não <span class="box-orange">sou</span>*. Observei seus comportamentos, sua forma de me <span class="box-orange">tratar</span> e <span class="box-orange">tratar</span> as pessoas importantes para mim. Seu carinho e cuidado me conquistaram. <strong class="ink-pink-strong">MAS VOLTANDO AO NOSSO FIRST DATE...</strong> Você estava tímido, no entanto, exageradamente lindo e cativante. Entendi sua realidade, tempo de namoro longo era algo que, de certa maneira, trazia um ponto a ser avaliado. Saímos e você me deixou em casa e nos despedimos.</p>
      <p>Foi ótimo esse tempo que tivemos, porque alinhamos algumas coisas, porém você CISMOU que teríamos 7 anos só de Namoro e isso te <span class="box-orange">abalou</span> e me <span class="box-orange">abalou</span> também, pois não era verdade. Conversamos sobre ir com calma, e nesse tempo continuei orando e pedindo sabedoria para qualquer decisão, já que estávamos numa fase de análise. Até que dia 26 de Janeiro, 16 dias depois do nosso primeiro encontro, te questionei em relação à nós, visto que não é certo sairmos, conversarmos como pessoas que se gostam e querem algo sério, mas não assumir certas posições. Ao te questionar: [“e aí, Asafe? O que você quer? Não quero ficar conversando sem ter uma certeza. E sobre a faculdade, que eu posso passar longe, como você se sente? Não vou casar cedo e isso é algo que não posso abrir mão”] senti meu coração saindo pela boca, porque eu poderia receber qualquer resposta, seja ela boa ou não. Para minha surpresa, ouvi um “Mari, estou disposto se <strong class="ink-pink-strong">VOCÊ</strong> estiver <span class="box-orange">disposta</span>.” É claro que eu estava <span class="box-orange">disposta</span>, meu lindo!</p>
      <p>Meio caminho andado, e não poderia estar mais feliz!</p>
      <p class="enem-footnote">* repetindo muito as palavras, aff! -40 pontos na competência 4 do ENEM</p>
    `,
  },

  // 6.11 — Página 9 (Azul claro)
  {
    src: "media/cartinhas/20261220_115916.jpg",
    cap: "página 9: bolo de pote, Pão Santo e cookies",
    theme: "paper-blue",
    html: `
      <p>Depois disso foi só alegria, Asafe! Entendia os seus sentimentos por mim, e comecei a me abrir mais. As aulas do cursinho haviam voltado e você prometeu que estaria comigo para o que desse e viesse. E, de fato, meu bem, as aulas voltaram, a rotina puxou e pude perceber seu cuidado comigo, pedindo os meus horários de estudos e os intervalos para me visitar na Bernoulli. Achava que era “lero-lero”, nunca sairia do trabalho para me visitar… Até ser surpreendida com bolos de pote, às 17:40 na porta do cursinho, e muitos abraços quentinhos. Você era meu respiro na semana. Fomos fazendo isso por um tempo (e continuou) até 18:00, pois era o horário que a aula <span class="whiteout-orange">termina</span>. Fui percebendo, aos poucos, como ter você na minha rotina passou a ser essencial e um intervalo de 20 minutos ficava pouco para o tanto de coisa que deveríamos conversar. Eu, absurdamente ansiosa, e você com uma palavra de paz, amor e cuidado para me acalmar e me fazer <span class="whiteout-soft">enxergar</span> que está tudo bem. Tudo sob controle. Sutilmente, eu estava sendo paparicada com “açaís”, bolos gelados, bolos de pote, “cappuccinos” na Padaria Pão Santo (o que nós sempre vamos lá em cima) com direito à empadas e pães de queijo. E o cookie, não poderia esquecer. Vem dele uma história engraçada e aliás ia comentar agora dela. No enfim dia 07 de março, você veio conversar com meus pais, pedindo a bênção deles para namorar comigo. Tudo lindo e mágico. Dia 08/03/26, era dia da mulher e recebi flor linda, uma rosa! Aconteceu que nessa data do dia 08, ocorreu um imprevisto e você não poderia passar o dia junto comigo. Fiquei chateadíssima e sim, dessa vez foi um mini vacilo, mas tudo bem. Conversamos, resolvemos e no auge da sua fofura e carinho, queria checar 100% se estávamos bem indo no cursinho trazer cookies para mim. Voltando para casa depois dessa atitude linda e bela de querer me ver e ainda me mimar, pude refletir o quão incrível meu futuro namorado era. Só pude pensar no maridão que você seria, me acordando com muito amor e cuidado. Literalmente me mimando e deixando-me <span class="u-pink">mal acostumada</span>.</p>
    `,
  },

  // 6.12 — Página 10 (Azul claro)
  {
    src: "media/cartinhas/20261220_115924.jpg",
    cap: "página 10: SIM, SIM, SIM! 1000x SIM!",
    theme: "paper-blue",
    html: `
      <p>Exatamente uma semana depois de você vir aqui em casa e <span class="whiteout-soft">conversar</span> com os meus pais fui surpreendida com o pedido de namoro. O momento <strong class="ink-pink-strong">MAIS ESPERADO</strong> em toda televisão brasileira. Estava muito nervosa no dia. Não porque eu sabia, mas sair com você é sempre um mix de sentimentos e no dia (sábado, 20h) tudo estava cooperando. Tinha visita dos amigos da vovó da corrida e estava desnorteada porque eu só sabia que o Asafe me levaria para sair, mas onde? Não fazia ideia, então a saga dos looks e vestidinhos estava começando, junto com a maquiagem e acessórios. E o perfume? Adocicado estilo diabetes ou mais amadeirado sofisticado? Meu Deus que difícil!</p>
      <p>Deu 20 horas. Você chegou. Estava arrasador. Absurdamente cheiroso e lindo. Eu, apenas uma garota latina, protestante, belíssima com taquicardia (pela 2ª vez!) ao te ver.</p>
      <p>Chegamos no restaurante e eu não parava de reparar naquele ambiente chique. Taças de vinho (eita), piano, música clássica e risadas de rico (“hohoho, formidável”) e luz quente mais apagada. Estava encantada. Quase 3 horas ali, e 2h eu fiquei falando, tenho certeza, enquanto você me ouvia atentamente. Depois da entrada e do jantar, veio um discurso. CONGELEI! Até meu corpo travou. Vi um filme na minha cabeça rodando. Só lembro de finalmente ter dito que te amava e estava feliz demais. “Aceita namorar comigo, Mari?” <strong class="ink-pink-strong">SIM, SIM, SIM! 1000x SIM!</strong> Mal sabe o Asafe que antes do <u>aceita</u> eu já estava falando internamente que SIM. Sempre SIM.</p>
      <p class="p-highlight-end">Leitor, aqui me mande uma mensagem dizendo: <strong>“CHECK, MARI”</strong>. Vou enviar um vídeo que gravamos juntos. Você deve lembrar. Mas ele esboça minha felicidade gritando. Com meu buquê lindo entrando no carro. Estarei aguardando o seu retorno.</p>
    `,
  },

  // 6.13 — Página 11 (Rosa claro)
  {
    src: "media/cartinhas/20261220_115929.jpg",
    cap: "página 11: clichê do nosso jeito",
    theme: "paper-pink",
    html: `
      <p>A verdade é que nossa vida não começou apenas no SIM do namoro. Contei todo o processo. E ainda está ocorrendo. Se Deus permitir, terminará apenas quando Ele nos chamar e nos levar dessa terra. Finalmente, estamos namorando. 3 meses se completarão no domingo, dia 14/06. Passamos por algumas situações divertidas, sérias, constrangedoras… Não estamos mais de corte. Certas coisas mudaram. Tivemos assuntos desconfortáveis. Te expus questões pessoais que estavam me afligindo. Tive medo de isso nos abalar. No dia 20 de maio abri meu coração e contei tudo sobre a ansiedade religiosa. Sobre meus pensamentos opressores e obsessivos. Estou escrevendo e errando na escrita porque ao relembrar disso tudo, me dá vontade de chorar. Sua compreensão e misericórdia comigo me deixaram comovidas. Não fui julgada. Fui amada, acolhida, abraçada. Poderia fazer uma “trend no TikTok” sobre os meus “porquês”, as minhas razões. Quando é acerca de nós, especialmente de você, tudo muda. São tantos “porquês”. Tantas razões. Clichê, né? Mas quando se trata do Asafe é barango, clichê, brega, besta, previsível. Parece xingamento, porém não é. Pelo contrário, é elogio. Eu amo tudo isso. A gente é brega mesmo, clichê. Somos tudo. E eu “tô nem aí”. Quero você e ser feliz do nosso jeito.</p>
      <p>Gosto do seu biquinho ao ser contrariado ou quando falo algo controverso. Gosto quando você coça e enrola seu cabelinho sob estresse. Gosto da sua “pegação no meu pé” em relação à minha idade. Gosto de tacar travesseiro em você, aleatoriamente, e sempre você revidar, rolando uma guerra de travesseiros. Gosto da sua risada e do seu olhar penetrante. Ah, os seus olhos! Penetram a alma, haha. Amo seu senso de humor. Amo a forma como você trata os meus pais e as minhas avós. Seu cuidado com eles também me cativam. Gosto e amo nossos devocionais juntos. Sua sabedoria é encantadora.</p>
    `,
  },

  // 6.14 — Página 12 (Rosa claro)
  {
    src: "media/cartinhas/20261220_115935.jpg",
    cap: "página 12: DEUS está escrevendo nossa história",
    theme: "paper-pink",
    html: `
      <p>De ♡, não sei o que está reservado para nós. O que serão dos próximos dias? Sem ideias. Mas posso ter uma certeza: <strong class="ink-pink-strong">DEUS</strong> está escrevendo nossa história. Ela não é linear como eu gostaria que fosse. Apenas com coisas positivas e sem problemas. Você está me ensinando a entender que a vida não é reta. Está tudo bem não estar sempre bem. Obrigada, Prof!</p>
      <p>Sou muito feliz de ter ao meu lado. Nossa trajetória está sendo muito divertida. Obrigada por ser o meu melhor amigo. Ser meu porto seguro. Ser meu motivo diário de sorrir. Ser meu parceiro de <strong>TUDO:</strong></p>
      <div class="tudo-branches">
        <span>↗ risadas</span>
        <span>→ ideias malucas</span>
        <span>↘ encontros aleatórios</span>
      </div>
      <p>Amo você e tudo o que temos construído juntos. Amo olhar para trás e ver nossa evolução. Ver o início de tudo: o primeiro story comentado, as primeiras conversas. O primeiro encontro, o primeiro filme juntos, o primeiro encontro entre famílias. O primeiro beijo e a primeira declaração. Obrigada por tudo que você faz por mim e por nós. Pelo nosso relacionamento. Obrigada por prezar pela nossa santidade e por sempre priorizarmos a Jesus.</p>
      <p>Obrigada por ser meu namorado e ser especial demais para mim. Sempre estaremos juntos. Independente de tudo.</p>
      <p>Não sei como finalizar esse livreto. Estou envergonhada do tanto que escrevi. ♥ Quero chorar de felicidade.</p>
      <p class="p-highlight-end">Você é o amor da minha vida</p>
    `,
  },

  // 6.15 — Contracapa final (Vermelha/pink)
  {
    src: "media/cartinhas/20261220_115941.jpg",
    cap: "contracapa final ♥",
    theme: "paper-cover",
    html: `
      <div class="back-cover-2d">
        <p>Se você chegou até aqui, obrigada por ler.<br>Mas, principalmente, obrigada por viver tudo isso comigo.</p>
        <p class="bc-big">Te amo, Asafe!</p>
        <p class="bc-sub">Feliz <u>dia</u> dos <u>Namorados</u></p>
        <p class="bc-sign">Com amor, Mari, sua eterna namorada</p>
      </div>
    `,
  },
];

window.EXTRA_LETTERS_2D = {
  verde: {
    src: "media/cartinhas/20261220_115606.jpg",
    cap: "carta verde-água do Dia dos Namorados",
    theme: "paper-mint",
    desc: "Versão 2D nítida da carta verde-água, mantendo a <strong>mancha rosa espelhada</strong> da canetinha e cada palavra exata que você escreveu.",
    quote: "“Estou vivendo um sonho de amor, um filme bem romântico e absurdamente clichê.”",
    html: `
      <div class="mint-smudge" aria-hidden="true">roma otium moc</div>
      <p>Oi, meu amor. Que bom que você abriu essa carta. O [dbra] agora ficou bem chamativo, né? Amor, nosso primeiro dia dos namorados juntos. Não poderia ficar mais feliz. Quero dizer que esse tempo, quase 6 meses juntos estão sendo os melhores da vida. Te amo demais. Eu estou amando te conhecer. Você é único, tem um jeito único meu bem. Sua risada e seu senso de humor me matam de rir. Obrigada por tornar os meus dias bem melhores. Cada saída nossa, encontros, filmes assistidos, séries iniciadas, caminhadas e até mesmo discussões, compõem um pouquinho da nossa trajetória.</p>
      <p>Com você, estou aprendendo a ser mais paciente, calma, mais amorosa e mais dedicada.</p>
      <p>Estou vivendo um sonho de amor, um filme bem romântico e absurdamente clichê. Com esse ímpeto feminista, mesmo “eu não sendo”, nunca imaginei na vida ter alguém assim ao meu lado. Você pegou todo feminismo que, mesmo eu não sendo, havia em mim, nesse período de cursinho e de rebeldia aos 20 anos e quebrou. Cada surto de: “Só namoro quando eu ser aprovada”, ou que eu não preciso de homens e que todos, exceto meu pai, são maldosos ou não querem nada sério, você jogou tudo numa lata de lixo. Eu diria para a Mari do ano passado que a vida dá voltas insanas. Que nossos planos de namorar só quando passar e de que homens são maldosos é balela. E falaria para a Mari que existe amor e romantismo sim. Está tudo bem se apaixonar. E quão bom é me apaixonar por você.</p>
      <p>Todos os dias me apaixono e te amo mais. Sério! Sou grata a Jesus por ter sido bondoso e gracioso comigo. Eu não merecia, mas Ele me deu você. Eu não procurava, porém, o Senhor sabia que eu precisaria de ti. Deus sabia que o Asafe seria minha cura em tantos aspectos, que nem você sabe. Cada lágrima e choro, você soube o que dizer e o que fazer. Sempre soube.</p>
      <p>Obrigada também por me apresentar “Projeto Sola”. Não sabia que era tão bom, amor.</p>
      <p>Não sabia também que existia alguém tão surreal como você. E, graças a Deus, você está aqui comigo. Desculpa por tantas repetições e erros gramaticais. É uma carta tão espontânea e de coração que esqueço das vírgulas e <del>dos</del> das repetições excessivas (tipo agora).</p>
      <p class="mint-end">Feliz dia dos Namorados.</p>
      <p class="mint-sign">Eu te amo.<br>Sempre.</p>
    `,
  },

  motivos: {
    src: "media/cartinhas/20261220_115749.jpg",
    cap: "os 5 motivos para amar você",
    theme: "paper-cream-gold",
    desc: "O cartão sanfonado com moldura dourada dupla, agora em 2D super nítido para ler cada um dos 5 motivos sem apertar os olhos!",
    quote: "“Mariana para Asafe: cada motivo que faz meu coração derreter.”",
    html: `
      <div class="motivos-grid">
        <div class="motivos-panel">
          <div class="motivos-cover">OS 5<br>MOTIVOS<br>PARA<br>AMAR<br>VOCÊ</div>
          <div class="motivos-sub">Mariana para Asafe</div>
        </div>
        <div class="motivos-panel motivos-list">
          <p><span class="gold-num">1–</span> ELE AMA MUITO A JESUS E PREZA PELA NOSSA SANTIDADE</p>
          <p><span class="gold-num">2–</span> AMO O ASAFE PORQUE ELE FAZ DE TUDO PRA ME CONQUISTAR DIARIAMENTE, SEMPRE ME SURPREENDENDO</p>
          <p><span class="gold-num">3–</span> ELE É UMA PESSOA EXTREMAMENTE COMPANHEIRA E DEDICADA EM TUDO QUE FAZ (ESTAR COM ELE É SABER QUE VOU RIR E DIVERTIR MUITO)</p>
          <p><span class="gold-num">4–</span> AMO O ASAFE PORQUE ELE É MUITO CARINHOSO E UM OTIMO OUVINTE</p>
          <p><span class="gold-num">5–</span> ELE É PACIENTE, E ESSA É UMA DAS RAZÕES DE EU AMÁ-LO MUITO!</p>
        </div>
      </div>
    `,
  },

  kit: {
    src: "media/cartinhas/20261220_115508.jpg",
    cap: "feito por mim com amor",
    theme: "paper-cream-seal",
    desc: "O cartão do kit de Dia dos Namorados com selo verde, marca-texto rosa claro e recadinho em caneta azul.",
    quote: "“o feito à mão sempre tem muito mais valor pra nós.”",
    html: `
      <div class="kit-card-2d">
        <div class="kit-seal">FEITO POR MIM<br>♥<br>COM AMOR</div>
        <h3 class="kit-title"><span class="hl-pink">Feliz dia dos namorados</span></h3>
        <p class="ink-blue kit-msg">Espero que você goste. Escolhi esse kit com muito amor e carinho.</p>
      </div>
    `,
  },

  jantar: {
    src: "media/cartinhas/20261220_115728.jpg",
    cap: "jantar de casais na Catedral",
    theme: "paper-white",
    desc: "A folhinha com os 4 pedidos que você escreveu na noite do Jantar de Casais, preservando a caneta azul da sua letra e a minha anotação abaixo.",
    quote: "“mais uma noite pra guardar pra sempre no nosso caderno.”",
    html: `
      <div class="jantar-2d">
        <ol class="jantar-list ink-blue">
          <li>1– Sabedoria</li>
          <li>2– Conhecer o Caribe (exterior de qualquer forma)</li>
          <li>3– Amizade</li>
          <li>4– Conhecimento em Deus.</li>
        </ol>
        <p class="jantar-note">(Jantar de casais na Catedral, o que ela escreveu)</p>
      </div>
    `,
  },
};
