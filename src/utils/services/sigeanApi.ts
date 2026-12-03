import { apiBlob, apiRequest, UPLOAD_TIMEOUT_MS } from './apiClient'

export type ApiRole = 'TEACHER' | 'PREFECT' | 'ACADEMIC_SERVICES' | 'PSYCHOLOGIST'
export type ApiShift = 'MORNING' | 'AFTERNOON'
export type ApiInformationSource =
  | 'STUDENT_FILE'
  | 'TEACHER'
  | 'PREFECT'
  | 'SOCIAL_WORK'
  | 'GROUP_ADVISOR'
export type ApiManifestation =
  | 'SENSORY_DYSREGULATION'
  | 'DIFFICULTY_FOLLOWING_INSTRUCTIONS'
  | 'SOCIAL_ISOLATION'
  | 'READING_OR_MATH_DIFFICULTY'
export type ApiPriority = 'ORDINARY' | 'EXPEDITED' | 'URGENT'
export type ApiReferralStatus = 'PENDING' | 'RECEIVED'
export type ApiTransferStatus = 'PENDING' | 'RECEIVED'
export type ApiAppointmentStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'
export type ApiObservationType = 'ACHIEVEMENT' | 'SENSORY_REGULATION' | 'SOCIALIZATION' | 'ACADEMIC_SUPPORT'
export type ApiDuaArea = 'PHYSICAL_AND_SENSORY' | 'INSTRUCTION_AND_TASKS' | 'EMOTIONAL_AND_CRISIS' | 'ASSESSMENTS'
export type ApiPassType = 'SENSORY_PASS' | 'AUTHORIZED_DISPLACEMENT'
export type ApiValidationResult = 'AUTHORIZED' | 'EXPIRED' | 'REQUIRES_ASSISTANCE'
export type ApiRelationship = 'MOTHER' | 'FATHER' | 'GRANDPARENT' | 'ADULT_SIBLING' | 'LEGAL_REPRESENTATIVE' | 'OTHER'
export type ApiMedicalService = 'IMSS' | 'ISSSTE' | 'ISSTECH' | 'PRIVATE' | 'NONE'
export type ApiDiagnosisStatus = 'OFFICIAL_DIAGNOSIS' | 'UNDER_EVALUATION'
export type ApiAdmissionDocumentStatus = 'PENDING' | 'VALIDATED' | 'REJECTED'
export type ApiCaseDocumentStatus = 'PENDING' | 'RECEIVED' | 'EXPIRED'
export type ApiAssessmentStatus = 'DRAFT' | 'APPROVED'
export type ApiRecordStatus = 'COMPLETE' | 'INCOMPLETE'
export type ApiEnrollmentRequirement = 'GUARDIANS' | 'HEALTH' | 'DIAGNOSIS'
export type ApiTimelineEventType = 'OBSERVATION' | 'REFERRAL' | 'APPOINTMENT'
export type ApiReportType = 'ROSTER' | 'ISSUED_REPORTS' | 'CASE_FILES'
export type ApiExportFormat = 'PDF' | 'XLSX'
export type ApiGuideContent = 'FULL' | 'GUIDELINES' | 'LOG'
export type ApiAuditAction = 'CREATE' | 'UPDATE' | 'STATUS_CHANGE' | 'DELETE' | 'DENIED_ACCESS'
export type ApiConditionCategory = 'DISORDER' | 'DISABILITY' | 'LEARNING_DIFFICULTY' | 'SOCIOEMOTIONAL'

export interface ApiUser {
  id: number
  username: string
  email: string
  fullName: string | null
  role: ApiRole
  teacherId: number | null
  active: boolean
  mustChangePassword: boolean
}

export interface ApiLoginResponse {
  token: string
  tokenType: string
  user: ApiUser
}

export interface ApiRegisterUserRequest {
  username: string
  email: string
  fullName: string
  password: string
  role: ApiRole
  teacherId?: number | null
}

export interface ApiGrade {
  id: number
  gradeNumber: number
}

export interface ApiSchoolGroup {
  id: number
  letter: string
  shift: ApiShift
}

export interface ApiTeacher {
  id: number
  firstName: string
  lastName: string
}

export interface ApiTeacherGroup {
  gradeId: number
  schoolGroupId: number
}

export interface ApiTechnicalStaff {
  id: number
  firstName: string
  lastName: string
  jobTitle: string
}

export interface ApiSpecialCondition {
  id: number
  name: string
  description: string | null
  category: ApiConditionCategory
}

export interface ApiProgressStage {
  id: number
  code: string
  name: string
  description: string | null
  stageOrder: number
}

export interface ApiSchoolYear {
  label: string
  firstDay: string
  lastDay: string
  active: boolean
}

