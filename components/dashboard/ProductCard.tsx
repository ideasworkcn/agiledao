import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import moment from "moment";
import { Product } from "@/types/Model";
import { CalendarDays, Clock, User, Tag } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  // 计算项目剩余天数
  const getDaysRemaining = () => {
    if (!product?.due_date) return null;
    const today = moment();
    const dueDate = moment(product.due_date);
    return dueDate.diff(today, 'days');
  }

  const daysRemaining = getDaysRemaining();

  return (
    <Card className="col-span-full lg:col-span-4 bg-white dark:bg-gray-800 shadow hover:shadow-lg transition-all duration-300 h-full">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            {product?.name}
          </CardTitle>
          <span className={`px-3 py-1 text-xs font-medium rounded-full ${
            product?.status === '进行中' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
            product?.status === '已完成' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
            'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
          }`}>
            {product?.status}
          </span>
        </div>
        
        {product?.tags && (
          <div className="flex items-center gap-1 mt-2">
            <Tag size={14} className="text-gray-500" />
            <span className="text-xs text-gray-600 dark:text-gray-300">
              {product.tags}
            </span>
          </div>
        )}
      </CardHeader>

      <CardContent className="pt-0">
        <div className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-4">
          {product?.description}
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2">
            <CalendarDays size={16} className="text-gray-500" />
            <span className="text-xs text-gray-600 dark:text-gray-300">
              {product?.start_date ? moment(product.start_date).format('MM/DD') : '未设置'} - {product?.due_date ? moment(product.due_date).format('MM/DD') : '未设置'}
            </span>
          </div>
          
          {daysRemaining !== null && (
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-gray-500" />
              <span className={`text-xs font-medium ${
                daysRemaining < 0 ? 'text-red-600' :
                daysRemaining < 7 ? 'text-yellow-600' :
                'text-green-600'
              }`}>
                {daysRemaining < 0 ? '已逾期' : `剩余 ${daysRemaining} 天`}
              </span>
            </div>
          )}
          
          {product?.manager && (
            <div className="flex items-center gap-2">
              <User size={16} className="text-gray-500" />
              <span className="text-xs text-gray-600 dark:text-gray-300">
                {product.manager}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
