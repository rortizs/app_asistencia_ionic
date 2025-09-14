import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { User, UserSession, AttendanceRecord } from '../models/user.model';

/**
 * 💾 SERVICIO DE ALMACENAMIENTO SEGURO - Clase Magistral
 * 
 * ¿Qué hace este servicio?
 * Este servicio es como la "caja fuerte digital" de nuestra aplicación.
 * Se encarga de guardar y recuperar información importante de forma segura
 * en el dispositivo del usuario.
 * 
 * Metáfora: Es como tener un archivero personal y seguro donde guardas
 * documentos importantes como tu credencial estudiantil, historial de
 * asistencias, y configuraciones personales.
 */

@Injectable({
  providedIn: 'root'
})
export class SecureStorageService {

  // Claves constantes para organizar la información (como etiquetas en un archivero)
  private readonly KEYS = {
    USER_SESSION: 'user_session',
    USER_PREFERENCES: 'user_preferences',
    ATTENDANCE_CACHE: 'attendance_cache',
    BIOMETRIC_CONFIG: 'biometric_config',
    LAST_LOCATION: 'last_location',
    APP_SETTINGS: 'app_settings'
  };

  constructor() { }

  /**
   * 👤 GUARDAR SESIÓN DE USUARIO
   * 
   * ¿Qué hace?: Guarda la información de la sesión activa del usuario
   * ¿Cómo lo hace?: Convierte la información a texto y la almacena de forma segura
   * 
   * Metáfora: Es como guardar tu "pase de estudiante temporal" en tu billetera
   * para no tener que volver a identificarte cada vez que entras al campus.
   */
  async saveUserSession(session: UserSession): Promise<boolean> {
    try {
      // Convertimos el objeto de sesión a texto JSON para guardarlo
      const sessionData = JSON.stringify({
        user: session.user,
        token: session.token,
        expiresAt: session.expiresAt.toISOString(), // Convertimos fecha a texto
        biometricVerified: session.biometricVerified,
        lastActivity: session.lastActivity.toISOString()
      });

      // Guardamos en el almacén seguro del dispositivo
      await Preferences.set({
        key: this.KEYS.USER_SESSION,
        value: sessionData
      });

      console.log('✅ Sesión de usuario guardada exitosamente');
      return true;
    } catch (error) {
      console.error('❌ Error guardando sesión de usuario:', error);
      return false;
    }
  }

  /**
   * 👤 RECUPERAR SESIÓN DE USUARIO
   * 
   * ¿Qué hace?: Recupera la información de sesión guardada anteriormente
   * ¿Cómo lo hace?: Lee el texto guardado y lo convierte de vuelta a objeto
   * 
   * Metáfora: Es como sacar tu "pase de estudiante" de la billetera
   * para verificar que aún está vigente y usarlo para entrar.
   */
  async getUserSession(): Promise<UserSession | null> {
    try {
      // Recuperamos los datos guardados
      const result = await Preferences.get({ key: this.KEYS.USER_SESSION });
      
      if (!result.value) {
        console.log('ℹ️ No hay sesión de usuario guardada');
        return null;
      }

      // Convertimos el texto de vuelta a objeto
      const sessionData = JSON.parse(result.value);
      
      // Reconstruimos el objeto UserSession con las fechas correctas
      const session: UserSession = {
        user: sessionData.user,
        token: sessionData.token,
        expiresAt: new Date(sessionData.expiresAt),
        biometricVerified: sessionData.biometricVerified,
        lastActivity: new Date(sessionData.lastActivity)
      };

      // Verificamos si la sesión aún es válida
      if (session.expiresAt < new Date()) {
        console.log('⏰ Sesión expirada, eliminando...');
        await this.clearUserSession();
        return null;
      }

      console.log('✅ Sesión de usuario recuperada exitosamente');
      return session;
    } catch (error) {
      console.error('❌ Error recuperando sesión de usuario:', error);
      return null;
    }
  }

  /**
   * 🗑️ LIMPIAR SESIÓN DE USUARIO
   * 
   * ¿Qué hace?: Elimina la sesión guardada (logout)
   * ¿Cómo lo hace?: Borra la información del almacén seguro
   * 
   * Metáfora: Es como devolver tu "pase temporal" en recepción
   * cuando terminas tu visita al edificio.
   */
  async clearUserSession(): Promise<boolean> {
    try {
      await Preferences.remove({ key: this.KEYS.USER_SESSION });
      console.log('✅ Sesión de usuario eliminada');
      return true;
    } catch (error) {
      console.error('❌ Error eliminando sesión de usuario:', error);
      return false;
    }
  }

