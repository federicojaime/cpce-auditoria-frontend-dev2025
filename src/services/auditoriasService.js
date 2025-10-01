// src/services/auditoriasService.js CORREGIDO
import api from './api';

export const auditoriasService = {
  // Obtener auditorías pendientes
  getPendientes: async (params = {}) => {
    try {
      const queryParams = new URLSearchParams();

      // Agregar parámetros de filtro si existen
      if (params.search) queryParams.append('search', params.search);
      if (params.page) queryParams.append('page', params.page);
      if (params.limit) queryParams.append('limit', params.limit);
      if (params.sortBy) queryParams.append('sortBy', params.sortBy);
      if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);

      const url = `/auditorias/pendientes${queryParams.toString() ? `?${queryParams}` : ''}`;
      const response = await api.get(url);

      return {
        success: true,
        data: response.data.data || [],
        total: response.data.total || 0,
        message: response.data.message || 'Auditorías cargadas correctamente'
      };
    } catch (error) {
      console.error('Error en getPendientes:', error);
      return {
        success: false,
        data: [],
        total: 0,
        message: error.response?.data?.message || 'Error al obtener auditorías pendientes'
      };
    }
  },

  // Reenviar email de auditoría procesada
  reenviarEmail: async (id) => {
    try {
      console.log(`Reenviando email para auditoría ${id}`);
      
      const response = await api.post(`/auditorias/${id}/reenviar-email`);

      console.log('Email reenviado exitosamente:', response.data);
      return {
        success: true,
        data: response.data,
        message: response.data.message || 'Email reenviado correctamente'
      };
    } catch (error) {
      console.error('Error en reenviarEmail:', error);
      return {
        success: false,
        data: {},
        message: error.response?.data?.message || 'Error al reenviar email'
      };
    }
  },

  // Obtener auditorías históricas
  getHistoricas: async (params = {}) => {
    try {
      const queryParams = new URLSearchParams();

      if (params.search) queryParams.append('search', params.search);
      if (params.page) queryParams.append('page', params.page);
      if (params.limit) queryParams.append('limit', params.limit);
      if (params.fechaDesde) queryParams.append('fechaDesde', params.fechaDesde);
      if (params.fechaHasta) queryParams.append('fechaHasta', params.fechaHasta);

      const url = `/auditorias/historicas${queryParams.toString() ? `?${queryParams}` : ''}`;
      const response = await api.get(url);

      return {
        success: true,
        data: response.data.data || [],
        total: response.data.total || 0,
        message: response.data.message || 'Auditorías históricas cargadas correctamente'
      };
    } catch (error) {
      console.error('Error en getHistoricas:', error);
      return {
        success: false,
        data: [],
        total: 0,
        message: error.response?.data?.message || 'Error al obtener auditorías históricas'
      };
    }
  },

  // Obtener auditoría específica para procesar
  getAuditoria: async (id) => {
    try {
      const response = await api.get(`/auditorias/${id}`);

      return {
        success: true,
        data: response.data.auditoria || {},
        message: response.data.message || 'Auditoría cargada correctamente'
      };
    } catch (error) {
      console.error('Error en getAuditoria:', error);
      return {
        success: false,
        data: {},
        message: error.response?.data?.message || 'Error al obtener datos de la auditoría'
      };
    }
  },

  // ⭐ NUEVA FUNCIÓN - Obtener auditoría desde historial (solo lectura)
  getAuditoriaHistorial: async (id) => {
    try {
      console.log('Obteniendo auditoría historial ID:', id);
      
      const response = await api.get(`/auditorias/historial/${id}`);
      
      console.log('Respuesta auditoría historial:', response.data);
      
      if (response.data.success) {
        return {
          success: true,
          auditoria: response.data.auditoria
        };
      } else {
        return {
          success: false,
          message: response.data.message || 'Error al obtener la auditoría'
        };
      }
    } catch (error) {
      console.error('Error en getAuditoriaHistorial:', error);
      
      if (error.response?.status === 404) {
        return {
          success: false,
          message: 'Auditoría no encontrada'
        };
      }
      
      return {
        success: false,
        message: error.response?.data?.message || 'Error al obtener la auditoría desde historial'
      };
    }
  },

  // Procesar auditoría (aprobar/denegar medicamentos)
