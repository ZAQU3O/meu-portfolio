'use client';

import { useEffect, useRef, useState } from 'react';
import { BrandLogo, DEFAULT_LOGO_SVG_PATH } from '@/components/brand/BrandLogo';
import { IntroSplash } from '@/components/portfolio/IntroSplash';
import { Pagination } from '@/components/ui/Pagination';
import type {
  CompanyItem,
  CompanyRelationship,
  CustomBlockItem,
  ExperienceItem,
  FaqItem,
  MetricItem,
  PortfolioConfig,
  SectionToggles,
  ServiceItem,
  SkillItem,
} from '@/lib/settings-types';
import { ImageUploadField } from './ImageUploadField';

export type SettingsTabKey =
  | 'identity'
  | 'hero-copy'
  | 'sections'
  | 'metrics'
  | 'services'
  | 'skills'
  | 'experience'
  | 'companies'
  | 'faq'
  | 'custom-blocks'
  | 'bot'
  | 'announcements'
  | 'seo-system';

interface SettingsEditorProps {
  tab: SettingsTabKey;
  config: PortfolioConfig;
  onChange: (next: PortfolioConfig) => void;
}

const ACCENT_PRESETS = [
  { name: 'Roxo Studio', color: '#7c3aed' },
  { name: 'Azul Royal', color: '#2563eb' },
  { name: 'Índigo', color: '#4f46e5' },
  { name: 'Esmeralda', color: '#10b981' },
  { name: 'Laranja', color: '#ea580c' },
  { name: 'Grafite', color: '#111111' },
];

const SECTION_META: Array<{ key: keyof SectionToggles; label: string; desc: string }> = [
  { key: 'showMetrics', label: 'Faixa de Métricas', desc: 'Indicadores numéricos logo abaixo do Hero.' },
  { key: 'showAbout', label: 'Serviços / Especialidades', desc: 'Cards com suas frentes de atuação.' },
  { key: 'showSkills', label: 'Stack Tecnológico', desc: 'Grid com ferramentas e tecnologias.' },
  { key: 'showProjects', label: 'Showcase de Projetos', desc: 'Vitrine dinâmica gerenciada na página Meus Projetos.' },
  { key: 'showExperience', label: 'Trajetória / Experiência', desc: 'Linha do tempo profissional e entregas.' },
  {
    key: 'showCompanies',
    label: 'Empresas & Marcas',
    desc: 'Empresas atendidas e marcas próprias (fica oculta enquanto não houver itens visíveis).',
  },
  { key: 'showCustomBlocks', label: 'Blocos Personalizados', desc: 'Seções livres adicionadas na página Blocos.' },
  { key: 'showFaq', label: 'Perguntas Frequentes (FAQ)', desc: 'Acordeão de dúvidas antes do contato.' },
  { key: 'showContact', label: 'Bot de Atendimento WhatsApp', desc: 'Chat interativo + captura de leads na seção Contato.' },
  { key: 'showFloatingChat', label: 'Botão Flutuante WhatsApp', desc: 'Atalho fixo no canto inferior direito.' },
];

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function slicePage<T>(items: T[], page: number, pageSize: number): { safePage: number; slice: T[]; startIndex: number } {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * pageSize;
  return {
    safePage,
    startIndex,
    slice: items.slice(startIndex, startIndex + pageSize),
  };
}

