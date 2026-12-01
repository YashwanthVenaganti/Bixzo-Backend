const nodemailer = require('nodemailer');
const { Op } = require('sequelize');
const {
  User,
  NewsletterTemplate,
  NewsletterSubscriber,
} = require('../models');

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const createTransporter = () => {
  if (
    !process.env.SMTP_HOST ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASSWORD
  ) {
    throw createHttpError('Email SMTP configuration is missing.', 500);
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
};

const applyTemplateVariables = (content, recipient) => {
  if (!content) {
    return content;
  }

  const fullName = [recipient.first_name, recipient.last_name]
    .filter(Boolean)
    .join(' ')
    .trim();

  return content
    .replace(/\{\{\s*email\s*\}\}/gi, recipient.email || '')
    .replace(/\{\{\s*user_id\s*\}\}/gi, recipient.id || '')
    .replace(/\{\{\s*subscriber_id\s*\}\}/gi, recipient.id || '')
    .replace(/\{\{\s*first_name\s*\}\}/gi, recipient.first_name || '')
    .replace(/\{\{\s*last_name\s*\}\}/gi, recipient.last_name || '')
    .replace(/\{\{\s*name\s*\}\}/gi, fullName);
};

const getLoggedInUsers = async ({
  account_type,
  search,
  page = 1,
  limit = 20,
} = {}) => {
  const pageNumber = Math.max(Number(page) || 1, 1);
  const pageSize = Math.min(Math.max(Number(limit) || 20, 1), 100);

  const where = {
    status: 'ACTIVE',
    last_login_at: { [Op.ne]: null },
  };

  if (account_type) {
    where.account_type = account_type;
  }

  if (search) {
    where[Op.or] = [
      { email: { [Op.iLike]: `%${search}%` } },
      { first_name: { [Op.iLike]: `%${search}%` } },
      { last_name: { [Op.iLike]: `%${search}%` } },
    ];
  }

  return User.findAndCountAll({
    where,
    attributes: [
      'id',
      'first_name',
      'last_name',
      'email',
      'account_type',
      'last_login_at',
    ],
    order: [['last_login_at', 'DESC']],
    limit: pageSize,
    offset: (pageNumber - 1) * pageSize,
  });
};

const resolveEmailContent = async ({
  template_id,
  subject,
  html_content,
  text_content,
}) => {
  if (!template_id) {
    return {
      template: null,
      subject,
      html_content,
      text_content: text_content || undefined,
    };
  }

  const template = await NewsletterTemplate.findByPk(template_id);
  if (!template) {
    throw createHttpError('Newsletter template not found.', 404);
  }

  return {
    template,
    subject: subject || template.subject,
    html_content: html_content || template.html_content,
    text_content:
      text_content !== undefined ? text_content : template.text_content,
  };
};

const resolveRecipients = async ({
  user_ids,
  account_type,
  include_subscribers = false,
  exclude_unsubscribed = true,
  test_email,
}) => {
  if (test_email) {
    return [
      {
        id: '',
        email: test_email.toLowerCase().trim(),
        first_name: '',
        last_name: '',
      },
    ];
  }

  const userWhere = {
    status: 'ACTIVE',
    last_login_at: { [Op.ne]: null },
  };

  if (Array.isArray(user_ids) && user_ids.length > 0) {
    userWhere.id = { [Op.in]: user_ids };
  }

  if (account_type) {
    userWhere.account_type = account_type;
  }

  const loggedInUsers = await User.findAll({
    where: userWhere,
    attributes: ['id', 'email', 'first_name', 'last_name'],
  });

  const unsubscribedEmails = new Set();
  if (exclude_unsubscribed) {
    const unsubscribedRows = await NewsletterSubscriber.findAll({
      where: { status: 'UNSUBSCRIBED' },
      attributes: ['email'],
    });
    for (const row of unsubscribedRows) {
      if (row.email) {
        unsubscribedEmails.add(row.email.toLowerCase().trim());
      }
    }
  }

  const recipientMap = new Map();

  for (const user of loggedInUsers) {
    if (!user.email) continue;
    const normalizedEmail = user.email.toLowerCase().trim();
    if (exclude_unsubscribed && unsubscribedEmails.has(normalizedEmail)) {
      continue;
    }
    if (!recipientMap.has(normalizedEmail)) {
      recipientMap.set(normalizedEmail, {
        id: user.id,
        email: normalizedEmail,
        first_name: user.first_name || '',
        last_name: user.last_name || '',
      });
    }
  }

  if (include_subscribers) {
    const subscribers = await NewsletterSubscriber.findAll({
      where: { status: 'SUBSCRIBED' },
      attributes: ['id', 'email'],
    });

    for (const sub of subscribers) {
      if (!sub.email) continue;
      const normalizedEmail = sub.email.toLowerCase().trim();
      if (!recipientMap.has(normalizedEmail)) {
        recipientMap.set(normalizedEmail, {
          id: sub.id,
          email: normalizedEmail,
          first_name: '',
          last_name: '',
        });
      }
    }
  }

  const recipients = Array.from(recipientMap.values());

  if (recipients.length === 0) {
    throw createHttpError('No eligible logged-in recipients found.', 400);
  }

  return recipients;
};

const sendNewsletterToLoggedInUsers = async (payload) => {
  const transporter = createTransporter();
  const { template, subject, html_content, text_content } =
    await resolveEmailContent(payload);
  const recipients = await resolveRecipients(payload);
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER;

  const batchSize = 10;
  let sentCount = 0;
  const failedRecipients = [];

  for (let i = 0; i < recipients.length; i += batchSize) {
    const batch = recipients.slice(i, i + batchSize);
    const results = await Promise.allSettled(
      batch.map((recipient) =>
        transporter.sendMail({
          from: fromAddress,
          to: recipient.email,
          subject: applyTemplateVariables(subject, recipient),
          html: applyTemplateVariables(html_content, recipient),
          ...(text_content
            ? { text: applyTemplateVariables(text_content, recipient) }
            : {}),
        })
      )
    );

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        sentCount += 1;
      } else {
        failedRecipients.push({
          email: batch[index].email,
          error: result.reason?.message || 'Failed to send email',
        });
      }
    });
  }

  if (template && !payload.test_email && sentCount > 0) {
    await template.update({ last_sent_at: new Date() });
  }

  return {
    template_id: template ? template.id : null,
    subject,
    is_test: Boolean(payload.test_email),
    include_subscribers: Boolean(payload.include_subscribers),
    total_recipients: recipients.length,
    sent_count: sentCount,
    failed_count: failedRecipients.length,
    failed_recipients: failedRecipients,
  };
};

module.exports = {
  getLoggedInUsers,
  sendNewsletterToLoggedInUsers,
};
