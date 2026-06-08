

let databaseCache = null;

// Cargar db.json al iniciar
async function loadDatabase() {
  if (!databaseCache) {
    try {
      const response = await fetch('./db.json');
      databaseCache = await response.json();
    } catch (error) {
      console.error('Error al cargar db.json:', error);
      databaseCache = { dispositivos: [] };
    }
  }
  return databaseCache;
}

// Simulador de API REST
const fakeFetch = async (endpoint, options = {}) => {
  await new Promise(resolve => setTimeout(resolve, Math.random() * 300 + 100)); // Latencia simulada
  
  const db = await loadDatabase();
  const method = options.method || 'GET';
  const body = options.body ? JSON.parse(options.body) : null;

  // GET /api/dispositivos
  if (endpoint === '/api/dispositivos' && method === 'GET') {
    return {
      ok: true,
      status: 200,
      json: async () => db.dispositivos || []
    };
  }

  // GET /api/dispositivos/:id
  const dispositivoMatch = endpoint.match(/\/api\/dispositivos\/(\d+)/);
  if (dispositivoMatch && method === 'GET') {
    const id = parseInt(dispositivoMatch[1]);
    const dispositivo = (db.dispositivos || []).find(d => d.id === id);
    if (dispositivo) {
      return {
        ok: true,
        status: 200,
        json: async () => dispositivo
      };
    }
    return {
      ok: false,
      status: 404,
      json: async () => ({ error: 'Dispositivo no encontrado' })
    };
  }

  // GET /api/interfaces
  if (endpoint.includes('/api/interfaces')) {
    const url = new URL('http://localhost' + endpoint);
    const dispositivoId = url.searchParams.get('dispositivo_id');
    
    const interfaces = [
      { id: 1, nombre: 'Gi0/0/0', ip: '192.168.1.1', velocidad: 1000, estado: 'up', trafico_in: 450, trafico_out: 380 },
      { id: 2, nombre: 'Gi0/0/1', ip: '192.168.1.2', velocidad: 1000, estado: 'up', trafico_in: 620, trafico_out: 510 },
      { id: 3, nombre: 'Gi0/0/2', ip: '192.168.1.3', velocidad: 1000, estado: 'down', trafico_in: 0, trafico_out: 0 }
    ];

    if (dispositivoId) {
      const filtered = interfaces.filter(i => i.id === parseInt(dispositivoId));
      return {
        ok: true,
        status: 200,
        json: async () => filtered.length > 0 ? filtered : interfaces
      };
    }

    return {
      ok: true,
      status: 200,
      json: async () => interfaces
    };
  }

  // GET /api/vlans
  if (endpoint === '/api/vlans' && method === 'GET') {
    const vlans = [
      { id: 1, nombre: 'VLAN-MGMT', descripcion: 'Gestión', segmento: '172.16.0.0/24', dispositivos: 3, estado: 'activa' },
      { id: 2, nombre: 'VLAN-USUARIOS', descripcion: 'Usuarios', segmento: '192.168.10.0/24', dispositivos: 45, estado: 'activa' },
      { id: 3, nombre: 'VLAN-SERVIDORES', descripcion: 'Servidores', segmento: '172.16.1.0/24', dispositivos: 8, estado: 'activa' },
      { id: 4, nombre: 'VLAN-VOIP', descripcion: 'Telefonía IP', segmento: '192.168.50.0/24', dispositivos: 12, estado: 'activa' },
      { id: 5, nombre: 'VLAN-VIDEO', descripcion: 'Vigilancia', segmento: '192.168.60.0/24', dispositivos: 6, estado: 'inactiva' }
    ];
    return {
      ok: true,
      status: 200,
      json: async () => vlans
    };
  }

  // GET /api/alertas
  if (endpoint.includes('/api/alertas')) {
    const url = new URL('http://localhost' + endpoint);
    const severidad = url.searchParams.get('severidad');
    const estado = url.searchParams.get('estado');

    let alertas = [
      { id: 1, timestamp: '2026-04-20T14:30:00Z', dispositivo: 'Router Core', mayoridad: 'critica', estado: 'abierta', mensaje: 'CPU usage >90%' },
      { id: 2, timestamp: '2026-04-20T13:45:00Z', dispositivo: 'Switch L3', severidad: 'alta', estado: 'abierta', mensaje: 'Memory utilization critical' },
      { id: 3, timestamp: '2026-04-20T12:20:00Z', dispositivo: 'Firewall', severidad: 'media', estado: 'en_revision', mensaje: 'High packet rate detected' },
      { id: 4, timestamp: '2026-04-20T10:00:00Z', dispositivo: 'AP WiFi 1', severidad: 'baja', estado: 'cerrada', mensaje: 'Signal strength low' },
      { id: 5, timestamp: '2026-04-20T09:15:00Z', dispositivo: 'DNS Server', severidad: 'critica', estado: 'abierta', mensaje: 'Service down' }
    ];

    if (severidad) alertas = alertas.filter(a => a.severidad === severidad);
    if (estado) alertas = alertas.filter(a => a.estado === estado);

    return {
      ok: true,
      status: 200,
      json: async () => alertas
    };
  }

  // POST /api/ping
  if (endpoint === '/api/ping' && method === 'POST') {
    return {
      ok: true,
      status: 200,
      json: async () => ({
        host: body.host,
        latencia_ms: Math.random() * 50 + 10,
        estado: 'reachable',
        paquetes_enviados: body.count || 4,
        paquetes_recibidos: body.count || 4,
        paquetes_perdidos: 0
      })
    };
  }

  // GET /api/protocolos
  if (endpoint === '/api/protocolos' && method === 'GET') {
    return {
      ok: true,
      status: 200,
      json: async () => [
        { id: 1, nombre: 'OSPF', estado: 'activo', procesos: 2, routers: 5 },
        { id: 2, nombre: 'BGP', estado: 'activo', procesos: 1, routers: 2 },
        { id: 3, nombre: 'EIGRP', estado: 'inactivo', procesos: 0, routers: 0 }
      ]
    };
  }

  // GET /api/trafico
  if (endpoint === '/api/trafico' && method === 'GET') {
    const trafico = [];
    for (let i = 0; i < 12; i++) {
      trafico.push({
        hora: `${i}:00`,
        in_mbps: Math.random() * 500 + 100,
        out_mbps: Math.random() * 400 + 80
      });
    }
    return {
      ok: true,
      status: 200,
      json: async () => trafico
    };
  }

  // GET /api/topologia
  if (endpoint === '/api/topologia' && method === 'GET') {
    return {
      ok: true,
      status: 200,
      json: async () => ({
        nodos: [
          { id: 1, label: 'Router Core', tipo: 'router', estado: 'up' },
          { id: 2, label: 'Switch L3', tipo: 'switch_l3', estado: 'up' },
          { id: 3, label: 'Firewall', tipo: 'firewall', estado: 'up' },
          { id: 4, label: 'AP WiFi 1', tipo: 'ap', estado: 'up' },
          { id: 5, label: 'AP WiFi 2', tipo: 'ap', estado: 'down' },
          { id: 6, label: 'Server 1', tipo: 'server', estado: 'up' },
          { id: 7, label: 'Server 2', tipo: 'server', estado: 'up' },
          { id: 8, label: 'Internet', tipo: 'nube', estado: 'up' }
        ],
        enlaces: [
          { origen: 1, destino: 2, velocidad: '10 Gbps', tipo: 'fiber' },
          { origen: 2, destino: 3, velocidad: '1 Gbps', tipo: 'copper' },
          { origen: 1, destino: 8, velocidad: '100 Mbps', tipo: 'copper' },
          { origen: 3, destino: 4, velocidad: '1 Gbps', tipo: 'copper' },
          { origen: 3, destino: 5, velocidad: '1 Gbps', tipo: 'copper' },
          { origen: 2, destino: 6, velocidad: '1 Gbps', tipo: 'copper' },
          { origen: 2, destino: 7, velocidad: '1 Gbps', tipo: 'copper' }
        ]
      })
    };
  }

  // GET /api/dns
  if (endpoint === '/api/dns' && method === 'GET') {
    return {
      ok: true,
      status: 200,
      json: async () => [
        { tipo: 'A', nombre: 'router.local', ip: '192.168.1.1' },
        { tipo: 'A', nombre: 'switch.local', ip: '192.168.1.2' },
        { tipo: 'MX', nombre: 'mail.local', ip: '172.16.0.20' },
        { tipo: 'NS', nombre: 'ns1.local', ip: '172.16.0.10' }
      ]
    };
  }

  // GET /api/ipinfo/:ip
  const ipinfoMatch = endpoint.match(/\/api\/ipinfo\/([0-9.]+)/);
  if (ipinfoMatch && method === 'GET') {
    return {
      ok: true,
      status: 200,
      json: async () => ({
        ip: ipinfoMatch[1],
        asn: 'AS65000',
        organizacion: 'Empresa Telecomunicaciones',
        pais: 'Uruguay',
        ciudad: 'Montevideo',
        isp: 'ISP Local',
        tipo: 'corporativa'
      })
    };
  }

  // GET /api/sla
  if (endpoint === '/api/sla' && method === 'GET') {
    return {
      ok: true,
      status: 200,
      json: async () => [
        { servicio: 'Internet Corporativo', disponibilidad: 99.95, latencia_ms: 12, jitter_ms: 2, paquetes_perdidos: 0.01 },
        { servicio: 'VPN', disponibilidad: 99.90, latencia_ms: 25, jitter_ms: 5, paquetes_perdidos: 0.05 },
        { servicio: 'Voz IP', disponibilidad: 99.99, latencia_ms: 18, jitter_ms: 1, paquetes_perdidos: 0 }
      ]
    };
  }

  // Por defecto
  return {
    ok: false,
    status: 404,
    json: async () => ({ error: 'Endpoint no encontrado' })
  };
};

