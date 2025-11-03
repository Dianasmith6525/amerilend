// Cookie Management Service for AmeriLend
export interface CookiePreferences {
  necessary: boolean;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}

export interface CookieConsentData {
  preferences: CookiePreferences;
  consentDate: string;
  version: string;
}

export class CookieManager {
  private static instance: CookieManager;
  private readonly CONSENT_KEY = 'amerilend_cookie_consent';
  private readonly CONSENT_DATE_KEY = 'amerilend_cookie_consent_date';
  private readonly CONSENT_VERSION = '1.0';

  public static getInstance(): CookieManager {
    if (!CookieManager.instance) {
      CookieManager.instance = new CookieManager();
    }
    return CookieManager.instance;
  }

  /**
   * Set a cookie with specified options
   */
  public setCookie(
    name: string, 
    value: string, 
    days: number = 365, 
    category: keyof CookiePreferences = 'necessary'
  ): void {
    const consent = this.getConsentData();
    
    // Check if this category of cookies is allowed
    if (!consent || !consent.preferences[category]) {
      console.log(`Cookie ${name} not set - ${category} cookies not consented`);
      return;
    }

    const expires = new Date();
    expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
    
    const cookieString = `${name}=${encodeURIComponent(value)}; expires=${expires.toUTCString()}; path=/; secure; samesite=strict`;
    document.cookie = cookieString;
  }

