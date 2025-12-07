// Variables globales
let metodoActual = null;
let graficaActual = null;
let chartInstance = null;
let datosCalculo = {};

// Constantes
const COLORES = {
    principal: '#1a1a2e',
    secundario: '#16213e',
    acento: '#0f3460',
    destacado: '#4cc9f0',
    texto: '#ffffff',
    fondoEntrada: '#2d3047',
    fondoBoton: '#0f3460',
    botonHover: '#4cc9f0',
    error: '#ff6b6b',
    exito: '#51cf66'
};

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar con el primer método
    mostrarParametros('trapecio');
    
    // Configurar canvas de gráficas
    const ctx = document.getElementById('graphCanvas').getContext('2d');
    // El gráfico se inicializará cuando se necesite
});

// Funciones de interfaz
function mostrarAyuda() {
    document.getElementById('helpModal').style.display = 'block';
}

function cerrarAyuda() {
    document.getElementById('helpModal').style.display = 'none';
}

function mostrarParametros(metodo) {
    metodoActual = metodo;
    const container = document.getElementById('parametros-container');
    let html = '';
    
    const nombresMetodos = {
        'trapecio': '📐 TRAPECIO COMPUESTO',
        'simpson': '📐 SIMPSON COMPUESTO',
        'euler': '📈 MÉTODO DE EULER',
        'taylor': '📈 TAYLOR ORDEN 2',
        'rungekutta': '📈 RUNGE-KUTTA 4'
    };
    
    html += `<h3 class="method-title">${nombresMetodos[metodo]}</h3>`;
    
    if (metodo === 'trapecio' || metodo === 'simpson') {
        html += `
            <div class="parameters-container">
                <div class="parameter-row">
                    <div class="parameter-group">
                        <label>Límite inferior (a):</label>
                        <input type="text" id="input-a" value="0" class="parameter-input">
                    </div>
                    <div class="parameter-group">
                        <label>Límite superior (b):</label>
                        <input type="text" id="input-b" value="7" class="parameter-input">
                    </div>
                </div>
                <div class="parameter-group">
                    <label>Subintervalos (n):</label>
                    <input type="text" id="input-n" value="6" class="parameter-input">
                    ${metodo === 'simpson' ? '<p class="info-text">(n debe ser número par)</p>' : ''}
                </div>
                <div class="parameter-group">
                    <label>Función f(x):</label>
                    <input type="text" id="input-fx" value="x^2" class="parameter-input">
                    <p class="info-text">Ejemplos: x^2, 5 - 0.1x^2, sen(x), e^x, πx</p>
                </div>
            </div>
        `;
    } else {
        html += `
            <div class="parameters-container">
                <div class="parameter-row">
                    <div class="parameter-group">
                        <label>t inicial (t0):</label>
                        <input type="text" id="input-t0" value="0" class="parameter-input">
                    </div>
                    <div class="parameter-group">
                        <label>t final (tf):</label>
                        <input type="text" id="input-tf" value="1" class="parameter-input">
                    </div>
                </div>
                <div class="parameter-row">
                    <div class="parameter-group">
                        <label>Paso (h):</label>
                        <input type="text" id="input-h" value="0.1" class="parameter-input">
                    </div>
                    <div class="parameter-group">
                        <label>Valor inicial (y0):</label>
                        <input type="text" id="input-y0" value="0" class="parameter-input">
                    </div>
                </div>
                <div class="parameter-group">
                    <label>Función f(t, y):</label>
                    <input type="text" id="input-fty" value="9.81 - 0.05y^2" class="parameter-input">
                    <p class="info-text">Ejemplo: 9.81 - 0.05y^2, sen(t)*y, e^(-y)</p>
                </div>
        `;
        
        if (metodo === 'taylor') {
            html += `
                <div class="parameter-group">
                    <label>Derivada parcial ∂f/∂t:</label>
                    <input type="text" id="input-dfdt" value="0" class="parameter-input">
                </div>
                <div class="parameter-group">
                    <label>Derivada parcial ∂f/∂y:</label>
                    <input type="text" id="input-dfdy" value="-0.1y" class="parameter-input">
                </div>
            `;
        }
        
        html += `</div>`;
    }
    
    // Campo para valor real
    html += `
        <div class="checkbox-container">
            <input type="checkbox" id="check-valor-real" onchange="alternarValorReal()">
            <label for="check-valor-real">📏 Calcular error (tengo valor exacto)</label>
        </div>
        <div class="parameter-group">
            <input type="text" id="input-valor-real" class="parameter-input" disabled 
                   placeholder="Ingrese el valor exacto">
        </div>
    `;
    
    container.innerHTML = html;
    document.getElementById('conversion-indicator').textContent = '';
    document.getElementById('resultados-text').value = '';
}