export interface ApiStudent {
  id: number
  enrollmentNumber: string
  curp: string | null
  firstName: string
  lastName: string
  shift: ApiShift
  gradeId: number
  schoolGroupId: number
  active: boolean
}

export interface ApiStudentIdentity {
  enrollmentNumber: string
  firstName: string
  lastName: string
  gradeId: number
  schoolGroupId: number
  shift: ApiShift
  curp?: string | null
}

export type ApiCreateStudentRequest = ApiStudentIdentity

export interface ApiStudentFilters {
  gradeId?: number
  schoolGroupId?: number
  shift?: ApiShift
}

export interface ApiEnrollmentDraft {
  studentId: number
  enrollmentNumber: string
  curp: string | null
  firstName: string
  lastName: string
  shift: ApiShift
  gradeId: number
  schoolGroupId: number
  lastCapturedStep: number
  missingRequirements: ApiEnrollmentRequirement[]
  createdByUserId: number
  createdAt: string
}

export interface ApiCompletedEnrollment {
  studentId: number
  enrollmentNumber: string
  active: boolean
}

export interface ApiGuardian {
  id?: number
  firstName: string
  lastName: string
  relationship: ApiRelationship
  phone: string | null
  email: string | null
  address: string | null
}

export interface ApiStudentHealth {
  studentId?: number
  medicalService: ApiMedicalService
  affiliationNumber: string | null
  clinic: string | null
  emergencyCondition: boolean
  emergencyConditionDetails: string | null
  updatedAt?: string
}

export interface ApiStudentDiagnosis {
  studentId?: number
  status: ApiDiagnosisStatus
  mainConditionId: number | null
  issuingSpecialist: string | null
  learningBarriers: string | null
  attentionNotes: string | null
  assignedStaffId: number | null
  updatedAt?: string
}

export interface ApiAdmissionDocument {
  documentTypeId: number
  code: string
  name: string
  status: ApiAdmissionDocumentStatus
  reviewedAt: string | null
  reviewedByUserId: number | null
  notes: string | null
  extensionDueDate: string | null
  extensionReason: string | null
  extensionExpired: boolean
}

export interface ApiStudentRecord {
  studentId: number
  enrollmentNumber: string
  curp: string | null
  firstName: string
  lastName: string
  gradeId: number
  schoolGroupId: number
  recordStatus: ApiRecordStatus
  validatedDocuments: number
  requiredDocuments: number
}

export interface ApiReferral {
  id: number
  studentId: number
  informationSource: ApiInformationSource
  evaluatorName: string
  teacherSubject: string | null
  referralDate: string
  affectsAcademicPerformance: boolean
  situationDescription: string | null
  reasonForReferral: string | null
  priority: ApiPriority | null
  manifestations: ApiManifestation[] | null
  status: ApiReferralStatus
  folio: string | null
  createdByUserId: number
  createdAt: string
}

export interface ApiCreateReferralRequest {
  studentId: number
  informationSource: ApiInformationSource
  evaluatorName: string
  teacherSubject?: string | null
  referralDate: string
  affectsAcademicPerformance: boolean
  situationDescription?: string | null
  reasonForReferral?: string | null
  priority?: ApiPriority | null
  manifestations?: ApiManifestation[]
}

export interface ApiReferralDraftRequest {
  studentId: number
  informationSource?: ApiInformationSource | null
  evaluatorName?: string | null
  teacherSubject?: string | null
  referralDate?: string | null
  affectsAcademicPerformance?: boolean | null
  situationDescription?: string | null
  reasonForReferral?: string | null
  priority?: ApiPriority | null
  manifestations?: ApiManifestation[]
}

export interface ApiReferralDraft {
  id: number
  studentId: number
  informationSource: ApiInformationSource | null
  evaluatorName: string | null
  teacherSubject: string | null
  referralDate: string | null
  affectsAcademicPerformance: boolean | null
  situationDescription: string | null
  reasonForReferral: string | null
  priority: ApiPriority | null
  manifestations: ApiManifestation[] | null
  createdAt: string
  updatedAt: string
}

export interface ApiSubmittedReferral {
  id: number
  folio: string
  studentId: number
  status: ApiReferralStatus
}

export interface ApiAppointment {
  id: number
  scheduledAt: string
  reason: string | null
  status: ApiAppointmentStatus
  teacherId: number | null
  technicalStaffId: number | null
  studentIds: number[]
  createdAt: string
}

export interface ApiCreateAppointmentRequest {
  scheduledAt: string
  reason?: string | null
  technicalStaffId: number
  studentIds: number[]
}

export interface ApiAcronym {
  id: number
  code: string
  meaning: string
  description: string | null
  category: string
}

