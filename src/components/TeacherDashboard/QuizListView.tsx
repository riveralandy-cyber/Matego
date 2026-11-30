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
  const [exceptionsNotice, setExceptionsNotice] = useState<{
    title: string;
    courseSection: string;
    summaryText: string;
  } | null>(null);

  useEffect(() => {
    if (!quizToAssignOther) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQuizToAssignOther(null);
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [quizToAssignOther]);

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

            return (
              <div
                key={quiz.id}
                className="tq-card border hover:border-[var(--tq-border-strong)] rounded-xl p-5 shadow-xs flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-1.5">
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
              deleteQuizAttempt(attId);
              setSelectedAttemptIdForDetail(null);
            }}
          />
        );
      })()}
    </div>
  );
};
