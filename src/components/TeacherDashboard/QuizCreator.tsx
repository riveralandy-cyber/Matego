import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { MINEDUC_OBJECTIVES } from '../../data/mineducCurriculum';
import { generateQuestionsForOA, generateSingleUniqueQuestion } from '../../utils/questionGenerator';
import { formatAxisName, formatGradeLevelName } from '../../utils/chileanGrades';
import { ThematicAxis, DifficultyLevel, Question, QuizAssignment } from '../../types';
import { MathVisuals } from '../QuizTaker/MathVisuals';
import { MathText } from '../MathText';
import { RefreshCw, Check, Shuffle, Edit3, ShieldCheck, X, List, LayoutGrid, Eye, UserCheck, Printer } from 'lucide-react';
import { StudentExceptionsModal } from './StudentExceptionsModal';
import { PrintableQuizModal } from './PrintableQuizModal';
import { describeQuizExceptions } from '../../utils/quizExceptions';
import {
  MINEDUC_SKILLS,
  MINEDUC_SKILL_META,
  MineducSkill,
  getQuestionMineducSkill,
  summarizeMineducSkills,
} from '../../utils/mineducSkills';

export const QuizCreator: React.FC = () => {
  const {
    courses,
    selectedCourseId,
    setSelectedCourseId,
    addQuizAssignment,
    setActiveTeacherTab,
    activeOAForCreation,
    setActiveOAForCreation,
    currentTeacher,
    teacherStudents,
  } = useApp();

  const selectedCourse = courses.find(c => c.id === selectedCourseId);
  const gradeLevel = selectedCourse?.grade || '1_basico';

  // Filter available OAs for this grade
  const availableOAs = MINEDUC_OBJECTIVES.filter(oa => oa.grade === gradeLevel);

  const [selectedOA, setSelectedOA] = useState<string>(activeOAForCreation || availableOAs[0]?.code || 'OA 02');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('progresivo');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [deadline, setDeadline] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 10);
    return d.toISOString().split('T')[0];
  });
  const [timeLimitMinutes, setTimeLimitMinutes] = useState<number>(20);
  const [customTitle, setCustomTitle] = useState<string>('');

  const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>([]);
  const [activePreviewIndex, setActivePreviewIndex] = useState<number>(0);
  const [previewMode, setPreviewMode] = useState<'card' | 'list'>('card');
  const [showIndicators, setShowIndicators] = useState<boolean>(true);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [isEditingModalOpen, setIsEditingModalOpen] = useState<boolean>(false);
  const [draftTargetStudentIds, setDraftTargetStudentIds] = useState<string[]>([]);
  const [draftExemptStudentIds, setDraftExemptStudentIds] = useState<string[]>([]);
  const [isExceptionsModalOpen, setIsExceptionsModalOpen] = useState<boolean>(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState<boolean>(false);

  const currentOAObj = availableOAs.find(oa => oa.code === selectedOA) || availableOAs[0];
  const courseStudents = teacherStudents.filter(s => s.courseId === selectedCourse?.id);

  useEffect(() => {
    setDraftTargetStudentIds([]);
    setDraftExemptStudentIds([]);
  }, [selectedCourseId]);

  // Consume activeOAForCreation if redirected from CurriculumView
  useEffect(() => {
    if (activeOAForCreation) {
      setSelectedOA(activeOAForCreation);
      setActiveOAForCreation(null);
    }
  }, [activeOAForCreation]);

  // Sync selectedOA when switching grades
  useEffect(() => {
    if (!availableOAs.some(oa => oa.code === selectedOA)) {
      if (availableOAs[0]) {
        setSelectedOA(availableOAs[0].code);
      }
    }
  }, [gradeLevel, availableOAs, selectedOA]);

  // Auto-generate questions whenever course, OA, difficulty or count changes
  useEffect(() => {
    if (!selectedCourse || !currentOAObj) {
      setGeneratedQuestions([]);
      setActivePreviewIndex(0);
      return;
    }
    const questions = generateQuestionsForOA({
      grade: gradeLevel,
      oaCode: currentOAObj.code,
      difficulty,
      count: questionCount,
    });
    setGeneratedQuestions(questions);
    setActivePreviewIndex(0);

    if (!customTitle || customTitle.startsWith('Evaluación:') || customTitle.startsWith('Evaluación MateClic:')) {
      setCustomTitle(`Evaluación MateClic: ${currentOAObj.title}`);
    }
  }, [selectedCourseId, selectedCourse, gradeLevel, selectedOA, difficulty, questionCount]);

  const handleRegenerate = () => {
    if (!currentOAObj) return;
    const questions = generateQuestionsForOA({
      grade: gradeLevel,
      oaCode: currentOAObj.code,
      difficulty,
      count: questionCount,
    });
    setGeneratedQuestions(questions);
    setActivePreviewIndex(0);
  };

  const handleReplaceSingleQuestion = (indexToReplace: number) => {
    if (!currentOAObj) return;
    const otherQuestions = generatedQuestions.filter((_, idx) => idx !== indexToReplace);
    const replacement = generateSingleUniqueQuestion({
      grade: gradeLevel,
      oaCode: currentOAObj.code,
      difficulty,
      existingQuestions: otherQuestions,
      index: indexToReplace + 1,
    });

    setGeneratedQuestions(prev => {
      const updated = [...prev];
      updated[indexToReplace] = replacement;
      return updated;
    });
  };

  const handleOpenEditModal = (q: Question, idx?: number) => {
    if (typeof idx === 'number') {
      setActivePreviewIndex(idx);
    }
    setEditingQuestion({
      ...q,
      simceSkill: getQuestionMineducSkill(q, currentOAObj?.axis),
    });
    setIsEditingModalOpen(true);
  };

  const handleSaveEditedQuestion = () => {
    if (!editingQuestion) return;
    setGeneratedQuestions(prev =>
      prev.map((q, idx) => (idx === activePreviewIndex ? editingQuestion : q))
    );
    setIsEditingModalOpen(false);
  };

  const handleSaveAndAssign = () => {
    if (!selectedCourse) return;

    const quizCode = `QUIZ-${Math.floor(1000 + Math.random() * 9000)}`;
    const newQuiz: QuizAssignment = {
      id: `quiz_${Date.now()}`,
      code: quizCode,
      title: customTitle.trim() || `Evaluación ${currentOAObj.code}`,
      courseId: selectedCourse.id,
      teacherId: currentTeacher.id,
      teacherName: currentTeacher.name,
      gradeLevel: selectedCourse.grade,
      axis: currentOAObj.axis,
      oaCode: currentOAObj.code,
      difficulty,
      totalQuestions: generatedQuestions.length,
      deadline,
      timeLimitMinutes,
      questions: generatedQuestions,
      createdAt: new Date().toISOString().split('T')[0],
      targetStudentIds: draftTargetStudentIds,
      exemptStudentIds: draftExemptStudentIds,
    };

    addQuizAssignment(newQuiz);
    setActiveTeacherTab('quizzes');
  };

  const exceptionSummary = describeQuizExceptions(
    { targetStudentIds: draftTargetStudentIds, exemptStudentIds: draftExemptStudentIds },
    courseStudents
  );

  const mineducSkillBreakdown = summarizeMineducSkills(
    generatedQuestions,
    currentOAObj?.axis
  );
  const mcCount = generatedQuestions.filter(q => q.questionType === 'multiple_choice').length;
  const numCount = generatedQuestions.filter(q => q.questionType === 'numeric').length;
  const picCount = generatedQuestions.filter(q => q.questionType === 'pictogram_builder').length;
  const stemCount = generatedQuestions.filter(q => q.questionType === 'stem_leaf_builder').length;
  const tensCount = generatedQuestions.filter(q => q.questionType === 'tens_grouping_builder').length;
  const extraInteractiveCount = generatedQuestions.filter(
    q =>
      q.questionType === 'tally_table_builder' ||
      q.questionType === 'line_select_builder' ||
      q.questionType === 'classify_builder' ||
      q.questionType === 'balance_dots_builder'
  ).length;
  const visualCount = generatedQuestions.filter(q => q.visualType && q.visualType !== 'none').length;

  const formatQuestionTypeLabel = (qt: Question['questionType']) =>
    qt === 'multiple_choice'
      ? 'Alternativas'
      : qt === 'pictogram_builder'
      ? 'Pictograma Interactivo'
      : qt === 'stem_leaf_builder'
      ? 'Tallo y Hojas Interactivo'
      : qt === 'tens_grouping_builder'
      ? 'Agrupación Interactiva'
      : qt === 'tally_table_builder'
      ? 'Tabla Interactiva'
      : qt === 'line_select_builder'
      ? 'Selección Interactiva de Líneas'
      : qt === 'classify_builder'
      ? 'Clasificación Interactiva'
      : qt === 'balance_dots_builder'
      ? 'Balanza Interactiva'
      : 'Respuesta Numérica';

  return (
    <div translate="no" className="notranslate space-y-3.5 min-w-0">
      {/* Top Title */}
      <div className="tq-card border rounded-xl p-3.5 sm:p-4 shadow-xs">
        <h1 className="text-lg font-bold tq-text">
          Crear Nueva Evaluación MateClic
        </h1>
        <p className="text-xs tq-text-muted mt-0.5">
          Configura los contenidos curriculares MINEDUC, el nivel de dificultad y asigna una fecha límite para tus estudiantes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-w-0">
        {/* Left Form: Parameters (5 cols) */}
        <div className="lg:col-span-5 tq-card border rounded-xl p-4 shadow-xs space-y-3 min-w-0">
          <h2 className="text-sm font-bold tq-text border-b tq-border pb-2">
            1. Parámetros Pedagógicos
          </h2>

          {/* Course select */}
          <div>
            <label className="block text-xs font-semibold tq-text-2 mb-1">
              Curso Destino:
            </label>
            <select
              value={selectedCourseId}
              onChange={e => setSelectedCourseId(e.target.value)}
              className={`w-full text-xs border tq-input rounded-lg p-2.5 font-medium focus:outline-hidden ${
                !selectedCourse ? 'border-[var(--tq-border-strong)] ring-2 ring-[var(--tq-accent)]/20' : ''
              }`}
            >
              <option value="">-- Selecciona un curso --</option>
              {courses.map(c => {
                const myCount = teacherStudents.filter(s => s.courseId === c.id).length;
                return (
                  <option key={c.id} value={c.id}>
                    {c.section} · {myCount > 0 ? `${myCount} alumnos en tu lista` : 'Sin lista cargada'}
                  </option>
                );
              })}
            </select>
          </div>

          {/* OA MINEDUC select */}
          <div>
            <label className="block text-xs font-semibold tq-text-2 mb-1">
              Objetivo de Aprendizaje (OA MINEDUC):
            </label>
            <select
              value={selectedCourse ? selectedOA : ''}
              disabled={!selectedCourse}
              onChange={e => setSelectedOA(e.target.value)}
              className="w-full text-xs border tq-input rounded-lg p-2.5 font-medium focus:outline-hidden disabled:opacity-55 disabled:cursor-not-allowed"
            >
              {!selectedCourse ? (
                <option value="">Primero selecciona un curso destino...</option>
              ) : (
                availableOAs.map(oa => (
                  <option key={oa.code} value={oa.code}>
                    {oa.code}: {oa.title} ({formatAxisName(oa.axis)})
                  </option>
                ))
              )}
            </select>
            {selectedCourse && currentOAObj && (
              <div className="mt-1.5 space-y-1.5">
                <p className="text-[11px] tq-text-muted p-2 tq-subtle rounded border tq-border italic">
                  {currentOAObj.description}
                </p>
                {currentOAObj.indicators && currentOAObj.indicators.length > 0 && (
                  <div className="p-2.5 tq-subtle rounded-lg border tq-border">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold tq-text-2">
                        Indicadores MINEDUC del Objetivo ({currentOAObj.indicators.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowIndicators(prev => !prev)}
                        className="text-[11px] font-semibold tq-text-accent hover:underline cursor-pointer"
                      >
                        {showIndicators ? 'Ocultar' : 'Mostrar'}
                      </button>
                    </div>
                    {showIndicators && (
                      <ul className="mt-1.5 space-y-1 max-h-28 overflow-y-auto pr-1 text-[11px] tq-text-muted list-disc list-inside">
                        {currentOAObj.indicators.map((ind, i) => (
                          <li key={i} className="leading-snug">
                            {ind}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Difficulty Level */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold tq-text-2">
                Nivel Pedagógico de Dificultad:
              </label>
              <span className="text-[11px] font-medium tq-accent-soft px-2 py-0.5 rounded-full border tq-border">
                {difficulty === 'progresivo'
                  ? 'Progresión 1 ➔ 2 ➔ 3'
                  : difficulty === 'facil'
                  ? 'Nivel 1: Ejercitación'
                  : difficulty === 'medio'
                  ? 'Nivel 2: Aplicación'
                  : 'Nivel 3: Problemas'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-2">
              <button
                type="button"
                onClick={() => setDifficulty('facil')}
                className={`p-2.5 text-left rounded-xl border transition-all cursor-pointer ${
                  difficulty === 'facil'
                    ? 'border-[var(--tq-accent)] tq-tint tq-text shadow-2xs ring-1 ring-[var(--tq-accent)]'
                    : 'tq-card border-[var(--tq-border)] tq-text-2 hover:border-[var(--tq-border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs">Nivel 1: Ejercitación Básica</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 rounded">Directo</span>
                </div>
                <p className="text-[11px] tq-text-muted mt-0.5">Cálculo directo, algoritmos y conceptos esenciales.</p>
              </button>

              <button
                type="button"
                onClick={() => setDifficulty('medio')}
                className={`p-2.5 text-left rounded-xl border transition-all cursor-pointer ${
                  difficulty === 'medio'
                    ? 'border-[var(--tq-accent)] tq-tint tq-text shadow-2xs ring-1 ring-[var(--tq-accent)]'
                    : 'tq-card border-[var(--tq-border)] tq-text-2 hover:border-[var(--tq-border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs">Nivel 2: Aplicación Intermedia</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-200 rounded">Incógnitas</span>
                </div>
                <p className="text-[11px] tq-text-muted mt-0.5">Términos faltantes, propiedades y relaciones.</p>
              </button>

              <button
                type="button"
                onClick={() => setDifficulty('dificil')}
                className={`p-2.5 text-left rounded-xl border transition-all cursor-pointer ${
                  difficulty === 'dificil'
                    ? 'border-[var(--tq-accent)] tq-tint tq-text shadow-2xs ring-1 ring-[var(--tq-accent)]'
                    : 'tq-card border-[var(--tq-border)] tq-text-2 hover:border-[var(--tq-border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs">Nivel 3: Resolución de Problemas</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-200 rounded">Contextualizado</span>
                </div>
                <p className="text-[11px] tq-text-muted mt-0.5">Problemas cotidianos reales en $ CLP y vida escolar.</p>
              </button>

              <button
                type="button"
                onClick={() => setDifficulty('progresivo')}
                className={`p-2.5 text-left rounded-xl border transition-all cursor-pointer ${
                  difficulty === 'progresivo'
                    ? 'border-[var(--tq-accent)] tq-tint tq-text shadow-2xs ring-1 ring-[var(--tq-accent)]'
                    : 'tq-card border-[var(--tq-border)] tq-text-2 hover:border-[var(--tq-border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs">Modo Progresivo (Nivel 1 al 3)</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-200 rounded">Recomendado</span>
                </div>
                <p className="text-[11px] tq-text-muted mt-0.5">Inicia en ejercitación básica y avanza hacia problemas.</p>
              </button>
            </div>

            {/* Explanatory pedagogical route */}
            <div className="p-2.5 tq-subtle border rounded-lg text-[11px] tq-text-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--tq-accent)] shrink-0" />
              <span>
                {difficulty === 'progresivo'
                  ? 'El examen comenzará con ejercitación básica directa en los primeros ejercicios, avanzará a aplicación intermedia y finalizará con resolución de problemas contextualizados.'
                  : difficulty === 'facil'
                  ? 'Todas las preguntas serán de ejercitación directa y cálculo procedimental para afianzar la mecánica del objetivo.'
                  : difficulty === 'medio'
                  ? 'Todas las preguntas requerirán aplicar propiedades, encontrar términos faltantes o establecer relaciones.'
                  : 'Todas las preguntas serán problemas narrativos de la vida real que exigen modelar y resolver la situación.'}
              </span>
            </div>
          </div>

          {/* Number of exercises: 5 to 20 */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold tq-text-2">
                Cantidad de Ejercicios:
              </label>
              <span className="font-mono text-xs font-bold tq-text-accent">
                {questionCount} ejercicios
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1">
              {[5, 8, 10, 12, 15, 20].map(cnt => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuestionCount(cnt)}
                  className={`py-1.5 text-xs font-mono font-bold rounded border transition-colors cursor-pointer ${
                    questionCount === cnt
                      ? 'border-[var(--tq-accent)] tq-btn-primary'
                      : 'tq-card border-[var(--tq-border)] tq-text-2 hover:bg-[var(--tq-subtle-bg)]'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>

          {/* Title & Deadline */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block text-xs font-semibold tq-text-2 mb-1">
                Fecha Límite:
              </label>
              <input
                type="date"
                value={deadline}
                onChange={e => setDeadline(e.target.value)}
                className="w-full text-xs border tq-input rounded-lg p-2 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold tq-text-2 mb-1">
                Límite de Tiempo:
              </label>
              <select
                value={timeLimitMinutes}
                onChange={e => setTimeLimitMinutes(Number(e.target.value))}
                className="w-full text-xs border tq-input rounded-lg p-2 focus:outline-hidden"
              >
                <option value={0}>Sin límite</option>
                <option value={10}>10 minutos</option>
                <option value={15}>15 minutos</option>
                <option value={20}>20 minutos</option>
                <option value={30}>30 minutos</option>
                <option value={45}>45 minutos</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold tq-text-2 mb-1">
              Nombre de la Evaluación:
            </label>
            <input
              type="text"
              value={customTitle}
              onChange={e => setCustomTitle(e.target.value)}
              placeholder="Ej: Control Formativo 2 - Tablas"
              className="w-full text-xs border tq-input rounded-lg p-2.5 focus:outline-hidden"
            />
          </div>

          {/* Exceptions Summary & Action to publish */}
          <div className="pt-3 border-t tq-border space-y-2.5">
            <div className="p-2.5 tq-subtle border tq-border rounded-xl flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-bold tq-text-muted block">
                  Destinatarios
                </span>
                <span
                  className={`font-bold truncate block ${
                    exceptionSummary.hasExceptions ? 'tq-text-accent' : 'tq-text'
                  }`}
                  title={exceptionSummary.detailText}
                >
                  {exceptionSummary.detailText}
                </span>
              </div>
              <button
                type="button"
                disabled={!selectedCourse}
                onClick={() => setIsExceptionsModalOpen(true)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  exceptionSummary.hasExceptions
                    ? 'tq-tint border-[var(--tq-border-strong)] tq-text-accent'
                    : 'tq-card tq-border tq-text-2 hover:border-[var(--tq-border-strong)]'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Excepciones</span>
              </button>
            </div>

            <button
              type="button"
              disabled={!selectedCourse || generatedQuestions.length === 0}
              onClick={handleSaveAndAssign}
              className="w-full py-2.5 tq-btn-primary disabled:opacity-45 disabled:cursor-not-allowed font-semibold text-xs md:text-sm rounded-lg shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>
                {!selectedCourse
                  ? 'Selecciona un curso para publicar'
                  : exceptionSummary.hasExceptions
                  ? `Publicar y Asignar (${exceptionSummary.badgeLabel})`
                  : 'Publicar y Asignar al Curso'}
              </span>
            </button>
          </div>
        </div>

        {/* Right Panel: Interactive Question Preview (7 cols) */}
        <div className="lg:col-span-7 tq-card border rounded-xl p-4 shadow-xs flex flex-col justify-between min-w-0">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b tq-border pb-3 mb-3 gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-bold tq-text">
                    2. Vista Previa de Ejercicios MateClic
                  </h2>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full">
                    <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    Sin Repetición
                  </span>
                </div>
                <p className="text-xs tq-text-muted mt-1 tabular-nums">
                  Formato:{' '}
                  {mcCount} alternativas
                  {' · '}
                  {numCount} numéricas
                  {picCount > 0 ? ` · ${picCount} pictograma interactivo` : ''}
                  {stemCount > 0 ? ` · ${stemCount} tallo y hojas interactivo` : ''}
                  {tensCount > 0 ? ` · ${tensCount} agrupación interactiva` : ''}
                  {extraInteractiveCount > 0 ? ` · ${extraInteractiveCount} actividad interactiva` : ''}
                  {visualCount > 0 ? ` · ${visualCount} con apoyo visual` : ''}
                </p>
                {mineducSkillBreakdown.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="font-bold tq-text-2">Habilidades MINEDUC:</span>
                    {mineducSkillBreakdown.map(({ skill, count }) => (
                      <span
                        key={skill}
                        title={MINEDUC_SKILL_META[skill].description}
                        className={`px-2 py-0.5 rounded border font-semibold tabular-nums ${MINEDUC_SKILL_META[skill].badgeClass}`}
                      >
                        {skill}: {count}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg border tq-border p-0.5 tq-subtle" role="group" aria-label="Modo de vista previa">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('card')}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md flex items-center gap-1 transition-colors cursor-pointer ${
                      previewMode === 'card' ? 'tq-btn-primary shadow-2xs' : 'tq-text-2 hover:tq-text'
                    }`}
                  >
                    <LayoutGrid className="w-3 h-3" />
                    <span>Tarjeta</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('list')}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md flex items-center gap-1 transition-colors cursor-pointer ${
                      previewMode === 'list' ? 'tq-btn-primary shadow-2xs' : 'tq-text-2 hover:tq-text'
                    }`}
                  >
                    <List className="w-3 h-3" />
                    <span>Lista Completa ({generatedQuestions.length})</span>
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!selectedCourse}
                  onClick={() => setIsExceptionsModalOpen(true)}
                  className={`px-3 py-1.5 text-xs border rounded-lg flex items-center gap-1.5 transition-colors font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    exceptionSummary.hasExceptions
                      ? 'tq-tint border-[var(--tq-border-strong)] tq-text-accent'
                      : 'tq-card tq-border tq-text-2 hover:border-[var(--tq-border-strong)]'
                  }`}
                  title="Elegir estudiantes específicos o marcar exentos antes de publicar"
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
                  disabled={!selectedCourse || generatedQuestions.length === 0}
                  onClick={() => setIsPrintModalOpen(true)}
                  className="px-3 py-1.5 text-xs tq-tint border border-[var(--tq-border-strong)] tq-text-accent hover:opacity-90 disabled:opacity-45 disabled:cursor-not-allowed rounded-lg flex items-center gap-1.5 transition-colors font-bold cursor-pointer"
                  title="Imprimir prueba con membrete o descargar en PDF / Word"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Imprimir / PDF / Word</span>
                </button>

                <button
                  type="button"
                  disabled={!selectedCourse}
                  onClick={handleRegenerate}
                  className="px-3 py-1.5 text-xs tq-text-2 tq-muted hover:opacity-85 disabled:opacity-45 disabled:cursor-not-allowed rounded-lg flex items-center gap-1.5 transition-colors font-medium cursor-pointer"
                  title="Generar otro set completo de ejercicios aleatorios"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Regenerar</span>
                </button>
              </div>
            </div>

            {!selectedCourse ? (
              <div className="p-8 sm:p-10 text-center tq-subtle border tq-border rounded-xl space-y-2">
                <p className="text-sm font-bold tq-text">
                  Selecciona un Curso Destino para comenzar
                </p>
                <p className="text-xs tq-text-muted max-w-md mx-auto">
                  Elige el curso en el panel izquierdo (o en el selector superior del menú lateral) para cargar sus Objetivos de Aprendizaje MINEDUC y generar la vista previa de ejercicios.
                </p>
              </div>
            ) : previewMode === 'list' ? (
              <div className="border tq-border rounded-xl divide-y tq-border max-h-[540px] overflow-y-auto">
                {generatedQuestions.map((q, idx) => {
                  const qSkill = getQuestionMineducSkill(q, currentOAObj?.axis);
                  const qSkillMeta = MINEDUC_SKILL_META[qSkill];
                  return (
                  <div key={`${q.id}-${idx}`} className="p-3 hover:bg-[var(--tq-subtle-bg)] transition-colors space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="font-mono font-bold px-1.5 py-0.5 rounded tq-muted tq-text tabular-nums">
                          #{String(idx + 1).padStart(2, '0')}
                        </span>
                        <span
                          title={qSkillMeta.description}
                          className={`px-2 py-0.5 rounded border font-bold ${qSkillMeta.badgeClass}`}
                        >
                          Habilidad MINEDUC: {qSkill}
                        </span>
                        {q.categoryLabel && (
                          <span className="tq-subtle tq-text-2 border tq-border px-2 py-0.5 rounded font-medium">
                            {q.categoryLabel}
                          </span>
                        )}
                        <span className="font-mono tq-text-muted">
                          {formatQuestionTypeLabel(q.questionType)}
                        </span>
                        {q.visualType && q.visualType !== 'none' && (
                          <span className="font-medium tq-text-accent">· Gráfico/Visual</span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setActivePreviewIndex(idx);
                            setPreviewMode('card');
                          }}
                          className="px-2 py-1 text-[11px] font-semibold tq-subtle tq-text-2 border tq-border rounded-md flex items-center gap-1 hover:opacity-85 cursor-pointer"
                          title="Ver vista detallada con gráfico"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Ver</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReplaceSingleQuestion(idx)}
                          className="px-2 py-1 text-[11px] font-semibold tq-accent-soft border tq-border rounded-md flex items-center gap-1 hover:opacity-85 cursor-pointer"
                          title="Cambiar solo este ejercicio por otro distinto"
                        >
                          <Shuffle className="w-3 h-3" />
                          <span>Cambiar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(q, idx)}
                          className="px-2 py-1 text-[11px] font-semibold tq-subtle tq-text-2 border tq-border rounded-md flex items-center gap-1 hover:opacity-85 cursor-pointer"
                          title="Editar pregunta o respuesta"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Editar</span>
                        </button>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm font-medium tq-text leading-snug">
                      <MathText text={q.prompt} />
                      {q.context ? (
                        <span className="ml-2 font-mono font-bold tq-text-accent"><MathText text={q.context} /></span>
                      ) : null}
                    </p>

                    <div className="text-[11px] tq-text-muted flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>
                        Respuesta:{' '}
                        <strong className="font-mono text-emerald-700 dark:text-emerald-300">
                          <MathText text={q.correctAnswer} />
                        </strong>
                      </span>
                      {q.questionType === 'multiple_choice' && q.options && (
                        <span>Alternativas: <MathText text={q.options.join(' | ')} /></span>
                      )}
                    </div>
                  </div>
                  );
                })}
              </div>
            ) : (
              <>
                {/* Question selector tabs */}
                <div className="flex flex-wrap items-center gap-1.5 mb-4">
                  <span className="text-[11px] font-bold tq-text-muted mr-1">Pregunta:</span>
                  {generatedQuestions.map((q, idx) => {
                    const tabSkill = getQuestionMineducSkill(q, currentOAObj?.axis);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActivePreviewIndex(idx)}
                        className={`w-7 h-7 rounded text-xs font-mono font-bold transition-all cursor-pointer tabular-nums ${
                          activePreviewIndex === idx
                            ? 'tq-btn-primary shadow-xs scale-105'
                            : 'tq-muted hover:opacity-85 tq-text-2'
                        }`}
                        title={`Pregunta ${idx + 1} · Habilidad MINEDUC: ${tabSkill}${q.categoryLabel ? ` · ${q.categoryLabel}` : ''}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                {/* Currently selected question card */}
                {generatedQuestions[activePreviewIndex] && (() => {
                  const activeQ = generatedQuestions[activePreviewIndex];
                  const activeSkill = getQuestionMineducSkill(activeQ, currentOAObj?.axis);
                  const activeSkillMeta = MINEDUC_SKILL_META[activeSkill];
                  return (
                  <div
                    key={`qc-preview-${activeQ.id}-${activePreviewIndex}`}
                    className="p-5 border-2 tq-border rounded-2xl tq-card shadow-2xs space-y-4 min-h-[300px]"
                  >
                    {/* Header of the card */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs border-b tq-border pb-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold tq-text tq-muted px-2 py-0.5 rounded-md tabular-nums">
                          Ejercicio {activePreviewIndex + 1} de {generatedQuestions.length}
                        </span>
                        <span
                          title={activeSkillMeta.description}
                          className={`px-2.5 py-0.5 rounded-md border text-[11px] font-bold ${activeSkillMeta.badgeClass}`}
                        >
                          Habilidad MINEDUC: {activeSkill}
                        </span>
                        {activeQ.categoryLabel && (
                          <span className="tq-subtle tq-text-2 border tq-border px-2 py-0.5 rounded-md text-[11px] font-medium">
                            {activeQ.categoryLabel}
                          </span>
                        )}
                        <span className="font-mono text-[11px] tq-text-muted hidden sm:inline">
                          {formatQuestionTypeLabel(activeQ.questionType)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleReplaceSingleQuestion(activePreviewIndex)}
                          className="px-2.5 py-1 text-[11px] font-bold tq-accent-soft border tq-border rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                          title="Cambiar este ejercicio por otro diferente sin alterar el resto de la prueba"
                        >
                          <Shuffle className="w-3 h-3" />
                          <span>Cambiar solo esta pregunta</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(generatedQuestions[activePreviewIndex], activePreviewIndex)}
                          className="px-2.5 py-1 text-[11px] font-bold tq-subtle tq-text-2 border rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                          title="Personalizar texto o respuesta"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Editar</span>
                        </button>
                      </div>
                    </div>

                    <div className="text-center py-2">
                      <p className="text-base font-semibold tq-text leading-snug">
                        <MathText text={generatedQuestions[activePreviewIndex].prompt} />
                      </p>
                      {generatedQuestions[activePreviewIndex].context && (
                        <div className="mt-2 text-lg font-mono font-bold tq-text-accent tq-tint inline-block px-3.5 py-1.5 rounded-xl border">
                          <MathText text={generatedQuestions[activePreviewIndex].context} />
                        </div>
                      )}
                    </div>

                    {/* Visual */}
                    <MathVisuals
                      key={`qc-vis-${generatedQuestions[activePreviewIndex].id}-${activePreviewIndex}`}
                      visualType={generatedQuestions[activePreviewIndex].visualType}
                      visualData={generatedQuestions[activePreviewIndex].visualData}
                    />

                    {/* Multiple choice options preview if applicable */}
                    {generatedQuestions[activePreviewIndex].questionType === 'multiple_choice' && (
                      <div className="grid grid-cols-2 gap-2 max-w-sm mx-auto">
                        {generatedQuestions[activePreviewIndex].options?.map((opt, oIdx) => {
                          const isCorrect = opt === generatedQuestions[activePreviewIndex].correctAnswer;
                          return (
                            <div
                              key={`${activePreviewIndex}-${oIdx}`}
                              className={`p-2 rounded-xl text-xs text-center border font-medium ${
                                isCorrect
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 font-bold'
                                  : 'tq-subtle border tq-text-2'
                              }`}
                            >
                              <span><MathText text={opt} /></span>
                              {isCorrect ? <span key="ok"> ✓</span> : null}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Correct answer & explanation */}
                    <div className="pt-3 border-t tq-border text-xs space-y-1 tq-subtle p-3 rounded-xl border">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="tq-text-muted font-medium">Respuesta correcta esperada:</span>
                        <span className="font-mono font-black text-emerald-800 dark:text-emerald-200 bg-emerald-100/80 dark:bg-emerald-950/70 px-2.5 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                          <MathText text={generatedQuestions[activePreviewIndex].correctAnswer} />
                        </span>
                      </div>
                      <p className="tq-text-2 mt-1">
                        <strong className="tq-text font-bold">Retroalimentación pedagógica MateClic:</strong>{' '}
                        <MathText text={generatedQuestions[activePreviewIndex].explanation} />
                      </p>
                    </div>
                  </div>
                  );
                })()}
              </>
            )}
          </div>

          {/* Navigation between preview questions (card mode) */}
          {selectedCourse && previewMode === 'card' && generatedQuestions.length > 0 && (
            <div className="flex items-center justify-between pt-4 border-t tq-border mt-4 text-xs">
              <button
                type="button"
                disabled={activePreviewIndex === 0}
                onClick={() => setActivePreviewIndex(prev => prev - 1)}
                className="px-3 py-1.5 font-bold tq-text-2 hover:tq-text disabled:opacity-30 cursor-pointer"
              >
                ← Ejercicio Anterior
              </button>
              <span className="tq-text-muted font-medium tabular-nums">
                Ejercicio {activePreviewIndex + 1} de {generatedQuestions.length}
              </span>
              <button
                type="button"
                disabled={activePreviewIndex === generatedQuestions.length - 1}
                onClick={() => setActivePreviewIndex(prev => prev + 1)}
                className="px-3 py-1.5 font-bold tq-text-2 hover:tq-text disabled:opacity-30 cursor-pointer"
              >
                Siguiente Ejercicio →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Edit Question */}
      {isEditingModalOpen && editingQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-2xs p-4 animate-in fade-in duration-200">
          <div className="tq-card rounded-3xl border-2 shadow-2xl max-w-lg w-full p-6 relative font-sans space-y-4">
            <div className="flex items-center justify-between border-b tq-border pb-3">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 tq-text-accent" />
                <h3 className="text-sm font-bold tq-text">
                  Editar Ejercicio {activePreviewIndex + 1}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingModalOpen(false)}
                className="w-7 h-7 rounded-full tq-muted hover:opacity-80 flex items-center justify-center tq-text-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold tq-text-2 mb-1">
                Enunciado de la Pregunta:
              </label>
              <textarea
                rows={3}
                value={editingQuestion.prompt}
                onChange={e => setEditingQuestion({ ...editingQuestion, prompt: e.target.value })}
                className="w-full text-xs p-2.5 border tq-input rounded-xl focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold tq-text-2 mb-1">
                Contexto o Ecuación (opcional):
              </label>
              <input
                type="text"
                value={editingQuestion.context || ''}
                onChange={e => setEditingQuestion({ ...editingQuestion, context: e.target.value })}
                className="w-full text-xs font-mono p-2 border tq-input rounded-xl focus:outline-hidden"
                placeholder="Ej: (-7) + 15 = ?"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold tq-text-2 mb-1">
                  Respuesta Correcta:
                </label>
                <input
                  type="text"
                  value={editingQuestion.correctAnswer}
                  onChange={e => setEditingQuestion({ ...editingQuestion, correctAnswer: e.target.value })}
                  className="w-full text-xs font-mono font-bold p-2 border tq-input rounded-xl focus:outline-hidden text-emerald-700 dark:text-emerald-300"
                />
              </div>

              <div>
                <label className="block text-xs font-bold tq-text-2 mb-1">
                  Habilidad MINEDUC:
                </label>
                <select
                  value={getQuestionMineducSkill(editingQuestion, currentOAObj?.axis)}
                  onChange={e =>
                    setEditingQuestion({
                      ...editingQuestion,
                      simceSkill: e.target.value as MineducSkill,
                    })
                  }
                  className="w-full text-xs p-2 border tq-input rounded-xl focus:outline-hidden font-semibold"
                >
                  {MINEDUC_SKILLS.map(skill => (
                    <option key={skill} value={skill}>
                      {skill}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold tq-text-2 mb-1">
                Categoría / Etiqueta:
              </label>
              <input
                type="text"
                value={editingQuestion.categoryLabel || ''}
                onChange={e => setEditingQuestion({ ...editingQuestion, categoryLabel: e.target.value })}
                className="w-full text-xs p-2 border tq-input rounded-xl focus:outline-hidden"
                placeholder="Ej: Problema Cotidiano"
              />
            </div>

            <div>
              <label className="block text-xs font-bold tq-text-2 mb-1">
                Explicación / Retroalimentación:
              </label>
              <textarea
                rows={2}
                value={editingQuestion.explanation}
                onChange={e => setEditingQuestion({ ...editingQuestion, explanation: e.target.value })}
                className="w-full text-xs p-2.5 border tq-input rounded-xl focus:outline-hidden"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2 border-t tq-border">
              <button
                type="button"
                onClick={() => setIsEditingModalOpen(false)}
                className="px-3.5 py-2 text-xs font-bold tq-text-2 hover:bg-[var(--tq-muted-bg)] rounded-xl transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveEditedQuestion}
                className="px-4 py-2 text-xs font-bold tq-btn-primary rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Guardar Cambios
              </button>
            </div>
          </div>
        </div>
      )}

      <StudentExceptionsModal
        isOpen={isExceptionsModalOpen}
        courseSection={selectedCourse?.section || 'Curso'}
        quizTitle={customTitle.trim() || currentOAObj?.code}
        students={courseStudents}
        initialTargetStudentIds={draftTargetStudentIds}
        initialExemptStudentIds={draftExemptStudentIds}
        onClose={() => setIsExceptionsModalOpen(false)}
        onSave={(nextTargets, nextExempts) => {
          setDraftTargetStudentIds(nextTargets);
          setDraftExemptStudentIds(nextExempts);
        }}
      />

      <PrintableQuizModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        title={customTitle.trim() || `Evaluación ${currentOAObj?.code || ''}`}
        oaCode={currentOAObj?.code || selectedOA}
        gradeLevel={gradeLevel}
        courseSection={selectedCourse?.section}
        timeLimitMinutes={timeLimitMinutes}
        questions={generatedQuestions}
        teacher={currentTeacher}
        academicYear={selectedCourse?.academicYear}
      />
    </div>
  );
};