// =====================================================
// EJERCICIOS PRÁCTICOS
// =====================================================

/**
 * EJERCICIO 1: Inventario de Dispositivos de Red
 * Tema: fetch() básico, .then(), Response.json(), Tabla dinámica
 * Concepto: Consumir endpoint GET y renderizar resultados en tabla
 */
async function ejercicio1() {
  const resultado = document.getElementById('resultado-ej1');
  resultado.innerHTML = '<p>Cargando...</p>';

  try {
    // Petición GET básica usando Fetch
    const response = await fakeFetch('/api/dispositivos');
    
    // Validar response
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    // Parsear JSON
    const dispositivos = await response.json();

    // Renderizar tabla dinámica
    let html = '<table><thead><tr><th>ID</th><th>Nombre</th><th>IP</th><th>Tipo</th><th>Estado</th><th>Uptime</th></tr></thead><tbody>';
    dispositivos.forEach(d => {
      const estadoClass = d.estado === 'up' ? 'estado-up' : 'estado-down';
      html += `<tr><td>${d.id}</td><td>${d.nombre}</td><td>${d.ip}</td><td>${d.tipo}</td><td><span class="${estadoClass}">${d.estado}</span></td><td>${d.uptime_dias} días</td></tr>`;
    });
    html += '</tbody></table>';

    resultado.innerHTML = html;
  } catch (error) {
    resultado.innerHTML = `<p class="error">Error: ${error.message}</p>`;
  }
}

