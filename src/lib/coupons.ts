/** Coupons are valid through 31 December 2026, US Eastern time. */
export const COUPON_END = Date.parse("2027-01-01T00:00:00-05:00");
export const couponsActive = () => Date.now() < COUPON_END;
