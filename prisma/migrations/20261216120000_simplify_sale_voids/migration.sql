-- Follow-up to 20261215120000_feedback_20_dec, after review.
-- 1. A void's reason and who did it live on its sale_adjustments row; the copies on sales and
--    sale_items are dropped. No code reads or writes them yet, so dropping is safe in one step.
-- 2. The trigram index on products.name is dropped: at ~3,000 products a fuzzy search without it
--    takes milliseconds. The pg_trgm extension stays for similarity().

-- DropForeignKey
ALTER TABLE "sales" DROP CONSTRAINT "sales_voided_by_id_fkey";

-- DropIndex
DROP INDEX "products_name_trgm_idx";

-- AlterTable
ALTER TABLE "sale_items" DROP COLUMN "void_reason";

-- AlterTable
ALTER TABLE "sales" DROP COLUMN "void_reason",
DROP COLUMN "voided_by_id";