/**
 * EJERCICIO 2: Consulta de Dispositivo por ID
 * Tema: URL dinámica, async/await, Error 404
 * Concepto: Construir URLs dinámicas y manejar errores HTTP
 */
async function ejercicio2() {
  const resultado = document.getElementById('resultado-ej2');
  resultado.innerHTML = '<p>Cargando dispositivo ID=1...</p>';

  try {
    const id = 1; // Simulamos consulta de ID 1
    
    // Template literal para URL dinámica
    const response = await fakeFetch(`/api/dispositivos/${id}`);

    // Manejo explícito de 404
    if (response.status === 404) {
      throw new Error('Dispositivo no encontrado');
    }

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const dispositivo = await response.json();

    // Desestructuración de propiedades
    const { id: devId, nombre, ip, tipo, fabricante, modelo, estado, uptime_dias } = dispositivo;

    let html = `
      <div class="info-box">
        <h3>${nombre}</h3>
        <p><strong>ID:</strong> ${devId}</p>
        <p><strong>IP:</strong> ${ip}</p>
        <p><strong>Tipo:</strong> ${tipo}</p>
        <p><strong>Fabricante:</strong> ${fabricante}</p>
        <p><strong>Modelo:</strong> ${modelo}</p>
        <p><strong>Estado:</strong> <span class="${estado === 'up' ? 'estado-up' : 'estado-down'}">${estado}</span></p>
        <p><strong>Uptime:</strong> ${uptime_dias} días</p>
      </div>
    `;

    resultado.innerHTML = html;
  } catch (error) {
    resultado.innerHTML = `<p class="error">Error: ${error.message}</p>`;
  }
}

