/**
 * Log Sanitizer Utility
 * Removes or masks personally identifiable information (PII) from logs
 * to prevent sensitive data exposure
 */

class LogSanitizer {
  /**
   * Email patterns to mask
   */
  static maskEmail(email) {
    if (!email || typeof email !== 'string') return email;
    const [name, domain] = email.split('@');
    if (!name || !domain) return email;
    // Show first 2 chars then mask: john.doe@example.com -> jo***@example.com
    return `${name.substring(0, 2)}***@${domain}`;
  }

  /**
   * Phone patterns to mask
   */
  static maskPhone(phone) {
    if (!phone || typeof phone !== 'string') return phone;
    // Mask all but last 4 digits: +1-555-555-1234 -> ***-***-***-1234
    return phone.replace(/\d(?=\d{4})/g, '*');
  }

  /**
   * Social Security Number patterns to mask
   */
  static maskSSN(ssn) {
    if (!ssn || typeof ssn !== 'string') return ssn;
    // SSN format: XXX-XX-XXXX -> XXX-XX-****
    return ssn.replace(/(\d{3}-\d{2}-)(\d{4})/, '$1****');
  }

  /**
   * Credit card patterns to mask
   */
  static maskCreditCard(cc) {
    if (!cc || typeof cc !== 'string') return cc;
    // Show only last 4 digits
    return cc.replace(/\d(?=\d{4})/g, '*');
  }

  /**
   * Bank account patterns to mask
   */
  static maskBankAccount(account) {
    if (!account || typeof account !== 'string') return account;
    // Show only last 4 digits
    return account.replace(/\d(?=\d{4})/g, '*');
  }

  /**
   * API Key patterns to mask
   */
  static maskApiKey(key) {
    if (!key || typeof key !== 'string') return key;
    if (key.length <= 4) return '****';
    // Show only first 4 and last 4 characters
    return key.substring(0, 4) + '...' + key.substring(key.length - 4);
  }

  /**
   * JWT token patterns to mask
   */
  static maskJWT(token) {
    if (!token || typeof token !== 'string') return token;
    const parts = token.split('.');
    if (parts.length !== 3) return '****';
    // Show only first 10 and last 10 chars of payload
    return `${token.substring(0, 10)}...${token.substring(token.length - 10)}`;
  }

  /**
   * Generic data object sanitizer
   */
  static sanitizeObject(obj, depth = 0) {
    if (depth > 10) return obj; // Prevent infinite loops
    if (!obj || typeof obj !== 'object') return obj;

    const sanitized = Array.isArray(obj) ? [...obj] : { ...obj };

    for (const key in sanitized) {
      const value = sanitized[key];

      // Check key names for sensitive data
      const keyLower = key.toLowerCase();
      if (
        keyLower.includes('email') ||
        keyLower.includes('mail')
      ) {
        sanitized[key] = this.maskEmail(value);
      } else if (
        keyLower.includes('phone') ||
        keyLower.includes('mobile') ||
        keyLower.includes('telephone')
      ) {
        sanitized[key] = this.maskPhone(value);
      } else if (
        keyLower.includes('ssn') ||
        keyLower.includes('socialsecurity') ||
        keyLower.includes('social_security')
      ) {
        sanitized[key] = this.maskSSN(value);
      } else if (
        keyLower.includes('credit') ||
        keyLower.includes('card') ||
        keyLower.includes('cc') ||
        keyLower.includes('cardnumber')
      ) {
        sanitized[key] = this.maskCreditCard(value);
      } else if (
        keyLower.includes('account') ||
        keyLower.includes('accountnumber') ||
        keyLower.includes('account_number')
      ) {
        sanitized[key] = this.maskBankAccount(value);
      } else if (
        keyLower.includes('password') ||
        keyLower.includes('passwd') ||
        keyLower.includes('secret') ||
        keyLower.includes('token') ||
        keyLower.includes('apikey') ||
        keyLower.includes('api_key') ||
        keyLower.includes('authorization')
      ) {
        sanitized[key] = this.maskApiKey(value);
      } else if (typeof value === 'object') {
        // Recursively sanitize nested objects
        sanitized[key] = this.sanitizeObject(value, depth + 1);
      }
    }

    return sanitized;
  }

  /**
   * Log message with automatic sanitization
   */
  static log(message, data = null, level = 'info') {
    const timestamp = new Date().toISOString();
    const levelEmoji = {
      error: '❌',
      warn: '⚠️',
      info: 'ℹ️',
      debug: '🔍'
    }[level] || '•';

    let logEntry = `[${timestamp}] ${levelEmoji} ${message}`;

    if (data) {
      try {
        const sanitized = this.sanitizeObject(data);
        logEntry += ` ${JSON.stringify(sanitized)}`;
      } catch (e) {
        logEntry += ` [Error stringifying data: ${e.message}]`;
      }
    }

    console[level](logEntry);
  }

  /**
   * Secure error logging without exposing sensitive stack traces
   */
  static logError(message, error, context = {}) {
    const sanitizedContext = this.sanitizeObject(context);
    const errorInfo = {
      name: error.name,
      message: error.message,
      // Don't log full stack in production
      ...(process.env.NODE_ENV !== 'production' && { stack: error.stack })
    };

    console.error(
      `[${new Date().toISOString()}] ❌ ${message}`,
      { error: errorInfo, context: sanitizedContext }
    );
  }
}

module.exports = LogSanitizer;
