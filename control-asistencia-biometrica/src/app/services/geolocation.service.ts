import { Injectable } from '@angular/core';
import { Geolocation, Position } from '@capacitor/geolocation';
import { CampusZone } from '../models/user.model';

/**
 * 📍 SERVICIO DE GEOLOCALIZACIÓN - Clase Magistral
 * 
 * ¿Qué hace este servicio?
 * Este servicio es como el "GPS inteligente" de nuestra aplicación.
 * Se encarga de obtener la ubicación actual del usuario y verificar
 * si está dentro de las zonas permitidas del campus universitario.
 * 
 * Metáfora: Es como tener un guardia de seguridad que verifica que
 * los estudiantes estén físicamente en el campus antes de permitirles
 * marcar su asistencia.
 */

@Injectable({
  providedIn: 'root'
})
export class GeolocationService {

  // Zonas del campus predefinidas (en una app real, esto vendría del backend)
  private campusZones: CampusZone[] = [
    {
      id: 'edificio-a',
      name: 'Edificio A - Aulas Principales',
      centerLatitude: 19.4326,    // Coordenadas de ejemplo (Ciudad de México)
      centerLongitude: -99.1332,
      radiusMeters: 100,          // 100 metros de radio
      isActive: true,
      allowedTimeStart: '07:00',
      allowedTimeEnd: '22:00'
    },
    {
      id: 'biblioteca',
      name: 'Biblioteca Central',
      centerLatitude: 19.4330,
      centerLongitude: -99.1335,
      radiusMeters: 80,
      isActive: true,
      allowedTimeStart: '06:00',
      allowedTimeEnd: '23:00'
    },
    {
      id: 'laboratorios',
      name: 'Edificio de Laboratorios',
      centerLatitude: 19.4322,
      centerLongitude: -99.1328,
      radiusMeters: 120,
      isActive: true,
      allowedTimeStart: '07:00',
      allowedTimeEnd: '21:00'
    }
  ];

  constructor() { }

  /**
   * 🔍 SOLICITAR PERMISOS DE UBICACIÓN
   * 
   * ¿Qué hace?: Pide permiso al usuario para acceder a su ubicación
   * ¿Cómo lo hace?: Usa la API nativa del dispositivo para solicitar permisos
   * 
   * Metáfora: Es como pedirle permiso a alguien antes de preguntarle dónde vive.
   * Es una cuestión de privacidad y cortesía digital.
   */
  async requestLocationPermissions(): Promise<boolean> {
    try {
      // Solicitamos permisos de ubicación al sistema operativo
      const permissions = await Geolocation.requestPermissions();
      
      console.log('📍 Permisos de ubicación:', permissions);
      
      // Verificamos si se otorgaron los permisos necesarios
      if (permissions.location === 'granted') {
        console.log('✅ Permisos de ubicación otorgados');
        return true;
      } else {
        console.log('❌ Permisos de ubicación denegados');
        return false;
      }
    } catch (error) {
      console.error('❌ Error solicitando permisos de ubicación:', error);
      return false;
    }
  }

  /**
   * 📍 OBTENER UBICACIÓN ACTUAL
   * 
   * ¿Qué hace?: Obtiene las coordenadas GPS actuales del dispositivo
   * ¿Cómo lo hace?: Usa el GPS, WiFi y torres celulares para triangular la posición
   * 
   * Metáfora: Es como preguntarle a tu teléfono "¿Dónde estoy ahora mismo?"
   * y que te responda con coordenadas exactas.
   */
  async getCurrentPosition(): Promise<{
    success: boolean;
    position?: Position;
    error?: string;
  }> {
    try {
      // Configuramos las opciones para obtener la ubicación
      const options = {
        enableHighAccuracy: true,    // Usar GPS de alta precisión
        timeout: 10000,              // Esperar máximo 10 segundos
        maximumAge: 60000            // Usar ubicación cacheada si es menor a 1 minuto
      };

      console.log('📍 Obteniendo ubicación actual...');
      
      // Solicitamos la posición actual al GPS
      const position = await Geolocation.getCurrentPosition(options);
      
      console.log('✅ Ubicación obtenida:', {
        latitud: position.coords.latitude,
        longitud: position.coords.longitude,
        precisión: position.coords.accuracy + ' metros'
      });

      return {
        success: true,
        position: position
      };

    } catch (error: any) {
      console.error('❌ Error obteniendo ubicación:', error);
      
      // Interpretamos diferentes tipos de errores para el usuario
      let errorMessage = 'Error desconocido al obtener ubicación';
      
      if (error.message?.includes('timeout')) {
        errorMessage = 'Tiempo agotado. Verifica que tengas GPS activado';
      } else if (error.message?.includes('permission')) {
        errorMessage = 'Permisos de ubicación denegados';
      } else if (error.message?.includes('unavailable')) {
        errorMessage = 'GPS no disponible. Intenta en un lugar abierto';
      }

      return {
        success: false,
        error: errorMessage
      };
    }
  }

