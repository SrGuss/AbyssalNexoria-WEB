import { ArrowUpRight, Compass, MessagesSquare, Shield } from 'lucide-react'

const UPDATED_AT = '1º de janeiro de 2027'

function LegalLayout({ kind, title, intro, children }) {
  const isTerms = kind === 'terms'
  const isDiscordApp = kind === 'discord-app'
  return (
    <article className="legal-page section-wrap">
      <header className="legal-hero">
        <span className="login-mark" aria-hidden="true">{isDiscordApp ? <MessagesSquare size={25} /> : isTerms ? <Compass size={25} /> : <Shield size={25} />}</span>
        <p className="section-kicker"><span>ABYSSAL NEXORIA</span> {isDiscordApp ? 'APLICATIVO DISCORD' : 'DOCUMENTO LEGAL'}</p>
        <h1>{title}</h1>
        <p className="legal-intro">{intro}</p>
        <p className="legal-updated">Última atualização: <time dateTime="2027-01-01">{UPDATED_AT}</time></p>
        <nav className="legal-switch" aria-label="Aplicativo e documentos legais">
          <a href="#discord-app" aria-current={isDiscordApp ? 'page' : undefined}>Aplicativo Discord</a>
          <a href="#termos" aria-current={isTerms ? 'page' : undefined}>Termos de Serviço</a>
          <a href="#privacidade" aria-current={kind === 'privacy' ? 'page' : undefined}>Política de Privacidade</a>
        </nav>
      </header>
      <div className="legal-content">{children}</div>
    </article>
  )
}

export function DiscordAppPage() {
  return (
    <LegalLayout
      kind="discord-app"
      title={<>Aplicativo <span>Discord.</span></>}
      intro="Página oficial do aplicativo Discord do Abyssal Nexoria, usado para conectar a comunidade ao servidor Minecraft RPG."
    >
      <Section title="O que o aplicativo faz">
        <p>O aplicativo oficial do Abyssal Nexoria usa o DiscordSRV para integrar o servidor Minecraft ao Discord oficial da comunidade. Ele retransmite mensagens entre o chat do jogo e o canal correspondente no Discord, ajudando jogadores a acompanhar a conversa mesmo fora do servidor.</p>
        <p>Também apoia a operação interna do Abyssal Nexoria por canais privados de console e logs, acessíveis somente à administração autorizada. Esses canais são usados para acompanhar o funcionamento do servidor, diagnosticar problemas e executar tarefas administrativas.</p>
      </Section>

      <Section title="Uso e disponibilidade">
        <p>O aplicativo foi criado para o Abyssal Nexoria e sua comunidade. Esta página não promete instalação, suporte ou funcionamento em outros servidores Discord ou Minecraft.</p>
        <p>Funções podem ser ajustadas, pausadas ou removidas para manutenção, segurança, equilíbrio da comunidade ou compatibilidade com Discord, Minecraft e plugins utilizados.</p>
      </Section>

      <Section title="Comunidade e suporte">
        <p>Entre no <SupportLink /> para conversar com a comunidade, acompanhar avisos e pedir suporte. Nunca envie senha, código de acesso, token ou dados bancários pelo Discord; a equipe não precisa dessas informações.</p>
        <p>Conheça também o <a href="#inicio">site oficial do Abyssal Nexoria</a>, com informações do servidor, conta e loja.</p>
      </Section>

      <Section title="Termos e privacidade">
        <p>O uso do aplicativo, do servidor e da comunidade segue os <a href="#termos">Termos de Serviço</a> e a <a href="#privacidade">Política de Privacidade</a> do Abyssal Nexoria.</p>
      </Section>
    </LegalLayout>
  )
}

function Section({ title, children }) {
  return <section className="legal-section"><h2>{title}</h2>{children}</section>
}

function SupportLink() {
  return <a className="legal-inline-link" href="https://discord.gg/7ySVTRxCvc" target="_blank" rel="noopener noreferrer">Discord oficial do Abyssal Nexoria <ArrowUpRight size={14} aria-hidden="true" /></a>
}

