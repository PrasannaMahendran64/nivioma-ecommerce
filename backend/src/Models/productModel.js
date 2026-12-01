import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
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

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    compareAtPrice: {
      type: Number,
      default: null,
      min: 0,
    },

    images: {
      type: [String],
      default: [],
    },

    // Multiple categories
    categories: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Category",
        },
      ],
      required: true,
      validate: {
        validator: (value) =>
          Array.isArray(value) && value.length >= 1,
        message: "At least one category is required",
      },
    },

    subcategory: {
      type: String,
      trim: true,
      default: "",
    },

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

    stock: {
      type: Number,
      default: 0,
      min: 0,
    },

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

    benefits: {
      type: [String],
      default: [],
    },

    skinTypes: {
      type: [String],
      default: [],
    },

    skinConcerns: {
      type: [String],
      default: [],
    },

    howToUse: {
      type: [String],
      default: [],
    },

    warnings: {
      type: [String],
      default: [],
    },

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

    tags: {
      type: [String],
      default: [],
    },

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

productSchema.index({
  categories: 1,
  isActive: 1,
});

productSchema.index({ price: 1 });

productSchema.index({
  isFeatured: 1,
  isActive: 1,
});

const Product = mongoose.model("Product", productSchema);

export default Product;