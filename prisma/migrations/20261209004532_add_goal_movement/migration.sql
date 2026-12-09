-- CreateEnum
CREATE TYPE "GoalMovementTipo" AS ENUM ('APORTE', 'RETIRADA');

-- AlterTable
ALTER TABLE "Goal" ADD COLUMN     "icon" TEXT;

-- CreateTable
CREATE TABLE "GoalMovement" (
    "id" TEXT NOT NULL,
    "goalId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tipo" "GoalMovementTipo" NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "date" DATE NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GoalMovement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GoalMovement_goalId_idx" ON "GoalMovement"("goalId");

-- AddForeignKey
ALTER TABLE "GoalMovement" ADD CONSTRAINT "GoalMovement_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "Goal"("id") ON DELETE CASCADE ON UPDATE CASCADE;
