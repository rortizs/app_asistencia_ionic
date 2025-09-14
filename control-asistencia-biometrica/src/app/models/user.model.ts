/**
 * 📚 MODELO DE USUARIO - Clase Magistral
 * 
 * ¿Qué es un modelo?
 * Un modelo es como el "molde" o "plantilla" que define cómo debe verse
 * la información de un usuario en nuestra aplicación.
 * 
 * Metáfora: Es como el formulario de inscripción universitaria que tiene
 * campos específicos: nombre, matrícula, carrera, etc.
 */

export interface User {
  // ID único del usuario - como el número de matrícula universitaria
  id: string;
  
  // Información personal básica
  firstName: string;    // Nombre(s) del estudiante
  lastName: string;     // Apellidos del estudiante
  email: string;        // Correo institucional (@universidad.edu)
  
  // Información académica
  studentId: string;    // Matrícula o código estudiantil
  career: string;       // Carrera que estudia
  semester: number;     // Semestre actual
  
  // Configuración de seguridad biométrica
  biometricEnabled: boolean;  // ¿Tiene activada la biometría?
  
  // Metadatos del sistema
  createdAt: Date;      // Fecha de registro en el sistema
  updatedAt: Date;      // Última actualización de datos
  isActive: boolean;    // ¿Está activo en el sistema?
}

/**
 * 📍 MODELO DE REGISTRO DE ASISTENCIA
 * 
 * Este modelo representa cada vez que un estudiante marca su asistencia.
 * Es como una "ficha" que se llena cada vez que alguien llega a clase.
 */
export interface AttendanceRecord {
  id: string;
  userId: string;           // ¿Quién marcó asistencia?
  
  // Información temporal
  timestamp: Date;          // ¿Cuándo marcó? (fecha y hora exacta)
  
  // Información geográfica - como un "sello de ubicación"
  latitude: number;         // Coordenada de latitud (norte-sur)
  longitude: number;        // Coordenada de longitud (este-oeste)
  accuracy: number;         // Precisión del GPS en metros
  
  // Información académica
  courseId?: string;        // ¿A qué materia corresponde? (opcional)
  courseName?: string;      // Nombre de la materia
  
  // Método de autenticación usado
  authMethod: 'face' | 'fingerprint' | 'manual';  // ¿Cómo se autenticó?
  
  // Estado del registro
  status: 'present' | 'late' | 'absent';  // Estado de asistencia
  
  // Validación de ubicación
  isValidLocation: boolean;  // ¿Estaba en el campus?
  campusZone?: string;      // ¿En qué zona del campus? (opcional)
}

/**
 * 🏫 MODELO DE CONFIGURACIÓN DEL CAMPUS
 * 
 * Define las zonas geográficas válidas donde se puede marcar asistencia.
 * Es como delimitar las "áreas permitidas" del campus universitario.
 */
export interface CampusZone {
  id: string;
  name: string;             // Nombre de la zona (ej: "Edificio A", "Biblioteca")
  
  // Coordenadas del centro de la zona
  centerLatitude: number;
  centerLongitude: number;
  
  // Radio de cobertura en metros
  radiusMeters: number;     // ¿Qué tan grande es la zona válida?
  
  // Configuración
  isActive: boolean;        // ¿Está activa esta zona?
  allowedTimeStart: string; // Hora de inicio permitida (ej: "07:00")
  allowedTimeEnd: string;   // Hora de fin permitida (ej: "22:00")
}

/**
 * 🔐 MODELO DE SESIÓN DE USUARIO
 * 
 * Información que se mantiene mientras el usuario está "logueado".
 * Es como el "pase temporal" que te dan en recepción de un edificio.
 */
export interface UserSession {
  user: User;
  token: string;            // Token JWT para autenticación
  expiresAt: Date;          // ¿Cuándo expira la sesión?
  biometricVerified: boolean; // ¿Se verificó con biometría?
  lastActivity: Date;       // Última actividad registrada
}