export interface ApiClassroomObservation {
  id: number
  studentId: number
  teacherId: number | null
  subject: string
  type: ApiObservationType
  observedAt: string
  description: string
  adjustment: string | null
  adjustmentWorked: boolean | null
  notifyPsychology: boolean
  createdByUserId: number
  createdAt: string
}

export interface ApiCreateObservationRequest {
  subject: string
  type: ApiObservationType
  observedAt: string
  description: string
  adjustment?: string | null
  adjustmentWorked?: boolean | null
  notifyPsychology?: boolean
}

export interface ApiNotifiedObservation {
  id: number
  studentId: number
  studentFirstName: string
  studentLastName: string
  teacherId: number | null
  subject: string
  type: ApiObservationType
  observedAt: string
  description: string
  adjustment: string | null
  adjustmentWorked: boolean | null
}

export interface ApiDuaGuideline {
  id?: number
  area: ApiDuaArea
  title: string
  description: string
  displayOrder?: number
}

export interface ApiRecommendation {
  id: number
  studentId: number
  content: string
  createdByUserId: number
  createdAt: string
  current: boolean
}

export interface ApiDuaProfile {
  id: number
  studentId: number
  diagnosis: string
  conditionIds: number[]
  supports: string
  createdByUserId: number
  createdAt: string
}

export interface ApiStudentSupports {
  studentId: number
  supports: string | null
  createdAt: string | null
}

export interface ApiSensoryPass {
  id: number
  folio: string
  studentId: number
  passType: ApiPassType
  reason: string
  departedAt: string
  returnedAt: string | null
}

export interface ApiActiveSensoryPass extends ApiSensoryPass {
  studentFirstName: string
  studentLastName: string
}

export interface ApiSensoryPassVerification extends ApiActiveSensoryPass {
  active: boolean
  alreadyAuthorized: boolean
}

export interface ApiSensoryPassValidation {
  id: number
  sensoryPassId: number
  result: ApiValidationResult
  validatedByUserId: number
  validatedAt: string
}

export interface ApiHallwayStudent {
  id: number
  firstName: string
  lastName: string
}

export interface ApiHallwayIntervention {
  id: number
  students: ApiHallwayStudent[]
  location: string | null
  incidentDescription: string
  actionTaken: string
  reportedByUserId: number
  occurredAt: string
}

export interface ApiCreatedHallwayIntervention {
  id: number
  studentIds: number[]
  location: string | null
  incidentDescription: string
  actionTaken: string
  reportedByUserId: number
  occurredAt: string
}

export interface ApiSupportContact {
  id: number
  fullName: string
  jobTitle: string
  phone: string | null
  extension: string | null
  active: boolean
}

export interface ApiSupportRequest {
  id: number
  studentId: number
  studentFirstName?: string
  studentLastName?: string
  hallwayInterventionId: number | null
  reason: string
  requestedByUserId: number
  requestedAt: string
  attendedByUserId: number | null
  attendedAt: string | null
}

export interface ApiTransfer {
  id: number
  studentId: number
  reason: string
  status: ApiTransferStatus
  createdByUserId: number
  createdAt: string
}

export interface ApiStudentProgress {
  id: number
  studentId: number
  stageId: number
  startDate: string
  endDate: string | null
  notes: string | null
}

export interface ApiTimelineEvent {
  type: ApiTimelineEventType
  sourceId: number
  occurredAt: string
  reference: string | null
  description: string | null
  status: string | null
}

export interface ApiCaseReport {
  from: string
  to: string
  totalCases: number
  casesByStage: { stageId: number; stageName: string; stageOrder: number; cases: number }[]
  casesByCondition: { conditionId: number; conditionName: string; cases: number }[]
  casesWithoutCondition: number
  casesByMonth: { month: string | [number, number]; cases: number }[]
}

export interface ApiMailSettings {
  host: string
  port: number
  username: string
  senderEmail: string
  senderName: string
  passwordConfigured: boolean
  updatedAt: string | null
}

export interface ApiSaveMailSettings {
  host: string
  port: number
  username: string
  senderEmail: string
  senderName: string
  password?: string
}

export interface ApiAuditEntry {
  id: number
  occurredAt: string
  userId: number | null
  userFullName: string | null
  userRole: ApiRole | null
  action: ApiAuditAction
  httpMethod: string
  resourcePath: string
  resourceId: number | null
  studentId: number | null
}

export interface ApiAuditHistory {
  entries: ApiAuditEntry[]
  page: number
  size: number
  totalEntries: number
}

