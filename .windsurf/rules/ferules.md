---
trigger: always_on
description:
globs:
---

Phạm vi

- Dự án: FE-waretrack (React + TypeScript + Vite + MUI). Giữ nguyên toolchain/cấu trúc hiện tại.
- Nếu phát triển tính năng extension: tuân thủ Manifest V3 (background/content/popup) và bảo mật messaging.

Nguyên tắc chung

- Code clean, ngắn gọn, dễ hiểu, dễ maintain; không thay đổi logic/behavior hiện tại.
- Tổ chức file dễ hiểu, clean và dễ maintain về sau này.
- Ưu tiên function component + hooks, tránh class; tách nhỏ chức năng; early-return; DRY.
- Đặt tên mô tả: isLoading, hasPermission, formErrors… Tránh any; type đầy đủ cho API/models.

Kiến trúc & cấu trúc

- Bám theo source hiện có: `src/pages`, `src/sections`, `src/components`, `src/api`, `src/utils`, `src/hooks`, `src/contexts`, `src/types`.
- Phân tách rõ UI, state (Context/React Query), data (axios API). Không gom nhiều trách nhiệm vào 1 file.
- Tái sử dụng component có sẵn trong `components/`, `sections/`, `layout/`. Tạo component mới chỉ khi thật sự cần.
- Tất cả xử lý lỗi trên FE phải dùng util `utils/errorHandler.ts` để đồng bộ hành vi:
  - `parseApiError(error)`: chuẩn hóa error từ Axios/ResponseModel/AuthResponse.
  - `severityFromParsedError(parsed)`: xác định mức độ để set màu snackbar.
  - `combineFormikErrors(parsed)`: trộn field errors + submit message cho Formik.
    Data & Form

- Data fetching: `utils/axios.ts` + React Query (cache, retry, staleTime). Luôn xử lý loading/error state.
- Form: `react-hook-form` + `yup` (schema tách riêng). Hiển thị lỗi rõ ràng, UX nhất quán.
- Kiểu dữ liệu đặt tại `src/types`. Date dùng `utils/DateUtil.ts`.

UI/UX & Thiết kế

- Theo Material Design, dùng MUI components/theme. Tối ưu responsive.
- Thiết kế đơn giản, hiện đại, hơi hướng tương lai; giảm chói mắt (màu trung tính, contrast đủ, theo `themes/`).
- Nhất quán giữa các màn hình liên quan và với layout hiện tại (`src/layout`).
- Luôn có feedback người dùng: skeleton/spinner, snackbar thông báo, trạng thái disabled khi đang xử lý.

Accessibility

- Đảm bảo contrast, label/aria cho control, hỗ trợ bàn phím và screen reader.

Bảo mật

- Không lộ secrets; kiểm soát CORS; sanitize dữ liệu; không dùng eval. Token/credentials xử lý an toàn.
- Extension (nếu có): messaging an toàn, hạn chế quyền, tuân thủ MV3.

Hiệu năng

- Tránh re-render thừa: `React.memo`, `useMemo`, `useCallback` hợp lý; cleanup trong `useEffect`.
- Phân trang/virtualize danh sách lớn; debounce/throttle với input tìm kiếm.
- Code-splitting/lazy load khi phù hợp. Tận dụng cache của React Query.

Thư viện chuẩn

- UI: MUI; Icons: `@iconify/react`.
- Form: `react-hook-form`, `yup`.
- Data: axios, React Query.
- File: `file-saver`, `xlsx`.
- Rich text: `@tinymce/tinymce-react`.

Xử lý lỗi & logging

- Chuẩn hóa qua `utils/errorHandler.ts`; thông báo thân thiện (snackbar). Log chi tiết ở dev, hạn chế ở prod.

Biên tập & format

- 2 spaces, insert spaces, trim trailing whitespace. ESLint + Prettier thống nhất. Không override quy ước chung.

Cam kết thay đổi

- Không phá vỡ tương thích; giữ nguyên behavior hiện tại. Review tập trung vào: tái sử dụng component, đơn giản hóa, không nợ kỹ thuật.

Kiểm thử nhanh

- Kiểm tra: loading/error/empty state, responsive, theme light/dark (nếu có), cross-browser (Chrome/Edge/Safari mới).
