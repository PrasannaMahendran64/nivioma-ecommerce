
import mongoose from "mongoose";
import Product from "../Models/productModel.js";
import Category from "../Models/categoryModel.js";
import slugify from "../utils/slugify.js";

// ==========================================
// SHARED CATEGORY CONFIGURATION
// ==========================================

const SHARED_CATEGORY_SLUGS = [
  "face-care",
  "skincare",
  "body-care",
];

// ==========================================
// HELPER FUNCTIONS
// ==========================================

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

// Parse nested object arrays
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

// Parse boolean values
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

// ==========================================
// RESOLVE CATEGORY IDS
// Automatically assign shared categories
// ==========================================

const resolveCategoryIds = async (categories) => {
  const categoryIds = parseArray(categories);

  if (!categoryIds.length) {
    throw new Error("At least one category is required");
  }

  // Remove duplicate IDs
  const uniqueIds = [
    ...new Set(categoryIds.map(String)),
  ];

  // Validate ObjectIds
  const invalidIds = uniqueIds.filter(
    (id) => !mongoose.Types.ObjectId.isValid(id)
  );

  if (invalidIds.length) {
    throw new Error("Invalid category ID");
  }

  // Fetch selected categories
  const selectedCategories = await Category.find({
    _id: { $in: uniqueIds },
  });

  if (selectedCategories.length !== uniqueIds.length) {
    throw new Error("One or more categories are invalid");
  }

  // Check selected categories are active
  const inactiveCategory = selectedCategories.find(
    (category) => !category.isActive
  );

  if (inactiveCategory) {
    throw new Error(
      `Category ${inactiveCategory.name} is inactive`
    );
  }

  // Check shared category selection
  const hasSharedCategory = selectedCategories.some(
    (category) =>
      SHARED_CATEGORY_SLUGS.includes(category.slug)
  );

  let finalCategories = [...selectedCategories];

  if (hasSharedCategory) {
    // Fetch all three shared categories
    const sharedCategories = await Category.find({
      slug: { $in: SHARED_CATEGORY_SLUGS },
    });

    if (sharedCategories.length !== 3) {
      throw new Error(
        "Please create Face Care, Skincare and Body Care categories first"
      );
    }

    const inactiveSharedCategory = sharedCategories.find(
      (category) => !category.isActive
    );

    if (inactiveSharedCategory) {
      throw new Error(
        `${inactiveSharedCategory.name} category is inactive`
      );
    }

    finalCategories = [
      ...finalCategories,
      ...sharedCategories,
    ];
  }

  // Return unique category IDs
  return [
    ...new Map(
      finalCategories.map((category) => [
        category._id.toString(),
        category._id,
      ])
    ).values(),
  ];
};

// ==========================================
// CREATE PRODUCT
// ==========================================

export const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      shortDescription,
      price,
      compareAtPrice,
      categories,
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
    if (
      !name ||
      !description ||
      price === undefined ||
      categories === undefined
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, description, price and categories are required",
      });
    }

    // Price validation
    if (
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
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
      (
        !Number.isFinite(Number(compareAtPrice)) ||
        Number(compareAtPrice) < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid compare-at price",
      });
    }

    // Stock validation
    if (
      !Number.isInteger(Number(stock ?? 0)) ||
      Number(stock ?? 0) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative integer",
      });
    }

    // Resolve categories automatically
    const finalCategoryIds = await resolveCategoryIds(
      categories
    );

    // Generate slug
    const slug = slugify(name);

    // Check duplicate product
    const existingProduct = await Product.findOne({
      $or: [
        { name: name.trim() },
        { slug },
      ],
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

      categories: finalCategoryIds,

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

    const populatedProduct = await Product.findById(
      product._id
    ).populate("categories", "name slug");

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: populatedProduct,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate product slug or SKU",
      });
    }

    return res.status(
      /category/i.test(error.message) ? 400 : 500
    ).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET ALL PRODUCTS
// ==========================================