/**
 * EJERCICIO 3: Interfaces de Red con Query Parameters
 * Tema: URLSearchParams, Query string, Filtrado
 * Concepto: Construir query strings dinámicamente y calcular métricas
 */
async function ejercicio3() {
  const resultado = document.getElementById('resultado-ej3');
  resultado.innerHTML = '<p>Cargando interfaces...</p>';

  try {
    const dispositivoId = 1;

    // URLSearchParams para construir query string
    const params = new URLSearchParams({
      dispositivo_id: dispositivoId
    });

    // Serialización automática con .toString()
    const url = `/api/interfaces?${params.toString()}`;
    const response = await fakeFetch(url);

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const interfaces = await response.json();

    // Cálculo de utilización: (trafico_in / velocidad) * 100
    let html = '<table><thead><tr><th>Interfaz</th><th>IP</th><th>Velocidad</th><th>Tráfico IN</th><th>Utilización</th><th>Estado</th></tr></thead><tbody>';
    
    interfaces.forEach(iface => {
      // Formateo con toFixed()
      const util = ((iface.trafico_in / iface.velocidad) * 100).toFixed(1);
      const estadoClass = iface.estado === 'up' ? 'estado-up' : 'estado-down';
      
      html += `<tr>
        <td>${iface.nombre}</td>
        <td>${iface.ip}</td>
        <td>${iface.velocidad} Mbps</td>
        <td>${iface.trafico_in} Mbps</td>
        <td><strong>${util}%</strong></td>
        <td><span class="${estadoClass}">${iface.estado}</span></td>
      </tr>`;
    });
    
    html += '</tbody></table>';
    resultado.innerHTML = html;
  } catch (error) {
    resultado.innerHTML = `<p class="error">Error: ${error.message}</p>`;
  }
}

/**
 * EJERCICIO 4: Gestión de VLANs con Filtrado Local
 * Tema: Array.filter(), Cache local, Búsqueda sin segunda petición
 * Concepto: Cache de datos y filtrado client-side
 */

let vlansCache = [];

async function ejercicio4() {
  const resultado = document.getElementById('resultado-ej4');
  resultado.innerHTML = '<p>Cargando VLANs...</p>';

  try {
    // Cargar una sola vez y almacenar en caché
    if (vlansCache.length === 0) {
      const response = await fakeFetch('/api/vlans');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      vlansCache = await response.json();
    }

    // Array.filter() con búsqueda case-insensitive
    const busqueda = 'VLAN'; // Simulamos búsqueda
    const filtradas = vlansCache.filter(vlan =>
      vlan.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      vlan.descripcion.toLowerCase().includes(busqueda.toLowerCase())
    );

    let html = `<p><em>Mostrando ${filtradas.length} de ${vlansCache.length} VLANs</em></p>`;
    html += '<table><thead><tr><th>ID</th><th>Nombre</th><th>Descripción</th><th>Segmento</th><th>Dispositivos</th><th>Estado</th></tr></thead><tbody>';
    
    filtradas.forEach(vlan => {
      const estadoClass = vlan.estado === 'activa' ? 'estado-up' : 'estado-down';
      html += `<tr>
        <td>${vlan.id}</td>
        <td>${vlan.nombre}</td>
        <td>${vlan.descripcion}</td>
        <td>${vlan.segmento}</td>
        <td>${vlan.dispositivos}</td>
        <td><span class="${estadoClass}">${vlan.estado}</span></td>
      </tr>`;
    });
    
    html += '</tbody></table>';
    resultado.innerHTML = html;
  } catch (error) {
    resultado.innerHTML = `<p class="error">Error: ${error.message}</p>`;
  }
}

/**
 * EJERCICIO 5: Sistema de Alertas con Múltiples Filtros
 * Tema: Múltiples params, Promise chaining, Array.sort()
 * Concepto: Aplicar múltiples filtros y ordenar por severidad
 */
