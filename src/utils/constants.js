const ROLES=['user','admin'];
const SEASONS=['winter','summer','all'];
const ORDER_STATUSES=['pending','preparing','shipped','delivered','rejected','cancelled_by_admin','cancelled_by_user','refund'];
// In these statuses the stock is back in the store and the order is not a sale.
const CLOSED_STATUSES=['rejected','cancelled_by_admin','cancelled_by_user','refund'];
const TESTIMONIAL_STATUSES=['pending','accepted','rejected'];
const PAGE_SLUGS=['terms-and-conditions','privacy','copyrights'];
const SOCIAL_PLATFORMS=['facebook','instagram','tiktok','x','youtube','whatsapp','pinterest','linkedin'];
const LOW_STOCK=3;
const MAX_QTY=50;

module.exports={ROLES,SEASONS,ORDER_STATUSES,CLOSED_STATUSES,TESTIMONIAL_STATUSES,PAGE_SLUGS,SOCIAL_PLATFORMS,LOW_STOCK,MAX_QTY};
