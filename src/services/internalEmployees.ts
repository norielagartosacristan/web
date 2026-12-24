
import { apiRequest } from './api'

export type MovoEmployeeRole = 'MOVO_ADMIN' | 'MOVO_STAFF'

export type MovoEmployeePosition =
  | 'OPERATIONS_STAFF'
  | 'CUSTOMER_SUPPORT'
  | 'FINANCE_STAFF'
  | 'MARKETING_STAFF'

export type MovoEmploymentStatus =
  | 'ACTIVE'
  | 'INACTIVE'
  | 'ON_LEAVE'
  | 'TERMINATED'

export type MovoAccountStatus =
  | 'ACTIVE'
  | 'INACTIVE'
  | 'SUSPENDED'

export interface MovoPermission {
  id: string
  key: string
  name: string
  description: string | null
  module: string
}

export interface MovoEmployeePermission {
  id?: string
  permission: {
    id?: string
    key: string
    name: string
    description?: string | null
    module: string
  }
}

export interface MovoEmployeeProfile {
  id?: string
  employeeCode: string
  position: MovoEmployeePosition
  department: string | null
  employmentStatus: MovoEmploymentStatus
  hiredAt: string | null
  createdAt?: string
  permissions: MovoEmployeePermission[]
}

export interface MovoEmployee {
  id: string
  firstName: string
  lastName: string
  email: string | null
  phone: string
  role: MovoEmployeeRole
  status: MovoAccountStatus
  mustChangePassword: boolean
  createdAt: string
  updatedAt?: string
  movoEmployeeProfile: MovoEmployeeProfile
}

export interface EmployeeListResponse {
  success: boolean
  data: {
    employees: MovoEmployee[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
  }
}

export interface EmployeeDetailsResponse {
  success: boolean
  data: {
    employee: MovoEmployee
  }
}

export interface MovoPermissionsResponse {
  success: boolean
  data: {
    permissions: MovoPermission[]
  }
}

export interface EmployeeMutationResponse {
  success: boolean
  message: string
  data: {
    employee?: MovoEmployee & {
      invitationStatus?: 'SENT' | 'FAILED'
    }
    invitationStatus?: 'SENT' | 'FAILED'
  }
}

export interface EmployeeInvitationResponse {
  success: boolean
  message: string
  data?: {
    invitationStatus?: 'SENT' | 'FAILED' | 'REVOKED'
  }
}

export interface CreateMovoEmployeeInput {
  firstName: string
  lastName: string
  email: string
  phone: string
  role: MovoEmployeeRole
  position: MovoEmployeePosition
  department?: string
  permissions: string[]
}

export interface UpdateMovoEmployeeInput {
  firstName?: string
  lastName?: string
  email?: string | null
  phone?: string
  position?: MovoEmployeePosition
  department?: string | null
  employmentStatus?: MovoEmploymentStatus
  permissions?: string[]
}

export interface EmployeeListParams {
  page?: number
  limit?: number
  search?: string
}

const INTERNAL_EMPLOYEES_ENDPOINT = '/internal/employees'

export async function getInternalEmployees(
  params: EmployeeListParams = {},
): Promise<EmployeeListResponse> {
  const query = new URLSearchParams()

  if (params.page !== undefined) {
    query.set('page', String(params.page))
  }

  if (params.limit !== undefined) {
    query.set('limit', String(params.limit))
  }

  if (params.search?.trim()) {
    query.set('search', params.search.trim())
  }

  const queryString = query.toString()

  return apiRequest<EmployeeListResponse>(
    `${INTERNAL_EMPLOYEES_ENDPOINT}${queryString ? `?${queryString}` : ''}`,
    {},
    'internal',
  )
}

export async function getInternalEmployee(
  id: string,
): Promise<EmployeeDetailsResponse> {
  return apiRequest<EmployeeDetailsResponse>(
    `${INTERNAL_EMPLOYEES_ENDPOINT}/${encodeURIComponent(id)}`,
    {},
    'internal',
  )
}

export async function getAssignableMovoPermissions(): Promise<MovoPermissionsResponse> {
  return apiRequest<MovoPermissionsResponse>(
    `${INTERNAL_EMPLOYEES_ENDPOINT}/permissions`,
    {},
    'internal',
  )
}

export async function createInternalEmployee(
  input: CreateMovoEmployeeInput,
): Promise<EmployeeMutationResponse> {
  return apiRequest<EmployeeMutationResponse>(
    INTERNAL_EMPLOYEES_ENDPOINT,
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
    'internal',
  )
}

export async function updateInternalEmployee(
  id: string,
  input: UpdateMovoEmployeeInput,
): Promise<EmployeeMutationResponse> {
  return apiRequest<EmployeeMutationResponse>(
    `${INTERNAL_EMPLOYEES_ENDPOINT}/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    },
    'internal',
  )
}

export async function resendInternalEmployeeInvitation(
  id: string,
): Promise<EmployeeInvitationResponse> {
  return apiRequest<EmployeeInvitationResponse>(
    `${INTERNAL_EMPLOYEES_ENDPOINT}/${encodeURIComponent(id)}/invitation/resend`,
    {
      method: 'POST',
    },
    'internal',
  )
}

export async function revokeInternalEmployeeInvitation(
  id: string,
): Promise<EmployeeInvitationResponse> {
  return apiRequest<EmployeeInvitationResponse>(
    `${INTERNAL_EMPLOYEES_ENDPOINT}/${encodeURIComponent(id)}/invitation/revoke`,
    {
      method: 'POST',
    },
    'internal',
  )
}
