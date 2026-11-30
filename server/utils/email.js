import { Resend } from 'resend';
import nodemailer from 'nodemailer';

/**
 * Universal Email Sender with Resend & SMTP Support
 */
export const sendEmail = async ({ to, subject, html, replyTo }) => {
  // 1. Primary: Use Nodemailer SMTP if configured (e.g. Gmail App Password)
  const isSmtpValid =
    process.env.SMTP_USER &&
    !process.env.SMTP_USER.includes('your_email') &&
    process.env.SMTP_PASS &&
    !process.env.SMTP_PASS.includes('your_app_password');

  if (isSmtpValid) {
    try {
      const isGmail =
        (process.env.SMTP_HOST || '').includes('gmail') ||
        (process.env.SMTP_USER || '').includes('@gmail.com');

      const transporter = nodemailer.createTransport(
        isGmail
          ? {
              service: 'gmail',
              auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS.replace(/\s+/g, ''),
              },
            }
          : {
              host: process.env.SMTP_HOST || 'smtp.gmail.com',
              port: parseInt(process.env.SMTP_PORT) || 587,
              secure: parseInt(process.env.SMTP_PORT) === 465,
              auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS.replace(/\s+/g, ''),
              },
              connectionTimeout: 10000,
              greetingTimeout: 10000,
              socketTimeout: 10000,
            }
      );

      const mailOptions = {
        from: `"Elvane Wears" <${process.env.FROM_EMAIL || process.env.SMTP_USER || 'elvane.wears@gmail.com'}>`,
        to,
        subject,
        html,
      };
      if (replyTo) {
        mailOptions.replyTo = replyTo;
      }

      const info = await transporter.sendMail(mailOptions);
      console.log(`📧 [SMTP] Email sent to ${to} (ID: ${info.messageId})`);
      return true;
    } catch (error) {
      console.error(`⚠️ [SMTP] Failed: ${error.message}`);
    }
  }

  // 2. Secondary: Try Resend if RESEND_API_KEY is available
  if (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.startsWith('re_')) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const fromAddress = process.env.RESEND_FROM || process.env.FROM_EMAIL || 'Elvane Wears <onboarding@resend.dev>';
      
      const emailPayload = {
        from: fromAddress,
        to: [to],
        subject,
        html,
      };
      if (replyTo) {
        emailPayload.reply_to = replyTo;
      }

      const { data, error } = await resend.emails.send(emailPayload);

      if (error) {
        console.error('❌ Resend email error:', error);
      } else {
        console.log(`📧 [Resend] Email delivered to ${to} (ID: ${data?.id})`);
        return true;
      }
    } catch (err) {
      console.error('❌ Resend sending exception:', err.message);
    }
  }

  // 3. Fallback Logger for Development / Pre-configuration
  console.log(`\n==================================================`);
  console.log(`📧 SIMULATED EMAIL DISPATCH (Configure RESEND_API_KEY in server/.env)`);
  console.log(`To: ${to}`);
  console.log(`Subject: ${subject}`);
  console.log(`==================================================\n`);
  return true;
};

/**
 * Luxury HTML Email Template Wrapper
 */
