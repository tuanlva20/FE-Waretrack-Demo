// third-party
import { Chance } from 'chance';
import { sub } from 'date-fns';

// project-imports
import { INVOICE_STATUS, PAYMENT_STATUS } from 'types/invoice';

const chance = new Chance();

/**
 * Generate mock invoice data
 * @param {number} count - Number of invoices to generate
 * @returns {Array} Array of mock invoices
 */
export function generateMockInvoices(count = 50) {
  const invoices = [];
  const statuses = Object.values(INVOICE_STATUS);
  const paymentStatuses = Object.values(PAYMENT_STATUS);

  const customerNames = [
    'Nguyễn Thị Minh Thanh',
    'LOVE BABY - CHÚM PHÔNG',
    'HỘ KINH DOANH THIÊN MỘC DUY',
    'Trần Văn Hùng',
    'Phạm Thị Lan',
    'Lê Quốc Việt',
    'Hoàng Thị Mai',
    'Đỗ Văn Nam',
    'Vũ Thị Hoa',
    'Bùi Minh Tuấn'
  ];

  for (let i = 0; i < count; i++) {
    const createdDate = sub(new Date(), {
      days: chance.integer({ min: 0, max: 60 }),
      hours: chance.integer({ min: 0, max: 23 }),
      minutes: chance.integer({ min: 0, max: 59 })
    });

    const status = statuses[chance.integer({ min: 0, max: statuses.length - 1 })];
    const paymentStatus = paymentStatuses[chance.integer({ min: 0, max: paymentStatuses.length - 1 })];
    
    const isIssued = status !== INVOICE_STATUS.DRAFT;
    const isSentToTax = status === INVOICE_STATUS.TAX_APPROVED;
    
    const totalAmount = chance.integer({ min: 500000, max: 10000000 });
    const taxRate = 10; // 10% VAT
    const taxAmount = Math.round(totalAmount * taxRate / 100);
    const finalAmount = totalAmount + taxAmount;
    
    const paidAmount = paymentStatus === PAYMENT_STATUS.PAID 
      ? finalAmount 
      : paymentStatus === PAYMENT_STATUS.PARTIAL 
        ? Math.round(finalAmount * chance.floating({ min: 0.3, max: 0.7 }))
        : 0;

    const customerName = customerNames[chance.integer({ min: 0, max: customerNames.length - 1 })];

    invoices.push({
      id: i + 1,
      invoiceNumber: isIssued ? `000${85800 + i}`.slice(-8) : null,
      invoiceDate: createdDate.toISOString(),
      invoiceType: 'Hóa đơn điện tử',
      invoiceSymbol: isIssued ? '1C25MTH' : null,
      status,
      isIssued,
      isSentToTax,
      taxCode: isSentToTax ? `${chance.character({ pool: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' })}${chance.integer({ min: 10000000, max: 99999999 })}` : null,
      orderId: 1000 + i,
      orderCode: `DH${(createdDate.getTime() % 1000000).toString().padStart(6, '0')}`,
      customerId: chance.integer({ min: 1, max: 100 }),
      customer: {
        id: chance.integer({ min: 1, max: 100 }),
        code: `KH${chance.integer({ min: 1000, max: 9999 })}`,
        name: customerName,
        phone: chance.phone({ formatted: false }).substring(0, 10),
        email: chance.email({ domain: 'gmail.com' }),
        address: `${chance.address()}, ${chance.city()}`,
        taxCode: chance.integer({ min: 1000000000, max: 9999999999 }).toString()
      },
      totalAmount,
      taxAmount,
      discountAmount: chance.integer({ min: 0, max: 100000 }),
      finalAmount,
      paymentStatus,
      paidAmount,
      items: generateMockInvoiceItems(i + 1, chance.integer({ min: 1, max: 7 })),
      notes: chance.bool() ? chance.sentence() : '',
      createdBy: 1,
      createdAt: createdDate.toISOString(),
      updatedAt: createdDate.toISOString(),
      issuedBy: isIssued ? 1 : null,
      issuedAt: isIssued ? createdDate.toISOString() : null,
      sentToCustomerAt: null,
      emailSent: false
    });
  }

  return invoices;
}