export function TermsPage() {
  return (
    <LegalLayout
      kind="terms"
      title={<>Termos de <span>Serviço.</span></>}
      intro="Regras para usar o site, a conta, o servidor Minecraft RPG Abyssal Nexoria e comprar benefícios virtuais na loja."
    >
      <Section title="1. Aceitação e escopo">
        <p>Ao acessar o site, criar ou usar uma conta, entrar no servidor ou concluir uma compra, você concorda com estes Termos e com a <a href="#privacidade">Política de Privacidade</a>. Se não concordar, não utilize o serviço nem conclua a compra.</p>
        <p>O Abyssal Nexoria é um servidor de Minecraft com elementos de RPG, comunidade, progressão, itens, cargos e uma loja de benefícios virtuais. Recursos, mapas, eventos, preços e vantagens podem evoluir para manter o equilíbrio e a segurança do mundo.</p>
      </Section>

      <Section title="2. Conta, nick e segurança">
        <ul>
          <li>Você é responsável pelas informações fornecidas, pela conta vinculada ao seu nick e por manter sua senha e códigos de acesso em sigilo.</li>
          <li>Não compartilhe, venda, alugue ou transfira sua conta, nem use conta de outra pessoa sem autorização.</li>
          <li>Avise a equipe pelo suporte se suspeitar de acesso indevido. Podemos bloquear temporariamente uma conta para investigar fraude, invasão ou risco à comunidade.</li>
          <li>Benefícios comprados são vinculados ao nick informado na conta conectada. Confira o nick antes de pagar; correções dependem de comprovação e viabilidade técnica.</li>
        </ul>
      </Section>

      <Section title="3. Menores de idade">
        <p>Menores de 18 anos só devem usar o servidor e a loja com conhecimento, consentimento e supervisão de pai, mãe ou responsável legal, conforme a idade e a legislação aplicável. Compras devem ser feitas ou expressamente autorizadas pelo responsável, usando meio de pagamento que ele tenha direito de utilizar.</p>
      </Section>

      <Section title="4. Regras de conduta">
        <p>Para proteger jogadores e o mundo, é proibido, entre outras condutas:</p>
        <ul>
          <li>usar cheats, hacks, bots, macros abusivas, exploits, clientes modificados não autorizados ou qualquer meio de obter vantagem indevida;</li>
          <li>assédio, ameaça, discriminação, discurso de ódio, exposição de dados pessoais, conteúdo sexual envolvendo menores ou qualquer conteúdo ilegal;</li>
          <li>fraude, golpe, chargeback abusivo, falsificação de comprovantes, venda de contas/itens fora dos canais oficiais ou tentativa de contornar punições;</li>
          <li>spam, flood, ataques ao servidor, engenharia social contra a equipe ou interferência deliberada na experiência de outros jogadores;</li>
          <li>se passar pela equipe, por outro jogador ou por empresas e marcas.</li>
        </ul>
        <p>Conforme gravidade, reincidência e provas disponíveis, a equipe pode advertir, silenciar, remover itens obtidos irregularmente, reverter progressão, suspender ou banir a conta, temporária ou permanentemente. Punições podem alcançar contas alternativas usadas para contornar uma sanção. Você pode pedir revisão pelo suporte, apresentando nick, data aproximada e os fatos relevantes.</p>
      </Section>

      <Section title="5. Loja, preços e pagamento">
        <ul>
          <li>Os produtos, preços, duração e benefícios válidos são os exibidos na loja no momento da compra. Confira item, quantidade, nick e total antes de confirmar.</li>
          <li>Pagamentos são processados pelo Mercado Pago, inclusive Pix e cartão quando disponíveis. A aprovação, recusa, análise antifraude, parcelamento e prazos de compensação seguem também as regras do processador e da instituição financeira.</li>
          <li>Um pedido só é considerado pago após confirmação do Mercado Pago. Boleto, Pix expirado, pagamento recusado ou em análise não geram entrega até a confirmação.</li>
          <li>Não envie senhas, dados completos de cartão ou códigos bancários à equipe. O suporte nunca precisa dessas informações.</li>
        </ul>
      </Section>

      <Section title="6. Entrega de VIP e itens virtuais">
        <p>Após a confirmação do pagamento, a entrega é automatizada sempre que possível. Em compras de VIP, o cargo correspondente é aplicado ao nick por meio do LuckPerms pelo período contratado; por exemplo, um VIP de 30 dias gera o cargo temporário por 30 dias, salvo indicação diferente na oferta. Compras repetidas ou quantidades maiores podem somar duração quando o produto permitir.</p>
        <p>Itens, chaves, kits, moedas, cargos e vantagens são licenças limitadas de uso dentro do Abyssal Nexoria. Eles não são dinheiro, investimento, propriedade fora do jogo nem bem transferível, e podem ser ajustados por balanceamento, correção de bug, reset de temporada ou encerramento de um recurso, respeitados os direitos do consumidor e o benefício já contratado.</p>
        <p>Se o pagamento for confirmado e a entrega falhar, chame o suporte com nick, data, produto e identificação do pedido. Não é necessário enviar CPF completo, senha ou dados do cartão.</p>
      </Section>

      <Section title="7. Cancelamento, arrependimento e reembolso">
        <p>Compras feitas fora de estabelecimento comercial podem estar sujeitas ao direito de arrependimento previsto no Código de Defesa do Consumidor, inclusive o prazo legal de 7 dias quando aplicável. Para exercer um direito, solicite pelo suporte o quanto antes, informando nick e pedido. Analisaremos o caso conforme a lei, o estado da entrega e o uso do benefício, sem negar automaticamente um pedido apenas porque o produto é digital.</p>
        <p>Também haverá correção, reentrega, extensão do benefício ou reembolso, conforme o caso, quando houver cobrança duplicada, produto não entregue, entrega materialmente diferente da oferta ou falha que impeça o uso contratado e não possa ser sanada em prazo razoável.</p>
        <p>Reembolsos aprovados são feitos preferencialmente pelo mesmo meio de pagamento, pelos canais do Mercado Pago ou da instituição financeira. Os prazos de crédito dependem deles. Taxas de terceiros só serão descontadas se houver fundamento legal e informação prévia adequada.</p>
        <p>Se houver contestação de pagamento ou chargeback, podemos suspender temporariamente o benefício relacionado enquanto o processador analisa o caso. Se a contestação for revertida, o benefício será restaurado ou compensado. Fraude comprovada pode gerar sanções na conta, sem prejuízo de direitos e deveres previstos em lei.</p>
      </Section>

      <Section title="8. Disponibilidade, manutenção e mudanças no jogo">
        <p>Buscamos manter site e servidor disponíveis, mas não prometemos funcionamento ininterrupto. Manutenções, atualizações, falhas de hospedagem, ataques, incompatibilidades e eventos fora do nosso controle podem causar indisponibilidade, rollback ou perda de progresso. Faremos esforços razoáveis para preservar contas, compras e dados importantes e comunicar interrupções relevantes pelos canais oficiais.</p>
        <p>Podemos alterar mecânicas, itens, recompensas, mapas e regras para corrigir abusos ou melhorar o jogo. Mudanças não devem retirar retroativamente, sem compensação ou fundamento, um benefício pago ainda vigente.</p>
      </Section>

      <Section title="9. Conteúdo, propriedade intelectual e Minecraft">
        <p>Nome, identidade visual, textos, artes, configurações e conteúdos originais do Abyssal Nexoria pertencem aos seus respectivos titulares. Você mantém os direitos sobre criações próprias, mas concede permissão para exibi-las e usá-las na operação e divulgação do servidor quando as publica nos canais oficiais.</p>
        <p><strong>O Abyssal Nexoria é um projeto independente e não é afiliado, patrocinado ou aprovado pela Mojang Studios ou pela Microsoft.</strong> Minecraft e marcas relacionadas pertencem aos seus titulares. O uso do servidor não concede direitos sobre o jogo ou sobre marcas de terceiros.</p>
      </Section>

      <Section title="10. Responsabilidades e limites">
        <p>Você responde por seus atos, equipamentos, conexão, conta do Minecraft e meios de pagamento utilizados. Na máxima extensão permitida pela legislação brasileira, não respondemos por perdas indiretas causadas por terceiros, indisponibilidade externa, uso indevido da conta ou descumprimento destes Termos. Nada nestes Termos exclui direitos irrenunciáveis do consumidor ou responsabilidade que a lei não permita limitar.</p>
      </Section>

      <Section title="11. Alterações destes Termos">
        <p>Podemos atualizar estes Termos para refletir mudanças no serviço, na loja ou na legislação. A versão vigente e sua data ficam nesta página. Alterações relevantes serão comunicadas pelos canais oficiais quando razoável. O uso continuado após a vigência representa aceitação da nova versão, sem prejuízo de direitos adquiridos.</p>
      </Section>

      <Section title="12. Suporte e contato">
        <p>Para suporte, revisão de punição, problemas de entrega, cancelamento ou dúvidas sobre estes Termos, use o <SupportLink />. Informe apenas os dados necessários para localizar o caso, como nick, produto, data e identificação do pedido.</p>
      </Section>
    </LegalLayout>
  )
}

