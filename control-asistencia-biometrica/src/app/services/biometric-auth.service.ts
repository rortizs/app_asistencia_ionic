import { Injectable } from '@angular/core';
import { NativeBiometric, BiometryType } from 'capacitor-native-biometric';
import { Preferences } from '@capacitor/preferences';

/**
 * 🔐 SERVICIO DE AUTENTICACIÓN BIOMÉTRICA - Clase Magistral
 * 
 * ¿Qué hace este servicio?
 * Este servicio es como el "guardia de seguridad digital" de nuestra aplicación.
 * Se encarga de verificar la identidad del usuario usando su rostro (FaceID) 
 * o huella dactilar (TouchID).
 * 
 * Metáfora: Es como el sistema de acceso biométrico de un banco, que solo
 * permite entrar a personas autorizadas después de verificar su identidad física.
 */

@Injectable({
  providedIn: 'root'
})
export class BiometricAuthService {

  constructor() { }

  /**
   * 🔍 VERIFICAR DISPONIBILIDAD DE BIOMETRÍA
   * 
   * ¿Qué hace?: Revisa si el dispositivo tiene capacidades biométricas
   * ¿Cómo lo hace?: Pregunta al sistema operativo qué métodos están disponibles
   * 
   * Metáfora: Es como preguntar "¿Este teléfono tiene lector de huellas o cámara para FaceID?"
   * antes de intentar usarlos.
   */
  async checkBiometricAvailability(): Promise<{
    isAvailable: boolean;
    biometryType: BiometryType;
    strongBiometryIsAvailable: boolean;
  }> {
    try {
      // Preguntamos al dispositivo: "¿Qué métodos biométricos tienes disponibles?"
      const result = await NativeBiometric.isAvailable();
      
      console.log('🔍 Biometría disponible:', result);
      
      return {
        isAvailable: result.isAvailable,
        biometryType: result.biometryType,
        strongBiometryIsAvailable: result.strongBiometryIsAvailable
      };
    } catch (error) {
      console.error('❌ Error verificando biometría:', error);
      return {
        isAvailable: false,
        biometryType: BiometryType.NONE,
        strongBiometryIsAvailable: false
      };
    }
  }

  /**
   * 📝 CONFIGURAR CREDENCIALES BIOMÉTRICAS
   * 
   * ¿Qué hace?: Guarda las credenciales del usuario de forma segura
   * ¿Cómo lo hace?: Usa el almacén seguro del dispositivo protegido por biometría
   * 
   * Metáfora: Es como guardar tu información en una caja fuerte que solo
   * se abre con tu huella dactilar o reconocimiento facial.
   */
  async setCredentials(username: string, password: string): Promise<boolean> {
    try {
      // Guardamos las credenciales en el "almacén seguro" del dispositivo
      await NativeBiometric.setCredentials({
        username: username,
        password: password,
        server: 'universidad.asistencia.app'  // Identificador único de nuestra app
      });

      // También guardamos que el usuario tiene biometría configurada
      await Preferences.set({
        key: 'biometric_configured',
        value: 'true'
      });

      console.log('✅ Credenciales biométricas configuradas exitosamente');
      return true;
    } catch (error) {
      console.error('❌ Error configurando credenciales biométricas:', error);
      return false;
    }
  }

