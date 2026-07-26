import nodemailer from 'nodemailer';

// Configure via env: EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS, EMAIL_FROM.
// Without SMTP config (local dev), the OTP is printed to the server console instead.
function getTransport() {
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER) return null;
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: Number(process.env.EMAIL_PORT) === 465,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
}

const fmtINR = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

// Emails a full invoice to the client. Falls back to a console log in dev without SMTP.
export async function sendInvoiceEmail(invoice, sender) {
  const transport = getTransport();
  const client = invoice.client;
  const from = sender.company || sender.name;

  if (!transport) {
    if (process.env.NODE_ENV === 'production') {
      const err = new Error('Email service is not configured. Set the EMAIL_* environment variables.');
      err.status = 503;
      throw err;
    }
    console.log(`[DEV] Would email invoice ${invoice.number} (${fmtINR(invoice.total)}) to ${client.email}`);
    return { dev: true };
  }

  const rows = invoice.items
    .map(
      (it) => `
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9">${it.description}</td>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;text-align:right">${it.quantity}</td>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;text-align:right">${fmtINR(it.rate)}</td>
          <td style="padding:8px 0;border-bottom:1px solid #f1f5f9;text-align:right;font-weight:bold">${fmtINR(it.quantity * it.rate)}</td>
        </tr>`
    )
    .join('');

  await transport.sendMail({
    from: process.env.EMAIL_FROM || `"InvoiceFlow" <${process.env.EMAIL_USER}>`,
    to: client.email,
    subject: `Invoice ${invoice.number} from ${from} — ${fmtINR(invoice.total)}`,
    html: `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px">
        <h2 style="color:#17453c;margin:0">Invoice <span style="color:#2f9d83">${invoice.number}</span></h2>
        <p style="color:#475569;font-size:14px">Hi ${client.name},<br/>${from} has sent you an invoice.</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;color:#0f172a">
          <tr style="color:#94a3b8;font-size:12px;text-transform:uppercase">
            <th style="text-align:left;padding-bottom:6px">Description</th>
            <th style="text-align:right;padding-bottom:6px">Qty</th>
            <th style="text-align:right;padding-bottom:6px">Rate</th>
            <th style="text-align:right;padding-bottom:6px">Amount</th>
          </tr>
          ${rows}
        </table>
        <p style="text-align:right;font-size:14px;color:#475569;margin:16px 0 4px">Subtotal: ${fmtINR(invoice.subtotal)} &nbsp;·&nbsp; Tax (${invoice.taxRate}%): ${fmtINR(invoice.taxAmount)}</p>
        <p style="text-align:right;font-size:20px;font-weight:bold;color:#17453c;margin:0">Total due: ${fmtINR(invoice.total)}</p>
        <p style="color:#475569;font-size:13px;margin-top:16px">Due date: <b>${new Date(invoice.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</b></p>
        ${invoice.notes ? `<p style="color:#94a3b8;font-size:12px;font-style:italic">${invoice.notes}</p>` : ''}
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0"/>
        <p style="color:#94a3b8;font-size:11px">Sent with InvoiceFlow on behalf of ${from} (${sender.email})</p>
      </div>`,
  });
  return { dev: false };
}

export async function sendOtpEmail(to, code, purpose) {
  const transport = getTransport();
  const action =
    purpose === 'signup'
      ? 'complete your registration'
      : purpose === 'password'
        ? 'confirm your password change'
        : 'sign in to your account';

  if (!transport) {
    if (process.env.NODE_ENV === 'production') {
      const err = new Error('Email service is not configured. Set the EMAIL_* environment variables.');
      err.status = 503;
      throw err;
    }
    console.log('──────────────────────────────────────────');
    console.log(`  [DEV] No SMTP configured — OTP for ${to}`);
    console.log(`  [DEV] Code: ${code}  (purpose: ${purpose})`);
    console.log('──────────────────────────────────────────');
    return { dev: true };
  }

  await transport.sendMail({
    from: process.env.EMAIL_FROM || `"InvoiceFlow" <${process.env.EMAIL_USER}>`,
    to,
    subject: `${code} is your InvoiceFlow verification code`,
    text: `Your InvoiceFlow verification code is ${code}. Use it to ${action}. It expires in 10 minutes. If you didn't request this, you can safely ignore this email.`,
    html: `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px">
        <h2 style="color:#17453c;margin:0 0 4px">Invoice<span style="color:#2f9d83">Flow</span></h2>
        <p style="color:#475569;font-size:14px">Use this code to ${action}:</p>
        <p style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#0f172a;background:#f0faf7;border-radius:8px;padding:16px;text-align:center">${code}</p>
        <p style="color:#94a3b8;font-size:12px">This code expires in 10 minutes. If you didn't request it, you can safely ignore this email.</p>
      </div>`,
  });
  return { dev: false };
}
