export const clientLogos = [
  { name: 'Albatros Cargo', src: '/images/clients/albatros.png' },
  { name: 'Medovic', src: '/images/clients/medovic.png' },
  { name: 'Melcom', src: '/images/clients/melcom.png' },
  { name: 'Yudelevich', src: '/images/clients/yudelevich.png' },
  { name: 'Belmax Consultores', src: '/images/clients/belmax.webp' },
  { name: 'Cueca', src: '/images/clients/cueca.png' },
  { name: 'CEHP', src: '/images/clients/cehp.webp' },
  { name: 'FMA', src: '/images/clients/fma.png' },
  { name: 'CNMG', src: '/images/clients/cnmg.png' },
  { name: 'Vista El Valle', src: '/images/clients/vista-el-valle.webp' },
  { name: 'Mágica', src: '/images/clients/magica.png' },
];

export const mainServices = [
  {
    id: 'soporte-computacional',
    title: 'Soporte y asesoría computacional.',
    summary:
      'En la rama de soporte y asesoría nos destacamos por cumplir y velar por una pronta respuesta a nuestros clientes.',
    icon: 'headset',
    image: '/images/mascota/torobot-rmm.png',
    sections: [
      {
        heading: 'Infraestructura y Hardware',
        items: [
          'Mantención preventiva y correctiva de estaciones de trabajo, notebooks y servidores.',
          'Diagnóstico, reparación y actualización de componentes físicos y periféricos.',
          'Asesoría experta en adquisición de equipamiento TI acorde a cada necesidad.',
        ],
      },
      {
        heading: 'Software y Aplicaciones',
        items: [
          'Instalación, licenciamiento y configuración de sistemas operativos Windows, macOS y Linux.',
          'Soporte remoto inmediato con nuestra plataforma propia Torobyte Remoto y asistencia en terreno.',
          'Eliminación de malware, optimización de rendimiento y configuración de correos corporativos.',
        ],
      },
      {
        heading: 'Redes y Conectividad',
        items: [
          'Resolución de incidencias en redes LAN, Wi-Fi corporativo, VPN e impresoras en red.',
          'Monitoreo proactivo para garantizar la continuidad operativa de su empresa.',
        ],
      },
    ],
    restrictions:
      'Los alcances, horarios y tiempos de respuesta (SLA) se ajustan al plan de soporte mensual contratado por cada empresa.',
  },
  {
    id: 'diseno-web',
    title: 'Diseño Sitios Web corporativos',
    summary:
      'Como quiere presentar su empresa a sus clientes y definir una presentación clara.',
    icon: 'layout',
    image: '/images/mascota/torobot-diseno-web.png',
    sections: [
      {
        heading: 'Características del Servicio',
        items: [
          'Diseño moderno, responsivo y adaptado a celulares, tablets y escritorio.',
          'Arquitectura segura, rápida y libre de vulnerabilidades heredadas.',
          'Optimización SEO técnica inicial para mejorar visibilidad en buscadores.',
          'Integración con formularios seguros, WhatsApp Business y analítica web.',
          'Certificado SSL incluido y asesoría en identidad visual corporativa.',
          'Acompañamiento junto a nuestro socio tecnológico Oing Digital.',
        ],
      },
    ],
    restrictions:
      'Los textos corporativos, fotografías específicas y dominios registrados por el cliente se coordinan al inicio del proyecto.',
  },
  {
    id: 'red-fibra',
    title: 'Servicio de Redes y Fibra Óptica',
    summary: 'Cableado Red Interna y cableado estructural fibra óptica.',
    icon: 'network',
    image: '/images/mascota/torobot-redes-fibra.png',
    sections: [
      {
        heading: 'Redes LAN y Wireless',
        items: [
          'Diseño e implementación de cableado estructurado Cat 6 / Cat 6A con ordenamiento de racks.',
          'Despliegue de redes Wi-Fi empresariales de alta densidad y segmentación VLAN.',
          'Configuración de firewalls, routers corporativos y balanceo de enlaces.',
        ],
      },
      {
        heading: 'Fibra Óptica',
        items: [
          'Tendido, fusión y certificación de enlaces de fibra óptica para oficinas y plantas.',
          'Interconexión de alta velocidad entre edificios y salas de servidores.',
        ],
      },
    ],
    restrictions:
      'Requiere visita técnica previa de factibilidad para dimensionar canalización, distancia y materiales.',
  },
  {
    id: 'hosting-empresa',
    title: 'Servicio Hosting Empresa',
    summary:
      'No es solo donde se almacena tu sitio web, también tiene múltiples utilidades.',
    icon: 'server',
    image: '/images/mascota/torobot-cloud-hosting.png',
    sections: [
      {
        heading: 'Exclusivo para Clientes de TOROBYTE',
        items: [
          'Alojamiento web de alto rendimiento con discos SSD/NVMe y certificados SSL.',
          'Cuentas de correo corporativo con protección antispam y respaldo diario.',
          'Monitoreo permanente 24/7 y gestión técnica directa sin intermediarios.',
          'Servicio gratuito para clientes con plan de soporte mensual activo.',
        ],
      },
      {
        heading: 'Ventajas Principales',
        items: [
          'Soporte directo en español con el mismo equipo que administra tu TI.',
          'Alta disponibilidad y migración asistida sin caídas de servicio.',
        ],
      },
    ],
    restrictions:
      'Beneficio gratuito sujeto a mantención de plan de soporte mensual vigente; también disponible en modalidad independiente.',
  },
  {
    id: 'respaldos-remotos',
    title: 'Backups remotos para equipos y servidores (24/7 + cifrado)',
    summary:
      'Protege tu información, respalda tus datos de manera segura y continua.',
    icon: 'shield',
    image: '/images/mascota/torobot-backup.png',
    sections: [
      {
        heading: 'Protección Continua de Datos',
        items: [
          'Respaldo automatizado 24/7 con cifrado de grado empresarial AES-256.',
          'Historial de versiones para recuperación rápida ante borrados accidentales o ransomware.',
          'Respaldo gratuito de bases de datos para servidores bajo administración mensual.',
          'Monitoreo diario del estado de cada copia y alertas inmediatas ante fallos.',
        ],
      },
    ],
    restrictions:
      'La retención y cuota de almacenamiento se definen según el volumen de datos críticos de cada empresa.',
  },
  {
    id: 'desarrollo-software',
    title: 'Desarrollo Software a medida',
    summary:
      'Ajusta tus necesidades para la conexión entre Apps mediante API o sistemas.',
    icon: 'code',
    image: '/images/mascota/torobot-software-api.png',
    sections: [
      {
        heading: 'Tecnologías e Integraciones',
        items: [
          'Desarrollo de aplicaciones web, APIs REST e integraciones entre ERP, CRM y facturación.',
          'Stack moderno y soporte de sistemas legados: PHP, Java, C#, JavaScript, React.js, jQuery, TypeScript.',
          'Bases de datos y migración: SQL Server, T-SQL, LINQ, MySQL, PostgreSQL, FoxPro y COBOL.',
          'Automatización de reportes, flujos internos y herramientas corporativas a medida.',
        ],
      },
    ],
    restrictions:
      'Cada desarrollo inicia con levantamiento funcional, estimación de horas y carta Gantt acordada con el cliente.',
  },
];

