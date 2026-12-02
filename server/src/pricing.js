export const VALID_COUPONS = new Set(['SAVE10', 'FLAT100']);

export function isValidCoupon(coupon = '') {
  if (coupon === '' || coupon === undefined || coupon === null) return true;
  if (typeof coupon !== 'string') return false;
  const code = coupon.trim().toUpperCase();
  return !code || VALID_COUPONS.has(code);
}

export function summarizeCart(items, coupon = '') {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  let discount = 0;
  const code = typeof coupon === 'string' ? coupon.trim().toUpperCase() : '';
  if (code === 'SAVE10') discount = Math.round(subtotal * 0.1);
  if (code === 'FLAT100') discount = Math.min(subtotal, 100);
  const total = Math.max(0, subtotal - discount);
  return { subtotal, discount, total, couponApplied: discount > 0 ? code : '' };
}
