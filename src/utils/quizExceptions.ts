import { QuizAssignment, Student } from '../types';

export function isQuizVisibleToStudent(
  quiz: Pick<QuizAssignment, 'targetStudentIds' | 'exemptStudentIds'>,
  studentId: string
): boolean {
  if (quiz.targetStudentIds && quiz.targetStudentIds.length > 0) {
    return quiz.targetStudentIds.includes(studentId);
  }
  if (quiz.exemptStudentIds && quiz.exemptStudentIds.length > 0) {
    return !quiz.exemptStudentIds.includes(studentId);
  }
  return true;
}

export function getAssignedStudentsForQuiz(
  quiz: Pick<QuizAssignment, 'targetStudentIds' | 'exemptStudentIds'>,
  courseStudents: Student[]
): Student[] {
  if (quiz.targetStudentIds && quiz.targetStudentIds.length > 0) {
    const allowed = new Set(quiz.targetStudentIds);
    return courseStudents.filter(s => allowed.has(s.id));
  }
  if (quiz.exemptStudentIds && quiz.exemptStudentIds.length > 0) {
    const exempt = new Set(quiz.exemptStudentIds);
    return courseStudents.filter(s => !exempt.has(s.id));
  }
  return courseStudents;
}

export function describeQuizExceptions(
  quiz: Pick<QuizAssignment, 'targetStudentIds' | 'exemptStudentIds'>,
  courseStudents: Student[]
): {
  hasExceptions: boolean;
  mode: 'all' | 'only_selected' | 'exempt';
  badgeLabel: string;
  detailText: string;
  assignedCount: number;
} {
  const targets = quiz.targetStudentIds || [];
  const exempts = quiz.exemptStudentIds || [];

  if (targets.length > 0) {
    const matched = courseStudents.filter(s => targets.includes(s.id));
    const names = matched.map(s => s.name);
    const badgeLabel =
      targets.length === 1
        ? `Solo ${names[0] || '1 estudiante'}`
        : `Solo ${targets.length} estudiantes`;
    const detailText =
      names.length > 0
        ? `Solo rinden (${names.length}): ${names.join(', ')}`
        : `Solo rinden ${targets.length} estudiante(s) seleccionado(s)`;
    return {
      hasExceptions: true,
      mode: 'only_selected',
      badgeLabel,
      detailText,
      assignedCount: matched.length || targets.length,
    };
  }

  if (exempts.length > 0) {
    const matched = courseStudents.filter(s => exempts.includes(s.id));
    const names = matched.map(s => s.name);
    const badgeLabel =
      exempts.length === 1
        ? `1 exento (${names[0] || 'alumno'})`
        : `${exempts.length} exentos`;
    const detailText =
      names.length > 0
        ? `Exentos (${names.length}): ${names.join(', ')}`
        : `${exempts.length} estudiante(s) exento(s)`;
    return {
      hasExceptions: true,
      mode: 'exempt',
      badgeLabel,
      detailText,
      assignedCount: Math.max(0, courseStudents.length - matched.length),
    };
  }

  return {
    hasExceptions: false,
    mode: 'all',
    badgeLabel: 'Todo el curso',
    detailText: `Todo el curso (${courseStudents.length} alumnos)`,
    assignedCount: courseStudents.length,
  };
}
