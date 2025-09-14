import { Component, OnInit } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader,
  IonCardTitle, IonCardContent, IonButton, IonIcon, IonItem, IonLabel,
  IonToast, IonLoading, IonSpinner
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  schoolOutline, fingerPrintOutline, settingsOutline, logInOutline,
  informationCircleOutline, checkmarkCircleOutline, alertCircleOutline,
  closeCircleOutline
} from 'ionicons/icons';

// Importamos nuestros servicios personalizados
import { BiometricAuthService } from '../services/biometric-auth.service';
import { SecureStorageService } from '../services/secure-storage.service';
import { User, UserSession } from '../models/user.model';

/**
 * 🔐 COMPONENTE DE AUTENTICACIÓN BIOMÉTRICA - Clase Magistral
 *
 * ¿Qué hace este componente?
 * Este componente es la "puerta de entrada" de nuestra aplicación.
 * Maneja toda la lógica de autenticación usando biometría (FaceID/TouchID)
 * y gestiona el estado de la sesión del usuario.
 *
 * Metáfora: Es como el guardia de seguridad en la entrada de la universidad
 * que verifica tu identidad antes de dejarte pasar al campus.
 */

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader,
    IonCardTitle, IonCardContent, IonButton, IonIcon, IonItem, IonLabel,
    IonToast, IonLoading, IonSpinner
  ],
})
export class Tab1Page implements OnInit {

  // Variables para controlar el estado de la interfaz
  biometricAvailable = false;        // ¿El dispositivo tiene biometría?
  biometricConfigured = false;       // ¿Ya se configuró la biometría?
  biometricStatus = 'Verificando...'; // Mensaje de estado actual
  biometricType = 'Desconocido';     // Tipo de biometría disponible
  biometricIcon = 'help-outline';    // Icono a mostrar
  biometricColor = 'medium';         // Color del icono

  // Variables para controlar la interfaz de usuario
  isLoading = false;                 // ¿Está procesando algo?
  showToast = false;                 // ¿Mostrar mensaje emergente?
  toastMessage = '';                 // Mensaje del toast
  toastColor = 'success';            // Color del toast
  showLoading = false;               // ¿Mostrar pantalla de carga?

  constructor(
    private biometricService: BiometricAuthService,
    private storageService: SecureStorageService
  ) {
    // Registramos los iconos que vamos a usar
    addIcons({
      schoolOutline,
      fingerPrintOutline,
      settingsOutline,
      logInOutline,
      informationCircleOutline,
      checkmarkCircleOutline,
      alertCircleOutline,
      closeCircleOutline
    });
  }

  /**
   * 🚀 INICIALIZACIÓN DEL COMPONENTE
   *
   * ¿Qué hace?: Se ejecuta cuando la página se carga por primera vez
   * ¿Cómo lo hace?: Verifica el estado de la biometría y sesiones existentes
   *
   * Metáfora: Es como cuando llegas a la universidad y el guardia revisa
   * si ya tienes un pase válido o si necesitas registrarte.
   */
  async ngOnInit() {
    console.log('🔐 Inicializando página de autenticación...');

    // Verificamos si ya hay una sesión activa
    await this.checkExistingSession();

    // Verificamos el estado de la biometría
    await this.checkBiometricStatus();
  }

  /**
   * 👤 VERIFICAR SESIÓN EXISTENTE
   *
   * ¿Qué hace?: Revisa si el usuario ya está logueado
   * ¿Cómo lo hace?: Consulta el almacenamiento seguro por sesiones guardadas
   *
   * Metáfora: Es como revisar si ya tienes un "pase de estudiante válido"
   * en tu billetera antes de pedir uno nuevo.
   */
  private async checkExistingSession() {
    try {
      const session = await this.storageService.getUserSession();

      if (session) {
        console.log('✅ Sesión existente encontrada para:', session.user.firstName);

        // Si hay sesión válida, podríamos redirigir automáticamente
        // Por ahora solo mostramos un mensaje
        this.showMessage('Sesión activa encontrada', 'success');
      }
    } catch (error) {
      console.error('❌ Error verificando sesión existente:', error);
    }
  }

