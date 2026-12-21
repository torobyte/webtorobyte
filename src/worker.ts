import { connect } from 'cloudflare:sockets';

interface Env {
  ASSETS: { fetch: (req: Request) => Promise<Response> };
  TURNSTILE_SECRET_KEY?: string;
  // Admin visual panel (/admin)
  ADMIN_PASSWORD?: string;
  GITHUB_TOKEN?: string;
  GITHUB_REPO?: string; // default: torobyte/webtorobyte
  GITHUB_BRANCH?: string; // default: main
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

const ALLOWED_CONTENT_FILES = new Set([
  'general.json',
  'servicios.json',
  'testimonios.json',
  'herramientas.json',
  'clientes.json',
]);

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

function fromBase64Utf8(b64: string): string {
  const clean = b64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function json(data: Record<string, unknown>, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...extraHeaders },
  });
}

async function signToken(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  const sigB64 = btoa(String.fromCharCode(...new Uint8Array(sig)));
  return `${payload}.${sigB64}`;
}

async function verifySession(request: Request, env: Env): Promise<boolean> {
  if (!env.ADMIN_PASSWORD) return false;
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(/(?:^|;\s*)tb_admin=([^;]+)/);
  if (!match) return false;
  const raw = decodeURIComponent(match[1]);
  const lastDot = raw.lastIndexOf('.');
  if (lastDot === -1) return false;
  const payload = raw.slice(0, lastDot);
  const expected = await signToken(payload, env.ADMIN_PASSWORD);
  if (raw !== expected) return false;
  const exp = Number(payload);
  return Number.isFinite(exp) && Date.now() < exp;
}

async function handleAdminLogin(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return json({ ok: false, error: 'Método no permitido.' }, 405);
  if (!env.ADMIN_PASSWORD) {
    return json(
      { ok: false, error: 'Falta configurar el secreto ADMIN_PASSWORD en Cloudflare Workers → Settings → Variables and Secrets.' },
      503,
    );
  }
  let body: { password?: string };
  try {
    body = (await request.json()) as { password?: string };
  } catch {
    return json({ ok: false, error: 'Solicitud inválida.' }, 400);
  }
  if (!body.password || body.password !== env.ADMIN_PASSWORD) {
    return json({ ok: false, error: 'Contraseña incorrecta.' }, 401);
  }
  const exp = String(Date.now() + 1000 * 60 * 60 * 12); // 12 hours
  const token = await signToken(exp, env.ADMIN_PASSWORD);
  return json(
    { ok: true },
    200,
    {
      'Set-Cookie': `tb_admin=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=43200`,
    },
  );
}

async function handleAdminLogout(): Promise<Response> {
  return json(
    { ok: true },
    200,
    {
      'Set-Cookie': 'tb_admin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0',
    },
  );
}

async function githubFetch(env: Env, path: string, init: RequestInit = {}) {
  const repo = env.GITHUB_REPO || 'torobyte/webtorobyte';
  const url = `https://api.github.com/repos/${repo}/${path}`;
  return fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'Torobyte-Admin-Worker',
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
}

async function handleAdminLoad(request: Request, env: Env): Promise<Response> {
  if (!(await verifySession(request, env))) {
    return json({ ok: false, error: 'Sesión no autorizada.' }, 401);
  }
  if (!env.GITHUB_TOKEN) {
    return json(
      { ok: false, error: 'Falta configurar el secreto GITHUB_TOKEN en Cloudflare Workers para leer y guardar cambios.' },
      503,
    );
  }
  const branch = env.GITHUB_BRANCH || 'main';
  const files = Array.from(ALLOWED_CONTENT_FILES);
  const result: Record<string, { sha: string; data: unknown }> = {};

  for (const file of files) {
    const res = await githubFetch(env, `contents/src/content/${file}?ref=${encodeURIComponent(branch)}`);
    if (!res.ok) {
      return json({ ok: false, error: `No se pudo leer ${file} desde GitHub (HTTP ${res.status}).` }, 502);
    }
    const gh = (await res.json()) as { sha: string; content: string };
    result[file] = {
      sha: gh.sha,
      data: JSON.parse(fromBase64Utf8(gh.content)),
    };
  }
  return json({ ok: true, files: result });
}

