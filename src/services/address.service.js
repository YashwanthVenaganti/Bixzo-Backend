const { UserAddress } = require('../models');

const createAddress = async (userId, data) => {
  const transaction = await UserAddress.sequelize.transaction();

  try {
    if (data.is_default) {
      await UserAddress.update(
        { is_default: false },
        {
          where: { user_id: userId },
          transaction,
        }
      );
    }

    const existingCount = await UserAddress.count({
      where: { user_id: userId },
      transaction,
    });

    const address = await UserAddress.create(
      {
        ...data,
        user_id: userId,
        is_default: data.is_default || existingCount === 0,
      },
      { transaction }
    );

    await transaction.commit();

    return address;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const getAddresses = async (userId) => {
  return await UserAddress.findAll({
    where: {
      user_id: userId,
      is_active: true,
    },
    order: [
      ['is_default', 'DESC'],
      ['created_at', 'DESC'],
    ],
  });
};

const getAddressById = async (userId, addressId) => {
  const address = await UserAddress.findOne({
    where: {
      id: addressId,
      user_id: userId,
      is_active: true,
    },
  });

  if (!address) {
    const error = new Error('Address not found');
    error.statusCode = 404;
    throw error;
  }

  return address;
};

const updateAddress = async (userId, addressId, data) => {
  const transaction = await UserAddress.sequelize.transaction();

  try {
    const address = await UserAddress.findOne({
      where: {
        id: addressId,
        user_id: userId,
        is_active: true,
      },
      transaction,
    });

    if (!address) {
      const error = new Error('Address not found');
      error.statusCode = 404;
      throw error;
    }

    if (data.is_default === true) {
      await UserAddress.update(
        { is_default: false },
        {
          where: { user_id: userId },
          transaction,
        }
      );
    }

    await address.update(data, { transaction });

    await transaction.commit();

    return address;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const setDefaultAddress = async (userId, addressId) => {
  const transaction = await UserAddress.sequelize.transaction();

  try {
    const address = await UserAddress.findOne({
      where: {
        id: addressId,
        user_id: userId,
        is_active: true,
      },
      transaction,
    });

    if (!address) {
      const error = new Error('Address not found');
      error.statusCode = 404;
      throw error;
    }

    await UserAddress.update(
      { is_default: false },
      {
        where: { user_id: userId },
        transaction,
      }
    );

    await address.update(
      { is_default: true },
      { transaction }
    );

    await transaction.commit();

    return address;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const deleteAddress = async (userId, addressId) => {
  const transaction = await UserAddress.sequelize.transaction();

  try {
    const address = await UserAddress.findOne({
      where: {
        id: addressId,
        user_id: userId,
        is_active: true,
      },
      transaction,
    });

    if (!address) {
      const error = new Error('Address not found');
      error.statusCode = 404;
      throw error;
    }

    const wasDefault = address.is_default;

    await address.destroy({ transaction });

    if (wasDefault) {
      const nextAddress = await UserAddress.findOne({
        where: { user_id: userId, is_active: true },
        order: [['created_at', 'DESC']],
        transaction,
      });

      if (nextAddress) {
        await nextAddress.update(
          { is_default: true },
          { transaction }
        );
      }
    }

    await transaction.commit();

    return {
      message: 'Address deleted successfully',
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

module.exports = {
  createAddress,
  getAddresses,
  getAddressById,
  updateAddress,
  setDefaultAddress,
  deleteAddress,
};
