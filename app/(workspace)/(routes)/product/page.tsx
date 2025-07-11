"use client";
/**
 * @license 敏捷之道软件
 * 商业用途必须获得书面授权
 * 侵权举报: ideaswork@qq.com
 * 法律依据:《计算机软件保护条例》第二十四条
 */
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Dialog, DialogTrigger, DialogContent, DialogHeader,DialogFooter, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useToast } from "@/hooks/use-toast"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import AuthGuard from '@/components/AuthGuard';
import { Calendar, Tag, User,FileText,ListChecks,ClipboardList,BarChart2,Clock, FileArchiveIcon, DeleteIcon, EditIcon, Delete } from "lucide-react";

import { useState, useEffect } from "react";
import { Product } from "@/types/Model";
import { FaTasks } from "react-icons/fa";

export default function ProductPage() {
  const { toast } = useToast()
  const [projects, setProjects] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Product | null>(null);
  const [newProject, setNewProject] = useState<Partial<Product>>({
    id: "",
    name: "",
    description: "",
    start_date: "",
    due_date: "",
    manager: "",
    status: "",
    tags: "",
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("所有");

  // Fetch all projects on component mount
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch('/api/product');
        const data = await response.json();
        setProjects(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error fetching projects:", error);
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const openCreateModal = () => {
    setShowModal(true);
    setSelectedProject(null);
    setNewProject({
      id: "",
      name: "",
      description: "",
      start_date: "",
      due_date: "",
      manager: "",
      status: "",
    });
  };

  const handleCreateProject = () => {
    fetch('/api/product', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newProject),
    })
    .then(response => response.json())
    .then(data => {
      setProjects([...projects, data]);
      setShowModal(false);
      toast({
        title: "产品创建成功",
        description: "产品已成功创建",
      })
    })
    .catch(error => console.error("Error creating project:", error));
  };

  const openEditModal = (project: Product) => {
    setShowModal(true);
    setSelectedProject(project);
    setNewProject(project);
  };

  const handleEditProject = () => {
    fetch('/api/product', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newProject),
    })
    .then(response => response.json())
    .then(data => {
      setProjects(projects.map(project => project.id === data.id ? data : project));
      setShowModal(false);
      toast({
        title: "产品｜项目更新成功",
        description: "产品｜项目已成功更新",
      })
    })
    .catch(error => console.error("Error editing project:", error));
  };

  const handleDeleteProject = (projectId: string) => {
    const projectToDelete = projects.find(project => project.id === projectId);
    if (!projectToDelete) return;

    const confirmDelete = window.confirm(`确定要删除产品｜项目 "${projectToDelete.name}" 吗？此操作不可撤销。`);
    if (!confirmDelete) return;

    fetch(`/api/product/${projectId}`, {
      method: 'DELETE',
    })
    .then(response => response.json())
    .then(() => {
      setProjects(projects?.filter(project => project.id !== projectId));
      toast({
        title: "产品｜项目删除成功",
        description: `产品 "${projectToDelete.name}" 已成功删除`,
      })
    })
    .catch(error => {
      console.error("Error deleting project:", error);
      toast({
        title: "删除失败",
        description: `删除产品｜项目 "${projectToDelete.name}" 时出错`,
        variant: "destructive"
      })
    });
  };

  const filteredProjects = projects.filter(project => {
    return (
      (filterStatus === "所有" || project.status === filterStatus) &&
      ((project.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (project.manager?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      ((project.tags?.toLowerCase() || '').includes(searchTerm.toLowerCase()))
    ))
  });

const statusOptions = ["所有", "进行中", "已完成", "未开始", "已暂停", "已终止", "延期"];

  return (
    <AuthGuard>
     <div className="flex flex-col w-full h-full ">

<div className=" px-8 py-8 flex-grow flex flex-col items-center overflow-auto">
  <div className="w-full container">
    <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-8">
      <div className="w-full md:w-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">项目管理</h1>
        <p className="text-gray-600 text-sm">管理您的所有产品和项目</p>
      </div>
      
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
        <div className="flex-1 min-w-[240px]">
          <Input
            placeholder="搜索产品项目、负责人或标签"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-gray-300 text-gray-800 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <Select 
          onValueChange={(value) => setFilterStatus(value)} 
          defaultValue="所有"
        >
          <SelectTrigger className="w-full sm:w-24 bg-white border border-gray-300 text-gray-800 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent min-w-[120px] sm:min-w-0">
            <SelectValue placeholder="选择状态" />
          </SelectTrigger>
          <SelectContent className="min-w-[120px]">
            {statusOptions.map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button 
          onClick={openCreateModal} 
          className="whitespace-nowrap bg-gray-700 hover:bg-gray-900 text-white font-semibold rounded-lg shadow-sm transition-all duration-200 hover:shadow-md"
        >
          创建产品或项目
        </Button>
      </div>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
      {loading ? (
        Array.from({ length: 9 }).map((_, index) => (
          <div  key={index} className="flex flex-col space-y-3">
            <Skeleton className="h-[125px] w-full rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        ))
      ) : filteredProjects.length > 0 ? (
        filteredProjects.map((project: any) => (
<Card
  key={project.id}
  className="hover:shadow-md transition-shadow border rounded-lg"
>
  <CardHeader className="pb-2">
    <div className="flex justify-between items-start">
      <div className="flex-1">
        <CardTitle className="text-lg">
          <Button 
            variant="link"
            className="p-0 text-left font-semibold text-lg h-auto"
            onClick={() => window.location.href = `/workspace?product_id=${project.id}`}
          >
            {project.name}
          </Button>
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground line-clamp-2 mt-1">
          {project.description}
        </CardDescription>
      </div>
      <Badge variant="outline">
        {project.status}
      </Badge>
    </div>
  </CardHeader>

  <CardContent className="space-y-4">
    <div className="grid grid-cols-2 gap-3 text-sm">
      <div className="flex items-center gap-2">
        <Tag className="h-4 w-4" />
        <span className="truncate" title={project.tags}>{project.tags || "未设置标签"}</span>
      </div>
      <div className="flex items-center gap-2">
        <User className="h-4 w-4" />
        <span className="truncate">{project.manager}</span>
      </div>
      <div className="flex items-center gap-2">
        <Calendar className="h-4 w-4" />
        <span className="truncate">{project.start_date || "未设置"}</span>
      </div>
      <div className="flex items-center gap-2">
        <Calendar className="h-4 w-4" />
        <span className="truncate">{project.due_date || "未设置"}</span>
      </div>
    </div>

    <div className="grid grid-cols-4 gap-2">
      {[
        { icon: FileText, label: '文档', path: 'notion' },
        { icon: ListChecks, label: '需求', path: 'userstory' },
        { icon: ClipboardList, label: '待办', path: 'backlog' },
        { icon: Calendar, label: '阶段', path: 'sprint' },
        { icon: FaTasks, label: '任务', path: 'task' },
        { icon: BarChart2, label: '报表', path: 'dashboard' },
        { icon: Clock, label: '工时', path: 'worklog/user' },
        { icon: FileArchiveIcon, label: '附件', path: 'mediaLibrary' },
      ].map(({ icon: Icon, label, path }) => (
        <Button
          key={path}
          variant="outline"
          size="sm"
          onClick={() => window.location.href = `/${path}?product_id=${project.id}`}
          className="flex items-center gap-2"
        >
          <Icon className="h-4 w-4" />
          {label}
        </Button>
      ))}
    </div>
  </CardContent>

  <CardFooter className="flex justify-between gap-2 ">
    <Dialog>
      <DialogTrigger asChild>
      <Button  
       variant="ghost" size="sm">
        <DeleteIcon></DeleteIcon>
       </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>确认删除</DialogTitle>
          <DialogDescription>您确定要删除产品"{project.name}"吗？此操作无法撤销。</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="confirmName">请输入产品名称确认删除</Label>
            <Input 
              id="confirmName" 
              placeholder="请输入产品名称"
              className="mt-2"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const input = document.getElementById('confirmName') as HTMLInputElement;
                if(input.value === project.name) {
                  handleDeleteProject(project.id);
                } else {
                  alert('输入的产品名称不匹配');
                }
              }}
            >
              确认删除
            </Button>
            <DialogClose asChild>
              <Button variant="outline" size="sm">取消</Button>
            </DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
    
    <Button
      variant="ghost"
      size="sm"
      onClick={() => openEditModal(project)}
    >
      <EditIcon></EditIcon>
    </Button>
  </CardFooter>
</Card>
        ))
      ) : (
        <div className="w-full text-left py-8 text-gray-500">
          暂无产品数据，请添加新产品。
        </div>
      )}
    </div>
  </div>
</div>
<Dialog open={showModal} onOpenChange={setShowModal}>
  <DialogTrigger asChild>
    <div></div>
  </DialogTrigger>
  <DialogContent className="sm:max-w-[425px]">
    <DialogHeader>
      <DialogTitle className="text-xl">
        {selectedProject ? "修改产品｜项目" : "创建产品｜项目"}
      </DialogTitle>
      <DialogDescription className="text-sm text-muted-foreground">
        {selectedProject ? "编辑产品或项目信息并保存更改" : "填写信息创建新产品或项目"}
      </DialogDescription>
    </DialogHeader>
    
    <div className="grid gap-3 py-4">
        <div className="space-y-2">
          <Label htmlFor="name">产品名称</Label>
          <Input
            id="name"
            value={newProject.name}
            onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
            className="h-9"
          />
        </div>

      <div className="space-y-2">
        <Label htmlFor="description">描述</Label>
        <Input
          id="description"
          value={newProject.description}
          onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
          className="h-9"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="start_date">开始日期</Label>
          <Input
            id="start_date"
            type="date"
            value={newProject.start_date}
            onChange={(e) => setNewProject({ ...newProject, start_date: e.target.value })}
            className="h-9"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="due_date">截止日期</Label>
          <Input
            id="due_date"
            type="date"
            value={newProject.due_date}
            onChange={(e) => setNewProject({ ...newProject, due_date: e.target.value })}
            className="h-9"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="manager">项目经理</Label>
          <Input
            id="manager"
            value={newProject.manager}
            onChange={(e) => setNewProject({ ...newProject, manager: e.target.value })}
            className="h-9"
          />
        </div>
        <div className="space-y-2">
          <Label>状态</Label>
          <Select
            defaultValue="进行中"
            value={newProject.status}
            onValueChange={(value) => setNewProject({ ...newProject, status: value })}
          >
            <SelectTrigger className="h-9">
              <SelectValue placeholder="选择状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="未开始">未开始</SelectItem>
              <SelectItem value="进行中">进行中</SelectItem>
              <SelectItem value="已完成">已完成</SelectItem>
              <SelectItem value="已暂停">已暂停</SelectItem>
              <SelectItem value="已终止">已终止</SelectItem>
              <SelectItem value="延期">延期</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

        <div className="space-y-2">
          <Label htmlFor="tags">标签</Label>
          <Input
            id="tags"
            placeholder="多个标签用逗号分隔"
            value={newProject.tags}
            onChange={(e) => setNewProject({ ...newProject, tags: e.target.value })}
            className="h-9"
          />
        </div>
       
    </div>

    <DialogFooter>
      <DialogClose asChild>
        <Button variant="outline" size="sm">取消</Button>
      </DialogClose>
      <Button
        size="sm"
        onClick={selectedProject ? handleEditProject : handleCreateProject}
      >
        {selectedProject ? "保存" : "创建"}
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
</div>
    </AuthGuard>
  )
}
