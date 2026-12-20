import { connect } from 'cloudflare:sockets';

interface Env {
  ASSETS: { fetch: (req: Request) => Promise<Response> };
  TURNSTILE_SECRET_KEY?: string;
  // Option 1: Direct SMTP (port 465 SSL/TLS or 587 STARTTLS)
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  SMTP_USER?: string;
  SMTP_PASS?: string;
  // Option 2: Resend or Brevo HTTP APIs
  RESEND_API_KEY?: string;
  BREVO_API_KEY?: string;
  // Email addresses
  CONTACT_FROM_EMAIL?: string;
  CONTACT_TO_EMAIL?: string;
}

interface ContactBody {
  nombre?: string;
  correo?: string;
  telefono?: string;
  empresa?: string;
  mensaje?: string;
  website?: string;
  'cf-turnstile-response'?: string;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function json(data: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

async function sendViaSmtp(opts: {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  html: string;
}) {
  const useImplicitTls = opts.port === 465;
  let socket = connect(
    { hostname: opts.host, port: opts.port },
    { secureTransport: useImplicitTls ? 'on' : 'starttls', allowHalfOpen: false },
  );

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  let reader = socket.readable.getReader();
  let writer = socket.writable.getWriter();
  let buffer = '';

  async function readResponse(): Promise<{ code: number; text: string }> {
    while (true) {
      const lines = buffer.split('\r\n');
      for (let i = 0; i < lines.length - 1; i++) {
        const line = lines[i];
        if (/^\d{3} /.test(line)) {
          const full = lines.slice(0, i + 1).join('\r\n');
          buffer = lines.slice(i + 1).join('\r\n');
          return { code: Number(line.slice(0, 3)), text: full };
        }
      }
      const { value, done } = await reader.read();
      if (done) throw new Error('SMTP connection closed unexpectedly');
      buffer += decoder.decode(value, { stream: true });
    }
  }

  async function sendCmd(cmd: string, expectedCodes: number[]) {
    await writer.write(encoder.encode(cmd + '\r\n'));
    const res = await readResponse();
    if (!expectedCodes.includes(res.code)) {
      throw new Error(`SMTP error (${res.code}): ${res.text}`);
    }
    return res;
  }

  try {
    const greet = await readResponse();
    if (greet.code !== 220) throw new Error(`SMTP greeting failed: ${greet.text}`);

    await sendCmd('EHLO torobyte.com', [250]);

    if (!useImplicitTls) {
      await sendCmd('STARTTLS', [220]);
      reader.releaseLock();
      writer.releaseLock();
      socket = socket.startTls();
      reader = socket.readable.getReader();
      writer = socket.writable.getWriter();
      buffer = '';
      await sendCmd('EHLO torobyte.com', [250]);
    }

    await sendCmd('AUTH LOGIN', [334]);
    await sendCmd(toBase64Utf8(opts.user), [334]);
    await sendCmd(toBase64Utf8(opts.pass), [235]);

    await sendCmd(`MAIL FROM:<${opts.from}>`, [250]);
    await sendCmd(`RCPT TO:<${opts.to}>`, [250, 251]);
    await sendCmd('DATA', [354]);

    const encodedSubject = `=?UTF-8?B?${toBase64Utf8(opts.subject)}?=`;
    const bodyBase64 = toBase64Utf8(opts.html).replace(/.{1,76}/g, '$&\r\n');
    const message = [
      `From: Torobyte Web <${opts.from}>`,
      `To: <${opts.to}>`,
      `Reply-To: <${opts.replyTo}>`,
      `Subject: ${encodedSubject}`,
      'MIME-Version: 1.0',
      'Content-Type: text/html; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
      '',
      bodyBase64,
      '.',
    ].join('\r\n');

    await sendCmd(message, [250]);
    await sendCmd('QUIT', [221, 250]).catch(() => {});
  } finally {
    try { reader.releaseLock(); } catch {}
    try { writer.releaseLock(); } catch {}
    try { await socket.close(); } catch {}
  }
}

async function handleContact(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return json({ ok: false, error: 'Método no permitido.' }, 405);
  }

  let body: ContactBody;
  try {
    body = (await request.json()) as ContactBody;
  } catch {
    return json({ ok: false, error: 'Solicitud inválida.' }, 400);
  }

  if (body.website && body.website.trim().length > 0) {
    return json({ ok: true });
  }

  const nombre = (body.nombre || '').trim();
  const correo = (body.correo || '').trim();
  const telefono = (body.telefono || '').trim();
  const empresa = (body.empresa || '').trim();
  const mensaje = (body.mensaje || '').trim();

  if (!nombre || !correo || !empresa || !mensaje) {
    return json({ ok: false, error: 'Por favor completa todos los campos obligatorios.' }, 400);
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    return json({ ok: false, error: 'Ingresa un correo electrónico válido.' }, 400);
  }

  if (env.TURNSTILE_SECRET_KEY) {
    const token = body['cf-turnstile-response'] || '';
    if (!token) {
      return json({ ok: false, error: 'Completa la verificación de seguridad Turnstile.' }, 400);
    }
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET_KEY,
        response: token,
        remoteip: request.headers.get('CF-Connecting-IP') || '',
      }),
    });
    const verifyData = (await verifyRes.json()) as { success?: boolean };
    if (!verifyData.success) {
      return json({ ok: false, error: 'Verificación anti-bot rechazada. Intenta nuevamente.' }, 403);
    }
  }

  const toEmail = env.CONTACT_TO_EMAIL || 'info@torobyte.com';
  const fromEmail = env.CONTACT_FROM_EMAIL || env.SMTP_USER || 'web@torobyte.com';
  const subject = `[Torobyte Web] Nueva consulta de ${nombre} (${empresa})`;
  const htmlContent = `
    <h2>Nuevo mensaje desde torobyte.com</h2>
    <p><strong>Nombre:</strong> ${escapeHtml(nombre)}</p>
    <p><strong>Correo:</strong> ${escapeHtml(correo)}</p>
    <p><strong>Teléfono:</strong> ${escapeHtml(telefono || 'No indicado')}</p>
    <p><strong>Empresa:</strong> ${escapeHtml(empresa)}</p>
    <p><strong>Mensaje:</strong></p>
    <p>${escapeHtml(mensaje).replace(/\n/g, '<br/>')}</p>
  `;

  // Option 1: Direct SMTP (port 465 SSL/TLS or 587 STARTTLS)
  if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
    try {
      const port = Number(env.SMTP_PORT || '465');
      await sendViaSmtp({
        host: env.SMTP_HOST,
        port,
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
        from: fromEmail,
        to: toEmail,
        replyTo: correo,
        subject,
        html: htmlContent,
      });
      return json({ ok: true });
    } catch (err) {
      console.error(JSON.stringify({ event: 'contact_smtp_error', message: String(err) }));
      return json({ ok: false, error: 'Error al enviar el correo por SMTP. Revisa tus credenciales en Cloudflare.' }, 502);
    }
  }

  // Option 2: Resend
  if (env.RESEND_API_KEY) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `Torobyte Web <${fromEmail}>`,
        to: [toEmail],
        reply_to: correo,
        subject,
        html: htmlContent,
      }),
    });
    if (!res.ok) {
      console.error(JSON.stringify({ event: 'contact_resend_error', status: res.status }));
      return json({ ok: false, error: 'No se pudo enviar el correo (Resend).' }, 502);
    }
    return json({ ok: true });
  }

  // Option 3: Brevo
  if (env.BREVO_API_KEY) {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': env.BREVO_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'Torobyte Web', email: fromEmail },
        to: [{ email: toEmail, name: 'Torobyte' }],
        replyTo: { email: correo, name: nombre },
        subject,
        htmlContent,
      }),
    });
    if (!res.ok) {
      console.error(JSON.stringify({ event: 'contact_brevo_error', status: res.status }));
      return json({ ok: false, error: 'No se pudo enviar el correo (Brevo).' }, 502);
    }
    return json({ ok: true });
  }

  return json(
    {
      ok: false,
      error: 'Configura SMTP (SMTP_HOST/SMTP_USER/SMTP_PASS) o RESEND_API_KEY / BREVO_API_KEY en Cloudflare Workers.',
    },
    503,
  );
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') {
      return handleContact(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
