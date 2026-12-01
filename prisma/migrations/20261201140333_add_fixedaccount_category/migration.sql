-- AlterTable
ALTER TABLE "FixedAccount" ADD COLUMN     "categoryId" TEXT;

-- AddForeignKey
ALTER TABLE "FixedAccount" ADD CONSTRAINT "FixedAccount_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

