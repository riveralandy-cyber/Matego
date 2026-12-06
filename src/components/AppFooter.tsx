import React from 'react';

interface AppFooterProps {
  className?: string;
}

export const AppFooter: React.FC<AppFooterProps> = ({ className = '' }) => {
  return (
    <footer
      className={`w-full text-center text-xs text-[#64748b] leading-relaxed pt-6 pb-20 px-4 select-none print:hidden ${className}`}
    >
      <p>© 2026 MateClic • Creado por Landy Rivera Torres</p>
      <p>Apoyo docente con IA basado en el currículum MINEDUC (Chile). Uso libre educativo.</p>
    </footer>
  );
};
