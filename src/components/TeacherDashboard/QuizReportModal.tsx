import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart2,
  FileText,
  Download,
  Printer,
  Copy,
  Check,
  X,
  Clock,
  Users,
  AlertTriangle,
  CheckCircle2,
  ArrowUpDown,
} from 'lucide-react';
import { QuizAssignment, QuizAttempt, Student } from '../../types';
import { formatGrade, formatGradeLevelName, formatAxisName } from '../../utils/chileanGrades';
import { getAssignedStudentsForQuiz } from '../../utils/quizExceptions';
import {
  MINEDUC_SKILL_META,
  MineducSkill,
  getQuestionMineducSkill,
} from '../../utils/mineducSkills';
import { getChileanGradeDescriptor } from './EvaluationDetailModal';
import { MathText } from '../MathText';

export interface MatrixQuizReportTarget {
  id: string;
  title: string;
  dateStr: string;
  shortDate: string;
  assignment?: QuizAssignment;
  isDeleted?: boolean;
}

interface QuizReportModalProps {
  quiz: MatrixQuizReportTarget | null;
  courseSection: string;
  students: Student[];
  attempts: QuizAttempt[];
  onClose: () => void;
  onOpenAttemptDetail: (attemptId: string) => void;
}

type ReportTab = 'reportaje' | 'estadisticas';
type SortField = 'nombre' | 'porcentaje' | 'reloj';

function formatDurationClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function splitStudentName(fullName: string): { apellido: string; nombre: string; displayUpper: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 3) {
    const nombre = parts.slice(0, 2).join(' ');
    const apellido = parts.slice(2).join(' ');
    return {
      apellido,
      nombre,
      displayUpper: `${apellido.toUpperCase()}, ${nombre.toUpperCase()}`,
    };
  }
  if (parts.length === 2) {
    return {
      apellido: parts[1],
      nombre: parts[0],
      displayUpper: `${parts[1].toUpperCase()}, ${parts[0].toUpperCase()}`,
    };
  }
  return {
    apellido: '',
    nombre: parts[0] || fullName,
    displayUpper: (parts[0] || fullName).toUpperCase(),
  };
}

