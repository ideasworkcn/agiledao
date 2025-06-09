"use client";
/**
 * @license 敏捷之道软件
 * 商业用途必须获得书面授权
 * 侵权举报: ideaswork@qq.com
 * 法律依据:《计算机软件保护条例》第二十四条
 */
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import AuthGuard from '@/components/AuthGuard';
import { useState, useEffect } from "react";
import { MediaFile, Product } from "@/types/Model";
import { FileText, Image, File, FileVideo, FileAudio, FileArchive, ImageIcon } from 'lucide-react';
import { Search } from 'lucide-react';
import { useSearchParams } from "next/navigation";

import { Suspense } from "react";
export default function MediaLibrary() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <MediaLibraryPage />
    </Suspense>
  );
}

function MediaLibraryPage() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredFiles = files.filter(file => 
    file.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

    

  useEffect(() => {
    // 从URL中获取product_id参数
    const productId = searchParams.get('product_id');
    if (productId) {
      // 如果URL中有product_id，获取产品详情并更新状态
      fetch(`/api/product/${productId}`)
        .then(response => response.json())
        .then(data => {
          setCurrentProduct(data);
          fetchFiles(productId);
        })
        .catch(error => {
          console.error('Error fetching product:', error);
          // 获取失败时回退到localStorage
          const storedProduct = JSON.parse(localStorage.getItem('currentProduct') || '{}');
          if (storedProduct?.id) {
            setCurrentProduct(storedProduct);
            fetchFiles(storedProduct.id);
          }
        });
    } else {
      // 如果URL中没有product_id，则回退到使用localStorage中的数据
      const storedProduct = JSON.parse(localStorage.getItem('currentProduct') || '{}');
      if (storedProduct?.id) {
        setCurrentProduct(storedProduct);
        fetchFiles(storedProduct.id);
      }
    }
  }, []);

  const fetchFiles = async (product_id: string) => {
    if (!product_id) return;
    
    try {
      setLoading(true);
      const response = await fetch(`/api/mediaLibrary?product_id=${product_id}`);
      if (!response.ok) throw new Error('请求失败');
      
      const data = await response.json();
      setFiles(data);
    } catch (error) {
      console.error("Error fetching media files:", error);
      toast({
        title: "获取文件失败",
        description: "无法获取媒体文件列表",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !currentProduct.id) return;

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('product_id', currentProduct.id);

    try {
      const response = await fetch('/api/mediaLibrary', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('上传失败');
      }

      const data = await response.json();
      setFiles([...files, data]);
      setShowUploadModal(false);
      toast({
        title: "上传成功",
        description: "文件已成功上传",
      });
    } catch (error) {
      console.error("Error uploading file:", error);
      toast({
        title: "上传失败",
        description: "文件上传过程中出错",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async (fileId: string) => {
    const confirmDelete = window.confirm(`确定要删除这个文件吗？此操作不可撤销。`);
    if (!confirmDelete) return;

    try {
      const response = await fetch(`/api/mediaLibrary/${fileId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('删除失败');
      }

      setFiles(files.filter(file => file.id !== fileId));
      toast({
        title: "删除成功",
        description: "文件已成功删除",
      });
    } catch (error) {
      console.error("Error deleting file:", error);
      toast({
        title: "删除失败",
        description: "文件删除过程中出错",
        variant: "destructive"
      });
    }
  };

  return (
    <AuthGuard>
      <div className="flex flex-col w-full h-full">
        <div className="px-8 py-8 flex-grow flex flex-col items-center overflow-auto">
          <div className="w-full max-w-6xl">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6">
              <h1 className="text-3xl font-bold text-gray-800 mb-4 md:mb-0"><span className="text-blue-600">{currentProduct?.name} </span>附件管理</h1>
              <div className="flex items-center space-x-4">
                <Button 
                  onClick={() => setShowUploadModal(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition duration-300 ease-in-out transform hover:scale-105"
                >
                  上传文件
                </Button>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="flex flex-col space-y-3">
                    <Skeleton className="h-[125px] w-full rounded-xl" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : files.length > 0 ? (
              <div className="space-y-4">
                <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold"></h1>
                    <div className="relative w-96">
                      <Input 
                        type="text" 
                        placeholder="搜索文件名..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-8 "
                      />
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                </div>
                {filteredFiles.map((file) => (
                  <Card key={file.id} className="bg-white shadow hover:shadow-md transition-all duration-300 rounded-lg overflow-hidden border border-gray-200">
                    <div className="flex items-center justify-between p-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center">
                          {getFileIcon(file.type)}
                          <h3 className="text-lg font-medium truncate">{file.name}</h3>
                        </div>
                        <p className="text-sm text-gray-500 truncate">
                          {file.type} • {(file.size / 1024 / 1024).toFixed(2)} MB • {new Date(file.created_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex space-x-2 ml-4">
                      <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => {
                            navigator.clipboard.writeText(`${file.name}  ${(file.size / 1024 / 1024).toFixed(2)} MB `+`  ${window.location.protocol}//${window.location.host}/api/mediaLibrary/${file.id}`)
                              .then(() => alert('链接已复制'))
                              .catch(() => alert('复制失败'));
                          }}
                          className="text-green-600 hover:bg-green-50 border-green-300"
                        >
                          分享
                        </Button>
                        
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => window.open(`${window.location.protocol}//${window.location.host}`+`/api/mediaLibrary/${file.id}`, '_blank')}
                          className="text-blue-600 hover:bg-blue-50 border-blue-300"
                        >
                          下载
                        </Button>

                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleDelete(file.id)}
                          className="text-red-600 hover:bg-red-50 border-red-300"
                        >
                          删除
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="w-full text-center py-8 text-gray-500">
                暂无媒体文件，请上传文件。
              </div>
            )}
          </div>
        </div>

        <Dialog open={showUploadModal} onOpenChange={setShowUploadModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>上传文件</DialogTitle>
              <DialogDescription>
                选择要上传的文件
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="file">文件</Label>
                <Input 
                  id="file" 
                  type="file" 
                  onChange={handleFileChange}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <DialogClose asChild>
                <Button variant="outline" onClick={() => setShowUploadModal(false)}>取消</Button>
              </DialogClose>
              <Button onClick={handleUpload}>上传</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AuthGuard>
  );
}

const getFileIcon = (fileType: string) => {
  if (fileType.startsWith('image/')) return <ImageIcon className="w-5 h-5 mr-2" />;
  if (fileType.startsWith('text/') || fileType.includes('pdf') || fileType.includes('document')) return <FileText className="w-5 h-5 mr-2" />;
  if (fileType.includes('video')) return <FileVideo className="w-5 h-5 mr-2" />;
  if (fileType.includes('audio')) return <FileAudio className="w-5 h-5 mr-2" />;
  if (fileType.includes('zip') || fileType.includes('rar') || fileType.includes('7z')) return <FileArchive className="w-5 h-5 mr-2" />;
  return <File className="w-5 h-5 mr-2" />;
};