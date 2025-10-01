// Variables globales del sistema
let reactorActive = false;
let failureMode = false;
let eventHistory = [];
let reactorStartTime = null;
let tiempoOperativo = 0;

// Generar partículas de fondo
const particlesContainer = document.getElementById('particles');
for (let i = 0; i < 50; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 15 + 's';
    particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
    particlesContainer.appendChild(particle);
}

// Función para mostrar secciones
function mostrarSeccion(seccion) {
    // Ocultar todas las secciones
    document.getElementById('seccion-control').classList.remove('seccion-activa');
    document.getElementById('seccion-control').classList.add('seccion-oculta');
    
    document.getElementById('seccion-reactores').classList.remove('seccion-activa');
    document.getElementById('seccion-reactores').classList.add('seccion-oculta');
    
    document.getElementById('seccion-monitoreo').classList.remove('seccion-activa');
    document.getElementById('seccion-monitoreo').classList.add('seccion-oculta');
    
    document.getElementById('seccion-seguridad').classList.remove('seccion-activa');
    document.getElementById('seccion-seguridad').classList.add('seccion-oculta');
    
    // Mostrar la sección seleccionada
    const seccionId = 'seccion-' + seccion;
    document.getElementById(seccionId).classList.remove('seccion-oculta');
    document.getElementById(seccionId).classList.add('seccion-activa');
    
    addLog('📍 Navegación: Sección ' + seccion.toUpperCase() + ' activada');
}

// Actualizar valores de sliders
document.getElementById('tempSlider').addEventListener('input', function() {
    document.getElementById('tempValue').textContent = this.value + ' °C';
    verificarParametros();
});

document.getElementById('pressureSlider').addEventListener('input', function() {
    document.getElementById('pressureValue').textContent = this.value + ' Bar';
    verificarParametros();
});

document.getElementById('coolantSlider').addEventListener('input', function() {
    document.getElementById('coolantValue').textContent = this.value + ' %';
    verificarParametros();
});

document.getElementById('powerSlider').addEventListener('input', function() {
    document.getElementById('powerValue').textContent = this.value + ' %';
    verificarParametros();
});

// Función para agregar eventos al log
function addLog(message, type = 'normal') {
    const logContainer = document.getElementById('eventLog');
    const logEntry = document.createElement('div');
    logEntry.className = 'log-entry';
    
    if (type === 'error') logEntry.classList.add('error');
    if (type === 'warning') logEntry.classList.add('warning');
    
    const timestamp = new Date().toLocaleTimeString();
    logEntry.textContent = `[${timestamp}] ${message}`;
    
    logContainer.insertBefore(logEntry, logContainer.firstChild);
    eventHistory.push({ timestamp, message, type });
    
    // Limitar el log a 50 entradas
    if (logContainer.children.length > 50) {
        logContainer.removeChild(logContainer.lastChild);
    }
}

// Verificar parámetros del reactor
function verificarParametros() {
    const temp = parseInt(document.getElementById('tempSlider').value);
    const pressure = parseInt(document.getElementById('pressureSlider').value);
    const coolant = parseInt(document.getElementById('coolantSlider').value);
    const power = parseInt(document.getElementById('powerSlider').value);
    
    let status = 'ÓPTIMO';
    let statusColor = '#00ff88';
    let critical = false;
    
    // Verificar temperatura crítica
    if (temp > 700) {
        status = 'CRÍTICO';
        statusColor = '#ff0055';
        critical = true;
    } else if (temp > 550 || temp < 300) {
        status = 'ADVERTENCIA';
        statusColor = '#ffaa00';
    }
    
    // Verificar presión crítica
    if (pressure > 180) {
        status = 'CRÍTICO';
        statusColor = '#ff0055';
        critical = true;
    } else if (pressure > 150 || pressure < 80) {
        if (status !== 'CRÍTICO') {
            status = 'ADVERTENCIA';
            statusColor = '#ffaa00';
        }
    }
    
    // Verificar refrigerante crítico
    if (coolant < 30) {
        status = 'CRÍTICO';
        statusColor = '#ff0055';
        critical = true;
    } else if (coolant < 60) {
        if (status !== 'CRÍTICO') {
            status = 'ADVERTENCIA';
            statusColor = '#ffaa00';
        }
    }
    
    // Actualizar interfaz
    document.getElementById('systemState').textContent = status;
    document.getElementById('systemState').style.color = statusColor;
    document.getElementById('systemStatus').textContent = 'SISTEMA ' + status;
    document.getElementById('systemStatus').style.borderColor = statusColor;
    document.getElementById('systemStatus').style.color = statusColor;
}

// Aplicar cambio de temperatura
function aplicarTemperatura() {
    const temp = document.getElementById('tempSlider').value;
    addLog('✓ Temperatura ajustada a ' + temp + '°C');
    verificarParametros();
    actualizarMonitoreo();
}