  /**
   * 🏫 VERIFICAR SI ESTÁ EN EL CAMPUS
   * 
   * ¿Qué hace?: Comprueba si la ubicación actual está dentro de alguna zona válida del campus
   * ¿Cómo lo hace?: Calcula la distancia entre la posición actual y cada zona del campus
   * 
   * Metáfora: Es como tener un mapa del campus con círculos dibujados alrededor
   * de cada edificio, y verificar si el estudiante está dentro de algún círculo.
   */
  async isInCampus(latitude: number, longitude: number): Promise<{
    isInCampus: boolean;
    zone?: CampusZone;
    distance?: number;
    allZoneDistances?: Array<{zone: CampusZone, distance: number}>;
  }> {
    try {
      const currentTime = new Date().toTimeString().slice(0, 5); // Formato HH:MM
      const allDistances: Array<{zone: CampusZone, distance: number}> = [];

      // Revisamos cada zona del campus
      for (const zone of this.campusZones) {
        // Solo verificamos zonas activas
        if (!zone.isActive) continue;

        // Calculamos la distancia a esta zona
        const distance = this.calculateDistance(
          latitude, longitude,
          zone.centerLatitude, zone.centerLongitude
        );

        allDistances.push({ zone, distance });

        // Verificamos si está dentro del radio permitido
        if (distance <= zone.radiusMeters) {
          // Verificamos si está en horario permitido
          if (this.isTimeInRange(currentTime, zone.allowedTimeStart, zone.allowedTimeEnd)) {
            console.log(`✅ Usuario en zona válida: ${zone.name} (${distance.toFixed(1)}m)`);
            
            return {
              isInCampus: true,
              zone: zone,
              distance: distance,
              allZoneDistances: allDistances
            };
          } else {
            console.log(`⏰ Usuario en zona ${zone.name} pero fuera de horario permitido`);
          }
        }
      }

      // Si llegamos aquí, no está en ninguna zona válida
      console.log('❌ Usuario fuera del campus');
      
      return {
        isInCampus: false,
        allZoneDistances: allDistances
      };

    } catch (error) {
      console.error('❌ Error verificando ubicación en campus:', error);
      return {
        isInCampus: false
      };
    }
  }

  /**
   * 📏 CALCULAR DISTANCIA ENTRE DOS PUNTOS
   * 
   * ¿Qué hace?: Calcula la distancia en metros entre dos coordenadas GPS
   * ¿Cómo lo hace?: Usa la fórmula de Haversine (matemáticas de navegación)
   * 
   * Metáfora: Es como usar una regla muy precisa para medir la distancia
   * entre dos puntos en un mapa, pero considerando que la Tierra es redonda.
   */
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Radio de la Tierra en metros
    
    // Convertimos grados a radianes (matemáticas necesarias)
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;

    // Aplicamos la fórmula de Haversine
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    const distance = R * c; // Distancia en metros
    
    return distance;
  }

  /**
   * ⏰ VERIFICAR SI LA HORA ACTUAL ESTÁ EN EL RANGO PERMITIDO
   * 
   * ¿Qué hace?: Comprueba si la hora actual está dentro del horario permitido de la zona
   * ¿Cómo lo hace?: Compara la hora actual con las horas de inicio y fin permitidas
   * 
   * Metáfora: Es como verificar si una tienda está abierta comparando
   * la hora actual con el horario de atención.
   */
  private isTimeInRange(currentTime: string, startTime: string, endTime: string): boolean {
    // Convertimos las horas a minutos para facilitar la comparación
    const timeToMinutes = (time: string): number => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };

    const current = timeToMinutes(currentTime);
    const start = timeToMinutes(startTime);
    const end = timeToMinutes(endTime);

    // Verificamos si está en el rango
    return current >= start && current <= end;
  }

  /**
   * 🗺️ OBTENER ZONAS DEL CAMPUS
   * 
   * ¿Qué hace?: Devuelve la lista de todas las zonas configuradas del campus
   * ¿Cómo lo hace?: Retorna el array de zonas (en una app real vendría del servidor)
   * 
   * Metáfora: Es como pedir el mapa del campus con todas las áreas marcadas.
   */
  getCampusZones(): CampusZone[] {
    return [...this.campusZones]; // Devolvemos una copia para evitar modificaciones
  }

  /**
   * 📊 OBTENER ESTADÍSTICAS DE UBICACIÓN
   * 
   * ¿Qué hace?: Proporciona información detallada sobre la ubicación actual
   * ¿Cómo lo hace?: Combina la posición GPS con el análisis de zonas del campus
   * 
   * Metáfora: Es como tener un reporte completo que te dice no solo dónde estás,
   * sino qué tan cerca estás de cada edificio del campus.
   */
  async getLocationStats(): Promise<{
    currentPosition?: Position;
    campusStatus: {
      isInCampus: boolean;
      currentZone?: CampusZone;
      nearestZone?: {zone: CampusZone, distance: number};
      allDistances: Array<{zone: CampusZone, distance: number}>;
    };
  }> {
    // Obtenemos la posición actual
    const positionResult = await this.getCurrentPosition();
    
    if (!positionResult.success || !positionResult.position) {
      return {
        campusStatus: {
          isInCampus: false,
          allDistances: []
        }
      };
    }

    // Verificamos el estado del campus
    const campusCheck = await this.isInCampus(
      positionResult.position.coords.latitude,
      positionResult.position.coords.longitude
    );

    // Encontramos la zona más cercana
    let nearestZone: {zone: CampusZone, distance: number} | undefined;
    if (campusCheck.allZoneDistances && campusCheck.allZoneDistances.length > 0) {
      nearestZone = campusCheck.allZoneDistances.reduce((nearest, current) => 
        current.distance < nearest.distance ? current : nearest
      );
    }

    return {
      currentPosition: positionResult.position,
      campusStatus: {
        isInCampus: campusCheck.isInCampus,
        currentZone: campusCheck.zone,
        nearestZone: nearestZone,
        allDistances: campusCheck.allZoneDistances || []
      }
    };
  }
}