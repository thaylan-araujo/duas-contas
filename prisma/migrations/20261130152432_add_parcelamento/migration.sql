-- CreateEnum
CREATE TYPE "TipoRecorrencia" AS ENUM ('FIXA', 'PARCELADA');

-- AlterTable
ALTER TABLE "FixedAccount" ADD COLUMN     "local" TEXT,
ADD COLUMN     "parcelaInicioMonth" TEXT,
ADD COLUMN     "recorrencia" "TipoRecorrencia" NOT NULL DEFAULT 'FIXA',
ADD COLUMN     "totalParcelas" INTEGER;