async function ejercicio5() {
  const resultado = document.getElementById('resultado-ej5');
  resultado.innerHTML = '<p>Cargando alertas...</p>';

  try {
    const severidad = 'critica'; // Filtro
    const estado = 'abierta';    // Filtro

    // Construcción condicional de parámetros
    const params = new URLSearchParams();
    if (severidad) params.append('severidad', severidad);
    if (estado) params.append('estado', estado);

    // Promise chaining con .then().then()
    const alertas = await fakeFetch(`/api/alertas?${params.toString()}`)
      .then(res => res.json())
      .then(alertas => {
        // Tabla de prioridades
        const orden = { critica: 0, alta: 1, media: 2, baja: 3 };
        
        // Array.sort() por severidad
        return alertas.sort((a, b) =>
          orden[a.severidad] - orden[b.severidad]
        );
      });

    let html = `<p><strong>${alertas.length} alertas encontradas</strong></p>`;
    html += '<table><thead><tr><th>Timestamp</th><th>Dispositivo</th><th>Severidad</th><th>Estado</th><th>Mensaje</th></tr></thead><tbody>';
    
    alertas.forEach(alerta => {
      const severidadClass = `severidad-${alerta.severidad}`;
      html += `<tr>
        <td>${new Date(alerta.timestamp).toLocaleString()}</td>
        <td>${alerta.dispositivo}</td>
        <td><span class="${severidadClass}">${alerta.severidad}</span></td>
        <td>${alerta.estado}</td>
        <td>${alerta.mensaje}</td>
      </tr>`;
    });
    
    html += '</tbody></table>';
    resultado.innerHTML = html;
  } catch (error) {
    resultado.innerHTML = `<p class="error">Error: ${error.message}</p>`;
  }
}

/**
 * EJERCICIO 6: Simulación de Ping - Petición POST
 * Tema: POST, Headers, JSON.stringify(), Body
 * Concepto: Enviar datos al servidor con POST
 */
async function ejercicio6() {
  const resultado = document.getElementById('resultado-ej6');
  resultado.innerHTML = '<p>Ejecutando ping...</p>';

  try {
    const host = '192.168.1.1'; // Host destino

    // Configuración completa de opciones
    const opciones = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      // Serialización del body con JSON.stringify()
      body: JSON.stringify({
        host: host,
        count: 4
      })
    };

    const response = await fakeFetch('/api/ping', opciones);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const resultado_ping = await response.json();

    let html = `
      <div class="info-box">
        <h3>Resultados del Ping a ${resultado_ping.host}</h3>
        <p><strong>Estado:</strong> <span class="estado-up">${resultado_ping.estado}</span></p>
        <p><strong>Latencia promedio:</strong> ${resultado_ping.latencia_ms.toFixed(2)} ms</p>
        <p><strong>Paquetes enviados:</strong> ${resultado_ping.paquetes_enviados}</p>
        <p><strong>Paquetes recibidos:</strong> ${resultado_ping.paquetes_recibidos}</p>
        <p><strong>Paquetes perdidos:</strong> ${resultado_ping.paquetes_perdidos}</p>
      </div>
    `;

    resultado.innerHTML = html;
  } catch (error) {
    resultado.innerHTML = `<p class="error">Error: ${error.message}</p>`;
  }
}

/**
 * EJERCICIO 7: Protocolos de Enrutamiento - Promise.all()
 * Tema: Promise.all(), Paralelo, Desestructuración, Performance
 * Concepto: Ejecutar múltiples peticiones en paralelo
 */
