"use client"
/**
 * @license 敏捷之道软件
 * 商业用途必须获得书面授权
 * 侵权举报: ideaswork@qq.com
 * 法律依据:《计算机软件保护条例》第二十四条
 */
import StatisticsView from '@/components/worklog/StatisticsView'
import { User, TaskHourTableItem, Product } from '@/types/Model'
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {SearchInterface} from '@/components/worklog/SearchInterface'
import moment from 'moment';
import { Suspense } from 'react';



export default function AdminPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AdminPageContent />
    </Suspense>
  );
}

function AdminPageContent() {
  const [users, setUsers] = useState<User[]>([]);
  const [products,setProducts]=useState<Product[]>([]);
  const [workItems, setWorkItems] = useState<TaskHourTableItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<TaskHourTableItem[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const searchParams = useSearchParams();

  useEffect(() => {
    // Get user role once when component mounts
    const role = localStorage.getItem('user_role');
    setIsAdmin(role === 'Scrum Master');
    fetchUsers();
    fetchProducts();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/user');
      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchProducts = async()=>{
    try {
      const response = await fetch('/api/product');
      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }
      const data = await response.json();
      const searchParams = new URLSearchParams(window.location.search);
      const urlProductId = searchParams.get('product_id');
      
      // 如果URL中存在product_id参数，则只保留该产品
      if (urlProductId) {
        const filteredProduct = data.filter((product: Product) => product.id === urlProductId);
        setProducts(filteredProduct);
      } else {
        setProducts(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  }

  
  useEffect(() => {
    if (isAdmin === null) return; // Wait until role is determined
    
    const fetchTaskHours = async () => {
      try {
        const userId = !isAdmin ? localStorage.getItem('user_id') : null;
        const url = userId ? `/api/product/taskhours?user_id=${userId}` : '/api/product/taskhours';
        
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Failed to fetch task hours');
        }
        const data = await response.json();
        console.log(data);
        // 获取URL中的product_id参数

        const urlProductId = searchParams.get('product_id');
        // console.log(urlProductId);
        if (urlProductId) {
           // 过滤数据只保留指定product_id的记录
        const filteredData = data.filter((item: TaskHourTableItem) => item.product_id === urlProductId);
        // console.log(filteredData); // 打印过滤后的数据，用于调试
          setWorkItems(filteredData);
          setFilteredItems(filteredData);
        }else{
          setWorkItems(data);
          setFilteredItems(data);
        }
      
        
      } catch (error) {
        console.error('Error fetching task hours:', error);
      }
    };

    fetchTaskHours();
  }, [isAdmin]);


  const handleSearch = (params: URLSearchParams) => {
    const user_id = params.get('user_id');
    const start_date = params.get('start_date');
    const end_date = params.get('end_date');
    const product_id = params.get('product_id');

    const filtered = workItems.filter(item => {
      const itemDate = moment(item.create_time);
      
      return (!user_id || item.user_id === user_id) &&
             (!start_date || itemDate.isSameOrAfter(moment(start_date))) &&
             (!end_date || itemDate.isSameOrBefore(moment(end_date)))&&
             (!product_id || item.product_id === product_id);
    });
    
    setFilteredItems(filtered);
  }

  const handleExport = () => {
    const csv = [
      ['Date', 'Product', 'User Story', 'Task', 'Hours', 'Note', 'User ID'],
      ...filteredItems.map(item => [
        item.create_time,
        item.product,
        item.user_story,
        item.task,
        item.hours,
        item.note,
        item.user_id
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', 'work_statistics.csv')
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  return (
    <div className="container px-6  mx-auto py-10">
      <div className="flex items-center mb-4">
        <h1 className="text-2xl font-bold">团队工作统计</h1>
        {products.length > 0 && products[0].id && searchParams.get('product_id') && (
          <span className="ml-4 text-gray-600">
            - {products[0].name}
          </span>
        )}
      </div>
      <div className="space-y-6">
        <SearchInterface 
          isAdmin={isAdmin} 
          users={users} 
          products={products}
          onSearch={handleSearch} 
          onExport={handleExport}
        />
        <StatisticsView workItems={filteredItems}  />
      </div>
    </div>
  )
}
