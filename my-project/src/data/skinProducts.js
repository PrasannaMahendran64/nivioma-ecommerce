import { BACKEND_URL as IMAGE_BASE_URL } from "../utils/constants";
export const skinProducts = [
  {
    id: "aloe-gel",
    name: "Aloe Vera Hydrating Face Gel",
    slug: "aloe-vera-hydrating-face-gel",
    price: 499,
    image: `${IMAGE_BASE_URL}/uploads/products/1796014484623-947348775.png`,
    description:
      "A lightweight aloe vera gel designed to hydrate, refresh and soothe the skin.",
    skinTypes: ["Normal", "Dry", "Combination", "Sensitive"],
    concerns: ["Dryness", "Dehydration"],
    ingredients: [
      {
        name: "Aloe Vera",
        type: "Natural Extract",
        benefit: "Helps soothe and hydrate the skin",
      },
      {
        name: "Glycerin",
        type: "Humectant",
        benefit: "Helps retain moisture",
      },
      {
        name: "Hyaluronic Acid",
        type: "Humectant",
        benefit: "Supports skin hydration",
      },
      {
        name: "Vitamin E",
        type: "Antioxidant",
        benefit: "Helps protect the skin",
      },
    ],
    category: "Hydration",
    routineStep: "Moisturizer",
  },

  {
    id: "vitamin-c-serum",
    name: "Vitamin C Brightening Serum",
    slug: "vitamin-c-brightening-serum",
    price: 799,
    image:  `${IMAGE_BASE_URL}/uploads/products/1796015073519-121817640.png`,
    description:
      "A facial serum designed to complement a skincare routine focused on hydration and radiant-looking skin.",
    skinTypes: ["Normal", "Combination", "Dry"],
    concerns: [
      "Dullness",
      "Uneven Skin Tone",
      "Dehydration",
    ],
    ingredients: [
      {
        name: "Vitamin C",
        type: "Antioxidant",
        benefit: "Supports radiant-looking skin",
      },
      {
        name: "Hyaluronic Acid",
        type: "Humectant",
        benefit: "Helps maintain skin hydration",
      },
      {
        name: "Glycerin",
        type: "Humectant",
        benefit: "Helps retain moisture",
      },
      {
        name: "Vitamin E",
        type: "Antioxidant",
        benefit: "Provides antioxidant properties",
      },
    ],
    category: "Brightening",
    routineStep: "Serum",
  },

  {
    id: "potato-mask",
    name: "Potato Glow Face Mask",
    slug: "potato-glow-face-mask",
    price: 499,
    image: `${IMAGE_BASE_URL}/uploads/products/1796020173212-177461292.png`,
    description:
      "A potato extract-inspired facial mask designed to complement a routine focused on hydration and radiant-looking skin.",
    skinTypes: ["Normal", "Dry", "Combination"],
    concerns: [
      "Dryness",
      "Dull-Looking Skin",
      "Uneven Skin Texture",
    ],
    ingredients: [
      {
        name: "Potato Extract",
        type: "Botanical Extract",
        benefit: "Provides botanical skincare properties",
      },
      {
        name: "Aloe Vera",
        type: "Plant Extract",
        benefit: "Helps condition and soothe skin",
      },
      {
        name: "Glycerin",
        type: "Humectant",
        benefit: "Helps retain skin moisture",
      },
      {
        name: "Vitamin E",
        type: "Antioxidant",
        benefit: "Provides antioxidant properties",
      },
    ],
    category: "Face Mask",
    routineStep: "Weekly Mask",
  },
];
