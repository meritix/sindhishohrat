-- CreateEnum
CREATE TYPE "ListingType" AS ENUM ('SELL', 'BUY', 'EXCHANGE', 'FREE');

-- CreateEnum
CREATE TYPE "ListingCondition" AS ENUM ('NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR');

-- CreateEnum
CREATE TYPE "ListingStatus" AS ENUM ('AVAILABLE', 'RESERVED', 'SOLD');

-- CreateEnum
CREATE TYPE "MarketCategory" AS ENUM ('ELECTRONICS', 'FURNITURE', 'CLOTHING', 'VEHICLES', 'PROPERTY', 'BOOKS', 'FOOD', 'SERVICES', 'MATRIMONIAL', 'OTHER');

-- CreateTable
CREATE TABLE "market_listings" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "type" "ListingType" NOT NULL DEFAULT 'SELL',
    "category" "MarketCategory" NOT NULL DEFAULT 'OTHER',
    "condition" "ListingCondition",
    "price" DOUBLE PRECISION,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "images" TEXT,
    "city" TEXT NOT NULL,
    "state" TEXT,
    "phone" TEXT,
    "status" "ListingStatus" NOT NULL DEFAULT 'AVAILABLE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "sellerId" TEXT NOT NULL,

    CONSTRAINT "market_listings_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "market_listings" ADD CONSTRAINT "market_listings_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
