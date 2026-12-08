
import Order from "../Models/orderModel.js";
import Product from "../Models/productModel.js";
import User from "../Models/authModel.js";

// GET DASHBOARD OVERVIEW
export const getDashboardStats = async (req, res) => {
  try {
    const [
      revenueResult,
      totalOrders,
      totalCustomers,
      totalProducts,
      pendingOrders,
      deliveredOrders,
      lowStockProducts,
    ] = await Promise.all([

      // Total paid revenue
      Order.aggregate([
        {
          $match: {
            paymentStatus: "paid",
            orderStatus: { $ne: "cancelled" },
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$totalPrice" },
          },
        },
      ]),

      // Total orders excluding cancelled
      Order.countDocuments({
        orderStatus: { $ne: "cancelled" },
      }),

      // Active customers
      User.countDocuments({
        isActive: true,
        isAdmin: false,
      }),

      // Active products
      Product.countDocuments({
        isActive: true,
      }),

      // Pending orders
      Order.countDocuments({
        orderStatus: "pending",
      }),

      // Delivered orders
      Order.countDocuments({
        orderStatus: "delivered",
      }),

      // Low stock products
      Product.countDocuments({
        isActive: true,
        stock: { $lte: 10 },
      }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalRevenue: revenueResult[0]?.totalRevenue || 0,
        totalOrders,
        totalCustomers,
        totalProducts,
        pendingOrders,
        deliveredOrders,
        lowStockProducts,
      },
    });

  } catch (error) {
    console.error("Dashboard stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
};


// GET SALES ANALYTICS
export const getSalesAnalytics = async (req, res) => {
  try {
    const period = req.query.period || "7d";

    const now = new Date();
    let startDate = new Date(now);
    let dateFormat = "%Y-%m-%d";

    if (period === "7d") {
      startDate.setDate(now.getDate() - 6);
    } else if (period === "30d") {
      startDate.setDate(now.getDate() - 29);
    } else if (period === "12m") {
      startDate.setMonth(now.getMonth() - 11);
      startDate.setDate(1);
      dateFormat = "%Y-%m";
    } else {
      return res.status(400).json({
        success: false,
        message: "Invalid period. Use 7d, 30d or 12m",
      });
    }

    const sales = await Order.aggregate([
      {
        $match: {
          paymentStatus: "paid",
          orderStatus: { $ne: "cancelled" },
          createdAt: {
            $gte: startDate,
            $lte: now,
          },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: dateFormat,
              date: "$createdAt",
            },
          },
          revenue: {
            $sum: "$totalPrice",
          },
          orders: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      period,
      sales,
    });

  } catch (error) {
    console.error("Sales analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch sales analytics",
    });
  }
};


// GET RECENT ORDERS
export const getRecentOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      orderStatus: { $ne: "cancelled" },
    })
      .populate("user", "userName email")
      .sort({ createdAt: -1 })
      .limit(5)
      .select(
        "user orderItems totalPrice paymentStatus orderStatus createdAt"
      )
      .lean();

    return res.status(200).json({
      success: true,
      orders,
    });

  } catch (error) {
    console.error("Recent orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch recent orders",
    });
  }
};


// GET TOP SELLING PRODUCTS
export const getTopSellingProducts = async (req, res) => {
  try {
    const products = await Order.aggregate([
      {
        $match: {
          orderStatus: { $ne: "cancelled" },
        },
      },
      {
        $unwind: "$orderItems",
      },
      {
        $group: {
          _id: "$orderItems.product",
          name: { $first: "$orderItems.name" },
          image: { $first: "$orderItems.image" },
          totalSold: {
            $sum: "$orderItems.quantity",
          },
          totalSales: {
            $sum: {
              $multiply: [
                "$orderItems.price",
                "$orderItems.quantity",
              ],
            },
          },
        },
      },
      {
        $sort: {
          totalSold: -1,
        },
      },
      {
        $limit: 5,
      },
    ]);

    return res.status(200).json({
      success: true,
      products,
    });

  } catch (error) {
    console.error("Top products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch top selling products",
    });
  }
};


// GET LOW STOCK PRODUCTS
export const getLowStockProducts = async (req, res) => {
  try {
    const products = await Product.find({
      isActive: true,
      stock: { $lte: 10 },
    })
      .select("name sku stock price images")
      .sort({ stock: 1 })
      .limit(10)
      .lean();

    return res.status(200).json({
      success: true,
      products,
    });

  } catch (error) {
    console.error("Low stock error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch low stock products",
    });
  }
};