async function handleAdminSave(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return json({ ok: false, error: 'Método no permitido.' }, 405);
  if (!(await verifySession(request, env))) {
    return json({ ok: false, error: 'Sesión expirada. Vuelve a iniciar sesión.' }, 401);
  }
  if (!env.GITHUB_TOKEN) {
    return json({ ok: false, error: 'Falta configurar GITHUB_TOKEN en Cloudflare Workers.' }, 503);
  }

  let body: { file?: string; data?: unknown; sha?: string };
  try {
    body = (await request.json()) as { file?: string; data?: unknown; sha?: string };
  } catch {
    return json({ ok: false, error: 'Datos inválidos.' }, 400);
  }

  if (!body.file || !ALLOWED_CONTENT_FILES.has(body.file) || !body.data) {
    return json({ ok: false, error: 'Archivo no permitido.' }, 400);
  }

  const branch = env.GITHUB_BRANCH || 'main';
  let sha = body.sha;
  if (!sha) {
    const getRes = await githubFetch(env, `contents/src/content/${body.file}?ref=${encodeURIComponent(branch)}`);
    if (getRes.ok) {
      const gh = (await getRes.json()) as { sha: string };
      sha = gh.sha;
    }
  }

  const prettyJson = JSON.stringify(body.data, null, 2) + '\n';
  const putRes = await githubFetch(env, `contents/src/content/${body.file}`, {
    method: 'PUT',
    body: JSON.stringify({
      message: `admin: actualizar ${body.file} desde panel web Torobyte`,
      content: toBase64Utf8(prettyJson),
      sha,
      branch,
    }),
  });

  if (!putRes.ok) {
    const errText = await putRes.text();
    console.error(JSON.stringify({ event: 'admin_save_error', status: putRes.status, errText }));
    return json({ ok: false, error: `Error al guardar en GitHub (HTTP ${putRes.status}).` }, 502);
  }

  const saved = (await putRes.json()) as { content?: { sha?: string } };
  return json({ ok: true, sha: saved.content?.sha });
}