export interface ApiDashboard {
  pendingReferrals: number
  urgentPendingReferrals: number
  expeditedPendingReferrals: number
  ordinaryPendingReferrals: number
  pendingReferralsWithoutPriority: number
  studentsWithDuaProfile: number
  incompleteCaseFiles: number
  conditions: { conditionId: number; conditionName: string; students: number }[]
}

export interface ApiPendingReferral {
  referralId: number
  folio: string | null
  referralDate: string
  priority: ApiPriority | null
  status: ApiReferralStatus
  reasonForReferral: string | null
  evaluatorName: string
  teacherSubject: string | null
  studentId: number
  studentFirstName: string
  studentLastName: string
  gradeNumber: number | null
  groupLetter: string | null
}

export interface ApiAssessment {
  id: number
  studentId: number
  status: ApiAssessmentStatus
  currentStep: number
  clinicalSummary: string | null
  learningBarriers: string | null
  strengths: string | null
  crisisProtocol: string | null
  agreements: string | null
  createdByUserId: number
  createdAt: string
  updatedAt: string | null
  approvedByUserId: number | null
  approvedAt: string | null
}

export interface ApiSaveAssessment {
  currentStep: number
  clinicalSummary?: string | null
  learningBarriers?: string | null
  strengths?: string | null
  crisisProtocol?: string | null
  agreements?: string | null
}

export interface ApiPsychReport {
  id: number
  assessmentId: number
  studentId: number
  folio: string
  conclusions: string
  issuedByUserId: number
  issuedAt: string
}

export interface ApiCaseDocument {
  documentTypeId: number
  code: string
  name: string
  status: ApiCaseDocumentStatus
  folio: string | null
  receivedOn: string | null
  expiresOn: string | null
  notes: string | null
  fileName: string | null
  fileSizeBytes: number | null
  fileUploadedAt: string | null
}

export interface ApiRegisterCaseDocument {
  status: ApiCaseDocumentStatus
  folio?: string | null
  receivedOn?: string | null
  expiresOn?: string | null
  notes?: string | null
}

export interface ApiCaseFileAudit {
  studentId: number
  compliant: boolean
  totalRequirements: number
  metRequirements: number
  missingRequirements: { documentTypeId: number; code: string; name: string; status: ApiCaseDocumentStatus }[]
}

export interface ApiPsychologyReport {
  generatedAt: string
  appliedFilters: string[]
  sections: {
    type: ApiReportType
    title: string
    exportFormats: ApiExportFormat[]
    headers: string[]
    rows: string[][]
  }[]
}

export interface ApiReportFilters {
  schoolYear?: string
  type?: ApiReportType
  gradeId?: number
  schoolGroupId?: number
  studentId?: number
}

export type QueryValue = string | number | boolean | undefined | null

export function query(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams()
  for (const [clave, valor] of Object.entries(params)) {
    if (valor !== undefined && valor !== null && valor !== '') search.set(clave, String(valor))
  }
  const texto = search.toString()
  return texto ? `?${texto}` : ''
}

export const usersApi = {
  login: (email: string, password: string, signal?: AbortSignal) =>
    apiRequest<ApiLoginResponse>('/v1/users/login', {
      method: 'POST',
      body: { email, password },
      signal,
      auth: false,
    }),
  logout: () => apiRequest<void>('/v1/users/logout', { method: 'POST', timeoutMs: 5000 }),
  register: (body: ApiRegisterUserRequest) =>
    apiRequest<ApiUser>('/v1/users', { method: 'POST', body }),
  list: (signal?: AbortSignal) => apiRequest<ApiUser[]>('/v1/users', { signal }),
  assignTemporaryPassword: (id: number, temporaryPassword: string) =>
    apiRequest<ApiUser>(`/v1/users/${id}/temporary-password`, {
      method: 'PUT',
      body: { temporaryPassword },
    }),
  changeOwnPassword: (currentPassword: string, newPassword: string) =>
    apiRequest<void>('/v1/users/me/password', {
      method: 'PUT',
      body: { currentPassword, newPassword },
    }),
}

export const passwordRecoveryApi = {
  availability: (signal?: AbortSignal) =>
    apiRequest<{ available: boolean }>('/v1/password-recovery', { signal, auth: false }),
  request: (email: string) =>
    apiRequest<void>('/v1/password-recovery', { method: 'POST', body: { email }, auth: false }),
  confirm: (email: string, code: string, newPassword: string) =>
    apiRequest<void>('/v1/password-recovery', {
      method: 'PUT',
      body: { email, code, newPassword },
      auth: false,
    }),
}

export const mailSettingsApi = {
  get: (signal?: AbortSignal) => apiRequest<ApiMailSettings>('/v1/mail-settings', { signal }),
  save: (body: ApiSaveMailSettings) =>
    apiRequest<ApiMailSettings>('/v1/mail-settings', { method: 'PUT', body }),
  test: () => apiRequest<{ sentTo: string }>('/v1/mail-settings/test', { method: 'POST', timeoutMs: 60000 }),
}

