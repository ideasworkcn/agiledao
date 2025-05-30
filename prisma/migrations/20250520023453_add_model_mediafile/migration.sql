-- CreateTable
CREATE TABLE "MediaFile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "type" TEXT,
    "size" INTEGER,
    "url" TEXT,
    "created_at" TEXT,
    "product_id" TEXT NOT NULL,
    CONSTRAINT "MediaFile_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "MediaFile_product_id_idx" ON "MediaFile"("product_id");
