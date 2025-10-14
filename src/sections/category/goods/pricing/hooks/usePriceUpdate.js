import { updateGoodsPrices, validatePriceUpdates } from 'api/pricing';
import { useCallback, useState } from 'react';

/**
 * Hook quản lý việc cập nhật giá hàng hóa
 * @returns {Object} - Các hàm và state để cập nhật giá
 */
export function usePriceUpdate() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Cập nhật giá hàng hóa
   * @param {Array} updates - Danh sách cập nhật giá
   * @param {Object} bulkUpdate - Thông tin bulk update (optional)
   * @returns {Promise<Object>} - Kết quả cập nhật
   */
  const updatePrices = useCallback(async (updates, bulkUpdate = null) => {
    setLoading(true);
    setError(null);

    try {
      // Validate data trước khi gửi API
      const validation = validatePriceUpdates(updates);
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }

      const result = await updateGoodsPrices(updates, bulkUpdate);

      return {
        success: true,
        data: result,
        message: `Cập nhật thành công ${result.updatedCount} hàng hóa`
      };
    } catch (error) {
      const errorMessage = error.message || 'Có lỗi xảy ra khi cập nhật giá';
      setError(errorMessage);

      return {
        success: false,
        error: errorMessage,
        message: errorMessage
      };
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Cập nhật giá đơn lẻ
   * @param {number} goodsId - ID hàng hóa
   * @param {string} priceType - Loại giá
   * @param {number} newValue - Giá trị mới
   * @param {number} oldValue - Giá trị cũ
   * @returns {Promise<Object>} - Kết quả cập nhật
   */
  const updateSinglePrice = useCallback(
    async (goodsId, priceType, newValue, oldValue) => {
      const updates = [
        {
          goodsId,
          priceType,
          newValue,
          oldValue
        }
      ];

      return await updatePrices(updates);
    },
    [updatePrices]
  );

  /**
   * Cập nhật giá hàng loạt
   * @param {Array} updates - Danh sách cập nhật
   * @param {Object} bulkUpdate - Thông tin bulk update
   * @returns {Promise<Object>} - Kết quả cập nhật
   */
  const updateBulkPrices = useCallback(
    async (updates, bulkUpdate) => {
      return await updatePrices(updates, bulkUpdate);
    },
    [updatePrices]
  );

  /**
   * Reset error state
   */
  const resetError = useCallback(() => {
    setError(null);
  }, []);

  return {
    updatePrices,
    updateSinglePrice,
    updateBulkPrices,
    loading,
    error,
    resetError
  };
}
