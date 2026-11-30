
import Product from "../Models/productModel.js";
import Category from "../Models/categoryModel.js";
import slugify from "../utils/slugify.js";

// Parse arrays from JSON or comma-separated form-data
const parseArray = (value) => {
  if (Array.isArray(value)) return value;

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  return [];
};

// Parse nested arrays of objects (FAQ, ingredient details)
const parseObjectArray = (value) => {
  if (Array.isArray(value)) return value;

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
};

// Parse boolean values from Postman
const parseBoolean = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    return value.toLowerCase() === "true";
  }
  return false;
};

// Parse images
const parseImages = (req, existingImages = []) => {
  const uploadedImages =
    req.files?.map(
      (file) => `/uploads/products/${file.filename}`
    ) || [];

  const bodyImages = parseArray(req.body.images);

  return uploadedImages.length
    ? [...existingImages, ...uploadedImages]
    : bodyImages;
};

// CREATE PRODUCT
export const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      shortDescription,
      price,
      compareAtPrice,
      category,
      stock,
      ingredients,
      ingredientDetails,
      benefits,
      skinTypes,
      skinConcerns,
      tags,
      weight,
      brand,
      subcategory,
      productType,
      variant,
      ageRange,
      applicationArea,
      texture,
      fragrance,
      countryOfOrigin,
      storageInstructions,
      howToUse,
      warnings,
      faq,
      isFeatured,
      isActive,
      sku,
    } = req.body;

    // Required fields
    if (!name || !description || price === undefined || !category) {
      return res.status(400).json({
        success: false,
        message: "Name, description, price and category are required",
      });
    }

    // Price validation
    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number",
      });
    }

    // Compare price validation
    if (
      compareAtPrice !== undefined &&
      compareAtPrice !== null &&
      compareAtPrice !== "" &&
      (!Number.isFinite(Number(compareAtPrice)) ||
        Number(compareAtPrice) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Compare-at price must be a valid non-negative number",
      });
    }

    // Stock validation
    if (!Number.isInteger(Number(stock ?? 0)) || Number(stock ?? 0) < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative integer",
      });
    }

    // Category validation
    const validCategory = await Category.findById(category);

    if (!validCategory) {
      return res.status(400).json({
        success: false,
        message: "Invalid category",
      });
    }

    if (!validCategory.isActive) {
      return res.status(400).json({
        success: false,
        message: "Cannot add a product to an inactive category",
      });
    }

    // Slug generation
    const slug = slugify(name);

    // Duplicate check
    const existingProduct = await Product.findOne({
      $or: [{ name: name.trim() }, { slug }],
    });

    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: "Product with this name already exists",
      });
    }

    // Create product
    const product = await Product.create({
      name: name.trim(),
      slug,
      sku,
      brand,
      description,
      shortDescription,
      price: Number(price),
      compareAtPrice:
        compareAtPrice === "" ||
        compareAtPrice === undefined ||
        compareAtPrice === null
          ? null
          : Number(compareAtPrice),

      images: parseImages(req),

      category: validCategory._id,
      stock: Number(stock ?? 0),

      // Arrays
      ingredients: parseArray(ingredients),
      ingredientDetails: parseObjectArray(ingredientDetails),
      benefits: parseArray(benefits),
      skinTypes: parseArray(skinTypes),
      skinConcerns: parseArray(skinConcerns),
      tags: parseArray(tags),
      howToUse: parseArray(howToUse),
      warnings: parseArray(warnings),
      faq: parseObjectArray(faq),

      // Product attributes
      weight,
      subcategory,
      productType,
      variant,
      ageRange,
      applicationArea,
      texture,
      fragrance,
      countryOfOrigin,
      storageInstructions,

      isFeatured: parseBoolean(isFeatured),
      isActive:
        isActive === undefined
          ? true
          : parseBoolean(isActive),
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate product slug or SKU",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL PRODUCTS
export const getProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      featured,
      page = 1,
      limit = 12,
      sort = "newest",
      status,
    } = req.query;

    const filter = {};

    // Product status
    if (status === "active") filter.isActive = true;
    else if (status === "inactive") filter.isActive = false;
    else if (status !== "all") filter.isActive = true;

    // Search
    if (search?.trim()) {
      filter.$text = { $search: search.trim() };
    }

    // Category filter
    if (category) {
      const categoryDoc = await Category.findOne({
        slug: category,
      });

      if (categoryDoc) {
        filter.category = categoryDoc._id;
      } else if (/^[a-f\d]{24}$/i.test(category)) {
        filter.category = category;
      } else {
        return res.status(200).json({
          success: true,
          count: 0,
          total: 0,
          page: Number(page),
          pages: 0,
          data: [],
        });
      }
    }

    // Price filter
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};

      if (minPrice !== undefined) {
        filter.price.$gte = Number(minPrice);
      }

      if (maxPrice !== undefined) {
        filter.price.$lte = Number(maxPrice);
      }
    }

    // Featured filter
    if (featured === "true") filter.isFeatured = true;
    if (featured === "false") filter.isFeatured = false;

    // Pagination
    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 12));
    const skip = (pageNumber - 1) * pageSize;

    // Sorting
    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      priceLow: { price: 1 },
      priceHigh: { price: -1 },
      nameAZ: { name: 1 },
      nameZA: { name: -1 },
    };

    const sortBy = sortOptions[sort] || sortOptions.newest;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name slug")
        .sort(sortBy)
        .skip(skip)
        .limit(pageSize),

      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: products.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / pageSize),
      data: products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET PRODUCT BY SLUG