async function ejercicio7() {
  const resultado = document.getElementById('resultado-ej7');
  resultado.innerHTML = '<p>Cargando en paralelo (Promise.all())...</p>';

  try {
    // Promise.all() ejecuta ambas peticiones EN PARALELO
    const [resProto, resTrafico] = await Promise.all([
      fakeFetch('/api/protocolos'),
      fakeFetch('/api/trafico')
    ]);

    if (!resProto.ok || !resTrafico.ok) {
      throw new Error('Error en una de las peticiones');
    }

    // Desestructuración de arrays de promesas
    const [protocolos, trafico] = await Promise.all([
      resProto.json(),
      resTrafico.json()
    ]);

    // Cálculo de promedios
    const avgIn = trafico.reduce((suma, t) => suma + t.in_mbps, 0) / trafico.length;
    const avgOut = trafico.reduce((suma, t) => suma + t.out_mbps, 0) / trafico.length;

    let html = '<h3>Protocolos de Enrutamiento Activos</h3>';
    html += '<table><thead><tr><th>Protocolo</th><th>Estado</th><th>Procesos</th><th>Routers</th></tr></thead><tbody>';
    protocolos.forEach(p => {
      html += `<tr><td>${p.nombre}</td><td><span class="${p.estado === 'activo' ? 'estado-up' : 'estado-down'}">${p.estado}</span></td><td>${p.procesos}</td><td>${p.routers}</td></tr>`;
    });
    html += '</tbody></table>';

    html += '<h3>Estadísticas de Tráfico (12 horas)</h3>';
    html += `<p><strong>Tráfico IN Promedio:</strong> ${avgIn.toFixed(2)} Mbps</p>`;
    html += `<p><strong>Tráfico OUT Promedio:</strong> ${avgOut.toFixed(2)} Mbps</p>`;

    resultado.innerHTML = html;
  } catch (error) {
    resultado.innerHTML = `<p class="error">Error: ${error.message}</p>`;
  }
}

/**
 * EJERCICIO 8: Visualización de Topología de Red
 * Tema: JSON jerárquico, Renderizado, Nodos y enlaces, Estado visual
 * Concepto: Procesar datos jerárquicos anidados
 */
async function ejercicio8() {
  const resultado = document.getElementById('resultado-ej8');
  resultado.innerHTML = '<p>Cargando topología...</p>';

  try {
    const response = await fakeFetch('/api/topologia');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    // Desestructuración de propiedades del objeto
    const { nodos, enlaces } = await response.json();

    // Mapeo de tipos de dispositivos a iconos
    const iconos = {
      router: '⬡',
      switch_l3: '◈',
      firewall: '⬛',
      ap: '◉',
      server: '▦',
      nube: '☁'
    };

    let html = '<h3>Topología de Red</h3><h4>Nodos</h4>';
    html += '<div class="topologia">';
    
    // Renderizado condicional según estado
    nodos.forEach(nodo => {
      const icono = iconos[nodo.tipo] || '○';
      const estadoClass = nodo.estado === 'down' ? 'estado-down' : 'estado-up';
      html += `<div class="nodo ${estadoClass}">
        <span class="icono">${icono}</span>
        <span class="etiqueta">${nodo.label}</span>
      </div>`;
    });

    html += '</div>';

    html += '<h4>Enlaces</h4>';
    html += '<table><thead><tr><th>Origen</th><th>Destino</th><th>Velocidad</th><th>Tipo</th></tr></thead><tbody>';
    enlaces.forEach(enlace => {
      const nodoOrigen = nodos.find(n => n.id === enlace.origen)?.label || `Node ${enlace.origen}`;
      const nodoDestino = nodos.find(n => n.id === enlace.destino)?.label || `Node ${enlace.destino}`;
      html += `<tr><td>${nodoOrigen}</td><td>${nodoDestino}</td><td>${enlace.velocidad}</td><td>${enlace.tipo}</td></tr>`;
    });
    html += '</tbody></table>';

    resultado.innerHTML = html;
  } catch (error) {
    resultado.innerHTML = `<p class="error">Error: ${error.message}</p>`;
  }
}

/**
 * EJERCICIO 9: Consulta DNS y Geolocalización IP
 * Tema: Fetch encadenado, Validación de IP, Enriquecimiento
 * Concepto: Encadenar múltiples peticiones y combinar datos
 */
