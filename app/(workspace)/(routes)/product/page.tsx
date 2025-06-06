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
import { Calendar, Tag, User,FileText,ListChecks,ClipboardList,BarChart2,Clock, FileArchiveIcon } from "lucide-react";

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
        setProjects(data);
      } catch (error) {
        console.error("Error fetching projects:", error);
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
      setProjects(projects.filter(project => project.id !== projectId));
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
      (project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.manager.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (project.tags && project.tags.toLowerCase().includes(searchTerm.toLowerCase()))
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
          <SelectTrigger className="w-24 bg-white border border-gray-300 text-gray-800 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <SelectValue placeholder="选择状态" />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button 
          onClick={openCreateModal} 
          className="whitespace-nowrap bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm transition-all duration-200 hover:shadow-md"
        >
          创建产品或项目
        </Button>
      </div>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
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
  className="bg-white shadow-sm hover:shadow-lg transition-all duration-200 rounded-xl border border-gray-200 overflow-hidden"
>
  <CardHeader className="bg-gradient-to-r bg-blue-600  text-white p-4">
    <div className="flex justify-between items-start gap-3">
      <div className="flex-1">
        <CardTitle className="text-xl font-bold hover:text-blue-100 transition-colors cursor-pointer">
          {project.name}
        </CardTitle>
        <CardDescription className="text-blue-50 text-sm line-clamp-2 mt-2">
          {project.description}
        </CardDescription>
      </div>
      <div
        className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${
          project.status === "进行中"
            ? "bg-yellow-100 text-yellow-800"
            : project.status === "已完成"
            ? "bg-green-100 text-green-800"
            : project.status === "未开始"
            ? "bg-gray-100 text-gray-800"
            : project.status === "已暂停"
            ? "bg-orange-100 text-orange-800"
            : project.status === "已终止"
            ? "bg-red-100 text-red-800"
            : "bg-purple-100 text-purple-800"
        }`}
      >
        {project.status}
      </div>
    </div>
  </CardHeader>
  
  <CardContent className="p-4">
    <div className="grid grid-cols-2 gap-3">
      <div className="flex items-center text-gray-700">
        <Tag className="h-5 w-5 mr-2 text-blue-500" />
        <span className="truncate font-medium" title={project.tags}>{project.tags || "未设置标签"}</span>
      </div>
      <div className="flex items-center text-gray-700">
        <User className="h-5 w-5 mr-2 text-blue-500" />
        <span className="truncate font-medium">{project.manager}</span>
      </div>
      <div className="flex items-center text-gray-700">
        <Calendar className="h-5 w-5 mr-2 text-blue-500" />
        <span className="truncate">{project.start_date || "未设置"}</span>
      </div>
      <div className="flex items-center text-gray-700">
        <Calendar className="h-5 w-5 mr-2 text-blue-500" />
        <span className="truncate">{project.due_date || "未设置"}</span>
      </div>
    </div>

    <div className="mt-4 flex justify-between gap-2">
      <div className="grid grid-cols-4 gap-2 flex-1">
            {[
              { icon: FileText, label: '文档', path: 'notion', color: 'text-purple-500' },
              { icon: ListChecks, label: '需求', path: 'userstory', color: 'text-blue-500' },
              { icon: ClipboardList, label: '待办', path: 'backlog', color: 'text-green-500' },
              { icon: Calendar, label: '阶段', path: 'sprint', color: 'text-orange-500' },
              { icon: FaTasks, label: '任务', path: 'task', color: 'text-red-500' },
              { icon: BarChart2, label: '报表', path: 'dashboard', color: 'text-indigo-500' },
              { icon: Clock, label: '工时', path: 'worklog/user', color: 'text-teal-500' },
              { icon: FileArchiveIcon, label: '附件', path: 'mediaLibrary', color: 'text-pink-500' },
            ].map(({ icon: Icon, label, path, color }) => (
              <Button
                key={path}
                variant="outline"
                size="sm"
                onClick={() => window.location.href = `/${path}?product_id=${project.id}`}
                className="flex items-center gap-2 text-gray-900 hover:bg-gray-50 border-gray-200"
              >
                <Icon className={`w-4 h-4 ${color}`} />
                {label}
              </Button>
          ))}
      </div>
    </div>
  </CardContent>

  <CardFooter className="p-2  flex justify-between items-center">
    <div className="">
      <Dialog>
        <DialogTrigger asChild>
          <Button
            variant="link"
            size="sm"
            className="text-red-600"
          >
            删除
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>您确定要删除这个产品吗？此操作无法撤销。</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDeleteProject(project.id)}
              className="text-red-600 hover:bg-red-50 border-red-200"
            >
              确认删除
            </Button>
            <DialogClose asChild>
              <Button variant="outline" size="sm">取消</Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </div>
    <div>
    <Button
        variant="ghost"
        size="sm"
        onClick={() => openEditModal(project)}
        className="text-blue-600 hover:bg-blue-50 border-blue-200"
      >
        编辑
      </Button>
    </div>

    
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

<Dialog open={showModal} onOpenChange={setShowModal} >
    <DialogTrigger asChild>
      <div></div>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>
          {selectedProject ? "修改产品｜项目" : "创建产品｜项目"}
        </DialogTitle>
        <DialogDescription>
          {selectedProject
            ? "编辑产品或项目信息并保存更改"
            : "填写信息创建新产品或项目"}
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4">
        <div>
          <Label htmlFor="name">产品或项目名</Label>
          <Input
            id="name"
            value={newProject.name}
            onChange={(e) =>
              setNewProject({ ...newProject, name: e.target.value })
            }
          />
        </div>
        <div>
          <Label htmlFor="description">描述</Label>
          <Input
            id="description"
            value={newProject.description}
            onChange={(e) =>
              setNewProject({
                ...newProject,
                description: e.target.value,
              })
            }
          />
        </div>
        <div>
          <Label htmlFor="start_date">开始日期</Label>
          <Input
            id="start_date"
            type="date"
            value={newProject.start_date}
            onChange={(e) =>
              setNewProject({ ...newProject, start_date: e.target.value })
            }
          />
        </div>
        <div>
          <Label htmlFor="due_date">截止日期</Label>
          <Input
            id="due_date"
            type="date"
            value={newProject.due_date}
            onChange={(e) =>
              setNewProject({ ...newProject, due_date: e.target.value })
            }
          />
        </div>
        <div>
          <Label htmlFor="manager">项目经理</Label>
          <Input
            id="manager"
            value={newProject.manager}
            onChange={(e) =>
              setNewProject({ ...newProject, manager: e.target.value })
            }
          />
        </div>
        <div>
          <Label htmlFor="tags">项目集标签</Label>
          <Input
            id="tags"
            placeholder="输入标签，多个标签用逗号分隔"
            value={newProject.tags}
            onChange={(e) =>
              setNewProject({ ...newProject, tags: e.target.value })
            }
          />
        </div>
        <div>
          <Label>状态</Label>
          <RadioGroup
            defaultValue="进行中"
            className="flex justify-start gap-4 py-2"
            value={newProject.status}
            onValueChange={(value) =>
              setNewProject({ ...newProject, status: value })
            }
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="未开始" id="未开始" />
              <Label htmlFor="未开始">未开始</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="进行中" id="进行中" />
              <Label htmlFor="进行中">进行中</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="已完成" id="已完成" />
              <Label htmlFor="已完成">已完成</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="已暂停" id="已暂停" />
              <Label htmlFor="已暂停">已暂停</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="已终止" id="已终止" />
              <Label htmlFor="已终止">已终止</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="延期" id="延期" />
              <Label htmlFor="延期">延期</Label>
            </div>
          </RadioGroup>
        </div>
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <DialogClose asChild>
          <Button variant="outline" onClick={() => setShowModal(false)}>取消</Button>
        </DialogClose>
        <Button
          onClick={
            selectedProject ? handleEditProject : handleCreateProject
          }
        >
          {selectedProject ? "保存" : "创建"}
        </Button>
      </div>
    </DialogContent>
  </Dialog>
</div>
    </AuthGuard>
  )
}
