/**
 * @fileoverview Utility function to get full image URL for goods
 */

/**
 * Get full image URL for goods
 * @param {string} imagePath - Relative image path from API
 * @returns {string|null} Full image URL or null if no path provided
 */
export function getGoodsImageUrl(imagePath) {
  if (!imagePath) return null;

  const baseURL = import.meta.env.VITE_APP_API_URL || 'http://localhost:3010/';
  return `${baseURL}${imagePath}`;
}

/**
 * Get first image URL from images array
 * @param {string[]} images - Array of image paths
 * @returns {string|null} First image URL or null if no images
 */
export function getFirstGoodsImageUrl(images) {
  if (!images || !Array.isArray(images) || images.length === 0) {
    return null;
  }

  return getGoodsImageUrl(images[0]);
}
