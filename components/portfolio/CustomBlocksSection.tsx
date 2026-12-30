import type { CustomBlockItem } from '@/lib/settings-types';

interface CustomBlocksSectionProps {
  blocks: CustomBlockItem[];
}

export function CustomBlocksSection({ blocks }: CustomBlocksSectionProps) {
  const visibleBlocks = blocks.filter((b) => b.visible && b.title.trim());
  if (visibleBlocks.length === 0) return null;

  return (
    <>
      {visibleBlocks.map((block) => (
        <section key={block.id} className={`custom-block-band is-${block.theme}`}>
          <div className="container-wide">
            <div className="custom-block-inner">
              <div className="custom-block-text">
                {block.eyebrow && <span className="custom-block-eyebrow">{block.eyebrow}</span>}
                <h2>{block.title}</h2>
                {block.content && <p>{block.content}</p>}
              </div>
              {block.ctaLabel && block.ctaUrl && (
                <a
                  href={block.ctaUrl}
                  target={block.ctaUrl.startsWith('#') ? undefined : '_blank'}
                  rel={block.ctaUrl.startsWith('#') ? undefined : 'noopener noreferrer'}
                  className="custom-block-cta"
                >
                  <span>{block.ctaLabel}</span>
                  <i className="ri-arrow-right-up-line" />
                </a>
              )}
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
