/**
 * @file src/models/review.model.js
 * @description Product review @typedef definition and rating summary aggregation helpers.
 * @layer Model
 * @usedBy ProductService and ReviewListView.
 */

/**
 * @typedef {object} ProductReview
 * @property {string} id - Unique review ID.
 * @property {string} productId - Associated product ID.
 * @property {string} author - Reviewer name.
 * @property {string} city - Reviewer city in Nepal.
 * @property {number} rating - Star rating (1 to 5).
 * @property {string} title - Short headline.
 * @property {string} comment - Detailed review body.
 * @property {boolean} verifiedPurchase - Whether buyer is verified.
 * @property {string} createdAt - ISO date string.
 */

/**
 * Computes average rating and star distribution from a list of reviews.
 * @param {ProductReview[]} reviews - Product reviews array.
 * @returns {{ average: number, total: number, breakdown: Record<number, number> }} Rating summary.
 */
export function summarizeReviews(reviews = []) {
  const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  if (reviews.length === 0) {
    return { average: 0, total: 0, breakdown };
  }

  let sum = 0;
  reviews.forEach((review) => {
    const stars = Math.min(5, Math.max(1, Math.round(review.rating)));
    breakdown[stars] += 1;
    sum += stars;
  });

  return {
    average: Number((sum / reviews.length).toFixed(1)),
    total: reviews.length,
    breakdown,
  };
}