  /**
   * 📝 GUARDAR REGISTRO DE ASISTENCIA EN CACHÉ
   * 
   * ¿Qué hace?: Guarda registros de asistencia temporalmente en el dispositivo
   * ¿Cómo lo hace?: Mantiene una lista local que se sincroniza con el servidor después
   * 
   * Metáfora: Es como tener una libreta personal donde anotas tu asistencia
   * antes de que se registre oficialmente en el sistema de la universidad.
   */
  async cacheAttendanceRecord(record: AttendanceRecord): Promise<boolean> {
    try {
      // Recuperamos los registros existentes
      const existingRecords = await this.getCachedAttendanceRecords();
      
      // Agregamos el nuevo registro
      existingRecords.push(record);
      
      // Limitamos el caché a los últimos 50 registros para no ocupar mucho espacio
      const limitedRecords = existingRecords.slice(-50);
      
      // Guardamos la lista actualizada
      await Preferences.set({
        key: this.KEYS.ATTENDANCE_CACHE,
        value: JSON.stringify(limitedRecords)
      });

      console.log('✅ Registro de asistencia guardado en caché');
      return true;
    } catch (error) {
      console.error('❌ Error guardando registro en caché:', error);
      return false;
    }
  }

  /**
   * 📋 RECUPERAR REGISTROS DE ASISTENCIA EN CACHÉ
   * 
   * ¿Qué hace?: Obtiene todos los registros de asistencia guardados localmente
   * ¿Cómo lo hace?: Lee la lista guardada y la convierte a objetos utilizables
   * 
   * Metáfora: Es como revisar tu libreta personal para ver todas las veces
   * que has marcado asistencia recientemente.
   */
  async getCachedAttendanceRecords(): Promise<AttendanceRecord[]> {
    try {
      const result = await Preferences.get({ key: this.KEYS.ATTENDANCE_CACHE });
      
      if (!result.value) {
        return []; // Lista vacía si no hay registros
      }

      const records = JSON.parse(result.value);
      
      // Convertimos las fechas de texto de vuelta a objetos Date
      return records.map((record: any) => ({
        ...record,
        timestamp: new Date(record.timestamp)
      }));
    } catch (error) {
      console.error('❌ Error recuperando registros en caché:', error);
      return [];
    }
  }

  /**
   * 🗑️ LIMPIAR CACHÉ DE ASISTENCIA
   * 
   * ¿Qué hace?: Elimina todos los registros de asistencia guardados localmente
   * ¿Cómo lo hace?: Borra la lista del almacén seguro
   * 
   * Metáfora: Es como arrancar las páginas usadas de tu libreta personal
   * después de que ya se registraron oficialmente en el sistema.
   */
  async clearAttendanceCache(): Promise<boolean> {
    try {
      await Preferences.remove({ key: this.KEYS.ATTENDANCE_CACHE });
      console.log('✅ Caché de asistencia limpiado');
      return true;
    } catch (error) {
      console.error('❌ Error limpiando caché de asistencia:', error);
      return false;
    }
  }

  /**
   * 📍 GUARDAR ÚLTIMA UBICACIÓN CONOCIDA
   * 
   * ¿Qué hace?: Guarda la última ubicación GPS obtenida exitosamente
   * ¿Cómo lo hace?: Almacena las coordenadas y la hora de la última ubicación
   * 
   * Metáfora: Es como marcar con un alfiler en un mapa el último lugar
   * donde estuviste, por si necesitas recordarlo después.
   */
  async saveLastLocation(latitude: number, longitude: number, accuracy: number): Promise<boolean> {
    try {
      const locationData = {
        latitude,
        longitude,
        accuracy,
        timestamp: new Date().toISOString()
      };

      await Preferences.set({
        key: this.KEYS.LAST_LOCATION,
        value: JSON.stringify(locationData)
      });

      console.log('✅ Última ubicación guardada');
      return true;
    } catch (error) {
      console.error('❌ Error guardando última ubicación:', error);
      return false;
    }
  }

  /**
   * 📍 RECUPERAR ÚLTIMA UBICACIÓN CONOCIDA
   * 
   * ¿Qué hace?: Obtiene la última ubicación GPS guardada
   * ¿Cómo lo hace?: Lee las coordenadas almacenadas anteriormente
   * 
   * Metáfora: Es como mirar el alfiler que pusiste en el mapa
   * para recordar dónde estuviste la última vez.
   */
  async getLastLocation(): Promise<{
    latitude: number;
    longitude: number;
    accuracy: number;
    timestamp: Date;
  } | null> {
    try {
      const result = await Preferences.get({ key: this.KEYS.LAST_LOCATION });
      
      if (!result.value) {
        return null;
      }

      const locationData = JSON.parse(result.value);
      
      return {
        latitude: locationData.latitude,
        longitude: locationData.longitude,
        accuracy: locationData.accuracy,
        timestamp: new Date(locationData.timestamp)
      };
    } catch (error) {
      console.error('❌ Error recuperando última ubicación:', error);
      return null;
    }
  }