  /**
   * Get a cookie value by name
   */
  public getCookie(name: string): string | null {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') {
        c = c.substring(1, c.length);
      }
      if (c.indexOf(nameEQ) === 0) {
        return decodeURIComponent(c.substring(nameEQ.length, c.length));
      }
    }
    return null;
  }

  /**
   * Delete a cookie by name
   */
  public deleteCookie(name: string): void {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:01 GMT; path=/;`;
  }

  /**
   * Save user's cookie consent preferences
   */
  public saveConsent(preferences: CookiePreferences): void {
    const consentData: CookieConsentData = {
      preferences,
      consentDate: new Date().toISOString(),
      version: this.CONSENT_VERSION
    };

    localStorage.setItem(this.CONSENT_KEY, JSON.stringify(consentData));
    this.applyCookieSettings(preferences);
  }

  /**
   * Get current consent data
   */
  public getConsentData(): CookieConsentData | null {
    try {
      const stored = localStorage.getItem(this.CONSENT_KEY);
      if (!stored) return null;
      
      const data = JSON.parse(stored) as CookieConsentData;
      
      // Check if consent is still valid (e.g., not too old, same version)
      if (this.isConsentValid(data)) {
        return data;
      }
      
      // Clear invalid consent
      this.clearConsent();
      return null;
    } catch (error) {
      console.error('Error reading cookie consent:', error);
      return null;
    }
  }

  /**
   * Check if user has given consent
   */
  public hasConsent(): boolean {
    return this.getConsentData() !== null;
  }

  /**
   * Clear all consent data
   */
  public clearConsent(): void {
    localStorage.removeItem(this.CONSENT_KEY);
    localStorage.removeItem(this.CONSENT_DATE_KEY);
  }

  /**
   * Apply cookie settings based on user preferences
   */
  private applyCookieSettings(preferences: CookiePreferences): void {
    // Enable/disable analytics
    if (preferences.analytics) {
      this.enableAnalytics();
    } else {
      this.disableAnalytics();
    }

    // Enable/disable marketing
    if (preferences.marketing) {
      this.enableMarketing();
    } else {
      this.disableMarketing();
    }

    // Enable/disable functional cookies
    if (preferences.functional) {
      this.enableFunctional();
    } else {
      this.disableFunctional();
    }
  }

  /**
   * Check if consent data is still valid
   */
  private isConsentValid(data: CookieConsentData): boolean {
    // Check version
    if (data.version !== this.CONSENT_VERSION) {
      return false;
    }

    // Check age (consent expires after 1 year)
    const consentDate = new Date(data.consentDate);
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    
    return consentDate > oneYearAgo;
  }

  /**
   * Enable Google Analytics and other analytics tools
   */
  private enableAnalytics(): void {
    // Google Analytics
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('consent', 'update', {
        analytics_storage: 'granted'
      });
    }

    // Set analytics cookies
    this.setCookie('_analytics_enabled', 'true', 730, 'analytics'); // 2 years
    
    console.log('Analytics cookies enabled');
  }

  /**
   * Disable analytics
   */
  private disableAnalytics(): void {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('consent', 'update', {
        analytics_storage: 'denied'
      });
    }

    // Remove analytics cookies
    this.deleteCookie('_ga');
    this.deleteCookie('_gid');
    this.deleteCookie('_gat');
    this.deleteCookie('_analytics_enabled');
    
    console.log('Analytics cookies disabled');
  }

  /**
   * Enable marketing and advertising cookies
   */
  private enableMarketing(): void {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('consent', 'update', {
        ad_storage: 'granted',
        ad_user_data: 'granted',
        ad_personalization: 'granted'
      });
    }

    this.setCookie('_marketing_enabled', 'true', 365, 'marketing');
    
    console.log('Marketing cookies enabled');
  }

  /**
   * Disable marketing cookies
   */
  private disableMarketing(): void {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('consent', 'update', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
    }

    // Remove marketing cookies
    this.deleteCookie('_marketing_enabled');
    this.deleteCookie('_fbp');
    this.deleteCookie('_fbc');
    
    console.log('Marketing cookies disabled');
  }

  /**
   * Enable functional cookies
   */
  private enableFunctional(): void {
    this.setCookie('_functional_enabled', 'true', 365, 'functional');
    console.log('Functional cookies enabled');
  }

  /**
   * Disable functional cookies
   */
  private disableFunctional(): void {
    this.deleteCookie('_functional_enabled');
    this.deleteCookie('language_pref');
    this.deleteCookie('ui_theme');
    this.deleteCookie('form_progress');
    
    console.log('Functional cookies disabled');
  }

  /**
   * Get all cookies for debugging/audit purposes
   */
  public getAllCookies(): { [key: string]: string } {
    const cookies: { [key: string]: string } = {};
    const cookieArray = document.cookie.split(';');
    
    cookieArray.forEach(cookie => {
      const [name, value] = cookie.trim().split('=');
      if (name && value) {
        cookies[name] = decodeURIComponent(value);
      }
    });
    
    return cookies;
  }

  /**
   * Delete all non-necessary cookies
   */
  public deleteAllOptionalCookies(): void {
    const allCookies = this.getAllCookies();
    
    // List of necessary cookies that should not be deleted
    const necessaryCookies = [
      'session_id',
      'csrf_token',
      'auth_token',
      this.CONSENT_KEY
    ];

    Object.keys(allCookies).forEach(cookieName => {
      if (!necessaryCookies.includes(cookieName)) {
        this.deleteCookie(cookieName);
      }
    });
  }

  /**
   * Initialize Google Analytics with consent mode
   */
  public initializeGoogleAnalytics(measurementId: string): void {
    if (typeof window === 'undefined') return;

    // Load Google Analytics with consent mode
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);

    // Initialize gtag
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(...args: any[]) {
      window.dataLayer.push(args);
    };
    
    // Set default consent state
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });

    window.gtag('js', new Date());
    window.gtag('config', measurementId);

    // Apply current consent if available
    const consent = this.getConsentData();
    if (consent) {
      this.applyCookieSettings(consent.preferences);
    }
  }
}

// Export singleton instance
export const cookieManager = CookieManager.getInstance();

// Global gtag declaration for TypeScript
declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}

// Helper functions for easy use
export const useCookies = () => {
  const manager = CookieManager.getInstance();
  
  return {
    setCookie: manager.setCookie.bind(manager),
    getCookie: manager.getCookie.bind(manager),
    deleteCookie: manager.deleteCookie.bind(manager),
    hasConsent: manager.hasConsent.bind(manager),
    getConsent: manager.getConsentData.bind(manager),
    saveConsent: manager.saveConsent.bind(manager),
    clearConsent: manager.clearConsent.bind(manager)
  };
};