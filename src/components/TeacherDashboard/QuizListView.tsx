import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Plus,
  BookOpen,
  Clock,
  Calendar,
  Users,
  Play,
  Trash2,
  FolderOpen,
  Award,
  Eye,
  X,
  Copy,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  UserCheck,
  Printer,
  Layers,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import {
  formatGrade,
  getGradeColorClass,
  formatDifficultyName,
  formatGradeLevelName,
} from '../../utils/chileanGrades';
import { formatLocalIsoDate } from '../../utils/gradePeriods';
import {
  describeQuizExceptions,
  getAssignedStudentsForQuiz,
} from '../../utils/quizExceptions';
import { QuizAssignment } from '../../types';
import { EvaluationDetailModal } from './EvaluationDetailModal';
import { StudentExceptionsModal } from './StudentExceptionsModal';
import { PrintableQuizModal } from './PrintableQuizModal';

export const QuizListView: React.FC = () => {
  const {
    courses,
    selectedCourseId,
    setSelectedCourseId,
    selectedCourse,
    teacherAssignments,
    addQuizAssignment,
    updateQuizAssignmentExceptions,
    deleteQuizAssignment,
    teacherAttempts,
    teacherStudents,
    setActiveTeacherTab,
    startQuizAsStudent,
    currentTeacher,
    updateQuizAttemptGrade,
    deleteQuizAttempt,
    deleteQuizAttempts,
  } = useApp();

  const [selectedQuizForList, setSelectedQuizForList] = useState<QuizAssignment | null>(null);
  const [selectedAttemptIdForDetail, setSelectedAttemptIdForDetail] = useState<string | null>(null);

  // Assign/copy existing evaluation to another course modal state
  const [quizToAssignOther, setQuizToAssignOther] = useState<QuizAssignment | null>(null);
  const [targetAssignCourseId, setTargetAssignCourseId] = useState<string>('');
  const [assignTitle, setAssignTitle] = useState<string>('');
  const [assignDeadline, setAssignDeadline] = useState<string>('');
  const [assignNotice, setAssignNotice] = useState<{
    title: string;
    courseId: string;
    courseSection: string;
    code: string;
    isCrossLevel: boolean;
  } | null>(null);

  // Separate Excepciones modal state
  const [quizToEditExceptions, setQuizToEditExceptions] = useState<QuizAssignment | null>(null);
  const [quizToPrint, setQuizToPrint] = useState<QuizAssignment | null>(null);
  const [exceptionsNotice, setExceptionsNotice] = useState<{
    title: string;
    courseSection: string;
    summaryText: string;
  } | null>(null);

  // Merge multiple evaluations (same course) state
  const [selectedForMergeIds, setSelectedForMergeIds] = useState<string[]>([]);
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);
  const [mergeOrderIds, setMergeOrderIds] = useState<string[]>([]);
  const [mergeTitle, setMergeTitle] = useState('');
  const [mergeDeadline, setMergeDeadline] = useState('');
  const [mergeTimeLimit, setMergeTimeLimit] = useState<number>(45);
  const [mergeNotice, setMergeNotice] = useState<{
    title: string;
    courseSection: string;
    code: string;
    totalQuestions: number;
    oaSummary: string;
  } | null>(null);

  // Clear merge selections whenever the teacher switches courses
  useEffect(() => {
    setSelectedForMergeIds([]);
    setIsMergeModalOpen(false);
    setMergeOrderIds([]);
  }, [selectedCourseId]);

  useEffect(() => {
    if (!quizToAssignOther && !isMergeModalOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQuizToAssignOther(null);
        setIsMergeModalOpen(false);
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [quizToAssignOther, isMergeModalOpen]);

  const otherCourses = useMemo(
    () =>
      quizToAssignOther
        ? courses.filter(c => c.id !== quizToAssignOther.courseId)
        : [],
    [courses, quizToAssignOther]
  );

  const openAssignToCourseModal = (quiz: QuizAssignment) => {
    const sourceCourse = courses.find(c => c.id === quiz.courseId);
    // Prefer parallel course of the same grade level as smart default
    const parallelSameGrade = courses.find(
      c => c.id !== quiz.courseId && c.grade === (sourceCourse?.grade || quiz.gradeLevel)
    );
    const firstOtherCourse = courses.find(c => c.id !== quiz.courseId);
    const defaultTarget = parallelSameGrade || firstOtherCourse;

    const todayStr = formatLocalIsoDate(new Date());
    const fallbackDeadline = formatLocalIsoDate(
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    );
    const nextDeadline =
      quiz.deadline && quiz.deadline >= todayStr ? quiz.deadline : fallbackDeadline;

    setQuizToAssignOther(quiz);
    setTargetAssignCourseId(defaultTarget?.id || '');
    setAssignTitle(quiz.title);
    setAssignDeadline(nextDeadline);
  };

  const targetAssignCourse = useMemo(
    () => otherCourses.find(c => c.id === targetAssignCourseId),
    [otherCourses, targetAssignCourseId]
  );

  const isTargetCrossLevel = Boolean(
    quizToAssignOther &&
      targetAssignCourse &&
      quizToAssignOther.gradeLevel !== targetAssignCourse.grade
  );

  const handleConfirmAssignToCourse = () => {
    if (!quizToAssignOther || !targetAssignCourse) return;

    const suffix = Math.random().toString(36).slice(2, 6);
    const quizCode = `QUIZ-${Math.floor(1000 + Math.random() * 9000)}`;
    const clonedQuiz: QuizAssignment = {
      ...quizToAssignOther,
      id: `quiz_${Date.now()}_${suffix}`,
      code: quizCode,
      title: assignTitle.trim() || quizToAssignOther.title,
      courseId: targetAssignCourse.id,
      teacherId: currentTeacher.id || quizToAssignOther.teacherId,
      teacherName: currentTeacher.name || quizToAssignOther.teacherName,
      gradeLevel: quizToAssignOther.gradeLevel,
      deadline: assignDeadline || quizToAssignOther.deadline,
      createdAt: formatLocalIsoDate(new Date()),
      targetStudentIds: [],
      exemptStudentIds: [],
      questions: quizToAssignOther.questions.map(q => ({ ...q })),
    };

    addQuizAssignment(clonedQuiz);
    setAssignNotice({
      title: clonedQuiz.title,
      courseId: targetAssignCourse.id,
      courseSection: targetAssignCourse.section,
      code: clonedQuiz.code,
      isCrossLevel: quizToAssignOther.gradeLevel !== targetAssignCourse.grade,
    });
    setQuizToAssignOther(null);
  };

  const handleSaveQuizExceptions = (nextTargets: string[], nextExempts: string[]) => {
    if (!quizToEditExceptions) return;
    const quiz = quizToEditExceptions;
    const courseStudents = teacherStudents.filter(s => s.courseId === quiz.courseId);
    const courseSection = courses.find(c => c.id === quiz.courseId)?.section || 'Curso';
    const description = describeQuizExceptions(
      { targetStudentIds: nextTargets, exemptStudentIds: nextExempts },
      courseStudents
    );

    updateQuizAssignmentExceptions(quiz.id, nextTargets, nextExempts);
    setExceptionsNotice({
      title: quiz.title,
      courseSection,
      summaryText: description.detailText,
    });
    setQuizToEditExceptions(null);
  };

  // Show ONLY assignments belonging to the currently selected course
  const courseAssignments = teacherAssignments.filter(
    a => a.courseId === selectedCourseId
  );

  // Selected quizzes strictly within the active course
  const selectedQuizzesForMerge = useMemo(
    () => courseAssignments.filter(a => selectedForMergeIds.includes(a.id)),
    [courseAssignments, selectedForMergeIds]
  );

  const selectedMergeQuestionsCount = useMemo(
    () => selectedQuizzesForMerge.reduce((sum, q) => sum + q.questions.length, 0),
    [selectedQuizzesForMerge]
  );

  const orderedMergeQuizzes = useMemo(() => {
    const map = new Map(courseAssignments.map(q => [q.id, q]));
    return mergeOrderIds.map(id => map.get(id)).filter((q): q is QuizAssignment => Boolean(q));
  }, [courseAssignments, mergeOrderIds]);

  const orderedMergeQuestionsCount = useMemo(
    () => orderedMergeQuizzes.reduce((sum, q) => sum + q.questions.length, 0),
    [orderedMergeQuizzes]
  );

  const toggleQuizForMerge = (quizId: string) => {
    setSelectedForMergeIds(prev =>
      prev.includes(quizId) ? prev.filter(id => id !== quizId) : [...prev, quizId]
    );
  };

  const buildCombinedOaLabel = (quizzes: QuizAssignment[]): string => {
    const uniqueOas = Array.from(
      new Set(quizzes.map(q => q.oaCode.trim()).filter(Boolean))
    );
    if (uniqueOas.length === 0) return 'OA Múltiple';
    const joined = uniqueOas.join(' + ');
    if (joined.length <= 40) return joined;
    const shortTwo = `${uniqueOas.slice(0, 2).join(', ')} +${uniqueOas.length - 2}`;
    if (shortTwo.length <= 40) return shortTwo;
    return `${uniqueOas[0].slice(0, 24)} +${uniqueOas.length - 1} OA`;
  };

  const openMergeModal = () => {
    if (selectedQuizzesForMerge.length < 2) return;
    const allSameCourse = new Set(selectedQuizzesForMerge.map(q => q.courseId)).size === 1;
    if (!allSameCourse) return;

    const ids = selectedQuizzesForMerge.map(q => q.id);
    setMergeOrderIds(ids);

    const uniqueOas = Array.from(
      new Set(selectedQuizzesForMerge.map(q => q.oaCode.trim()).filter(Boolean))
    );
    const oaPreview =
      uniqueOas.length <= 3
        ? uniqueOas.join(', ')
        : `${uniqueOas.slice(0, 2).join(', ')} y ${uniqueOas.length - 2} más`;
    const courseLabel = selectedCourse?.section ? ` · ${selectedCourse.section}` : '';
    setMergeTitle(`Evaluación Integrada (${oaPreview})${courseLabel}`.slice(0, 180));

    const todayStr = formatLocalIsoDate(new Date());
    const fallbackDeadline = formatLocalIsoDate(
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    );
    const validDeadlines = selectedQuizzesForMerge
      .map(q => q.deadline)
      .filter(d => Boolean(d) && d >= todayStr)
      .sort();
    setMergeDeadline(validDeadlines[validDeadlines.length - 1] || fallbackDeadline);

    const positiveLimits = selectedQuizzesForMerge
      .map(q => q.timeLimitMinutes)
      .filter(t => t > 0);
    const summedTime = positiveLimits.reduce((acc, t) => acc + t, 0);
    setMergeTimeLimit(summedTime > 0 ? Math.min(120, summedTime) : 45);
    setIsMergeModalOpen(true);
  };

  const moveMergeQuiz = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= mergeOrderIds.length) return;
    setMergeOrderIds(prev => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const removeFromMergeModal = (quizId: string) => {
    setMergeOrderIds(prev => prev.filter(id => id !== quizId));
    setSelectedForMergeIds(prev => prev.filter(id => id !== quizId));
  };

  const handleConfirmMergeQuizzes = () => {
    if (orderedMergeQuizzes.length < 2) return;
    const sameCourseIds = new Set(orderedMergeQuizzes.map(q => q.courseId));
    if (sameCourseIds.size !== 1) return;

    const totalQuestions = orderedMergeQuizzes.reduce((sum, q) => sum + q.questions.length, 0);
    if (totalQuestions < 1 || totalQuestions > 50) return;

    const targetCourseId = orderedMergeQuizzes[0].courseId;
    const targetCourseObj = courses.find(c => c.id === targetCourseId);
    const suffix = Math.random().toString(36).slice(2, 6);
    const quizCode = `QUIZ-${Math.floor(1000 + Math.random() * 9000)}`;
    const oaSummary = buildCombinedOaLabel(orderedMergeQuizzes);

    const uniqueDifficulties = new Set(orderedMergeQuizzes.map(q => q.difficulty));
    const combinedDifficulty =
      uniqueDifficulties.size === 1 ? orderedMergeQuizzes[0].difficulty : 'progresivo';

    const mergedQuestions = orderedMergeQuizzes.flatMap((quiz, qIdx) =>
      quiz.questions.map((q, itemIdx) => ({
        ...q,
        id: `${q.id}_m${qIdx}_${itemIdx}_${suffix}`,
        oaCode: q.oaCode || quiz.oaCode,
        axis: q.axis || quiz.axis,
      }))
    );

    const allSimce = orderedMergeQuizzes.every(q => Boolean(q.isSimce));

    const mergedQuiz: QuizAssignment = {
      id: `quiz_${Date.now()}_${suffix}`,
      code: quizCode,
      title: (mergeTitle.trim() || `Evaluación Integrada (${oaSummary})`).slice(0, 180),
      courseId: targetCourseId,
      teacherId: currentTeacher.id || orderedMergeQuizzes[0].teacherId,
      teacherName: currentTeacher.name || orderedMergeQuizzes[0].teacherName,
      gradeLevel: targetCourseObj?.grade || orderedMergeQuizzes[0].gradeLevel,
      axis: orderedMergeQuizzes[0].axis,
      oaCode: oaSummary,
      difficulty: combinedDifficulty,
      totalQuestions: mergedQuestions.length,
      deadline: mergeDeadline || orderedMergeQuizzes[0].deadline,
      timeLimitMinutes: Math.max(0, Math.min(240, Math.round(Number(mergeTimeLimit) || 0))),
      questions: mergedQuestions,
      createdAt: formatLocalIsoDate(new Date()),
      isSimce: allSimce,
      simceAxisFilter: allSimce ? 'all' : undefined,
      targetStudentIds: [],
      exemptStudentIds: [],
    };

    addQuizAssignment(mergedQuiz);
    setMergeNotice({
      title: mergedQuiz.title,
      courseSection: targetCourseObj?.section || 'Curso',
      code: mergedQuiz.code,
      totalQuestions: mergedQuiz.totalQuestions,
      oaSummary,
    });
    setSelectedForMergeIds([]);
    setMergeOrderIds([]);
    setIsMergeModalOpen(false);
  };

  // Courses where this teacher already has sent exams (for quick navigation tabs)
  const coursesWithExams = courses.filter(c =>
    teacherAssignments.some(a => a.courseId === c.id)
  );

  const getQuizStats = (quiz: QuizAssignment) => {
    const quizAttempts = teacherAttempts.filter(a => a.quizId === quiz.id);
    const completedCount = quizAttempts.length;
    const avgGrade =
      completedCount > 0
        ? quizAttempts.reduce((acc, curr) => acc + curr.chileanGrade, 0) / completedCount
        : null;
    const courseStudents = teacherStudents.filter(s => s.courseId === quiz.courseId);
    const assignedStudents = getAssignedStudentsForQuiz(quiz, courseStudents);
    const totalStudents =
      quiz.targetStudentIds && quiz.targetStudentIds.length > 0 && assignedStudents.length === 0
        ? quiz.targetStudentIds.length
        : assignedStudents.length;
    return { completedCount, avgGrade, totalStudents };
  };

  return (
    <div className="space-y-3.5 min-w-0">
      {/* Top Header */}
      <div className="tq-card border rounded-xl p-3.5 sm:p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-0.5">
              <h1 className="text-lg font-bold tq-text">
                Exámenes Enviados · {selectedCourse?.section || 'Selecciona un curso'}
              </h1>
              <span className="font-mono text-xs tq-accent-soft px-2 py-0.5 rounded border tq-border font-bold">
                {courseAssignments.length} {courseAssignments.length === 1 ? 'examen' : 'exámenes'}
              </span>
            </div>
            <p className="text-xs tq-text-muted">
              {selectedCourse ? (
                <>
                  Visualizando los exámenes asignados a <strong className="tq-text-2">{selectedCourse.section}</strong> por <strong className="tq-text-2">Prof. {currentTeacher?.name}</strong>.
                </>
              ) : (
                'Elige un curso en el selector de la derecha o en el menú lateral para ver sus exámenes asignados.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              value={selectedCourseId}
              onChange={e => setSelectedCourseId(e.target.value)}
              className="text-xs font-semibold tq-input border rounded-lg px-2.5 py-1.5 focus:outline-hidden"
              title="Cambiar de curso para ver sus exámenes"
            >
              <option value="">-- Selecciona un curso --</option>
              {courses.map(c => {
                const count = teacherAssignments.filter(a => a.courseId === c.id).length;
                return (
                  <option key={c.id} value={c.id}>
                    {c.section} {count > 0 ? `(${count} ${count === 1 ? 'examen' : 'exámenes'})` : '(sin exámenes)'}
                  </option>
                );
              })}
            </select>

            {(selectedCourse?.grade === '4_basico' ||
              selectedCourse?.grade === '6_basico' ||
              selectedCourse?.grade === '8_basico') && (
              <button
                type="button"
                onClick={() => setActiveTeacherTab('simce')}
                className="px-3 py-1.5 tq-tint border border-[var(--tq-border-strong)] tq-text-accent text-xs font-bold rounded-lg shadow-2xs flex items-center gap-1.5 hover:opacity-90 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Crear SIMCE</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTeacherTab('create_quiz')}
              className="px-3.5 py-1.5 tq-btn-primary text-xs font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Crear Evaluación</span>
            </button>
          </div>
        </div>

        {/* Course separation tabs */}
        {coursesWithExams.length > 0 && (
          <div className="pt-2.5 border-t tq-border flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold tq-text-muted flex items-center gap-1 mr-1">
              <FolderOpen className="w-3.5 h-3.5 tq-text-accent" />
              Tus cursos con exámenes:
            </span>
            {coursesWithExams.map(course => {
              const count = teacherAssignments.filter(a => a.courseId === course.id).length;
              const isSelected = course.id === selectedCourseId;
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => setSelectedCourseId(course.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'tq-btn-primary border-[var(--tq-accent)] shadow-2xs'
                      : 'tq-subtle tq-text-2 hover:bg-[var(--tq-tint-bg)]'
                  }`}
                >
                  <span>{course.section}</span>
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.2 rounded ${
                      isSelected ? 'bg-black/20 text-white' : 'tq-card tq-text-accent border tq-border'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirmation notice after assigning evaluation to another course */}
      {assignNotice && (
        <div className="px-4 py-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100 text-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <span className="font-bold">
                Evaluación asignada a {assignNotice.courseSection}
              </span>
              <span className="mx-1.5 opacity-60" aria-hidden="true">·</span>
              <span>
                «{assignNotice.title}» (código <span className="font-mono font-bold">{assignNotice.code}</span>)
                {assignNotice.isCrossLevel ? ' · Adecuación / nivel diferente' : ''}.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCourseId(assignNotice.courseId);
                setAssignNotice(null);
              }}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <span>Ver en {assignNotice.courseSection}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setAssignNotice(null)}
              className="p-1 rounded-lg hover:bg-emerald-200/60 dark:hover:bg-emerald-900/60 cursor-pointer"
              aria-label="Cerrar aviso"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Confirmation notice after updating student exceptions */}
      {exceptionsNotice && (
        <div className="px-4 py-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100 text-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <span className="font-bold">
                Excepciones actualizadas en {exceptionsNotice.courseSection}
              </span>
              <span className="mx-1.5 opacity-60" aria-hidden="true">·</span>
              <span>
                «{exceptionsNotice.title}» — {exceptionsNotice.summaryText}.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setExceptionsNotice(null)}
            className="p-1 rounded-lg hover:bg-emerald-200/60 dark:hover:bg-emerald-900/60 cursor-pointer"
            aria-label="Cerrar aviso"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Confirmation notice after merging evaluations */}
      {mergeNotice && (
        <div className="px-4 py-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100 text-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <span className="font-bold">
                Evaluación combinada creada en {mergeNotice.courseSection}
              </span>
              <span className="mx-1.5 opacity-60" aria-hidden="true">·</span>
              <span>
                «{mergeNotice.title}» ({mergeNotice.oaSummary} · {mergeNotice.totalQuestions} preguntas · código{' '}
                <span className="font-mono font-bold">{mergeNotice.code}</span>).
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMergeNotice(null)}
            className="p-1 rounded-lg hover:bg-emerald-200/60 dark:hover:bg-emerald-900/60 cursor-pointer"
            aria-label="Cerrar aviso"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Multi-evaluation Merge Action Bar (when >= 2 quizzes exist in the same course) */}
      {courseAssignments.length >= 2 && (
        <div className="tq-card border rounded-xl px-4 py-2.5 shadow-2xs flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Layers className="w-4 h-4 tq-text-accent shrink-0" />
            {selectedQuizzesForMerge.length === 0 ? (
              <span className="tq-text-muted">
                ¿Quieres evaluar varios objetivos a la vez? Marca la casilla <strong>Juntar</strong> en 2 o más evaluaciones de este curso.
              </span>
            ) : (
              <span className="tq-text font-semibold">
                {selectedQuizzesForMerge.length}{' '}
                {selectedQuizzesForMerge.length === 1 ? 'evaluación seleccionada' : 'evaluaciones seleccionadas'}{' '}
                <span className="font-mono tq-text-accent">
                  ({selectedMergeQuestionsCount} preguntas en total)
                </span>
              </span>
            )}
          </div>

          {selectedQuizzesForMerge.length > 0 && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedForMergeIds([])}
                className="px-2.5 py-1.5 tq-muted hover:opacity-85 tq-text-2 font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Limpiar selección
              </button>
              <button
                type="button"
                disabled={selectedQuizzesForMerge.length < 2}
                onClick={openMergeModal}
                title={
                  selectedQuizzesForMerge.length < 2
                    ? 'Selecciona al menos 2 evaluaciones del mismo curso'
                    : 'Combinar las evaluaciones seleccionadas en una sola prueba'
                }
                className="px-3.5 py-1.5 tq-btn-primary font-bold rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Juntar evaluaciones ({selectedQuizzesForMerge.length})</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Grid of Quizzes for the Selected Course Only */}
      {courseAssignments.length === 0 ? (
        <div className="p-12 text-center tq-card border rounded-xl">
          <BookOpen className="w-12 h-12 tq-text-muted opacity-50 mx-auto mb-3" />
          <h3 className="text-base font-bold tq-text">
            {selectedCourse
              ? `No hay exámenes enviados para ${selectedCourse.section}`
              : 'Selecciona un curso para ver sus exámenes'}
          </h3>
          <p className="text-xs tq-text-muted mt-1 mb-4 max-w-md mx-auto">
            {!selectedCourse
              ? 'Elige un curso en el selector superior o en el menú lateral para revisar o asignar evaluaciones.'
              : coursesWithExams.length > 0
              ? `Prof. ${currentTeacher?.name}, en este curso aún no has asignado evaluaciones. Puedes cambiar de curso arriba o crear una nueva evaluación para ${selectedCourse.section}.`
              : `Crea una evaluación de 5 a 20 ejercicios alineada con los Objetivos de Aprendizaje MINEDUC para ${selectedCourse.section}.`}
          </p>
          <button
            type="button"
            onClick={() => setActiveTeacherTab('create_quiz')}
            className="px-4 py-2 text-xs font-semibold tq-btn-primary rounded-lg shadow-xs cursor-pointer"
          >
            {selectedCourse ? `Crear Evaluación para ${selectedCourse.section}` : 'Ir a Crear Evaluación'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courseAssignments.map(quiz => {
            const { completedCount, avgGrade, totalStudents } = getQuizStats(quiz);
            const completionRate = totalStudents > 0 ? Math.min(100, Math.round((completedCount / totalStudents) * 100)) : 0;
            const targetCourse = courses.find(c => c.id === quiz.courseId);
            const courseStudents = teacherStudents.filter(s => s.courseId === quiz.courseId);
            const exceptionSummary = describeQuizExceptions(quiz, courseStudents);
            const assignedStudents = getAssignedStudentsForQuiz(quiz, courseStudents);
            const firstCourseStudent = assignedStudents[0] || courseStudents[0];

            const isSelectedForMerge = selectedForMergeIds.includes(quiz.id);

            return (
              <div
                key={quiz.id}
                className={`tq-card border rounded-xl p-5 shadow-xs flex flex-col justify-between transition-colors ${
                  isSelectedForMerge
                    ? 'border-[var(--tq-accent)] ring-2 ring-[var(--tq-accent)]/25'
                    : 'hover:border-[var(--tq-border-strong)]'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {courseAssignments.length >= 2 && (
                        <label
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[11px] font-bold cursor-pointer select-none transition-colors ${
                            isSelectedForMerge
                              ? 'tq-btn-primary border-[var(--tq-accent)]'
                              : 'tq-subtle tq-border tq-text-2 hover:border-[var(--tq-border-strong)]'
                          }`}
                          title="Marcar para juntar con otras evaluaciones de este mismo curso"
                        >
                          <input
                            type="checkbox"
                            checked={isSelectedForMerge}
                            onChange={() => toggleQuizForMerge(quiz.id)}
                            className="w-3.5 h-3.5 rounded accent-current cursor-pointer"
                          />
                          <span>Juntar</span>
                        </label>
                      )}
                      <span className="font-mono text-xs font-bold tq-accent-soft px-2 py-0.5 rounded border tq-border">
                        {quiz.code}
                      </span>
                      {targetCourse && (
                        <span className="text-[11px] font-bold text-sky-800 dark:text-sky-200 bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 rounded border border-sky-200 dark:border-sky-800">
                          {targetCourse.section}
                        </span>
                      )}
                      {exceptionSummary.hasExceptions && (
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded border inline-flex items-center gap-1 ${
                            exceptionSummary.mode === 'exempt'
                              ? 'text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800'
                              : 'tq-accent-soft border-[var(--tq-border-strong)]'
                          }`}
                          title={exceptionSummary.detailText}
                        >
                          <UserCheck className="w-3 h-3" />
                          <span>{exceptionSummary.badgeLabel}</span>
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] tq-text-muted font-medium">
                      {quiz.oaCode}
                      {targetCourse && quiz.gradeLevel !== targetCourse.grade
                        ? ` (${formatGradeLevelName(quiz.gradeLevel)} · PIE)`
                        : ''}
                      {' · '}
                      {formatDifficultyName(quiz.difficulty)}
                    </span>
                  </div>

                  <h3 className="text-base font-bold tq-text leading-snug">
                    {quiz.title}
                  </h3>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs tq-text-2 border-t border-b tq-border py-2">
                    <div className="flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 tq-text-muted" />
                      <span>{quiz.totalQuestions} ejercicios</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 tq-text-muted" />
                      <span>{quiz.timeLimitMinutes > 0 ? `${quiz.timeLimitMinutes} min` : 'Sin límite'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 tq-text-muted" />
                      <span>Plazo: {quiz.deadline}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 tq-text-muted" />
                      <span>{completedCount} de {totalStudents} alumnos</span>
                    </div>
                  </div>

                  {/* Completion and Average Grade Badge */}
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="tq-text-muted block text-[10px] uppercase font-semibold">
                        Completitud: {completionRate}%
                      </span>
                      <div className="w-24 tq-muted h-1.5 rounded-full overflow-hidden mt-1">
                        <div
                          className="tq-btn-primary h-full rounded-full"
                          style={{ width: `${completionRate}%` }}
                        />
                      </div>
                    </div>

                    {avgGrade !== null ? (
                      <div className="text-right">
                        <span className="tq-text-muted block text-[10px] uppercase font-semibold">
                          Promedio Curso
                        </span>
                        <span className={`text-base font-mono font-black ${getGradeColorClass(avgGrade).text}`}>
                          {formatGrade(avgGrade)}
                        </span>
                      </div>
                    ) : (
                      <span className="tq-text-muted text-[11px] italic">
                        Sin respuestas aún
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer action buttons */}
                <div className="mt-4 pt-3 border-t tq-border flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedQuizForList(quiz)}
                      className="px-3 py-1.5 tq-tint border border-[var(--tq-border-strong)] tq-text-accent text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                      title="Ver el detalle de cada evaluación rendida en esta prueba"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Ver notas ({completedCount})</span>
                    </button>

                    {firstCourseStudent && (
                      <button
                        type="button"
                        onClick={() => startQuizAsStudent(quiz.id, firstCourseStudent.id)}
                        className="px-3 py-1.5 tq-btn-primary text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                        title="Probar evaluación como alumno"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Probar</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openAssignToCourseModal(quiz)}
                      className="px-3 py-1.5 tq-subtle border tq-border hover:border-[var(--tq-border-strong)] hover:bg-[var(--tq-tint-bg)] tq-text-accent text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                      title="Asignar exactamente esta misma evaluación a otro curso o paralelo"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Asignar a otro curso</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setQuizToEditExceptions(quiz)}
                      className={`px-3 py-1.5 border text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                        exceptionSummary.hasExceptions
                          ? 'tq-tint border-[var(--tq-border-strong)] tq-text-accent'
                          : 'tq-subtle tq-border hover:border-[var(--tq-border-strong)] hover:bg-[var(--tq-tint-bg)] tq-text-accent'
                      }`}
                      title="Configurar estudiantes exentos o asignar solo a alumnos específicos"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>
                        {exceptionSummary.hasExceptions
                          ? `Excepciones (${exceptionSummary.badgeLabel})`
                          : 'Excepciones'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setQuizToPrint(quiz)}
                      className="px-3 py-1.5 tq-subtle border tq-border hover:border-[var(--tq-border-strong)] hover:bg-[var(--tq-tint-bg)] tq-text-accent text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                      title="Imprimir evaluación con membrete o descargar en PDF / Word"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Imprimir / PDF / Word</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCourseId(quiz.courseId);
                        setActiveTeacherTab('stats');
                      }}
                      className="px-3 py-1.5 tq-text-2 tq-muted hover:opacity-85 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Estadísticas
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteQuizAssignment(quiz.id)}
                    className="p-1.5 tq-text-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-lg transition-colors cursor-pointer"
                    title="Eliminar evaluación"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Student Submissions Modal for Selected Exam */}
      {selectedQuizForList && !selectedAttemptIdForDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-2xs"
          onClick={() => setSelectedQuizForList(null)}
        >
          <div
            className="tq-card border tq-border rounded-2xl shadow-xl max-w-xl w-full p-6"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between pb-3 border-b tq-border">
              <div>
                <span className="text-[11px] font-bold tq-text-accent uppercase tracking-wider">
                  {selectedQuizForList.code} · {selectedQuizForList.oaCode}
                </span>
                <h3 className="text-lg font-bold tq-text mt-0.5">
                  {selectedQuizForList.title}
                </h3>
                <p className="text-xs tq-text-muted">
                  Pincha cualquier estudiante para ver su nota, porcentaje, tiempos y respuestas equivocadas.
                </p>
                {(() => {
                  const modalStudents = teacherStudents.filter(
                    s => s.courseId === selectedQuizForList.courseId
                  );
                  const modalExceptions = describeQuizExceptions(
                    selectedQuizForList,
                    modalStudents
                  );
                  if (!modalExceptions.hasExceptions) return null;
                  return (
                    <p className="text-[11px] tq-text-accent font-semibold mt-1">
                      {modalExceptions.detailText}
                    </p>
                  );
                })()}
              </div>
              <button
                type="button"
                onClick={() => setSelectedQuizForList(null)}
                className="w-8 h-8 rounded-full tq-muted hover:opacity-80 tq-text-muted flex items-center justify-center cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="my-4 max-h-80 overflow-y-auto space-y-2">
              {(() => {
                const quizAttempts = teacherAttempts.filter(a => a.quizId === selectedQuizForList.id);
                if (quizAttempts.length === 0) {
                  return (
                    <p className="text-xs tq-text-muted italic p-6 tq-subtle rounded-xl text-center">
                      Ningún estudiante ha rendido esta evaluación todavía.
                    </p>
                  );
                }
                return quizAttempts.map(att => {
                  const gradeStyle = getGradeColorClass(att.chileanGrade);
                  return (
                    <button
                      key={att.id}
                      type="button"
                      onClick={() => setSelectedAttemptIdForDetail(att.id)}
                      className="w-full p-3 tq-subtle border tq-border hover:border-[var(--tq-border-strong)] hover:bg-[var(--tq-tint-bg)]/50 rounded-xl flex items-center justify-between gap-3 text-left text-xs transition-colors cursor-pointer"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-bold tq-text block truncate">
                          {att.studentName}
                        </span>
                        <span className="text-[11px] tq-text-muted font-mono tabular-nums">
                          {att.score}/{att.totalQuestions} pts · {att.percentage}% · {att.completedAt}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`font-mono font-black text-sm tabular-nums ${gradeStyle.text}`}>
                          {formatGrade(att.chileanGrade)}
                        </span>
                        <Eye className="w-4 h-4 tq-text-accent" />
                      </div>
                    </button>
                  );
                });
              })()}
            </div>

            <div className="pt-3 border-t tq-border text-right">
              <button
                type="button"
                onClick={() => setSelectedQuizForList(null)}
                className="px-4 py-2 tq-btn-primary text-xs font-bold rounded-xl cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Existing Evaluation to Another Course Modal */}
      {quizToAssignOther && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-4 backdrop-blur-2xs"
          onClick={() => setQuizToAssignOther(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="assign-course-modal-title"
            className="tq-card border tq-border rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 px-5 sm:px-6 pt-5 pb-3 border-b tq-border shrink-0">
              <div className="min-w-0">
                <p className="text-[11px] font-bold tq-text-accent">
                  Reutilizar evaluación sin volver a generarla
                </p>
                <h3 id="assign-course-modal-title" className="text-lg font-bold tq-text mt-0.5">
                  Asignar evaluación a otro curso
                </h3>
                <p className="text-xs tq-text-muted mt-0.5 truncate">
                  {quizToAssignOther.oaCode} · {formatGradeLevelName(quizToAssignOther.gradeLevel)} ·{' '}
                  {quizToAssignOther.totalQuestions} ejercicios exactos
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuizToAssignOther(null)}
                className="w-8 h-8 rounded-full tq-muted hover:opacity-80 tq-text-muted flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 sm:px-6 py-4 space-y-3.5 text-xs overflow-y-auto">
              {otherCourses.length === 0 ? (
                <div className="p-4 rounded-xl tq-subtle border tq-border tq-text-muted text-center">
                  No tienes otros cursos registrados todavía. Crea otro curso en{' '}
                  <strong className="tq-text-2">Cursos y Estudiantes</strong> para asignarle esta
                  evaluación.
                </div>
              ) : (
                <>
                  <div>
                    <label
                      htmlFor="assign-target-course"
                      className="block font-bold tq-text-2 mb-1.5"
                    >
                      Selecciona el curso de destino:
                    </label>
                    <select
                      id="assign-target-course"
                      value={targetAssignCourseId}
                      onChange={e => setTargetAssignCourseId(e.target.value)}
                      className="w-full tq-input border rounded-xl px-3 py-2 text-xs font-semibold focus:outline-hidden"
                    >
                      {otherCourses.map(c => {
                        const isSameLevel = c.grade === quizToAssignOther.gradeLevel;
                        const studentCount = teacherStudents.filter(s => s.courseId === c.id).length;
                        const alreadyCopied = teacherAssignments.some(
                          a =>
                            a.courseId === c.id &&
                            a.oaCode === quizToAssignOther.oaCode &&
                            a.title === quizToAssignOther.title &&
                            a.totalQuestions === quizToAssignOther.totalQuestions
                        );
                        return (
                          <option key={c.id} value={c.id}>
                            {c.section}
                            {isSameLevel
                              ? ' — Mismo nivel (paralelo)'
                              : ` — Otro nivel (${formatGradeLevelName(c.grade)})`}
                            {studentCount > 0 ? ` · ${studentCount} al.` : ''}
                            {alreadyCopied ? ' · Ya asignada' : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="assign-custom-title"
                        className="block font-bold tq-text-2 mb-1"
                      >
                        Título en el curso destino:
                      </label>
                      <input
                        id="assign-custom-title"
                        type="text"
                        value={assignTitle}
                        onChange={e => setAssignTitle(e.target.value)}
                        maxLength={180}
                        className="w-full tq-input border rounded-xl px-3 py-2 text-xs font-medium focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="assign-custom-deadline"
                        className="block font-bold tq-text-2 mb-1"
                      >
                        Fecha límite de entrega:
                      </label>
                      <input
                        id="assign-custom-deadline"
                        type="date"
                        value={assignDeadline}
                        onChange={e => setAssignDeadline(e.target.value)}
                        className="w-full tq-input border rounded-xl px-3 py-2 text-xs font-medium tabular-nums focus:outline-hidden"
                      />
                    </div>
                  </div>

                  {/* Cross-level warning for PIE / curricular adaptation */}
                  {targetAssignCourse && isTargetCrossLevel ? (
                    <div className="p-3.5 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-100 space-y-1.5">
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <p className="font-bold text-xs">
                            El objetivo no corresponde a este curso
                          </p>
                          <p className="text-[11px] leading-relaxed opacity-90">
                            Esta evaluación corresponde a{' '}
                            <strong>{formatGradeLevelName(quizToAssignOther.gradeLevel)}</strong> ({quizToAssignOther.oaCode}),
                            mientras que el curso seleccionado es <strong>{targetAssignCourse.section}</strong>.
                            Si estás asignándola para estudiantes del Programa de Integración (PIE) o
                            adecuación curricular, puedes continuar sin problema y luego usar el botón{' '}
                            <strong>Excepciones</strong> si solo la rendirán algunos estudiantes.
                          </p>
                          <p className="text-xs font-bold pt-0.5">
                            ¿Quieres asignar esta evaluación a {targetAssignCourse.section} de todos modos?
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    targetAssignCourse && (
                      <div className="p-3 rounded-xl tq-subtle border tq-border tq-text-2 text-[11px]">
                        Se asignarán exactamente las mismas{' '}
                        <strong className="tq-text">{quizToAssignOther.totalQuestions} preguntas</strong> a{' '}
                        <strong className="tq-text">{targetAssignCourse.section}</strong> con un nuevo
                        código de acceso para ese curso.
                      </div>
                    )
                  )}
                </>
              )}
            </div>

            <div className="px-5 sm:px-6 py-3.5 border-t tq-border flex flex-wrap items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setQuizToAssignOther(null)}
                className="px-4 py-2 tq-muted hover:opacity-85 tq-text-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                Cancelar
              </button>
              {otherCourses.length > 0 && (
                <button
                  type="button"
                  disabled={!targetAssignCourse}
                  onClick={handleConfirmAssignToCourse}
                  className={`px-4 py-2 text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    isTargetCrossLevel
                      ? 'bg-amber-600 hover:bg-amber-700 text-white'
                      : 'tq-btn-primary'
                  }`}
                >
                  {isTargetCrossLevel ? (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Sí, asignar de todos modos</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Asignar a {targetAssignCourse?.section || 'curso'}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Standalone Student Exceptions Modal (post-creation) */}
      <StudentExceptionsModal
        isOpen={Boolean(quizToEditExceptions)}
        courseSection={
          courses.find(c => c.id === quizToEditExceptions?.courseId)?.section || 'Curso'
        }
        quizTitle={quizToEditExceptions?.title}
        students={
          quizToEditExceptions
            ? teacherStudents.filter(s => s.courseId === quizToEditExceptions.courseId)
            : []
        }
        initialTargetStudentIds={quizToEditExceptions?.targetStudentIds || []}
        initialExemptStudentIds={quizToEditExceptions?.exemptStudentIds || []}
        onClose={() => setQuizToEditExceptions(null)}
        onSave={handleSaveQuizExceptions}
      />

      {/* Detailed Evaluation Modal */}
      {(() => {
        if (!selectedAttemptIdForDetail) return null;
        const targetAttempt = teacherAttempts.find(a => a.id === selectedAttemptIdForDetail);
        if (!targetAttempt) return null;
        const quizCourse = courses.find(c => c.id === targetAttempt.courseId);
        const quizObj = teacherAssignments.find(a => a.id === targetAttempt.quizId);

        return (
          <EvaluationDetailModal
            attempt={targetAttempt}
            assignment={quizObj}
            courseSection={quizCourse?.section}
            onClose={() => setSelectedAttemptIdForDetail(null)}
            onBackToStudent={
              selectedQuizForList ? () => setSelectedAttemptIdForDetail(null) : undefined
            }
            onUpdateGrade={updateQuizAttemptGrade}
            onDeleteAttempt={attId => {
              const sameQuizIds = teacherAttempts
                .filter(
                  a =>
                    a.studentId === targetAttempt.studentId &&
                    a.quizId === targetAttempt.quizId
                )
                .map(a => a.id);
              deleteQuizAttempts(sameQuizIds.length > 0 ? sameQuizIds : [attId]);
              setSelectedAttemptIdForDetail(null);
            }}
          />
        );
      })()}

      {quizToPrint && (
        <PrintableQuizModal
          isOpen={Boolean(quizToPrint)}
          onClose={() => setQuizToPrint(null)}
          title={quizToPrint.title}
          oaCode={quizToPrint.oaCode}
          gradeLevel={quizToPrint.gradeLevel}
          courseSection={courses.find(c => c.id === quizToPrint.courseId)?.section}
          timeLimitMinutes={quizToPrint.timeLimitMinutes}
          code={quizToPrint.code}
          questions={quizToPrint.questions}
          teacher={currentTeacher}
          academicYear={courses.find(c => c.id === quizToPrint.courseId)?.academicYear}
        />
      )}

      {/* Merge Same-Course Evaluations Modal */}
      {isMergeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-4 backdrop-blur-2xs"
          onClick={() => setIsMergeModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="merge-quizzes-modal-title"
            className="tq-card border tq-border rounded-2xl shadow-xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 px-5 sm:px-6 pt-5 pb-3 border-b tq-border shrink-0">
              <div className="min-w-0">
                <p className="text-[11px] font-bold tq-text-accent flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5" />
                  <span>{selectedCourse?.section || 'Mismo curso'} · Evaluación multi-objetivo</span>
                </p>
                <h3 id="merge-quizzes-modal-title" className="text-lg font-bold tq-text mt-0.5">
                  Juntar evaluaciones seleccionadas
                </h3>
                <p className="text-xs tq-text-muted mt-0.5">
                  Combina las preguntas de varios objetivos en una nueva evaluación sin borrar las originales.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMergeModalOpen(false)}
                className="w-8 h-8 rounded-full tq-muted hover:opacity-80 tq-text-muted flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 sm:px-6 py-4 space-y-4 text-xs overflow-y-auto">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold tq-text-2">
                    Orden de los bloques ({orderedMergeQuizzes.length} evaluaciones)
                  </span>
                  <span
                    className={`font-mono font-bold px-2 py-0.5 rounded border ${
                      orderedMergeQuestionsCount > 50
                        ? 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-800'
                        : 'tq-accent-soft tq-border'
                    }`}
                  >
                    {orderedMergeQuestionsCount} / 50 preguntas máx.
                  </span>
                </div>

                <div className="space-y-2">
                  {orderedMergeQuizzes.map((q, idx) => (
                    <div
                      key={q.id}
                      className="p-2.5 rounded-xl tq-subtle border tq-border flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold tq-accent-soft px-1.5 py-0.5 rounded border tq-border">
                            #{idx + 1}
                          </span>
                          <span className="font-bold tq-text-accent text-[11px]">{q.oaCode}</span>
                          <span className="text-[11px] tq-text-muted font-mono">
                            ({q.questions.length} preg.)
                          </span>
                        </div>
                        <p className="font-semibold tq-text truncate mt-0.5">{q.title}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveMergeQuiz(idx, -1)}
                          className="p-1.5 rounded-lg tq-card border tq-border hover:border-[var(--tq-border-strong)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                          title="Subir bloque"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === orderedMergeQuizzes.length - 1}
                          onClick={() => moveMergeQuiz(idx, 1)}
                          className="p-1.5 rounded-lg tq-card border tq-border hover:border-[var(--tq-border-strong)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                          title="Bajar bloque"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromMergeModal(q.id)}
                          className="p-1.5 rounded-lg tq-card border tq-border text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                          title="Quitar de la combinación"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {orderedMergeQuizzes.length < 2 && (
                <div className="p-3 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-100 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>Necesitas al menos 2 evaluaciones para poder juntarlas.</span>
                </div>
              )}

              {orderedMergeQuestionsCount > 50 && (
                <div className="p-3 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-950 dark:text-rose-100 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
                  <span>
                    La suma actual es de <strong>{orderedMergeQuestionsCount} preguntas</strong> y el máximo permitido por evaluación es <strong>50 preguntas</strong>. Quita alguna evaluación para continuar.
                  </span>
                </div>
              )}

              <div>
                <label htmlFor="merge-quiz-title" className="block font-bold tq-text-2 mb-1">
                  Título de la nueva evaluación combinada:
                </label>
                <input
                  id="merge-quiz-title"
                  type="text"
                  value={mergeTitle}
                  onChange={e => setMergeTitle(e.target.value)}
                  maxLength={180}
                  className="w-full tq-input border rounded-xl px-3 py-2 text-xs font-medium focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="merge-quiz-deadline" className="block font-bold tq-text-2 mb-1">
                    Fecha límite de entrega:
                  </label>
                  <input
                    id="merge-quiz-deadline"
                    type="date"
                    value={mergeDeadline}
                    onChange={e => setMergeDeadline(e.target.value)}
                    className="w-full tq-input border rounded-xl px-3 py-2 text-xs font-medium tabular-nums focus:outline-hidden"
                  />
                </div>
                <div>
                  <label htmlFor="merge-quiz-timelimit" className="block font-bold tq-text-2 mb-1">
                    Tiempo límite (min, 0 = sin límite):
                  </label>
                  <input
                    id="merge-quiz-timelimit"
                    type="number"
                    min={0}
                    max={240}
                    value={mergeTimeLimit}
                    onChange={e => setMergeTimeLimit(Number(e.target.value))}
                    className="w-full tq-input border rounded-xl px-3 py-2 text-xs font-medium tabular-nums focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl tq-subtle border tq-border tq-text-2 text-[11px]">
                Cada pregunta conservará su <strong>OA individual</strong> para el desglose de resultados por objetivo, y el nuevo examen se creará con un código propio para <strong>{selectedCourse?.section || 'este curso'}</strong>.
              </div>
            </div>

            <div className="px-5 sm:px-6 py-3.5 border-t tq-border flex flex-wrap items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsMergeModalOpen(false)}
                className="px-4 py-2 tq-muted hover:opacity-85 tq-text-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={
                  orderedMergeQuizzes.length < 2 ||
                  orderedMergeQuestionsCount < 1 ||
                  orderedMergeQuestionsCount > 50 ||
                  mergeTitle.trim().length < 2
                }
                onClick={handleConfirmMergeQuizzes}
                className="px-4 py-2 tq-btn-primary text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Crear evaluación combinada ({orderedMergeQuestionsCount} preg.)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
