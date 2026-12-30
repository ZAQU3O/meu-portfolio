'use client';

import type {
  CustomBlockItem,
  ExperienceItem,
  FaqItem,
  MetricItem,
  PortfolioConfig,
  SectionToggles,
  ServiceItem,
  SkillItem,
  TestimonialItem,
} from '@/lib/settings-types';

export type SettingsTabKey =
  | 'hero'
  | 'sections'
  | 'metrics-services'
  | 'skills-experience'
  | 'testimonials-faq'
  | 'bot';

interface SettingsEditorProps {
  tab: SettingsTabKey;
  config: PortfolioConfig;
  onChange: (next: PortfolioConfig) => void;
}

const ACCENT_PRESETS = [
  { name: 'Azul Royal', color: '#2563eb' },
  { name: 'Índigo', color: '#4f46e5' },
  { name: 'Esmeralda', color: '#10b981' },
  { name: 'Roxo Studio', color: '#7c3aed' },
  { name: 'Laranja', color: '#ea580c' },
  { name: 'Grafite', color: '#111111' },
];

const SECTION_META: Array<{ key: keyof SectionToggles; label: string; desc: string }> = [
  { key: 'showMetrics', label: 'Faixa de Métricas', desc: 'Indicadores numéricos logo abaixo do Hero.' },
  { key: 'showAbout', label: 'Serviços / Especialidades', desc: 'Cards com suas frentes de atuação.' },
  { key: 'showSkills', label: 'Stack Tecnológico', desc: 'Grid com ferramentas e tecnologias.' },
  { key: 'showProjects', label: 'Showcase de Projetos', desc: 'Vitrine dinâmica gerenciada na aba Projetos.' },
  { key: 'showExperience', label: 'Trajetória / Experiência', desc: 'Linha do tempo profissional e entregas.' },
  { key: 'showTestimonials', label: 'Depoimentos', desc: 'Avaliações de clientes com estrelas.' },
  { key: 'showCustomBlocks', label: 'Blocos Personalizados', desc: 'Seções livres adicionadas abaixo.' },
  { key: 'showFaq', label: 'Perguntas Frequentes (FAQ)', desc: 'Acordeão de dúvidas antes do contato.' },
  { key: 'showContact', label: 'Bot de Atendimento WhatsApp', desc: 'Chat interativo de qualificação na seção Contato.' },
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

export function SettingsEditor({ tab, config, onChange }: SettingsEditorProps) {
  const updateHero = (patch: Partial<PortfolioConfig['hero']>) => {
    onChange({ ...config, hero: { ...config.hero, ...patch } });
  };

  const updateAppearance = (patch: Partial<PortfolioConfig['appearance']>) => {
    onChange({ ...config, appearance: { ...config.appearance, ...patch } });
  };

  const updateSections = (key: keyof SectionToggles, value: boolean) => {
    onChange({ ...config, sections: { ...config.sections, [key]: value } });
  };

  const updateBot = (patch: Partial<PortfolioConfig['bot']>) => {
    onChange({ ...config, bot: { ...config.bot, ...patch } });
  };

  /* -------------------- TAB: HERO & APPEARANCE -------------------- */
  if (tab === 'hero') {
    return (
      <div className="cms-stack">
        <div className="cms-card">
          <h3>Aparência e Tema</h3>
          <p className="cms-card-desc">
            Personalize o estilo visual do Hero e a cor de destaque aplicada em todo o portfólio.
          </p>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Estilo do Hero</label>
              <div className="cms-segmented">
                <button
                  type="button"
                  className={config.appearance.heroStyle === 'dark-studio' ? 'active' : ''}
                  onClick={() => updateAppearance({ heroStyle: 'dark-studio' })}
                >
                  <i className="ri-moon-clear-line" /> Dark Studio (Premium)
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
        </div>

        <div className="cms-card">
          <h3>Identidade e Hero Principal</h3>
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
              <label>Botão Secundário</label>
              <input
                type="text"
                value={config.hero.secondaryCtaLabel}
                onChange={(e) => updateHero({ secondaryCtaLabel: e.target.value })}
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

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>URL da Foto Principal</label>
              <input
                type="text"
                value={config.hero.avatarUrl}
                onChange={(e) => updateHero({ avatarUrl: e.target.value })}
                placeholder="/imgs/TCA_9222.jpg"
              />
            </div>
            <div className="admin-field">
              <label>URL do Logo</label>
              <input
                type="text"
                value={config.hero.logoUrl}
                onChange={(e) => updateHero({ logoUrl: e.target.value })}
                placeholder="/imgs/zaqueo logo.png"
              />
            </div>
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
            <label>Texto de Copyright no Rodapé</label>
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

  /* -------------------- TAB: SECTIONS & CUSTOM BLOCKS -------------------- */
  if (tab === 'sections') {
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
      onChange({ ...config, customBlocks: [...config.customBlocks, next] });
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

    return (
      <div className="cms-stack">
        <div className="cms-card">
          <h3>Visibilidade das Seções do Portfólio</h3>
          <p className="cms-card-desc">
            Ative ou oculte qualquer seção do portfólio público com um clique.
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
          <div className="cms-card-header-row">
            <div>
              <h3>Blocos Personalizados Adicionáveis</h3>
              <p className="cms-card-desc">
                Adicione novos banners ou seções extras ao seu portfólio (ex: diagnóstico gratuito,
                vagas, certificações ou processo de trabalho).
              </p>
            </div>
            <button type="button" className="admin-btn-primary small" onClick={addBlock}>
              <i className="ri-add-line" /> Adicionar Bloco
            </button>
          </div>

          {config.customBlocks.length === 0 ? (
            <div className="cms-empty-inline">
              Nenhum bloco personalizado adicionado ainda. Clique em &ldquo;Adicionar Bloco&rdquo; para criar o primeiro.
            </div>
          ) : (
            <div className="cms-repeater-list">
              {config.customBlocks.map((block, index) => (
                <div key={block.id} className="cms-repeater-item">
                  <div className="cms-repeater-head">
                    <strong>Bloco #{index + 1}</strong>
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
                      <label>Link do Botão (ex: #contact ou https://...)</label>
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
        </div>
      </div>
    );
  }

  /* -------------------- TAB: METRICS & SERVICES -------------------- */
  if (tab === 'metrics-services') {
    const addMetric = () => {
      const next: MetricItem = {
        id: makeId('m'),
        value: '10+',
        label: 'Novo indicador',
        icon: 'ri-award-line',
      };
      onChange({ ...config, metrics: [...config.metrics, next] });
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

    const addService = () => {
      const next: ServiceItem = {
        id: makeId('srv'),
        title: 'Novo Serviço',
        description: 'Descreva como este serviço gera resultado para o cliente.',
        imageUrl: '',
        icon: 'ri-flashlight-line',
      };
      onChange({ ...config, services: [...config.services, next] });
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

    return (
      <div className="cms-stack">
        <div className="cms-card">
          <div className="cms-card-header-row">
            <div>
              <h3>Métricas e Indicadores</h3>
              <p className="cms-card-desc">Números exibidos em destaque logo abaixo do Hero.</p>
            </div>
            <button type="button" className="admin-btn-primary small" onClick={addMetric}>
              <i className="ri-add-line" /> Adicionar Métrica
            </button>
          </div>

          <div className="cms-repeater-list">
            {config.metrics.map((metric) => (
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
        </div>

        <div className="cms-card">
          <div className="cms-card-header-row">
            <div>
              <h3>Seção de Serviços / Especialidades</h3>
              <p className="cms-card-desc">Edite os cards que explicam o que você desenvolve.</p>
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
            {config.services.map((service, idx) => (
              <div key={service.id} className="cms-repeater-item">
                <div className="cms-repeater-head">
                  <strong>Serviço #{idx + 1}</strong>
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
                    <label>Ícone Remix (ex: ri-code-box-line)</label>
                    <input
                      type="text"
                      value={service.icon}
                      onChange={(e) => updateService(service.id, { icon: e.target.value })}
                    />
                  </div>
                </div>
                <div className="admin-field">
                  <label>Imagem (URL opcional — ex: /imgs/site exemplo.jpeg)</label>
                  <input
                    type="text"
                    value={service.imageUrl}
                    onChange={(e) => updateService(service.id, { imageUrl: e.target.value })}
                  />
                </div>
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
        </div>
      </div>
    );
  }

  /* -------------------- TAB: SKILLS & EXPERIENCE -------------------- */
  if (tab === 'skills-experience') {
    const addSkill = () => {
      const next: SkillItem = {
        id: makeId('sk'),
        name: 'Nova Tecnologia',
        icon: 'ri-code-s-slash-line',
        group: 'Ferramenta',
      };
      onChange({ ...config, skills: [...config.skills, next] });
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

    const addExperience = () => {
      const next: ExperienceItem = {
        id: makeId('exp'),
        period: '2025 — Atual',
        role: 'Cargo / Atuação',
        company: 'Empresa ou Projeto',
        description: 'Principais entregas e resultados alcançados.',
      };
      onChange({ ...config, experiences: [next, ...config.experiences] });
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

    return (
      <div className="cms-stack">
        <div className="cms-card">
          <div className="cms-card-header-row">
            <div>
              <h3>Stack Tecnológico</h3>
              <p className="cms-card-desc">Adicione ou remova tecnologias exibidas na grade de Stack.</p>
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
            {config.skills.map((skill) => (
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
        </div>

        <div className="cms-card">
          <div className="cms-card-header-row">
            <div>
              <h3>Trajetória / Experiência</h3>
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
            {config.experiences.map((exp, idx) => (
              <div key={exp.id} className="cms-repeater-item">
                <div className="cms-repeater-head">
                  <strong>Experiência #{idx + 1}</strong>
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
        </div>
      </div>
    );
  }

  /* -------------------- TAB: TESTIMONIALS & FAQ -------------------- */
  if (tab === 'testimonials-faq') {
    const addTestimonial = () => {
      const next: TestimonialItem = {
        id: makeId('t'),
        name: 'Nome do Cliente',
        role: 'Cargo / Empresa',
        quote: 'Depoimento sobre a entrega e resultados do projeto.',
        rating: 5,
      };
      onChange({ ...config, testimonials: [...config.testimonials, next] });
    };

    const updateTestimonial = (id: string, patch: Partial<TestimonialItem>) => {
      onChange({
        ...config,
        testimonials: config.testimonials.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      });
    };

    const removeTestimonial = (id: string) => {
      onChange({ ...config, testimonials: config.testimonials.filter((t) => t.id !== id) });
    };

    const addFaq = () => {
      const next: FaqItem = {
        id: makeId('faq'),
        question: 'Nova pergunta frequente?',
        answer: 'Escreva aqui uma resposta objetiva para o cliente.',
      };
      onChange({ ...config, faqs: [...config.faqs, next] });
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

    return (
      <div className="cms-stack">
        <div className="cms-card">
          <div className="cms-card-header-row">
            <div>
              <h3>Depoimentos de Clientes</h3>
              <p className="cms-card-desc">Gerencie avaliações exibidas com estrelas no site.</p>
            </div>
            <button type="button" className="admin-btn-primary small" onClick={addTestimonial}>
              <i className="ri-add-line" /> Adicionar Depoimento
            </button>
          </div>

          <div className="cms-repeater-list">
            {config.testimonials.map((item, idx) => (
              <div key={item.id} className="cms-repeater-item">
                <div className="cms-repeater-head">
                  <strong>Depoimento #{idx + 1}</strong>
                  <button
                    type="button"
                    className="admin-btn-danger small"
                    onClick={() => removeTestimonial(item.id)}
                  >
                    <i className="ri-delete-bin-line" />
                  </button>
                </div>
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Nome</label>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => updateTestimonial(item.id, { name: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Cargo / Empresa</label>
                    <input
                      type="text"
                      value={item.role}
                      onChange={(e) => updateTestimonial(item.id, { role: e.target.value })}
                    />
                  </div>
                </div>
                <div className="admin-field">
                  <label>Depoimento</label>
                  <textarea
                    rows={2}
                    value={item.quote}
                    onChange={(e) => updateTestimonial(item.id, { quote: e.target.value })}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="cms-card">
          <div className="cms-card-header-row">
            <div>
              <h3>Perguntas Frequentes (FAQ)</h3>
              <p className="cms-card-desc">Quebre objeções comuns antes do cliente chamar no WhatsApp.</p>
            </div>
            <button type="button" className="admin-btn-primary small" onClick={addFaq}>
              <i className="ri-add-line" /> Adicionar Pergunta
            </button>
          </div>

          <div className="cms-repeater-list">
            {config.faqs.map((faq, idx) => (
              <div key={faq.id} className="cms-repeater-item">
                <div className="cms-repeater-head">
                  <strong>Pergunta #{idx + 1}</strong>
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
        </div>
      </div>
    );
  }

  /* -------------------- TAB: BOT WHATSAPP -------------------- */
  return (
    <div className="cms-stack">
      <div className="cms-card">
        <h3>Configurações do Bot WhatsApp</h3>
        <p className="cms-card-desc">
          Ajuste o número de destino, saudação e opções rápidas que o cliente vê antes de ser
          redirecionado ao seu WhatsApp.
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
    </div>
  );
}
