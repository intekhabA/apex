export interface Laboratory {
  id: string;
  code: string;
  name: string;
  legal_name?: string | null;
  registration_number?: string | null;
  tax_identifier?: string | null;
  email: string;
  phone: string;
  website?: string | null;
  address_street: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  logo_url?: string | null;
  is_active: boolean;
  subscription_plan: string;
  subscription_expires_at?: string | null;
  max_users?: number;
  max_reports?: number;
  created_at: string;
  updated_at: string;
}

export interface LaboratorySettings {
  id: string;
  lab_id: string;
  report_header_html?: string | null;
  report_footer_html?: string | null;
  report_disclaimer?: string | null;
  currency_code: string;
  currency_symbol: string;
  timezone?: string;
  default_tax_rate: number;
  enable_qr_verification: boolean;
  footer_code_type?: 'BARCODE' | 'QR_CODE' | 'BOTH' | 'NONE';
  show_report_header_status?: boolean;
  show_qr_side_text?: boolean;
  letterhead_top_margin_mm?: number;
  letterhead_bottom_margin_mm?: number;
  signature_bottom_margin_mm?: number;
  letterhead_image_url?: string | null;
  use_letterhead_background?: boolean;
  primary_color_hex: string;
  secondary_color_hex: string;
  default_signatory_name?: string | null;
  default_signatory_designation?: string | null;
  default_signatory_degrees?: string | null;
  default_signatory_reg_no?: string | null;
  default_signatory_signature_url?: string | null;
}

export interface LaboratoryDetail extends Laboratory {
  settings?: LaboratorySettings | null;
  staff_count: number;
  report_count?: number;
  remaining_days?: number | null;
  is_subscription_expired?: boolean;
}

export interface LaboratorySubscription {
  lab_id: string;
  lab_name: string;
  lab_code: string;
  subscription_plan: string;
  subscription_expires_at?: string | null;
  remaining_days?: number | null;
  is_expired: boolean;
  is_expiring_soon: boolean;
  max_users: number;
  used_users: number;
  max_reports: number;
  used_reports: number;
  reports_near_limit: boolean;
  is_reports_limit_reached: boolean;
}

export interface LaboratoryCreatePayload {
  code: string;
  name: string;
  legal_name?: string;
  registration_number?: string;
  tax_identifier?: string;
  email: string;
  phone: string;
  website?: string;
  address_street: string;
  city: string;
  state: string;
  postal_code: string;
  country?: string;
  subscription_plan?: string;
  subscription_expires_at?: string | null;
  subscription_duration_months?: number;
  max_users?: number;
  max_reports?: number;
  initial_admin_first_name: string;
  initial_admin_last_name: string;
  initial_admin_email: string;
  initial_admin_password: string;
}

export interface LaboratoryUpdatePayload {
  name?: string;
  legal_name?: string;
  registration_number?: string;
  tax_identifier?: string;
  email?: string;
  phone?: string;
  website?: string;
  address_street?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  logo_url?: string;
  subscription_plan?: string;
  subscription_expires_at?: string | null;
  max_users?: number;
  max_reports?: number;
}

export interface LaboratorySettingsUpdatePayload {
  report_header_html?: string;
  report_footer_html?: string;
  report_disclaimer?: string;
  currency_code?: string;
  currency_symbol?: string;
  timezone?: string;
  default_tax_rate?: number;
  enable_qr_verification?: boolean;
  footer_code_type?: 'BARCODE' | 'QR_CODE' | 'BOTH' | 'NONE';
  show_report_header_status?: boolean;
  show_qr_side_text?: boolean;
  letterhead_top_margin_mm?: number;
  letterhead_bottom_margin_mm?: number;
  signature_bottom_margin_mm?: number;
  letterhead_image_url?: string | null;
  use_letterhead_background?: boolean;
  primary_color_hex?: string;
  secondary_color_hex?: string;
  default_signatory_name?: string;
  default_signatory_designation?: string;
  default_signatory_degrees?: string;
  default_signatory_reg_no?: string;
}