export const gradesApi = {
  list: (signal?: AbortSignal) => apiRequest<ApiGrade[]>('/v1/grades', { signal }),
}

export const schoolGroupsApi = {
  list: (shift?: ApiShift, signal?: AbortSignal) =>
    apiRequest<ApiSchoolGroup[]>(`/v1/school-groups${query({ shift })}`, { signal }),
}

export const specialConditionsApi = {
  list: (signal?: AbortSignal) => apiRequest<ApiSpecialCondition[]>('/v1/special-conditions', { signal }),
}

export const progressStagesApi = {
  list: (signal?: AbortSignal) => apiRequest<ApiProgressStage[]>('/v1/progress-stages', { signal }),
}

export const schoolYearsApi = {
  list: (signal?: AbortSignal) => apiRequest<ApiSchoolYear[]>('/v1/school-years', { signal }),
}

export const teachersApi = {
  list: (signal?: AbortSignal) => apiRequest<ApiTeacher[]>('/v1/teachers', { signal }),
  create: (body: { firstName: string; lastName: string }) =>
    apiRequest<ApiTeacher>('/v1/teachers', { method: 'POST', body }),
  update: (id: number, body: { firstName: string; lastName: string }) =>
    apiRequest<ApiTeacher>(`/v1/teachers/${id}`, { method: 'PUT', body }),
  groups: (id: number, signal?: AbortSignal) =>
    apiRequest<ApiTeacherGroup[]>(`/v1/teachers/${id}/groups`, { signal }),
  replaceGroups: (id: number, body: ApiTeacherGroup[]) =>
    apiRequest<ApiTeacherGroup[]>(`/v1/teachers/${id}/groups`, { method: 'PUT', body }),
}

export const technicalStaffApi = {
  list: (signal?: AbortSignal) => apiRequest<ApiTechnicalStaff[]>('/v1/technical-staff', { signal }),
  create: (body: { firstName: string; lastName: string; jobTitle: string }) =>
    apiRequest<ApiTechnicalStaff>('/v1/technical-staff', { method: 'POST', body }),
  update: (id: number, body: { firstName: string; lastName: string; jobTitle: string }) =>
    apiRequest<ApiTechnicalStaff>(`/v1/technical-staff/${id}`, { method: 'PUT', body }),
}

export const studentsApi = {
  list: (filters: ApiStudentFilters = {}, signal?: AbortSignal) =>
    apiRequest<ApiStudent[]>(`/v1/students${query({ ...filters })}`, { signal }),
  search: (texto: string, signal?: AbortSignal) =>
    apiRequest<ApiStudent[]>(`/v1/students/search${query({ query: texto })}`, { signal }),
  create: (body: ApiCreateStudentRequest) =>
    apiRequest<ApiStudent>('/v1/students', { method: 'POST', body }),
  changeShift: (id: number, shift: ApiShift) =>
    apiRequest<ApiStudent>(`/v1/students/${id}/shift`, { method: 'PATCH', body: { shift } }),
  assignCurp: (id: number, curp: string) =>
    apiRequest<ApiStudent>(`/v1/students/${id}/curp`, { method: 'PATCH', body: { curp } }),
  guardians: (studentId: number, signal?: AbortSignal) =>
    apiRequest<ApiGuardian[]>(`/v1/students/${studentId}/guardians`, { signal }),
  replaceGuardians: (studentId: number, body: ApiGuardian[]) =>
    apiRequest<ApiGuardian[]>(`/v1/students/${studentId}/guardians`, { method: 'PUT', body }),
  health: (studentId: number, signal?: AbortSignal) =>
    apiRequest<ApiStudentHealth>(`/v1/students/${studentId}/health`, { signal }),
  saveHealth: (studentId: number, body: ApiStudentHealth) =>
    apiRequest<ApiStudentHealth>(`/v1/students/${studentId}/health`, { method: 'PUT', body }),
  diagnosis: (studentId: number, signal?: AbortSignal) =>
    apiRequest<ApiStudentDiagnosis>(`/v1/students/${studentId}/diagnosis`, { signal }),
  saveDiagnosis: (studentId: number, body: ApiStudentDiagnosis) =>
    apiRequest<ApiStudentDiagnosis>(`/v1/students/${studentId}/diagnosis`, { method: 'PUT', body }),
  documents: (studentId: number, signal?: AbortSignal) =>
    apiRequest<ApiAdmissionDocument[]>(`/v1/students/${studentId}/documents`, { signal }),
  reviewDocument: (studentId: number, documentTypeId: number, body: { status: 'VALIDATED' | 'REJECTED'; notes?: string | null }) =>
    apiRequest<unknown>(`/v1/students/${studentId}/documents/${documentTypeId}/review`, { method: 'PUT', body }),
  extendDocument: (studentId: number, documentTypeId: number, body: { dueDate: string; reason: string }) =>
    apiRequest<unknown>(`/v1/students/${studentId}/documents/${documentTypeId}/extension`, { method: 'PUT', body }),
  timeline: (studentId: number, schoolYear?: string, signal?: AbortSignal) =>
    apiRequest<ApiTimelineEvent[]>(`/v1/students/${studentId}/timeline${query({ schoolYear })}`, { signal }),
}

