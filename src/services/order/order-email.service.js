
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

const sendInvoiceEmail = async ({
  email,
  customerName,
  orderNumber,
  invoiceNumber,
  invoiceUrl,
}) => {
  if (!email) {
    throw new Error('Customer email address is required');
  }

  const result = await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject: `BIXZO Invoice - ${invoiceNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>Thank you for shopping with BIXZO!</h2>

        <p>Hello ${customerName || 'Customer'},</p>

        <p>Your order has been placed successfully.</p>

        <p><strong>Order Number:</strong> ${orderNumber}</p>
        <p><strong>Invoice Number:</strong> ${invoiceNumber}</p>

        <p>Your invoice is available using the link below:</p>

        <p>
          <a href="${invoiceUrl}"
             style="background: #590817; color: white; padding: 12px 20px;
             text-decoration: none; border-radius: 5px;">
             Download Invoice
          </a>
        </p>

        <p>You can also download your invoice from your BIXZO account.</p>

        <p>Thank you,<br/>BIXZO Team</p>
      </div>
    `,
  });

  return result;
};

module.exports = {
  sendInvoiceEmail,
};
