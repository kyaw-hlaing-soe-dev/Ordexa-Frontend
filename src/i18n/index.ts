import enBusiness from '../locales/en/business.json'
import myBusiness from '../locales/my/business.json'
import myPerformance from '../locales/my/performance.json'
import enPerformance from '../locales/en/performance.json'
import myDashboard from '../locales/my/dashboard.json'
import enDashboard from '../locales/en/dashboard.json'
import enAnalyst from '../locales/en/analyst.json'
import myAnalyst from '../locales/my/analyst.json'
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import enAdmin from '../locales/en/admin.json'
import enCommon from '../locales/en/common.json'
import enAuth from '../locales/en/auth.json'
import enProducts from '../locales/en/products.json'
import enOrders from '../locales/en/orders.json'
import enEmployees from '../locales/en/employees.json'
import myAdmin from '../locales/my/admin.json'
import myCommon from '../locales/my/common.json'
import myAuth from '../locales/my/auth.json'
import myProducts from '../locales/my/products.json'
import myOrders from '../locales/my/orders.json'
import myEmployees from '../locales/my/employees.json'
import enMarketingPlanner from '../locales/en/marketing-planner.json'
import myMarketingPlanner from '../locales/my/marketing-planner.json'
import enSalesAssistant from '../locales/en/sales-assistant.json'
import mySalesAssistant from '../locales/my/sales-assistant.json'

export type AppLanguage = 'my' | 'en'

const STORAGE_KEY = 'landing-language'

export function readStoredLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'my'
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'my'
  } catch {
    return 'my'
  }
}

export function persistLanguage(language: AppLanguage): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = language
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, language)
    } catch {
      // Language switching works even when storage is restricted.
    }
  }
}

const initialLanguage = readStoredLanguage()

if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLanguage
}

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: {
      en: {
        common: enCommon,
        admin: enAdmin,
        analyst: enAnalyst,
        business: enBusiness,
        dashboard: enDashboard,
        performance: enPerformance,
        auth: enAuth,
        products: enProducts,
        orders: enOrders,
        employees: enEmployees,
        marketingPlanner: enMarketingPlanner,
        salesAssistant: enSalesAssistant,
      },
      my: {
        common: myCommon,
        admin: myAdmin,
        analyst: myAnalyst,
        business: myBusiness,
        dashboard: myDashboard,
        performance: myPerformance,
        auth: myAuth,
        products: myProducts,
        orders: myOrders,
        employees: myEmployees,
        marketingPlanner: myMarketingPlanner,
        salesAssistant: mySalesAssistant,
      },
    },
    lng: initialLanguage,
    fallbackLng: ['my', 'en'],
    supportedLngs: ['my', 'en'],
    defaultNS: 'common',
    interpolation: {
      escapeValue: false,
    },
  })
}

export default i18n