async function handleAdminUpload(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return json({ ok: false, error: 'Método no permitido.' }, 405);
  if (!(await verifySession(request, env))) {
    return json({ ok: false, error: 'Sesión expirada. Vuelve a iniciar sesión.' }, 401);
  }
  if (!env.GITHUB_TOKEN) {
    return json({ ok: false, error: 'Falta configurar GITHUB_TOKEN en Cloudflare Workers.' }, 503);
  }

  let body: { filename?: string; base64?: string };
  try {
    body = (await request.json()) as { filename?: string; base64?: string };
  } catch {
    return json({ ok: false, error: 'Solicitud inválida.' }, 400);
  }

  const rawName = (body.filename || '').toLowerCase().trim();
  const extMatch = rawName.match(/\.(png|jpg|jpeg|webp|svg)$/);
  if (!extMatch || !body.base64) {
    return json({ ok: false, error: 'Solo se permiten imágenes PNG, JPG, WEBP o SVG.' }, 400);
  }

  // Max ~2MB base64 payload
  if (body.base64.length > 2_800_000) {
    return json({ ok: false, error: 'La imagen supera el máximo de 2 MB.' }, 400);
  }

  const cleanBase = rawName
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'cliente';
  const ext = extMatch[1];
  const finalName = `${cleanBase}-${Date.now().toString(36)}.${ext}`;
  const repoPath = `public/images/clients/${finalName}`;
  const branch = env.GITHUB_BRANCH || 'main';

  const putRes = await githubFetch(env, `contents/${repoPath}`, {
    method: 'PUT',
    body: JSON.stringify({
      message: `admin: subir logo cliente ${finalName}`,
      content: body.base64,
      branch,
    }),
  });

  if (!putRes.ok) {
    const errText = await putRes.text();
    console.error(JSON.stringify({ event: 'admin_upload_error', status: putRes.status, errText }));
    return json({ ok: false, error: `Error al subir imagen a GitHub (HTTP ${putRes.status}).` }, 502);
  }

  return json({ ok: true, path: `/images/clients/${finalName}` });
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
  const fechaChile = new Intl.DateTimeFormat('es-CL', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'America/Santiago',
  }).format(new Date());
  const waDigits = telefono.replace(/[^\d]/g, '');
  const htmlContent = `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Nueva consulta web – Torobyte</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f1f5f9;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 10px 30px rgba(15,23,42,0.08);">
          <!-- Top Accent Bar -->
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#2563eb 0%,#06b6d4 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <!-- Corporate Dark Header -->
          <tr>
            <td style="background-color:#0a0e17;padding:28px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <img src="https://torobyte.com/images/brand/logo-blanco.png" alt="Torobyte" height="34" style="display:block;height:34px;width:auto;border:0;" />
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;padding:5px 12px;border-radius:999px;background-color:rgba(6,182,212,0.16);border:1px solid rgba(6,182,212,0.4);color:#38bdf8;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">
                      Nueva Consulta Web
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Intro -->
          <tr>
            <td style="padding:28px 32px 8px;">
              <h1 style="margin:0 0 8px;font-size:20px;line-height:1.3;color:#0f172a;font-weight:800;">
                Has recibido un nuevo mensaje desde torobyte.com
              </h1>
              <p style="margin:0;font-size:13px;color:#64748b;">
                Recibido el ${escapeHtml(fechaChile)} (hora de Chile)
              </p>
            </td>
          </tr>
          <!-- Contact Details Table -->
          <tr>
            <td style="padding:18px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #e2e8f0;width:130px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#64748b;">Nombre</td>
                  <td style="padding:12px 16px;border-bottom:1px solid #e2e8f0;font-size:14px;font-weight:700;color:#0f172a;">${escapeHtml(nombre)}</td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#64748b;">Empresa</td>
                  <td style="padding:12px 16px;border-bottom:1px solid #e2e8f0;font-size:14px;font-weight:600;color:#0f172a;">${escapeHtml(empresa)}</td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#64748b;">Correo</td>
                  <td style="padding:12px 16px;border-bottom:1px solid #e2e8f0;font-size:14px;">
                    <a href="mailto:${escapeHtml(correo)}" style="color:#2563eb;font-weight:600;text-decoration:none;">${escapeHtml(correo)}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#64748b;">Teléfono</td>
                  <td style="padding:12px 16px;font-size:14px;color:#0f172a;">
                    ${telefono ? `<a href="tel:${escapeHtml(telefono)}" style="color:#0f172a;font-weight:600;text-decoration:none;">${escapeHtml(telefono)}</a>${waDigits.length >= 8 ? ` &nbsp;·&nbsp; <a href="https://wa.me/${escapeHtml(waDigits)}" style="color:#0891b2;font-weight:600;text-decoration:none;">Abrir WhatsApp ↗</a>` : ''}` : '<span style="color:#94a3b8;">No indicado</span>'}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Message Box -->
          <tr>
            <td style="padding:4px 32px 24px;">
              <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#64748b;margin-bottom:8px;">
                Mensaje del cliente
              </div>
              <div style="background-color:#f8fafc;border-left:4px solid #2563eb;border-top:1px solid #e2e8f0;border-right:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;border-radius:0 12px 12px 0;padding:18px 20px;font-size:15px;line-height:1.65;color:#1e293b;">
                ${escapeHtml(mensaje).replace(/\n/g, '<br/>')}
              </div>
            </td>
          </tr>
          <!-- Action CTA -->
          <tr>
            <td style="padding:0 32px 30px;">
              <a href="mailto:${escapeHtml(correo)}?subject=${encodeURIComponent(`Re: Consulta en Torobyte – ${empresa}`)}" style="display:inline-block;padding:12px 24px;border-radius:999px;background-color:#2563eb;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">
                Responder a ${escapeHtml(nombre)} →
              </a>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:18px 32px;text-align:center;font-size:12px;color:#64748b;">
              <strong>Servicios Informáticos Torobyte Ltda.</strong> · Santiago – Chillán, Chile<br />
              Enviado automáticamente desde <a href="https://torobyte.com" style="color:#2563eb;text-decoration:none;">torobyte.com</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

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
      error: 'Configura SMTP (SMTP_HOST/SMTP_USER/SMTP_PASS) o RESEND_API_KEY / BREVO_API_KEY en Cloudflare Workers.',
    },
    503,
  );
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // 301 redirect www.torobyte.com -> torobyte.com ONLY for GET/HEAD page navigation (never /api/*)
    if (
      url.hostname === 'www.torobyte.com' &&
      !url.pathname.startsWith('/api/') &&
      (request.method === 'GET' || request.method === 'HEAD')
    ) {
      url.hostname = 'torobyte.com';
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === '/api/contact') return handleContact(request, env);
    if (url.pathname === '/api/admin/login') return handleAdminLogin(request, env);
    if (url.pathname === '/api/admin/logout') return handleAdminLogout();
    if (url.pathname === '/api/admin/content') return handleAdminLoad(request, env);
    if (url.pathname === '/api/admin/save') return handleAdminSave(request, env);
    if (url.pathname === '/api/admin/upload') return handleAdminUpload(request, env);

    const response = await env.ASSETS.fetch(request);

    // Prevent indexing of *.workers.dev preview domain, /admin, and email signature folders
    const shouldNoIndex =
      url.hostname.endsWith('.workers.dev') ||
      url.pathname.startsWith('/admin') ||
      url.pathname.startsWith('/firma');

    if (shouldNoIndex) {
      const headers = new Headers(response.headers);
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }

    return response;
  },
};
