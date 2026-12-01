const nodemailer = require('nodemailer');
const { Op } = require('sequelize');
const {
  NewsletterTemplate,
  NewsletterSubscriber,
  User,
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

const applyTemplateVariables = (content, subscriber) => {
  if (!content) {
    return content;
  }

  const fullName = [subscriber.first_name, subscriber.last_name]
    .filter(Boolean)
    .join(' ')
    .trim();

  return content
    .replace(/\{\{\s*email\s*\}\}/gi, subscriber.email || '')
    .replace(/\{\{\s*subscriber_id\s*\}\}/gi, subscriber.id || '')
    .replace(/\{\{\s*first_name\s*\}\}/gi, subscriber.first_name || '')
    .replace(/\{\{\s*last_name\s*\}\}/gi, subscriber.last_name || '')
    .replace(/\{\{\s*name\s*\}\}/gi, fullName);
};

const createTemplate = async (data, userId = null) => {
  return NewsletterTemplate.create({
    ...data,
    created_by: userId,
  });
};

const getAllTemplates = async ({
  status,
  search,
  page = 1,
  limit = 20,
}) => {
  const where = {};

  if (status) {
    where.status = status;
  }

  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { subject: { [Op.iLike]: `%${search}%` } },
    ];
  }

  return NewsletterTemplate.findAndCountAll({
    where,
    order: [['created_at', 'DESC']],
    limit: Number(limit),
    offset: (Number(page) - 1) * Number(limit),
  });
};

const getTemplateById = async (id) => {
  const template = await NewsletterTemplate.findByPk(id);

  if (!template) {
    throw createHttpError('Newsletter template not found.', 404);
  }

  return template;
};

const updateTemplate = async (id, data) => {
  const template = await getTemplateById(id);
  await template.update(data);
  return template;
};

const deleteTemplate = async (id) => {
  const template = await getTemplateById(id);
  await template.destroy();
  return template;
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

  const template = await getTemplateById(template_id);

  return {
    template,
    subject: subject || template.subject,
    html_content: html_content || template.html_content,
    text_content:
      text_content !== undefined ? text_content : template.text_content,
  };
};

const resolveRecipients = async ({ subscriber_ids, test_email }) => {
  if (test_email) {
    return [{ id: '', email: test_email.toLowerCase().trim() }];
  }

  const hasIds = Array.isArray(subscriber_ids) && subscriber_ids.length > 0;

  const subscriberWhere = { status: 'SUBSCRIBED' };
  if (hasIds) {
    subscriberWhere.id = { [Op.in]: subscriber_ids };
  }

  const subscribers = await NewsletterSubscriber.findAll({
    where: subscriberWhere,
    attributes: ['id', 'email'],
  });

  const userWhere = { status: 'ACTIVE' };
  if (hasIds) {
    userWhere.id = { [Op.in]: subscriber_ids };
  }

  const registeredUsers = await User.findAll({
    where: userWhere,
    attributes: ['id', 'email', 'first_name', 'last_name'],
  });

  const unsubscribedRows = await NewsletterSubscriber.findAll({
    where: { status: 'UNSUBSCRIBED' },
    attributes: ['email'],
  });
  const unsubscribedEmails = new Set(
    unsubscribedRows
      .map((row) => row.email?.toLowerCase().trim())
      .filter(Boolean)
  );

  const recipientMap = new Map();

  for (const sub of subscribers) {
    if (!sub.email) continue;
    const email = sub.email.toLowerCase().trim();
    if (!recipientMap.has(email)) {
      recipientMap.set(email, {
        id: sub.id,
        email,
        first_name: '',
        last_name: '',
      });
    }
  }

  for (const user of registeredUsers) {
    if (!user.email) continue;
    const email = user.email.toLowerCase().trim();
    if (unsubscribedEmails.has(email)) continue;
    if (!recipientMap.has(email)) {
      recipientMap.set(email, {
        id: user.id,
        email,
        first_name: user.first_name || '',
        last_name: user.last_name || '',
      });
    }
  }

  const recipients = Array.from(recipientMap.values());

  if (recipients.length === 0) {
    throw createHttpError('No active newsletter recipients found.', 400);
  }

  return recipients;
};

const sendNewsletter = async (payload) => {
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
      batch.map((subscriber) =>
        transporter.sendMail({
          from: fromAddress,
          to: subscriber.email,
          subject: applyTemplateVariables(subject, subscriber),
          html: applyTemplateVariables(html_content, subscriber),
          ...(text_content
            ? { text: applyTemplateVariables(text_content, subscriber) }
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
    total_recipients: recipients.length,
    sent_count: sentCount,
    failed_count: failedRecipients.length,
    failed_recipients: failedRecipients,
  };
};

module.exports = {
  createTemplate,
  getAllTemplates,
  getTemplateById,
  updateTemplate,
  deleteTemplate,
  sendNewsletter,
};