  /**
   * ⚙️ GUARDAR CONFIGURACIONES DE LA APP
   * 
   * ¿Qué hace?: Guarda las preferencias y configuraciones del usuario
   * ¿Cómo lo hace?: Almacena un objeto con todas las configuraciones personalizadas
   * 
   * Metáfora: Es como tener un cuaderno donde anotas todas tus preferencias
   * personales: idioma, notificaciones, tema, etc.
   */
  async saveAppSettings(settings: {
    theme?: 'light' | 'dark' | 'auto';
    language?: string;
    notificationsEnabled?: boolean;
    biometricEnabled?: boolean;
    locationAccuracy?: 'high' | 'medium' | 'low';
    autoSync?: boolean;
  }): Promise<boolean> {
    try {
      await Preferences.set({
        key: this.KEYS.APP_SETTINGS,
        value: JSON.stringify(settings)
      });

      console.log('✅ Configuraciones de la app guardadas');
      return true;
    } catch (error) {
      console.error('❌ Error guardando configuraciones:', error);
      return false;
    }
  }

  /**
   * ⚙️ RECUPERAR CONFIGURACIONES DE LA APP
   * 
   * ¿Qué hace?: Obtiene las configuraciones guardadas del usuario
   * ¿Cómo lo hace?: Lee las preferencias almacenadas o usa valores por defecto
   * 
   * Metáfora: Es como consultar tu cuaderno de preferencias para recordar
   * cómo te gusta que funcione la aplicación.
   */
  async getAppSettings(): Promise<{
    theme: 'light' | 'dark' | 'auto';
    language: string;
    notificationsEnabled: boolean;
    biometricEnabled: boolean;
    locationAccuracy: 'high' | 'medium' | 'low';
    autoSync: boolean;
  }> {
    try {
      const result = await Preferences.get({ key: this.KEYS.APP_SETTINGS });
      
      // Configuraciones por defecto
      const defaultSettings = {
        theme: 'auto' as const,
        language: 'es',
        notificationsEnabled: true,
        biometricEnabled: false,
        locationAccuracy: 'high' as const,
        autoSync: true
      };

      if (!result.value) {
        return defaultSettings;
      }

      const savedSettings = JSON.parse(result.value);
      
      // Combinamos configuraciones guardadas con valores por defecto
      return { ...defaultSettings, ...savedSettings };
    } catch (error) {
      console.error('❌ Error recuperando configuraciones:', error);
      // Retornamos configuraciones por defecto en caso de error
      return {
        theme: 'auto',
        language: 'es',
        notificationsEnabled: true,
        biometricEnabled: false,
        locationAccuracy: 'high',
        autoSync: true
      };
    }
  }

  /**
   * 🧹 LIMPIAR TODOS LOS DATOS
   * 
   * ¿Qué hace?: Elimina toda la información guardada en el dispositivo
   * ¿Cómo lo hace?: Borra todas las claves de almacenamiento una por una
   * 
   * Metáfora: Es como hacer una "limpieza general" de tu archivero personal,
   * tirando todos los documentos y empezando de cero.
   */
  async clearAllData(): Promise<boolean> {
    try {
      // Eliminamos todas las claves de almacenamiento
      const keys = Object.values(this.KEYS);
      
      for (const key of keys) {
        await Preferences.remove({ key });
      }

      console.log('✅ Todos los datos locales eliminados');
      return true;
    } catch (error) {
      console.error('❌ Error eliminando todos los datos:', error);
      return false;
    }
  }

  /**
   * 📊 OBTENER ESTADÍSTICAS DE ALMACENAMIENTO
   * 
   * ¿Qué hace?: Proporciona información sobre qué datos están guardados
   * ¿Cómo lo hace?: Verifica la existencia de cada tipo de dato almacenado
   * 
   * Metáfora: Es como hacer un inventario de tu archivero para saber
   * qué documentos tienes guardados y cuáles faltan.
   */
  async getStorageStats(): Promise<{
    hasUserSession: boolean;
    cachedRecordsCount: number;
    hasLastLocation: boolean;
    hasAppSettings: boolean;
    lastActivity?: Date;
  }> {
    try {
      // Verificamos cada tipo de dato
      const [session, records, location, settings] = await Promise.all([
        this.getUserSession(),
        this.getCachedAttendanceRecords(),
        this.getLastLocation(),
        Preferences.get({ key: this.KEYS.APP_SETTINGS })
      ]);

      return {
        hasUserSession: session !== null,
        cachedRecordsCount: records.length,
        hasLastLocation: location !== null,
        hasAppSettings: settings.value !== null,
        lastActivity: session?.lastActivity
      };
    } catch (error) {
      console.error('❌ Error obteniendo estadísticas de almacenamiento:', error);
      return {
        hasUserSession: false,
        cachedRecordsCount: 0,
        hasLastLocation: false,
        hasAppSettings: false
      };
    }
  }
}