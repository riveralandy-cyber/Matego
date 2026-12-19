import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { canInstall, isIOS, isIOSChrome, hasNativePrompt, installApp } = usePWAInstall();
  const [showIOSModal, setShowIOSModal] = useState(false);

  useEffect(() => {
    if (!showIOSModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowIOSModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [showIOSModal]);

  if (!canInstall) return null;

  const handleClick = () => {
    if (isIOS && !hasNativePrompt) {
      setShowIOSModal(true);
    } else {
      void installApp();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="px-2.5 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all shadow-2xs border tq-accent-soft border-[var(--tq-border-strong)] hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
        title="Instalar MateClic en tu pantalla de inicio o escritorio"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden md:inline">Instalar App</span>
        <span className="md:hidden">App</span>
      </button>

      {showIOSModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-ios-modal-title"
            onClick={() => setShowIOSModal(false)}
          >
            <div
              className="tq-card border-2 rounded-3xl shadow-2xl max-w-sm w-full p-5 relative font-sans my-auto max-h-[calc(100dvh-2rem)] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowIOSModal(false)}
                className="absolute right-3.5 top-3.5 w-8 h-8 rounded-full tq-muted hover:opacity-80 tq-text-muted flex items-center justify-center cursor-pointer"
                aria-label="Cerrar instrucciones"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 mb-3.5 pr-8">
                <div className="w-11 h-11 rounded-2xl bg-white p-0.5 border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0 shadow-2xs">
                  <img
                    src="/pwa-192x192.png"
                    alt="Icono MateClic"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h3
                    id="pwa-ios-modal-title"
                    className="text-sm font-black tq-text leading-tight"
                  >
                    Instalar MateClic en iPhone / iPad
                  </h3>
                  <p className="text-[11px] tq-text-muted">
                    Acceso directo con tu cuenta en la nube
                  </p>
                </div>
              </div>

              <ol className="space-y-2.5 text-xs tq-text-2 mb-4">
                <li className="flex items-start gap-2.5 p-2.5 tq-subtle border rounded-xl">
                  <span className="w-5 h-5 rounded-full tq-btn-primary text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Primero presiona{' '}
                    <strong className="tq-text">Entendido</strong> abajo para cerrar este aviso y luego toca el botón{' '}
                    <strong className="inline-flex items-center gap-1 tq-text">
                      <Share className="w-3.5 h-3.5 tq-text-accent" /> Compartir
                    </strong>{' '}
                    (cuadrado con flecha hacia arriba{' '}
                    {isIOSChrome
                      ? 'arriba a la derecha junto a la dirección web en Chrome'
                      : 'en la barra inferior de Safari'}
                    ).
                  </span>
                </li>
                <li className="flex items-start gap-2.5 p-2.5 tq-subtle border rounded-xl">
                  <span className="w-5 h-5 rounded-full tq-btn-primary text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    <strong className="tq-text">Dentro del menú de Compartir que se abre</strong> (no en la página web), desliza hacia abajo y elige{' '}
                    <strong className="inline-flex items-center gap-1 tq-text">
                      <PlusSquare className="w-3.5 h-3.5 tq-text-accent" /> Agregar a inicio
                    </strong>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-2.5 p-2.5 tq-subtle border rounded-xl">
                  <span className="w-5 h-5 rounded-full tq-btn-primary text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>
                    Presiona <strong className="tq-text">Agregar</strong> arriba a la derecha para crear el ícono de MateClic.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSModal(false)}
                className="w-full py-2.5 tq-btn-gradient font-bold text-xs rounded-xl shadow-xs cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