export const enrollmentsApi = {
  start: (body: ApiStudentIdentity) =>
    apiRequest<ApiEnrollmentDraft>('/v1/student-enrollments', { method: 'POST', body }),
  update: (studentId: number, body: ApiStudentIdentity) =>
    apiRequest<ApiEnrollmentDraft>(`/v1/student-enrollments/${studentId}`, { method: 'PUT', body }),
  list: (signal?: AbortSignal) => apiRequest<ApiEnrollmentDraft[]>('/v1/student-enrollments', { signal }),
  get: (studentId: number, signal?: AbortSignal) =>
    apiRequest<ApiEnrollmentDraft>(`/v1/student-enrollments/${studentId}`, { signal }),
  complete: (studentId: number) =>
    apiRequest<ApiCompletedEnrollment>(`/v1/student-enrollments/${studentId}/complete`, { method: 'POST' }),
}

export const studentRecordsApi = {
  search: (texto: string, signal?: AbortSignal) =>
    apiRequest<ApiStudentRecord[]>(`/v1/student-records${query({ query: texto })}`, { signal }),
}

export const referralsApi = {
  list: (filters: { studentId?: number; schoolYear?: string } = {}, signal?: AbortSignal) =>
    apiRequest<ApiReferral[]>(`/v1/referrals${query({ ...filters })}`, { signal }),
  get: (id: number, signal?: AbortSignal) => apiRequest<ApiReferral>(`/v1/referrals/${id}`, { signal }),
  create: (body: ApiCreateReferralRequest) =>
    apiRequest<ApiReferral>('/v1/referrals', { method: 'POST', body }),
  receive: (id: number) =>
    apiRequest<ApiReferral>(`/v1/referrals/${id}/receive`, { method: 'PATCH' }),
}

export const referralDraftsApi = {
  list: (signal?: AbortSignal) => apiRequest<ApiReferralDraft[]>('/v1/referral-drafts', { signal }),
  get: (id: number, signal?: AbortSignal) => apiRequest<ApiReferralDraft>(`/v1/referral-drafts/${id}`, { signal }),
  create: (body: ApiReferralDraftRequest) =>
    apiRequest<ApiReferralDraft>('/v1/referral-drafts', { method: 'POST', body }),
  update: (id: number, body: ApiReferralDraftRequest) =>
    apiRequest<ApiReferralDraft>(`/v1/referral-drafts/${id}`, { method: 'PUT', body }),
  discard: (id: number) => apiRequest<void>(`/v1/referral-drafts/${id}`, { method: 'DELETE' }),
  submit: (id: number) =>
    apiRequest<ApiSubmittedReferral>(`/v1/referral-drafts/${id}/submit`, { method: 'POST' }),
}

export const appointmentsApi = {
  list: (schoolYear?: string, signal?: AbortSignal) =>
    apiRequest<ApiAppointment[]>(`/v1/appointments${query({ schoolYear })}`, { signal }),
  create: (body: ApiCreateAppointmentRequest) =>
    apiRequest<ApiAppointment>('/v1/appointments', { method: 'POST', body }),
}

export const acronymsApi = {
  list: (signal?: AbortSignal) => apiRequest<ApiAcronym[]>('/v1/acronyms', { signal }),
  find: (code: string, signal?: AbortSignal) =>
    apiRequest<ApiAcronym>(`/v1/acronyms/${encodeURIComponent(code)}`, { signal }),
}

export const observationsApi = {
  list: (studentId: number, filters: { subject?: string; type?: ApiObservationType; schoolYear?: string } = {}, signal?: AbortSignal) =>
    apiRequest<ApiClassroomObservation[]>(`/v1/students/${studentId}/classroom-observations${query({ ...filters })}`, { signal }),
  create: (studentId: number, body: ApiCreateObservationRequest) =>
    apiRequest<ApiClassroomObservation>(`/v1/students/${studentId}/classroom-observations`, { method: 'POST', body }),
  notified: (studentId?: number, signal?: AbortSignal) =>
    apiRequest<ApiNotifiedObservation[]>(`/v1/classroom-observations/notified${query({ studentId })}`, { signal }),
}

