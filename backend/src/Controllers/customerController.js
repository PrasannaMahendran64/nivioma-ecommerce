
import mongoose from "mongoose";

import UserModel from "../Models/authModel.js";
import Order from "../Models/orderModel.js";

// GET ALL CUSTOMERS
export const getAllCustomers = async (req, res) => {
  try {
    const {
      search = "",
      status = "all",
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {
      isAdmin: false,
    };

    // Search by name, email or mobile number
    if (search.trim()) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { userName: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
        { mobilenumber: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    // Filter active/inactive customers
    if (status === "active") {
      filter.isActive = true;
    } else if (status === "inactive") {
      filter.isActive = false;
    }

    const currentPage = Math.max(Number(page) || 1, 1);
    const perPage = Math.min(Math.max(Number(limit) || 10, 1), 100);

    const totalCustomers = await UserModel.countDocuments(filter);

    const customers = await UserModel.find(filter)
      .select("-password -googleId")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * perPage)
      .limit(perPage)
      .lean();

    res.status(200).json({
      success: true,
      customers,
      pagination: {
        totalCustomers,
        currentPage,
        totalPages: Math.ceil(totalCustomers / perPage),
        limit: perPage,
      },
    });
  } catch (error) {
    console.error("Get customers error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch customers",
    });
  }
};

// GET CUSTOMER DETAILS AND ORDER HISTORY
export const getCustomerById = async (req, res) => {
  try {
    const { customerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    const customer = await UserModel.findOne({
      _id: customerId,
      isAdmin: false,
    }).select("-password -googleId");

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    const orders = await Order.find({ user: customerId })
      .populate("orderItems.product", "name images")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      customer,
      orders,
      totalOrders: orders.length,
    });
  } catch (error) {
    console.error("Get customer details error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch customer details",
    });
  }
};

// ACTIVATE / DEACTIVATE CUSTOMER
export const updateCustomerStatus = async (req, res) => {
  try {
    const { customerId } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid account status",
      });
    }

    const customer = await UserModel.findOne({
      _id: customerId,
      isAdmin: false,
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    customer.isActive = isActive;
    await customer.save();

    res.status(200).json({
      success: true,
      message: isActive
        ? "Customer account activated successfully"
        : "Customer account deactivated successfully",
      customer: {
        _id: customer._id,
        userName: customer.userName,
        email: customer.email,
        isActive: customer.isActive,
      },
    });
  } catch (error) {
    console.error("Update customer status error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update customer status",
    });
  }
};