export function SettingsEditor({ tab, config, onChange }: SettingsEditorProps) {
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [listPage, setListPage] = useState(1);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [generatedHash, setGeneratedHash] = useState<string | null>(null);
  const [hashError, setHashError] = useState<string | null>(null);
  const [hashCopied, setHashCopied] = useState(false);
  const [previewIntro, setPreviewIntro] = useState(false);

  useEffect(() => {
    setListPage(1);
  }, [tab]);

  const updateHero = (patch: Partial<PortfolioConfig['hero']>) => {
    onChange({ ...config, hero: { ...config.hero, ...patch } });
  };

  const updateAppearance = (patch: Partial<PortfolioConfig['appearance']>) => {
    onChange({ ...config, appearance: { ...config.appearance, ...patch } });
  };

  const updateAnnouncement = (patch: Partial<PortfolioConfig['announcement']>) => {
    onChange({ ...config, announcement: { ...config.announcement, ...patch } });
  };

  const updateMaintenance = (patch: Partial<PortfolioConfig['maintenance']>) => {
    onChange({ ...config, maintenance: { ...config.maintenance, ...patch } });
  };

  const updateSeo = (patch: Partial<PortfolioConfig['seo']>) => {
    onChange({ ...config, seo: { ...config.seo, ...patch } });
  };

  const updateProjectsEmpty = (patch: Partial<PortfolioConfig['projectsEmptyState']>) => {
    onChange({
      ...config,
      projectsEmptyState: { ...config.projectsEmptyState, ...patch },
    });
  };

  const updateSections = (key: keyof SectionToggles, value: boolean) => {
    onChange({ ...config, sections: { ...config.sections, [key]: value } });
  };

  const updateBot = (patch: Partial<PortfolioConfig['bot']>) => {
    onChange({ ...config, bot: { ...config.bot, ...patch } });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<PortfolioConfig>;
      if (!parsed || typeof parsed !== 'object' || !parsed.hero) {
        setImportStatus('Arquivo JSON inválido: estrutura de configuração não reconhecida.');
        return;
      }
      onChange({ ...config, ...parsed });
      setImportStatus('Backup carregado! Clique em "Salvar e Publicar" para aplicar.');
    } catch {
      setImportStatus('Não foi possível ler o arquivo JSON.');
    } finally {
      if (importInputRef.current) importInputRef.current.value = '';
    }
  };

  const handleGenerateHash = async () => {
    setHashError(null);
    setGeneratedHash(null);
    setHashCopied(false);

    try {
      const response = await fetch('/api/admin/password-hash', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword }),
      });
      const data = (await response.json()) as { hash?: string; error?: string };
      if (!response.ok || !data.hash) {
        setHashError(data.error || 'Erro ao gerar hash.');
        return;
      }
      setGeneratedHash(data.hash);
      setNewPassword('');
    } catch {
      setHashError('Erro de conexão ao gerar hash.');
    }
  };

  /* -------------------- 1. IDENTIDADE & TEMA -------------------- */
  if (tab === 'identity') {
    const isDarkPreview = config.appearance.heroStyle === 'dark-studio';
    return (
      <div className="cms-stack">
        <div className="cms-card">
          <h3>Pré-visualização em Tempo Real</h3>
          <p className="cms-card-desc">
            Veja instantaneamente como logo, tema do Hero e cor de destaque aparecem no site.
          </p>
          <div
            className={`hero-mini-preview ${isDarkPreview ? 'is-dark' : 'is-light'}`}
            style={{ '--accent': config.appearance.accentColor } as React.CSSProperties}
          >
            <div className="hero-mini-nav">
              <div className="hero-mini-brand">
                <BrandLogo
                  size={28}
                  logoUrl={config.hero.logoUrl}
                  alt="Logo preview"
                  tone={isDarkPreview ? 'light-stroke' : 'dark-stroke'}
                  interactiveHover
                />
                <strong>{config.hero.brandName || 'Zaqueu'}</strong>
              </div>
              <span className="hero-mini-cta-pill">Iniciar Projeto ↗</span>
            </div>
            <div className="hero-mini-body">
              <div>
                <span className="hero-mini-eyebrow">
                  {config.hero.availableForWork && <span className="status-dot" />}
                  {config.hero.eyebrow || 'Disponível'}
                </span>
                <h4>{config.hero.headline || 'Título do Hero'}</h4>
                <p>{config.hero.description}</p>
                <div className="hero-mini-btns">
                  <span className="hero-mini-btn-primary">
                    {config.hero.primaryCtaLabel || 'Solicitar Orçamento'} →
                  </span>
                  <span className="hero-mini-btn-secondary">Ver Projetos</span>
                </div>
              </div>
              <img
                src={config.hero.avatarUrl || '/imgs/TCA_9222.jpg'}
                alt="Foto preview"
                className="hero-mini-avatar"
              />
            </div>
          </div>
        </div>

        <div className="cms-card">
          <h3>Logo, Foto Principal e Tema</h3>
          <div className="admin-form-grid">
            <ImageUploadField
              label="Logo do Portfólio (SVG Q com ponto roxo padrão)"
              value={config.hero.logoUrl}
              onChange={(url) => updateHero({ logoUrl: url })}
              defaultUrl={DEFAULT_LOGO_SVG_PATH}
              maxWidth={256}
              preferPng
              helperText="Atualiza Navbar, Bot, Rodapé e Favicon automaticamente."
            />

            <ImageUploadField
              label="Foto Principal do Hero"
              value={config.hero.avatarUrl}
              onChange={(url) => updateHero({ avatarUrl: url })}
              defaultUrl="/imgs/TCA_9222.jpg"
              maxWidth={800}
              defaultAspect="4:5"
              helperText="Envie direto do computador ou clique em Editar / Cortar."
            />
          </div>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Estilo do Hero</label>
              <div className="cms-segmented">
                <button
                  type="button"
                  className={config.appearance.heroStyle === 'dark-studio' ? 'active' : ''}
                  onClick={() => updateAppearance({ heroStyle: 'dark-studio' })}
                >
                  <i className="ri-moon-clear-line" /> Dark Studio
                </button>
                <button
                  type="button"
                  className={config.appearance.heroStyle === 'light-editorial' ? 'active' : ''}
                  onClick={() => updateAppearance({ heroStyle: 'light-editorial' })}
                >
                  <i className="ri-sun-line" /> Light Editorial
                </button>
              </div>
            </div>

            <div className="admin-field">
              <label>Cor de Destaque</label>
              <div className="cms-color-swatches">
                {ACCENT_PRESETS.map((preset) => (
                  <button
                    key={preset.color}
                    type="button"
                    className={`cms-swatch ${
                      config.appearance.accentColor.toLowerCase() === preset.color.toLowerCase()
                        ? 'active'
                        : ''
                    }`}
                    style={{ background: preset.color }}
                    onClick={() => updateAppearance({ accentColor: preset.color })}
                    title={preset.name}
                    aria-label={preset.name}
                  />
                ))}
                <input
                  type="color"
                  className="cms-color-input"
                  value={config.appearance.accentColor}
                  onChange={(e) => updateAppearance({ accentColor: e.target.value })}
                  title="Escolher cor personalizada"
                />
              </div>
            </div>
          </div>

          <div className="admin-field">
            <label>Animação Inicial da Logo (? → Q)</label>
            <div className="intro-anim-control-row">
              <label className="admin-checkbox compact">
                <input
                  type="checkbox"
                  checked={config.appearance.showIntroAnimation}
                  onChange={(e) => updateAppearance({ showIntroAnimation: e.target.checked })}
                />
                <span>Exibir animação ? → Q ao abrir o portfólio</span>
              </label>
              <button
                type="button"
                className="admin-btn-secondary small"
                onClick={() => setPreviewIntro(true)}
              >
                <i className="ri-play-circle-line" />
                <span>Testar Animação (? → Q)</span>
              </button>
            </div>
          </div>

          {previewIntro && (
            <IntroSplash
              brandName={config.hero.brandName}
              enabled
              forcePlay
              onFinish={() => setPreviewIntro(false)}
            />
          )}
        </div>
      </div>
    );
  }

  /* -------------------- 2. HERO, TEXTOS & REDES SOCIAIS -------------------- */
  if (tab === 'hero-copy') {
    return (
      <div className="cms-stack">
        <div className="cms-card">
          <h3>Textos da Apresentação Principal (Hero)</h3>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Nome da Marca / Navbar</label>
              <input
                type="text"
                value={config.hero.brandName}
                onChange={(e) => updateHero({ brandName: e.target.value })}
              />
            </div>

            <div className="admin-field">
              <label>Selo de Disponibilidade (Eyebrow)</label>
              <input
                type="text"
                value={config.hero.eyebrow}
                onChange={(e) => updateHero({ eyebrow: e.target.value })}
              />
            </div>
          </div>

          <label className="admin-checkbox">
            <input
              type="checkbox"
              checked={config.hero.availableForWork}
              onChange={(e) => updateHero({ availableForWork: e.target.checked })}
            />
            <span>Mostrar indicador verde pulsante de &ldquo;Disponível para projetos&rdquo;</span>
          </label>

          <div className="admin-field">
            <label>Título Principal (H1)</label>
            <input
              type="text"
              value={config.hero.headline}
              onChange={(e) => updateHero({ headline: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label>Descrição Principal</label>
            <textarea
              rows={3}
              value={config.hero.description}
              onChange={(e) => updateHero({ description: e.target.value })}
            />
          </div>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Botão Primário (CTA)</label>
              <input
                type="text"
                value={config.hero.primaryCtaLabel}
                onChange={(e) => updateHero({ primaryCtaLabel: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Link do Currículo / PDF (opcional)</label>
              <input
                type="url"
                value={config.hero.resumeUrl}
                onChange={(e) => updateHero({ resumeUrl: e.target.value })}
                placeholder="https://drive.google.com/..."
              />
            </div>
          </div>

          <div className="admin-field">
            <label>Destaques abaixo dos botões (1 item por linha)</label>
            <textarea
              rows={3}
              value={config.hero.highlights.join('\n')}
              onChange={(e) => updateHero({ highlights: linesToArray(e.target.value) })}
            />
          </div>
        </div>

        <div className="cms-card">
          <h3>Redes Sociais e Rodapé</h3>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label>GitHub URL</label>
              <input
                type="url"
                value={config.hero.githubUrl}
                onChange={(e) => updateHero({ githubUrl: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Instagram URL</label>
              <input
                type="url"
                value={config.hero.instagramUrl}
                onChange={(e) => updateHero({ instagramUrl: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Discord URL</label>
              <input
                type="url"
                value={config.hero.discordUrl}
                onChange={(e) => updateHero({ discordUrl: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>LinkedIn URL (opcional)</label>
              <input
                type="url"
                value={config.hero.linkedinUrl}
                onChange={(e) => updateHero({ linkedinUrl: e.target.value })}
                placeholder="https://linkedin.com/in/seu-perfil"
              />
            </div>
          </div>

          <div className="admin-field">
            <label>Copyright no Rodapé</label>
            <input
              type="text"
              value={config.footerCopyright}
              onChange={(e) => onChange({ ...config, footerCopyright: e.target.value })}
            />
          </div>
        </div>
      </div>
    );
  }

  /* -------------------- 3. SEÇÕES & VITRINE -------------------- */
  if (tab === 'sections') {
    return (
      <div className="cms-stack">
        <div className="cms-card">
          <h3>Visibilidade das Seções do Portfólio</h3>
          <p className="cms-card-desc">
            Ative ou oculte cada seção do site público independentemente.
          </p>

          <div className="cms-toggle-grid">
            {SECTION_META.map((item) => (
              <label key={item.key} className="cms-toggle-row">
                <div>
                  <strong>{item.label}</strong>
                  <span>{item.desc}</span>
                </div>
                <input
                  type="checkbox"
                  className="cms-switch"
                  checked={config.sections[item.key]}
                  onChange={(e) => updateSections(item.key, e.target.checked)}
                />
              </label>
            ))}
          </div>
        </div>

        <div className="cms-card">
          <h3>Textos da Vitrine &amp; Mensagem Alternativa (Projetos Ocultos)</h3>
          <p className="cms-card-desc">
            Configure o cabeçalho da vitrine de projetos e o que será exibido se você ocultar todos
            os projetos.
          </p>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Tag da Vitrine</label>
              <input
                type="text"
                value={config.projectsTag}
                onChange={(e) => onChange({ ...config, projectsTag: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Título da Vitrine</label>
              <input
                type="text"
                value={config.projectsTitle}
                onChange={(e) => onChange({ ...config, projectsTitle: e.target.value })}
              />
            </div>
          </div>

          <div className="admin-field">
            <label>Subtítulo da Vitrine</label>
            <textarea
              rows={2}
              value={config.projectsSubtitle}
              onChange={(e) => onChange({ ...config, projectsSubtitle: e.target.value })}
            />
          </div>

          <div className="cms-subbox">
            <strong>
              <i className="ri-eye-off-line" /> Mensagem alternativa quando todos os projetos
              estiverem ocultos
            </strong>
            <div className="admin-field">
              <label>Título Alternativo</label>
              <input
                type="text"
                value={config.projectsEmptyState.title}
                onChange={(e) => updateProjectsEmpty({ title: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Mensagem Alternativa</label>
              <textarea
                rows={2}
                value={config.projectsEmptyState.message}
                onChange={(e) => updateProjectsEmpty({ message: e.target.value })}
              />
            </div>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Texto do Botão (opcional)</label>
                <input
                  type="text"
                  value={config.projectsEmptyState.ctaLabel}
                  onChange={(e) => updateProjectsEmpty({ ctaLabel: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Link do Botão</label>
                <input
                  type="text"
                  value={config.projectsEmptyState.ctaUrl}
                  onChange={(e) => updateProjectsEmpty({ ctaUrl: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* -------------------- 4. MÉTRICAS (PÁGINA DEDICADA) -------------------- */
  if (tab === 'metrics') {
    const PAGE_SIZE = 6;
    const addMetric = () => {
      const next: MetricItem = {
        id: makeId('m'),
        value: '10+',
        label: 'Novo indicador',
        icon: 'ri-award-line',
      };
      const updated = [...config.metrics, next];
      onChange({ ...config, metrics: updated });
      setListPage(Math.ceil(updated.length / PAGE_SIZE));
    };

    const updateMetric = (id: string, patch: Partial<MetricItem>) => {
      onChange({
        ...config,
        metrics: config.metrics.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      });
    };

    const removeMetric = (id: string) => {
      onChange({ ...config, metrics: config.metrics.filter((m) => m.id !== id) });
    };

    const { safePage, slice } = slicePage(config.metrics, listPage, PAGE_SIZE);

    return (
      <div className="cms-card">
        <div className="cms-card-header-row">
          <div>
            <h3>Métricas e Indicadores ({config.metrics.length})</h3>
            <p className="cms-card-desc">Números exibidos em destaque logo abaixo do Hero.</p>
          </div>
          <button type="button" className="admin-btn-primary small" onClick={addMetric}>
            <i className="ri-add-line" /> Adicionar Métrica
          </button>
        </div>

        <div className="cms-repeater-list">
          {slice.map((metric) => (
            <div key={metric.id} className="cms-inline-row-3">
              <input
                type="text"
                value={metric.value}
                onChange={(e) => updateMetric(metric.id, { value: e.target.value })}
                placeholder="Ex: 15+"
              />
              <input
                type="text"
                value={metric.label}
                onChange={(e) => updateMetric(metric.id, { label: e.target.value })}
                placeholder="Descrição"
              />
              <input
                type="text"
                value={metric.icon}
                onChange={(e) => updateMetric(metric.id, { icon: e.target.value })}
                placeholder="ri-rocket-2-line"
              />
              <button
                type="button"
                className="admin-btn-danger small"
                onClick={() => removeMetric(metric.id)}
              >
                <i className="ri-delete-bin-line" />
              </button>
            </div>
          ))}
        </div>

        <Pagination
          currentPage={safePage}
          totalItems={config.metrics.length}
          pageSize={PAGE_SIZE}
          onPageChange={setListPage}
        />
      </div>
    );
  }

  /* -------------------- 5. SERVIÇOS (PÁGINA DEDICADA) -------------------- */
  if (tab === 'services') {
    const PAGE_SIZE = 3;
    const addService = () => {
      const next: ServiceItem = {
        id: makeId('srv'),
        title: 'Novo Serviço',
        description: 'Descreva como este serviço gera resultado para o cliente.',
        imageUrl: '',
        icon: 'ri-flashlight-line',
      };
      const updated = [...config.services, next];
      onChange({ ...config, services: updated });
      setListPage(Math.ceil(updated.length / PAGE_SIZE));
    };

    const updateService = (id: string, patch: Partial<ServiceItem>) => {
      onChange({
        ...config,
        services: config.services.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      });
    };

    const removeService = (id: string) => {
      onChange({ ...config, services: config.services.filter((s) => s.id !== id) });
    };

    const { safePage, slice, startIndex } = slicePage(config.services, listPage, PAGE_SIZE);

    return (
      <div className="cms-card">
        <div className="cms-card-header-row">
          <div>
            <h3>Serviços &amp; Especialidades ({config.services.length})</h3>
            <p className="cms-card-desc">Edite o cabeçalho e os cards de serviços exibidos no site.</p>
          </div>
          <button type="button" className="admin-btn-primary small" onClick={addService}>
            <i className="ri-add-line" /> Adicionar Serviço
          </button>
        </div>

        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Tag da Seção</label>
            <input
              type="text"
              value={config.aboutTag}
              onChange={(e) => onChange({ ...config, aboutTag: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Título da Seção</label>
            <input
              type="text"
              value={config.aboutTitle}
              onChange={(e) => onChange({ ...config, aboutTitle: e.target.value })}
            />
          </div>
        </div>

        <div className="cms-repeater-list">
          {slice.map((service, idx) => (
            <div key={service.id} className="cms-repeater-item">
              <div className="cms-repeater-head">
                <strong>Serviço #{startIndex + idx + 1}</strong>
                <button
                  type="button"
                  className="admin-btn-danger small"
                  onClick={() => removeService(service.id)}
                >
                  <i className="ri-delete-bin-line" />
                </button>
              </div>
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label>Título</label>
                  <input
                    type="text"
                    value={service.title}
                    onChange={(e) => updateService(service.id, { title: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Ícone Remix</label>
                  <input
                    type="text"
                    value={service.icon}
                    onChange={(e) => updateService(service.id, { icon: e.target.value })}
                  />
                </div>
              </div>
              <ImageUploadField
                label="Imagem do Card (opcional)"
                value={service.imageUrl}
                onChange={(url) => updateService(service.id, { imageUrl: url })}
                previewShape="wide"
                maxWidth={800}
              />
              <div className="admin-field">
                <label>Descrição</label>
                <textarea
                  rows={2}
                  value={service.description}
                  onChange={(e) => updateService(service.id, { description: e.target.value })}
                />
              </div>
            </div>
          ))}
        </div>

        <Pagination
          currentPage={safePage}
          totalItems={config.services.length}
          pageSize={PAGE_SIZE}
          onPageChange={setListPage}
        />
      </div>
    );
  }

  /* -------------------- 6. STACK TECNOLÓGICO (PÁGINA DEDICADA) -------------------- */
  if (tab === 'skills') {
    const PAGE_SIZE = 8;
    const addSkill = () => {
      const next: SkillItem = {
        id: makeId('sk'),
        name: 'Nova Tecnologia',
        icon: 'ri-code-s-slash-line',
        group: 'Ferramenta',
      };
      const updated = [...config.skills, next];
      onChange({ ...config, skills: updated });
      setListPage(Math.ceil(updated.length / PAGE_SIZE));
    };

    const updateSkill = (id: string, patch: Partial<SkillItem>) => {
      onChange({
        ...config,
        skills: config.skills.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      });
    };

    const removeSkill = (id: string) => {
      onChange({ ...config, skills: config.skills.filter((s) => s.id !== id) });
    };

    const { safePage, slice } = slicePage(config.skills, listPage, PAGE_SIZE);

    return (
      <div className="cms-card">
        <div className="cms-card-header-row">
          <div>
            <h3>Stack Tecnológico ({config.skills.length})</h3>
            <p className="cms-card-desc">
              Gerencie as tecnologias e seus grupos de filtro (ex: Front-End, Back-End, DevOps).
            </p>
          </div>
          <button type="button" className="admin-btn-primary small" onClick={addSkill}>
            <i className="ri-add-line" /> Adicionar Tecnologia
          </button>
        </div>

        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Tag da Seção</label>
            <input
              type="text"
              value={config.skillsTag}
              onChange={(e) => onChange({ ...config, skillsTag: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Título da Seção</label>
            <input
              type="text"
              value={config.skillsTitle}
              onChange={(e) => onChange({ ...config, skillsTitle: e.target.value })}
            />
          </div>
        </div>

        <div className="cms-repeater-list">
          {slice.map((skill) => (
            <div key={skill.id} className="cms-inline-row-3">
              <input
                type="text"
                value={skill.name}
                onChange={(e) => updateSkill(skill.id, { name: e.target.value })}
                placeholder="Nome (ex: Docker)"
              />
              <input
                type="text"
                value={skill.group}
                onChange={(e) => updateSkill(skill.id, { group: e.target.value })}
                placeholder="Grupo (ex: DevOps)"
              />
              <input
                type="text"
                value={skill.icon}
                onChange={(e) => updateSkill(skill.id, { icon: e.target.value })}
                placeholder="ri-code-line"
              />
              <button
                type="button"
                className="admin-btn-danger small"
                onClick={() => removeSkill(skill.id)}
              >
                <i className="ri-delete-bin-line" />
              </button>
            </div>
          ))}
        </div>

        <Pagination
          currentPage={safePage}
          totalItems={config.skills.length}
          pageSize={PAGE_SIZE}
          onPageChange={setListPage}
        />
      </div>
    );
  }

  /* -------------------- 7. TRAJETÓRIA / EXPERIÊNCIA (PÁGINA DEDICADA) -------------------- */
  if (tab === 'experience') {
    const PAGE_SIZE = 3;
    const addExperience = () => {
      const next: ExperienceItem = {
        id: makeId('exp'),
        period: '2025 — Atual',
        role: 'Cargo / Atuação',
        company: 'Empresa ou Projeto',
        description: 'Principais entregas e resultados alcançados.',
      };
      onChange({ ...config, experiences: [next, ...config.experiences] });
      setListPage(1);
    };

    const updateExperience = (id: string, patch: Partial<ExperienceItem>) => {
      onChange({
        ...config,
        experiences: config.experiences.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      });
    };

    const removeExperience = (id: string) => {
      onChange({ ...config, experiences: config.experiences.filter((item) => item.id !== id) });
    };

    const { safePage, slice, startIndex } = slicePage(config.experiences, listPage, PAGE_SIZE);

    return (
      <div className="cms-card">
        <div className="cms-card-header-row">
          <div>
            <h3>Trajetória &amp; Experiência ({config.experiences.length})</h3>
            <p className="cms-card-desc">Linha do tempo profissional exibida no portfólio.</p>
          </div>
          <button type="button" className="admin-btn-primary small" onClick={addExperience}>
            <i className="ri-add-line" /> Adicionar Experiência
          </button>
        </div>

        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Tag da Seção</label>
            <input
              type="text"
              value={config.experienceTag}
              onChange={(e) => onChange({ ...config, experienceTag: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Título da Seção</label>
            <input
              type="text"
              value={config.experienceTitle}
              onChange={(e) => onChange({ ...config, experienceTitle: e.target.value })}
            />
          </div>
        </div>

        <div className="cms-repeater-list">
          {slice.map((exp, idx) => (
            <div key={exp.id} className="cms-repeater-item">
              <div className="cms-repeater-head">
                <strong>Experiência #{startIndex + idx + 1}</strong>
                <button
                  type="button"
                  className="admin-btn-danger small"
                  onClick={() => removeExperience(exp.id)}
                >
                  <i className="ri-delete-bin-line" />
                </button>
              </div>
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label>Período</label>
                  <input
                    type="text"
                    value={exp.period}
                    onChange={(e) => updateExperience(exp.id, { period: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Cargo / Função</label>
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) => updateExperience(exp.id, { role: e.target.value })}
                  />
                </div>
              </div>
              <div className="admin-field">
                <label>Empresa / Contexto</label>
                <input
                  type="text"
                  value={exp.company}
                  onChange={(e) => updateExperience(exp.id, { company: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Descrição</label>
                <textarea
                  rows={2}
                  value={exp.description}
                  onChange={(e) => updateExperience(exp.id, { description: e.target.value })}
                />
              </div>
            </div>
          ))}
        </div>

        <Pagination
          currentPage={safePage}
          totalItems={config.experiences.length}
          pageSize={PAGE_SIZE}
          onPageChange={setListPage}
        />
      </div>
    );
  }

  /* -------------------- 8. EMPRESAS & MARCAS (PÁGINA DEDICADA) -------------------- */
  if (tab === 'companies') {
    const PAGE_SIZE = 3;
    const addCompany = () => {
      const next: CompanyItem = {
        id: makeId('co'),
        name: '',
        relationship: 'client',
        segment: '',
        description: '',
        logoUrl: '',
        websiteUrl: '',
        visible: true,
      };
      const updated = [...config.companies, next];
      onChange({ ...config, companies: updated });
      setListPage(Math.ceil(updated.length / PAGE_SIZE));
    };

    const updateCompany = (id: string, patch: Partial<CompanyItem>) => {
      onChange({
        ...config,
        companies: config.companies.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      });
    };

    const removeCompany = (id: string) => {
      onChange({ ...config, companies: config.companies.filter((c) => c.id !== id) });
    };

    const { safePage, slice, startIndex } = slicePage(config.companies, listPage, PAGE_SIZE);

    return (
      <div className="cms-card">
        <div className="cms-card-header-row">
          <div>
            <h3>Empresas &amp; Marcas ({config.companies.length})</h3>
            <p className="cms-card-desc">
              Empresas que você atendeu e marcas das quais é dono/fundador. Enquanto não houver
              nenhuma empresa visível cadastrada, a seção fica oculta automaticamente no portfólio.
            </p>
          </div>
          <button type="button" className="admin-btn-primary small" onClick={addCompany}>
            <i className="ri-add-line" /> Adicionar Empresa / Marca
          </button>
        </div>

        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Tag da Seção</label>
            <input
              type="text"
              value={config.companiesTag}
              onChange={(e) => onChange({ ...config, companiesTag: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Título da Seção</label>
            <input
              type="text"
              value={config.companiesTitle}
              onChange={(e) => onChange({ ...config, companiesTitle: e.target.value })}
            />
          </div>
        </div>

        <div className="admin-field">
          <label>Subtítulo da Seção</label>
          <input
            type="text"
            value={config.companiesSubtitle}
            onChange={(e) => onChange({ ...config, companiesSubtitle: e.target.value })}
          />
        </div>

        {config.companies.length === 0 ? (
          <div className="cms-empty-inline">
            Nenhuma empresa ou marca cadastrada ainda — a seção está oculta no portfólio público.
          </div>
        ) : (
          <div className="cms-repeater-list">
            {slice.map((company, idx) => (
              <div key={company.id} className="cms-repeater-item">
                <div className="cms-repeater-head">
                  <strong>{company.name.trim() || `Empresa / Marca #${startIndex + idx + 1}`}</strong>
                  <div className="cms-repeater-actions">
                    <label className="admin-checkbox compact">
                      <input
                        type="checkbox"
                        checked={company.visible}
                        onChange={(e) => updateCompany(company.id, { visible: e.target.checked })}
                      />
                      <span>Visível</span>
                    </label>
                    <button
                      type="button"
                      className="admin-btn-danger small"
                      onClick={() => removeCompany(company.id)}
                    >
                      <i className="ri-delete-bin-line" />
                    </button>
                  </div>
                </div>

                <ImageUploadField
                  label="Logo da Empresa / Marca (opcional)"
                  value={company.logoUrl}
                  onChange={(url) => updateCompany(company.id, { logoUrl: url })}
                  maxWidth={256}
                  preferPng
                />

                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Nome da Empresa / Marca *</label>
                    <input
                      type="text"
                      value={company.name}
                      onChange={(e) => updateCompany(company.id, { name: e.target.value })}
                      placeholder="Ex: Espaço Educa, Alto Padrão..."
                    />
                  </div>
                  <div className="admin-field">
                    <label>Tipo de Vínculo</label>
                    <select
                      className="cms-select"
                      value={company.relationship}
                      onChange={(e) =>
                        updateCompany(company.id, {
                          relationship: e.target.value as CompanyRelationship,
                        })
                      }
                    >
                      <option value="owner">Fundador / Empresa Própria</option>
                      <option value="client">Cliente Atendido</option>
                      <option value="partner">Parceiro / Projeto</option>
                      <option value="team">Equipe / Atuação</option>
                    </select>
                  </div>
                </div>

                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Segmento</label>
                    <input
                      type="text"
                      value={company.segment}
                      onChange={(e) => updateCompany(company.id, { segment: e.target.value })}
                      placeholder="Ex: Educação, Imobiliário, Saúde, SaaS"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Site ou Instagram (opcional)</label>
                    <input
                      type="url"
                      value={company.websiteUrl}
                      onChange={(e) => updateCompany(company.id, { websiteUrl: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div className="admin-field">
                  <label>Resumo da atuação / entrega</label>
                  <textarea
                    rows={2}
                    value={company.description}
                    onChange={(e) => updateCompany(company.id, { description: e.target.value })}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination
          currentPage={safePage}
          totalItems={config.companies.length}
          pageSize={PAGE_SIZE}
          onPageChange={setListPage}
        />
      </div>
    );
  }

  /* -------------------- 9. FAQ (PÁGINA DEDICADA) -------------------- */
  if (tab === 'faq') {
    const PAGE_SIZE = 4;
    const addFaq = () => {
      const next: FaqItem = {
        id: makeId('faq'),
        question: 'Nova pergunta frequente?',
        answer: 'Escreva aqui uma resposta objetiva para o cliente.',
      };
      const updated = [...config.faqs, next];
      onChange({ ...config, faqs: updated });
      setListPage(Math.ceil(updated.length / PAGE_SIZE));
    };

    const updateFaq = (id: string, patch: Partial<FaqItem>) => {
      onChange({
        ...config,
        faqs: config.faqs.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      });
    };

    const removeFaq = (id: string) => {
      onChange({ ...config, faqs: config.faqs.filter((f) => f.id !== id) });
    };

    const { safePage, slice, startIndex } = slicePage(config.faqs, listPage, PAGE_SIZE);

    return (
      <div className="cms-card">
        <div className="cms-card-header-row">
          <div>
            <h3>Perguntas Frequentes — FAQ ({config.faqs.length})</h3>
            <p className="cms-card-desc">Quebre objeções comuns antes do visitante chamar no chat.</p>
          </div>
          <button type="button" className="admin-btn-primary small" onClick={addFaq}>
            <i className="ri-add-line" /> Adicionar Pergunta
          </button>
        </div>

        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Tag da Seção</label>
            <input
              type="text"
              value={config.faqTag}
              onChange={(e) => onChange({ ...config, faqTag: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Título da Seção</label>
            <input
              type="text"
              value={config.faqTitle}
              onChange={(e) => onChange({ ...config, faqTitle: e.target.value })}
            />
          </div>
        </div>

        <div className="cms-repeater-list">
          {slice.map((faq, idx) => (
            <div key={faq.id} className="cms-repeater-item">
              <div className="cms-repeater-head">
                <strong>Pergunta #{startIndex + idx + 1}</strong>
                <button
                  type="button"
                  className="admin-btn-danger small"
                  onClick={() => removeFaq(faq.id)}
                >
                  <i className="ri-delete-bin-line" />
                </button>
              </div>
              <div className="admin-field">
                <label>Pergunta</label>
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) => updateFaq(faq.id, { question: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Resposta</label>
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) => updateFaq(faq.id, { answer: e.target.value })}
                />
              </div>
            </div>
          ))}
        </div>

        <Pagination
          currentPage={safePage}
          totalItems={config.faqs.length}
          pageSize={PAGE_SIZE}
          onPageChange={setListPage}
        />
      </div>
    );
  }

  /* -------------------- 10. BLOCOS PERSONALIZADOS (PÁGINA DEDICADA) -------------------- */
  if (tab === 'custom-blocks') {
    const PAGE_SIZE = 3;
    const addBlock = () => {
      const next: CustomBlockItem = {
        id: makeId('blk'),
        eyebrow: 'Destaque',
        title: 'Novo Bloco Personalizado',
        content: 'Use este espaço para divulgar um serviço especial, mentoria, disponibilidade ou anúncio.',
        ctaLabel: 'Falar no WhatsApp',
        ctaUrl: '#contact',
        theme: 'accent',
        visible: true,
      };
      const updated = [...config.customBlocks, next];
      onChange({ ...config, customBlocks: updated });
      setListPage(Math.ceil(updated.length / PAGE_SIZE));
    };

    const updateBlock = (id: string, patch: Partial<CustomBlockItem>) => {
      onChange({
        ...config,
        customBlocks: config.customBlocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
      });
    };

    const removeBlock = (id: string) => {
      onChange({
        ...config,
        customBlocks: config.customBlocks.filter((b) => b.id !== id),
      });
    };

    const { safePage, slice, startIndex } = slicePage(config.customBlocks, listPage, PAGE_SIZE);

    return (
      <div className="cms-card">
        <div className="cms-card-header-row">
          <div>
            <h3>Blocos Personalizados ({config.customBlocks.length})</h3>
            <p className="cms-card-desc">
              Crie banners ou seções extras livres em qualquer tema (cor de destaque, escuro ou claro).
            </p>
          </div>
          <button type="button" className="admin-btn-primary small" onClick={addBlock}>
            <i className="ri-add-line" /> Adicionar Bloco
          </button>
        </div>

        {config.customBlocks.length === 0 ? (
          <div className="cms-empty-inline">
            Nenhum bloco personalizado adicionado ainda. Clique em &ldquo;Adicionar Bloco&rdquo; para criar.
          </div>
        ) : (
          <div className="cms-repeater-list">
            {slice.map((block, idx) => (
              <div key={block.id} className="cms-repeater-item">
                <div className="cms-repeater-head">
                  <strong>Bloco #{startIndex + idx + 1}</strong>
                  <div className="cms-repeater-actions">
                    <label className="admin-checkbox compact">
                      <input
                        type="checkbox"
                        checked={block.visible}
                        onChange={(e) => updateBlock(block.id, { visible: e.target.checked })}
                      />
                      <span>Visível</span>
                    </label>
                    <button
                      type="button"
                      className="admin-btn-danger small"
                      onClick={() => removeBlock(block.id)}
                    >
                      <i className="ri-delete-bin-line" />
                    </button>
                  </div>
                </div>

                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Tag (Eyebrow)</label>
                    <input
                      type="text"
                      value={block.eyebrow}
                      onChange={(e) => updateBlock(block.id, { eyebrow: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Tema Visual</label>
                    <select
                      className="cms-select"
                      value={block.theme}
                      onChange={(e) =>
                        updateBlock(block.id, {
                          theme: e.target.value as CustomBlockItem['theme'],
                        })
                      }
                    >
                      <option value="accent">Cor de Destaque</option>
                      <option value="dark">Escuro (Obsidian)</option>
                      <option value="light">Claro Minimalista</option>
                    </select>
                  </div>
                </div>

                <div className="admin-field">
                  <label>Título do Bloco</label>
                  <input
                    type="text"
                    value={block.title}
                    onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label>Texto / Conteúdo</label>
                  <textarea
                    rows={2}
                    value={block.content}
                    onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                  />
                </div>

                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Texto do Botão (opcional)</label>
                    <input
                      type="text"
                      value={block.ctaLabel}
                      onChange={(e) => updateBlock(block.id, { ctaLabel: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Link do Botão</label>
                    <input
                      type="text"
                      value={block.ctaUrl}
                      onChange={(e) => updateBlock(block.id, { ctaUrl: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination
          currentPage={safePage}
          totalItems={config.customBlocks.length}
          pageSize={PAGE_SIZE}
          onPageChange={setListPage}
        />
      </div>
    );
  }

  /* -------------------- 11. BOT WHATSAPP (PÁGINA DEDICADA) -------------------- */
  if (tab === 'bot') {
    return (
      <div className="cms-card">
        <h3>Configurações do Bot WhatsApp</h3>
        <p className="cms-card-desc">
          Ajuste o número de destino, saudação e opções rápidas do chat de atendimento.
        </p>

        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Número do WhatsApp (somente dígitos com DDI)</label>
            <input
              type="text"
              value={config.bot.whatsappNumber}
              onChange={(e) => updateBot({ whatsappNumber: e.target.value })}
              placeholder="5589994111573"
            />
          </div>
          <div className="admin-field">
            <label>Nome do Assistente no Chat</label>
            <input
              type="text"
              value={config.bot.assistantName}
              onChange={(e) => updateBot({ assistantName: e.target.value })}
            />
          </div>
        </div>

        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Título da Seção Contato</label>
            <input
              type="text"
              value={config.bot.sectionTitle}
              onChange={(e) => updateBot({ sectionTitle: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Tag da Seção</label>
            <input
              type="text"
              value={config.bot.sectionTag}
              onChange={(e) => updateBot({ sectionTag: e.target.value })}
            />
          </div>
        </div>

        <div className="admin-field">
          <label>Subtítulo da Seção Contato</label>
          <textarea
            rows={2}
            value={config.bot.sectionSubtitle}
            onChange={(e) => updateBot({ sectionSubtitle: e.target.value })}
          />
        </div>

        <div className="admin-field">
          <label>Mensagem Inicial de Boas-Vindas do Bot</label>
          <textarea
            rows={2}
            value={config.bot.welcomeMessage}
            onChange={(e) => updateBot({ welcomeMessage: e.target.value })}
          />
        </div>

        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Opções: Tipo de Projeto (1 por linha)</label>
            <textarea
              rows={4}
              value={config.bot.projectTypes.join('\n')}
              onChange={(e) => updateBot({ projectTypes: linesToArray(e.target.value) })}
            />
          </div>
          <div className="admin-field">
            <label>Opções: Prazos (1 por linha)</label>
            <textarea
              rows={4}
              value={config.bot.timelines.join('\n')}
              onChange={(e) => updateBot({ timelines: linesToArray(e.target.value) })}
            />
          </div>
        </div>

        <div className="admin-field">
          <label>Opções: Faixas de Investimento (1 por linha)</label>
          <textarea
            rows={4}
            value={config.bot.budgets.join('\n')}
            onChange={(e) => updateBot({ budgets: linesToArray(e.target.value) })}
          />
        </div>
      </div>
    );
  }

  /* -------------------- 12. AVISOS & MANUTENÇÃO (PÁGINA DEDICADA) -------------------- */
  if (tab === 'announcements') {
    return (
      <div className="cms-stack">
        <div className="cms-card">
          <div className="cms-card-header-row">
            <div>
              <h3>Faixa de Aviso no Topo</h3>
              <p className="cms-card-desc">
                Banner opcional exibido acima da Navbar (ex: agenda aberta ou vagas disponíveis).
              </p>
            </div>
            <label className="admin-checkbox compact">
              <input
                type="checkbox"
                checked={config.announcement.enabled}
                onChange={(e) => updateAnnouncement({ enabled: e.target.checked })}
              />
              <span>Ativar faixa</span>
            </label>
          </div>

          <div className="admin-field">
            <label>Texto do Aviso</label>
            <input
              type="text"
              value={config.announcement.text}
              onChange={(e) => updateAnnouncement({ text: e.target.value })}
            />
          </div>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Texto do Botão</label>
              <input
                type="text"
                value={config.announcement.ctaLabel}
                onChange={(e) => updateAnnouncement({ ctaLabel: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Destino (ex: #contact ou URL)</label>
              <input
                type="text"
                value={config.announcement.ctaUrl}
                onChange={(e) => updateAnnouncement({ ctaUrl: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="cms-card">
          <div className="cms-card-header-row">
            <div>
              <h3>Modo Manutenção</h3>
              <p className="cms-card-desc">
                Exibe tela temporária de atualização no site público mantendo <code>/admin</code>{' '}
                liberado.
              </p>
            </div>
            <label className="admin-checkbox compact">
              <input
                type="checkbox"
                checked={config.maintenance.enabled}
                onChange={(e) => updateMaintenance({ enabled: e.target.checked })}
              />
              <span>Ativar manutenção</span>
            </label>
          </div>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Selo (Badge)</label>
              <input
                type="text"
                value={config.maintenance.badge}
                onChange={(e) => updateMaintenance({ badge: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Título da Tela</label>
              <input
                type="text"
                value={config.maintenance.title}
                onChange={(e) => updateMaintenance({ title: e.target.value })}
              />
            </div>
          </div>

          <div className="admin-field">
            <label>Mensagem para Visitantes</label>
            <textarea
              rows={2}
              value={config.maintenance.message}
              onChange={(e) => updateMaintenance({ message: e.target.value })}
            />
          </div>

          <label className="admin-checkbox">
            <input
              type="checkbox"
              checked={config.maintenance.showWhatsAppButton}
              onChange={(e) => updateMaintenance({ showWhatsAppButton: e.target.checked })}
            />
            <span>Exibir botão direto para o WhatsApp na tela de manutenção</span>
          </label>
        </div>
      </div>
    );
  }

  /* -------------------- 13. SEO, BACKUP & SEGURANÇA (PÁGINA DEDICADA) -------------------- */
  return (
    <div className="cms-stack">
      <div className="cms-card">
        <h3>SEO &amp; Compartilhamento</h3>
        <div className="admin-field">
          <label>Título do Site (&lt;title&gt;)</label>
          <input
            type="text"
            value={config.seo.siteTitle}
            onChange={(e) => updateSeo({ siteTitle: e.target.value })}
          />
        </div>

        <div className="admin-field">
          <label>Meta Description</label>
          <textarea
            rows={2}
            value={config.seo.metaDescription}
            onChange={(e) => updateSeo({ metaDescription: e.target.value })}
          />
        </div>

        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Palavras-chave</label>
            <input
              type="text"
              value={config.seo.keywords}
              onChange={(e) => updateSeo({ keywords: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Imagem Open Graph (URL pública)</label>
            <input
              type="text"
              value={config.seo.ogImageUrl}
              onChange={(e) => updateSeo({ ogImageUrl: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="cms-card">
        <h3>Backup &amp; Restauração (JSON)</h3>
        <div className="cms-repeater-actions">
          <button type="button" className="admin-btn-secondary" onClick={handleExportJson}>
            <i className="ri-download-2-line" />
            <span>Exportar Backup JSON</span>
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            onChange={(e) => void handleImportJson(e)}
            hidden
          />
          <button
            type="button"
            className="admin-btn-secondary"
            onClick={() => importInputRef.current?.click()}
          >
            <i className="ri-upload-2-line" />
            <span>Importar Backup JSON</span>
          </button>
        </div>

        {importStatus && (
          <div className="admin-alert is-info">
            <i className="ri-information-line" />
            <span>{importStatus}</span>
          </div>
        )}
      </div>

      <div className="cms-card">
        <h3>Gerador Seguro de Senha Admin (scrypt)</h3>
        <div className="cms-inline-row-hash">
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Digite a nova senha (mínimo 8 caracteres)..."
          />
          <button
            type="button"
            className="admin-btn-primary"
            disabled={newPassword.length < 8}
            onClick={() => void handleGenerateHash()}
          >
            <i className="ri-key-2-line" />
            <span>Gerar Hash</span>
          </button>
        </div>

        {hashError && <small className="img-uploader-error">{hashError}</small>}

        {generatedHash && (
          <div className="password-hash-box">
            <code>{generatedHash}</code>
            <button
              type="button"
              className="admin-btn-secondary small"
              onClick={async () => {
                await navigator.clipboard.writeText(generatedHash);
                setHashCopied(true);
                setTimeout(() => setHashCopied(false), 2500);
              }}
            >
              <i className={hashCopied ? 'ri-check-line' : 'ri-file-copy-line'} />
              <span>{hashCopied ? 'Copiado!' : 'Copiar hash'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
