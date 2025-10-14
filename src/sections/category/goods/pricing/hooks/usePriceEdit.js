import { useCallback, useMemo, useState } from 'react';

/**
 * Hook quản lý trạng thái chỉnh sửa giá cho bảng giá
 * @param {Array} data - Dữ liệu hàng hóa
 * @returns {Object} - Các hàm và state để quản lý chỉnh sửa giá
 */
export function usePriceEdit(data = []) {
  // State lưu trữ các giá đã chỉnh sửa
  // Format: { [goodsId]: { [priceType]: newValue } }
  const [editedPrices, setEditedPrices] = useState({});

  /**
   * Cập nhật giá cho một hàng hóa cụ thể
   * @param {number} goodsId - ID hàng hóa
   * @param {string} priceType - Loại giá (costPrice, salePrice, exportPrice)
   * @param {number} newValue - Giá trị mới
   */
  const updatePrice = useCallback((goodsId, priceType, newValue) => {
    console.log('updatePrice called:', { goodsId, priceType, newValue }); // Debug
    setEditedPrices((prev) => {
      const newState = {
        ...prev,
        [goodsId]: {
          ...prev[goodsId],
          [priceType]: newValue
        }
      };
      console.log('New editedPrices state:', newState); // Debug
      return newState;
    });
  }, []);

  /**
   * Lấy giá đã chỉnh sửa cho một hàng hóa và loại giá cụ thể
   * @param {number} goodsId - ID hàng hóa
   * @param {string} priceType - Loại giá
   * @returns {number|null} - Giá đã chỉnh sửa hoặc null nếu chưa chỉnh sửa
   */
  const getEditedPrice = useCallback(
    (goodsId, priceType) => {
      return editedPrices[goodsId]?.[priceType] ?? null;
    },
    [editedPrices]
  );

  /**
   * Áp dụng công thức cho tất cả hàng hóa
   * @param {Object} formula - Công thức áp dụng
   * @param {string} formula.priceType - Loại giá áp dụng (costPrice, salePrice, exportPrice)
   * @param {number} formula.adjustmentValue - Giá trị điều chỉnh
   * @param {string} formula.adjustmentType - Loại điều chỉnh (amount/percentage)
   * @param {number} formula.newPrice - Giá mới (nếu áp dụng trực tiếp)
   */
  const applyBulkUpdate = useCallback(
    (formula) => {
      const { priceType, adjustmentValue, adjustmentType, newPrice } = formula;

      const newEditedPrices = {};

      data.forEach((goods) => {
        const currentPrice = goods[priceType] || 0;
        let calculatedPrice;

        if (adjustmentType === 'percentage') {
          calculatedPrice = currentPrice * (1 + adjustmentValue / 100);
        } else {
          calculatedPrice = currentPrice + adjustmentValue;
        }

        // Đảm bảo giá không âm
        calculatedPrice = Math.max(0, calculatedPrice);

        newEditedPrices[goods.id] = {
          ...editedPrices[goods.id],
          [priceType]: calculatedPrice
        };
      });

      setEditedPrices((prev) => ({
        ...prev,
        ...newEditedPrices
      }));
    },
    [data, editedPrices]
  );

  /**
   * Reset tất cả thay đổi
   */
  const resetChanges = useCallback(() => {
    setEditedPrices({});
  }, []);

  /**
   * Kiểm tra xem có thay đổi nào chưa được lưu không
   */
  const hasChanges = useMemo(() => {
    return Object.keys(editedPrices).length > 0;
  }, [editedPrices]);

  /**
   * Lấy danh sách các hàng hóa đã được chỉnh sửa
   */
  const getEditedItems = useCallback(() => {
    return Object.keys(editedPrices)
      .map((goodsId) => {
        const goods = data.find((item) => item.id === parseInt(goodsId));
        return {
          ...goods,
          editedPrices: editedPrices[goodsId]
        };
      })
      .filter(Boolean);
  }, [data, editedPrices]);

  /**
   * Lấy tổng số hàng hóa đã thay đổi (chỉ đếm số lượng goodsId, không đếm số lượng thay đổi)
   */
  const getChangesCount = useCallback(() => {
    const count = Object.keys(editedPrices).length;
    console.log('getChangesCount:', { editedPrices, count }); // Debug
    return count;
  }, [editedPrices]);

  /**
   * Lấy tổng số thay đổi thực tế (đếm tất cả các giá đã thay đổi)
   */
  const getTotalChangesCount = useCallback(() => {
    let totalChanges = 0;
    Object.keys(editedPrices).forEach((goodsId) => {
      totalChanges += Object.keys(editedPrices[goodsId]).length;
    });
    return totalChanges;
  }, [editedPrices]);

  /**
   * Kiểm tra xem một hàng hóa cụ thể có được chỉnh sửa không
   */
  const isItemEdited = useCallback(
    (goodsId) => {
      return editedPrices[goodsId] && Object.keys(editedPrices[goodsId]).length > 0;
    },
    [editedPrices]
  );

  /**
   * Lấy tất cả thay đổi dưới dạng array để gửi lên API
   */
  const getChangesForAPI = useCallback(() => {
    const changes = [];

    Object.keys(editedPrices).forEach((goodsId) => {
      const goods = data.find((item) => item.id === parseInt(goodsId));
      if (goods) {
        Object.keys(editedPrices[goodsId]).forEach((priceType) => {
          changes.push({
            id: parseInt(goodsId),
            code: goods.code,
            name: goods.name,
            priceType,
            oldValue: goods[priceType] || 0,
            newValue: editedPrices[goodsId][priceType]
          });
        });
      }
    });

    return changes;
  }, [data, editedPrices]);

  return {
    editedPrices,
    hasChanges,
    updatePrice,
    resetChanges,
    getEditedPrice,
    applyBulkUpdate,
    getEditedItems,
    getChangesCount,
    getTotalChangesCount,
    isItemEdited,
    getChangesForAPI
  };
}
