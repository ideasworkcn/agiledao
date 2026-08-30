"use client";

import { useEffect, useState } from "react";
import { Task, UserStory } from "@/types/Model";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast"

export default function TaskCenter() {
const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("In Progress");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editedTask, setEditedTask] = useState<Task | null>(null);
  const [saving, setSaving] = useState(false);
  const [selectedMember, setSelectedMember] = useState("all");
  const [members, setMembers] = useState<any[]>([]);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    setUserRole(localStorage.getItem('user_role'));
  }, []);
  // 获取任务列表
  const fetchTasks = async () => {
    try {
      setLoading(true);
      let queryParams = userRole && userRole !== 'Scrum Master' ? `?member_id=${localStorage.getItem('user_id')}` : '';
      if (userRole === 'Scrum Master' && selectedMember !== 'all') {
        queryParams = `?member_id=${selectedMember}`;
      }
      const response = await fetch(`/api/task${queryParams}`);
      if (!response.ok) {
        throw new Error('请求失败');
      }
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error("获取任务失败:", error);
    } finally {
      setLoading(false);
    }
  };

  // 获取团队成员列表
  const fetchMembers = async () => {
    try {
      const response = await fetch('/api/user');
      if (!response.ok) {
        throw new Error('获取成员列表失败');
      }
      const data = await response.json();
      setMembers(data);
    } catch (error) {
      console.error("获取成员失败:", error);
    }
  };

  useEffect(() => {
    fetchTasks();
    if (userRole === 'Scrum Master') {
      fetchMembers();
    }
  }, [userRole]);

  // 过滤任务列表
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" ? true : task.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // 获取不同状态的任务数量
  const getTaskCount = (status: string) => {
    return tasks.filter(task => task.status === status).length;
  };

  // 处理任务点击
  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setEditedTask(task);
    setSheetOpen(true);
  };

  // 保存任务更新
  const handleSaveTask = async () => {
    if (!editedTask) return;
    
    try {
      setSaving(true);
      const response = await fetch(`/api/task`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editedTask),
      });

      if (!response.ok) {
        throw new Error('保存失败');
      }

      const updatedTask = await response.json();
      setTasks(tasks.map(task => 
        task.id === updatedTask.id ? updatedTask : task
      ));
      setSelectedTask(updatedTask);
      toast({
        title: "保存成功",
        variant: "default",
      });
    } catch (error) {
      console.error("保存任务失败:", error);
      toast({
        title: "保存失败",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className=" container mx-auto">
      <div className="flex-1 ">
        <div className="space-y-4 p-8 pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">任务中心</h2>
            </div>
          </div>
          <div className="h-px bg-gray-200" />
          
          {/* 搜索和筛选区 */}
          <div className="flex gap-4 items-center">
            <div className="w-full max-w-sm">
              <input
                type="text"
                placeholder="搜索任务..."
                className="w-full px-4 py-2 border rounded-md"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            { userRole === 'Scrum Master' && (
              <Select value={selectedMember} onValueChange={setSelectedMember}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="选择负责人" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部成员</SelectItem>
                  {members.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="In Progress">进行中</SelectItem>
                <SelectItem value="To Do">待处理</SelectItem>
                <SelectItem value="Done">已完成</SelectItem>
                <SelectItem value="all">全部状态</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Tabs defaultValue="In Progress" className="w-full" onValueChange={setFilterStatus}>
            <TabsList>
              <TabsTrigger value="In Progress" className="relative px-4 ">
                进行中
                {getTaskCount("In Progress") > 0 && (
                  <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs rounded-full px-2 py-0.5">
                    {getTaskCount("In Progress")}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="To Do" className="relative px-4 mx-4">
                待处理
                {getTaskCount("To Do") > 0 && (
                  <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs rounded-full px-2 py-0.5">
                    {getTaskCount("To Do")}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="Done" className="mx-4 px-4">已完成</TabsTrigger>
              <TabsTrigger value="all" className="mx-4 px-4">全部</TabsTrigger>
            </TabsList>

            <TabsContent value={filterStatus}>
              {loading ? (
                <div className="text-center py-4">加载中...</div>
              ) : filteredTasks.length === 0 ? (
                <div className="text-center py-4">暂无任务</div>
              ) : (
                <div className="space-y-2">
                    <div className="grid grid-cols-12 gap-4 py-4 px-6 bg-gray-50 rounded-t-lg text-sm font-medium text-gray-600">
                        <div className="col-span-2">任务名称</div>
                        <div className="col-span-2">所属产品</div>
                        <div className="col-span-3">用户故事</div>
                        <div className="col-span-2">预估|实际</div>
                        <div className="col-span-2">负责人</div>
                        <div className="col-span-1 text-right">状态</div>
                    </div>
                    {filteredTasks.map((task) => (
                        <div 
                            key={task.id} 
                            className="grid grid-cols-12 gap-4 py-4 px-6 border rounded-lg hover:bg-gray-50 cursor-pointer"
                            onClick={() => handleTaskClick(task)}
                        >
                            <div className="col-span-2 truncate">
                                <span className="font-medium">{task.name}</span>
                            </div>
                            <div className="col-span-2 truncate">
                                <span className="text-gray-500">{task.user_story?.product?.name || '未知产品'}</span>
                            </div>
                            <div className="col-span-3 truncate">
                                <span className="text-gray-500">{task.user_story?.name || '未关联故事'}</span>
                            </div>
                            <div className="col-span-2 truncate">
                                <span className="text-gray-500">{task.estimated_hours|| '未分配'} | {task.hours} h</span>
                            </div>
                            <div className="col-span-2 truncate">
                                <span className="text-gray-500">{task.member?.name || '未知'}</span>
                            </div>
                            <div className="col-span-1 text-right">
                                <span className={`px-3 py-1 text-sm rounded-full whitespace-nowrap ${
                                    task.status === 'Done' ? 'bg-green-100 text-green-800' :
                                    task.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                                    'bg-gray-100 text-gray-800'
                                }`}>
                                    {task.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* 任务详情抽屉 */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="sm:max-w-[600px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>任务详情</SheetTitle>
          </SheetHeader>
          
          {editedTask && (
            <div className="space-y-4 mt-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">任务名称</label>
                <Input
                  className="mt-1"
                  value={editedTask.name}
                  onChange={(e) => setEditedTask({...editedTask, name: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">描述</label>
                <Textarea
                  className="mt-1"
                  value={editedTask.description}
                  onChange={(e) => setEditedTask({...editedTask, description: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">所属故事</label>
                <div className="mt-1">{editedTask.user_story?.name || '未关联'}</div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">所属产品</label>
                <div className="mt-1">{editedTask.user_story?.product?.name || '未知'}</div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">负责人</label>
                {userRole === 'Scrum Master' ? (
                  <Select 
                    value={editedTask.member_id || ''} 
                    onValueChange={(value) => setEditedTask({...editedTask, member_id: value})}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="选择负责人" />
                    </SelectTrigger>
                    <SelectContent>
                      {members.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          {member.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="mt-1">{editedTask.member?.name || '未分配'}</div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">创建人</label>
                <div className="mt-1">{editedTask.assigner?.name || '未知'}</div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">状态</label>
                <Select 
                  value={editedTask.status} 
                  onValueChange={(value: "In Progress" | "To Do" | "Done") => setEditedTask({...editedTask, status: value})}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="To Do">待处理</SelectItem>
                    <SelectItem value="In Progress">进行中</SelectItem>
                    <SelectItem value="Done">已完成</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">预估工时</label>
                <Input
                  type="number"
                  className="mt-1"
                  value={editedTask.estimated_hours || 0}
                  onChange={(e) => setEditedTask({...editedTask, estimated_hours: Number(e.target.value)})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">实际工时</label>
                <Input
                  type="number"
                  className="mt-1"
                  value={editedTask.hours || 0}
                  onChange={(e) => setEditedTask({...editedTask, hours: Number(e.target.value)})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">开始时间</label>
                <div className="mt-1">{editedTask.start_time ? new Date(editedTask.start_time).toLocaleDateString() : '无'}</div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">完成时间</label>
                <div className="mt-1">{editedTask.end_time ? new Date(editedTask.end_time).toLocaleDateString() : '无'}</div>
              </div>

              <Button 
                className="w-full mt-6" 
                onClick={handleSaveTask}
                disabled={saving}
              >
                {saving ? "保存中..." : "保存更改"}
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
