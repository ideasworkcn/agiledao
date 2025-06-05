import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import moment from "moment";
import { Product } from "@/types/Model";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <Card className="col-span-full lg:col-span-4 bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-300 h-full">
      <CardHeader className="border-b border-gray-200 dark:border-gray-700">
        <CardTitle className="text-xl font-bold text-gray-800 dark:text-gray-100">
          {product?.name}
        </CardTitle>
        <div className="flex items-center gap-2 mt-2">
          <span className="px-2 py-1 text-sm rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
            {product?.status}
          </span>
          {product?.tags && (
            <span className="px-2 py-1 text-sm rounded-full bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200">
              {product?.tags}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6">
        <div className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
          {product?.description}
        </div>
        <div className="mt-4 space-y-2">
          {product?.start_date && (
            <div className="text-sm text-gray-600 dark:text-gray-300">
              开始时间: {moment(product?.start_date).format('YYYY-MM-DD')}
            </div>
          )}
          {product?.due_date && (
            <div className="text-sm text-gray-600 dark:text-gray-300">
              截止时间: {moment(product?.due_date).format('YYYY-MM-DD')}
            </div>
          )}
          {product?.manager && (
            <div className="text-sm text-gray-600 dark:text-gray-300">
              负责人: {product?.manager}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