procesarAuditoria: async (id, datos) => {
  try {
    console.log('🔥 Enviando datos al backend:', datos);
    
    // 🔥 VALIDACIÓN Y LIMPIEZA DE DATOS ANTES DE ENVIAR
    const datosLimpios = {
      chequedos: datos.chequedos || '',
      nochequeados: datos.nochequeados || '',
      cobert1: String(datos.cobert1 || '50'),
      cobert2: String(datos.cobert2 || '50'),
      cobert3: String(datos.cobert3 || '50'),
      cobert4: String(datos.cobert4 || '50'),
      cobert2_1: datos.cobert2_1 || 'CE',
      cobert2_2: datos.cobert2_2 || 'CE',
      cobert2_3: datos.cobert2_3 || 'CE',
      cobert2_4: datos.cobert2_4 || 'CE',
      nota: datos.nota || '',
      estadoIdentidad: datos.estadoIdentidad !== undefined ? datos.estadoIdentidad : 0,
      enviarMedico: datos.enviarMedico || false
    };

    // 🔥 ELIMINAR CAMPOS UNDEFINED O NULL
    Object.keys(datosLimpios).forEach(key => {
      if (datosLimpios[key] === undefined || datosLimpios[key] === null) {
        delete datosLimpios[key];
      }
    });

    console.log('📋 Datos limpiados para enviar:', datosLimpios);

    const response = await api.post(`/auditorias/${id}/procesar`, datosLimpios);

    console.log('✅ Respuesta del backend:', response.data);

    return {
      success: true,
      data: response.data,
      message: response.data.message || 'Auditoría procesada correctamente'
    };
  } catch (error) {
    console.error('❌ Error en procesarAuditoria:', error);
    
    // 🔥 MANEJO MEJORADO DE ERRORES
    let errorMessage = 'Error al procesar la auditoría';
    
    if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.response?.data?.debug) {
      errorMessage = `${error.response.data.message || 'Error de validación'} - Debug: ${JSON.stringify(error.response.data.debug)}`;
    } else if (error.response?.status === 400) {
      errorMessage = 'Error en los datos enviados. Verifique la información.';
    } else if (error.response?.status === 404) {
      errorMessage = 'Auditoría no encontrada';
    } else if (error.response?.status === 403) {
      errorMessage = 'No tiene permisos para realizar esta acción';
    } else if (error.response?.status === 500) {
      errorMessage = 'Error interno del servidor';
    }
    
    return {
      success: false,
      data: {},
      message: errorMessage,
      debug: error.response?.data || error.message
    };
  }
},

  // Enviar a médico auditor
  enviarMedicoAuditor: async (id) => {
    try {
      const response = await api.post(`/auditorias/${id}/enviar-medico`);

      return {
        success: true,
        data: response.data,
        message: response.data.message || 'Auditoría enviada a médico auditor'
      };
    } catch (error) {
      console.error('Error en enviarMedicoAuditor:', error);
      return {
        success: false,
        data: {},
        message: error.response?.data?.message || 'Error al enviar a médico auditor'
      };
    }
  },

  // Revertir auditoría
  revertirAuditoria: async (id, nota = '') => {
    try {
      const response = await api.post(`/auditorias/${id}/revertir-borrar`, {
        accion: '1', // 1 = revertir
        nota
      });

      return {
        success: true,
        data: response.data,
        message: response.data.message || 'Auditoría revertida correctamente'
      };
    } catch (error) {
      console.error('Error en revertirAuditoria:', error);
      return {
        success: false,
        data: {},
        message: error.response?.data?.message || 'Error al revertir la auditoría'
      };
    }
  },

  // Buscar auditorías con filtros
  buscarAuditorias: async (filters) => {
    try {
      console.log('Enviando filtros al backend:', filters);

      // Preparar datos para enviar al backend
      const requestData = {
        dni: filters.dni || null,
        fechaDesde: filters.fechaDesde || null,
        fechaHasta: filters.fechaHasta || null
      };

      // Llamar al endpoint correcto
      const response = await api.post('/auditorias/historicos-pendientes', requestData);

      console.log('Respuesta del backend:', response.data);

      // Validar estructura de respuesta
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
          total: response.data.total || 0,
          recordsTotal: response.data.recordsTotal || 0,
          recordsFiltered: response.data.recordsFiltered || 0
        };
      } else {
        return {
          success: false,
          message: response.data?.message || 'Error en la búsqueda',
          data: []
        };
      }
    } catch (error) {
      console.error('Error en buscarAuditorias:', error);
      
      // Manejar diferentes tipos de errores
      if (error.response) {
        // Error de respuesta del servidor
        return {
          success: false,
          message: error.response.data?.message || `Error del servidor: ${error.response.status}`,
          data: []
        };
      } else if (error.request) {
        // Error de red
        return {
          success: false,
          message: 'Error de conexión con el servidor',
          data: []
        };
      } else {
        // Error desconocido
        return {
          success: false,
          message: 'Error inesperado en la búsqueda',
          data: []
        };
      }
    }
  },

  // Obtener historial de paciente
  getHistorialPaciente: async (filters) => {
    try {
      // Construir query params correctamente
      const params = new URLSearchParams();
      
      // Parámetros obligatorios
      params.append('dni', filters.dni);
      params.append('page', filters.page || 1);
      params.append('limit', filters.limit || 10);
      
      // Parámetros opcionales
      if (filters.fechaDesde) params.append('fechaDesde', filters.fechaDesde);
      if (filters.fechaHasta) params.append('fechaHasta', filters.fechaHasta);
      if (filters.search) params.append('search', filters.search);
      
      console.log('Query params:', params.toString());
      
      const response = await api.get(`/auditorias/historial-paciente?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Error en getHistorialPaciente:', error);
      
      // Manejar errores de respuesta
      if (error.response) {
        return {
          success: false,
          message: error.response.data?.message || 'Error al obtener historial',
          data: [],
          total: 0
        };
      }
      
      // Error de red u otro
      return {
        success: false,
        message: 'Error de conexión al servidor',
        data: [],
        total: 0
      };
    }
  },

  // Exportar Excel con datos específicos
  exportarExcelConDatos: async (datos, filtros) => {
    try {
      console.log('🔍 DEBUG: Usando api.js para exportación');
      console.log('📊 Datos:', { cantidad: datos?.length || 0 });
      console.log('🔍 Filtros:', filtros);

      // Validar datos
      if (!datos || datos.length === 0) {
        return {
          success: false,
          message: 'No hay datos para exportar'
        };
      }

      // USAR TU INSTANCIA DE API EXISTENTE
      const response = await api.post('/auditorias/generar-excel-datos', {
        datos: datos,
        filtros: filtros,
        timestamp: new Date().toISOString()
      }, {
        responseType: 'blob' // ¡IMPORTANTE! Para archivos
      });

      console.log('📨 Respuesta de api.js:', {
        status: response.status,
        statusText: response.statusText,
        dataType: typeof response.data,
        dataSize: response.data?.size || 'unknown'
      });

      // Verificar que response.data es un blob
      if (!response.data || !(response.data instanceof Blob)) {
        console.error('❌ La respuesta no es un Blob válido');
        throw new Error('Respuesta inválida del servidor');
      }

      console.log('✅ Blob recibido:', {
        size: response.data.size,
        type: response.data.type
      });

      // Validar que el blob tiene contenido
      if (response.data.size === 0) {
        throw new Error('El archivo generado está vacío');
      }

      return {
        success: true,
        blob: response.data,
        message: 'Excel generado correctamente'
      };
      
    } catch (error) {
      console.error('💥 Error en exportarExcelConDatos (api.js):');
      console.error('📛 Mensaje:', error.message);
      console.error('📛 Response status:', error.response?.status);
      console.error('📛 Response data:', error.response?.data);
      
      // Si el error viene del backend, intentar extraer el mensaje
      let errorMessage = error.message || 'Error al generar Excel';
      
      if (error.response?.data) {
        try {
          // Si el error response es text, intentar parsearlo
          if (typeof error.response.data === 'string') {
            const errorData = JSON.parse(error.response.data);
            errorMessage = errorData.message || errorMessage;
          } else if (error.response.data.message) {
            errorMessage = error.response.data.message;
          }
        } catch (parseError) {
          console.log('🔍 No se pudo parsear el error del backend');
        }
      }
      
      return {
        success: false,
        message: errorMessage,
        error: error
      };
    }
  },

  // Generar reporte Excel
  generarExcel: async (fecha) => {
    try {
      const response = await api.post('/auditorias/excel', { fecha }, {
        responseType: 'blob' // Para manejar archivos
      });

      // Crear URL para descargar el archivo
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `auditorias_${fecha}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      return {
        success: true,
        message: 'Archivo Excel descargado correctamente'
      };
    } catch (error) {
      console.error('Error en generarExcel:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Error al generar el archivo Excel'
      };
    }
  },

  // Obtener auditorías médicas (solo para médicos auditores)
  getAuditoriasMedicas: async (params = {}) => {
    try {
      const queryParams = new URLSearchParams();

      if (params.search) queryParams.append('search', params.search);
      if (params.page) queryParams.append('page', params.page);
      if (params.limit) queryParams.append('limit', params.limit);

      const url = `/auditorias/medicas${queryParams.toString() ? `?${queryParams}` : ''}`;
      const response = await api.get(url);

      return {
        success: true,
        data: response.data.data || [],
        total: response.data.total || 0,
        message: response.data.message || 'Auditorías médicas cargadas correctamente'
      };
    } catch (error) {
      console.error('Error en getAuditoriasMedicas:', error);
      return {
        success: false,
        data: [],
        total: 0,
        message: error.response?.data?.message || 'Error al obtener auditorías médicas'
      };
    }
  },

  // ===============================
  // FUNCIONES PARA PDF
  // ===============================

  // Generar PDF de la auditoría
  generarPDF: async (id, estadoIdentidad = 0, forzar = false) => {
    try {
      console.log(`🔥 Generando PDF para auditoría ${id} (forzar: ${forzar})`);
      
      // Si no se fuerza, primero verificar si existe usando el nuevo endpoint
      if (!forzar) {
        try {
          const verificacion = await api.get(`/auditorias/${id}/verificar-regenerar-pdf`, {
            params: { estado: estadoIdentidad }
          });
          
          if (verificacion.data.success && verificacion.data.existe) {
            console.log('✅ PDF verificado como existente y válido');
            return {
              success: true,
              data: {
                url: verificacion.data.url,
                existia: !verificacion.data.regenerado,
                regenerado: verificacion.data.regenerado || false,
                tamaño: verificacion.data.tamaño
              },
              message: verificacion.data.regenerado ? 'PDF regenerado' : 'PDF existente válido'
            };
          }
        } catch (verifyError) {
          console.log('⚠️ Error en verificación, procediendo con generación normal:', verifyError.message);
        }
      }
      
      // Generar PDF usando el endpoint normal
      const response = await api.post(`/auditorias/${id}/generar-pdf`, {
        estado: estadoIdentidad,
        forzar: forzar
      });

      console.log('📋 Respuesta generación PDF:', response.data);
      
      if (response.data.success) {
        return {
          success: true,
          data: response.data.data || response.data,
          message: response.data.message || 'PDF generado correctamente'
        };
      } else {
        return {
          success: false,
          data: {},
          message: response.data.message || 'Error al generar PDF'
        };
      }
    } catch (error) {
      console.error('❌ Error en generarPDF:', error);
      
      let errorMessage = 'Error al generar PDF';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.status === 404) {
        errorMessage = 'Auditoría no encontrada';
      } else if (error.response?.status === 500) {
        errorMessage = 'Error interno del servidor al generar PDF';
      }
      
      return {
        success: false,
        data: {},
        message: errorMessage
      };
    }
  },

  // Descargar PDF directamente como archivo
   descargarPDF: async (id, estadoIdentidad = 0) => {
    try {
      console.log(`📥 Descarga de PDF para auditoría ${id}`);
      
      // 1. Verificar/generar PDF primero
      const resultadoGeneracion = await auditoriasService.generarPDF(id, estadoIdentidad, false);
      
      if (!resultadoGeneracion.success) {
        throw new Error(resultadoGeneracion.message);
      }
      
      // 2. Descargar usando la ruta directa del backend
      const response = await api.get(`/auditorias/${id}/descargar-pdf-directo`, {
        params: { estado: estadoIdentidad },
        responseType: 'blob'
      });

      // Verificar que realmente es un PDF
      if (response.data.size === 0) {
        throw new Error('El archivo PDF está vacío');
      }
      
      // Crear URL temporal para el blob
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      
      // Crear elemento 'a' temporal para la descarga
      const a = document.createElement('a');
      a.href = url;
      a.download = `auditoria-${id}-${new Date().toISOString().split('T')[0]}.pdf`;
      a.style.display = 'none';
      
      // Agregar al DOM, hacer clic y remover
      document.body.appendChild(a);
      a.click();
      
      // Limpiar después de un pequeño delay
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        if (document.body.contains(a)) {
          document.body.removeChild(a);
        }
      }, 100);
      
      console.log('✅ PDF descargado correctamente');
      return {
        success: true,
        message: 'PDF descargado correctamente'
      };
    } catch (error) {
      console.error('❌ Error en descarga:', error);
      return {
        success: false,
        message: error.message || 'Error al descargar PDF'
      };
    }
  },

  // Abrir PDF en nueva ventana