export const remotoTrustItems = [
  {
    title: 'LAN-First y E2EE',
    desc: 'Red local automática + cifrado DTLS-SRTP de extremo a extremo.',
  },
  {
    title: 'Diagnóstico Visual en Vivo',
    desc: 'Equipo, procesos y red interactivos sin interrumpir al usuario.',
  },
  {
    title: 'Multi-monitor y 48 kHz Opus',
    desc: 'Windows, macOS Apple Silicon/Intel y Android.',
  },
  {
    title: 'Marca Blanca para Empresas',
    desc: 'Tu dominio, tus apps, tu mascota y tus clientes en servidor propio.',
  },
];

export const remotoFeatures = [
  {
    title: 'Control Remoto LAN-First y Multi-Monitor',
    desc: 'Conexión directa ultrarrápida a 60 FPS con modo texto ultra-nítido, transferencia de archivos, impresión y desbloqueo de sesión remoto.',
    tags: ['LAN-First UDP', 'Multi-pantalla', 'Wake-on-LAN'],
  },
  {
    title: 'Centro de Diagnóstico Sincronizado',
    desc: 'Tarjetas interactivas de CPU, RAM, discos, procesos con cierre en 1 clic, red y scripts propios sincronizados en la nube.',
    tags: ['Sync en la nube', 'Kill procesos 1-clic', 'Scripts propios'],
  },
  {
    title: 'Mantención Profunda Interactiva',
    desc: 'Limpieza, optimización y reparación sin ventanas CMD/Terminal, con aviso previo de 15 s al usuario y reporte HTML automático.',
    tags: ['Aviso previo 15 s', 'Sin CMD/Terminal', 'Reporte HTML'],
  },
  {
    title: 'Modo Privacidad, Pizarra y Videollamadas HD',
    desc: 'Pizarra vectorial sincronizada sobre la pantalla del cliente, 3 fondos de privacidad en Windows/macOS y videollamadas WebRTC 48 kHz.',
    tags: ['Pizarra en vivo', 'WebRTC HD', 'Modo Privacidad'],
  },
  {
    title: 'Automatización RMM y Portal Cliente',
    desc: 'Alertas proactivas 24/7 por correo o Telegram, mantenciones programadas, despliegue silencioso (.ps1/.sh) y auditoría CSV/PDF.',
    tags: ['Alertas 24/7', 'Portal Cliente', 'Despliegue silencioso'],
  },
  {
    title: 'Seguridad Corporativa y Marca Blanca',
    desc: 'Bóveda AES-256-GCM, 2FA TOTP, Cloudflare Turnstile, bloqueo del agente Host y plataforma 100% personalizable en tu propio servidor.',
    tags: ['AES-256-GCM', '2FA + Turnstile', 'White-Label'],
  },
];

