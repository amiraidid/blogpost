/*
  Warnings:

  - You are about to drop the column `alt_text` on the `Media` table. All the data in the column will be lost.
  - You are about to drop the column `url` on the `Media` table. All the data in the column will be lost.
  - Added the required column `filePublicId` to the `Media` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fileUrl` to the `Media` table without a default value. This is not possible if the table is not empty.
  - Added the required column `version` to the `Media` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Media" DROP CONSTRAINT "Media_uploaderId_fkey";

-- AlterTable
ALTER TABLE "Media" DROP COLUMN "alt_text",
DROP COLUMN "url",
ADD COLUMN     "filePublicId" TEXT NOT NULL,
ADD COLUMN     "fileUrl" TEXT NOT NULL,
ADD COLUMN     "version" INTEGER NOT NULL;
