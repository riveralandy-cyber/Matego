import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  GraduationCap,
  AlertCircle,
  PlayCircle,
  Cloud,
} from 'lucide-react';
import { ThemePaletteSelector } from '../ThemePaletteSelector';

export const TeacherLoginView: React.FC = () => {
  const {
    loginTeacherWithGoogle,
    setRole,
  } = useApp();

  const [isGoogleLoading, setIsGoogleLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setIsGoogleLoading(true);
    try {
      const res = await loginTeacherWithGoogle();
      if (!res.ok) {
        setErrorMsg(res.error || 'No se pudo iniciar sesión con Google.');
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto my-1 sm:my-2 p-4 sm:p-5 tq-card border-2 rounded-2xl shadow-sm font-sans">
      <div className="flex items-center gap-3 mb-3.5 pb-2.5 border-b tq-border">
        <div className="w-12 h-12 rounded-2xl bg-white p-0.5 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 shadow-xs overflow-hidden">
          <img
            src="/assets/aistudio/Logo_Mateclic___19_Nov_2026__11.16_am_fde2aa63.png"
            alt="Logo MateClic"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider tq-accent-soft px-2 py-0.5 rounded-full border tq-border inline-block">
            Plataforma Nacional · 1° a 8° Básico MINEDUC
          </span>
          <h1 className="text-lg sm:text-xl font-black tq-text mt-0.5 leading-tight">
            Acceso Docente en la Nube
          </h1>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-3 p-2.5 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs rounded-xl font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Primary Cloud Google Login */}
      <div className="p-4 tq-tint border-2 border-[var(--tq-border-strong)] rounded-2xl space-y-2.5 mb-3">
        <div className="flex items-center gap-2 text-xs font-bold tq-text">
          <Cloud className="w-4 h-4 tq-text-accent shrink-0" />
          <span>Sincronización en Tiempo Real en la Nube</span>
        </div>
        <p className="text-[11px] tq-text-2 leading-snug">
          Conecta tu cuenta Google para sincronizar listas de curso, evaluaciones y calificaciones al instante en todos los dispositivos.
        </p>
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isGoogleLoading}
          className="w-full py-2.5 tq-btn-gradient disabled:opacity-50 font-bold text-sm rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Cloud className="w-4 h-4" />
          <span>
            {isGoogleLoading ? 'Conectando con Google...' : 'Ingresar con Google (Nube)'}
          </span>
        </button>
      </div>

      {/* Theme Palette Configurator + Links */}
      <div className="mt-3 pt-2.5 border-t tq-border space-y-2.5">
        <ThemePaletteSelector
          variant="inline-bar"
          title="Paleta"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-center">
          <button
            type="button"
            onClick={() => setRole('student')}
            className="text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:opacity-80 transition-opacity inline-flex items-center gap-1.5 cursor-pointer"
          >
            <GraduationCap className="w-4 h-4" />
            <span>Portal de Estudiantes</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('practice')}
            className="text-xs font-bold tq-text-accent hover:opacity-80 transition-opacity inline-flex items-center gap-1.5 cursor-pointer"
          >
            <PlayCircle className="w-4 h-4" />
            <span>Práctica Libre (sin sesión)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