export const duaGuidelinesApi = {
  list: (studentId: number, area?: ApiDuaArea, signal?: AbortSignal) =>
    apiRequest<ApiDuaGuideline[]>(`/v1/students/${studentId}/dua-guidelines${query({ area })}`, { signal }),
  replace: (studentId: number, body: ApiDuaGuideline[]) =>
    apiRequest<ApiDuaGuideline[]>(`/v1/students/${studentId}/dua-guidelines`, { method: 'PUT', body }),
}

export const recommendationsApi = {
  list: (studentId: number, signal?: AbortSignal) =>
    apiRequest<ApiRecommendation[]>(`/v1/students/${studentId}/recommendations`, { signal }),
  create: (studentId: number, content: string) =>
    apiRequest<ApiRecommendation>(`/v1/students/${studentId}/recommendations`, { method: 'POST', body: { content } }),
}

export const duaProfilesApi = {
  create: (body: { studentId: number; diagnosis: string; conditionIds: number[]; supports: string }) =>
    apiRequest<ApiDuaProfile>('/v1/dua-profiles', { method: 'POST', body }),
  get: (studentId: number, signal?: AbortSignal) =>
    apiRequest<ApiDuaProfile>(`/v1/dua-profiles/student/${studentId}`, { signal }),
  supports: (studentId: number, signal?: AbortSignal) =>
    apiRequest<ApiStudentSupports>(`/v1/dua-profiles/student/${studentId}/supports`, { signal }),
}

export const classroomGuideApi = {
  document: (studentId: number, content: ApiGuideContent = 'FULL', largePrint = false) =>
    apiBlob(`/v1/students/${studentId}/classroom-guide/document${query({ content, largePrint })}`),
}

export const sensoryPassesApi = {
  create: (body: { studentId: number; passType: ApiPassType; reason: string }) =>
    apiRequest<ApiSensoryPass>('/v1/sensory-passes', { method: 'POST', body }),
  registerReturn: (id: number) =>
    apiRequest<ApiSensoryPass>(`/v1/sensory-passes/${id}/return`, { method: 'PATCH' }),
  active: (signal?: AbortSignal) => apiRequest<ApiActiveSensoryPass[]>('/v1/sensory-passes/active', { signal }),
  byFolio: (folio: string, signal?: AbortSignal) =>
    apiRequest<ApiSensoryPassVerification>(`/v1/sensory-passes/folio/${encodeURIComponent(folio)}`, { signal }),
  validate: (id: number, result: ApiValidationResult) =>
    apiRequest<ApiSensoryPassValidation>(`/v1/sensory-passes/${id}/validations`, { method: 'POST', body: { result } }),
  validations: (id: number, signal?: AbortSignal) =>
    apiRequest<ApiSensoryPassValidation[]>(`/v1/sensory-passes/${id}/validations`, { signal }),
}

export const hallwayInterventionsApi = {
  create: (body: { studentIds: number[]; incidentDescription: string; actionTaken: string; location?: string | null }) =>
    apiRequest<ApiCreatedHallwayIntervention>('/v1/hallway-interventions', { method: 'POST', body }),
  list: (filters: { studentId?: number; location?: string } = {}, signal?: AbortSignal) =>
    apiRequest<ApiHallwayIntervention[]>(`/v1/hallway-interventions${query({ ...filters })}`, { signal }),
}

export const supportContactsApi = {
  list: (signal?: AbortSignal) => apiRequest<ApiSupportContact[]>('/v1/support-contacts', { signal }),
  create: (body: { fullName: string; jobTitle: string; phone?: string | null; extension?: string | null }) =>
    apiRequest<ApiSupportContact>('/v1/support-contacts', { method: 'POST', body }),
  deactivate: (id: number) =>
    apiRequest<ApiSupportContact>(`/v1/support-contacts/${id}/deactivate`, { method: 'PATCH' }),
}

export const supportRequestsApi = {
  create: (body: { studentId: number; reason: string; hallwayInterventionId?: number | null }) =>
    apiRequest<ApiSupportRequest>('/v1/support-requests', { method: 'POST', body }),
  list: (signal?: AbortSignal) => apiRequest<ApiSupportRequest[]>('/v1/support-requests', { signal }),
  attend: (id: number) => apiRequest<ApiSupportRequest>(`/v1/support-requests/${id}/attend`, { method: 'PATCH' }),
}

