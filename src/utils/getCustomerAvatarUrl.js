/**
 * Utility functions for handling customer avatar URLs
 */

/**
 * Get full customer avatar URL from relative path
 * @param {string} avatarPath - Relative path from API response
 * @returns {string|null} Full URL or null if no avatar
 */
export const getCustomerAvatarUrl = (avatarPath) => {
  if (!avatarPath) return null;

  // If it's already a full URL, return as is
  if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) {
    return avatarPath;
  }

  // Build full URL from relative path
  const baseURL = import.meta.env.VITE_APP_API_URL || 'http://localhost:2412/';
  // Ensure baseURL ends with slash and avatarPath doesn't start with slash
  const cleanBaseURL = baseURL.endsWith('/') ? baseURL : `${baseURL}/`;
  const cleanAvatarPath = avatarPath.startsWith('/') ? avatarPath.slice(1) : avatarPath;

  return `${cleanBaseURL}${cleanAvatarPath}`;
};

/**
 * Get customer avatar URL with fallback to default
 * @param {string} avatarPath - Relative path from API response
 * @param {string} defaultAvatar - Default avatar path
 * @returns {string} Full URL or default avatar
 */
export const getCustomerAvatarUrlWithFallback = (avatarPath, defaultAvatar) => {
  const avatarUrl = getCustomerAvatarUrl(avatarPath);
  return avatarUrl || defaultAvatar;
};