export const getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne({
      slug: req.params.slug,
    }).populate("category", "name slug");

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const allowedFields = [
      "sku",
      "brand",
      "description",
      "shortDescription",
      "price",
      "compareAtPrice",
      "category",
      "stock",
      "weight",
      "subcategory",
      "productType",
      "variant",
      "ageRange",
      "applicationArea",
      "texture",
      "fragrance",
      "countryOfOrigin",
      "storageInstructions",
    ];

    // Update basic fields
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    }

    // Update arrays
    const arrayFields = [
      "ingredients",
      "benefits",
      "skinTypes",
      "skinConcerns",
      "tags",
      "howToUse",
      "warnings",
    ];

    for (const field of arrayFields) {
      if (req.body[field] !== undefined) {
        product[field] = parseArray(req.body[field]);
      }
    }

    // Nested arrays
    if (req.body.ingredientDetails !== undefined) {
      product.ingredientDetails = parseObjectArray(
        req.body.ingredientDetails
      );
    }

    if (req.body.faq !== undefined) {
      product.faq = parseObjectArray(req.body.faq);
    }

    // Image URL updates
    if (req.body.images !== undefined) {
      product.images = parseArray(req.body.images);
    }

    // Append uploaded images
    if (req.files?.length) {
      const uploadedImages = req.files.map(
        (file) => `/uploads/products/${file.filename}`
      );

      product.images = [...product.images, ...uploadedImages];
    }

    // Update name and slug
    if (req.body.name !== undefined) {
      const name = req.body.name.trim();

      if (!name) {
        return res.status(400).json({
          success: false,
          message: "Product name cannot be empty",
        });
      }

      const slug = slugify(name);

      const duplicate = await Product.findOne({
        slug,
        _id: { $ne: product._id },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Another product already uses this name",
        });
      }

      product.name = name;
      product.slug = slug;
    }

    // Update price
    if (req.body.price !== undefined) {
      if (
        !Number.isFinite(Number(req.body.price)) ||
        Number(req.body.price) < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product price",
        });
      }

      product.price = Number(req.body.price);
    }

    // Update compare-at price
    if (req.body.compareAtPrice !== undefined) {
      if (
        req.body.compareAtPrice !== "" &&
        req.body.compareAtPrice !== null &&
        (!Number.isFinite(Number(req.body.compareAtPrice)) ||
          Number(req.body.compareAtPrice) < 0)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid compare-at price",
        });
      }

      product.compareAtPrice =
        req.body.compareAtPrice === "" ||
        req.body.compareAtPrice === null
          ? null
          : Number(req.body.compareAtPrice);
    }

    // Update stock
    if (req.body.stock !== undefined) {
      const stock = Number(req.body.stock);

      if (!Number.isInteger(stock) || stock < 0) {
        return res.status(400).json({
          success: false,
          message: "Stock must be a non-negative integer",
        });
      }

      product.stock = stock;
    }

    // Update category
    if (req.body.category !== undefined) {
      const validCategory = await Category.findById(
        req.body.category
      );

      if (!validCategory) {
        return res.status(400).json({
          success: false,
          message: "Invalid category",
        });
      }

      if (!validCategory.isActive) {
        return res.status(400).json({
          success: false,
          message: "Cannot assign product to an inactive category",
        });
      }

      product.category = validCategory._id;
    }

    // Boolean updates
    if (req.body.isFeatured !== undefined) {
      product.isFeatured = parseBoolean(req.body.isFeatured);
    }

    if (req.body.isActive !== undefined) {
      product.isActive = parseBoolean(req.body.isActive);
    }

    await product.save();

    const updatedProduct = await Product.findById(
      product._id
    ).populate("category", "name slug");

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: updatedProduct,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate SKU or product slug",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE PRODUCT
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await Product.deleteOne({ _id: product._id });

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
