const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');

const {
  User,
  PasswordResetToken,
  RefreshToken,
  UserSession,
} = require('../models');

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

const generateOTP = () =>
  crypto.randomInt(100000, 1000000).toString();

const sendResetOTPEmail = async (email, otp) => {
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
    subject: 'BIXZO Password Reset OTP',
    text: `Your BIXZO password reset OTP is ${otp}. This OTP expires in 15 minutes.`,
    html: `
      <h2>Password Reset OTP</h2>
      <p>Use the OTP below to reset your BIXZO password:</p>
      <h1>${otp}</h1>
      <p>This OTP expires in 15 minutes.</p>
    `,
  });
};

const forgotPassword = async (email) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({
    where: { email: normalizedEmail },
  });

if (!user) {
    return {
      message: 'If the account exists, a password reset OTP has been sent.',
    };
  }

  const otp = generateOTP();

  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  const transaction = await User.sequelize.transaction();

  let resetRecord;

  try {
    await PasswordResetToken.destroy({
      where: {
        user_id: user.id,
      },
      transaction,
    });

    resetRecord = await PasswordResetToken.create(
      {
        user_id: user.id,
        token_hash: hashToken(`${user.id}:${otp}`),
        expires_at: expiresAt,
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
    await sendResetOTPEmail(user.email, otp);
  } catch (error) {
    await resetRecord.update({
      is_used: true,
      used_at: new Date(),
    });
    throw error;
  }

  return {
    message: 'If the account exists, a password reset OTP has been sent.',
  };
};

const resetPassword = async (email, otp, newPassword) => {
  const normalizedEmail = email.trim().toLowerCase();

  const transaction = await User.sequelize.transaction();

  try {
    const user = await User.findOne({
      where: { email: normalizedEmail },
      transaction,
    });

    if (!user) {
      const error = new Error('Invalid or expired OTP');
      error.statusCode = 400;
      throw error;
    }

    const tokenHash = hashToken(`${user.id}:${otp.trim()}`);

    const resetRecord = await PasswordResetToken.findOne({
      where: {
        user_id: user.id,
        token_hash: tokenHash,
        is_used: false,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!resetRecord || resetRecord.expires_at <= new Date()) {
      const error = new Error('Invalid or expired OTP');
      error.statusCode = 400;
      throw error;
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await user.update(
      { password_hash: passwordHash },
      { transaction }
    );

    await resetRecord.update(
      {
        is_used: true,
        used_at: new Date(),
      },
      { transaction }
    );

await RefreshToken.update(
      { revoked_at: new Date() },
      {
        where: {
          user_id: user.id,
          revoked_at: null,
        },
        transaction,
      }
    );

    await UserSession.update(
      {
        is_active: false,
        revoked_at: new Date(),
      },
      {
        where: {
          user_id: user.id,
          is_active: true,
        },
        transaction,
      }
    );

    await transaction.commit();

    return {
      message: 'Password reset successfully. Please log in again.',
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const changePassword = async (
  userId,
  currentPassword,
  newPassword
) => {
  const transaction = await User.sequelize.transaction();

  try {
    const user = await User.findByPk(userId, { transaction });

    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password_hash
    );

    if (!passwordMatches) {
      const error = new Error('Current password is incorrect');
      error.statusCode = 400;
      throw error;
    }

    if (currentPassword === newPassword) {
      const error = new Error(
        'New password must be different from current password'
      );
      error.statusCode = 400;
      throw error;
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await user.update(
      { password_hash: passwordHash },
      { transaction }
    );

    await RefreshToken.update(
      { revoked_at: new Date() },
      {
        where: {
          user_id: userId,
          revoked_at: null,
        },
        transaction,
      }
    );

    await UserSession.update(
      {
        is_active: false,
        revoked_at: new Date(),
      },
      {
        where: {
          user_id: userId,
          is_active: true,
        },
        transaction,
      }
    );

    await transaction.commit();

    return {
      message: 'Password changed successfully. Please log in again.',
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

module.exports = {
  forgotPassword,
  resetPassword,
  changePassword,
};
