
import Setting from "../Models/settingModel.js";

// Get store settings
export const getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();

    // Create default settings if none exist
    if (!settings) {
      settings = await Setting.create({});
    }

    return res.status(200).json({
      success: true,
      settings,
    });
  } catch (error) {
    console.error("Get settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch settings",
    });
  }
};

// Update store settings
export const updateSettings = async (req, res) => {
  try {
    const {
      storeName,
      storeEmail,
      storePhone,
      storeAddress,
      socialLinks,
      shippingFee,
      freeShippingMinimum,
      taxPercentage,
      paymentMethods,
    } = req.body;

    const updates = {
      storeName,
      storeEmail,
      storePhone,
      storeAddress,
      socialLinks,
      shippingFee,
      freeShippingMinimum,
      taxPercentage,
      paymentMethods,
    };

    // Remove undefined values
    Object.keys(updates).forEach((key) => {
      if (updates[key] === undefined) {
        delete updates[key];
      }
    });

    // Validate numeric settings
    if (
      updates.shippingFee !== undefined &&
      (!Number.isFinite(Number(updates.shippingFee)) ||
        Number(updates.shippingFee) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid shipping fee",
      });
    }

    if (
      updates.freeShippingMinimum !== undefined &&
      (!Number.isFinite(Number(updates.freeShippingMinimum)) ||
        Number(updates.freeShippingMinimum) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid free shipping minimum",
      });
    }

    if (
      updates.taxPercentage !== undefined &&
      (!Number.isFinite(Number(updates.taxPercentage)) ||
        Number(updates.taxPercentage) < 0 ||
        Number(updates.taxPercentage) > 100)
    ) {
      return res.status(400).json({
        success: false,
        message: "Tax percentage must be between 0 and 100",
      });
    }

    const settings = await Setting.findOneAndUpdate(
      {},
      { $set: updates },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Settings updated successfully",
      settings,
    });
  } catch (error) {
    console.error("Update settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update settings",
    });
  }
};