// Ajustar presión del sistema
function ajustarPresion() {
    const pressure = document.getElementById('pressureSlider').value;
    addLog('✓ Presión ajustada a ' + pressure + ' Bar');
    verificarParametros();
    actualizarMonitoreo();
}

// Actualizar nivel de refrigerante
function actualizarRefrigerante() {
    const coolant = document.getElementById('coolantSlider').value;
    addLog('✓ Nivel de refrigerante actualizado a ' + coolant + '%');
    verificarParametros();
    actualizarMonitoreo();
}

// Modificar nivel de potencia
function modificarPotencia() {
    const power = document.getElementById('powerSlider').value;
    addLog('✓ Nivel de potencia modificado a ' + power + '%');
    verificarParametros();
    actualizarMonitoreo();
}

// Iniciar reactor
function iniciarReactor() {
    if (!reactorActive) {
        reactorActive = true;
        reactorStartTime = Date.now();
        
        // Actualizar estado visual
        const reactorStatus = document.getElementById('reactorStatus');
        reactorStatus.textContent = '🟢 REACTOR ACTIVO';
        reactorStatus.classList.add('active');
        
        // Habilitar/Deshabilitar botones
        document.getElementById('btnIniciar').disabled = true;
        document.getElementById('btnDetener').disabled = false;
        
        addLog('🟢 REACTOR INICIADO - Secuencia de arranque completada', 'normal');
        document.getElementById('systemStatus').textContent = 'SISTEMA OPERACIONAL';
        
        actualizarMonitoreo();
        iniciarSimulacionAleatoria();
        actualizarTiempoOperativo();
        
        // Actualizar estado de reactores
        document.getElementById('reactor1-status').textContent = 'Operando';
        document.getElementById('reactor2-status').textContent = 'Operando';
    } else {
        addLog('⚠️ El reactor ya está en funcionamiento', 'warning');
    }
}

// Detener reactor
function detenerReactor() {
    if (reactorActive) {
        reactorActive = false;
        
        // Actualizar estado visual
        const reactorStatus = document.getElementById('reactorStatus');
        reactorStatus.textContent = '🔴 REACTOR DETENIDO';
        reactorStatus.classList.remove('active');
        
        // Habilitar/Deshabilitar botones
        document.getElementById('btnIniciar').disabled = false;
        document.getElementById('btnDetener').disabled = true;
        
        addLog('🟡 REACTOR EN DETENCIÓN - Enfriamiento progresivo activado', 'warning');
        document.getElementById('systemStatus').textContent = 'SISTEMA DETENIENDO';
        
        // Reducir potencia gradualmente
        let currentPower = parseInt(document.getElementById('powerSlider').value);
        const powerInterval = setInterval(() => {
            if (currentPower > 0) {
                currentPower -= 5;
                document.getElementById('powerSlider').value = currentPower;
                document.getElementById('powerValue').textContent = currentPower + ' %';
            } else {
                clearInterval(powerInterval);
                addLog('✓ Reactor completamente detenido');
                document.getElementById('systemStatus').textContent = 'SISTEMA DETENIDO';
                
                // Actualizar estado de reactores
                document.getElementById('reactor1-status').textContent = 'Standby';
                document.getElementById('reactor2-status').textContent = 'Standby';
            }
        }, 500);
    } else {
        addLog('⚠️ El reactor ya está detenido', 'warning');
    }
}

