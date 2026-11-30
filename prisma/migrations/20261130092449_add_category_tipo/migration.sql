-- CreateEnum
CREATE TYPE "CategoriaTipo" AS ENUM ('CONTA', 'VARIAVEL');

-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "tipo" "CategoriaTipo" NOT NULL DEFAULT 'VARIAVEL';


-- Fase 12 backfill: categorias de obrigação da Casa viram CONTA (default já é VARIAVEL)
UPDATE "Category" SET "tipo" = 'CONTA' WHERE "empresaId" IS NULL AND "name" IN ('Contas fixas', 'Cartão', 'Parcelas');
