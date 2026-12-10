-- CreateEnum
CREATE TYPE "DirecaoFixa" AS ENUM ('DESPESA', 'RECEITA');

-- AlterTable
ALTER TABLE "FixedAccount" ADD COLUMN     "direcao" "DirecaoFixa" NOT NULL DEFAULT 'DESPESA';