export function PrivacyPage() {
  return (
    <LegalLayout
      kind="privacy"
      title={<>Política de <span>Privacidade.</span></>}
      intro="Como o Abyssal Nexoria trata dados pessoais no site, na conta, no servidor e na loja, em conformidade com a LGPD."
    >
      <Section title="1. Quem trata os dados e como falar conosco">
        <p>Esta Política se aplica ao site, à loja e ao servidor Abyssal Nexoria. Para perguntas, pedidos de privacidade ou exercício de direitos, use o <SupportLink />. Para sua segurança, poderemos confirmar sua identidade e a titularidade da conta antes de atender ao pedido.</p>
      </Section>

      <Section title="2. Dados que podemos tratar">
        <ul>
          <li><strong>Conta:</strong> nick, identificador/UUID do jogador quando disponível, e-mail vinculado e confirmado, data de criação e senha armazenada somente como hash com salt — não guardamos sua senha em texto puro.</li>
          <li><strong>Perfil e jogo:</strong> dados sincronizados do personagem, como saldo virtual, inventário, vida, fome, nível, experiência, localização dentro do jogo, último acesso, estado online, cargos e vencimento de VIP.</li>
          <li><strong>Sessão e segurança:</strong> cookie essencial de sessão, registros técnicos, endereço IP, data e hora de acessos, tentativas de login, ações administrativas, punições e eventos necessários para prevenir fraude e abuso.</li>
          <li><strong>Pedidos:</strong> nick comprador, itens, quantidade, valor, status, datas, método de pagamento e identificadores do pedido/transação retornados pelo Mercado Pago.</li>
          <li><strong>Pagamento:</strong> para Pix, o CPF do titular informado no checkout é transmitido ao Mercado Pago para processar e validar o pagamento; ele não é incluído no registro comum do pedido da loja. Dados de cartão são inseridos nos componentes do Mercado Pago e tokenizados/processados por ele; o Abyssal Nexoria não recebe nem armazena o número completo do cartão.</li>
          <li><strong>Suporte e comunidade:</strong> mensagens, imagens e informações que você voluntariamente enviar no Discord, WhatsApp ou outros canais oficiais.</li>
        </ul>
        <p>Não pedimos dados sensíveis para jogar ou comprar. Evite enviar documentos, senhas, dados bancários completos ou informações de saúde ao suporte.</p>
      </Section>

      <Section title="3. Finalidades e bases legais">
        <ul>
          <li><strong>Executar o serviço e o contrato:</strong> criar e autenticar a conta, sincronizar o perfil, operar o servidor, processar pedidos e entregar VIP/itens.</li>
          <li><strong>Segurança e legítimo interesse:</strong> prevenir fraude, cheats, invasões, spam e abusos; investigar incidentes; manter logs e aplicar regras, sempre com medidas proporcionais.</li>
          <li><strong>Obrigação legal ou regulatória:</strong> manter registros fiscais, contábeis, de consumo e responder a autoridades quando exigido.</li>
          <li><strong>Exercício de direitos:</strong> comprovar compras, entregas, punições, reembolsos, contestações e defender o projeto em processos ou reclamações.</li>
          <li><strong>Consentimento:</strong> quando uma funcionalidade opcional depender dele. Você pode revogar o consentimento para o futuro, sem afetar tratamentos anteriores lícitos.</li>
        </ul>
      </Section>

      <Section title="4. Com quem compartilhamos">
        <p>Compartilhamos somente o necessário com fornecedores e parceiros que viabilizam o serviço, por exemplo:</p>
        <ul>
          <li><strong>Mercado Pago e instituições financeiras:</strong> processamento, antifraude, confirmação, reembolso e contestação de pagamentos.</li>
          <li><strong>Hospedagem e infraestrutura:</strong> provedores que hospedam site, API, banco de dados e servidor Minecraft, incluindo registros técnicos de acesso.</li>
          <li><strong>Discord, WhatsApp e e-mail:</strong> quando você usa esses canais para suporte, comunidade, avisos ou códigos de acesso.</li>
          <li><strong>Autoridades e assessores:</strong> quando houver obrigação legal, ordem válida ou necessidade de proteger direitos e segurança.</li>
        </ul>
        <p>Não vendemos dados pessoais. Alguns fornecedores podem processar dados fora do Brasil; nesses casos, buscamos usar serviços com salvaguardas adequadas e observar as regras da LGPD para transferência internacional.</p>
      </Section>

      <Section title="5. Cookies e armazenamento local">
        <p>Usamos cookie essencial de sessão para manter você conectado com segurança. Ele é protegido como HttpOnly e, em produção, enviado apenas por conexão segura. Também podemos guardar preferências e o carrinho no armazenamento local do navegador. Não usamos esses recursos para vender seu perfil.</p>
        <p>Você pode apagar cookies e dados locais no navegador, mas isso pode encerrar a sessão e limpar o carrinho. Componentes do Mercado Pago podem usar tecnologias próprias conforme as políticas dele.</p>
      </Section>

      <Section title="6. Retenção e eliminação">
        <p>Mantemos os dados pelo tempo necessário às finalidades acima. Conta e perfil permanecem enquanto a conta estiver ativa; sessões expiram ou são revogadas; códigos de e-mail têm validade curta; registros de pedidos, segurança, punições e auditoria podem ser mantidos por prazos maiores para cumprir obrigações legais, prevenir fraude e comprovar entregas ou reembolsos.</p>
        <p>Quando os dados deixarem de ser necessários e não houver dever de conservação, eles serão eliminados ou anonimizados. Backups podem reter cópias por período adicional limitado até sua rotação segura.</p>
      </Section>

      <Section title="7. Segurança">
        <p>Adotamos medidas técnicas e administrativas proporcionais, como hash de senha com salt, tokens de sessão protegidos, controle de acesso administrativo, registros de auditoria, limitação de tentativas e comunicação segura quando disponível. Nenhum sistema é totalmente imune a incidentes; se ocorrer um incidente relevante, adotaremos as medidas de contenção e comunicação exigidas pela LGPD.</p>
        <p>Use senha exclusiva, não compartilhe códigos e desconfie de pessoas pedindo pagamento ou dados fora dos canais oficiais.</p>
      </Section>

      <Section title="8. Seus direitos na LGPD">
        <p>Nos termos da LGPD, você pode solicitar confirmação e acesso aos dados, correção de dados incompletos ou desatualizados, anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade, portabilidade quando aplicável, informação sobre compartilhamentos, revogação de consentimento e revisão de decisões automatizadas que afetem seus interesses, observadas as hipóteses legais de conservação.</p>
        <p>Faça o pedido pelo <SupportLink />. Podemos solicitar informações mínimas para confirmar identidade e localizar a conta. Se não pudermos atender total ou parcialmente, explicaremos o motivo.</p>
      </Section>

      <Section title="9. Crianças e adolescentes">
        <p>O tratamento de dados de crianças e adolescentes deve observar seu melhor interesse. Menores devem usar o serviço com conhecimento e supervisão do responsável legal; quando a lei exigir consentimento específico e destacado do responsável, ele deverá ser obtido. Se identificarmos coleta indevida, poderemos restringir a conta e eliminar os dados cabíveis.</p>
      </Section>

      <Section title="10. Links e serviços de terceiros">
        <p>Site e comunidade podem conter links para Discord, WhatsApp, Mercado Pago e outros serviços. Cada terceiro trata dados segundo suas próprias políticas. Leia essas políticas antes de fornecer informações.</p>
      </Section>

      <Section title="11. Alterações desta Política">
        <p>Podemos atualizar esta Política para refletir mudanças no serviço, nos fornecedores ou na legislação. A versão vigente e a data de atualização ficam nesta página. Mudanças relevantes serão comunicadas pelos canais oficiais quando razoável.</p>
      </Section>

      <Section title="12. Contato de privacidade">
        <p className="legal-contact"><MessagesSquare size={18} aria-hidden="true" /> <span>Use o <SupportLink /> e informe que o pedido é sobre privacidade/LGPD, seu nick e o direito que deseja exercer. Não envie senha nem dados completos de pagamento.</span></p>
      </Section>
    </LegalLayout>
  )
}