export const QuizReportModal: React.FC<QuizReportModalProps> = ({
  quiz,
  courseSection,
  students,
  attempts,
  onClose,
  onOpenAttemptDetail,
}) => {
  const [activeTab, setActiveTab] = useState<ReportTab>('reportaje');
  const [sortBy, setSortBy] = useState<SortField>('nombre');
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  useEffect(() => {
    if (!quiz) return;
    setActiveTab('reportaje');
    setSortBy('nombre');
    setSortAsc(true);
    setCopiedSummary(false);
  }, [quiz?.id]);

  useEffect(() => {
    if (!quiz) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [quiz, onClose]);

  const quizAttempts = useMemo(() => {
    if (!quiz) return [];
    // Latest attempt per student (matching matrix cell grade)
    const map = new Map<string, QuizAttempt>();
    const matching = attempts.filter(a => a.quizId === quiz.id);
    [...matching].reverse().forEach(att => {
      if (!map.has(att.studentId)) {
        map.set(att.studentId, att);
      }
    });
    return Array.from(map.values());
  }, [quiz, attempts]);

  const reportRows = useMemo(() => {
    const studentById = new Map(students.map(s => [s.id, s]));

    const rows = quizAttempts.map(att => {
      const studentObj = studentById.get(att.studentId);
      const rawName = studentObj?.name || att.studentName || 'Estudiante';
      const parsedName = splitStudentName(rawName);
      const totalQ = Math.max(1, att.totalQuestions || att.answers.length || 1);
      const hasRecordedAnswers = att.answers && att.answers.length > 0;
      const answeredCount = hasRecordedAnswers
        ? att.answers.filter(a => a.studentAnswer.trim() !== '').length
        : totalQ;
      const skippedCount = hasRecordedAnswers
        ? Math.max(0, att.answers.length - answeredCount)
        : 0;
      const wrongItems = (att.answers || [])
        .map((ans, idx) => ({ ans, number: idx + 1 }))
        .filter(({ ans }) => !ans.isCorrect && ans.studentAnswer.trim() !== '');
      const skippedItems = (att.answers || [])
        .map((ans, idx) => ({ ans, number: idx + 1 }))
        .filter(({ ans }) => ans.studentAnswer.trim() === '');
      const wrongCount = hasRecordedAnswers
        ? wrongItems.length
        : Math.max(0, totalQ - att.score);
      const avgSeconds = Number((att.durationSeconds / totalQ).toFixed(2));
      const descriptor = getChileanGradeDescriptor(att.chileanGrade);

      return {
        attempt: att,
        displayUpper: parsedName.displayUpper,
        apellido: parsedName.apellido,
        nombre: parsedName.nombre,
        totalQ,
        answeredCount,
        skippedCount,
        wrongCount,
        wrongItems,
        skippedItems,
        avgSeconds,
        descriptor,
      };
    });

    rows.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'nombre') {
        cmp = a.displayUpper.localeCompare(b.displayUpper, 'es', { sensitivity: 'base' });
      } else if (sortBy === 'porcentaje') {
        cmp = a.attempt.percentage - b.attempt.percentage;
        if (cmp === 0) cmp = a.attempt.chileanGrade - b.attempt.chileanGrade;
      } else if (sortBy === 'reloj') {
        cmp = a.attempt.durationSeconds - b.attempt.durationSeconds;
      }
      return sortAsc ? cmp : -cmp;
    });

    return rows;
  }, [quizAttempts, students, sortBy, sortAsc]);

  const pendingStudents = useMemo(() => {
    if (!quiz) return [];
    const submittedIds = new Set(quizAttempts.map(a => a.studentId));
    const expectedStudents = quiz.assignment
      ? getAssignedStudentsForQuiz(quiz.assignment, students)
      : students;
    return expectedStudents
      .filter(s => !submittedIds.has(s.id))
      .sort((a, b) =>
        splitStudentName(a.name).displayUpper.localeCompare(
          splitStudentName(b.name).displayUpper,
          'es',
          { sensitivity: 'base' }
        )
      );
  }, [quiz, quizAttempts, students]);

  const summaryStats = useMemo(() => {
    const count = reportRows.length;
    if (count === 0) {
      return {
        count: 0,
        avgPercentage: 0,
        avgGrade: 0,
        approvalCount: 0,
        approvalRate: 0,
        avgDurationSec: 0,
        avgSecPerQ: 0,
        minPct: 0,
        maxPct: 0,
        adecuado: 0,
        elemental: 0,
        insuficiente: 0,
      };
    }

    const sumPct = reportRows.reduce((acc, r) => acc + r.attempt.percentage, 0);
    const sumGrade = reportRows.reduce((acc, r) => acc + r.attempt.chileanGrade, 0);
    const sumDur = reportRows.reduce((acc, r) => acc + r.attempt.durationSeconds, 0);
    const sumSecQ = reportRows.reduce((acc, r) => acc + r.avgSeconds, 0);
    const approvalCount = reportRows.filter(r => r.attempt.chileanGrade >= 4.0).length;
    const pcts = reportRows.map(r => r.attempt.percentage);

    return {
      count,
      avgPercentage: Math.round(sumPct / count),
      avgGrade: Math.round((sumGrade / count) * 10) / 10,
      approvalCount,
      approvalRate: Math.round((approvalCount / count) * 100),
      avgDurationSec: Math.round(sumDur / count),
      avgSecPerQ: Number((sumSecQ / count).toFixed(1)),
      minPct: Math.min(...pcts),
      maxPct: Math.max(...pcts),
      adecuado: reportRows.filter(r => r.attempt.performanceLevel === 'Adecuado').length,
      elemental: reportRows.filter(r => r.attempt.performanceLevel === 'Elemental').length,
      insuficiente: reportRows.filter(r => r.attempt.performanceLevel === 'Insuficiente').length,
    };
  }, [reportRows]);

  const itemAnalysis = useMemo(() => {
    if (!quiz) return [];
    const questionSkillMap = new Map<string, MineducSkill>();
    quiz.assignment?.questions.forEach(q => {
      questionSkillMap.set(q.id, getQuestionMineducSkill(q, quiz.assignment?.axis));
    });

    interface ItemAgg {
      key: string;
      number: number;
      prompt: string;
      correctAnswer: string;
      skill?: MineducSkill;
      correct: number;
      wrong: number;
      skipped: number;
      totalTime: number;
      total: number;
    }

    const aggMap = new Map<string, ItemAgg>();

    reportRows.forEach(row => {
      row.attempt.answers.forEach((ans, idx) => {
        const key = ans.questionId || `idx_${idx}`;
        const existing = aggMap.get(key) || {
          key,
          number: idx + 1,
          prompt: ans.prompt,
          correctAnswer: ans.correctAnswer,
          skill:
            questionSkillMap.get(ans.questionId) ||
            (quiz.assignment?.questions[idx]
              ? getQuestionMineducSkill(quiz.assignment.questions[idx], quiz.assignment.axis)
              : undefined),
          correct: 0,
          wrong: 0,
          skipped: 0,
          totalTime: 0,
          total: 0,
        };
        existing.total += 1;
        existing.totalTime += ans.timeSpentSeconds || 0;
        if (ans.studentAnswer.trim() === '') {
          existing.skipped += 1;
        } else if (ans.isCorrect) {
          existing.correct += 1;
        } else {
          existing.wrong += 1;
        }
        aggMap.set(key, existing);
      });
    });

    return Array.from(aggMap.values())
      .map(item => ({
        ...item,
        accuracyPct: item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0,
        errorRatePct: item.total > 0 ? Math.round(((item.wrong + item.skipped) / item.total) * 100) : 0,
        avgTimeSec: item.total > 0 ? Math.round(item.totalTime / item.total) : 0,
      }))
      .sort((a, b) => b.errorRatePct - a.errorRatePct || a.number - b.number);
  }, [quiz, reportRows]);

  const skillBreakdown = useMemo(() => {
    const map = new Map<MineducSkill, { correct: number; total: number }>();
    itemAnalysis.forEach(item => {
      if (!item.skill) return;
      const cur = map.get(item.skill) || { correct: 0, total: 0 };
      cur.correct += item.correct;
      cur.total += item.total;
      map.set(item.skill, cur);
    });
    return Array.from(map.entries()).map(([skill, stats]) => ({
      skill,
      correct: stats.correct,
      total: stats.total,
      pct: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
    }));
  }, [itemAnalysis]);

  if (!quiz) return null;

  const handleSortClick = (field: SortField) => {
    if (sortBy === field) {
      setSortAsc(prev => !prev);
    } else {
      setSortBy(field);
      setSortAsc(field === 'nombre' || field === 'reloj');
    }
  };

  const handleDownloadCsv = () => {
    const headers = [
      'Apellido',
      'Nombre',
      'Fecha',
      'Porcentaje',
      'Nota',
      'Desempeño',
      'Cumplido',
      'Sin cumplir',
      'Reloj',
      'Segundos (promedio)',
      'Acertado',
      'Equivocado',
      'Puntos',
      'Respuestas equivocadas',
    ];

    const csvRows = reportRows.map(r => {
      const wrongStr = r.wrongItems
        .map(w => `${w.number}. ${w.ans.prompt} -> Resp: ${w.ans.studentAnswer} (Correcta: ${w.ans.correctAnswer})`)
        .join(' | ');
      return [
        `"${r.apellido.replace(/"/g, '""')}"`,
        `"${r.nombre.replace(/"/g, '""')}"`,
        `"${r.attempt.completedAt}"`,
        `${r.attempt.percentage}%`,
        formatGrade(r.attempt.chileanGrade),
        `"${r.descriptor.text}"`,
        r.answeredCount,
        r.skippedCount,
        formatDurationClock(r.attempt.durationSeconds),
        r.avgSeconds,
        r.attempt.score,
        r.wrongCount,
        `"${r.attempt.score}/${r.totalQ}"`,
        `"${wrongStr.replace(/"/g, '""')}"`,
      ].join(',');
    });

    const slug = quiz.title
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 40);
    const csv = '\uFEFF' + [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Reportaje_${slug || 'Evaluacion'}_${courseSection.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopySummary = async () => {
    const lines = [
      `Reportaje MateClic · ${quiz.title} (${courseSection})`,
      `Notas: ${summaryStats.count} | Promedio: ${summaryStats.avgPercentage}% (Nota ${formatGrade(summaryStats.avgGrade)}) | Aprobación: ${summaryStats.approvalRate}%`,
      '',
      ...reportRows.map(
        r =>
          `${r.displayUpper} — ${r.attempt.percentage}% | Nota ${formatGrade(r.attempt.chileanGrade)} (${r.descriptor.text}) | Puntos ${r.attempt.score}/${r.totalQ} | Tiempo ${formatDurationClock(r.attempt.durationSeconds)}`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      // Clipboard blocked in restricted context — ignore silently
    }
  };

  const quizCode = quiz.assignment?.code || quiz.id.slice(-6).toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-2 sm:p-4 backdrop-blur-2xs print:static print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quiz-report-modal-title"
        className="tq-card border tq-border rounded-2xl shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden print:max-h-none print:shadow-none print:border-0"
        onClick={e => e.stopPropagation()}
      >
        {/* Header Bar adapted to active MateClic palette */}
        <div className="bg-[var(--tq-accent)] text-[var(--tq-accent-ink)] px-5 py-3.5 flex items-center justify-between gap-3 shrink-0 border-b border-black/10">
          <div className="min-w-0">
            <h3 id="quiz-report-modal-title" className="text-lg font-bold leading-tight truncate">
              Reportaje · {quiz.title}
            </h3>
            <p className="text-[11px] opacity-85 truncate mt-0.5">
              {courseSection}
              {quiz.assignment?.code ? ` · [${quiz.assignment.code}]` : ''}
              {quiz.assignment?.oaCode ? ` · ${quiz.assignment.oaCode}` : ''}
              {quiz.assignment?.gradeLevel ? ` · ${formatGradeLevelName(quiz.assignment.gradeLevel)}` : ''}
              {quiz.assignment?.axis ? ` · ${formatAxisName(quiz.assignment.axis)}` : ''}
              {quiz.shortDate ? ` · ${quiz.shortDate}` : ''}
              {quiz.isDeleted ? ' · Evaluación eliminada' : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-current/35 bg-black/10 hover:bg-black/20 text-[var(--tq-accent-ink)] text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer print:hidden"
          >
            <X className="w-3.5 h-3.5" />
            <span>Cerrar</span>
          </button>
        </div>

        {/* Action Toolbar (ThatQuiz Reportaje style adapted to MateClic) */}
        <div className="px-5 py-2.5 border-b tq-border tq-card flex flex-wrap items-center justify-between gap-2 shrink-0 print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('reportaje')}
              className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'reportaje'
                  ? 'tq-btn-primary border-[var(--tq-accent)] shadow-2xs'
                  : 'tq-subtle tq-border tq-text-accent hover:bg-[var(--tq-tint-bg)]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Reportaje</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('estadisticas')}
              className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'estadisticas'
                  ? 'tq-btn-primary border-[var(--tq-accent)] shadow-2xs'
                  : 'tq-subtle tq-border tq-text-accent hover:bg-[var(--tq-tint-bg)]'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span>Estadísticas</span>
            </button>

            <button
              type="button"
              onClick={handleCopySummary}
              disabled={reportRows.length === 0}
              className="px-3.5 py-1.5 rounded-xl border tq-border tq-subtle hover:bg-[var(--tq-tint-bg)] tq-text-accent text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              title="Copiar resumen de notas para compartir por correo o mensajería"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Resumen copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar resumen</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-xl border tq-border tq-subtle hover:bg-[var(--tq-tint-bg)] tq-text-accent text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={reportRows.length === 0}
              className="px-3.5 py-1.5 rounded-xl border tq-border tq-subtle hover:bg-[var(--tq-tint-bg)] tq-text-accent text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar CSV</span>
            </button>
          </div>
        </div>

        {/* Sort & Live Summary Strip */}
        <div className="px-5 py-2.5 border-b tq-border tq-subtle flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          {activeTab === 'reportaje' ? (
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <span className="font-bold tq-text-2 flex items-center gap-1">
                <ArrowUpDown className="w-3.5 h-3.5 tq-text-muted" />
                <span>Ordenar :</span>
              </span>
              <div className="inline-flex rounded-xl border tq-border overflow-hidden tq-card">
                {(
                  [
                    { id: 'nombre', label: 'Nombre' },
                    { id: 'porcentaje', label: 'Porcentaje' },
                    { id: 'reloj', label: 'Reloj' },
                  ] as Array<{ id: SortField; label: string }>
                ).map((opt, idx) => {
                  const isActive = sortBy === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSortClick(opt.id)}
                      className={`px-3 py-1 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        idx > 0 ? 'border-l tq-border' : ''
                      } ${
                        isActive
                          ? 'tq-btn-primary'
                          : 'tq-text-accent hover:bg-[var(--tq-tint-bg)]'
                      }`}
                    >
                      {opt.label}
                      {isActive ? (sortAsc ? ' ↑' : ' ↓') : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="font-bold tq-text-2">
              Resumen estadístico e ítems de la evaluación
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums">
            <span>
              <span className="tq-text-muted font-semibold">Notas :</span>{' '}
              <strong className="tq-text font-black">{summaryStats.count}</strong>
            </span>
            <span>
              <span className="tq-text-muted font-semibold">Promedio :</span>{' '}
              <strong className="tq-text font-black">
                {summaryStats.count > 0 ? `${summaryStats.avgPercentage}%` : '—'}
              </strong>
              {summaryStats.count > 0 && (
                <span className="ml-1.5 tq-text-accent font-bold">
                  (Nota {formatGrade(summaryStats.avgGrade)})
                </span>
              )}
            </span>
            {summaryStats.count > 0 && (
              <span>
                <span className="tq-text-muted font-semibold">Aprobación :</span>{' '}
                <strong className="text-emerald-700 dark:text-emerald-300 font-black">
                  {summaryStats.approvalRate}%
                </strong>
              </span>
            )}
            {pendingStudents.length > 0 && (
              <span>
                <span className="tq-text-muted font-semibold">Pendientes :</span>{' '}
                <strong className="text-amber-700 dark:text-amber-300 font-black">
                  {pendingStudents.length}
                </strong>
              </span>
            )}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto flex-1 min-h-[260px] print:overflow-visible">
          {reportRows.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Users className="w-10 h-10 mx-auto tq-text-muted opacity-40" />
              <p className="text-sm font-bold tq-text">
                Aún no hay notas registradas para esta evaluación
              </p>
              <p className="text-xs tq-text-muted max-w-md mx-auto">
                Cuando tus estudiantes respondan «{quiz.title}», aquí verás el reportaje completo por alumno, tiempos, respuestas equivocadas y estadísticas del curso.
              </p>
            </div>
          ) : activeTab === 'reportaje' ? (
            <div className="divide-y divide-[var(--tq-border)]">
              {reportRows.map(row => {
                const att = row.attempt;
                const gradeColorClass =
                  att.chileanGrade >= 6.0
                    ? 'text-indigo-700 dark:text-cyan-300'
                    : att.chileanGrade >= 4.0
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-rose-600 dark:text-rose-400';

                return (
                  <div
                    key={att.id}
                    className="px-5 py-4 hover:bg-[var(--tq-subtle-bg)]/70 transition-colors space-y-1.5"
                  >
                    {/* Line 1: APELLIDO, NOMBRE · Timestamp · Quiz Link */}
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="text-sm font-extrabold tracking-tight tq-text uppercase">
                        {row.displayUpper}
                      </span>
                      <span className="text-xs font-mono tabular-nums tq-text-muted">
                        {att.completedAt}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenAttemptDetail(att.id)}
                        className="text-xs tq-text-accent hover:underline font-medium cursor-pointer text-left"
                        title="Abrir detalle completo e historial de esta entrega"
                      >
                        {att.quizTitle} [{quizCode}]
                      </button>
                    </div>

                    {/* Line 2: Porcentaje · Nota (Descriptor) */}
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-xs sm:text-[13px] tabular-nums">
                      <span>
                        <span className="tq-text-muted font-medium">Porcentaje :</span>{' '}
                        <strong className="font-mono font-bold tq-text">{att.percentage}%</strong>
                      </span>
                      <span>
                        <span className="tq-text-muted font-medium">Nota :</span>{' '}
                        <strong className={`font-mono font-black ${gradeColorClass}`}>
                          {formatGrade(att.chileanGrade)}
                        </strong>{' '}
                        <strong className="tq-text font-bold">({row.descriptor.text})</strong>
                      </span>
                    </div>

                    {/* Line 3: Cumplido · Sin cumplir · Reloj · Segundos (promedio) · Acertado · Equivocado · Puntos */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tq-text-2 tabular-nums">
                      <span>
                        <span className="tq-text-muted">Cumplido :</span>{' '}
                        <strong className="font-mono font-semibold tq-text">{row.answeredCount}</strong>
                      </span>
                      <span>
                        <span className="tq-text-muted">Sin cumplir :</span>{' '}
                        <strong className="font-mono font-semibold tq-text">{row.skippedCount}</strong>
                      </span>
                      <span>
                        <span className="tq-text-muted">Reloj :</span>{' '}
                        <strong className="font-mono font-semibold tq-text">
                          {formatDurationClock(att.durationSeconds)}
                        </strong>
                      </span>
                      <span>
                        <span className="tq-text-muted">Segundos (promedio) :</span>{' '}
                        <strong className="font-mono font-semibold tq-text">{row.avgSeconds}</strong>
                      </span>
                      <span>
                        <span className="tq-text-muted">Acertado :</span>{' '}
                        <strong className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                          {att.score}
                        </strong>
                      </span>
                      <span>
                        <span className="tq-text-muted">Equivocado :</span>{' '}
                        <strong
                          className={`font-mono font-bold ${
                            row.wrongCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'tq-text'
                          }`}
                        >
                          {row.wrongCount}
                        </strong>
                      </span>
                      <span>
                        <span className="tq-text-muted">Puntos :</span>{' '}
                        <strong className="font-mono font-bold tq-text">
                          {att.score}/{row.totalQ}
                        </strong>
                      </span>
                    </div>

                    {/* Line 4: Wrong Answers Box (only when there are errors/skipped) */}
                    {(row.wrongItems.length > 0 || row.skippedItems.length > 0) && (
                      <div className="mt-2 p-3 rounded-xl tq-subtle border tq-border space-y-2">
                        {row.wrongItems.length > 0 && (
                          <div>
                            <p className="text-[11px] font-bold tq-text-muted mb-1.5">
                              Respuestas equivocadas :
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-2 text-xs">
                              {row.wrongItems.map(({ ans, number }) => (
                                <div key={ans.questionId || number} className="leading-snug">
                                  <span className="font-mono font-bold text-rose-700 dark:text-rose-300 mr-1">
                                    {number}.
                                  </span>
                                  <span className="tq-text-2">P) <MathText text={ans.prompt} /></span>{' '}
                                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                                    R) <MathText text={ans.correctAnswer} />
                                  </span>{' '}
                                  <span className="font-mono font-semibold text-rose-600 dark:text-rose-400">
                                    (<MathText text={ans.studentAnswer} />)
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {row.skippedItems.length > 0 && (
                          <div>
                            <p className="text-[11px] font-bold text-amber-700 dark:text-amber-300 mb-1">
                              Sin responder :
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-1.5 text-xs">
                              {row.skippedItems.map(({ ans, number }) => (
                                <div key={ans.questionId || number} className="leading-snug">
                                  <span className="font-mono font-bold text-amber-700 dark:text-amber-300 mr-1">
                                    {number}.
                                  </span>
                                  <span className="tq-text-2">P) <MathText text={ans.prompt} /></span>{' '}
                                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                                    R) <MathText text={ans.correctAnswer} />
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Pending Students Notice */}
              {pendingStudents.length > 0 && (
                <div className="px-5 py-3.5 tq-subtle text-xs space-y-1">
                  <p className="font-bold tq-text-2">
                    Estudiantes pendientes por rendir ({pendingStudents.length}):
                  </p>
                  <p className="tq-text-muted leading-relaxed">
                    {pendingStudents.map(s => splitStudentName(s.name).displayUpper).join(' · ')}
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* Estadísticas del Curso e Ítems */
            <div className="p-5 space-y-5">
              {/* 4 KPI Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="tq-subtle border tq-border rounded-xl p-3.5">
                  <span className="text-[11px] font-bold tq-text-muted uppercase block">
                    Promedio Nota
                  </span>
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="text-2xl font-mono font-black tq-text-accent tabular-nums">
                      {formatGrade(summaryStats.avgGrade)}
                    </span>
                    <span className="text-xs font-bold tq-text-2">
                      ({getChileanGradeDescriptor(summaryStats.avgGrade).text})
                    </span>
                  </div>
                </div>

                <div className="tq-subtle border tq-border rounded-xl p-3.5">
                  <span className="text-[11px] font-bold tq-text-muted uppercase block">
                    Logro Promedio
                  </span>
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="text-2xl font-mono font-black tq-text tabular-nums">
                      {summaryStats.avgPercentage}%
                    </span>
                    <span className="text-[11px] tq-text-muted font-mono tabular-nums">
                      ({summaryStats.minPct}%–{summaryStats.maxPct}%)
                    </span>
                  </div>
                </div>

                <div className="tq-subtle border tq-border rounded-xl p-3.5">
                  <span className="text-[11px] font-bold tq-text-muted uppercase block">
                    Tasa de Aprobación
                  </span>
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="text-2xl font-mono font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
                      {summaryStats.approvalRate}%
                    </span>
                    <span className="text-[11px] tq-text-muted tabular-nums">
                      ({summaryStats.approvalCount}/{summaryStats.count} ≥ 4.0)
                    </span>
                  </div>
                </div>

                <div className="tq-subtle border tq-border rounded-xl p-3.5">
                  <span className="text-[11px] font-bold tq-text-muted uppercase block">
                    Tiempo Promedio
                  </span>
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="text-2xl font-mono font-black tq-text tabular-nums flex items-center gap-1.5">
                      <Clock className="w-4 h-4 tq-text-muted" />
                      {formatDurationClock(summaryStats.avgDurationSec)}
                    </span>
                    <span className="text-[11px] tq-text-muted tabular-nums">
                      ({summaryStats.avgSecPerQ}s/preg.)
                    </span>
                  </div>
                </div>
              </div>

              {/* Distribution + MINEDUC Skill Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Performance Level & Grade Distribution */}
                <div className="tq-card border tq-border rounded-xl p-4 space-y-3">
                  <h4 className="text-xs font-bold tq-text uppercase tracking-wider">
                    Niveles de Desempeño MINEDUC
                  </h4>
                  <div className="space-y-2.5 text-xs">
                    {[
                      {
                        label: 'Adecuado (≥ 5.5)',
                        count: summaryStats.adecuado,
                        barClass: 'bg-emerald-500',
                      },
                      {
                        label: 'Elemental (4.0 – 5.4)',
                        count: summaryStats.elemental,
                        barClass: 'bg-amber-500',
                      },
                      {
                        label: 'Insuficiente (< 4.0)',
                        count: summaryStats.insuficiente,
                        barClass: 'bg-rose-500',
                      },
                    ].map(lvl => {
                      const pct =
                        summaryStats.count > 0
                          ? Math.round((lvl.count / summaryStats.count) * 100)
                          : 0;
                      return (
                        <div key={lvl.label}>
                          <div className="flex justify-between font-semibold mb-1 tabular-nums">
                            <span className="tq-text-2">{lvl.label}</span>
                            <span className="font-mono tq-text">
                              {lvl.count} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-2.5 tq-muted rounded-full overflow-hidden">
                            <div
                              className={`${lvl.barClass} h-full rounded-full transition-all`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* MINEDUC Skills Accuracy */}
                <div className="tq-card border tq-border rounded-xl p-4 space-y-3">
                  <h4 className="text-xs font-bold tq-text uppercase tracking-wider">
                    Logro por Habilidad MINEDUC
                  </h4>
                  {skillBreakdown.length === 0 ? (
                    <p className="text-xs tq-text-muted italic py-4">
                      Esta evaluación no cuenta con desglose por pregunta guardado para calcular habilidades.
                    </p>
                  ) : (
                    <div className="space-y-2.5 text-xs">
                      {skillBreakdown.map(s => (
                        <div key={s.skill}>
                          <div className="flex items-center justify-between font-semibold mb-1 tabular-nums gap-2">
                            <span
                              className={`px-2 py-0.5 rounded border text-[11px] font-bold ${MINEDUC_SKILL_META[s.skill].badgeClass}`}
                            >
                              {s.skill}
                            </span>
                            <span className="font-mono tq-text">
                              {s.pct}% ({s.correct}/{s.total})
                            </span>
                          </div>
                          <div className="w-full h-2 tq-muted rounded-full overflow-hidden">
                            <div
                              className="tq-btn-primary h-full rounded-full transition-all"
                              style={{ width: `${s.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Per-Question Item Analysis */}
              {itemAnalysis.length > 0 && (
                <div className="tq-card border tq-border rounded-xl overflow-hidden">
                  <div className="px-4 py-3 border-b tq-border tq-subtle flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-bold tq-text uppercase tracking-wider">
                      Análisis por Pregunta (de mayor a menor error)
                    </h4>
                    <span className="text-[11px] tq-text-muted tabular-nums">
                      {itemAnalysis.length} ítems analizados
                    </span>
                  </div>
                  <div className="divide-y divide-[var(--tq-border)]">
                    {itemAnalysis.map(item => (
                      <div
                        key={item.key}
                        className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono font-bold px-1.5 py-0.5 rounded tq-muted tq-text tabular-nums">
                              #{String(item.number).padStart(2, '0')}
                            </span>
                            {item.skill && (
                              <span
                                className={`px-2 py-0.5 rounded border text-[10px] font-bold ${MINEDUC_SKILL_META[item.skill].badgeClass}`}
                              >
                                {item.skill}
                              </span>
                            )}
                            <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-300 font-bold">
                              R: <MathText text={item.correctAnswer} />
                            </span>
                          </div>
                          <p className="tq-text font-medium leading-snug"><MathText text={item.prompt} /></p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 font-mono text-xs tabular-nums">
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {item.correct}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 font-bold ${
                              item.wrong + item.skipped > 0
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'tq-text-muted'
                            }`}
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {item.wrong + item.skipped}
                          </span>
                          <span className="tq-text-muted">{item.avgTimeSec}s</span>
                          <span
                            className={`px-2 py-0.5 rounded font-black ${
                              item.accuracyPct >= 75
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200'
                                : item.accuracyPct >= 50
                                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200'
                                : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200'
                            }`}
                          >
                            {item.accuracyPct}% logro
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