export const testimonials = [
  {
    author: 'Ana Orozco',
    company: 'Belmax Consultores',
    quote:
      'Hemos trabajado con la empresa Torobyte hace muchos años, el servicio y la calidez de sus asesores es de excelencia. Nos sentimos seguros y respaldados, siempre dan respuestas oportunas y certeras.',
  },
  {
    author: 'Victor Aguilera',
    company: 'AC Consultores',
    quote:
      'AC Consultores Limitada como empresa de Asesorías en Gestión llevamos más de 5 años trabajando con Torobyte como nuestro proveedor de servicios TI, y la experiencia ha sido sobresaliente. Su equipo nos ha brindado soluciones confiables en hosting, telecomunicaciones, diseño web y soporte de servidores, siempre con una atención rápida y personalizada. Torobyte se ha convertido en un socio estratégico clave para nuestro crecimiento y transformación digital.',
  },
  {
    author: 'Carmen Gloria Lizana',
    company: 'Inversiones VDA',
    quote:
      'Torobyte ha sido un pilar fundamental en nuestra empresa, impulsándonos a conseguir la innovación necesaria para destacar en el rubro. Es una empresa seria, responsable y muy comprometida con su trabajo, brindando un servicio de excelencia y rapidez acorde al día a día. Sin duda recomiendo 100% sus servicios.',
  },
  {
    author: 'Juan Martinez',
    company: 'Serviempresas',
    quote:
      'Trabajamos con Torobyte hace algunos años, han sido increíbles en solucionar rápidamente los conflictos o caídas propios del sistema de nuestra página web, correos o todo lo relacionado con Servidores.',
  },
];

export const kpis = [
  { value: 99, label: 'Clientes Satisfechos' },
  { value: 98, label: 'Servidores en línea' },
  { value: 90, label: 'Sitios Web' },
  { value: 15, label: 'Servicios no concretados' },
];