  /**
   * 🔓 AUTENTICAR CON BIOMETRÍA
   * 
   * ¿Qué hace?: Solicita al usuario que se autentique con su biometría
   * ¿Cómo lo hace?: Muestra el prompt nativo del sistema (FaceID/TouchID)
   * 
   * Metáfora: Es como cuando el cajero automático te pide que pongas tu dedo
   * en el lector o mires a la cámara para confirmar que eres tú.
   */
  async authenticateWithBiometric(): Promise<{
    success: boolean;
    credentials?: { username: string; password: string };
    error?: string;
  }> {
    try {
      // Verificamos primero si la biometría está disponible
      const availability = await this.checkBiometricAvailability();
      
      if (!availability.isAvailable) {
        return {
          success: false,
          error: 'Biometría no disponible en este dispositivo'
        };
      }

      // Solicitamos la autenticación biométrica al usuario
      const result = await NativeBiometric.verifyIdentity({
        reason: 'Confirma tu identidad para marcar asistencia',  // Mensaje que ve el usuario
        title: 'Autenticación Biométrica',                       // Título del diálogo
        subtitle: 'Control de Asistencia Universitario',         // Subtítulo
        description: 'Usa tu huella dactilar o FaceID para continuar'  // Descripción
      });

      // Si llegamos aquí, la autenticación fue exitosa
      console.log('✅ Autenticación biométrica exitosa');

      // Recuperamos las credenciales guardadas
      const credentials = await NativeBiometric.getCredentials({
        server: 'universidad.asistencia.app'
      });

      return {
        success: true,
        credentials: credentials
      };

    } catch (error: any) {
      console.error('❌ Error en autenticación biométrica:', error);
      
      // Manejamos diferentes tipos de errores de forma educativa
      let errorMessage = 'Error desconocido';
      
      if (error.message?.includes('User canceled')) {
        errorMessage = 'Autenticación cancelada por el usuario';
      } else if (error.message?.includes('Authentication failed')) {
        errorMessage = 'Autenticación fallida. Intenta nuevamente';
      } else if (error.message?.includes('Too many attempts')) {
        errorMessage = 'Demasiados intentos fallidos. Intenta más tarde';
      }

      return {
        success: false,
        error: errorMessage
      };
    }
  }

  /**
   * 🗑️ ELIMINAR CREDENCIALES BIOMÉTRICAS
   * 
   * ¿Qué hace?: Borra las credenciales guardadas del almacén seguro
   * ¿Cómo lo hace?: Elimina la información del keychain/keystore del dispositivo
   * 
   * Metáfora: Es como cambiar la combinación de tu caja fuerte y olvidar
   * la anterior, para que nadie más pueda acceder.
   */
  async deleteCredentials(): Promise<boolean> {
    try {
      // Eliminamos las credenciales del almacén seguro
      await NativeBiometric.deleteCredentials({
        server: 'universidad.asistencia.app'
      });

      // Marcamos que ya no hay biometría configurada
      await Preferences.set({
        key: 'biometric_configured',
        value: 'false'
      });

      console.log('✅ Credenciales biométricas eliminadas');
      return true;
    } catch (error) {
      console.error('❌ Error eliminando credenciales:', error);
      return false;
    }
  }

  /**
   * ❓ VERIFICAR SI HAY CREDENCIALES CONFIGURADAS
   * 
   * ¿Qué hace?: Revisa si el usuario ya configuró la biometría anteriormente
   * ¿Cómo lo hace?: Consulta las preferencias guardadas en el dispositivo
   * 
   * Metáfora: Es como revisar si ya tienes las llaves de tu casa guardadas
   * en tu llavero antes de salir.
   */
  async isBiometricConfigured(): Promise<boolean> {
    try {
      const result = await Preferences.get({ key: 'biometric_configured' });
      return result.value === 'true';
    } catch (error) {
      console.error('❌ Error verificando configuración biométrica:', error);
      return false;
    }
  }

  /**
   * 📱 OBTENER TIPO DE BIOMETRÍA DISPONIBLE
   * 
   * ¿Qué hace?: Identifica qué tipo específico de biometría tiene el dispositivo
   * ¿Cómo lo hace?: Consulta las capacidades del hardware del dispositivo
   * 
   * Metáfora: Es como preguntar "¿Tu teléfono tiene lector de huellas, 
   * reconocimiento facial, o ambos?"
   */
  async getBiometricType(): Promise<string> {
    try {
      const availability = await this.checkBiometricAvailability();
      
      switch (availability.biometryType) {
        case BiometryType.TOUCH_ID:
          return 'TouchID (Huella Dactilar)';
        case BiometryType.FACE_ID:
          return 'FaceID (Reconocimiento Facial)';
        case BiometryType.FINGERPRINT:
          return 'Lector de Huellas';
        case BiometryType.FACE_AUTHENTICATION:
          return 'Reconocimiento Facial';
        case BiometryType.IRIS_AUTHENTICATION:
          return 'Reconocimiento de Iris';
        default:
          return 'Biometría no disponible';
      }
    } catch (error) {
      console.error('❌ Error obteniendo tipo de biometría:', error);
      return 'Error al detectar biometría';
    }
  }
}