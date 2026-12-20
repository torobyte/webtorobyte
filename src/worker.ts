interface Env {
  ASSETS: { fetch: (req: Request) => Promise<Response> };
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  BREVO_API_KEY?: string;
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

function json(data: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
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
  const fromEmail = env.CONTACT_FROM_EMAIL || 'web@torobyte.com';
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
      error: 'Agrega RESEND_API_KEY o BREVO_API_KEY en Cloudflare Workers → Settings → Variables and Secrets.',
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
