-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "password" TEXT,
    "name" TEXT,
    "position" TEXT,
    "role" TEXT,
    "hourly_rate" INTEGER,
    "created_at" TEXT,
    "status" TEXT
);

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "description" TEXT,
    "manager" TEXT,
    "start_date" TEXT,
    "due_date" TEXT,
    "status" TEXT,
    "tags" TEXT
);

-- CreateTable
CREATE TABLE "Epic" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "product_id" TEXT,
    "name" TEXT,
    "px" INTEGER
);

-- CreateTable
CREATE TABLE "Feature" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "px" INTEGER,
    "epic_id" TEXT,
    CONSTRAINT "Feature_epic_id_fkey" FOREIGN KEY ("epic_id") REFERENCES "Epic" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UserStory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "number" INTEGER,
    "name" TEXT,
    "importance" INTEGER,
    "estimate" INTEGER,
    "howtodemo" TEXT,
    "px" INTEGER,
    "fzr" TEXT,
    "status" TEXT,
    "feature_id" TEXT,
    "product_id" TEXT,
    CONSTRAINT "UserStory_feature_id_fkey" FOREIGN KEY ("feature_id") REFERENCES "Feature" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "UserStory_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Sprint" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "product_id" TEXT,
    "name" TEXT,
    "goal" TEXT,
    "start_date" TEXT,
    "end_date" TEXT,
    "demo_date" TEXT,
    "estimate_velocity" INTEGER,
    "actual_velocity" INTEGER,
    "daily_standup" TEXT,
    "sprint_review" TEXT,
    "review_summary" TEXT,
    "status" TEXT
);

-- CreateTable
CREATE TABLE "SprintUserStory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_story_id" TEXT NOT NULL,
    "sprint_id" TEXT NOT NULL,
    CONSTRAINT "SprintUserStory_sprint_id_fkey" FOREIGN KEY ("sprint_id") REFERENCES "Sprint" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SprintUserStory_user_story_id_fkey" FOREIGN KEY ("user_story_id") REFERENCES "UserStory" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Task" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "description" TEXT,
    "product_id" TEXT,
    "user_story_id" TEXT,
    "sprint_id" TEXT,
    "member_id" TEXT,
    "assigner_id" TEXT,
    "px" INTEGER,
    "estimated_hours" INTEGER,
    "hours" INTEGER,
    "start_time" TEXT,
    "end_time" TEXT,
    "create_time" TEXT,
    "status" TEXT,
    CONSTRAINT "Task_assigner_id_fkey" FOREIGN KEY ("assigner_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Task_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Task_user_story_id_fkey" FOREIGN KEY ("user_story_id") REFERENCES "UserStory" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProductCopy" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cjsj" TEXT,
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
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Epic_product_id_idx" ON "Epic"("product_id");

-- CreateIndex
CREATE INDEX "Epic_px_idx" ON "Epic"("px");

-- CreateIndex
CREATE INDEX "Feature_epic_id_idx" ON "Feature"("epic_id");

-- CreateIndex
CREATE INDEX "Feature_px_idx" ON "Feature"("px");

-- CreateIndex
CREATE INDEX "Feature_epic_id_px_idx" ON "Feature"("epic_id", "px");

-- CreateIndex
CREATE INDEX "UserStory_feature_id_idx" ON "UserStory"("feature_id");

-- CreateIndex
CREATE INDEX "UserStory_px_idx" ON "UserStory"("px");

-- CreateIndex
CREATE INDEX "UserStory_status_idx" ON "UserStory"("status");

-- CreateIndex
CREATE INDEX "UserStory_fzr_idx" ON "UserStory"("fzr");

-- CreateIndex
CREATE INDEX "UserStory_feature_id_px_idx" ON "UserStory"("feature_id", "px");

-- CreateIndex
CREATE INDEX "UserStory_product_id_fkey" ON "UserStory"("product_id");

-- CreateIndex
CREATE INDEX "SprintUserStory_user_story_id_idx" ON "SprintUserStory"("user_story_id");

-- CreateIndex
CREATE INDEX "SprintUserStory_sprint_id_idx" ON "SprintUserStory"("sprint_id");

-- CreateIndex
CREATE UNIQUE INDEX "SprintUserStory_user_story_id_sprint_id_key" ON "SprintUserStory"("user_story_id", "sprint_id");

-- CreateIndex
CREATE INDEX "Task_product_id_idx" ON "Task"("product_id");

-- CreateIndex
CREATE INDEX "Task_user_story_id_idx" ON "Task"("user_story_id");

-- CreateIndex
CREATE INDEX "Task_sprint_id_idx" ON "Task"("sprint_id");

-- CreateIndex
CREATE INDEX "Task_member_id_idx" ON "Task"("member_id");

-- CreateIndex
CREATE INDEX "Task_assigner_id_idx" ON "Task"("assigner_id");

-- CreateIndex
CREATE INDEX "Task_status_idx" ON "Task"("status");

-- CreateIndex
CREATE INDEX "ProductCopy_topic_id_product_id_idx" ON "ProductCopy"("topic_id", "product_id");

-- CreateIndex
CREATE INDEX "ProductTopic_product_id_idx" ON "ProductTopic"("product_id");

-- CreateIndex
CREATE INDEX "MediaFile_product_id_idx" ON "MediaFile"("product_id");
