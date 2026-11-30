
import { skinProducts } from "../data/skinProducts";

const normalize = (value = "") =>
  value.toLowerCase().replace(/[-_]/g, " ").trim();

const concernAliases = {
  "dullness": ["dullness", "dull looking skin"],
  "uneven skin tone": ["uneven skin tone", "uneven tone"],
  "uneven skin texture": ["uneven skin texture", "texture"],
  "dryness": ["dryness", "dehydration"],
};

const expandConcern = (concern) => {
  const normalized = normalize(concern);

  for (const [key, aliases] of Object.entries(concernAliases)) {
    if (
      normalize(key) === normalized ||
      aliases.some((alias) => normalize(alias) === normalized)
    ) {
      return [normalize(key), ...aliases.map(normalize)];
    }
  }

  return [normalized];
};

export const getSkinMatches = (answers) => {
  const selectedConcerns = answers.concerns || [];

  return skinProducts
    .map((product) => {
      let score = 0;
      const reasons = [];

      // Skin type compatibility
      const skinTypeMatch = product.skinTypes.some(
        (type) =>
          normalize(type) === normalize(answers.skinType)
      );

      if (skinTypeMatch) {
        score += 30;
        reasons.push(`Suitable for ${answers.skinType} skin`);
      }

      // Concern compatibility
      const matchedConcerns = [];

      selectedConcerns.forEach((concern) => {
        const aliases = expandConcern(concern);

        const matches = product.concerns.some(
          (productConcern) =>
            aliases.includes(normalize(productConcern)) ||
            expandConcern(productConcern).some((alias) =>
              aliases.includes(alias)
            )
        );

        if (matches) {
          matchedConcerns.push(concern);
        }
      });

      score += matchedConcerns.length * 20;

      if (matchedConcerns.length) {
        reasons.push(
          `Matches: ${matchedConcerns.join(", ")}`
        );
      }

      // Ingredient-based relevance
      const ingredientNames = product.ingredients.map(
        (ingredient) => normalize(ingredient.name)
      );

      if (
        selectedConcerns.some((concern) =>
          ["dryness", "dehydration"].includes(normalize(concern))
        ) &&
        ingredientNames.some((name) =>
          ["aloe vera", "glycerin", "hyaluronic acid"].includes(name)
        )
      ) {
        score += 10;
        reasons.push("Contains moisture-supporting ingredients");
      }

      if (
        selectedConcerns.some((concern) =>
          ["dullness", "uneven skin tone"].includes(normalize(concern))
        ) &&
        ingredientNames.includes("vitamin c")
      ) {
        score += 10;
        reasons.push("Contains Vitamin C");
      }

      return {
        ...product,
        score,
        reasons,
        matchedConcerns,
      };
    })
    .filter((product) => product.score > 0)
    .sort((a, b) => b.score - a.score);
};
