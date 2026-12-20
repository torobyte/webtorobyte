import serviciosData from '../content/servicios.json';
import generalData from '../content/general.json';
import testimoniosData from '../content/testimonios.json';
import herramientasData from '../content/herramientas.json';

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

export const mainServices = serviciosData.servicios;
export const generalConfig = generalData;
export const testimonials = testimoniosData.testimonios;
export const kpis = generalData.kpis;
export const toolsCards = herramientasData.herramientas;

export const remotoFeatures = [
  {
    title: 'Software Propio Diseñado para Clientes',
    desc: 'Plataforma desarrollada 100% por Torobyte para asistir a nuestros clientes con conexión LAN-First a 60 FPS, multi-pantalla y sin depender de terceros.',
    tags: ['Software Propio', 'LAN-First UDP', 'Multi-pantalla'],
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
