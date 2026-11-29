export { apiClient } from './apiClient';
export type { RequestOptions } from './apiClient';
export { authService } from './auth';
export type { SendOtpPayload, VerifyOtpPayload, AuthUser, AuthUserRole, AuthResponseData } from './auth';
export { categoryService } from './categories';
export type {
  Category,
  CategoryStatus,
  ListCategoriesParams,
  CreateCategoryPayload,
  UpdateCategoryPayload,
  CategoryImageContentType,
  PresignedUpload,
} from './categories';
export { attributeService, attributeSupportsColor } from './attributes';
export type {
  Attribute,
  AttributeValue,
  ListAttributesParams,
  ListAttributeValuesParams,
  CreateAttributePayload,
  UpdateAttributePayload,
  CreateAttributeValuePayload,
  UpdateAttributeValuePayload,
} from './attributes';
export { productService } from './products';
export type {
  ProductStatus,
  ProductVariantStatus,
  ProductCategorySummary,
  ProductAttributeSummary,
  ProductAttributeValueSummary,
  Inventory,
  VariantAttribute,
  ProductVariant,
  ProductImage,
  ProductListItem,
  ProductDetail,
  ListProductsParams,
  VariantInventoryInput,
  CreateVariantPayload,
  CreateProductPayload,
  UpdateProductPayload,
  UpdateVariantPayload,
  SetInventoryPayload,
  AdjustInventoryPayload,
  ProductImageContentType,
  CreateProductImagePayload,
  UpdateProductImagePayload,
  BulkUploadErrorItem,
  BulkUploadResult,
  BulkUploadResponse,
} from './products';
export { couponService } from './coupons';
export type {
  CouponStatus,
  CouponDiscountType,
  CouponScope,
  CouponValidity,
  CouponCatalogTarget,
  CouponListItem,
  CouponDetail,
  CouponUsage,
  ListCouponsParams,
  ListCouponUsagesParams,
  CreateCouponPayload,
  UpdateCouponPayload,
} from './coupons';
export { orderService } from './orders';
export type {
  OrderListResponse,
  OrderDetailResponse,
  ShipmentResponse,
  PaymentItemResponse,
} from './orders';
export { analyticsService } from './analytics';
export type { DashboardAnalyticsData, AnalyticsDateRangeQuery } from './analytics';
export { bannerService } from './banners';
export type {
  AdminBannerItem,
  CreateBannerPayload,
  UpdateBannerPayload,
  BannerUploadUrlPayload,
  PresignedUploadResponse,
} from './banners';

export { inventoryService } from './inventory';
export { customerService } from './customers';
