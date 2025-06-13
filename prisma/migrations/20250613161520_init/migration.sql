-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NULL,
    `name` VARCHAR(191) NULL,
    `position` VARCHAR(191) NULL,
    `role` VARCHAR(191) NULL,
    `created_at` VARCHAR(191) NULL,
    `status` VARCHAR(191) NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Product` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NULL,
    `description` VARCHAR(191) NULL,
    `manager` VARCHAR(191) NULL,
    `start_date` VARCHAR(191) NULL,
    `due_date` VARCHAR(191) NULL,
    `status` VARCHAR(191) NULL,
    `tags` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Epic` (
    `id` VARCHAR(191) NOT NULL,
    `product_id` VARCHAR(191) NULL,
    `name` VARCHAR(191) NULL,
    `px` INTEGER NULL,

    INDEX `Epic_product_id_idx`(`product_id`),
    INDEX `Epic_px_idx`(`px`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Feature` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NULL,
    `px` INTEGER NULL,
    `epic_id` VARCHAR(191) NULL,

    INDEX `Feature_epic_id_idx`(`epic_id`),
    INDEX `Feature_px_idx`(`px`),
    INDEX `Feature_epic_id_px_idx`(`epic_id`, `px`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `UserStory` (
    `id` VARCHAR(191) NOT NULL,
    `number` INTEGER NULL,
    `name` VARCHAR(191) NULL,
    `importance` INTEGER NULL,
    `estimate` INTEGER NULL,
    `howtodemo` LONGTEXT NULL,
    `px` INTEGER NULL,
    `fzr` VARCHAR(191) NULL,
    `status` VARCHAR(191) NULL,
    `feature_id` VARCHAR(191) NULL,
    `product_id` VARCHAR(191) NULL,

    INDEX `UserStory_feature_id_idx`(`feature_id`),
    INDEX `UserStory_px_idx`(`px`),
    INDEX `UserStory_status_idx`(`status`),
    INDEX `UserStory_fzr_idx`(`fzr`),
    INDEX `UserStory_feature_id_px_idx`(`feature_id`, `px`),
    INDEX `UserStory_product_id_fkey`(`product_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Sprint` (
    `id` VARCHAR(191) NOT NULL,
    `product_id` VARCHAR(191) NULL,
    `name` VARCHAR(191) NULL,
    `goal` VARCHAR(191) NULL,
    `start_date` VARCHAR(191) NULL,
    `end_date` VARCHAR(191) NULL,
    `demo_date` VARCHAR(191) NULL,
    `estimate_velocity` INTEGER NULL,
    `actual_velocity` INTEGER NULL,
    `daily_standup` VARCHAR(191) NULL,
    `sprint_review` VARCHAR(191) NULL,
    `review_summary` VARCHAR(191) NULL,
    `status` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SprintUserStory` (
    `id` VARCHAR(191) NOT NULL,
    `user_story_id` VARCHAR(191) NOT NULL,
    `sprint_id` VARCHAR(191) NOT NULL,

    INDEX `SprintUserStory_user_story_id_idx`(`user_story_id`),
    INDEX `SprintUserStory_sprint_id_idx`(`sprint_id`),
    UNIQUE INDEX `SprintUserStory_user_story_id_sprint_id_key`(`user_story_id`, `sprint_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Task` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NULL,
    `description` LONGTEXT NULL,
    `product_id` VARCHAR(191) NULL,
    `user_story_id` VARCHAR(191) NULL,
    `sprint_id` VARCHAR(191) NULL,
    `member_id` VARCHAR(191) NULL,
    `assigner_id` VARCHAR(191) NULL,
    `px` INTEGER NULL,
    `estimated_hours` INTEGER NULL,
    `hours` INTEGER NULL,
    `start_time` VARCHAR(191) NULL,
    `end_time` VARCHAR(191) NULL,
    `create_time` VARCHAR(191) NULL,
    `status` VARCHAR(191) NULL,

    INDEX `Task_product_id_idx`(`product_id`),
    INDEX `Task_user_story_id_idx`(`user_story_id`),
    INDEX `Task_sprint_id_idx`(`sprint_id`),
    INDEX `Task_member_id_idx`(`member_id`),
    INDEX `Task_assigner_id_idx`(`assigner_id`),
    INDEX `Task_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProductCopy` (
    `id` VARCHAR(191) NOT NULL,
    `cjsj` VARCHAR(191) NULL,
    `content` LONGTEXT NULL,
    `intro` VARCHAR(191) NULL,
    `pxh` INTEGER NULL,
    `status` VARCHAR(191) NULL,
    `title` VARCHAR(191) NULL,
    `topic_id` VARCHAR(191) NULL,
    `topic_name` VARCHAR(191) NULL,
    `md_content` LONGTEXT NULL,
    `product_id` VARCHAR(191) NOT NULL,

    INDEX `ProductCopy_topic_id_product_id_idx`(`topic_id`, `product_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProductTopic` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NULL,
    `pxh` INTEGER NULL,
    `user_id` VARCHAR(191) NULL,
    `product_id` VARCHAR(191) NOT NULL,

    INDEX `ProductTopic_product_id_idx`(`product_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MediaFile` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NULL,
    `type` VARCHAR(191) NULL,
    `size` INTEGER NULL,
    `url` VARCHAR(191) NULL,
    `created_at` VARCHAR(191) NULL,
    `product_id` VARCHAR(191) NOT NULL,

    INDEX `MediaFile_product_id_idx`(`product_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Feature` ADD CONSTRAINT `Feature_epic_id_fkey` FOREIGN KEY (`epic_id`) REFERENCES `Epic`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserStory` ADD CONSTRAINT `UserStory_feature_id_fkey` FOREIGN KEY (`feature_id`) REFERENCES `Feature`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserStory` ADD CONSTRAINT `UserStory_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `Product`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SprintUserStory` ADD CONSTRAINT `SprintUserStory_sprint_id_fkey` FOREIGN KEY (`sprint_id`) REFERENCES `Sprint`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SprintUserStory` ADD CONSTRAINT `SprintUserStory_user_story_id_fkey` FOREIGN KEY (`user_story_id`) REFERENCES `UserStory`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Task` ADD CONSTRAINT `Task_assigner_id_fkey` FOREIGN KEY (`assigner_id`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Task` ADD CONSTRAINT `Task_member_id_fkey` FOREIGN KEY (`member_id`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Task` ADD CONSTRAINT `Task_user_story_id_fkey` FOREIGN KEY (`user_story_id`) REFERENCES `UserStory`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductCopy` ADD CONSTRAINT `ProductCopy_topic_id_fkey` FOREIGN KEY (`topic_id`) REFERENCES `ProductTopic`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MediaFile` ADD CONSTRAINT `MediaFile_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
