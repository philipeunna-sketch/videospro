import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldAlert,
  FileText,
  AlertTriangle,
  Mail,
  CheckCircle2,
  Lock,
  Scale,
  ShieldCheck
} from 'lucide-react';

interface InstitutionalViewProps {
  page: 'termos' | 'privacidade' | 'cookies' | 'dmca' | 'remocao' | 'contato' | 'suporte';
}

export const InstitutionalView: React.FC<InstitutionalViewProps> = ({ page }) => {
  const {
    settings,
    submitDMCARequest,
    submitRemovalRequest,
    setActivePage
  } = useApp();

  // Removal form state
  const [removalName, setRemovalName] = useState('');
  const [removalEmail, setRemovalEmail] = useState('');
  const [removalUrl, setRemovalUrl] = useState('');
  const [removalReason, setRemovalReason] = useState('');
  const [removalDocUrl, setRemovalDocUrl] = useState('');
  const [removalMsg, setRemovalMsg] = useState('');
  const [removalSubmitted, setRemovalSubmitted] = useState(false);

  // DMCA form state
  const [dmcaName, setDmcaName] = useState('');
  const [dmcaEmail, setDmcaEmail] = useState('');
  const [dmcaOwner, setDmcaOwner] = useState('');
  const [dmcaOriginalUrl, setDmcaOriginalUrl] = useState('');
  const [dmcaInfringingUrl, setDmcaInfringingUrl] = useState('');
  const [dmcaSwornStatement, setDmcaSwornStatement] = useState(false);
  const [dmcaSubmitted, setDmcaSubmitted] = useState(false);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleRemovalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitRemovalRequest({
      name: removalName,
      email: removalEmail,
      url: removalUrl,
      reason: removalReason,
      documentationUrl: removalDocUrl,
      message: removalMsg
    });
    setRemovalSubmitted(true);
  };

  const handleDMCASubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitDMCARequest({
      claimantName: dmcaName,
      claimantEmail: dmcaEmail,
      copyrightOwner: dmcaOwner,
      originalWorkUrl: dmcaOriginalUrl,
      infringingUrl: dmcaInfringingUrl,
      swornStatement: dmcaSwornStatement
    });
    setDmcaSubmitted(true);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 text-neutral-300">
      
      {/* Sub-nav quick switcher */}
      <div className="flex flex-wrap items-center gap-2 pb-6 border-b border-neutral-800 text-xs font-semibold mb-8">
        {[
          { id: 'termos', label: 'Termos de Uso & 2257' },
          { id: 'privacidade', label: 'Privacidade' },
          { id: 'cookies', label: 'Cookies' },
          { id: 'remocao', label: 'Canal de Remoção' },
          { id: 'dmca', label: 'DMCA / Copyright' },
          { id: 'contato', label: 'Contato & Suporte' }
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setActivePage({ type: 'institutional', page: item.id as any })}
            className={`px-3 py-1.5 rounded-xl transition-colors cursor-pointer ${
              page === item.id ? 'bg-neutral-800 text-white border border-neutral-700' : 'text-neutral-400 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* PAGE: REMOÇÃO */}
      {page === 'remocao' && (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-rose-500/10 text-rose-500">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">Canal de Solicitação de Remoção</h1>
              <p className="text-xs text-neutral-400">Atendimento prioritário para conformidade legal e retirada de conteúdo</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#161616] border border-neutral-800 text-xs space-y-2">
            <p className="font-semibold text-rose-400">Política de Resposta Rápida:</p>
            <p>
              O {settings.siteName} leva o consentimento e a legalidade com o mais alto rigor. Se você é o titular dos direitos de imagem ou não concedeu consentimento formal para a divulgação de determinado material, preencha o formulário abaixo. As solicitações são encaminhadas imediatamente à fila de moderação e auditoria técnica.
            </p>
          </div>

          {removalSubmitted ? (
            <div className="py-12 text-center p-6 bg-[#161616] border border-neutral-800 rounded-2xl space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <h3 className="font-bold text-white text-lg">Solicitação Enviada com Sucesso</h3>
              <p className="text-xs text-neutral-400 max-w-md mx-auto">
                Seu requerimento de remoção foi registrado no sistema sob protocolo auditável. O conteúdo indicado passará por análise cautelar imediata.
              </p>
            </div>
          ) : (
            <form onSubmit={handleRemovalSubmit} className="space-y-4 bg-[#181818] border border-neutral-800 rounded-2xl p-6 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-300 font-semibold mb-1">Seu Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={removalName}
                    onChange={e => setRemovalName(e.target.value)}
                    placeholder="Nome do solicitante"
                    className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-semibold mb-1">E-mail para Notificação *</label>
                  <input
                    type="email"
                    required
                    value={removalEmail}
                    onChange={e => setRemovalEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-semibold mb-1">URL do Vídeo a ser Removido *</label>
                <input
                  type="url"
                  required
                  value={removalUrl}
                  onChange={e => setRemovalUrl(e.target.value)}
                  placeholder="https://vortexstream.com/video/..."
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-semibold mb-1">Motivo da Solicitação *</label>
                <input
                  type="text"
                  required
                  value={removalReason}
                  onChange={e => setRemovalReason(e.target.value)}
                  placeholder="Ex: Ausência de consentimento, contrato rescindido, direitos de imagem..."
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-semibold mb-1">Link de Documentação / Prova de Identidade (Opcional)</label>
                <input
                  type="url"
                  value={removalDocUrl}
                  onChange={e => setRemovalDocUrl(e.target.value)}
                  placeholder="Link para documento comprobatório em nuvem segura"
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-semibold mb-1">Mensagem Explicativa Detalhada *</label>
                <textarea
                  rows={4}
                  required
                  value={removalMsg}
                  onChange={e => setRemovalMsg(e.target.value)}
                  placeholder="Forneça detalhes adicionais para agilizar a apuração da moderação..."
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <button
                type="submit"
                style={{ backgroundColor: settings.primaryColor }}
                className="w-full py-3 rounded-xl text-white font-bold text-xs uppercase tracking-wider hover:brightness-110 active:scale-98 transition-all shadow-md"
              >
                Enviar Requerimento de Remoção
              </button>
            </form>
          )}
        </div>
      )}

      {/* PAGE: DMCA */}
      {page === 'dmca' && (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-500">
              <Scale className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">Notificação de Direitos Autorais (DMCA)</h1>
              <p className="text-xs text-neutral-400">Proteção de propriedade intelectual conforme o Digital Millennium Copyright Act</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#161616] border border-neutral-800 text-xs leading-relaxed space-y-2">
            <p>
              O portal respeita os direitos de propriedade intelectual de autores, diretores e criadores. Se você acredita que seu trabalho protegido por direitos autorais foi copiado de forma a constituir infração, envie a notificação formal por meio deste formulário.
            </p>
          </div>

          {dmcaSubmitted ? (
            <div className="py-12 text-center p-6 bg-[#161616] border border-neutral-800 rounded-2xl space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <h3 className="font-bold text-white text-lg">Notificação DMCA Recebida</h3>
              <p className="text-xs text-neutral-400 max-w-md mx-auto">
                Sua notificação foi registrada no setor jurídico sob protocolo formal. O material sob contestação entrará em análise técnica de imediato.
              </p>
            </div>
          ) : (
            <form onSubmit={handleDMCASubmit} className="space-y-4 bg-[#181818] border border-neutral-800 rounded-2xl p-6 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-300 font-semibold mb-1">Nome do Notificante / Agente *</label>
                  <input
                    type="text"
                    required
                    value={dmcaName}
                    onChange={e => setDmcaName(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-semibold mb-1">E-mail de Contato *</label>
                  <input
                    type="email"
                    required
                    value={dmcaEmail}
                    onChange={e => setDmcaEmail(e.target.value)}
                    placeholder="legal@empresa.com"
                    className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-semibold mb-1">Titular dos Direitos Autorais *</label>
                <input
                  type="text"
                  required
                  value={dmcaOwner}
                  onChange={e => setDmcaOwner(e.target.value)}
                  placeholder="Nome do autor ou razão social do produtor"
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-semibold mb-1">URL da Obra Original Autorizada *</label>
                <input
                  type="url"
                  required
                  value={dmcaOriginalUrl}
                  onChange={e => setDmcaOriginalUrl(e.target.value)}
                  placeholder="https://meusite.com/video-original"
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-semibold mb-1">URL do Vídeo Infrator no Vortex *</label>
                <input
                  type="url"
                  required
                  value={dmcaInfringingUrl}
                  onChange={e => setDmcaInfringingUrl(e.target.value)}
                  placeholder="https://vortexstream.com/video/..."
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <label className="flex items-start gap-2.5 pt-2 text-neutral-400 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={dmcaSwornStatement}
                  onChange={e => setDmcaSwornStatement(e.target.checked)}
                  className="mt-0.5 rounded accent-rose-500 w-4 h-4"
                />
                <span>
                  Declaro, sob pena de perjúrio, que sou o detentor exclusivo dos direitos autorais ou estou legalmente autorizado a agir em nome do mesmo, e que as informações aqui contidas são verdadeiras.
                </span>
              </label>

              <button
                type="submit"
                style={{ backgroundColor: settings.primaryColor }}
                className="w-full py-3 rounded-xl text-white font-bold text-xs uppercase tracking-wider hover:brightness-110 active:scale-98 transition-all shadow-md"
              >
                Protocolar Notificação DMCA
              </button>
            </form>
          )}
        </div>
      )}

      {/* PAGE: TERMOS & 2257 */}
      {page === 'termos' && (
        <div className="space-y-6 text-xs leading-relaxed">
          <h1 className="text-2xl font-black text-white">Termos de Uso & Declaração de Conformidade 18+</h1>
          <div className="p-4 rounded-xl bg-[#161616] border border-neutral-800 space-y-4">
            <div>
              <h3 className="font-bold text-sm text-white mb-1">1. Maioridade Legal e Verificação</h3>
              <p>
                O acesso e a utilização dos serviços do {settings.siteName} são estritamente restritos a indivíduos com idade igual ou superior a 18 anos (ou à maioridade legal na respectiva jurisdição do usuário). É dever do usuário manter suas credenciais em segurança e impedir o acesso de menores aos seus dispositivos.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-sm text-white mb-1">2. Declaração de Conformidade 18 U.S.C. § 2257</h3>
              <p>
                Todos os modelos, atores, criadores e produtores cujas imagens ou vídeos são exibidos nesta plataforma tinham pelo menos 18 anos de idade no momento em que as gravações foram realizadas. Os registros documentais de identificação e idade são devidamente mantidos pelos respectivos produtores e custodiantes de registros.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-sm text-white mb-1">3. Tolerância Zero para Conteúdo Proibido</h3>
              <p>
                É absolutamente vedada a publicação, transmissão ou compartilhamento de material que envolva: menores de idade em qualquer hipótese; atos sem consentimento mútuo; violência não consentida; conteúdo ilícito ou que viole direitos de personalidade de terceiros. Qualquer infração resultará no banimento imediato da conta e comunicação às autoridades competentes.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-sm text-white mb-1">4. Isenção e Responsabilidade Técnica</h3>
              <p>
                A plataforma opera infraestrutura desacoplada, utilizando provedores externos compatíveis com S3/R2 para armazenamento e redes de entrega de conteúdo (CDN). O portal atua como intermediário técnico e provê canais expressos de remoção preventiva e moderação de conteúdo denunciado.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* PAGE: PRIVACIDADE */}
      {page === 'privacidade' && (
        <div className="space-y-6 text-xs leading-relaxed">
          <h1 className="text-2xl font-black text-white">Política de Privacidade</h1>
          <div className="p-4 rounded-xl bg-[#161616] border border-neutral-800 space-y-4">
            <div>
              <h3 className="font-bold text-sm text-white mb-1">1. Coleta de Informações</h3>
              <p>
                Coletamos apenas informações estritamente necessárias para a prestação dos serviços de streaming, incluindo endereço de e-mail para autenticação, data de nascimento para certificação de maioridade (18+) e registros técnicos de navegação (histórico e retenção de vídeo).
              </p>
            </div>

            <div>
              <h3 className="font-bold text-sm text-white mb-1">2. Segurança dos Dados</h3>
              <p>
                As senhas são criptografadas com algoritmos de derivação de chave seguros. Não comercializamos dados pessoais de usuários com parceiros ou terceiros sob nenhuma hipótese.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-sm text-white mb-1">3. Direitos do Titular</h3>
              <p>
                O usuário pode, a qualquer momento, solicitar a exclusão de sua conta, a limpeza de seu histórico de visualizações ou a exportação de seus dados através do painel de controle.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* PAGE: COOKIES */}
      {page === 'cookies' && (
        <div className="space-y-6 text-xs leading-relaxed">
          <h1 className="text-2xl font-black text-white">Política de Cookies</h1>
          <div className="p-4 rounded-xl bg-[#161616] border border-neutral-800 space-y-4">
            <p>
              Utilizamos cookies estritamente necessários para manter sessões seguras de autenticação, lembrar a confirmação de maioridade legal (Gate 18+) e salvar as preferências de reprodução do player (como qualidade de streaming e velocidade).
            </p>
            <p>
              Você pode desativar o armazenamento de cookies nas configurações de seu navegador, mas certos recursos como continuar assistindo de onde parou podem ficar indisponíveis.
            </p>
          </div>
        </div>
      )}

      {/* PAGE: CONTATO & SUPORTE */}
      {(page === 'contato' || page === 'suporte') && (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-neutral-800 text-neutral-300">
              <Mail className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">Suporte & Contato Oficial</h1>
              <p className="text-xs text-neutral-400">Canal direto com a equipe operacional e de compliance</p>
            </div>
          </div>

          {contactSubmitted ? (
            <div className="py-12 text-center p-6 bg-[#161616] border border-neutral-800 rounded-2xl space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <h3 className="font-bold text-white text-lg">Mensagem Encaminhada</h3>
              <p className="text-xs text-neutral-400 max-w-md mx-auto">
                Agradecemos o contato. Nossa equipe técnica responderá no e-mail informado no prazo de até 24 horas úteis.
              </p>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4 bg-[#181818] border border-neutral-800 rounded-2xl p-6 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-300 font-semibold mb-1">Seu Nome *</label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={e => setContactName(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-semibold mb-1">Seu E-mail *</label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={e => setContactEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-semibold mb-1">Assunto *</label>
                <input
                  type="text"
                  required
                  value={contactSubject}
                  onChange={e => setContactSubject(e.target.value)}
                  placeholder="Ex: Dúvida sobre reprodução 4K ou suporte técnico"
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-semibold mb-1">Mensagem *</label>
                <textarea
                  rows={4}
                  required
                  value={contactMessage}
                  onChange={e => setContactMessage(e.target.value)}
                  placeholder="Descreva sua dúvida ou solicitação..."
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <button
                type="submit"
                style={{ backgroundColor: settings.primaryColor }}
                className="w-full py-3 rounded-xl text-white font-bold text-xs uppercase tracking-wider hover:brightness-110 active:scale-98 transition-all shadow-md"
              >
                Enviar Mensagem de Suporte
              </button>
            </form>
          )}
        </div>
      )}

    </div>
  );
};