abrirPDF: async (id, estadoIdentidad = 0) => {
    try {
      console.log(`🌐 Abriendo PDF para auditoría ${id}`);
      
      // 1. Usar el endpoint de verificación/regeneración
      const resultadoVerificacion = await auditoriasService.generarPDF(id, estadoIdentidad, false);
      
      if (resultadoVerificacion.success) {
        const urlPDF = resultadoVerificacion.data?.url;
        
        if (urlPDF) {
          console.log(`🔗 Abriendo PDF: ${urlPDF}`);
          
          // Esperar un momento para asegurar que el archivo esté listo
          setTimeout(() => {
            window.open(urlPDF, '_blank', 'noopener,noreferrer');
          }, 1000);
          
          return { 
            success: true, 
            message: 'PDF abierto correctamente',
            data: { url: urlPDF }
          };
        } else {
          throw new Error('No se obtuvo URL del PDF');
        }
      } else {
        throw new Error(`Error al verificar/generar PDF: ${resultadoVerificacion.message}`);
      }
      
    } catch (error) {
      console.error('❌ Error en abrirPDF:', error);
      return {
        success: false,
        message: error.message || 'Error al abrir PDF'
      };
    }
  },

  // Obtener URL del PDF (sin generar)
  obtenerURLPDF: (id) => {
    return `https://cpce.recetasalud.ar/audi/tmp/audinro${id}.pdf`;
  },
  
  // Verificar si el PDF existe
