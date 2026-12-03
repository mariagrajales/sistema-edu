import type {
  ApiAdmissionDocumentStatus,
  ApiAppointmentStatus,
  ApiAssessmentStatus,
  ApiAuditAction,
  ApiCaseDocumentStatus,
  ApiConditionCategory,
  ApiDiagnosisStatus,
  ApiDuaArea,
  ApiEnrollmentRequirement,
  ApiInformationSource,
  ApiManifestation,
  ApiMedicalService,
  ApiObservationType,
  ApiPassType,
  ApiPriority,
  ApiRecordStatus,
  ApiReferralStatus,
  ApiRelationship,
  ApiReportType,
  ApiRole,
  ApiShift,
  ApiTimelineEventType,
  ApiValidationResult,
} from './sigeanApi'

export const etiquetasRol: Record<ApiRole, string> = {
  TEACHER: 'Maestro',
  PREFECT: 'Prefecto',
  ACADEMIC_SERVICES: 'Servicios académicos',
  PSYCHOLOGIST: 'Psicología',
}

export const etiquetasTurno: Record<ApiShift, string> = {
  MORNING: 'Matutino',
  AFTERNOON: 'Vespertino',
}

export const etiquetasOrigen: Record<ApiInformationSource, string> = {
  STUDENT_FILE: 'Expediente del alumno',
  TEACHER: 'Docente',
  PREFECT: 'Prefectura',
  SOCIAL_WORK: 'Trabajo social',
  GROUP_ADVISOR: 'Asesor de grupo',
}

export const etiquetasPrioridad: Record<ApiPriority, string> = {
  ORDINARY: 'Ordinaria',
  EXPEDITED: 'Prioritaria',
  URGENT: 'Urgente',
}

export const etiquetasManifestacion: Record<ApiManifestation, string> = {
  SENSORY_DYSREGULATION: 'Desregulación sensorial o auditiva',
  DIFFICULTY_FOLLOWING_INSTRUCTIONS: 'Dificultad para seguir consignas',
  SOCIAL_ISOLATION: 'Aislamiento social',
  READING_OR_MATH_DIFFICULTY: 'Dificultad de lectura o cálculo',
}

export const etiquetasEstadoCanalizacion: Record<ApiReferralStatus, string> = {
  PENDING: 'Pendiente',
  RECEIVED: 'Recibida',
}

export const etiquetasEstadoCita: Record<ApiAppointmentStatus, string> = {
  SCHEDULED: 'Programada',
  COMPLETED: 'Realizada',
  CANCELLED: 'Cancelada',
}

export const etiquetasTipoObservacion: Record<ApiObservationType, string> = {
  ACHIEVEMENT: 'Logro',
  SENSORY_REGULATION: 'Regulación sensorial',
  SOCIALIZATION: 'Socialización',
  ACADEMIC_SUPPORT: 'Apoyo académico',
}

export const etiquetasAreaDua: Record<ApiDuaArea, string> = {
  PHYSICAL_AND_SENSORY: 'Física y sensorial',
  INSTRUCTION_AND_TASKS: 'Instrucciones y tareas',
  EMOTIONAL_AND_CRISIS: 'Emocional y crisis',
  ASSESSMENTS: 'Evaluaciones',
}

export const etiquetasTipoPase: Record<ApiPassType, string> = {
  SENSORY_PASS: 'Pase sensorial',
  AUTHORIZED_DISPLACEMENT: 'Desplazamiento autorizado',
}

export const etiquetasResultadoValidacion: Record<ApiValidationResult, string> = {
  AUTHORIZED: 'Autorizado',
  EXPIRED: 'Vencido',
  REQUIRES_ASSISTANCE: 'Requiere asistencia',
}

export const etiquetasParentesco: Record<ApiRelationship, string> = {
  MOTHER: 'Madre',
  FATHER: 'Padre',
  GRANDPARENT: 'Abuelo(a)',
  ADULT_SIBLING: 'Hermano(a) mayor de edad',
  LEGAL_REPRESENTATIVE: 'Tutor legal',
  OTHER: 'Otro',
}

export const etiquetasServicioMedico: Record<ApiMedicalService, string> = {
  IMSS: 'IMSS',
  ISSSTE: 'ISSSTE',
  ISSTECH: 'ISSTECH',
  PRIVATE: 'Privado',
  NONE: 'Ninguno',
}

export const etiquetasEstadoDiagnostico: Record<ApiDiagnosisStatus, string> = {
  OFFICIAL_DIAGNOSIS: 'Diagnóstico oficial',
  UNDER_EVALUATION: 'En evaluación',
}

export const etiquetasDocumentoIngreso: Record<ApiAdmissionDocumentStatus, string> = {
  PENDING: 'Pendiente',
  VALIDATED: 'Validado',
  REJECTED: 'Rechazado',
}

export const etiquetasDocumentoExpediente: Record<ApiCaseDocumentStatus, string> = {
  PENDING: 'Pendiente',
  RECEIVED: 'Recibido',
  EXPIRED: 'Vencido',
}