// Simular falla con panel de peligro distinguido
function simularFalla() {
    if (!reactorActive) {
        addLog('⚠️ No se puede simular falla: Reactor no está activo', 'warning');
        return;
    }
    
    failureMode = true;
    
    const fallas = [
        {
            nombre: 'SOBRECALENTAMIENTO DEL NÚCLEO',
            descripcion: 'Temperatura crítica detectada en el núcleo del reactor',
            accion: () => {
                document.getElementById('tempSlider').value = 750;
                document.getElementById('tempValue').textContent = '750 °C';
            },
            stats: '🌡️ Temperatura: 750°C (CRÍTICO)\n⚠️ Límite seguro: 500°C'
        },
        {
            nombre: 'PRESIÓN EXCESIVA EN EL SISTEMA',
            descripcion: 'Presión peligrosa detectada en el sistema primario',
            accion: () => {
                document.getElementById('pressureSlider').value = 195;
                document.getElementById('pressureValue').textContent = '195 Bar';
            },
            stats: '⚙️ Presión: 195 Bar (CRÍTICO)\n⚠️ Límite seguro: 140 Bar'
        },
        {
            nombre: 'FUGA MASIVA DE REFRIGERANTE',
            descripcion: 'Fuga crítica detectada en el sistema de refrigeración',
            accion: () => {
                document.getElementById('coolantSlider').value = 20;
                document.getElementById('coolantValue').textContent = '20 %';
            },
            stats: '💧 Refrigerante: 20% (CRÍTICO)\n⚠️ Nivel mínimo: 60%'
        },
        {
            nombre: 'PICO DE POTENCIA NO CONTROLADO',
            descripcion: 'Reacción en cadena no controlada detectada',
            accion: () => {
                document.getElementById('powerSlider').value = 100;
                document.getElementById('powerValue').textContent = '100 %';
                document.getElementById('tempSlider').value = 680;
                document.getElementById('tempValue').textContent = '680 °C';
            },
            stats: '⚡ Potencia: 100% (CRÍTICO)\n🌡️ Temperatura: 680°C (CRÍTICO)\n⚠️ Sistema desestabilizado'
        },
        {
            nombre: 'FALLO MÚLTIPLE DE SISTEMAS',
            descripcion: 'Fallo catastrófico en múltiples sistemas',
            accion: () => {
                document.getElementById('tempSlider').value = 720;
                document.getElementById('tempValue').textContent = '720 °C';
                document.getElementById('pressureSlider').value = 185;
                document.getElementById('pressureValue').textContent = '185 Bar';
                document.getElementById('coolantSlider').value = 25;
                document.getElementById('coolantValue').textContent = '25 %';
            },
            stats: '🌡️ Temperatura: 720°C (CRÍTICO)\n⚙️ Presión: 185 Bar (CRÍTICO)\n💧 Refrigerante: 25% (CRÍTICO)\n⚠️ EMERGENCIA MÁXIMA'
        }
    ];
    
    const fallaSeleccionada = fallas[Math.floor(Math.random() * fallas.length)];
    
    addLog('🚨 FALLA SIMULADA: ' + fallaSeleccionada.nombre, 'error');
    fallaSeleccionada.accion();
    
    // Mostrar panel de peligro
    const dangerPanel = document.getElementById('dangerPanel');
    const dangerMessage = document.getElementById('dangerMessage');
    const dangerStats = document.getElementById('dangerStats');
    
    dangerMessage.textContent = fallaSeleccionada.descripcion;
    dangerStats.innerHTML = fallaSeleccionada.stats.split('\n').join('<br>');
    
    dangerPanel.classList.add('active');
    
    setTimeout(() => {
        verificarParametros();
        failureMode = false;
    }, 500);
}

// Estabilizar reactor (solucionar la falla)
function estabilizarReactor() {
    addLog('🛡️ INICIANDO PROTOCOLO DE ESTABILIZACIÓN...', 'warning');
    
    // Animación de estabilización
    let pasos = 0;
    const estabilizarInterval = setInterval(() => {
        pasos++;
        
        switch(pasos) {
            case 1:
                addLog('⚙️ Reduciendo temperatura del núcleo...');
                const tempActual = parseInt(document.getElementById('tempSlider').value);
                document.getElementById('tempSlider').value = Math.max(450, tempActual - 100);
                document.getElementById('tempValue').textContent = document.getElementById('tempSlider').value + ' °C';
                break;
            case 2:
                addLog('⚙️ Normalizando presión del sistema...');
                document.getElementById('pressureSlider').value = 120;
                document.getElementById('pressureValue').textContent = '120 Bar';
                break;
            case 3:
                addLog('💧 Restaurando refrigerante...');
                document.getElementById('coolantSlider').value = 85;
                document.getElementById('coolantValue').textContent = '85 %';
                break;
            case 4:
                addLog('⚡ Ajustando potencia a niveles seguros...');
                document.getElementById('powerSlider').value = 75;
                document.getElementById('powerValue').textContent = '75 %';
                break;
            case 5:
                addLog('✅ REACTOR ESTABILIZADO EXITOSAMENTE');
                document.getElementById('dangerPanel').classList.remove('active');
                verificarParametros();
                clearInterval(estabilizarInterval);
                break;
        }
    }, 1000);
}

// Actualizar tiempo operativo
function actualizarTiempoOperativo() {
    setInterval(() => {
        if (reactorActive && reactorStartTime) {
            const tiempoTranscurrido = Math.floor((Date.now() - reactorStartTime) / 1000);
            const horas = Math.floor(tiempoTranscurrido / 3600);
            const minutos = Math.floor((tiempoTranscurrido % 3600) / 60);
            const segundos = tiempoTranscurrido % 60;
            
            const tiempoFormateado = `${horas}h ${minutos}m ${segundos}s`;
            
            document.getElementById('reactor1-time').textContent = tiempoFormateado;
            document.getElementById('reactor2-time').textContent = tiempoFormateado;
        }
    }, 1000);
}

