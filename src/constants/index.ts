export const APP_ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  CATEGORIES: '/categories',
  CATEGORY_NEW: '/categories/new',
  categoryEdit: (id: string) => `/categories/${id}/edit`,
  ATTRIBUTES: '/attributes',
  ATTRIBUTE_NEW: '/attributes/new',
  attributeDetail: (id: string) => `/attributes/${id}`,
  attributeEdit: (id: string) => `/attributes/${id}/edit`,
  PRODUCTS: '/products',
  PRODUCT_NEW: '/products/new',
  productDetail: (id: string) => `/products/${id}`,
  productEdit: (id: string) => `/products/${id}/edit`,
  COUPONS: '/coupons',
  COUPON_NEW: '/coupons/new',
  couponDetail: (id: string) => `/coupons/${id}`,
  couponEdit: (id: string) => `/coupons/${id}/edit`,
  ORDERS: '/orders',
  orderDetail: (id: string) => `/orders/${id}`,
  CUSTOMERS: '/customers',
  customerDetail: (id: string) => `/customers/${id}`,
  INVENTORY: '/inventory',
  INVENTORY_MOVEMENTS: '/inventory/movements',
  inventoryDetail: (variantId: string) => `/inventory/${variantId}`,
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'admin_access_token',
  SESSION_USER: 'admin_session_user',
} as const;

/** Matches Backend `requireRole(['admin'])`. */
export const ADMIN_ROLE = 'admin';

/** Matches Backend `sendOtpSchema` / `verifyOtpSchema`. */
export const AUTH_CONSTRAINTS = {
  MIN_MOBILE_DIGITS: 4,
  OTP_LENGTH: 6,
  DEFAULT_COUNTRY_CODE: '+91',
  RESEND_SECONDS: 60,
} as const;

/**
 * Matches Backend `PAGINATION` defaults.
 * List requests must stay within Backend `min 1` / `MAX_LIMIT 100`.
 */
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

/**
 * Matches Backend category validation and `CATEGORY_IMAGE` constants.
 * Frontend checks are UX-only; Backend remains authoritative.
 */
export const CATEGORY_CONSTRAINTS = {
  NAME_MAX: 100,
  DESCRIPTION_MAX: 2000,
  SEARCH_MAX: 100,
} as const;

export const CATEGORY_IMAGE = {
  MAX_BYTES: 5 * 1024 * 1024,
  PURPOSE: 'category_image',
  ALLOWED_MIME_TYPES: ['image/jpeg', 'image/png', 'image/webp'] as const,
} as const;

export const CATEGORY_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const;

/**
 * Matches Backend `ATTRIBUTE` constants and AttributeValue.colorCode (VarChar 7).
 * Frontend checks are UX-only; Backend remains authoritative.
 */
export const ATTRIBUTE_CONSTRAINTS = {
  NAME_MAX: 100,
  VALUE_MAX: 100,
  SEARCH_MAX: 100,
  COLOR_CODE_PATTERN: /^#[0-9A-Fa-f]{6}$/,
} as const;

/**
 * Matches Backend `PRODUCT` and `PRODUCT_IMAGE` constants.
 * Frontend checks are UX-only; Backend remains authoritative.
 */
export const PRODUCT_CONSTRAINTS = {
  NAME_MAX: 200,
  DESCRIPTION_MAX: 10000,
  SKU_MAX: 64,
  SEARCH_MAX: 100,
  ALT_TEXT_MAX: 255,
  COLOR_ATTRIBUTE_SLUG: 'color',
  VARIANT_MAX: 100,
  SKU_PATTERN: /^[A-Za-z0-9][A-Za-z0-9\-_]*$/,
  MONEY_PATTERN: /^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/,
} as const;

export const PRODUCT_IMAGE = {
  MAX_BYTES: 5 * 1024 * 1024,
  PURPOSE: 'product_image',
  ALLOWED_MIME_TYPES: ['image/jpeg', 'image/png', 'image/webp'] as const,
} as const;

export const PRODUCT_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const;

export const PRODUCT_VARIANT_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const;

/**
 * Matches Backend `COUPON` constants and admin coupon validation.
 * Frontend checks are UX-only; Backend remains authoritative.
 */
export const COUPON_CONSTRAINTS = {
  CODE_MIN: 3,
  CODE_MAX: 50,
  SEARCH_MAX: 50,
  CODE_PATTERN: /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/,
  MAX_MAPPINGS: 100,
  PERCENTAGE_MAX: 100,
  MONEY_PATTERN: /^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/,
} as const;

export const COUPON_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const;

export const COUPON_DISCOUNT_TYPE = {
  PERCENTAGE: 'PERCENTAGE',
  FIXED_AMOUNT: 'FIXED_AMOUNT',
} as const;

export const COUPON_SCOPE = {
  CART: 'CART',
  PRODUCT: 'PRODUCT',
  CATEGORY: 'CATEGORY',
} as const;

export const COUPON_VALIDITY = {
  CURRENT: 'CURRENT',
  UPCOMING: 'UPCOMING',
  EXPIRED: 'EXPIRED',
} as const;


export const ORDER_STATUS = {
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  CONFIRMED: 'CONFIRMED',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;

export const PAYMENT_METHOD = {
  COD: 'COD',
  RAZORPAY: 'RAZORPAY',
} as const;

export const PAYMENT_STATUS = {
  PENDING: 'PENDING',
  AUTHORIZED: 'AUTHORIZED',
  PAID: 'PAID',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
} as const;

export const SHIPMENT_STATUS = {
  NOT_BOOKED: 'NOT_BOOKED',
  BOOKED: 'BOOKED',
  PICKED_UP: 'PICKED_UP',
  IN_TRANSIT: 'IN_TRANSIT',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;

export const STOCK_STATUS = {
  ALL: 'ALL',
  IN_STOCK: 'IN_STOCK',
  LOW_STOCK: 'LOW_STOCK',
  OUT_OF_STOCK: 'OUT_OF_STOCK',
} as const;

export const INVENTORY_ADJUSTMENT_ACTIONS = {
  ADD: 'ADD',
  REMOVE: 'REMOVE',
  SET: 'SET',
  CORRECTION: 'CORRECTION',
} as const;

export const INVENTORY_MOVEMENT_TYPES = {
  STOCK_RECEIVED: 'STOCK_RECEIVED',
  MANUAL_ADJUSTMENT: 'MANUAL_ADJUSTMENT',
  STOCK_CORRECTION: 'STOCK_CORRECTION',
  ORDER_PLACED: 'ORDER_PLACED',
  ORDER_RESERVED: 'ORDER_RESERVED',
  ORDER_RELEASED: 'ORDER_RELEASED',
  ORDER_CANCELLED: 'ORDER_CANCELLED',
  REFUND_RESTOCKED: 'REFUND_RESTOCKED',
} as const;
