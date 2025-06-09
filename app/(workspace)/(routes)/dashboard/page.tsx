"use client"
/**
 * @license 敏捷之道软件
 * 商业用途必须获得书面授权
 * 侵权举报: ideaswork@qq.com
 * 法律依据:《计算机软件保护条例》第二十四条
 */
import { Card,CardHeader,CardDescription, CardContent, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { GaugeIcon, ActivityIcon, FullscreenIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import "@/app/globals.css";

import "@nivo/core";
import SprintCard from "@/components/dashboard/SprintCard";
import  LineChart  from "@/components/dashboard/LineChart";
import  PieChart  from "@/components/dashboard/PieChart";
import BarChart from '@/components/dashboard/BarChart'
import ProductCard from "@/components/dashboard/ProductCard";
import TeamCard from "@/components/dashboard/TeamCard";

import { VelocityItem, WorkLoadItem } from "@/types/Model";

import { useState, useEffect } from "react";
import { Suspense } from "react";

// import { getSprintBacklogsAndTasks } from "@/api/task.api";
import { Product, Sprint, UserStory, Task,BurndownItem } from "@/types/Model";
import { useSearchParams } from 'next/navigation';


export default function Dashboard() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DashboardContent />
    </Suspense>
  );
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const [product, setProduct] = useState<Product>();
  const [sprint, setSprint] = useState<Sprint>({} as Sprint);
  const [currentSprint, setCurrentSprint] = useState<Sprint>();
  const [sprintList, setSprintList] = useState<Sprint[]>([]);
  const [backlogList, setBacklogList] = useState<UserStory[]>([]);
  const [taskList, setTaskList] = useState<Task[]>([]);
  const [burndownChartData, setBurndownChartData] = useState([{ x: 0, y: 0 }]);
  const [idealBurndownData, setIdealBurndownData] = useState([{ x: "", y: 0 }]);

  const [velocityData, setVelocityData] = useState([{ name: "1", count: 0 }]);
  const [workloadData, setWorkloadData] = useState([{ id: "1", value: 0 }]);
  const [isFullscreen, setIsFullscreen] = useState(false);


  useEffect(() => {
    // 从 url 中获取 product_id
    const productId =searchParams.get('product_id');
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
      const currentProduct = localStorage.getItem("currentProduct");
      if (currentProduct) {
        setProduct(JSON.parse(currentProduct));
      }
    }

  }, []);

  useEffect(() => {
    if (product && product.id) {
      // 获取 sprints
      fetch(`/api/sprint?product_id=${product.id}`)
        .then(response => response.json())
        .then((sprintList: Sprint[]) => {
          setSprintList(sprintList);
          // 当 sprintList 为空时,设置默认空值
          if (sprintList.length === 0) {
            setSprint({} as Sprint);
            setCurrentSprint({} as Sprint);
            return;
          }

          const storedSprint = localStorage.getItem("currentSprint");
          let initialSprint = sprintList[0];

          // 如果有存储的sprint,检查是否在当前sprint列表中
          if (storedSprint) {
            const parsedSprint = JSON.parse(storedSprint);
            const sprintExists = sprintList.find(s => s.id === parsedSprint.id);
            if (sprintExists) {
              initialSprint = sprintExists;
            }
          }
            
          if (initialSprint) {
            setSprint(initialSprint);
            setCurrentSprint(initialSprint);
          }
        })
        .catch(error => {
          console.error('Error fetching sprints:', error);
        });
    }
  }, [product]);

  
  useEffect(() => {
    if (currentSprint?.id) {

    fetch(`/api/dashboard/velocity?product_id=${product.id}`)
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        const velocityData = data.data.map((item:VelocityItem) => ({
          name: item.sprint_name,
          count: item.completed_story_points
        }));
        setVelocityData(velocityData);
      }
    })
    .catch(error => {
      console.error('Error fetching velocity data:', error);
    });

      const fetchSprintData = async () => {
        try {
          fetch(`/api/dashboard/workload?sprint_id=${currentSprint.id}`)
            .then(workloadResponse => {
              if (!workloadResponse.ok) {
                throw new Error('Failed to fetch workload data');
              }
              return workloadResponse.json();
            })
            .then(workloadData => {
              setWorkloadData(workloadData.map((item: WorkLoadItem) => ({
                id: item.assigner,
                value: item.workload_hours,
              })));
            })
            .catch(error => {
              console.error('Error fetching workload data:', error);
              setWorkloadData([]); // Return empty array on error
            });

            
          fetch(`/api/dashboard/burndown?sprint_id=${currentSprint.id}`)
            .then(response => {
              if (!response.ok) {
                throw new Error('Failed to fetch burndown data');
              }
              return response.json();
            })
            .then(burndown => {
              const realBurndownData = burndown.map((item: BurndownItem) => ({
                x: item.date,
                y: item.remainingHours,
              }));
              setBurndownChartData(realBurndownData);

              // 计算理想燃尽图
              const idealBurndownData = calculateIdealBurndown(burndown).map(item => ({
                x: item.x,
                y: item.y
              }));
              setIdealBurndownData(idealBurndownData);
            })
            .catch(error => {
              console.error('Error fetching burndown data:', error);
            });

          fetch(`/api/sprint/userstory-task?sprint_id=${currentSprint.id}`)
            .then(response => {
              if (!response.ok) {
                throw new Error('Failed to fetch backlog and task data');
              }
              return response.json();
            })
            .then(backlogs => {
              setSprint(currentSprint);
              setBacklogList(backlogs);
              setTaskList(backlogs.flatMap((backlog: { tasks: Task; }) => backlog.tasks));
            })
            .catch(error => {
              console.error('Error fetching backlog and task data:', error);
            });
        } catch (error) {
        }
      };

      fetchSprintData();
    }
  }, [currentSprint]);

  const calculateIdealBurndown = (burndown: BurndownItem[]) => {
    if (!burndown || burndown.length === 0) return [];

    const idealBurndownData = [];
    const initialHours = burndown[0].remainingHours;
    const totalDays = burndown.length;
    const dailyBurn = initialHours / totalDays;

    for (let i = 0; i < totalDays; i++) {
      const remaining = Math.max(0, initialHours - (dailyBurn * i));
      idealBurndownData.push({
        x: burndown[i].date,
        y: parseFloat(remaining.toFixed(2)), // Round to 2 decimal places
      });
    }

    return idealBurndownData;
  };


  const handleSprintChange = (selectedSprint:Sprint) => {
    setCurrentSprint(selectedSprint);
    localStorage.setItem("currentSprint", JSON.stringify(selectedSprint));
  };

  const toggleFullscreen = () => {
    if (typeof document !== 'undefined') {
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
    }
  };

  return (
    <>
      <div className="flex flex-col w-full h-full px-8 bg-white dark:bg-gray-900">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center pt-6 pb-4 space-y-4 lg:space-y-0">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
            <span className="text-blue-600 dark:text-blue-400 break-all">{product?.name}</span>  项目仪表板
          </h1>
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 w-full lg:w-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700 focus:outline-none focus:ring focus:ring-blue-300 transition-colors duration-150 rounded-full px-4 py-2 text-sm font-medium w-full sm:w-auto"
                >
                  选择项目阶段
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                {sprintList.map((sprint) => (
                  <DropdownMenuItem
                    key={sprint.id}
                    onClick={() => handleSprintChange(sprint)}
                    className="px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-150"
                  >
                    {sprint.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="outline"
              size="sm"
              className="bg-gray-200 text-gray-700 hover:bg-gray-300 active:bg-gray-400 focus:outline-none focus:ring focus:ring-gray-300 transition-colors duration-150 rounded-full px-4 py-2 text-sm font-medium w-full sm:w-auto"
              onClick={toggleFullscreen}
            >
              {isFullscreen ? "ESC" : <FullscreenIcon />}
            </Button>
          </div>
        </div>

        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 w-full py-4 h-full">
          {/* Left Column */}
          {/* product card */}
          <div className="col-span-1 lg:col-span-3 h-full flex flex-col space-y-4">
              <div className="flex-3">
                <ProductCard product={product} />
              </div>
              <div className="flex-2">
                <Card>
                    <CardHeader>
                      <CardTitle className="">当前阶段工作负载情况</CardTitle>
                      <CardDescription className="text-sm md:text-base">
                        <div className="text-sm md:text-base text-gray-500 dark:text-gray-400">
                          <ActivityIcon className="w-4 h-4 md:w-5 md:h-5 inline-block mr-1" />
                          平均每人
                          {workloadData.length > 0 && workloadData.some(item => item.value !== 0) ? (
                            Math.round(
                              workloadData
                                .map((item) => item.value)
                                .filter((item) => item !== 0)
                                .reduce((a, b) => a + b, 0) /
                                workloadData.filter((item) => item.value !== 0).length
                            )
                          ) : 0} h
                        </div>
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="">
                      {workloadData.length > 0 ? (
                        <PieChart workloadData={workloadData} />
                      ) : (
                        <div className="flex items-center justify-center h-[200px] text-gray-500">
                          暂无工作负载数据
                        </div>
                      )}
                    </CardContent>
                  </Card>
              </div>

              <div className="flex-1">
                <TeamCard product={product} />
              </div>
        </div>
          
          {/* Sprint Card - Left Column */}
          <div className="col-span-1 lg:col-span-5 h-full">
            {sprint && sprint.id ? (
              <SprintCard
                sprint={sprint}
                backlogList={backlogList}
                taskList={taskList}
              />
            ) : (
              <Card className="h-full flex flex-col items-start">
                <CardHeader className="text-left">
                  <CardTitle className="text-xl font-semibold">项目阶段</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col items-center gap-4">
                    <p className="text-gray-500 dark:text-gray-400 text-center">
                      暂无项目阶段数据，请先创建或选择一个项目阶段
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column */}
          <div className="col-span-1 lg:col-span-4 flex flex-col gap-6 h-full">
            {/* Burndown Chart - Full Width */}
            <Card className="">
              <CardHeader>
                <CardTitle className="">当前阶段燃尽图</CardTitle>
                <CardDescription className="text-sm md:text-base">
                  {/* 查看 Sprint 和产品燃尽图 */}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <LineChart
                  idealBurndownData={idealBurndownData}
                  burndownChartData={burndownChartData}
                />
              </CardContent>
            </Card>

            {/* Bottom Row - Speed and Workload */}
              <Card className="">
                <CardHeader>
                  <CardTitle className="">里程碑统计</CardTitle>
                  <CardDescription className="text-sm md:text-base">
                    <div className="text-sm md:text-base text-gray-500 dark:text-gray-400">
                      <GaugeIcon className="w-4 h-4 md:w-5 md:h-5 inline-block mr-1" />
                      平均完成速度
                      {velocityData.length > 0 ? (
                        Math.round(
                          velocityData
                            .map((item) => item.count)
                            .filter((item) => item !== 0)
                            .reduce((a, b) => a + b, 0) /
                            velocityData.filter((item) => item.count !== 0).length
                        )
                      ) : 0} h
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {velocityData && velocityData.length > 0 ? (
                    <BarChart
                      velocityData={velocityData}
                    />
                  ) : (
                    <div className="flex items-center justify-center h-[200px] text-gray-500">
                      暂无里程碑数据
                    </div>
                  )}
                </CardContent>
              </Card>

          </div>
        </main>

      </div>
    </>
  );
}