  /**
   * 🔍 VERIFICAR ESTADO DE BIOMETRÍA
   *
   * ¿Qué hace?: Revisa qué capacidades biométricas tiene el dispositivo
   * ¿Cómo lo hace?: Usa nuestro servicio biométrico para consultar el hardware
   *
   * Metáfora: Es como preguntarle al guardia de seguridad qué métodos
   * de identificación acepta (credencial, huella, reconocimiento facial, etc.)
   */
  private async checkBiometricStatus() {
    try {
      console.log('🔍 Verificando estado de biometría...');

      // Verificamos disponibilidad
      const availability = await this.biometricService.checkBiometricAvailability();
      this.biometricAvailable = availability.isAvailable;

      // Obtenemos el tipo de biometría
      this.biometricType = await this.biometricService.getBiometricType();

      // Verificamos si ya está configurada
      this.biometricConfigured = await this.biometricService.isBiometricConfigured();

      // Actualizamos la interfaz según el estado
      this.updateBiometricUI();

    } catch (error) {
      console.error('❌ Error verificando biometría:', error);
      this.biometricStatus = 'Error al verificar biometría';
      this.biometricIcon = 'close-circle-outline';
      this.biometricColor = 'danger';
    }
  }

  /**
   * 🎨 ACTUALIZAR INTERFAZ DE BIOMETRÍA
   *
   * ¿Qué hace?: Actualiza los elementos visuales según el estado de la biometría
   * ¿Cómo lo hace?: Cambia iconos, colores y mensajes basándose en la disponibilidad
   *
   * Metáfora: Es como cambiar las señales en la entrada según si el sistema
   * de acceso está funcionando o no.
   */
  private updateBiometricUI() {
    if (!this.biometricAvailable) {
      this.biometricStatus = 'Biometría no disponible en este dispositivo';
      this.biometricIcon = 'close-circle-outline';
      this.biometricColor = 'danger';
    } else if (!this.biometricConfigured) {
      this.biometricStatus = 'Biometría disponible pero no configurada';
      this.biometricIcon = 'alert-circle-outline';
      this.biometricColor = 'warning';
    } else {
      this.biometricStatus = 'Biometría configurada y lista para usar';
      this.biometricIcon = 'checkmark-circle-outline';
      this.biometricColor = 'success';
    }
  }

  /**
   * 🔓 AUTENTICAR CON BIOMETRÍA
   *
   * ¿Qué hace?: Inicia el proceso de autenticación biométrica
   * ¿Cómo lo hace?: Llama al servicio biométrico y maneja la respuesta
   *
   * Metáfora: Es como poner tu dedo en el lector de huellas o mirar
   * a la cámara para que te reconozca el sistema.
   */
  async authenticateWithBiometric() {
    if (!this.biometricAvailable) {
      this.showMessage('Biometría no disponible', 'danger');
      return;
    }

    if (!this.biometricConfigured) {
      this.showMessage('Primero debes configurar la biometría', 'warning');
      return;
    }

    try {
      this.isLoading = true;
      this.showLoading = true;

      console.log('🔓 Iniciando autenticación biométrica...');

      // Intentamos autenticar con biometría
      const result = await this.biometricService.authenticateWithBiometric();

      if (result.success && result.credentials) {
        console.log('✅ Autenticación biométrica exitosa');

        // Aquí simularemos la creación de una sesión de usuario
        await this.createUserSession(result.credentials.username);

        this.showMessage('¡Autenticación exitosa!', 'success');

        // En una app real, aquí redirigiríamos a la página principal
        console.log('🎉 Usuario autenticado, redirigiendo...');

      } else {
        console.log('❌ Autenticación biométrica fallida:', result.error);
        this.showMessage(result.error || 'Error en autenticación', 'danger');
      }

    } catch (error) {
      console.error('❌ Error en autenticación biométrica:', error);
      this.showMessage('Error inesperado en autenticación', 'danger');
    } finally {
      this.isLoading = false;
      this.showLoading = false;
    }
  }

