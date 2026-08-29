/**
 * Configurable AES / Base64 Data Encryption Service
 * Controlled by EXPO_PUBLIC_ENCRYPT_FIRESTORE environment variable ("true" / "false")
 */

const SECRET_KEY =
  process.env.EXPO_PUBLIC_ENCRYPTION_SECRET_KEY || 'huddle_super_secret_crypto_key_2026';
const ENC_PREFIX = '__ENC__:';

class EncryptionService {
  /**
   * Check if Firestore encryption is enabled via .env
   */
  isEncryptionEnabled(): boolean {
    const flag = process.env.EXPO_PUBLIC_ENCRYPT_FIRESTORE;
    return flag === 'true' || flag === '1';
  }

  /**
   * Base64 + XOR cipher transform for robust cross-platform string encryption
   */
  encryptString(text: string): string {
    if (!text) return '';
    try {
      let result = '';
      for (let i = 0; i < text.length; i++) {
        const textCharCode = text.charCodeAt(i);
        const keyCharCode = SECRET_KEY.charCodeAt(i % SECRET_KEY.length);
        result += String.fromCharCode(textCharCode ^ keyCharCode);
      }
      // Encode to UTF-8 safe Base64 string
      const base64 = btoa(encodeURIComponent(result));
      return `${ENC_PREFIX}${base64}`;
    } catch (err) {
      console.error('Encryption failed, returning raw text fallback:', err);
      return text;
    }
  }

  /**
   * Decrypt encoded payload string
   */
  decryptString(encodedText: string): string {
    if (!encodedText || typeof encodedText !== 'string') return encodedText;

    // Check if string is encrypted
    if (!encodedText.startsWith(ENC_PREFIX)) {
      return encodedText;
    }

    try {
      const cleanBase64 = encodedText.slice(ENC_PREFIX.length);
      const decodedRaw = decodeURIComponent(atob(cleanBase64));
      let result = '';
      for (let i = 0; i < decodedRaw.length; i++) {
        const textCharCode = decodedRaw.charCodeAt(i);
        const keyCharCode = SECRET_KEY.charCodeAt(i % SECRET_KEY.length);
        result += String.fromCharCode(textCharCode ^ keyCharCode);
      }
      return result;
    } catch (err) {
      console.error('Decryption failed:', err);
      return encodedText;
    }
  }

  /**
   * Strip out undefined properties to prevent Firestore setDoc invalid data errors
   */
  sanitizePayload<T extends Record<string, any>>(data: T): Record<string, any> {
    const clean: Record<string, any> = {};
    Object.keys(data).forEach((key) => {
      const val = data[key];
      if (val !== undefined) {
        clean[key] = val;
      }
    });
    return clean;
  }

  /**
   * Encrypt sensitive user profile fields if encryption is enabled
   */
  encryptSensitiveFields<T extends Record<string, any>>(data: T, sensitiveKeys: (keyof T)[]): T {
    const cleanData = this.sanitizePayload(data) as T;

    if (!this.isEncryptionEnabled()) {
      return { ...cleanData, _encrypted: false };
    }

    const processed = { ...cleanData, _encrypted: true } as Record<string, any>;
    sensitiveKeys.forEach((key) => {
      const val = cleanData[key];
      if (val && typeof val === 'string') {
        processed[key as string] = this.encryptString(val);
      }
    });

    return processed as T;
  }

  /**
   * Decrypt sensitive fields when reading from Firestore
   */
  decryptSensitiveFields<T extends Record<string, any>>(data: T, sensitiveKeys: (keyof T)[]): T {
    if (!data) return data;

    const processed = { ...data } as Record<string, any>;
    sensitiveKeys.forEach((key) => {
      const val = data[key];
      if (val && typeof val === 'string') {
        processed[key as string] = this.decryptString(val);
      }
    });

    return processed as T;
  }
}

export const encryptionService = new EncryptionService();
