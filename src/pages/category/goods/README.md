# 📋 Hướng dẫn sử dụng Pricing Page

## 🎯 **Tình trạng hiện tại**

Hiện tại Pricing Page đang sử dụng **Mock Data** để test UI trước khi backend API sẵn sàng.

## 🔄 **Chuyển đổi giữa Mock và Real API**

### **1. Sử dụng Mock Data (Hiện tại)**

```javascript
// src/routes/MainRoutes.jsx
const CategoryGoodsPricing = Loadable(lazy(() => import('pages/category/goods/pricing-mock')));
```

### **2. Chuyển sang Real API (Khi backend sẵn sàng)**

```javascript
// src/routes/MainRoutes.jsx
const CategoryGoodsPricing = Loadable(lazy(() => import('pages/category/goods/pricing')));
```

## 📁 **File Structure**

```
src/pages/category/goods/
├── pricing.jsx          # Real API version (sử dụng React Query + API)
├── pricing-mock.jsx     # Mock data version (để test UI)
└── README.md           # Hướng dẫn này
```

## 🧪 **Test UI với Mock Data**

Mock version bao gồm:

- ✅ 5 sản phẩm mẫu với đầy đủ thông tin giá
- ✅ Simulate loading states
- ✅ Simulate API calls với delay
- ✅ Success/Error notifications
- ✅ Tất cả tính năng UI hoạt động bình thường

## 🚀 **Khi chuyển sang Real API**

1. **Backend cần implement:**
   - Database schema updates (thêm cột `export_price`, `general_price`)
   - API endpoints: `/api/goods/pricing/list`, `/api/goods/pricing/update`
   - Validation và security

2. **Frontend sẽ tự động:**
   - Sử dụng React Query để cache data
   - Real-time updates
   - Error handling với backend errors
   - Performance optimization

## 📋 **Checklist khi deploy**

- [ ] Backend API endpoints sẵn sàng
- [ ] Database schema đã update
- [ ] Test API endpoints hoạt động
- [ ] Chuyển route từ `pricing-mock` sang `pricing`
- [ ] Test end-to-end functionality
- [ ] Remove mock files nếu không cần thiết

## 🎉 **Kết luận**

UI đã hoàn thiện 100% và sẵn sàng để tích hợp với backend API. Chỉ cần thay đổi 1 dòng code trong `MainRoutes.jsx` là có thể chuyển từ mock sang real API.