  /**
   * ⚙️ CONFIGURAR BIOMETRÍA
   *
   * ¿Qué hace?: Inicia el proceso de configuración de credenciales biométricas
   * ¿Cómo lo hace?: Solicita credenciales y las guarda de forma segura
   *
   * Metáfora: Es como registrar tu huella dactilar en el sistema de acceso
   * del edificio por primera vez.
   */
  async setupBiometric() {
    try {
      this.isLoading = true;

      console.log('⚙️ Configurando biometría...');

      // En una app real, aquí pedirías las credenciales al usuario
      // Por ahora usaremos datos de ejemplo
      const username = 'estudiante@universidad.edu';
      const password = 'password123'; // En producción, esto vendría de un formulario

      const success = await this.biometricService.setCredentials(username, password);

      if (success) {
        this.biometricConfigured = true;
        this.updateBiometricUI();
        this.showMessage('¡Biometría configurada exitosamente!', 'success');
        console.log('✅ Biometría configurada correctamente');
      } else {
        this.showMessage('Error configurando biometría', 'danger');
      }

    } catch (error) {
      console.error('❌ Error configurando biometría:', error);
      this.showMessage('Error inesperado configurando biometría', 'danger');
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * 📝 LOGIN MANUAL (PARA DESARROLLO)
   *
   * ¿Qué hace?: Permite acceso sin biometría para propósitos de desarrollo
   * ¿Cómo lo hace?: Crea una sesión de usuario con datos de prueba
   *
   * Metáfora: Es como tener una "llave maestra" que solo usan los técnicos
   * para acceder al sistema cuando están haciendo mantenimiento.
   */
  async loginManually() {
    try {
      this.isLoading = true;

      console.log('📝 Iniciando login manual (desarrollo)...');

      // Creamos una sesión de prueba
      await this.createUserSession('desarrollo@universidad.edu');

      this.showMessage('Login manual exitoso (desarrollo)', 'success');

    } catch (error) {
      console.error('❌ Error en login manual:', error);
      this.showMessage('Error en login manual', 'danger');
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * 👤 CREAR SESIÓN DE USUARIO
   *
   * ¿Qué hace?: Crea y guarda una nueva sesión de usuario
   * ¿Cómo lo hace?: Genera datos de usuario y los almacena de forma segura
   *
   * Metáfora: Es como recibir tu "pase de estudiante temporal" después
   * de que verificaron tu identidad en recepción.
   */
  private async createUserSession(email: string) {
    // Datos de usuario de ejemplo (en una app real vendrían del servidor)
    const user: User = {
      id: '12345',
      firstName: 'Juan Carlos',
      lastName: 'Pérez García',
      email: email,
      studentId: 'EST-2024-001',
      career: 'Ingeniería en Sistemas',
      semester: 6,
      biometricEnabled: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true
    };

    // Creamos la sesión
    const session: UserSession = {
      user: user,
      token: 'jwt-token-example-' + Date.now(), // En producción sería un JWT real
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Expira en 24 horas
      biometricVerified: true,
      lastActivity: new Date()
    };

    // Guardamos la sesión
    const saved = await this.storageService.saveUserSession(session);

    if (saved) {
      console.log('✅ Sesión de usuario creada y guardada');
    } else {
      throw new Error('No se pudo guardar la sesión');
    }
  }

  /**
   * 💬 MOSTRAR MENSAJE AL USUARIO
   *
   * ¿Qué hace?: Muestra un mensaje temporal al usuario
   * ¿Cómo lo hace?: Configura el toast con el mensaje y color apropiados
   *
   * Metáfora: Es como los anuncios que aparecen en las pantallas del campus
   * para informar a los estudiantes sobre algo importante.
   */
  private showMessage(message: string, color: 'success' | 'danger' | 'warning' | 'primary' = 'primary') {
    this.toastMessage = message;
    this.toastColor = color;
    this.showToast = true;

    console.log(`💬 Mensaje mostrado: ${message}`);
  }
}
