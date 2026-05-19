export interface SiteSettings {
  site_name: string
  site_tagline: string
  site_description: string
  color_primary: string
  color_secondary: string
  color_accent: string
  copyright: string
  about_text: string
  contact_email: string
  contact_phone: string
  contact_address: string
  fb_url: string
  line_url: string
  ig_url: string
  youtube_url: string
  meta_title: string
  meta_description: string
  payment_bank_name: string
  payment_account_name: string
  payment_account_number: string
  payment_promptpay: string
  session_expire_admin: string
  session_expire_user: string
}

export const defaultSiteSettings: SiteSettings = {
  site_name: 'UTTGO',
  site_tagline: 'คู่มือท่องเที่ยวอุตรดิตถ์',
  site_description: 'สถานที่ท่องเที่ยว ที่พัก อาหาร และบทความแนะนำในจังหวัดอุตรดิตถ์',
  color_primary: '#1e3a8a',
  color_secondary: '#3b82f6',
  color_accent: '#f59e0b',
  copyright: 'UTTGO',
  about_text: '',
  contact_email: '',
  contact_phone: '',
  contact_address: '',
  fb_url: '',
  line_url: '',
  ig_url: '',
  youtube_url: '',
  meta_title: 'UTTGO — คู่มือท่องเที่ยวอุตรดิตถ์',
  meta_description: 'คู่มือท่องเที่ยวอุตรดิตถ์ รวมสถานที่ อาหาร ที่พัก และบทความแนะนำ',
  payment_bank_name: '',
  payment_account_name: '',
  payment_account_number: '',
  payment_promptpay: '',
  session_expire_admin: '7',
  session_expire_user: '30',
}
