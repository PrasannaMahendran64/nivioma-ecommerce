
import mongoose from "mongoose";
import crypto from "crypto";
import Razorpay from "razorpay";

import "dotenv/config";

import Cart from "../Models/cartModel.js";
import Product from "../Models/productModel.js";
import Order from "../Models/orderModel.js";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const validateAddress = (address) => {
  const requiredFields = [
    "fullName",
    "phone",
    "address",
    "city",
    "state",
    "postalCode",
  ];

  return requiredFields.every(
    (field) =>
      typeof address?.[field] === "string" &&
      address[field].trim().length > 0
  );
};

// CREATE CHECKOUT (COD OR ONLINE)
export const createCheckout = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { shippingAddress, paymentMethod } = req.body;

    if (!validateAddress(shippingAddress)) {
      return res.status(400).json({
        success: false,
        message: "Please complete your shipping address",
      });
    }

    if (!["cod", "online"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    if (!/^\d{10}$/.test(shippingAddress.phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit phone number",
      });
    }

    if (!/^\d{6}$/.test(shippingAddress.postalCode)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 6-digit postal code",
      });
    }

    let responseOrder;
    let razorpayOrder;

    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ user: req.user.id })
        .populate("items.product")
        .session(session);

      if (!cart || !cart.items.length) {
        throw new Error("Your cart is empty");
      }

      let subtotal = 0;
      const orderItems = [];

      for (const item of cart.items) {
        const product = item.product;

        if (!product || !product.isActive) {
          throw new Error("A product in your cart is unavailable");
        }

        if (product.stock < item.quantity) {
          throw new Error(`${product.name} is out of stock`);
        }

        const price = product.price;
        subtotal += price * item.quantity;

        orderItems.push({
  product: product._id,
  name: product.name,
  image: product.images?.[0] || "",
  price,
  quantity: item.quantity,
});
      }

      const shippingFee = 0;
      const totalPrice = subtotal + shippingFee;

      // Reserve/decrement stock
      for (const item of cart.items) {
        const result = await Product.updateOne(
          {
            _id: item.product._id,
            stock: { $gte: item.quantity },
            isActive: true,
          },
          {
            $inc: { stock: -item.quantity },
          },
          { session }
        );

        if (result.modifiedCount !== 1) {
          throw new Error(
            `${item.product.name} stock is no longer available`
          );
        }
      }

      const [order] = await Order.create(
        [
          {
            user: req.user.id,
            orderItems,
            shippingAddress,
            subtotal,
            shippingFee,
            totalPrice,
            paymentMethod,
            paymentStatus: "pending",
            orderStatus: "confirmed",
          },
        ],
        { session }
      );

      // Create Razorpay order for online payment
      if (paymentMethod === "online") {
        razorpayOrder = await razorpay.orders.create({
          amount: Math.round(totalPrice * 100),
          currency: "INR",
          receipt: order._id.toString(),
        });

        order.razorpayOrderId = razorpayOrder.id;
        await order.save({ session });
      }

      // Clear cart
      cart.items = [];
      await cart.save({ session });

      responseOrder = order;
    });

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      orderId: responseOrder._id,
      order: responseOrder,
      ...(razorpayOrder && {
        razorpayOrder: {
          id: razorpayOrder.id,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
        },
      }),
    });
  } catch (error) {
    console.error("Checkout error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to create order",
    });
  } finally {
    await session.endSession();
  }
};

// VERIFY RAZORPAY PAYMENT
export const verifyPayment = async (req, res) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !orderId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing payment verification details",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: req.user.id,
      paymentMethod: "online",
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Idempotent handling of an already verified order
    if (order.paymentStatus === "paid") {
      return res.json({
        success: true,
        message: "Payment already verified",
        orderId: order._id,
      });
    }

    if (order.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({
        success: false,
        message: "Invalid Razorpay order ID",
      });
    }

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const signaturesMatch =
      generatedSignature.length === razorpay_signature.length &&
      crypto.timingSafeEqual(
        Buffer.from(generatedSignature),
        Buffer.from(razorpay_signature)
      );

    if (!signaturesMatch) {
      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed",
      });
    }

    order.razorpayPaymentId = razorpay_payment_id;
    order.paymentStatus = "paid";
    order.paidAt = new Date();

    await order.save();

    return res.json({
      success: true,
      message: "Payment verified successfully",
      orderId: order._id,
    });
  } catch (error) {
    console.error("Payment verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify payment",
    });
  }
};

// MY ORDERS
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// SINGLE ORDER
export const getMyOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.orderId,
      user: req.user.id,
    }).populate("orderItems.product");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.json({
      success: true,
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CANCEL ORDER
export const cancelOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    let cancelledOrder;

    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: req.params.orderId,
        user: req.user.id,
      }).session(session);

      if (!order) {
        throw new Error("Order not found");
      }

      if (
        !["pending", "confirmed"].includes(order.orderStatus) ||
        order.paymentStatus === "paid"
      ) {
        throw new Error("This order cannot be cancelled");
      }

      // Restore stock
      for (const item of order.orderItems) {
        await Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity } },
          { session }
        );
      }

      order.orderStatus = "cancelled";

      // COD has not been paid; online failed/unpaid orders remain unpaid.
      await order.save({ session });

      cancelledOrder = order;
    });

    return res.json({
      success: true,
      message: "Order cancelled successfully",
      order: cancelledOrder,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  } finally {
    await session.endSession();
  }
};


// ==========================================
// ADMIN: GET ALL ORDERS
// ==========================================
export const getAllOrdersAdmin = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "userName email mobilenumber")
      .populate("orderItems.product", "name images")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get all orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders",
    });
  }
};

// ==========================================
// ADMIN: GET SINGLE ORDER
// ==========================================
export const getOrderByIdAdmin = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findById(orderId)
      .populate("user", "userName email mobilenumber")
      .populate("orderItems.product", "name images");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get order details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order details",
    });
  }
};

// ==========================================
// ADMIN: UPDATE ORDER STATUS
// ==========================================
export const updateOrderStatusAdmin = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { orderStatus } = req.body;

    const allowedStatuses = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
    ];

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.orderStatus === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled orders cannot be updated",
      });
    }

    order.orderStatus = orderStatus;
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    console.error("Update order status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update order status",
    });
  }
};

// ==========================================
// ADMIN: UPDATE PAYMENT STATUS
// ==========================================
export const updatePaymentStatusAdmin = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { paymentStatus } = req.body;

    const allowedStatuses = ["pending", "paid", "failed"];

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    if (!allowedStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Do not accidentally reverse a completed payment.
    if (order.paymentStatus === "paid" && paymentStatus !== "paid") {
      return res.status(400).json({
        success: false,
        message: "A paid order cannot be changed to another payment status",
      });
    }

    order.paymentStatus = paymentStatus;
    order.paidAt =
      paymentStatus === "paid" ? order.paidAt || new Date() : null;

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Payment status updated successfully",
      order,
    });
  } catch (error) {
    console.error("Update payment status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update payment status",
    });
  }
};