export const toolsCards = [
  {
    pill: 'Servidores Hosting privado',
    subtitle: 'Hosting Para nuestros Clientes',
    icon: '/images/mascota/torobot-cloud-hosting.png',
    desc: 'Impulsa tu presencia online con nuestro servicio de Hosting Web: rápido, seguro y siempre disponible. Ideal para sitios corporativos o tiendas online, ofrece soporte técnico, certificados SSL y una gestión sencilla para que tu página esté activa las 24 horas. ¡Tu sitio web, siempre online y al máximo rendimiento!',
    note: 'Servicio Gratuito para clientes con soporte mensual.',
    btnClass: 'btn-blue',
  },
  {
    pill: 'Servidores Cloud VPS',
    subtitle: 'Servidores Online 99.9%',
    icon: '/images/mascota/mascota-nube.png',
    desc: 'Potencia tu negocio con nuestro servicio de VPS, un servidor privado virtual confiable y rápido, ideal para alojar tu ERP, aplicaciones y sitios web en un entorno profesional. Disfruta de acceso remoto, alto rendimiento y total compatibilidad con herramientas Microsoft como IIS y SQL Server. ¡Flexibilidad, seguridad y control en la nube!',
    note: 'Servicio para cotizar',
    btnClass: 'btn-cyan',
  },
  {
    pill: 'VPN Privada',
    subtitle: 'Teletrabajo Sencillo',
    icon: '/images/mascota/torobot-vpn.png',
    desc: 'Protege tu conexión con nuestro Servicio de VPN Privada: navega de forma segura y anónima, accede a tu red corporativa desde cualquier lugar y protege tus datos con cifrado avanzado. Ideal para empresas y usuarios que buscan privacidad, seguridad y acceso remoto confiable.',
    note: 'Servicio Gratuito para clientes con soporte mensual.',
    btnClass: 'btn-blue',
  },
];

export const extraServicesLeft = [
  {
    num: '01',
    title: 'Marketing y Publicidad',
    desc: 'El marketing busca atraer y satisfacer clientes, y la publicidad comunica y promociona productos o servicios.',
  },
  {
    num: '02',
    title: 'Impresión 3D Corporativa',
    desc: 'La impresión 3D corporativa crea piezas y prototipos personalizados para empresas de forma rápida y eficiente.',
  },
  {
    num: '03',
    title: 'SEO Optimización',
    desc: 'El servicio SEO mejora la visibilidad de un sitio web en buscadores para atraer más visitantes de forma orgánica.',
  },
];

export const extraServicesRight = [
  {
    num: '04',
    title: 'Implementación de Servidores',
    desc: 'El servicio de implementación de servidores instala y configura servidores para garantizar un funcionamiento seguro y eficiente de sistemas y datos.',
  },
  {
    num: '05',
    title: 'E-Commerce',
    desc: 'Los sitios E-Commerce permiten comprar y vender productos o servicios en línea de forma rápida y segura.',
  },
  {
    num: '06',
    title: 'Servicio VPN Privado',
    desc: 'El servicio VPN para intranet conecta de forma segura oficinas y empleados a la red interna de la empresa.',
  },
];

export const portfolioSites = [
  { name: 'YSolar', img: '/images/portfolio/ysolar.jpg' },
  { name: 'Cero Grado', img: '/images/portfolio/cerogrado.jpg' },
  { name: 'Cobocom', img: '/images/portfolio/cobocom.jpg' },
  { name: 'Emerflex', img: '/images/portfolio/emerflex.jpg' },
  { name: 'Encontrarnos', img: '/images/portfolio/encontrarnos.jpg' },
  { name: 'Full Telecom', img: '/images/portfolio/fulltelecom.jpg' },
  { name: 'Genera Valor', img: '/images/portfolio/generavalor.jpg' },
  { name: 'Importraf', img: '/images/portfolio/importraf.jpg' },
  { name: 'Infosaiv', img: '/images/portfolio/infosaiv.jpg' },
  { name: 'Integraflex', img: '/images/portfolio/integraflex.jpg' },
  { name: 'IPG', img: '/images/portfolio/ipg.jpg' },
  { name: 'La Caja Chica', img: '/images/portfolio/lacajachica.jpg' },
  { name: 'Santa Cruz FM', img: '/images/portfolio/santacruzfm.jpg' },
  { name: 'Santuario Santa Rosa', img: '/images/portfolio/santuariosantarosa.jpg' },
];
