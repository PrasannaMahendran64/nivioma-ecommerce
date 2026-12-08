
import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    storeName: {
      type: String,
      default: "Nivioma",
    },

    storeEmail: {
      type: String,
      default: "",
    },

    storePhone: {
      type: String,
      default: "",
    },

    storeAddress: {
      type: String,
      default: "",
    },

    logo: {
      type: String,
      default: "",
    },

    favicon: {
      type: String,
      default: "",
    },

    socialLinks: {
      instagram: { type: String, default: "" },
      facebook: { type: String, default: "" },
      youtube: { type: String, default: "" },
      pinterest: { type: String, default: "" },
    },

    shippingFee: {
      type: Number,
      default: 0,
      min: 0,
    },

    freeShippingMinimum: {
      type: Number,
      default: 0,
      min: 0,
    },

    taxPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    paymentMethods: {
      cod: { type: Boolean, default: true },
      online: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }
);

const Setting = mongoose.model("Setting", settingSchema);

export default Setting;
