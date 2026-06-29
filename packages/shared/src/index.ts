export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  OPERATOR = 'OPERATOR',
}

export enum ClientStatus {
  NEW = 'NEW',
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  VIP = 'VIP',
  DEBTOR = 'DEBTOR',
}

export enum AppointmentStatus {
  NEW = 'NEW',
  CONFIRMED = 'CONFIRMED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export enum CampaignStatus {
  DRAFT = 'DRAFT',
  SCHEDULED = 'SCHEDULED',
  SENDING = 'SENDING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
}

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface Client {
  _id: string;
  fullName: string;
  phone: string;
  email?: string;
  telegram?: string;
  whatsapp?: string;
  birthDate?: string;
  gender?: string;
  source?: string;
  tags: string[];
  notes?: string;
  balance: number;
  bonus: number;
  status: ClientStatus;
  createdAt: string;
}

export interface Appointment {
  _id: string;
  clientId: string;
  employeeId: string;
  serviceId: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  price: number;
  createdAt: string;
}

export interface Service {
  _id: string;
  name: string;
  duration: number;
  price: number;
  color: string;
}

export interface Employee {
  _id: string;
  name: string;
  phone: string;
  email: string;
  services: string[];
  branch: string;
}

export interface Branch {
  _id: string;
  name: string;
  address: string;
  phone: string;
}

export interface Payment {
  _id: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  date: string;
  clientId?: string;
}

export interface Expense {
  _id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
}

export interface Campaign {
  _id: string;
  name: string;
  audience: string;
  message: string;
  schedule?: string;
  status: CampaignStatus;
  createdAt: string;
}

export interface DashboardStats {
  newClients: number;
  appointments: number;
  cancellations: number;
  profit: number;
  revenue: number;
  activeUsers: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

export interface Notification {
  _id: string;
  title: string;
  message: string;
  isRead: boolean;
  userId?: string;
  type: string;
  createdAt: string;
}

export interface AutomationRule {
  _id: string;
  name: string;
  trigger: string;
  action: string;
  channel: string;
  message: string;
  isActive: boolean;
  createdAt: string;
}

export interface ActivityItem {
  _id: string;
  type: 'client' | 'appointment' | 'payment' | 'campaign';
  title: string;
  description: string;
  createdAt: string;
}

export interface ChartDataPoint {
  name: string;
  appointments: number;
  revenue: number;
}

export interface SourceDataPoint {
  name: string;
  value: number;
}

export interface PublicRegisterRequest {
  fullName: string;
  phone: string;
  email?: string;
  source?: string;
}

export interface PublicBookingRequest {
  fullName: string;
  phone: string;
  email?: string;
  serviceId: string;
  employeeId: string;
  date: string;
  time: string;
}

export interface SettingsData {
  _id?: string;
  companyName: string;
  companyEmail?: string;
  companyPhone?: string;
  smtp?: Record<string, string>;
  integrations?: Record<string, string>;
  theme?: string;
}
