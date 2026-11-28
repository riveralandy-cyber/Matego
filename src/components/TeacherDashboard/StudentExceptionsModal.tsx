import React, { useState, useEffect, useMemo } from 'react';
import { Student } from '../../types';
import { Search, Users, UserCheck, UserX, RotateCcw } from 'lucide-react';

export type ExceptionMode = 'exempt' | 'only_selected';

interface StudentExceptionsModalProps {
  isOpen: boolean;
  courseSection: string;
  quizTitle?: string;
  students: Student[];
  initialTargetStudentIds?: string[];
  initialExemptStudentIds?: string[];
  onClose: () => void;
  onSave: (targetStudentIds: string[], exemptStudentIds: string[]) => void;
}

export const StudentExceptionsModal: React.FC<StudentExceptionsModalProps> = ({
  isOpen,
  courseSection,
  quizTitle,
  students,
  initialTargetStudentIds = [],
  initialExemptStudentIds = [],
  onClose,
  onSave,
}) => {
  const [mode, setMode] = useState<ExceptionMode>('exempt');
  const [exemptDraft, setExemptDraft] = useState<string[]>([]);
  const [onlySelectedDraft, setOnlySelectedDraft] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialTargetStudentIds.length > 0) {
      setMode('only_selected');
      setOnlySelectedDraft([...initialTargetStudentIds]);
      setExemptDraft([]);
    } else {
      setMode('exempt');
      setExemptDraft([...initialExemptStudentIds]);
      setOnlySelectedDraft([]);
    }
    setSearchQuery('');
  }, [isOpen, initialTargetStudentIds, initialExemptStudentIds]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const sortedStudents = useMemo(
    () =>
      [...students].sort((a, b) =>
        a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
      ),
    [students]
  );

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sortedStudents;
    return sortedStudents.filter(
      s =>
        s.name.toLowerCase().includes(q) ||
        s.accessCode.toLowerCase().includes(q)
    );
  }, [sortedStudents, searchQuery]);

  if (!isOpen) return null;

  const activeCheckedIds = mode === 'exempt' ? exemptDraft : onlySelectedDraft;
  const setActiveCheckedIds = mode === 'exempt' ? setExemptDraft : setOnlySelectedDraft;

  const filteredIds = filteredStudents.map(s => s.id);
  const allFilteredChecked =
    filteredIds.length > 0 && filteredIds.every(id => activeCheckedIds.includes(id));

  const toggleStudent = (studentId: string) => {
    setActiveCheckedIds(prev => {
      if (prev.includes(studentId)) {
        return prev.filter(id => id !== studentId);
      }
      if (prev.length >= 80) return prev;
      return [...prev, studentId];
    });
  };

  const handleToggleAll = () => {
    if (allFilteredChecked) {
      const filteredSet = new Set(filteredIds);
      setActiveCheckedIds(prev => prev.filter(id => !filteredSet.has(id)));
    } else {
      setActiveCheckedIds(prev =>
        Array.from(new Set([...prev, ...filteredIds])).slice(0, 80)
      );
    }
  };

  const handleResetWholeCourse = () => {
    setMode('exempt');
    setExemptDraft([]);
    setOnlySelectedDraft([]);
  };

  const assignedCount =
    mode === 'exempt'
      ? Math.max(0, sortedStudents.length - exemptDraft.length)
      : onlySelectedDraft.length;

  const canSave =
    mode === 'exempt' || (mode === 'only_selected' && onlySelectedDraft.length > 0);

  const handleConfirmSave = () => {
    if (!canSave) return;
    if (mode === 'only_selected') {
      onSave(onlySelectedDraft.slice(0, 80), []);
    } else {
      onSave([], exemptDraft.slice(0, 80));
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-4 backdrop-blur-2xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="exceptions-modal-title"
        className="tq-card border tq-border rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header Bar adapted to active color palette */}
        <div className="bg-[var(--tq-accent)] text-[var(--tq-accent-ink)] px-5 py-3.5 flex items-center justify-between gap-3 shrink-0 border-b border-black/10">
          <div className="min-w-0">
            <h3 id="exceptions-modal-title" className="text-lg font-bold leading-tight">
              Exento / Excepciones
            </h3>
            <p className="text-[11px] opacity-85 truncate mt-0.5">
              {courseSection}
              {quizTitle ? ` · ${quizTitle}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-current/35 bg-black/10 hover:bg-black/20 text-[var(--tq-accent-ink)] text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={!canSave}
              onClick={handleConfirmSave}
              className="px-4 py-1.5 rounded-lg bg-[var(--tq-card-bg)] hover:opacity-90 tq-text-accent text-xs font-bold shadow-xs transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Guardar
            </button>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="px-5 py-2.5 border-b tq-border tq-subtle grid grid-cols-1 sm:grid-cols-2 gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMode('exempt')}
            className={`px-3 py-2 rounded-xl border text-left transition-all flex items-start gap-2 cursor-pointer ${
              mode === 'exempt'
                ? 'tq-card border-[var(--tq-accent)] ring-1 ring-[var(--tq-accent)]/30 shadow-2xs'
                : 'border-transparent hover:bg-[var(--tq-card-bg)]/60 opacity-80'
            }`}
          >
            <UserX className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="text-xs font-bold tq-text">Marcar exentos (estilo ThatQuiz)</div>
              <div className="text-[11px] tq-text-muted leading-tight">
                Todos rinden salvo quienes marques como exentos.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMode('only_selected')}
            className={`px-3 py-2 rounded-xl border text-left transition-all flex items-start gap-2 cursor-pointer ${
              mode === 'only_selected'
                ? 'tq-card border-[var(--tq-accent)] ring-1 ring-[var(--tq-accent)]/30 shadow-2xs'
                : 'border-transparent hover:bg-[var(--tq-card-bg)]/60 opacity-80'
            }`}
          >
            <UserCheck className="w-4 h-4 tq-text-accent shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="text-xs font-bold tq-text">Solo estudiantes específicos</div>
              <div className="text-[11px] tq-text-muted leading-tight">
                Únicamente los marcados recibirán esta evaluación.
              </div>
            </div>
          </button>
        </div>

        {/* "Recoger todo" + Search + Live Counter Bar */}
        <div className="px-5 py-2.5 border-b tq-border flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={allFilteredChecked}
              disabled={filteredStudents.length === 0}
              onChange={handleToggleAll}
              className="w-4 h-4 rounded accent-[var(--tq-accent)] cursor-pointer disabled:opacity-40"
            />
            <span className="text-xs sm:text-sm font-bold tq-text">
              {mode === 'exempt' ? 'Recoger todo' : 'Seleccionar todo'}
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-2.5">
            {sortedStudents.length > 8 && (
              <div className="relative">
                <Search className="w-3.5 h-3.5 tq-text-muted absolute left-2.5 top-2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Buscar alumno..."
                  className="w-44 tq-input border rounded-lg pl-8 pr-2.5 py-1 text-xs focus:outline-hidden"
                />
              </div>
            )}

            <span className="text-xs font-bold tq-text-accent tabular-nums flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              <span>
                Rinden: {assignedCount} de {sortedStudents.length}
              </span>
            </span>
          </div>
        </div>

        {/* 2-Column Alphabetical Student Checklist */}
        <div className="px-5 py-3 overflow-y-auto flex-1 min-h-[220px]">
          {sortedStudents.length === 0 ? (
            <div className="py-10 text-center text-xs tq-text-muted space-y-1">
              <Users className="w-8 h-8 mx-auto opacity-40 mb-2" />
              <p className="font-semibold tq-text">
                No hay estudiantes cargados en {courseSection}.
              </p>
              <p>
                Agrega estudiantes en <strong>Cursos y Estudiantes</strong> para configurar excepciones individuales.
              </p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="py-8 text-center text-xs tq-text-muted">
              No se encontraron estudiantes con «{searchQuery}».
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-0.5">
              {filteredStudents.map(student => {
                const checked = activeCheckedIds.includes(student.id);
                return (
                  <label
                    key={student.id}
                    className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-colors ${
                      checked
                        ? mode === 'exempt'
                          ? 'bg-amber-50/80 dark:bg-amber-950/40'
                          : 'bg-[var(--tq-accent-soft)]/60'
                        : 'hover:bg-[var(--tq-tint-bg)]/50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleStudent(student.id)}
                        className="w-4 h-4 rounded accent-[var(--tq-accent)] cursor-pointer shrink-0"
                      />
                      <span
                        className={`text-xs sm:text-[13px] font-medium uppercase tracking-tight truncate ${
                          checked && mode === 'exempt'
                            ? 'line-through text-amber-800 dark:text-amber-300'
                            : 'tq-text'
                        }`}
                      >
                        {student.name}
                      </span>
                    </span>

                    {checked && (
                      <span
                        className={`text-[10px] font-bold shrink-0 ${
                          mode === 'exempt'
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'tq-text-accent'
                        }`}
                      >
                        {mode === 'exempt' ? 'Exento' : 'Rinde'}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Helper Bar */}
        <div className="px-5 py-2.5 border-t tq-border tq-subtle flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0">
          <span className="tq-text-muted">
            {mode === 'only_selected' && onlySelectedDraft.length === 0
              ? 'Marca al menos 1 estudiante para guardar, o vuelve a Todo el curso.'
              : mode === 'exempt' && exemptDraft.length === 0
              ? 'Sin excepciones: todos los estudiantes del curso rendirán la evaluación.'
              : mode === 'exempt'
              ? `${exemptDraft.length} estudiante(s) exento(s) no verán esta prueba.`
              : `Solo ${onlySelectedDraft.length} estudiante(s) seleccionado(s) verán esta prueba.`}
          </span>

          {(exemptDraft.length > 0 || onlySelectedDraft.length > 0 || mode === 'only_selected') && (
            <button
              type="button"
              onClick={handleResetWholeCourse}
              className="text-[11px] font-bold tq-text-accent hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Todo el curso (sin excepciones)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
