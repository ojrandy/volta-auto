-- CreateEnum
CREATE TYPE "Availability" AS ENUM ('AVAILABLE', 'RESERVED', 'SOLD');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('NEW', 'AWAITING_PAYMENT', 'PROOF_SUBMITTED', 'DEPOSIT_PAID', 'PAID', 'DISPATCHED', 'DELIVERED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "Fulfilment" AS ENUM ('DELIVERY', 'PICKUP');

-- CreateEnum
CREATE TYPE "ProofStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "availability" "Availability" NOT NULL DEFAULT 'AVAILABLE',
ADD COLUMN     "oneOff" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "Order" (
    "id" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'NEW',
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "fulfilment" "Fulfilment" NOT NULL DEFAULT 'DELIVERY',
    "preferredMethod" TEXT NOT NULL,
    "customerNote" TEXT,
    "subtotal" INTEGER NOT NULL,
    "discount" INTEGER NOT NULL DEFAULT 0,
    "deliveryFee" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL,
    "depositDue" INTEGER NOT NULL DEFAULT 0,
    "amountPaid" INTEGER NOT NULL DEFAULT 0,
    "paymentMethodId" TEXT,
    "message" TEXT,
    "adminNote" TEXT,
    "termsVersion" TEXT NOT NULL,
    "termsAcceptedAt" TIMESTAMP(3) NOT NULL,
    "holdUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrderItem" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "productId" TEXT,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "options" JSONB NOT NULL,
    "unitPrice" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "oneOff" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentProof" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "contentType" TEXT NOT NULL,
    "amountClaimed" INTEGER NOT NULL,
    "status" "ProofStatus" NOT NULL DEFAULT 'PENDING',
    "amountReceived" INTEGER,
    "rejectReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PaymentProof_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentMethod" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "group" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "details" TEXT NOT NULL DEFAULT '',
    "countries" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "sort" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "PaymentMethod_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Order_number_key" ON "Order"("number");

-- CreateIndex
CREATE INDEX "Order_status_createdAt_idx" ON "Order"("status", "createdAt");

-- CreateIndex
CREATE INDEX "OrderItem_orderId_idx" ON "OrderItem"("orderId");

-- CreateIndex
CREATE INDEX "PaymentProof_orderId_idx" ON "PaymentProof"("orderId");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_paymentMethodId_fkey" FOREIGN KEY ("paymentMethodId") REFERENCES "PaymentMethod"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentProof" ADD CONSTRAINT "PaymentProof_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Payment methods start switched off; the admin adds account details and turns them on.
INSERT INTO "PaymentMethod" ("id", "name", "group", "sort") VALUES
('domestic-bank-transfer', 'Domestic bank transfer', 'Bank', 10),
('international-wire-swift', 'International wire (SWIFT)', 'Bank', 20),
('sepa-transfer', 'SEPA transfer', 'Bank', 30),
('ach-transfer', 'ACH transfer', 'Bank', 40),
('uk-faster-payments', 'UK Faster Payments', 'Bank', 50),
('interac-e-transfer', 'Interac e-Transfer', 'Bank', 60),
('zelle', 'Zelle', 'US apps', 70),
('venmo', 'Venmo', 'US apps', 80),
('cash-app', 'Cash App', 'US apps', 90),
('apple-cash', 'Apple Cash', 'US apps', 100),
('chime', 'Chime', 'US apps', 110),
('paypal', 'PayPal', 'Wallets', 120),
('wise', 'Wise', 'Wallets', 130),
('revolut', 'Revolut', 'Wallets', 140),
('payoneer', 'Payoneer', 'Wallets', 150),
('skrill', 'Skrill', 'Wallets', 160),
('neteller', 'Neteller', 'Wallets', 170),
('western-union', 'Western Union', 'Remittance', 180),
('moneygram', 'MoneyGram', 'Remittance', 190),
('remitly', 'Remitly', 'Remittance', 200),
('worldremit', 'WorldRemit', 'Remittance', 210),
('mtn-momo', 'MTN MoMo', 'Mobile money', 220),
('orange-money', 'Orange Money', 'Mobile money', 230),
('m-pesa', 'M-Pesa', 'Mobile money', 240),
('airtel-money', 'Airtel Money', 'Mobile money', 250),
('upi', 'UPI', 'Asia', 260),
('alipay', 'Alipay', 'Asia', 270),
('wechat-pay', 'WeChat Pay', 'Asia', 280),
('gcash', 'GCash', 'Asia', 290),
('bitcoin', 'Bitcoin', 'Crypto', 300),
('usdt', 'USDT', 'Crypto', 310),
('usdc', 'USDC', 'Crypto', 320),
('cash-on-pickup', 'Cash on pickup', 'Other', 330),
('cashier-s-check', 'Cashier''s check', 'Other', 340),
('money-order', 'Money order', 'Other', 350),
('financing', 'Financing', 'Other', 360);

-- Vehicles on used-inventory and shop listings are single units.
UPDATE "Product" p SET "oneOff" = true FROM "Category" c
WHERE p."categoryId" = c."id"
  AND (c."kind" = 'INVENTORY' OR (c."kind" = 'SHOP' AND c."slug" IN ('golf-carts','electric-bikes','banshees','atvs-utvs','dirt-bikes','mini-bikes-go-karts','cars')));
