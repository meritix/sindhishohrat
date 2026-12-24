-- CreateEnum
CREATE TYPE "DirectoryCategory" AS ENUM ('RESTAURANT', 'SHOP', 'DOCTOR', 'LAWYER', 'CA_FINANCE', 'REAL_ESTATE', 'TRAVEL', 'EDUCATION', 'TECHNOLOGY', 'BEAUTY', 'EVENTS_VENUE', 'OTHER');

-- CreateTable
CREATE TABLE "directory_listings" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" "DirectoryCategory" NOT NULL DEFAULT 'OTHER',
    "phone" TEXT,
    "email" TEXT,
    "website" TEXT,
    "address" TEXT,
    "city" TEXT NOT NULL,
    "state" TEXT,
    "country" TEXT NOT NULL DEFAULT 'India',
    "logoUrl" TEXT,
    "coverUrl" TEXT,
    "tags" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ownerId" TEXT NOT NULL,

    CONSTRAINT "directory_listings_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "directory_listings" ADD CONSTRAINT "directory_listings_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
