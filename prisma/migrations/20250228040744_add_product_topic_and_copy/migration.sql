-- CreateTable
CREATE TABLE "ProductCopy" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cjsj" DATETIME,
    "content" TEXT,
    "intro" TEXT,
    "pxh" INTEGER,
    "status" TEXT,
    "title" TEXT,
    "topic_id" TEXT,
    "topic_name" TEXT,
    "md_content" TEXT,
    "product_id" TEXT NOT NULL,
    CONSTRAINT "ProductCopy_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "ProductTopic" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProductTopic" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "pxh" INTEGER,
    "user_id" TEXT,
    "product_id" TEXT NOT NULL
);

-- CreateIndex
CREATE INDEX "ProductCopy_topic_id_product_id_idx" ON "ProductCopy"("topic_id", "product_id");

-- CreateIndex
CREATE INDEX "ProductTopic_product_id_idx" ON "ProductTopic"("product_id");
