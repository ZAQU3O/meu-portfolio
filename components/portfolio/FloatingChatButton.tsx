'use client';

export function FloatingChatButton() {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.querySelector<HTMLElement>('#contact');
    if (target) {
      window.scrollTo({ top: Math.max(0, target.offsetTop - 90), behavior: 'smooth' });
    }
  };

  return (
    <a
      href="#contact"
      onClick={handleClick}
      className="floating-chat-btn"
      aria-label="Conversar com o assistente para orçamento no WhatsApp"
    >
      <i className="ri-whatsapp-fill" />
      <span>Orçamento rápido</span>
    </a>
  );
}