async function ejercicio9() {
  const resultado = document.getElementById('resultado-ej9');
  resultado.innerHTML = '<p>Consultando IP...</p>';

  try {
    const ip = '192.168.1.1'; // IP a consultar

    // Validación con expresiones regulares
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipRegex.test(ip)) throw new Error('IP inválida');

    // Primera petición: info de la IP
    const resIP = await fakeFetch(`/api/ipinfo/${ip}`);
    if (!resIP.ok) throw new Error('Error al obtener info de IP');
    const infoIP = await resIP.json();

    // Segunda petición encadenada: registros DNS
    const resDNS = await fakeFetch('/api/dns');
    if (!resDNS.ok) throw new Error('Error al obtener registros DNS');
    const registros = await resDNS.json();

    // Spread operator para combinar objetos
    const resultado_completo = { ...infoIP, dns_registros: registros };

    let html = '<h3>Información de IP</h3>';
    html += `
      <div class="info-box">
        <p><strong>IP:</strong> ${resultado_completo.ip}</p>
        <p><strong>ASN:</strong> ${resultado_completo.asn}</p>
        <p><strong>Organización:</strong> ${resultado_completo.organizacion}</p>
        <p><strong>Ubicación:</strong> ${resultado_completo.ciudad}, ${resultado_completo.pais}</p>
        <p><strong>ISP:</strong> ${resultado_completo.isp}</p>
        <p><strong>Tipo:</strong> ${resultado_completo.tipo}</p>
      </div>
    `;

    html += '<h3>Registros DNS Relacionados</h3>';
    html += '<table><thead><tr><th>Tipo</th><th>Nombre</th><th>IP/Valor</th></tr></thead><tbody>';
    resultado_completo.dns_registros.forEach(reg => {
      html += `<tr><td>${reg.tipo}</td><td>${reg.nombre}</td><td>${reg.ip}</td></tr>`;
    });
    html += '</tbody></table>';

    resultado.innerHTML = html;
  } catch (error) {
    resultado.innerHTML = `<p class="error">Error: ${error.message}</p>`;
  }
}

/**
 * EJERCICIO 10: Dashboard de SLA - Promise.allSettled()
 * Tema: Promise.allSettled(), fulfilled/rejected, Reporte, Resiliencia
 * Concepto: Manejar múltiples promesas permitiendo fallos parciales
 */
async function ejercicio10() {
  const resultado = document.getElementById('resultado-ej10');
  resultado.innerHTML = '<p>Generando reporte SLA con Promise.allSettled()...</p>';

  try {
    // Promise.allSettled() espera a TODAS las promesas, SIN importar fallos
    const resultados = await Promise.allSettled([
      fakeFetch('/api/sla').then(r => r.json()),
      fakeFetch('/api/dispositivos').then(r => r.json()),
      fakeFetch('/api/alertas').then(r => r.json())
    ]);

    let html = '<h3>Reporte de SLA y Disponibilidad</h3>';
    html += '<div class="reporte">';

    // Verificación de status: 'fulfilled' o 'rejected'
    resultados.forEach((r, i) => {
      const nombres = ['SLA Metrics', 'Dispositivos', 'Alertas'];
      
      if (r.status === 'fulfilled') {
        html += `<p class="exito">✓ ${nombres[i]}: OK</p>`;
      } else {
        html += `<p class="error">✗ ${nombres[i]}: ${r.reason}</p>`;
      }
    });

    // Acceso a .value (éxito) o .reason (error)
    if (resultados[0].status === 'fulfilled') {
      const slas = resultados[0].value;
      html += '<h4>Métricas de Disponibilidad</h4>';
      html += '<table><thead><tr><th>Servicio</th><th>Disponibilidad</th><th>Latencia</th><th>Jitter</th><th>Pérdida</th></tr></thead><tbody>';
      slas.forEach(sla => {
        const dispoClass = sla.disponibilidad >= 99.9 ? 'estado-up' : 'estado-down';
        html += `<tr>
          <td>${sla.servicio}</td>
          <td><span class="${dispoClass}">${sla.disponibilidad}%</span></td>
          <td>${sla.latencia_ms} ms</td>
          <td>${sla.jitter_ms} ms</td>
          <td>${sla.paquetes_perdidos}%</td>
        </tr>`;
      });
      html += '</tbody></table>';
    }

    if (resultados[1].status === 'fulfilled') {
      const dispositivos = resultados[1].value;
      const activos = dispositivos.filter(d => d.estado === 'up').length;
      html += `<p><strong>Dispositivos activos:</strong> ${activos}/${dispositivos.length}</p>`;
    }

    if (resultados[2].status === 'fulfilled') {
      const alertas = resultados[2].value;
      const criticas = alertas.filter(a => a.severidad === 'critica').length;
      html += `<p><strong>Alertas críticas abiertas:</strong> ${criticas}</p>`;
    }

    html += '</div>';
    resultado.innerHTML = html;
  } catch (error) {
    resultado.innerHTML = `<p class="error">Error: ${error.message}</p>`;
  }
}

// Inicializar al cargar la página
document.addEventListener('DOMContentLoaded', loadDatabase);
