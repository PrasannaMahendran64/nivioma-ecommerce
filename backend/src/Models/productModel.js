
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    // Basic product information
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    sku: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true,
    },

    brand: {
      type: String,
      default: "Nivioma",
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
    },

    shortDescription: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    // Pricing
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: 0,
    },

    compareAtPrice: {
      type: Number,
      default: null,
      min: 0,
    },

    // Images
    images: {
      type: [String],
      default: [],
    },

    // Category
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },

    subcategory: {
      type: String,
      trim: true,
      default: "",
    },

    // Product information
    productType: {
      type: String,
      trim: true,
      default: "",
    },

    variant: {
      type: String,
      trim: true,
      default: "",
    },

    weight: {
      type: String,
      default: "",
    },

    ageRange: {
      type: String,
      default: "",
    },

    applicationArea: {
      type: String,
      default: "",
    },

    texture: {
      type: String,
      default: "",
    },

    fragrance: {
      type: String,
      default: "",
    },

    countryOfOrigin: {
      type: String,
      default: "India",
    },

    storageInstructions: {
      type: String,
      default: "",
    },

    // Stock management
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Ingredients
    ingredients: {
      type: [String],
      default: [],
    },

    ingredientDetails: [
      {
        name: {
          type: String,
          required: true,
        },

        type: {
          type: String,
          default: "",
        },

        benefit: {
          type: String,
          default: "",
        },
      },
    ],

    // Product benefits
    benefits: {
      type: [String],
      default: [],
    },

    // Skin types
    skinTypes: {
      type: [String],
      default: [],
    },

    // Skin concerns
    skinConcerns: {
      type: [String],
      default: [],
    },

    // Usage instructions
    howToUse: {
      type: [String],
      default: [],
    },

    // Product safety
    warnings: {
      type: [String],
      default: [],
    },

    // FAQs
    faq: [
      {
        question: {
          type: String,
          required: true,
        },

        answer: {
          type: String,
          required: true,
        },
      },
    ],

    // Tags
    tags: {
      type: [String],
      default: [],
    },

    // Product visibility
    isFeatured: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
productSchema.index({
  name: "text",
  description: "text",
  tags: "text",
});

productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ price: 1 });
productSchema.index({ isFeatured: 1, isActive: 1 });

const Product = mongoose.model("Product", productSchema);

export default Product;
