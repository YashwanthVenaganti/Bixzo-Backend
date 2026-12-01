const crypto = require('crypto');
const nodemailer = require('nodemailer');
const twilio = require('twilio');

const {
  User,
  UserVerification,
} = require('../models');

const hashCode = (code) =>
  crypto.createHash('sha256').update(code).digest('hex');

const generateOTP = () =>
  crypto.randomInt(100000, 1000000).toString();

const sendEmailOTP = async (email, code) => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER ||
      !process.env.SMTP_PASSWORD) {
    throw new Error('Email SMTP configuration is missing');
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject: 'BIXZO Email Verification',
    text: `Your BIXZO verification code is ${code}. It expires in 5 minutes.`,
    html: `<p>Your BIXZO verification code is:</p>
           <h2>${code}</h2>
           <p>This code expires in 5 minutes.</p>`,
  });
};

const sendPhoneOTP = async (phone, code) => {
  if (
    !process.env.TWILIO_ACCOUNT_SID ||
    !process.env.TWILIO_AUTH_TOKEN ||
    !process.env.TWILIO_PHONE_NUMBER
  ) {
    throw new Error('Twilio configuration is missing');
  }

  const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );

  await client.messages.create({
    body: `Your BIXZO verification code is ${code}. It expires in 5 minutes.`,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: phone,
  });
};

const createVerification = async (userId, type) => {
  if (!['EMAIL', 'PHONE'].includes(type)) {
    const error = new Error('Invalid verification type');
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findByPk(userId);

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  const destination = type === 'EMAIL' ? user.email : user.phone;

  if (!destination) {
    const error = new Error(`User does not have a ${type.toLowerCase()} address`);
    error.statusCode = 400;
    throw error;
  }

  const code = generateOTP();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  const transaction = await User.sequelize.transaction();

  let verification;

  try {
    await UserVerification.update(
      { is_used: true },
      {
        where: {
          user_id: userId,
          verification_type: type,
          is_used: false,
        },
        transaction,
      }
    );

    verification = await UserVerification.create(
      {
        user_id: userId,
        verification_type: type,
        code_hash: hashCode(code),
        expires_at: expiresAt,
        attempts: 0,
        is_used: false,
      },
      { transaction }
    );

    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    throw error;
  }

  try {
    if (type === 'EMAIL') {
      await sendEmailOTP(destination, code);
    } else {
      await sendPhoneOTP(destination, code);
    }
  } catch (error) {
    await verification.update({ is_used: true });
    throw error;
  }

  return {
    message: `${type} verification code sent successfully`,
    expiresIn: 300,
  };
};

const verifyOTP = async (userId, type, code) => {
  const verification = await UserVerification.findOne({
    where: {
      user_id: userId,
      verification_type: type,
      is_used: false,
    },
    order: [['created_at', 'DESC']],
  });

  if (!verification) {
    const error = new Error('No active verification code found');
    error.statusCode = 400;
    throw error;
  }

  if (verification.expires_at <= new Date()) {
    await verification.update({ is_used: true });

    const error = new Error('Verification code has expired');
    error.statusCode = 400;
    throw error;
  }

  if (verification.attempts >= 5) {
    await verification.update({ is_used: true });

    const error = new Error('Maximum verification attempts exceeded');
    error.statusCode = 429;
    throw error;
  }

  if (verification.code_hash !== hashCode(code)) {
    await verification.increment('attempts');

    const error = new Error('Invalid verification code');
    error.statusCode = 400;
    throw error;
  }

  const transaction = await User.sequelize.transaction();

  try {
    await verification.update(
      {
        verified_at: new Date(),
        is_used: true,
      },
      { transaction }
    );

    const user = await User.findByPk(userId, { transaction });

    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const verifiedAt = new Date();

    if (type === 'EMAIL') {
      await user.update(
        { email_verified_at: verifiedAt },
        { transaction }
      );
    } else {
      await user.update(
        { phone_verified_at: verifiedAt },
        { transaction }
      );
    }

    const emailVerified =
      type === 'EMAIL' || Boolean(user.email_verified_at);

    const phoneVerified =
      !user.phone || type === 'PHONE' || Boolean(user.phone_verified_at);

    if (emailVerified && phoneVerified && user.status === 'PENDING') {
      await user.update(
        { status: 'ACTIVE' },
        { transaction }
      );
    }

    await transaction.commit();

    return {
      message: `${type} verified successfully`,
      accountStatus:
        emailVerified && phoneVerified ? 'ACTIVE' : user.status,
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

module.exports = {
  createVerification,
  verifyOTP,
};
