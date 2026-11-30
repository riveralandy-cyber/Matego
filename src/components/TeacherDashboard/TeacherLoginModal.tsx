import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { CloudTeacherProfile } from '../../services/cloudSync';
import {
  Check,
  X,
  GraduationCap,
  LogOut,
  AlertCircle,
  Palette,
  Cloud,
  Trash2,
  UserX,
  Users,
  RefreshCw,
  Search,
  School,
  Save,
} from 'lucide-react';
import { ThemePaletteSelector } from '../ThemePaletteSelector';

export const TeacherLoginModal: React.FC = () => {
  const {
    currentTeacher,
    firebaseUser,
    isTeacherAuthenticated,
    isCloudTeacher,
    isAdminTeacher,
    cloudSyncMessage,
    loginTeacherWithGoogle,
    isTeacherLoginModalOpen,
    setIsTeacherLoginModalOpen,
    updateTeacherProfile,
    logoutTeacher,
    clearTeacherWorkspaceAll,
    deleteOwnTeacherAccount,
    listCloudTeachersForAdmin,
    deleteTeacherAccountAsAdmin,
  } = useApp();

  const [tab, setTab] = useState<'school' | 'theme' | 'admin'>('school');

  // School & teacher profile state
  const [editTeacherName, setEditTeacherName] = useState('');
  const [editSchoolName, setEditSchoolName] = useState('');
  const [editCommune, setEditCommune] = useState('');
  const [editRbd, setEditRbd] = useState('');
  const [isSavingSchool, setIsSavingSchool] = useState(false);

  // Admin state
  const [cloudTeachers, setCloudTeachers] = useState<CloudTeacherProfile[]>([]);
  const [isLoadingCloudTeachers, setIsLoadingCloudTeachers] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [confirmAdminDeleteTarget, setConfirmAdminDeleteTarget] = useState<{
    id: string;
    name: string;
    email: string;
  } | null>(null);
  const [isDeletingTarget, setIsDeletingTarget] = useState(false);

  // Messages & self danger-zone state
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [isClearingAll, setIsClearingAll] = useState(false);
  const [confirmDeleteSelf, setConfirmDeleteSelf] = useState(false);
  const [isDeletingSelf, setIsDeletingSelf] = useState(false);

  const loadCloudTeachers = useCallback(async () => {
    if (!isAdminTeacher) return;
    setIsLoadingCloudTeachers(true);
    setErrorMsg(null);
    try {
      const list = await listCloudTeachersForAdmin();
      setCloudTeachers(list);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudo cargar la lista de docentes registrados.'
      );
    } finally {
      setIsLoadingCloudTeachers(false);
    }
  }, [isAdminTeacher, listCloudTeachersForAdmin]);

  useEffect(() => {
    if (isTeacherLoginModalOpen) {
      setErrorMsg(null);
      setSuccessNotice(null);
      setConfirmClearAll(false);
      setConfirmDeleteSelf(false);
      setConfirmAdminDeleteTarget(null);
      setAdminSearch('');
      setEditTeacherName(currentTeacher?.name || '');
      setEditSchoolName(
        currentTeacher?.schoolName && currentTeacher.schoolName !== 'Mi Establecimiento'
          ? currentTeacher.schoolName
          : ''
      );
      setEditCommune(
        currentTeacher?.commune && currentTeacher.commune !== 'Chile'
          ? currentTeacher.commune
          : ''
      );
      setEditRbd(currentTeacher?.rbd && currentTeacher.rbd !== '-' ? currentTeacher.rbd : '');
      const needsSchoolSetup = !currentTeacher?.schoolName || currentTeacher.schoolName === 'Mi Establecimiento';
      setTab(needsSchoolSetup ? 'school' : 'theme');
    }
  }, [isTeacherLoginModalOpen, currentTeacher]);

  useEffect(() => {
    if (isTeacherLoginModalOpen && tab === 'admin' && isAdminTeacher) {
      void loadCloudTeachers();
    }
  }, [isTeacherLoginModalOpen, tab, isAdminTeacher, loadCloudTeachers]);

  if (!isTeacherLoginModalOpen || !isTeacherAuthenticated) return null;

  const handleSaveSchoolProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessNotice(null);
    setIsSavingSchool(true);
    try {
      const res = await updateTeacherProfile({
        name: editTeacherName,
        schoolName: editSchoolName,
        commune: editCommune,
        rbd: editRbd,
      });
      if (!res.ok) {
        setErrorMsg(res.error || 'No se pudieron guardar los datos del establecimiento.');
        return;
      }
      setSuccessNotice('Datos de tu escuela y perfil docente guardados correctamente.');
    } finally {
      setIsSavingSchool(false);
    }
  };

  const handleDeleteOwnAccount = async () => {
    setIsDeletingSelf(true);
    setErrorMsg(null);
    setSuccessNotice(null);
    try {
      const res = await deleteOwnTeacherAccount();
      if (!res.ok) {
        setErrorMsg(res.error || 'No se pudo eliminar tu cuenta.');
        return;
      }
      setConfirmDeleteSelf(false);
    } finally {
      setIsDeletingSelf(false);
    }
  };

  const handleConfirmAdminDelete = async () => {
    if (!confirmAdminDeleteTarget) return;
    setIsDeletingTarget(true);
    setErrorMsg(null);
    setSuccessNotice(null);
    try {
      const res = await deleteTeacherAccountAsAdmin(
        confirmAdminDeleteTarget.id,
        true
      );
      if (!res.ok) {
        setErrorMsg(res.error || 'No se pudo eliminar la cuenta seleccionada.');
        return;
      }
      const deletedName = confirmAdminDeleteTarget.name;
      setCloudTeachers(prev => prev.filter(t => t.uid !== confirmAdminDeleteTarget.id));
      setConfirmAdminDeleteTarget(null);
      setSuccessNotice(`Cuenta de Prof. ${deletedName} eliminada correctamente.`);
    } finally {
      setIsDeletingTarget(false);
    }
  };

  const normalizedSearch = adminSearch.trim().toLowerCase();
  const filteredCloudTeachers = cloudTeachers.filter(
    t =>
      !normalizedSearch ||
      t.name.toLowerCase().includes(normalizedSearch) ||
      t.email.toLowerCase().includes(normalizedSearch)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="tq-card rounded-3xl shadow-2xl border-2 max-w-lg w-full p-6 sm:p-7 relative font-sans animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
        {/* Close button */}
        <button
          type="button"
          onClick={() => setIsTeacherLoginModalOpen(false)}
          className="absolute right-4 top-4 w-9 h-9 rounded-full tq-muted hover:opacity-80 tq-text-muted flex items-center justify-center font-bold transition-colors cursor-pointer"
          title="Cerrar ventana"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Active teacher header + Logout */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b tq-border pr-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 tq-brand-badge border rounded-2xl flex items-center justify-center shadow-2xs shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider tq-text-accent">
                  Sesión Activa Docente
                </span>
                {isAdminTeacher && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-700 px-1.5 py-0.5 rounded-md">
                    Administradora
                  </span>
                )}
              </div>
              <h2 className="text-lg font-black tq-text leading-tight">
                Prof. {currentTeacher?.name}
              </h2>
              <span className="text-[11px] tq-text-muted block">
                {currentTeacher?.schoolName && currentTeacher.schoolName !== 'Mi Establecimiento'
                  ? `${currentTeacher.schoolName}${currentTeacher.commune && currentTeacher.commune !== 'Chile' ? ` · ${currentTeacher.commune}` : ''}`
                  : currentTeacher?.email || 'Configura tu establecimiento en "Escuela"'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={logoutTeacher}
            className="px-3 py-2 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 text-rose-700 dark:text-rose-200 border border-rose-200 dark:border-rose-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors self-start sm:self-center cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Cerrar sesión</span>
          </button>
        </div>

        {/* Cloud Sync Banner inside Modal */}
        <div
          className={`mt-4 p-3 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs ${
            isCloudTeacher
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
              : 'tq-tint border-[var(--tq-border-strong)] tq-text'
          }`}
        >
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 shrink-0" />
            <div>
              <span className="font-bold block">
                {isCloudTeacher
                  ? 'Base de Datos en la Nube Activa'
                  : 'Conecta tu cuenta Google para sincronizar'}
              </span>
              <span className="text-[11px] opacity-80 block">
                {isCloudTeacher
                  ? cloudSyncMessage || 'Cambios sincronizados automáticamente.'
                  : 'Inicia sesión con Google para sincronizar cursos y notas con todos tus alumnos.'}
              </span>
            </div>
          </div>
          {!isCloudTeacher && (
            <button
              type="button"
              onClick={() => void loginTeacherWithGoogle()}
              className="px-3 py-1.5 tq-btn-gradient rounded-xl text-xs font-bold shrink-0 cursor-pointer"
            >
              Conectar Google
            </button>
          )}
        </div>

        {/* Navigation Tabs */}
        <div
          className={`grid ${isAdminTeacher ? 'grid-cols-3' : 'grid-cols-2'} tq-muted p-1 rounded-2xl my-4 border gap-1`}
        >
          <button
            type="button"
            onClick={() => { setTab('school'); setErrorMsg(null); setSuccessNotice(null); }}
            className={`py-2 px-1 text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer ${
              tab === 'school' ? 'tq-card tq-text-accent shadow-xs' : 'tq-text-muted hover:tq-text'
            }`}
          >
            <School className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Escuela</span>
          </button>
          <button
            type="button"
            onClick={() => { setTab('theme'); setErrorMsg(null); setSuccessNotice(null); }}
            className={`py-2 px-1 text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer ${
              tab === 'theme' ? 'tq-card tq-text-accent shadow-xs' : 'tq-text-muted hover:tq-text'
            }`}
          >
            <Palette className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Paleta</span>
          </button>
          {isAdminTeacher && (
            <button
              type="button"
              onClick={() => { setTab('admin'); setErrorMsg(null); setSuccessNotice(null); }}
              className={`py-2 px-1 text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer ${
                tab === 'admin' ? 'tq-card tq-text-accent shadow-xs' : 'tq-text-muted hover:tq-text'
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Docentes</span>
            </button>
          )}
        </div>

        {errorMsg && (
          <div className="mb-3 p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs rounded-2xl font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successNotice && (
          <div className="mb-3 p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs rounded-2xl font-bold flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{successNotice}</span>
          </div>
        )}

        {tab === 'school' && (
          <form onSubmit={handleSaveSchoolProfile} className="space-y-3">
            <p className="text-[11px] tq-text-muted leading-relaxed">
              Personaliza tu establecimiento en Chile. Estos datos aparecerán en tu encabezado, afiches QR, tarjetas de acceso e informes PDF para apoderados.
            </p>
            <div>
              <label className="block text-xs font-bold tq-text-2 mb-1">
                Nombre del Docente:
              </label>
              <input
                type="text"
                maxLength={120}
                value={editTeacherName}
                onChange={e => setEditTeacherName(e.target.value)}
                placeholder="Ej: Carolina Morales"
                className="w-full px-3.5 py-2 text-xs font-bold border-2 tq-input rounded-xl focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold tq-text-2 mb-1">
                Nombre de tu Escuela / Colegio / Liceo:
              </label>
              <input
                type="text"
                maxLength={160}
                value={editSchoolName}
                onChange={e => setEditSchoolName(e.target.value)}
                placeholder="Ej: Escuela Básica Gabriela Mistral"
                className="w-full px-3.5 py-2 text-xs font-bold border-2 tq-input rounded-xl focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold tq-text-2 mb-1">
                  Comuna / Región o SLEP:
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={editCommune}
                  onChange={e => setEditCommune(e.target.value)}
                  placeholder="Ej: Temuco · Araucanía"
                  className="w-full px-3.5 py-2 text-xs font-bold border-2 tq-input rounded-xl focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-bold tq-text-2 mb-1">
                  RBD (opcional):
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={editRbd}
                  onChange={e => setEditRbd(e.target.value)}
                  placeholder="Ej: 1234-5"
                  className="w-full px-3.5 py-2 text-xs font-mono font-bold border-2 tq-input rounded-xl focus:outline-hidden"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSavingSchool || !editTeacherName.trim() || !editSchoolName.trim() || !editCommune.trim()}
              className="w-full py-2.5 tq-btn-primary disabled:opacity-40 font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isSavingSchool ? 'Guardando...' : 'Guardar Datos del Establecimiento'}</span>
            </button>
          </form>
        )}

        {tab === 'theme' && (
          <div className="space-y-4">
            <ThemePaletteSelector
              variant="cards"
              title="Paleta de Colores de tu Plataforma"
              subtitle="Elige entre la paleta estándar o 4 paletas adicionales (pasteles, claro, nocturno vivo o vibrante). Se guarda para tu perfil docente."
            />
          </div>
        )}

        {tab === 'admin' && isAdminTeacher && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-black tq-text">
                  Administración de Cuentas Docentes
                </h3>
                <p className="text-[11px] tq-text-muted">
                  Elimina cuentas y datos de docentes registrados en la plataforma.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadCloudTeachers()}
                disabled={isLoadingCloudTeachers}
                className="px-2.5 py-1.5 tq-subtle border tq-border rounded-xl text-[11px] font-bold tq-text-2 flex items-center gap-1 hover:opacity-80 cursor-pointer shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingCloudTeachers ? 'animate-spin' : ''}`} />
                <span>Actualizar</span>
              </button>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 tq-text-muted absolute left-3 top-2.5" />
              <input
                type="text"
                value={adminSearch}
                onChange={e => setAdminSearch(e.target.value)}
                placeholder="Buscar docente por nombre o correo..."
                className="w-full pl-8 pr-3 py-2 text-xs font-medium border tq-input rounded-xl focus:outline-hidden"
              />
            </div>

            {confirmAdminDeleteTarget && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-700 rounded-2xl space-y-2">
                <p className="text-xs font-bold text-rose-900 dark:text-rose-100">
                  ¿Confirmas eliminar la cuenta de Prof. {confirmAdminDeleteTarget.name}
                  {confirmAdminDeleteTarget.email ? ` (${confirmAdminDeleteTarget.email})` : ''}?
                </p>
                <p className="text-[11px] text-rose-800 dark:text-rose-200 leading-relaxed">
                  Se borrarán de forma permanente su perfil, listas de curso, códigos de acceso, evaluaciones y calificaciones en la nube de MateClic.
                </p>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={isDeletingTarget}
                    onClick={() => setConfirmAdminDeleteTarget(null)}
                    className="px-3 py-1.5 tq-card border tq-border tq-text-2 text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={isDeletingTarget}
                    onClick={() => void handleConfirmAdminDelete()}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl cursor-pointer"
                  >
                    {isDeletingTarget ? 'Eliminando...' : 'Sí, eliminar docente'}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {isLoadingCloudTeachers ? (
                <div className="p-4 tq-subtle border tq-border rounded-2xl text-center text-xs tq-text-muted font-medium">
                  Cargando docentes registrados en la nube...
                </div>
              ) : filteredCloudTeachers.length === 0 ? (
                <div className="p-4 tq-subtle border tq-border rounded-2xl text-center text-xs tq-text-muted">
                  {adminSearch
                    ? 'No hay docentes que coincidan con tu búsqueda.'
                    : 'No se encontraron cuentas docentes en la nube.'}
                </div>
              ) : (
                filteredCloudTeachers.map(t => {
                  const isSelf = firebaseUser?.uid === t.uid;
                  return (
                    <div
                      key={t.uid}
                      className="p-2.5 tq-subtle border tq-border rounded-2xl flex items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold tq-text truncate">
                            Prof. {t.name}
                          </span>
                          {isSelf && (
                            <span className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 px-1.5 py-0.5 rounded-md">
                              Tu cuenta
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] tq-text-muted block truncate">
                          {t.email || t.uid}
                        </span>
                      </div>

                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAdminDeleteTarget({
                              id: t.uid,
                              name: t.name,
                              email: t.email,
                            })
                          }
                          className="px-2.5 py-1.5 text-[11px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 border border-rose-200 dark:border-rose-800 rounded-xl flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          <span>Eliminar</span>
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Workspace Clear + Self Account Deletion */}
        <div className="mt-5 pt-4 border-t tq-border space-y-3">
          {confirmClearAll ? (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-2xl space-y-2">
              <p className="text-[11px] font-bold text-rose-900 dark:text-rose-100">
                ¿Confirmas vaciar todas tus listas de estudiantes, evaluaciones y notas de tu nube para dejar la plataforma en blanco?
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  disabled={isClearingAll}
                  className="px-3 py-1.5 tq-card border tq-border tq-text-2 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={isClearingAll}
                  onClick={async () => {
                    setIsClearingAll(true);
                    setErrorMsg(null);
                    try {
                      await clearTeacherWorkspaceAll();
                      setConfirmClearAll(false);
                      setSuccessNotice('Espacio de trabajo vaciado correctamente.');
                      setTimeout(() => {
                        setSuccessNotice(null);
                        setIsTeacherLoginModalOpen(false);
                      }, 1200);
                    } catch (err) {
                      setErrorMsg(err instanceof Error ? err.message : 'No se pudo vaciar el espacio.');
                    } finally {
                      setIsClearingAll(false);
                    }
                  }}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  {isClearingAll ? 'Vaciando...' : 'Sí, dejar en blanco'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[11px] tq-text-muted">
                ¿Quieres limpiar pruebas anteriores y dejar todo en cero?
              </span>
              <button
                type="button"
                onClick={() => {
                  setConfirmClearAll(true);
                  setConfirmDeleteSelf(false);
                }}
                className="px-3 py-1.5 text-[11px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 border border-rose-200 dark:border-rose-800 rounded-xl flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Vaciar espacio de trabajo</span>
              </button>
            </div>
          )}

          {confirmDeleteSelf ? (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/70 border-2 border-rose-300 dark:border-rose-700 rounded-2xl space-y-2">
              <p className="text-xs font-black text-rose-900 dark:text-rose-100">
                ¿Eliminar definitivamente tu cuenta docente?
              </p>
              <p className="text-[11px] text-rose-800 dark:text-rose-200 leading-relaxed">
                Se borrarán de forma permanente tu perfil docente, listas de cursos, códigos de acceso, evaluaciones creadas y notas de la nube de MateClic y de autenticación.
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteSelf(false)}
                  disabled={isDeletingSelf}
                  className="px-3 py-1.5 tq-card border tq-border tq-text-2 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={isDeletingSelf}
                  onClick={() => void handleDeleteOwnAccount()}
                  className="px-3 py-1.5 bg-rose-700 hover:bg-rose-800 disabled:opacity-50 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  {isDeletingSelf ? 'Eliminando cuenta...' : 'Sí, eliminar mi cuenta'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[11px] tq-text-muted">
                ¿Ya no continúas trabajando con esta cuenta?
              </span>
              <button
                type="button"
                onClick={() => {
                  setConfirmDeleteSelf(true);
                  setConfirmClearAll(false);
                }}
                className="px-3 py-1.5 text-[11px] font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl flex items-center gap-1.5 shrink-0 cursor-pointer shadow-2xs"
              >
                <UserX className="w-3.5 h-3.5" />
                <span>Eliminar mi cuenta</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
