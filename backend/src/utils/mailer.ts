import nodemailer from 'nodemailer';
import logger from './logger';
import { env } from '../config/env';

const resendApiKey = process.env.RESEND_API_KEY;
const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number(process.env.SMTP_PORT || 587);
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const mailFrom = process.env.MAIL_FROM || 'ROCAP S.A.C <no-reply@rocap.com>';

// Railway bloquea los puertos SMTP salientes, así que se prioriza la API HTTP
// de Resend (443) y se deja SMTP solo como alternativa para entornos locales.
const transporter = !resendApiKey && smtpHost
  ? nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: smtpUser ? { user: smtpUser, pass: smtpPass } : undefined,
    })
  : null;

export const isEmailEnabled = () => Boolean(resendApiKey) || transporter !== null;

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const enviarViaResend = async (mensaje: {
  destinatario: string;
  asunto: string;
  html: string;
  texto: string;
}) => {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: mailFrom,
      to: [mensaje.destinatario],
      subject: mensaje.asunto,
      html: mensaje.html,
      text: mensaje.texto,
    }),
  });
  if (!response.ok) {
    throw new Error(`Resend ${response.status}: ${await response.text()}`);
  }
  return response.json() as Promise<{ id: string }>;
};

export const sendInformeEmitidoEmail = async (params: {
  destinatario: string;
  clienteNombre: string;
  codigoInforme: string;
  portalUrl?: string;
}): Promise<void> => {
  if (!isEmailEnabled()) {
    logger.warn('[MAIL] Sin RESEND_API_KEY ni SMTP configurado. Se omite el envío del informe.');
    return;
  }

  const portalUrl = params.portalUrl || process.env.CLIENT_PORTAL_URL || `${env.CORS_ORIGIN}/portal-cliente`;
  const asunto = `Informe de resultados disponible — ${params.codigoInforme}`;
  const html = `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1e293b;">
        <div style="background: #1d4ed8; color: #fff; padding: 20px 24px; border-radius: 12px 12px 0 0;">
          <h1 style="margin: 0; font-size: 20px;">ROCAP S.A.C</h1>
          <p style="margin: 4px 0 0; font-size: 13px; opacity: .85;">Laboratorio ambiental</p>
        </div>
        <div style="border: 1px solid #e2e8f0; border-top: none; padding: 24px; border-radius: 0 0 12px 12px;">
          <h2 style="margin: 0 0 12px; font-size: 17px;">Hola ${escapeHtml(params.clienteNombre)},</h2>
          <p style="font-size: 14px; line-height: 1.6;">
            Te informamos que el informe de resultados
            <strong>${escapeHtml(params.codigoInforme)}</strong> ya está disponible en tu portal de cliente.
          </p>
          <p style="font-size: 14px; line-height: 1.6;">
            Puedes consultar los resultados ingresando a tu portal:
          </p>
          <p style="text-align: center; margin: 24px 0;">
            <a href="${escapeHtml(portalUrl)}"
               style="display: inline-block; background: #1d4ed8; color: #fff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-size: 14px; font-weight: bold;">
              Ver mi portal
            </a>
          </p>
          <p style="font-size: 12px; color: #64748b; line-height: 1.5;">
            Si no solicitaste este informe o tienes dudas, responde a este correo o contáctanos.
          </p>
        </div>
      </div>
    `;
  const texto = `Hola ${params.clienteNombre}, el informe ${params.codigoInforme} ya está disponible en tu portal: ${portalUrl}`;

  if (resendApiKey) {
    await enviarViaResend({ destinatario: params.destinatario, asunto, html, texto });
  } else if (transporter) {
    await transporter.sendMail({
      from: mailFrom,
      to: params.destinatario,
      subject: asunto,
      html,
      text: texto,
    });
  }

  logger.info(`[MAIL] Correo de informe enviado a ${params.destinatario} (${params.codigoInforme})`);
};