// Generar reporte del sistema
function generarReporte() {
    const temp = document.getElementById('tempSlider').value;
    const pressure = document.getElementById('pressureSlider').value;
    const coolant = document.getElementById('coolantSlider').value;
    const power = document.getElementById('powerSlider').value;
    const status = document.getElementById('systemState').textContent;
    const reactorState = reactorActive ? 'ACTIVO' : 'DETENIDO';
    
    const fecha = new Date().toLocaleString();
    
    let reporte = `
═══════════════════════════════════════════════════
   NEXUS NUCLEAR - REPORTE DEL SISTEMA
═══════════════════════════════════════════════════

Fecha y Hora: ${fecha}
Estado del Reactor: ${reactorState}
Estado del Sistema: ${status}

─────────────────────────────────────────────────
PARÁMETROS OPERACIONALES
─────────────────────────────────────────────────

Temperatura del Núcleo: ${temp}°C
  └─ Rango óptimo: 400-500°C
  └─ Estado: ${temp >= 400 && temp <= 500 ? '✓ ÓPTIMO' : temp > 500 ? '⚠ ELEVADO' : '⚠ BAJO'}

Presión del Sistema: ${pressure} Bar
  └─ Rango óptimo: 100-140 Bar
  └─ Estado: ${pressure >= 100 && pressure <= 140 ? '✓ ÓPTIMO' : pressure > 140 ? '⚠ ELEVADO' : '⚠ BAJO'}

Nivel de Refrigerante: ${coolant}%
  └─ Nivel mínimo: 60%
  └─ Estado: ${coolant >= 60 ? '✓ ÓPTIMO' : coolant >= 30 ? '⚠ BAJO' : '🚨 CRÍTICO'}

Nivel de Potencia: ${power}%
  └─ Rango nominal: 70-85%
  └─ Estado: ${power >= 70 && power <= 85 ? '✓ NOMINAL' : '⚠ FUERA DE RANGO'}

─────────────────────────────────────────────────
HISTORIAL DE EVENTOS RECIENTES (Últimos 10)
─────────────────────────────────────────────────

${eventHistory.slice(-10).reverse().map(event => 
    `[${event.timestamp}] ${event.message}`
).join('\n')}

─────────────────────────────────────────────────
RECOMENDACIONES
─────────────────────────────────────────────────

${temp > 500 ? '• Reducir temperatura del núcleo\n' : ''}${pressure > 140 ? '• Ajustar presión del sistema\n' : ''}${coolant < 60 ? '• Rellenar refrigerante inmediatamente\n' : ''}${power < 70 || power > 85 ? '• Ajustar nivel de potencia al rango nominal\n' : ''}${status === 'ÓPTIMO' ? '• Todos los sistemas operando correctamente\n• Mantener monitoreo constante' : ''}

═══════════════════════════════════════════════════
Reporte generado por NEXUS Nuclear Control System
═══════════════════════════════════════════════════
    `;
    
    // Mostrar reporte en consola y crear descarga
    console.log(reporte);
    
    // Crear archivo de texto para descarga
    const blob = new Blob([reporte], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NEXUS_Reporte_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    addLog('📊 Reporte del sistema generado y descargado correctamente');
    alert('📊 REPORTE GENERADO\n\nEl reporte completo ha sido descargado como archivo de texto.\nTambién puedes verlo en la consola del navegador (F12).');
}

// Actualizar monitoreo en tiempo real
function actualizarMonitoreo() {
    const power = parseInt(document.getElementById('powerSlider').value);
    const temp = parseInt(document.getElementById('tempSlider').value);
    
    // Calcular potencia de salida basada en parámetros
    const powerOutput = ((power / 100) * 4.2).toFixed(1);
    document.getElementById('powerOutput').textContent = powerOutput + ' GW';
    
    // Calcular radiación basada en potencia
    const radiation = (0.08 + (power / 100) * 0.08).toFixed(2);
    document.getElementById('radiation').textContent = radiation + ' mSv';
    
    // Temperatura promedio
    document.getElementById('avgTemp').textContent = temp + '°C';
}

// Simulación aleatoria de fluctuaciones
function iniciarSimulacionAleatoria() {
    setInterval(() => {
        if (reactorActive && !failureMode) {
            // Pequeñas fluctuaciones aleatorias
            const tempActual = parseInt(document.getElementById('tempSlider').value);
            const nuevaTemp = tempActual + Math.floor(Math.random() * 10 - 5);
            
            if (nuevaTemp >= 200 && nuevaTemp <= 800) {
                document.getElementById('tempSlider').value = nuevaTemp;
                document.getElementById('tempValue').textContent = nuevaTemp + ' °C';
            }
            
            actualizarMonitoreo();
        }
    }, 5000);
}

// Inicializar sistema
addLog('✓ Sistema NEXUS Nuclear iniciado correctamente');
actualizarMonitoreo();
verificarParametros();