const getLuxuryEmailWrapper = (contentHtml) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Elvane Wear</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F7F6F3; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1A1A1A;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F7F6F3; padding: 40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #FFFFFF; border-radius: 16px; border: 1px solid #E8E5DF; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.03);">
          <!-- Header -->
          <tr>
            <td align="center" style="padding: 36px 32px 20px; border-bottom: 1px solid #F0EEE9; background-color: #FAFAFA;">
              <h1 style="margin: 0; font-size: 24px; letter-spacing: 0.15em; font-weight: 700; color: #1A1A1A; text-transform: uppercase;">ELVANE WEAR</h1>
              <p style="margin: 4px 0 0; font-size: 11px; letter-spacing: 0.2em; color: #8F8B82; text-transform: uppercase;">Luxury 2-Piece Tracksuits</p>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td style="padding: 36px 32px;">
              ${contentHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding: 24px 32px; background-color: #FAFAFA; border-top: 1px solid #F0EEE9; font-size: 12px; color: #8F8B82; line-height: 1.6;">
              <p style="margin: 0 0 6px;"><strong>Elvane Wear Pakistan</strong> • Sargodha Road Near Eden Orchard, Faisalabad 38000</p>
              <p style="margin: 0;">For inquiries or sizing assistance, contact us at <a href="mailto:elvane.wears@gmail.com" style="color: #D4A76A; text-decoration: none;">elvane.wears@gmail.com</a> or Call/WhatsApp: <a href="tel:03243069043" style="color: #1A1A1A; text-decoration: none; font-weight: 600;">03243069043</a></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

/**
 * 1. Email: Order Placed (Sent immediately when order is submitted)
 */
export const sendOrderPlacedEmail = async (order, userEmail, userName) => {
  const recipientEmail = userEmail || order.shippingAddress?.email;
  const recipientName = userName || order.shippingAddress?.fullName || 'Valued Customer';
  const clientUrl = process.env.CLIENT_URL || 'https://elvanewears.com';
  const trackingUrl = `${clientUrl}/track?order=${order.orderNumber}`;

  const itemsHtml = order.items.map(it => `
    <tr>
      <td style="padding: 10px 0; border-bottom: 1px solid #F0EEE9;">
        <strong style="color: #1A1A1A; font-size: 14px;">${it.title}</strong><br>
        <span style="font-size: 12px; color: #8F8B82;">Color: ${it.color} • Size: ${it.size} • Qty: ${it.quantity}</span>
      </td>
      <td align="right" style="padding: 10px 0; border-bottom: 1px solid #F0EEE9; font-weight: 600; color: #1A1A1A; font-size: 14px;">
        Rs. ${(it.price * it.quantity).toLocaleString()}
      </td>
    </tr>
  `).join('');

  const content = `
    <div style="text-align: center; margin-bottom: 24px;">
      <span style="display: inline-block; padding: 4px 12px; background: rgba(212, 167, 106, 0.15); color: #B8860B; border-radius: 999px; font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;">
        Order Placed • Cash on Delivery
      </span>
      <h2 style="margin: 12px 0 6px; font-size: 22px; color: #1A1A1A;">Thank You for Your Order, ${recipientName}!</h2>
      <p style="margin: 0; color: #6B6862; font-size: 14px; line-height: 1.5;">
        We have received your order <strong>#${order.orderNumber}</strong>. Our team is verifying your items for packaging and nationwide dispatch.
      </p>
    </div>

    <div style="background: #FAFAFA; border: 1px solid #E8E5DF; border-radius: 12px; padding: 18px 20px; margin-bottom: 24px;">
      <table width="100%" cellpadding="0" cellspacing="0">
        ${itemsHtml}
        <tr>
          <td style="padding: 12px 0 4px; font-size: 13px; color: #8F8B82;">Subtotal</td>
          <td align="right" style="padding: 12px 0 4px; font-size: 13px; color: #1A1A1A;">Rs. ${order.subtotal?.toLocaleString()}</td>
        </tr>
        ${order.discountAmount > 0 ? `
        <tr>
          <td style="padding: 4px 0; font-size: 13px; color: #B8860B;">Promotional Discount</td>
          <td align="right" style="padding: 4px 0; font-size: 13px; color: #B8860B; font-weight: 600;">-Rs. ${order.discountAmount?.toLocaleString()}</td>
        </tr>
        ` : ''}
        <tr>
          <td style="padding: 4px 0 12px; font-size: 13px; color: #8F8B82;">Shipping Across Pakistan</td>
          <td align="right" style="padding: 4px 0 12px; font-size: 13px; color: #2E7D32; font-weight: 600;">FREE</td>
        </tr>
        <tr>
          <td style="padding: 10px 0 0; border-top: 1px solid #E8E5DF; font-size: 16px; font-weight: 700; color: #1A1A1A;">Total Due at Doorstep (COD)</td>
          <td align="right" style="padding: 10px 0 0; border-top: 1px solid #E8E5DF; font-size: 18px; font-weight: 700; color: #B8860B;">Rs. ${order.total?.toLocaleString()}</td>
        </tr>
      </table>
    </div>

    <div style="background: #FFFFFF; border: 1px solid #E8E5DF; border-radius: 12px; padding: 16px 20px; margin-bottom: 24px; font-size: 13px; line-height: 1.6;">
      <strong style="color: #1A1A1A; display: block; margin-bottom: 4px;">Delivery Address:</strong>
      <span style="color: #6B6862;">
        ${order.shippingAddress?.fullName}<br>
        ${order.shippingAddress?.street}, ${order.shippingAddress?.city}<br>
        Phone: ${order.shippingAddress?.phone}
      </span>
    </div>

    <div style="text-align: center; margin-top: 28px;">
      <a href="${trackingUrl}" style="display: inline-block; background-color: #1A1A1A; color: #FFFFFF; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-size: 13px; font-weight: 600; letter-spacing: 0.05em;">
        Track Your Order Live →
      </a>
    </div>
  `;

  return sendEmail({
    to: recipientEmail,
    subject: `Order Received: #${order.orderNumber} — Elvane Wear`,
    html: getLuxuryEmailWrapper(content),
  });
};

/**
 * 2. Email: Order Status Updated (Confirmed, Dispatched, Delivered, Cancelled)
 */
export const sendOrderStatusUpdateEmail = async (order, userEmail, newStatus) => {
  const recipientEmail = userEmail || order.shippingAddress?.email;
  const clientUrl = process.env.CLIENT_URL || 'https://elvanewears.com';
  const trackingUrl = `${clientUrl}/track?order=${order.orderNumber}`;
  const customerName = order.shippingAddress?.fullName || 'Customer';

  let statusTitle = '';
  let statusMessage = '';
  let badgeColor = '#B8860B';
  let badgeBg = 'rgba(212, 167, 106, 0.15)';

  switch (newStatus) {
    case 'Confirmed':
      statusTitle = 'Your Order Has Been Confirmed!';
      statusMessage = 'Great news! Your tracksuit set order has been verified and confirmed by our store atelier. It is now moving to tailored packaging.';
      badgeColor = '#2563EB';
      badgeBg = 'rgba(37, 99, 235, 0.12)';
      break;

    case 'Processing':
      statusTitle = 'Order is in Packaging';
      statusMessage = 'Your tracksuit is being prepared with premium packaging and quality checked before courier pickup.';
      badgeColor = '#7C3AED';
      badgeBg = 'rgba(124, 58, 237, 0.12)';
      break;

    case 'Dispatched':
      statusTitle = 'Your Order is On Its Way!';
      statusMessage = 'Your parcel has been handed over to our courier partner for nationwide delivery. Expected doorstep delivery in 2-4 business days. Please keep cash ready for payment upon arrival.';
      badgeColor = '#0284C7';
      badgeBg = 'rgba(2, 132, 199, 0.12)';
      break;

    case 'Delivered':
      statusTitle = 'Order Delivered Successfully!';
      statusMessage = 'Your Elvane Wear parcel has been marked as Delivered. We hope you love the fit, fabric, and design of your new tracksuit set! Thank you for shopping with us.';
      badgeColor = '#16A34A';
      badgeBg = 'rgba(22, 163, 74, 0.12)';
      break;

    case 'Cancelled':
      statusTitle = 'Order Update: Cancelled';
      statusMessage = 'Your order has been cancelled. If this was a mistake or you wish to re-order, please contact our support team.';
      badgeColor = '#DC2626';
      badgeBg = 'rgba(220, 38, 38, 0.12)';
      break;

    default:
      statusTitle = `Order Status: ${newStatus}`;
      statusMessage = `Your order status has been updated to ${newStatus}.`;
  }

  const content = `
    <div style="text-align: center; margin-bottom: 24px;">
      <span style="display: inline-block; padding: 4px 14px; background: ${badgeBg}; color: ${badgeColor}; border-radius: 999px; font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;">
        Status: ${newStatus}
      </span>
      <h2 style="margin: 12px 0 6px; font-size: 22px; color: #1A1A1A;">${statusTitle}</h2>
      <p style="margin: 0; color: #6B6862; font-size: 14px; line-height: 1.6; max-width: 480px; margin: 0 auto;">
        Dear ${customerName}, ${statusMessage}
      </p>
    </div>

    <div style="background: #FAFAFA; border: 1px solid #E8E5DF; border-radius: 12px; padding: 18px 20px; margin-bottom: 24px;">
      <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 13px;">
        <tr>
          <td style="color: #8F8B82; padding: 6px 0;">Order Reference:</td>
          <td align="right" style="font-weight: 600; color: #1A1A1A; font-family: monospace;">${order.orderNumber}</td>
        </tr>
        <tr>
          <td style="color: #8F8B82; padding: 6px 0;">Total Amount (COD):</td>
          <td align="right" style="font-weight: 700; color: #B8860B; font-size: 15px;">Rs. ${order.total?.toLocaleString()}</td>
        </tr>
        <tr>
          <td style="color: #8F8B82; padding: 6px 0;">Delivery City:</td>
          <td align="right" style="color: #1A1A1A;">${order.shippingAddress?.city || 'Pakistan'}</td>
        </tr>
      </table>
    </div>

    <div style="text-align: center; margin-top: 24px;">
      <a href="${trackingUrl}" style="display: inline-block; background-color: #1A1A1A; color: #FFFFFF; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-size: 13px; font-weight: 600; letter-spacing: 0.05em;">
        View Live Tracking Timeline →
      </a>
    </div>
  `;

  return sendEmail({
    to: recipientEmail,
    subject: `Order #${order.orderNumber} ${newStatus}: ${statusTitle} — Elvane Wear`,
    html: getLuxuryEmailWrapper(content),
  });
};

/**
 * 3. Email: Account Verification OTP (Sent upon registration or resend OTP)
 */
export const sendVerificationOTPEmail = async (email, name, otp) => {
  const customerName = name || 'Valued Member';
  const content = `
    <div style="text-align: center; margin-bottom: 24px;">
      <span style="display: inline-block; padding: 4px 14px; background: rgba(212, 167, 106, 0.15); color: #B8860B; border-radius: 999px; font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;">
        Account Verification
      </span>
      <h2 style="margin: 12px 0 6px; font-size: 24px; color: #1A1A1A;">Verify Your Email Address</h2>
      <p style="margin: 0; color: #6B6862; font-size: 14px; line-height: 1.6;">
        Welcome to Elvane Wear, ${customerName}. Please use the verification code below to activate your account.
      </p>
    </div>

    <div style="background: #FAFAFA; border: 1px solid #E8E5DF; border-radius: 12px; padding: 24px 20px; text-align: center; margin-bottom: 24px;">
      <span style="font-size: 11px; letter-spacing: 0.15em; color: #8F8B82; text-transform: uppercase; display: block; margin-bottom: 8px;">6-Digit Security Code</span>
      <div style="font-size: 38px; font-weight: 700; letter-spacing: 10px; color: #D4A76A; font-family: monospace;">
        ${otp}
      </div>
      <p style="margin: 8px 0 0; font-size: 12px; color: #8F8B82;">
        Valid for 10 minutes. Do not share this code with anyone.
      </p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: `${otp} is your Elvane Wear verification code`,
    html: getLuxuryEmailWrapper(content),
  });
};

/**
 * 4. Email: New Customer Inquiry (Delivered directly to official store email)
 */
export const sendInquiryEmailToAdmin = async (inquiry) => {
  const adminTargetEmail = process.env.STORE_CONTACT_EMAIL || 'elvane.wears@gmail.com';
  const content = `
    <div style="text-align: center; margin-bottom: 24px;">
      <span style="display: inline-block; padding: 4px 14px; background: rgba(212, 167, 106, 0.15); color: #B8860B; border-radius: 999px; font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;">
        New Client Inquiry / Support Ticket
      </span>
      <h2 style="margin: 12px 0 6px; font-size: 22px; color: #1A1A1A;">New Message Received</h2>
      <p style="margin: 0; color: #6B6862; font-size: 14px; line-height: 1.5;">
        A customer has submitted a message via the Storefront Contact Concierge.
      </p>
    </div>

    <div style="background: #FAFAFA; border: 1px solid #E8E5DF; border-radius: 12px; padding: 20px; margin-bottom: 24px; font-size: 13px;">
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td style="color: #8F8B82; padding: 6px 0; width: 120px;">Customer Name:</td>
          <td style="font-weight: 600; color: #1A1A1A; padding: 6px 0;">${inquiry.name}</td>
        </tr>
        <tr>
          <td style="color: #8F8B82; padding: 6px 0;">Customer Email:</td>
          <td style="font-weight: 600; color: #1A1A1A; padding: 6px 0;">
            <a href="mailto:${inquiry.email}" style="color: #B8860B; text-decoration: none;">${inquiry.email}</a>
          </td>
        </tr>
        ${inquiry.phone ? `
        <tr>
          <td style="color: #8F8B82; padding: 6px 0;">Phone:</td>
          <td style="color: #1A1A1A; padding: 6px 0;">${inquiry.phone}</td>
        </tr>
        ` : ''}
        <tr>
          <td style="color: #8F8B82; padding: 6px 0;">Subject:</td>
          <td style="font-weight: 600; color: #1A1A1A; padding: 6px 0;">${inquiry.subject}</td>
        </tr>
        <tr>
          <td style="color: #8F8B82; padding: 6px 0;">Received At:</td>
          <td style="color: #1A1A1A; padding: 6px 0;">${new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi', dateStyle: 'medium', timeStyle: 'short' })}</td>
        </tr>
      </table>
    </div>

    <div style="background: #FFFFFF; border: 1px solid #E8E5DF; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
      <strong style="display: block; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #8F8B82; margin-bottom: 8px;">Customer Inquiry Message:</strong>
      <p style="margin: 0; font-size: 14px; line-height: 1.7; color: #1A1A1A; white-space: pre-line;">
        ${inquiry.message}
      </p>
    </div>

    <div style="text-align: center; margin-top: 24px;">
      <a href="mailto:${inquiry.email}?subject=Re: ${encodeURIComponent(inquiry.subject)} — Elvane Wear" style="display: inline-block; background-color: #1A1A1A; color: #FFFFFF; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-size: 13px; font-weight: 600;">
        Reply Directly to Client (${inquiry.email}) →
      </a>
    </div>
  `;

  return sendEmail({
    to: adminTargetEmail,
    replyTo: inquiry.email,
    subject: `[Customer Inquiry] ${inquiry.subject} — from ${inquiry.name}`,
    html: getLuxuryEmailWrapper(content),
  });
};

/**
 * 5. Email: Customer Inquiry Receipt Confirmation
 */
export const sendInquiryReceiptToCustomer = async (inquiry) => {
  const content = `
    <div style="text-align: center; margin-bottom: 24px;">
      <span style="display: inline-block; padding: 4px 14px; background: rgba(212, 167, 106, 0.15); color: #B8860B; border-radius: 999px; font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;">
        Concierge Inquiries
      </span>
      <h2 style="margin: 12px 0 6px; font-size: 24px; color: #1A1A1A;">Message Received, ${inquiry.name}!</h2>
      <p style="margin: 0; color: #6B6862; font-size: 14px; line-height: 1.6;">
        Thank you for contacting Elvane Wear. Our customer care atelier has logged your inquiry regarding <strong>"${inquiry.subject}"</strong>.
      </p>
    </div>

    <div style="background: #FAFAFA; border: 1px solid #E8E5DF; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
      <p style="margin: 0 0 6px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #8F8B82;">Summary of your message:</p>
      <p style="margin: 0; font-size: 13px; color: #333; line-height: 1.6; font-style: italic;">
        "${inquiry.message}"
      </p>
    </div>

    <p style="text-align: center; font-size: 13px; color: #8F8B82; margin: 0;">
      Our typical response time is within 12 business hours. You can also reach our direct concierge inbox at <a href="mailto:elvane.wears@gmail.com" style="color: #D4A76A; font-weight: 600; text-decoration: none;">elvane.wears@gmail.com</a>.
    </p>
  `;

  return sendEmail({
    to: inquiry.email,
    subject: `We have received your message: "${inquiry.subject}" — Elvane Wear`,
    html: getLuxuryEmailWrapper(content),
  });
};

export default sendEmail;
