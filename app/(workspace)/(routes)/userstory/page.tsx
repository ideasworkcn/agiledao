"use client";
/**
 * @license 敏捷之道软件
 * 商业用途必须获得书面授权
 * 侵权举报: ideaswork@qq.com
 * 法律依据:《计算机软件保护条例》第二十四条
 */
import React, { useState, useEffect } from "react";
import "@/app/globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Button } from "@/components/ui/button";
import { Product } from '@/types/Model';
import Board from "@/components/userstory/Board";
import { useSearchParams } from "next/navigation";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label";
import { Suspense } from "react";
import { Epic } from '@/types/Model';

export default function UserStory() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <StoryBoard />
    </Suspense>
  );
}

function StoryBoard() {
  const searchParams = useSearchParams();
  const [product, setProduct] = useState<Product>();
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [aiResponse, setAiResponse] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [key, setKey] = useState<any>();

  useEffect(() => {
    const productId = searchParams?.get('product_id');
    if (productId) {
      fetch(`/api/product/${productId}`)
        .then(response => response.json())
        .then(data => {
          console.log(data);
          setProduct(data);
        })
        .catch(error => {
          console.error('Error fetching product:', error);
        });
    } else {
      const currentProduct = localStorage.getItem("currentProduct");
      if (currentProduct) {
        setProduct(JSON.parse(currentProduct));
      }
    }
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => {
          setIsFullscreen(false);
        });
      }
    }
  };

  const handleCreateUserStories = async () => {
    // TODO: 实现创建用户故事的逻辑
    const stories = aiResponse.split('\n').filter(line => line.trim());
    console.log('Creating user stories:', stories);
    
    if (product?.id) {
      fetch('/api/userstory/ai-batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          lines: stories,
          productId: product.id
        })
      })
      .then(response => response.json())
      .then(data => {
        console.log(data);
        setKey(new Date());
        setIsDialogOpen(false);
      })
      .catch(error => {
        console.error('Error creating user stories:', error);
      });
    }

    
  };

  const startPlanning = async () => {
    if (!product?.name) return;
    
    const requirements = (document.getElementById('requirements') as HTMLTextAreaElement).value;
    if (!requirements) return;

    setIsLoading(true);
    setAiResponse("");

    try {
      const response = await fetch('/api/ai/userstory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: requirements
        }),
      });
      
      if (!response.ok) {
        throw new Error('AI规划失败');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('无法读取响应流');

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const text = new TextDecoder().decode(value);
        setAiResponse(prev => prev + text);
      }
      
    } catch (error) {
      console.error('AI规划错误:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-grow flex flex-col p-4 md:p-6 bg-white">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 space-y-4 sm:space-y-0">
          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-blue-600 dark:text-blue-400 border-b-2 border-blue-300 dark:border-blue-700 pb-2 pl-2 w-full sm:w-auto text-center sm:text-left">
            {product?.name}<span className="text-gray-800 dark:text-gray-200 block sm:inline"> 需求｜用户故事规划</span>
          </h1>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="default">AI需求规划</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[800px] max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>AI需求规划</DialogTitle>
                <DialogDescription>
                  请输入产品原始需求，AI将帮助您规划用户故事。
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="requirements">原始需求</Label>
                  <Textarea
                    id="requirements"
                    placeholder="请输入产品的原始需求描述..."
                    className="h-18"
                  />
                </div>
                {aiResponse && (
                  <div className="grid gap-2 text-sm">
                    <Label>AI规划结果</Label>
                    <div className="bg-gray-50 p-4 rounded-md whitespace-pre-wrap">
                      {aiResponse}
                    </div>
                  </div>
                )}
              </div>
              <DialogFooter className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={handleCreateUserStories}
                  disabled={!aiResponse || isLoading}
                >
                  批量创建用户故事
                </Button>
                <Button
                  onClick={startPlanning}
                  disabled={isLoading}
                >
                  {isLoading ? "规划中..." : "开始规划"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button
            onClick={toggleFullscreen}
            className="bg-blue-500 text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 text-sm sm:text-base px-3 py-1 sm:px-4 sm:py-2"
          >
            {isFullscreen ? "退出全屏" : "全屏显示"}
          </Button>
        </div>
        <div className="flex-grow overflow-x-auto flex">
          {product && <Board product={product} key={key} />}
        </div>
      </main>
      <Toaster />
    </div>
  );
}