function alternarValorReal() {
    const checkbox = document.getElementById('check-valor-real');
    const input = document.getElementById('input-valor-real');
    input.disabled = !checkbox.checked;
}

// Conversión de formato matemático
function convertirFormatoMatematico(texto) {
    if (!texto) return texto;
    
    const original = texto;
    let resultado = texto;
    
    // Insertar * entre número y letra
    resultado = resultado.replace(/(\d)([a-zA-Z(])/g, '$1*$2');
    
    // Insertar * entre ) y letra/número
    resultado = resultado.replace(/\)([a-zA-Z0-9(])/g, ')*$1');
    
    // Convertir potencias (^ a **)
    resultado = resultado.replace(/\^/g, '**');
    
    // Reemplazar funciones en español
    const reemplazos = {
        'sen': 'Math.sin',
        'Sen': 'Math.sin',
        'SEN': 'Math.sin',
        'cos': 'Math.cos',
        'Cos': 'Math.cos',
        'COS': 'Math.cos',
        'tan': 'Math.tan',
        'Tan': 'Math.tan',
        'TAN': 'Math.tan',
        'ln': 'Math.log',
        'log': 'Math.log10',
        'sqrt': 'Math.sqrt',
        '√': 'Math.sqrt',
        'exp': 'Math.exp',
        'e^': 'Math.exp',
        'π': 'Math.PI',
        'pi': 'Math.PI',
        'PI': 'Math.PI',
    };
    
    for (const [viejo, nuevo] of Object.entries(reemplazos)) {
        resultado = resultado.replace(new RegExp(viejo, 'g'), nuevo);
    }
    
    // Asegurar que funciones Math tengan Math.
    const funcionesMath = ['sin', 'cos', 'tan', 'log', 'log10', 'exp', 'sqrt'];
    funcionesMath.forEach(funcion => {
        const patron = new RegExp(`(?<!Math\\.)${funcion}\\(`, 'g');
        resultado = resultado.replace(patron, `Math.${funcion}(`);
    });
    
    // Mostrar conversión si es diferente
    if (resultado !== original) {
        document.getElementById('conversion-indicator').textContent = 
            `ℹ️ Conversión: ${original} → ${resultado}`;
        document.getElementById('conversion-indicator').style.color = COLORES.exito;
    }
    
    return resultado;
}

// Función para convertir valores (maneja π)
function convertirValor(valorStr) {
    if (!valorStr || valorStr.trim() === '') {
        throw new Error("Valor vacío");
    }
    
    valorStr = valorStr.trim();
    
    // Reemplazar π por Math.PI
    if (valorStr.includes('π')) {
        if (valorStr === 'π') {
            return Math.PI;
        } else {
            const expresion = valorStr.replace(/π/g, 'Math.PI');
            return eval(expresion);
        }
    }
    
    // Manejar 'pi' (texto)
    if (valorStr.toLowerCase().includes('pi')) {
        const expresion = valorStr.toLowerCase().replace(/pi/g, 'Math.PI');
        return eval(expresion);
    }
    
    // Si no tiene π, convertir a float
    return parseFloat(valorStr);
}

// Función segura para evaluar funciones
function evaluarFuncion(expresion, variables) {
    const contexto = { Math };
    Object.assign(contexto, variables);
    
    try {
        // Crear función con los parámetros
        const params = Object.keys(contexto);
        const valores = params.map(p => contexto[p]);
        
        // Usar Function constructor para mayor seguridad
        const func = new Function(...params, `return ${expresion};`);
        return func(...valores);
    } catch (error) {
        throw new Error(`Error al evaluar función: ${expresion}\n${error.message}`);
    }
}

// MÉTODOS NUMÉRICOS (Misma lógica que en Python)
function trapezoidal(f, a, b, n) {
    let integral = 0;
    let fxn = [];
    let h = (b - a) / n;
    let x = a;
    
    for (let i = 0; i <= n; i++) {
        fxn.push(f(x));
        x += h;
    }
    
    for (let i = 1; i < n; i++) {
        integral += fxn[i];
    }
    
    integral = (h / 2) * (2 * integral + fxn[0] + fxn[n]);
    return integral;
}

function simpson(f, a, b, n) {
    if (n % 2 !== 0) {
        throw new Error("n debe ser par para Simpson");
    }
    
    let suma2 = 0;
    let integral = 0;
    let fxn = [];
    let h = (b - a) / n;
    let x = a;
    
    for (let i = 0; i <= n; i++) {
        fxn.push(f(x));
        x += h;
    }
    
    for (let i = 1; i <= n/2; i++) {
        integral += fxn[2*i - 1];
    }
    integral *= 4;
    
    for (let i = 1; i < n/2; i++) {
        suma2 += fxn[2*i];
    }
    suma2 *= 2;
    
    integral = (integral + suma2 + fxn[0] + fxn[n]) * (h / 3);
    return integral;
}

function euler(f, t0, tf, h, y0) {
    let n = (tf - t0) / h;
    let ti = [t0];
    let yi = [y0];
    
    for (let i = 0; i < n; i++) {
        yi.push(yi[i] + h * f(ti[i], yi[i]));
        ti.push(ti[i] + h);
    }
    
    return yi[n];
}

function taylor2(f, df_dt, df_dy, t0, tf, h, y0) {
    let n = (tf - t0) / h;
    let ti = [t0];
    let yi = [y0];
    
    for (let i = 0; i < n; i++) {
        const termino = yi[i] + h * f(ti[i], yi[i]) + 
                       (Math.pow(h, 2) / 2) * 
                       (df_dt(ti[i], yi[i]) + df_dy(ti[i], yi[i]) * f(ti[i], yi[i]));
        yi.push(termino);
        ti.push(ti[i] + h);
    }
    
    return yi[n];
}

function rk4(f, t0, tf, h, y0) {
    let n = (tf - t0) / h;
    let ti = [t0];
    let yi = [y0];
    
    for (let i = 0; i < n; i++) {
        const k1 = f(ti[i], yi[i]);
        const k2 = f(ti[i] + (1/2) * h, yi[i] + (1/2) * k1 * h);
        const k3 = f(ti[i] + (1/2) * h, yi[i] + (1/2) * k2 * h);
        const k4 = f(ti[i] + h, yi[i] + k3 * h);
        
        yi.push(yi[i] + (1/6) * (k1 + 2*k2 + 2*k3 + k4) * h);
        ti.push(ti[i] + h);
    }
    
    return yi[n];
}

// Función principal de cálculo
function calcular() {
    try {
        let resultado = null;
        const resultadosText = document.getElementById('resultados-text');
        resultadosText.value = '';
        
        // Obtener parámetros según el método
        if (metodoActual === 'trapecio' || metodoActual === 'simpson') {
            const a = convertirValor(document.getElementById('input-a').value);
            const b = convertirValor(document.getElementById('input-b').value);
            let n = parseInt(document.getElementById('input-n').value);
            const fxTexto = document.getElementById('input-fx').value;
            const fxConvertida = convertirFormatoMatematico(fxTexto);
            
            // Crear función f(x)
            const f = (x) => evaluarFuncion(fxConvertida, { x });
            
            if (metodoActual === 'trapecio') {
                resultado = trapezoidal(f, a, b, n);
            } else {
                if (n % 2 !== 0) {
                    alert(`n=${n} no es par. Se usará n=${n+1} para Simpson.`);
                    n += 1;
                    document.getElementById('input-n').value = n;
                }
                resultado = simpson(f, a, b, n);
            }
            
            // Guardar datos para gráficas
            datosCalculo = { a, b, n, fxTexto, fxConvertida, f, resultado };
            
        } else {
            const t0 = convertirValor(document.getElementById('input-t0').value);
            const tf = convertirValor(document.getElementById('input-tf').value);
            const h = convertirValor(document.getElementById('input-h').value);
            const y0 = convertirValor(document.getElementById('input-y0').value);
            const ftyTexto = document.getElementById('input-fty').value;
            const ftyConvertida = convertirFormatoMatematico(ftyTexto);
            
            // Crear función f(t, y)
            const f = (t, y) => evaluarFuncion(ftyConvertida, { t, y });
            
            if (metodoActual === 'euler') {
                resultado = euler(f, t0, tf, h, y0);
            } else if (metodoActual === 'taylor') {
                const dfdtTexto = document.getElementById('input-dfdt').value;
                const dfdyTexto = document.getElementById('input-dfdy').value;
                const dfdtConvertida = convertirFormatoMatematico(dfdtTexto);
                const dfdyConvertida = convertirFormatoMatematico(dfdyTexto);
                
                const df_dt = (t, y) => evaluarFuncion(dfdtConvertida, { t, y });
                const df_dy = (t, y) => evaluarFuncion(dfdyConvertida, { t, y });
                
                resultado = taylor2(f, df_dt, df_dy, t0, tf, h, y0);
            } else if (metodoActual === 'rungekutta') {
                resultado = rk4(f, t0, tf, h, y0);
            }
            
            // Guardar datos
            datosCalculo = { t0, tf, h, y0, ftyTexto, f, resultado };
        }
        
        // Mostrar resultados
        mostrarResultados(resultado);
        
        // Calcular error si hay valor real
        const tieneValorReal = document.getElementById('check-valor-real').checked;
        if (tieneValorReal) {
            const valorRealInput = document.getElementById('input-valor-real').value;
            if (valorRealInput.trim() !== '') {
                try {
                    const valorReal = convertirValor(valorRealInput);
                    const error = Math.abs(valorReal - resultado);
                    
                    resultadosText.value += '\n' + '═'.repeat(50) + '\n';
                    resultadosText.value += '📊 ANÁLISIS DE ERROR\n';
                    resultadosText.value += `Valor real: ${valorReal.toFixed(10)}\n`;
                    resultadosText.value += `Error absoluto: ${error.toFixed(10)}\n`;
                    
                    if (valorReal !== 0) {
                        const errorRelativo = (error / Math.abs(valorReal)) * 100;
                        resultadosText.value += `Error relativo: ${errorRelativo.toFixed(6)}%\n`;
                    }
                } catch (error) {
                    alert('El valor exacto no es un número válido.');
                }
            }
        }
        
    } catch (error) {
        alert(`Error: ${error.message}`);
        console.error(error);
    }
}

function mostrarResultados(resultado) {
    const nombresMetodos = {
        'trapecio': 'TRAPECIO COMPUESTO',
        'simpson': 'SIMPSON COMPUESTO',
        'euler': 'MÉTODO DE EULER',
        'taylor': 'TAYLOR ORDEN 2',
        'rungekutta': 'RUNGE-KUTTA 4'
    };
    
    const resultadosText = document.getElementById('resultados-text');
    let texto = '✨ RESULTADO DEL CÁLCULO ✨\n';
    texto += '═'.repeat(50) + '\n';
    texto += `Método: ${nombresMetodos[metodoActual]}\n`;
    texto += '─'.repeat(50) + '\n';
    
    if (metodoActual === 'trapecio' || metodoActual === 'simpson') {
        texto += `a = ${document.getElementById('input-a').value}\n`;
        texto += `b = ${document.getElementById('input-b').value}\n`;
        texto += `n = ${document.getElementById('input-n').value}\n`;
        texto += `f(x) = ${document.getElementById('input-fx').value}\n`;
    } else {
        texto += `t0 = ${document.getElementById('input-t0').value}\n`;
        texto += `tf = ${document.getElementById('input-tf').value}\n`;
        texto += `h = ${document.getElementById('input-h').value}\n`;
        texto += `y0 = ${document.getElementById('input-y0').value}\n`;
        texto += `f(t,y) = ${document.getElementById('input-fty').value}\n`;
        
        if (metodoActual === 'taylor') {
            texto += `∂f/∂t = ${document.getElementById('input-dfdt').value}\n`;
            texto += `∂f/∂y = ${document.getElementById('input-dfdy').value}\n`;
        }
    }
    
    texto += '═'.repeat(50) + '\n\n';
    texto += `🎯 RESULTADO: ${resultado.toFixed(10)}\n`;
    
    resultadosText.value = texto;
}

// Funciones para gráficas
function limpiarGrafica() {
    if (chartInstance) {
        chartInstance.destroy();
        chartInstance = null;
    }
    document.getElementById('graphControls').style.display = 'none';
    document.getElementById('graph-status').textContent = 'Gráfica no activa';
    document.getElementById('graph-status').style.color = '#aaaaaa';
}

function crearControlesGrafica() {
    document.getElementById('graphControls').style.display = 'flex';
    document.getElementById('graph-status').textContent = 'Gráfica activa';
    document.getElementById('graph-status').style.color = COLORES.exito;
}

function graficarMetodo() {
    try {
        if (metodoActual !== 'trapecio' && metodoActual !== 'simpson') {
            alert('La gráfica del método solo está disponible para integración numérica.');
            return;
        }
        
        if (!datosCalculo.f) {
            alert('Primero debes calcular un resultado para graficar.');
            return;
        }
        
        const { a, b, n, f } = datosCalculo;
        
        // Limpiar gráfica anterior
        limpiarGrafica();
        
        // Preparar datos
        const xVals = [];
        const yVals = [];
        const paso = (b - a) / 1000;
        for (let x = a; x <= b; x += paso) {
            xVals.push(x);
            yVals.push(f(x));
        }
        
        // Puntos de evaluación
        const h = (b - a) / n;
        const xPuntos = [];
        const yPuntos = [];
        for (let i = 0; i <= n; i++) {
            const x = a + i * h;
            xPuntos.push(x);
            yPuntos.push(f(x));
        }
        
        // Crear gráfica con Chart.js
        const ctx = document.getElementById('graphCanvas').getContext('2d');
        
        // Datos para trapecios o parábolas
        const datasets = [
            {
                label: 'f(x)',
                data: xVals.map((x, i) => ({x: x, y: yVals[i]})),
                borderColor: 'blue',
                backgroundColor: 'rgba(0, 0, 255, 0.1)',
                borderWidth: 3,
                fill: false,
                tension: 0.4
            },
            {
                label: 'Puntos de evaluación',
                data: xPuntos.map((x, i) => ({x: x, y: yPuntos[i]})),
                type: 'scatter',
                backgroundColor: metodoActual === 'trapecio' ? 'red' : 'green',
                borderColor: 'white',
                borderWidth: 2,
                pointRadius: 6
            }
        ];
        
        // Configuración del gráfico
        const config = {
            type: 'line',
            data: {
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: `MÉTODO DEL ${metodoActual === 'trapecio' ? 'TRAPECIO' : 'SIMPSON'} COMPUESTO (n=${n})`,
                        color: COLORES.destacado,
                        font: {
                            size: 16,
                            weight: 'bold'
                        },
                        padding: { top: 10, bottom: 30 }
                    },
                    legend: {
                        labels: {
                            color: COLORES.texto,
                            font: { size: 12 }
                        }
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    x: {
                        type: 'linear',
                        position: 'bottom',
                        title: {
                            display: true,
                            text: 'x',
                            color: COLORES.texto,
                            font: { weight: 'bold', size: 14 }
                        },
                        grid: {
                            color: 'rgba(76, 201, 240, 0.3)',
                            drawBorder: true,
                            borderColor: COLORES.destacado
                        },
                        ticks: {
                            color: COLORES.texto,
                            font: { size: 11 }
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'f(x)',
                            color: COLORES.texto,
                            font: { weight: 'bold', size: 14 }
                        },
                        grid: {
                            color: 'rgba(76, 201, 240, 0.3)',
                            drawBorder: true,
                            borderColor: COLORES.destacado
                        },
                        ticks: {
                            color: COLORES.texto,
                            font: { size: 11 }
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'nearest'
                },
                animation: {
                    duration: 1000,
                    easing: 'easeOutQuart'
                }
            }
        };
        
        chartInstance = new Chart(ctx, config);
        crearControlesGrafica();
        
    } catch (error) {
        alert(`Error al graficar: ${error.message}`);
        console.error(error);
    }
}

function graficarAnalisisError() {
    try {
        if (metodoActual !== 'trapecio' && metodoActual !== 'simpson') {
            alert('El análisis de error solo está disponible para integración numérica.');
            return;
        }
        
        if (!datosCalculo.f) {
            alert('Primero debes calcular un resultado para el análisis.');
            return;
        }
        
        const { a, b, f } = datosCalculo;
        
        // Verificar valor real
        const tieneValorReal = document.getElementById('check-valor-real').checked;
        const valorRealInput = document.getElementById('input-valor-real').value;
        
        if (!tieneValorReal || !valorRealInput.trim()) {
            alert('Para el análisis de error necesitas activar "Calcular error" y proporcionar un valor exacto.');
            return;
        }
        
        const valorReal = convertirValor(valorRealInput);
        
        // Limpiar gráfica anterior
        limpiarGrafica();
        
        // Calcular errores para diferentes valores de n
        let nVals;
        if (metodoActual === 'simpson') {
            nVals = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 30, 40, 50];
        } else {
            nVals = [2, 4, 6, 8, 10, 15, 20, 30, 40, 50, 60, 80, 100];
        }
        
        const errores = [];
        const aproximaciones = [];
        
        for (const n of nVals) {
            let aprox;
            if (metodoActual === 'trapecio') {
                aprox = trapezoidal(f, a, b, n);
            } else {
                // Asegurar que n sea par para Simpson
                const nPar = (n % 2 === 0) ? n : n + 1;
                aprox = simpson(f, a, b, nPar);
            }
            
            const error = Math.abs(valorReal - aprox);
            errores.push(error);
            aproximaciones.push(aprox);
        }
        
        // Crear gráfica con Chart.js
        const ctx = document.getElementById('graphCanvas').getContext('2d');
        
        chartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: nVals,
                datasets: [
                    {
                        label: 'Error absoluto',
                        data: errores,
                        borderColor: 'red',
                        backgroundColor: 'rgba(255, 0, 0, 0.1)',
                        borderWidth: 3,
                        fill: false,
                        yAxisID: 'y'
                    },
                    {
                        label: 'Valor real',
                        data: new Array(nVals.length).fill(valorReal),
                        borderColor: 'blue',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        fill: false,
                        yAxisID: 'y1'
                    },
                    {
                        label: 'Aproximación',
                        data: aproximaciones,
                        borderColor: 'green',
                        backgroundColor: 'rgba(0, 255, 0, 0.1)',
                        borderWidth: 3,
                        fill: false,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: `ANÁLISIS DE CONVERGENCIA - ${metodoActual === 'trapecio' ? 'TRAPECIO' : 'SIMPSON'}`,
                        color: COLORES.destacado,
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    legend: {
                        labels: {
                            color: COLORES.texto,
                            font: { size: 12 }
                        }
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Número de subintervalos (n)',
                            color: COLORES.texto,
                            font: { weight: 'bold', size: 12 }
                        },
                        grid: {
                            color: 'rgba(76, 201, 240, 0.3)'
                        },
                        ticks: {
                            color: COLORES.texto
                        }
                    },
                    y: {
                        type: 'logarithmic',
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Error absoluto (escala log)',
                            color: COLORES.texto,
                            font: { weight: 'bold', size: 12 }
                        },
                        grid: {
                            color: 'rgba(76, 201, 240, 0.3)'
                        },
                        ticks: {
                            color: COLORES.texto
                        }
                    },
                    y1: {
                        type: 'linear',
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Valor',
                            color: COLORES.texto,
                            font: { weight: 'bold', size: 12 }
                        },
                        grid: {
                            drawOnChartArea: false
                        },
                        ticks: {
                            color: COLORES.texto
                        }
                    }
                }
            }
        });
        
        crearControlesGrafica();
        
        // Mostrar tabla de resultados
        const resultadosText = document.getElementById('resultados-text');
        resultadosText.value += '\n' + '═'.repeat(80) + '\n';
        resultadosText.value += '📊 ANÁLISIS DE CONVERGENCIA - TABLA DE RESULTADOS\n';
        resultadosText.value += '─'.repeat(80) + '\n';
        resultadosText.value += 'n\tAproximación\t\tError Absoluto\t\tError Relativo%\n';
        resultadosText.value += '─'.repeat(80) + '\n';
        
        for (let i = 0; i < nVals.length; i++) {
            const errorRel = valorReal !== 0 ? (errores[i] / Math.abs(valorReal)) * 100 : Infinity;
            resultadosText.value += 
                `${nVals[i]}\t${aproximaciones[i].toFixed(10)}\t${errores[i].toFixed(10)}\t${errorRel.toFixed(8)}%\n`;
        }
        
        resultadosText.value += '═'.repeat(80) + '\n';
        
    } catch (error) {
        alert(`Error en análisis: ${error.message}`);
        console.error(error);
    }
}