/**
 * Generate mock invoice items
 * @param {number} invoiceId - Invoice ID
 * @param {number} count - Number of items
 * @returns {Array} Array of mock invoice items
 */
function generateMockInvoiceItems(invoiceId, count) {
  const items = [];
  const productNames = [
    'Sữa dưỡng thể cấy Nuticare Smarta Green hương cam 110ml',
    'Thực phẩm chức năng Nuticare Calcium',
    'Sữa phát triển đầy đủ',
    'Bình sữa Pigeon 240ml',
    'Tã bỉm Pampers size M',
    'Khăn ướt Bobby 100 tờ',
    'Sữa bột Similac IQ 4 900g'
  ];

  for (let i = 0; i < count; i++) {
    const quantity = chance.integer({ min: 1, max: 10 });
    const unitPrice = chance.integer({ min: 50000, max: 500000 });
    const discount = chance.integer({ min: 0, max: 10000 });
    const taxRate = 10;
    const amount = quantity * unitPrice - discount;
    const taxAmount = Math.round(amount * taxRate / 100);
    const totalAmount = amount + taxAmount;

    items.push({
      id: i + 1,
      invoiceId,
      goodsId: chance.integer({ min: 1, max: 1000 }),
      goodsCode: `HG${chance.integer({ min: 1000, max: 9999 })}`,
      goodsName: productNames[chance.integer({ min: 0, max: productNames.length - 1 })],
      unit: 'Hộp',
      quantity,
      unitPrice,
      discount,
      taxRate,
      taxAmount,
      totalAmount
    });
  }

  return items;
}

/**
 * Filter mock invoices
 * @param {Array} invoices - Array of invoices
 * @param {Object} filters - Filter criteria
 * @returns {Object} Filtered invoices with pagination
 */
export function filterMockInvoices(invoices, filters = {}) {
  let filtered = [...invoices];

  // Apply search filter
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filtered = filtered.filter(
      (invoice) =>
        invoice.invoiceNumber?.toLowerCase().includes(searchLower) ||
        invoice.orderCode?.toLowerCase().includes(searchLower) ||
        invoice.customer?.name?.toLowerCase().includes(searchLower)
    );
  }

  // Apply status filter
  if (filters.status && filters.status !== 'all') {
    filtered = filtered.filter((invoice) => invoice.status === filters.status);
  }

  // Apply payment status filter
  if (filters.paymentStatus && filters.paymentStatus !== 'all') {
    filtered = filtered.filter((invoice) => invoice.paymentStatus === filters.paymentStatus);
  }

  // Apply isIssued filter
  if (filters.isIssued !== undefined && filters.isIssued !== null && filters.isIssued !== 'all') {
    const isIssuedBool = filters.isIssued === true || filters.isIssued === 'true';
    filtered = filtered.filter((invoice) => invoice.isIssued === isIssuedBool);
  }

  // Apply date range filter
  if (filters.startDate) {
    const startDate = new Date(filters.startDate);
    filtered = filtered.filter((invoice) => new Date(invoice.invoiceDate) >= startDate);
  }

  if (filters.endDate) {
    const endDate = new Date(filters.endDate);
    endDate.setHours(23, 59, 59, 999); // End of day
    filtered = filtered.filter((invoice) => new Date(invoice.invoiceDate) <= endDate);
  }

  // Apply sorting
  const sortBy = filters.sortBy || 'createdAt';
  const sortDirection = filters.sortDirection || 'desc';
  
  filtered.sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];
    
    // Handle nested properties
    if (sortBy.includes('.')) {
      const keys = sortBy.split('.');
      aValue = keys.reduce((obj, key) => obj?.[key], a);
      bValue = keys.reduce((obj, key) => obj?.[key], b);
    }
    
    // Handle date sorting
    if (sortBy.includes('Date') || sortBy.includes('At')) {
      aValue = new Date(aValue).getTime();
      bValue = new Date(bValue).getTime();
    }
    
    if (sortDirection === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  // Apply pagination
  const page = filters.page || 1;
  const pageSize = filters.pageSize || 10;
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedData = filtered.slice(startIndex, endIndex);

  return {
    content: paginatedData,
    page: page - 1, // Convert to 0-based
    pageSize,
    totalElements: filtered.length,
    totalPages: Math.ceil(filtered.length / pageSize)
  };
}
