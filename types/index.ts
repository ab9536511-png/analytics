export interface Department {
  department_id: number;
  name: string;
}

export interface Clinic {
  clinic_id: number;
  name: string;
  address: string;
  department_id: number;
}

export interface Doctor {
  doctor_id: number;
  name: string;
  phone_number: string;
  address: string | null;
  department_id: number;
  department_name?: string;
}

export interface Patient {
  patient_id: number;
  name: string;
  phone_number: string;
  address: string | null;
  birth_date: string;
  job: string | null;
}

export interface Appointment {
  appointment_id: number;
  date: string;
  start_time: string;
  end_time: string;
  cost: number;
  status: 'scheduled' | 'in progress' | 'postponed' | 'completed' | 'cancelled';
  patient_diagnosis: string | null;
  patient_id: number;
  doctor_id: number;
  patient_name?: string;
  doctor_name?: string;
}

export interface DashboardStats {
  totalPatients: number;
  totalAppointments: number;
  todayAppointments: number;
  totalRevenue: number;
}

export interface AnalyticsResult {
  fattyLiverPatients: { patient_name: string }[];
  cardiologyClinics: { clinic_address: string }[];
  patient12527Total: { total_paid: number | null };
  revenueByDepartment: { department_name: string; total_revenue: number }[];
  topDoctors: { doctor_name: string; department_name: string; appointment_count: number }[];
}

export interface ApiError {
  error: string;
  message: string;
}
