
import Wishlist from "../Models/wishlistModel.js";
import Product from "../Models/productModel.js";

export const getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({
      user: req.user.id,
    }).populate("products");

    res.status(200).json({
      success: true,
      products: wishlist?.products || [],
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addWishlistProduct = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        message: "Product ID is required",
      });
    }

    const product = await Product.findById(productId);

    if (!product || product.isActive === false) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    let wishlist = await Wishlist.findOne({
      user: req.user.id,
    });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: req.user.id,
        products: [productId],
      });
    } else {
      const exists = wishlist.products.some(
        (id) => id.toString() === productId
      );

      if (!exists) {
        wishlist.products.push(productId);
        await wishlist.save();
      }
    }

    wishlist = await Wishlist.findById(wishlist._id).populate("products");

    res.status(200).json({
      success: true,
      message: "Product added to wishlist",
      products: wishlist.products,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const removeWishlistProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({
      user: req.user.id,
    });

    if (!wishlist) {
      return res.status(404).json({
        message: "Wishlist not found",
      });
    }

    wishlist.products = wishlist.products.filter(
      (id) => id.toString() !== productId
    );

    await wishlist.save();

    const updated = await Wishlist.findById(wishlist._id).populate("products");

    res.status(200).json({
      success: true,
      message: "Product removed from wishlist",
      products: updated.products,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const clearWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({
      user: req.user.id,
    });

    if (!wishlist) {
      return res.status(200).json({
        success: true,
        products: [],
      });
    }

    wishlist.products = [];
    await wishlist.save();

    res.status(200).json({
      success: true,
      message: "Wishlist cleared",
      products: [],
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
