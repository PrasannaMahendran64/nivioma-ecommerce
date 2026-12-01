
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

import Product from "../Models/productModel.js";
import Category from "../Models/categoryModel.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../../.env"),
});

const categoryGroups = {
  shared: ["face-care", "skincare", "body-care"],
  hair: ["hair-care"],
  kids: ["kids-care"],
  gift: [
    "face-care",
    "skincare",
    "hair-care",
    "kids-care",
    "body-care",
  ],
};

const productCategoryMap = {
  "Aloe Vera Hydrating Face Gel": "shared",
  "Vitamin C Brightening Serum": "shared",
  "Fenugreek Nourishing Hair Oil": "hair",
  "Potato Glow Face Mask": "shared",
  "Cocoa Butter Body Lotion": "shared",
  "Nivioma Glow & Nourish Gift Set": "gift",
  "Kids Creamy Camel Milk Body Wash": "kids",
};

const migrateProducts = async () => {
  try {
    const mongoUri = process.env.MONGODB_URL;

    if (!mongoUri) {
      throw new Error("MONGODB_URL is missing from backend/.env");
    }

    await mongoose.connect(mongoUri);
    console.log("MongoDB connected");

    const categories = await Category.find({
      slug: {
        $in: [
          ...new Set(Object.values(categoryGroups).flat()),
        ],
      },
      isActive: true,
    });

    const categoryMap = new Map(
      categories.map((category) => [
        category.slug,
        category._id,
      ])
    );

    const requiredSlugs = [
      ...new Set(Object.values(categoryGroups).flat()),
    ];

    const missing = requiredSlugs.filter(
      (slug) => !categoryMap.has(slug)
    );

    if (missing.length > 0) {
      throw new Error(
        `Missing active categories: ${missing.join(", ")}`
      );
    }

    let updated = 0;
    let skipped = 0;

    for (const [productName, groupName] of Object.entries(
      productCategoryMap
    )) {
      const product = await Product.findOne({
        name: productName,
      });

      if (!product) {
        console.log(`Product not found: ${productName}`);
        skipped++;
        continue;
      }

      const slugs = categoryGroups[groupName];

      const categoryIds = slugs.map((slug) =>
        categoryMap.get(slug)
      );

      await Product.updateOne(
        { _id: product._id },
        {
          $set: {
            categories: categoryIds,
          },
          $unset: {
            category: "",
          },
        },
        {
          runValidators: true,
        }
      );

      console.log(`Updated: ${productName}`);
      updated++;
    }

    console.log("\nMigration completed");
    console.log("Updated products:", updated);
    console.log("Skipped products:", skipped);
  } catch (error) {
    console.error("Migration failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

migrateProducts();