function ajustarZoom() {
    if (chartInstance) {
        chartInstance.resetZoom();
        alert('Zoom ajustado automáticamente.');
    }
}

function guardarGrafica() {
    if (!chartInstance) {
        alert('No hay gráfica para guardar.');
        return;
    }
    
    const link = document.createElement('a');
    link.download = 'grafica-metodos-numericos.png';
    link.href = document.getElementById('graphCanvas').toDataURL('image/png');
    link.click();
}

function abrirNuevaVentana() {
    if (!chartInstance) {
        alert('No hay gráfica para mostrar.');
        return;
    }
    
    const nuevaVentana = window.open('', '_blank', 'width=1000,height=700');
    const imagenData = document.getElementById('graphCanvas').toDataURL('image/png');
    
    nuevaVentana.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Gráfica - Métodos Numéricos</title>
            <style>
                body {
                    background-color: ${COLORES.principal};
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    height: 100vh;
                    margin: 0;
                }
                img {
                    max-width: 95%;
                    max-height: 95%;
                    border: 2px solid ${COLORES.destacado};
                    border-radius: 10px;
                }
            </style>
        </head>
        <body>
            <img src="${imagenData}" alt="Gráfica de Métodos Numéricos">
        </body>
        </html>
    `);
    nuevaVentana.document.close();
}

// Cerrar modal al hacer clic fuera
window.onclick = function(event) {
    const modal = document.getElementById('helpModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}

// Manejar tecla Escape para cerrar modal
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        cerrarAyuda();
    }
});