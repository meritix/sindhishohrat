-- CreateEnum
CREATE TYPE "ExamType" AS ENUM ('UPSC', 'NEET', 'JEE_MAINS', 'JEE_ADVANCED', 'CA', 'CLAT', 'GATE', 'NDA', 'SSC', 'BANKING', 'OTHER');

-- CreateEnum
CREATE TYPE "AchievementStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');

-- CreateTable
CREATE TABLE "achievements" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "examType" "ExamType" NOT NULL,
    "examName" TEXT,
    "rank" INTEGER,
    "year" INTEGER NOT NULL,
    "description" TEXT,
    "proofUrl" TEXT,
    "status" "AchievementStatus" NOT NULL DEFAULT 'PENDING',
    "verificationNote" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "achievements_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "achievements" ADD CONSTRAINT "achievements_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
