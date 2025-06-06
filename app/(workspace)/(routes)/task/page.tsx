"use client";
/**
 * @license 敏捷之道软件
 * 商业用途必须获得书面授权
 * 侵权举报: ideaswork@qq.com
 * 法律依据:《计算机软件保护条例》第二十四条
 */
import { useState, useEffect } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import "@/app/globals.css";
import { Toaster } from "@/components/ui/toaster";

import TaskBoard from "@/components/task/TaskBoard";
// import TaskHoursTable from "@/components/task/TaskHoursTable";

import { Button } from "@/components/ui/button";
import {  useToast } from "@/hooks/use-toast";
import type { Product, Task,UserStory } from '@/types/Model'

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Sprint,User } from "@/types/Model";
import { useSearchParams } from "next/navigation";

export default function Task() {
  const [sprint, setSprint] = useState<Sprint>();
  const [sprintList, setSprintList] = useState<Sprint[]>([]);
  const [backlogList, setBacklogList] = useState<UserStory[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task>();
 
  const [product, setProduct] = useState<Product>();
  const [currentBacklog,setCurrentBacklog] = useState<UserStory>()
  const { toast } = useToast()

  const [userList, setUserList] = useState<User[]>([]);
  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/user');
      const data = await response.json();
      setUserList(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };


  const searchParams = useSearchParams();
  const productId = searchParams.get('product_id');
  useEffect(() => {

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
    }else{
      const storedProduct = JSON.parse(localStorage.getItem("currentProduct") || "{}");
      if (!storedProduct) return;
      setProduct(storedProduct);
    }

  }, []);

  useEffect(() => {
    if (!product?.id) return;

    const fetchInitialData = async () => {
      try {
        const response = await fetch(`/api/sprint?product_id=${product.id}`);
        const sprints = await response.json();
        console.log(sprints)
        setSprintList(sprints);
        const storedSprint = localStorage.getItem("currentSprint");
        let initialSprint: Sprint | undefined;
        
        // 处理存储的sprint数据
        if (!storedSprint) {
          initialSprint = sprints[0];
        } else {
          try {
            const parsedSprint = JSON.parse(storedSprint);
            // 如果有productId参数，检查stored sprint是否属于当前产品
            if (productId && parsedSprint.product_id === productId) {
              initialSprint = parsedSprint;
            } else if (!productId) {
              // 无productId参数时直接使用stored sprint
              initialSprint = parsedSprint;
            } else {
              // productId不匹配时使用sprints中第一个
              initialSprint = sprints[0];
            }
          } catch (e) {
            // JSON解析错误时使用默认值
            initialSprint = sprints[0];
          }
        }
          
        if (initialSprint) {
          setSprint(initialSprint);
          const response = await fetch(`/api/sprint/userstory-task?sprint_id=${initialSprint.id}`);
          const backlogsAndTasks = await response.json();
          setBacklogList(backlogsAndTasks);
        }
      } catch (error) {
        console.error("Error fetching initial data:", error);
        toast({ title: "Failed to load data", variant: "destructive" });
      }
    };

    fetchInitialData();
  }, [product?.id]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const finishBacklog = async (backlog: UserStory) => {
    if (!sprint?.id) return;
    
    if (window.confirm("确定完成待办 Backlog 吗？")) {
      try {
        await fetch(`/api/userstory`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ ...backlog, status: "Done" })
        });
        
        const response = await fetch(`/api/sprint/userstory-task?sprint_id=${sprint.id}`);
        const updatedBacklogs = await response.json();
        setBacklogList(updatedBacklogs);
        toast({ title: "Backlog marked as completed", variant: "default" });
      } catch (error) {
        console.error("Error finishing backlog:", error);
        toast({ title: "Failed to complete backlog", variant: "destructive" });
      }
    }
  };

  const handleSprintChange = async (newSprint: Sprint) => {
    setSprint(newSprint);
    localStorage.setItem("currentSprint", JSON.stringify(newSprint));
    try {
      const response = await fetch(`/api/sprint/userstory-task?sprint_id=${newSprint.id}`);
      const backlogsAndTasks = await response.json();
      setBacklogList(backlogsAndTasks);
    } catch (error) {
      console.error("Error changing sprint:", error);
      toast({ title: "Failed to load sprint data", variant: "destructive" });
    }
  };

  const calculateCompletionPercentage = (taskList: { status: string }[] | undefined) => {
    if (!taskList || !Array.isArray(taskList)) return 0;
    const totalTasks = taskList.length;
    if (totalTasks === 0) return 0;
    const completedTasks = taskList.filter((task: { status: string }) => task.status === "Done").length;
    return Math.round((completedTasks / totalTasks) * 100);
  };

  return (
    <>
    <div className="flex flex-col min-h-screen ">
      <div className="flex-grow flex flex-col py-4 bg-white">
        <header className="bg-white shadow-sm">
          <div className="w-full py-4 px-4 sm:px-6 xl:px-8">
            <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between space-y-6 xl:space-y-0 xl:space-x-8 p-4 bg-gradient-to-r from-blue-50 to-white rounded-lg shadow-sm">
              <div className="flex-1 flex-col space-y-4 lg:items-end">
                  <h1 className="text-blue-600 font-semibold text-xl  truncate max-w-xs">
                    {product?.name || '未命名产品'}
                    <span className="font-bold text-gray-900 ">  {sprint?.name || '未设置'}  </span>
                    <span className=" font-medium text-gray-900 hidden sm:inline"> 任务看板 </span> 
                  </h1>
                  {/* <div className="flex flex-col space-y-4 lg:items-end ">
                  <div> */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          size="lg"
                          className="bg-blue-500 text-white hover:bg-blue-600 transition-all duration-200 w-56 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                        >
                          切换项目阶段｜Sprint
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        {sprintList.map((sprintItem: Sprint) => (
                          <DropdownMenuItem
                            key={sprintItem.id}
                            onClick={() => handleSprintChange(sprintItem)}
                            className="py-2 px-4 hover:bg-blue-50 cursor-pointer"
                          >
                            {sprintItem.name}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  {/* </div>
              </div> */}
              </div>
              
              
              <div className="flex flex-col space-y-4 lg:items-end ">
                <div className="bg-white px-4 py-3 rounded-lg shadow-sm border border-gray-100 w-full">
                  <div className="text-sm text-gray-500 mb-1">阶段目标</div>
                  <div className="font-bold text-xl text-gray-800">
                    {sprint?.goal || '未设置'}
                  </div>
                </div>
              </div>

              <div className="flex flex-col space-y-4 lg:items-end ">
                <div className="bg-white px-4 py-3 rounded-lg shadow-sm border border-gray-100 w-full">
                  <div className="text-sm text-gray-500 mb-1">评审会议</div>
                  <div className="font-bold text-xl text-gray-800">
                    {sprint?.sprint_review || '未设置'}
                  </div>
                </div>
              </div>
              
              
            </div>
          </div>
        </header>
        <main className="flex-1 py-4 sm:py-6 px-2 sm:px-4 lg:px-8">
          <Accordion type="single" collapsible className="space-y-2 sm:space-y-4">
            {backlogList.length > 0 ? (
              backlogList.map((backlog) => (
                <AccordionItem
                  key={backlog.id}
                  value={backlog.id}
                  className="bg-white rounded-lg shadow"
                >
                  <AccordionTrigger className="px-3 sm:px-4 py-2 sm:py-3 hover:bg-gray-50">
                    <div className="flex flex-col lg:flex-row w-full text-left items-start justify-between">
                      <div className="flex flex-col sm:flex-row lg:flex-row space-y-2 sm:space-y-0 lg:space-y-0 sm:space-x-4 lg:space-x-6 flex-grow">
                        <div className="flex items-center justify-start w-full sm:w-auto">
                          <div className="font-medium text-gray-700 text-sm sm:text-base w-32 flex justify-between items-center">
                            <div className="text-xs w-16">BACKLOG #</div> 
                            <div className="w-16 text-right pr-4">{backlog.number}</div> 
                          </div>
                          <span className={`text-xs sm:text-sm font-medium px-2 py-1 rounded-full ml-2 w-28 text-center ${
                            backlog.status === 'In Progress' 
                              ? 'bg-orange-100 text-orange-700'
                              : backlog.status === 'Done'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {backlog.status}
                          </span>
                        </div>
                        <div className="text-sm sm:text-base font-semibold text-gray-900 break-words flex-grow text-left">
                          {backlog.name}
                        </div>
                        <div className="flex items-center gap-2 justify-start ">
                          <div className={`mr-8 text-xs sm:text-sm font-medium text-white px-3 py-1 rounded-full text-center w-20 ${getProgressColor( calculateCompletionPercentage(backlog.tasks))} shadow-md`}>
                            {calculateCompletionPercentage(backlog.tasks)}%
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 lg:mt-0 w-full sm:w-auto">
                      <a
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            finishBacklog(backlog);
                          }}
                          className="bg-blue-500 text-white hover:bg-blue-600 transition-colors duration-200 text-xs w-full sm:w-auto inline-block text-center py-2 px-4 rounded mx-4"
                        >
                          完成待办｜Backlog
                        </a>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-3 sm:px-4 py-2 sm:py-3 bg-gray-50 rounded-b-lg">
                    <TaskBoard
                      sprint={sprint}
                      backlog={backlog}
                      userList={userList}
                      backlogList={backlogList}
                      setShowModal={setShowModal}
                      setSelectedTask={setSelectedTask}
                      currentBacklog={currentBacklog}
                      setCurrentBacklog={setCurrentBacklog}
                      setBacklogList={setBacklogList}
                    />
                  </AccordionContent>
                </AccordionItem>
              ))
            ) : (
              <div className="text-center text-gray-500 py-10">
              <p className="text-lg font-semibold">暂无 Backlog 数据</p>
              <p className="text-sm">请添加新的 Backlog 或检查筛选条件</p>
            </div>
            )}
          </Accordion>
        </main>
        {/* <TaskHoursTable
          backlogList={backlogList}
          setBacklogList={setBacklogList}
          sprint={sprint}
          selectedTask={selectedTask}
          showModal={showModal}
          setShowModal={setShowModal}
        /> */}
      </div>
      <Toaster />
    </div>
    </>
  );
}

function getProgressColor(progress: number): string {
  if (progress === 100) return "bg-green-500";
  if (progress >= 75) return "bg-blue-500";
  if (progress >= 50) return "bg-yellow-500";
  return "bg-red-500";
}