verificarPDFExiste: async (id) => {
    try {
      console.log(`🔍 Verificando PDF para auditoría ${id}`);
      
      const response = await api.get(`/auditorias/${id}/verificar-regenerar-pdf`);
      
      return {
        success: response.data.success,
        existe: response.data.existe,
        url: response.data.url,
        datos: response.data
      };
    } catch (error) {
      console.error('❌ Error verificando PDF:', error);
      return {
        success: false,
        existe: false
      };
    }
  },

   // 🔥 CORRECCIÓN EN auditoriasService.js - verificarPDFAccesible

verificarPDFAccesible: async (url) => {
    try {
        console.log(`🌐 Verificando accesibilidad de: ${url}`);
        
        // 🔥 CORRECCIÓN: En desarrollo, usar la URL del backend directamente
        let urlParaVerificar = url;
        
        if (import.meta.env.DEV) {
            // Extraer el nombre del archivo de la URL
            const nombreArchivo = url.split('/').pop();
            
            // 🔥 USAR LA RUTA CORRECTA DEL BACKEND (/audi/tmp/)
            const backendURL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
            urlParaVerificar = `${backendURL}/audi/tmp/${nombreArchivo}`;
            
            console.log(`🔧 Desarrollo: usando URL local: ${urlParaVerificar}`);
        }
        
        // 🔥 HACER PETICIÓN HEAD CON HEADERS CORRECTOS
        const response = await fetch(urlParaVerificar, { 
            method: 'HEAD',
            cache: 'no-cache',
            mode: 'cors',
            headers: {
                'Accept': 'application/pdf'
                // 🔥 QUITAR Cache-Control de aquí ya que está en allowedHeaders del servidor
            }
        });
        
        const accesible = response.ok && response.status === 200;
        
        console.log(`📋 URL ${accesible ? 'ACCESIBLE' : 'NO ACCESIBLE'}: ${urlParaVerificar} (Status: ${response.status})`);
        
        return {
            accesible: accesible,
            status: response.status,
            url: urlParaVerificar,
            urlOriginal: url,
            headers: {
                contentType: response.headers.get('content-type'),
                contentLength: response.headers.get('content-length')
            }
        };
    } catch (error) {
        console.error('❌ Error verificando accesibilidad:', error);
        return {
            accesible: false,
            status: 0,
            url: url,
            error: error.message
        };
    }
},
  // Regenerar PDF forzadamente
  regenerarPDF: async (id, estadoIdentidad = 0) => {
    try {
      console.log(`🔄 Regenerando PDF forzadamente para auditoría ${id}`);
      
      const response = await api.post(`/auditorias/${id}/regenerar-pdf`, {
        estado: estadoIdentidad
      });

      if (response.data.success) {
        console.log('✅ PDF regenerado exitosamente');
        return {
          success: true,
          data: response.data.data,
          message: response.data.message || 'PDF regenerado correctamente'
        };
      } else {
        return {
          success: false,
          message: response.data.message || 'Error al regenerar PDF'
        };
      }
    } catch (error) {
      console.error('❌ Error regenerando PDF:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Error al regenerar PDF'
      };
    }
  },

  // ===============================
  // FUNCIONES FARMALINK
  // ===============================

  // Verificar estado de Farmalink para una auditoría
  verificarEstadoFarmalink: async (auditoriaId) => {
    try {
      const response = await api.get(`/auditorias/estadoFarmalink/${auditoriaId}`);
      return {
        success: true,
        data: response.data.data || {},
        message: response.data.message || 'Estado obtenido correctamente'
      };
    } catch (error) {
      console.error('Error verificando estado Farmalink:', error);
      return {
        success: false,
        data: {},
        message: error.response?.data?.message || 'Error al verificar estado Farmalink'
      };
    }
  },

  // Reprocesar medicamentos con errores en Farmalink
  reprocesarFarmalink: async (auditoriaId, medicamentos) => {
    try {
      const response = await api.post(`/auditorias/reprocesarFarmalink/${auditoriaId}`, {
        medicamentos: medicamentos
      });
      return {
        success: true,
        data: response.data,
        message: response.data.message || 'Medicamentos marcados para reprocesamiento'
      };
    } catch (error) {
      console.error('Error reprocesando Farmalink:', error);
      return {
        success: false,
        data: {},
        message: error.response?.data?.message || 'Error al reprocesar medicamentos'
      };
    }
  },

  // Obtener log de procesamiento Farmalink
  getLogFarmalink: async (auditoriaId, fecha = null) => {
    try {
      const params = fecha ? `?fecha=${fecha}` : '';
      const response = await api.get(`/auditorias/logFarmalink/${auditoriaId}${params}`);
      return {
        success: true,
        data: response.data.data || {},
        message: response.data.message || 'Log obtenido correctamente'
      };
    } catch (error) {
      console.error('Error obteniendo log Farmalink:', error);
      return {
        success: false,
        data: {},
        message: error.response?.data?.message || 'Error al obtener log de Farmalink'
      };
    }
  },

  // Procesar con Farmalink (función auxiliar para el hook)
  procesarFarmalink: async (accion, datos) => {
    try {
      const response = await api.post('/auditorias/procesarFarmalink', {
        accion: accion,
        ...datos
      });
      return response.data;
    } catch (error) {
      console.error('Error procesando Farmalink:', error);
      throw error;
    }
  },

  // Procesar y generar PDF en una sola operación
  procesarYGenerarPDF: async (id, datos) => {
    try {
      console.log(`🔥 Procesando auditoría ${id} y generando PDF automáticamente`);
      
      // 1. Procesar la auditoría
      const resultadoProcesamiento = await auditoriasService.procesarAuditoria(id, datos);
      
      if (!resultadoProcesamiento.success) {
        throw new Error(resultadoProcesamiento.message || 'Error al procesar auditoría');
      }
      
      console.log('✅ Auditoría procesada exitosamente');
      
      // 2. Generar PDF automáticamente (con un pequeño delay)
      setTimeout(async () => {
        try {
          const estadoIdentidad = datos.estadoIdentidad || 0;
          const resultadoPDF = await auditoriasService.generarPDF(id, estadoIdentidad);
          
          if (resultadoPDF.success) {
            console.log('✅ PDF generado automáticamente');
          } else {
            console.error('❌ Error generando PDF automático:', resultadoPDF.message);
          }
        } catch (pdfError) {
          console.error('❌ Excepción generando PDF automático:', pdfError);
        }
      }, 1000);
      
      return {
        success: true,
        message: 'Auditoría procesada correctamente. PDF en generación...',
        data: resultadoProcesamiento.data
      };
    } catch (error) {
      console.error('❌ Error en procesarYGenerarPDF:', error);
      return {
        success: false,
        message: error.message || 'Error al procesar auditoría'
      };
    }
  },

  // Función auxiliar para calcular edad
  calculateAge: (fechaNacimiento) => {
    if (!fechaNacimiento) return null;

    const birthDate = new Date(fechaNacimiento);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  }
};