export const getProducts = async (req, res) => {
  try {
    const {
      search,
      categories,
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
    if (status === "active") {
      filter.isActive = true;
    } else if (status === "inactive") {
      filter.isActive = false;
    } else if (status !== "all") {
      filter.isActive = true;
    }

    // Search
    if (search?.trim()) {
      filter.$text = {
        $search: search.trim(),
      };
    }

    // Support both category and categories
    const selectedCategory = categories || category;

    // Category filter
    if (selectedCategory) {
      let categoryDoc = null;

      if (/^[a-f\d]{24}$/i.test(selectedCategory)) {
        categoryDoc = await Category.findById(
          selectedCategory
        );
      } else {
        categoryDoc = await Category.findOne({
          slug: selectedCategory,
        });
      }

      if (!categoryDoc) {
        return res.status(200).json({
          success: true,
          count: 0,
          total: 0,
          page: Number(page),
          pages: 0,
          data: [],
        });
      }

      // MongoDB matches the ID inside the categories array
      filter.categories = categoryDoc._id;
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
    if (featured === "true") {
      filter.isFeatured = true;
    }

    if (featured === "false") {
      filter.isFeatured = false;
    }

    // Pagination
    const pageNumber = Math.max(
      1,
      Number(page) || 1
    );

    const pageSize = Math.min(
      100,
      Math.max(1, Number(limit) || 12)
    );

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

    const sortBy =
      sortOptions[sort] || sortOptions.newest;

    // Fetch products and total count
    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("categories", "name slug")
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

// ==========================================
// GET PRODUCT BY SLUG
// ==========================================

export const getProductBySlug = async (req, res) => {
  try {
    const filter = {
      slug: req.params.slug,
      isActive: true,
    };

    const product = await Product.findOne(filter)
      .populate("categories", "name slug");

    if (!product) {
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

// ==========================================
// UPDATE PRODUCT
// ==========================================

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

    // Update normal fields
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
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
      const price = Number(req.body.price);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid product price",
        });
      }

      product.price = price;
    }

    // Update compare-at price
    if (req.body.compareAtPrice !== undefined) {
      const value = req.body.compareAtPrice;

      if (
        value !== "" &&
        value !== null &&
        (
          !Number.isFinite(Number(value)) ||
          Number(value) < 0
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid compare-at price",
        });
      }

      product.compareAtPrice =
        value === "" || value === null
          ? null
          : Number(value);
    }

    // Update stock
    if (req.body.stock !== undefined) {
      const stock = Number(req.body.stock);

      if (!Number.isInteger(stock) || stock < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid product stock",
        });
      }

      product.stock = stock;
    }

    // Update categories
    if (req.body.categories !== undefined) {
      product.categories = await resolveCategoryIds(
        req.body.categories
      );
    }

    // Update array fields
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

    // Update nested arrays
    if (req.body.ingredientDetails !== undefined) {
      product.ingredientDetails = parseObjectArray(
        req.body.ingredientDetails
      );
    }

    if (req.body.faq !== undefined) {
      product.faq = parseObjectArray(req.body.faq);
    }

    // Replace image URLs if provided
    if (req.body.images !== undefined) {
      product.images = parseArray(req.body.images);
    }

    // Append uploaded images
    if (req.files?.length) {
      const uploadedImages = req.files.map(
        (file) => `/uploads/products/${file.filename}`
      );

      product.images = [
        ...product.images,
        ...uploadedImages,
      ];
    }

    // Update boolean fields
    if (req.body.isFeatured !== undefined) {
      product.isFeatured = parseBoolean(
        req.body.isFeatured
      );
    }

    if (req.body.isActive !== undefined) {
      product.isActive = parseBoolean(
        req.body.isActive
      );
    }

    await product.save();

    const updatedProduct = await Product.findById(
      product._id
    ).populate("categories", "name slug");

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

    return res.status(
      /category/i.test(error.message) ? 400 : 500
    ).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// DELETE PRODUCT
// ==========================================

export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await Product.deleteOne({
      _id: product._id,
    });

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


// GET SINGLE PRODUCT BY ID (ADMIN)
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id).populate(
      "categories",
      "name slug"
    );

    if (!product) {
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
    console.error("GET PRODUCT BY ID ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch product",
    });
  }
};
