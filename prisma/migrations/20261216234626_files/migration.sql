-- AlterTable
ALTER TABLE `roles` ADD COLUMN `allowFixedAssetDelete` BOOLEAN NULL DEFAULT false,
    ADD COLUMN `allowInventorySystemView` BOOLEAN NULL DEFAULT false,
    ADD COLUMN `allowRequestForPurchaseDelete` BOOLEAN NULL DEFAULT false,
    ADD COLUMN `allowUMDelete` BOOLEAN NULL DEFAULT false;

-- CreateTable
CREATE TABLE `files` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fileName` VARCHAR(191) NOT NULL,
    `originalName` VARCHAR(191) NOT NULL,
    `destination` VARCHAR(191) NULL,
    `assetId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `mimeType` VARCHAR(191) NOT NULL,
    `size` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `files` ADD CONSTRAINT `files_assetId_fkey` FOREIGN KEY (`assetId`) REFERENCES `inventoryItems`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