export const etiquetasEstadoValoracion: Record<ApiAssessmentStatus, string> = {
  DRAFT: 'Borrador',
  APPROVED: 'Aprobada',
}

export const etiquetasExpediente: Record<ApiRecordStatus, string> = {
  COMPLETE: 'Completo',
  INCOMPLETE: 'Incompleto',
}

export const etiquetasRequisitoAlta: Record<ApiEnrollmentRequirement, string> = {
  GUARDIANS: 'Tutores',
  HEALTH: 'Salud',
  DIAGNOSIS: 'Diagnóstico',
}

export const etiquetasEventoLinea: Record<ApiTimelineEventType, string> = {
  OBSERVATION: 'Observación',
  REFERRAL: 'Canalización',
  APPOINTMENT: 'Cita',
}

export const etiquetasTipoReporte: Record<ApiReportType, string> = {
  ROSTER: 'Padrón de alumnos',
  ISSUED_REPORTS: 'Dictámenes emitidos',
  CASE_FILES: 'Expedientes',
}

export const etiquetasAccionAuditoria: Record<ApiAuditAction, string> = {
  CREATE: 'Alta',
  UPDATE: 'Modificación',
  STATUS_CHANGE: 'Cambio de estado',
  DELETE: 'Eliminación',
  DENIED_ACCESS: 'Acceso denegado',
}

export const etiquetasCategoriaCondicion: Record<ApiConditionCategory, string> = {
  DISORDER: 'Trastorno',
  DISABILITY: 'Discapacidad',
  LEARNING_DIFFICULTY: 'Dificultad de aprendizaje',
  SOCIOEMOTIONAL: 'Socioemocional',
}

export const etiquetasCampo: Record<string, string> = {
  enrollmentNumber: 'matrícula',
  firstName: 'nombre',
  lastName: 'apellidos',
  gradeId: 'grado',
  schoolGroupId: 'grupo',
  shift: 'turno',
  curp: 'CURP',
  email: 'correo',
  password: 'contraseña',
  username: 'usuario',
  fullName: 'nombre completo',
  role: 'rol',
  teacherId: 'docente',
  relationship: 'parentesco',
  phone: 'teléfono',
  address: 'domicilio',
  medicalService: 'servicio médico',
  affiliationNumber: 'número de afiliación',
  clinic: 'clínica',
  emergencyCondition: 'condición de emergencia',
  emergencyConditionDetails: 'detalle de la condición',
  status: 'estado',
  mainConditionId: 'condición principal',
  issuingSpecialist: 'especialista que emite',
  learningBarriers: 'barreras para el aprendizaje',
  attentionNotes: 'notas de atención',
  assignedStaffId: 'personal asignado',
  studentId: 'alumno',
  informationSource: 'fuente de información',
  evaluatorName: 'nombre de quien canaliza',
  referralDate: 'fecha de canalización',
  affectsAcademicPerformance: 'afecta el desempeño',
  teacherSubject: 'asignatura',
  situationDescription: 'situación observada',
  reasonForReferral: 'motivo de canalización',
  priority: 'prioridad',
  manifestations: 'manifestaciones',
  subject: 'asignatura',
  type: 'tipo',
  observedAt: 'fecha de observación',
  description: 'descripción',
  adjustment: 'ajuste',
  adjustmentWorked: 'resultado del ajuste',
  scheduledAt: 'fecha y hora',
  technicalStaffId: 'especialista',
  studentIds: 'alumnos',
  reason: 'motivo',
  passType: 'tipo de pase',
  result: 'resultado',
  incidentDescription: 'descripción del incidente',
  actionTaken: 'acción tomada',
  location: 'lugar',
  jobTitle: 'puesto',
  extension: 'extensión',
  notes: 'notas',
  dueDate: 'fecha límite',
  currentPassword: 'contraseña actual',
  newPassword: 'nueva contraseña',
  temporaryPassword: 'contraseña temporal',
  code: 'código',
  host: 'servidor',
  port: 'puerto',
  senderEmail: 'correo remitente',
  senderName: 'nombre remitente',
  currentStep: 'paso',
  conclusions: 'conclusiones',
  diagnosis: 'diagnóstico',
  conditionIds: 'condiciones',
  supports: 'apoyos',
  area: 'área',
  title: 'título',
  content: 'contenido',
  folio: 'folio',
  receivedOn: 'fecha de recepción',
  expiresOn: 'fecha de vencimiento',
  file: 'archivo',
  from: 'desde',
  to: 'hasta',
  format: 'formato',
}

export function etiquetaCampo(campo: string): string {
  const limpio = campo.replace(/^\[\d+\]\./, '').replace(/\[\d+\]/g, '')
  const base = limpio.split('.').pop() ?? limpio
  const indice = /^\[(\d+)\]/.exec(campo)
  const etiqueta = etiquetasCampo[base] ?? base
  return indice ? `${etiqueta} (registro ${Number(indice[1]) + 1})` : etiqueta
}