export const transfersApi = {
  create: (body: { studentId: number; reason: string }) =>
    apiRequest<ApiTransfer>('/v1/transfers', { method: 'POST', body }),
  list: (filters: { studentId?: number; status?: ApiTransferStatus } = {}, signal?: AbortSignal) =>
    apiRequest<ApiTransfer[]>(`/v1/transfers${query({ ...filters })}`, { signal }),
  receive: (id: number) => apiRequest<ApiTransfer>(`/v1/transfers/${id}/receive`, { method: 'PATCH' }),
}

export const studentProgressApi = {
  list: (studentId: number, signal?: AbortSignal) =>
    apiRequest<ApiStudentProgress[]>(`/v1/student-progress/${studentId}`, { signal }),
  advance: (studentId: number, notes?: string | null) =>
    apiRequest<ApiStudentProgress>(`/v1/student-progress/${studentId}/advance`, {
      method: 'PATCH',
      body: { notes: notes || null },
    }),
}

export const caseReportsApi = {
  get: (filters: { from: string; to: string; gradeId?: number; schoolGroupId?: number; conditionId?: number }, signal?: AbortSignal) =>
    apiRequest<ApiCaseReport>(`/v1/case-reports${query({ ...filters })}`, { signal }),
}

export const auditEntriesApi = {
  search: (
    filters: { from?: string; to?: string; userId?: number; studentId?: number; action?: ApiAuditAction; page?: number; size?: number },
    signal?: AbortSignal
  ) => apiRequest<ApiAuditHistory>(`/v1/audit-entries${query({ ...filters })}`, { signal }),
}

export const psychologyDashboardApi = {
  get: (signal?: AbortSignal) => apiRequest<ApiDashboard>('/v1/psychology-dashboard', { signal }),
  pendingReferrals: (priority?: ApiPriority, signal?: AbortSignal) =>
    apiRequest<ApiPendingReferral[]>(`/v1/psychology-dashboard/pending-referrals${query({ priority })}`, { signal }),
}

export const assessmentsApi = {
  start: (studentId: number) =>
    apiRequest<ApiAssessment>('/v1/psychological-assessments', { method: 'POST', body: { studentId } }),
  listByStudent: (studentId: number, signal?: AbortSignal) =>
    apiRequest<ApiAssessment[]>(`/v1/psychological-assessments${query({ studentId })}`, { signal }),
  get: (id: number, signal?: AbortSignal) => apiRequest<ApiAssessment>(`/v1/psychological-assessments/${id}`, { signal }),
  save: (id: number, body: ApiSaveAssessment) =>
    apiRequest<ApiAssessment>(`/v1/psychological-assessments/${id}`, { method: 'PUT', body }),
  issueReport: (id: number, conclusions: string) =>
    apiRequest<ApiPsychReport>(`/v1/psychological-assessments/${id}/report`, { method: 'POST', body: { conclusions } }),
  report: (id: number, signal?: AbortSignal) =>
    apiRequest<ApiPsychReport>(`/v1/psychological-assessments/${id}/report`, { signal }),
  reportDocument: (id: number) => apiBlob(`/v1/psychological-assessments/${id}/report/document`),
}

export const caseDocumentsApi = {
  list: (studentId: number, signal?: AbortSignal) =>
    apiRequest<ApiCaseDocument[]>(`/v1/students/${studentId}/case-documents`, { signal }),
  audit: (studentId: number, signal?: AbortSignal) =>
    apiRequest<ApiCaseFileAudit>(`/v1/students/${studentId}/case-documents/audit`, { signal }),
  register: (studentId: number, documentTypeId: number, body: ApiRegisterCaseDocument) =>
    apiRequest<unknown>(`/v1/students/${studentId}/case-documents/${documentTypeId}`, { method: 'PUT', body }),
  attachFile: (studentId: number, documentTypeId: number, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return apiRequest<unknown>(`/v1/students/${studentId}/case-documents/${documentTypeId}/file`, {
      method: 'PUT',
      body: form,
      timeoutMs: UPLOAD_TIMEOUT_MS,
    })
  },
  downloadFile: (studentId: number, documentTypeId: number) =>
    apiBlob(`/v1/students/${studentId}/case-documents/${documentTypeId}/file`),
  removeFile: (studentId: number, documentTypeId: number) =>
    apiRequest<void>(`/v1/students/${studentId}/case-documents/${documentTypeId}/file`, { method: 'DELETE' }),
}

export const psychologyReportsApi = {
  get: (filters: ApiReportFilters, signal?: AbortSignal) =>
    apiRequest<ApiPsychologyReport>(`/v1/psychology-reports${query({ ...filters })}`, { signal }),
  export: (format: ApiExportFormat, filters: ApiReportFilters) =>
    apiBlob(`/v1/psychology-reports/export${query({ format, ...filters })}`),
}
