import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer, FileDown, FileText, X, CheckSquare, Square } from 'lucide-react';
import { Question, Teacher } from '../../types';
import { formatGradeLevelName } from '../../utils/chileanGrades';
import { MathVisuals } from '../QuizTaker/MathVisuals';
import { MathText } from '../MathText';
import {
  MATECLIC_LOGO_PATH,
  PrintableQuizMeta,
} from '../../utils/quizExport';

interface PrintableQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  oaCode: string;
  gradeLevel: string;
  courseSection?: string;
  timeLimitMinutes?: number;
  code?: string;
  questions: Question[];
  teacher?: Teacher;
  academicYear?: number;
}

export const PrintableQuizModal: React.FC<PrintableQuizModalProps> = ({
  isOpen,
  onClose,
  title,
  oaCode,
  gradeLevel,
  courseSection,
  timeLimitMinutes,
  code,
  questions,
  teacher,
  academicYear,
}) => {
  const [includeAnswerKey, setIncludeAnswerKey] = useState<boolean>(true);
  const [exportingType, setExportingType] = useState<'pdf' | 'word' | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const previewSheetRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    document.body.classList.add('tq-printing-quiz');
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.body.classList.remove('tq-printing-quiz');
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  const meta: PrintableQuizMeta = useMemo(
    () => ({
      title: title || `Evaluación ${oaCode}`,
      oaCode,
      gradeLabel: formatGradeLevelName(gradeLevel),
      courseSection,
      schoolName: teacher?.schoolName || 'Establecimiento Educacional',
      rbd: teacher?.rbd || '-',
      commune: teacher?.commune || 'Chile',
      academicYear: academicYear || new Date().getFullYear(),
      teacherName: teacher?.name || 'Docente',
      timeLimitMinutes,
      code,
    }),
    [title, oaCode, gradeLevel, courseSection, teacher, academicYear, timeLimitMinutes, code]
  );

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    setExportError(null);
    setExportingType('pdf');
    try {
      const { exportQuizToPdf } = await import('../../utils/quizExport');
      await exportQuizToPdf(meta, questions, includeAnswerKey, previewSheetRef.current);
    } catch (err) {
      console.error('Error exporting PDF:', err);
      setExportError('No se pudo generar el PDF. Intenta usar Imprimir -> Guardar como PDF.');
    } finally {
      setExportingType(null);
    }
  };

  const handleDownloadWord = async () => {
    setExportError(null);
    setExportingType('word');
    try {
      const { exportQuizToWord } = await import('../../utils/quizExport');
      await exportQuizToWord(meta, questions, includeAnswerKey, previewSheetRef.current);
    } catch (err) {
      console.error('Error exporting Word:', err);
      setExportError('No se pudo generar el archivo Word (.docx).');
    } finally {
      setExportingType(null);
    }
  };

  const schoolDisplay =
    meta.schoolName && meta.schoolName !== 'Mi Establecimiento'
      ? meta.schoolName
      : 'Establecimiento Educacional';
  const rbdDisplay = meta.rbd && meta.rbd !== '-' ? meta.rbd : '-';
  const communeDisplay = meta.commune && meta.commune !== 'Chile' ? meta.commune : 'Chile';

  const renderPrintableSheet = (withRef: boolean) => (
    <div
      ref={withRef ? previewSheetRef : undefined}
      className="bg-white text-slate-900 p-6 sm:p-8 rounded-xl border border-slate-300 shadow-lg print:border-none print:shadow-none print:p-0 print:rounded-none max-w-4xl mx-auto font-sans"
    >
      {/* Official Membrete (mirrors ParentReportView without <header> tag so print CSS keeps it visible) */}
      <div className="border-b-2 border-slate-800 pb-4 mb-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <span className="text-[11px] uppercase tracking-widest text-slate-500 block font-semibold">
              República de Chile · Ministerio de Educación
            </span>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 uppercase">
              {schoolDisplay}
            </h2>
            <div className="text-xs text-slate-600 flex flex-wrap gap-x-3 gap-y-0.5">
              <span>RBD: {rbdDisplay}</span>
              <span>·</span>
              <span>Comuna / Territorio: {communeDisplay}</span>
              <span>·</span>
              <span>Año Escolar: {meta.academicYear}</span>
            </div>
          </div>

          <div className="w-16 h-16 shrink-0 rounded-2xl border border-slate-300 bg-white p-1 flex items-center justify-center overflow-hidden">
            <img
              src={MATECLIC_LOGO_PATH}
              alt="Logo MateClic"
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-200 text-center">
          <h3 className="text-base sm:text-lg font-bold uppercase tracking-wide text-slate-900">
            {meta.title}
          </h3>
          <span className="text-xs text-slate-500 block mt-0.5">
            MateClic Escolar · Currículum Nacional MINEDUC · {meta.gradeLabel} · {meta.oaCode}
            {meta.timeLimitMinutes && meta.timeLimitMinutes > 0
              ? ` · Tiempo sugerido: ${meta.timeLimitMinutes} min`
              : ''}
          </span>
        </div>
      </div>

      {/* Student Identification Box */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-x-4 gap-y-2.5 p-3.5 bg-slate-50 border border-slate-300 rounded-lg text-xs mb-5">
        <div className="sm:col-span-8 flex items-end gap-2">
          <span className="font-bold text-slate-700 shrink-0">Nombre:</span>
          <span className="flex-1 border-b border-slate-400 h-4" />
        </div>
        <div className="sm:col-span-4 flex items-end gap-2">
          <span className="font-bold text-slate-700 shrink-0">Curso:</span>
          <span className="font-semibold text-slate-900 border-b border-slate-400 flex-1 pb-0.5">
            {meta.courseSection || meta.gradeLabel}
          </span>
        </div>
        <div className="sm:col-span-4 flex items-end gap-2">
          <span className="font-bold text-slate-700 shrink-0">Fecha:</span>
          <span className="flex-1 border-b border-slate-400 text-slate-400 text-center pb-0.5">
            / &nbsp;&nbsp;&nbsp;&nbsp; /
          </span>
        </div>
        <div className="sm:col-span-4 flex items-end gap-2">
          <span className="font-bold text-slate-700 shrink-0">Docente:</span>
          <span className="font-medium text-slate-800 truncate">
            Prof. {meta.teacherName}
          </span>
        </div>
        <div className="sm:col-span-4 flex items-end gap-3 justify-end">
          <span className="font-bold text-slate-700">
            Puntaje: ___ / {questions.length}
          </span>
          <span className="font-bold text-slate-700">Nota: ______</span>
        </div>
      </div>

      <p className="text-xs italic text-slate-600 mb-5">
        Instrucciones: Lee atentamente cada pregunta, realiza tus cálculos y encierra la alternativa correcta o escribe tu respuesta en el espacio indicado.
      </p>

      {/* Questions List */}
      <div className="space-y-5">
        {questions.map((q, idx) => (
          <div
            key={`${q.id}-${idx}`}
            className="pb-4 border-b border-slate-200 last:border-b-0 break-inside-avoid"
          >
            <div className="flex items-start gap-2.5">
              <span className="font-mono font-bold text-sm text-slate-900 shrink-0 pt-0.5 tabular-nums">
                {idx + 1}.
              </span>
              <div className="flex-1 min-w-0 space-y-2.5">
                <p className="text-sm font-semibold text-slate-900 leading-snug">
                  <MathText text={q.prompt} />
                </p>

                {q.context && (
                  <div className="inline-block px-3 py-1.5 bg-indigo-50 border border-indigo-200 rounded-lg font-mono text-sm font-bold text-indigo-900">
                    <MathText text={q.context} />
                  </div>
                )}

                {q.visualType && q.visualType !== 'none' && (
                  <div data-quiz-visual-idx={withRef ? idx : undefined} className="py-1">
                    <MathVisuals
                      visualType={q.visualType}
                      visualData={q.visualData}
                      printMode={true}
                    />
                  </div>
                )}

                {q.questionType === 'multiple_choice' && q.options && q.options.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 pl-1 pt-1">
                    {q.options.map((opt, oIdx) => {
                      const letter = String.fromCharCode(65 + oIdx);
                      return (
                        <div key={oIdx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-800">
                          <span className="font-mono font-bold text-slate-900 shrink-0">
                            {letter})
                          </span>
                          <span><MathText text={opt} /></span>
                        </div>
                      );
                    })}
                  </div>
                ) : q.questionType === 'numeric' ? (
                  <div className="pt-2 pl-1 text-xs sm:text-sm text-slate-700 font-medium">
                    Respuesta: ________________________________________
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Optional Answer Key Page */}
      {includeAnswerKey && (
        <div className="mt-8 pt-6 border-t-2 border-slate-800 break-before-page">
          <div className="text-center mb-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Pauta de Corrección Docente
            </h4>
            <span className="text-xs text-slate-500">
              {meta.title} · {meta.oaCode} · {meta.gradeLabel}
            </span>
          </div>

          <table className="w-full text-xs border-collapse border border-slate-300">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 px-2 py-1.5 text-center w-10">N°</th>
                <th className="border border-slate-300 px-2.5 py-1.5 text-left w-48">
                  Respuesta Correcta
                </th>
                <th className="border border-slate-300 px-2.5 py-1.5 text-left">
                  Explicación Pedagógica
                </th>
              </tr>
            </thead>
            <tbody>
              {questions.map((q, idx) => {
                const optIdx =
                  q.questionType === 'multiple_choice' && q.options
                    ? q.options.findIndex(o => o === q.correctAnswer)
                    : -1;
                const ansText =
                  optIdx >= 0
                    ? `${String.fromCharCode(65 + optIdx)}) ${q.correctAnswer}`
                    : q.correctAnswer;
                return (
                  <tr key={idx} className="break-inside-avoid">
                    <td className="border border-slate-300 px-2 py-1.5 text-center font-mono font-bold">
                      {idx + 1}
                    </td>
                    <td className="border border-slate-300 px-2.5 py-1.5 font-mono font-bold text-emerald-800">
                      <MathText text={ansText} />
                    </td>
                    <td className="border border-slate-300 px-2.5 py-1.5 text-slate-700">
                      <MathText text={q.explanation} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Interactive Modal Preview */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-2xs p-2 sm:p-4 print:hidden"
        onClick={onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Imprimir o descargar evaluación"
          className="tq-card border tq-border rounded-2xl shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          {/* Modal Toolbar */}
          <div className="px-4 sm:px-5 py-3 border-b tq-border flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold tq-text truncate">
                Imprimir / Descargar Evaluación MateClic
              </h3>
              <p className="text-[11px] tq-text-muted truncate">
                Membrete oficial con datos de tu establecimiento · {questions.length} preguntas
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIncludeAnswerKey(prev => !prev)}
                className="px-2.5 py-1.5 rounded-lg border tq-border tq-subtle text-xs font-semibold tq-text-2 flex items-center gap-1.5 hover:border-[var(--tq-border-strong)] cursor-pointer"
              >
                {includeAnswerKey ? (
                  <CheckSquare className="w-3.5 h-3.5 tq-text-accent" />
                ) : (
                  <Square className="w-3.5 h-3.5 tq-text-muted" />
                )}
                <span>Incluir pauta de respuestas</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="px-3 py-1.5 tq-subtle border tq-border hover:border-[var(--tq-border-strong)] tq-text text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Imprimir</span>
              </button>

              <button
                type="button"
                disabled={exportingType !== null}
                onClick={handleDownloadPdf}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>{exportingType === 'pdf' ? 'Generando PDF...' : 'Descargar PDF'}</span>
              </button>

              <button
                type="button"
                disabled={exportingType !== null}
                onClick={handleDownloadWord}
                className="px-3 py-1.5 tq-btn-primary disabled:opacity-50 text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{exportingType === 'word' ? 'Generando Word...' : 'Descargar Word (.docx)'}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full tq-muted hover:opacity-80 tq-text-muted flex items-center justify-center cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {exportError && (
            <div className="px-4 py-2 bg-rose-50 text-rose-800 border-b border-rose-200 text-xs font-semibold text-center">
              {exportError}
            </div>
          )}

          {/* Scrollable Sheet Preview */}
          <div className="flex-1 overflow-y-auto bg-slate-200/70 dark:bg-slate-900/60 p-3 sm:p-6">
            {renderPrintableSheet(true)}
          </div>
        </div>
      </div>

      {/* Dedicated Print-Only Portal mounted under document.body */}
      {createPortal(
        <div className="hidden print:block bg-white text-slate-900 p-0 m-0">
          {renderPrintableSheet(false)}
        </div>,
        document.body
      )}
    </>
  );
};
