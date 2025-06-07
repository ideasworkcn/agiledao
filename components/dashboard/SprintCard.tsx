import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import moment from "moment";
import { CalendarDays } from "lucide-react";


import { Sprint, UserStory as Backlog, Task } from "@/types/Model";

interface SprintCardProps {
  sprint: Sprint;
  backlogList: Backlog[];
  taskList: Task[];
}

export default function SprintCard({ sprint, backlogList, taskList }: SprintCardProps) {
    // 检查 sprint 对象是否存在且有效
    if (!sprint || Object.keys(sprint).length === 0) {
      return null;
    }
    const daysLeft = Math.round((new Date(sprint.end_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    const completionPercentage = Array.isArray(taskList) && taskList.length > 0 
      ? Math.round((taskList.filter((task: Task) => task && task.status === "Done").length / taskList.length) * 10000) / 100
      : 0;
    
    // 计算所有backlog的预估总时间
    const totalBacklogEstimate = Array.isArray(backlogList) 
      ? backlogList.reduce((sum, backlog) => sum + (backlog.estimate || 0), 0)
      : 0;
    
    // 计算所有任务的实际总时间
    const totalTaskHours = Array.isArray(taskList) 
      ? Math.round(taskList.reduce((sum, task) => sum + (task.hours || 0), 0)/8)
      : 0;
    return (
      <Card className="col-span-full lg:col-span-4 bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-300 h-full">
        <CardHeader className="pb-0  bg-white ">
            <CardTitle className="">当前阶段：{sprint.name}-{sprint.goal}</CardTitle>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between  w-full">
                <div className="flex items-center gap-2">
                    <CalendarDays className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    <div className="text-sm sm:text-base font-medium text-gray-700 dark:text-gray-300">
                        <time dateTime={sprint.start_date} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                            {moment(sprint.start_date).format('YYYY-MM-DD')}
                        </time>
                        <span className="mx-2 text-gray-400">→</span>
                        <time dateTime={sprint.end_date} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                            {moment(sprint.end_date).format('YYYY-MM-DD')}
                        </time>
                    </div>
                </div>

                <div className={`inline-flex items-center gap-2 py-1 px-4 rounded-full text-sm font-medium transition-colors ${
                    sprint.status === '规划中'
                        ? 'text-yellow-700 bg-yellow-50 dark:text-yellow-300 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800'
                        : sprint.status === '进行中'
                        ? 'text-blue-700 bg-blue-50 dark:text-blue-300 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800'
                        : sprint.status === '已结束'
                        ? 'text-green-700 bg-green-50 dark:text-green-300 dark:bg-green-900/30 border border-green-200 dark:border-green-800'
                        : 'text-gray-700 bg-gray-50 dark:text-gray-300 dark:bg-gray-900/30 border border-gray-200 dark:border-gray-800'
                }`}>
                    <span className={`w-2.5 h-2.5 rounded-full ${
                        sprint.status === '规划中'
                            ? 'bg-yellow-500'
                            : sprint.status === '进行中'
                            ? 'bg-blue-500'
                            : sprint.status === '已结束'
                            ? 'bg-green-500'
                            : 'bg-gray-500'
                    }`}></span>
                    {sprint.status}
                </div>
            </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:gap-4 p-4 sm:p-6">
          <div className="flex flex-wrap gap-2">
            <div className="flex-1 min-w-[120px] bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 p-2 rounded-lg">
              <div className="text-sm text-blue-600 dark:text-blue-300">剩余天数</div>
              <div className="flex items-baseline">
                <span className="text-2xl font-bold text-blue-700 dark:text-blue-200">
                  {daysLeft <= 0 ? "0" : daysLeft}
                </span>
                <span className="ml-1 text-blue-600 dark:text-blue-300">天</span>
              </div>
            </div>

            <div className="flex-1 min-w-[120px] bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-800 p-2 rounded-lg">
              <div className="text-sm text-green-600 dark:text-green-300">完成进度</div>
              <div className="flex items-baseline">
                <span className="text-2xl font-bold text-green-700 dark:text-green-200">
                  {completionPercentage}
                </span>
                <span className="ml-1 text-green-600 dark:text-green-300">%</span>
              </div>
            </div>

            <div className="flex-1 min-w-[120px] bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900 dark:to-purple-800 p-2 rounded-lg">
              <div className="text-sm text-purple-600 dark:text-purple-300">预估工时</div>
              <div className="flex items-baseline">
                <span className="text-2xl font-bold text-purple-700 dark:text-purple-200">
                  {totalBacklogEstimate}
                </span>
                <span className="ml-1 text-purple-600 dark:text-purple-300">人天</span>
              </div>
            </div>

            <div className="flex-1 min-w-[120px] bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900 dark:to-orange-800 p-2 rounded-lg">
              <div className="text-sm text-orange-600 dark:text-orange-300">实际工时</div>
              <div className="flex items-baseline">
                <span className="text-2xl font-bold text-orange-700 dark:text-orange-200">
                  {totalTaskHours}
                </span>
                <span className="ml-1 text-orange-600 dark:text-orange-300">人天</span>
              </div>
            </div>
          </div>
   
          <div className="bg-white dark:bg-gray-700 p-3 rounded-lg shadow-inner">
            {/* <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200">会议信息</h3> */}
            <div className="flex items-center justify-between mb-2">
                <div className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                  每日站会：{sprint.daily_standup}
                </div>
                <div className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
                  评审会议：{sprint.sprint_review}
                </div>
            </div>
            <div className="relative">
              <div className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 hover:line-clamp-none transition-all duration-200" 
                   title={sprint.review_summary}>
                <span className="font-medium">评审总结: </span>
                {sprint.review_summary}
              </div>
              <div className="absolute bottom-0 right-0 bg-gradient-to-l from-white dark:from-gray-700 to-transparent w-8 h-full pointer-events-none"></div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-700 p-4 rounded-lg shadow-inner">
            <div className="flex items-center justify-between mb-4">
              <h3 className=" font-bold text-gray-800 dark:text-gray-200">
                当前阶段待办列表｜Backlog
              </h3>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full bg-green-500"></span>
                  <span className="text-gray-600 dark:text-gray-300">已完成</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                  <span className="text-gray-600 dark:text-gray-300">进行中</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-1">
              {Array.isArray(backlogList) && backlogList.map((backlog: Backlog) => (
                <div 
                  key={backlog.id} 
                  className={`text-sm flex items-center pl-2 justify-between  rounded-lg transition-colors ${
                    backlog.status === 'Done'
                      ? 'bg-green-50 dark:bg-green-900/20'
                      : backlog.status === 'In Progress'
                      ? 'bg-blue-50 dark:bg-blue-900/20'
                      : 'bg-gray-50 dark:bg-gray-900/20'
                  }`}
                >
                  <div className="flex-grow items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${
                      backlog.status === 'Done'
                        ? 'bg-green-500'
                        : backlog.status === 'In Progress'
                        ? 'bg-blue-500'
                        : 'bg-gray-500'
                    }`}></span>
                    <span className=" text-gray-800 dark:text-gray-200">{backlog.name}</span>
                  </div>

                  <div className="flex-2 items-center gap-2 w-28">
                    {backlog.fzr && (
                      <div className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                        负责人: {backlog.fzr}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-3 items-center gap-3 ">
                    <div className="px-2 py-1 text-sm rounded-md bg-gray-100 dark:bg-gray-800">
                      <span className="text-gray-600 dark:text-gray-300">预估 </span>
                      <span className="font-medium text-gray-800 dark:text-gray-200">{backlog.estimate || 0}</span>
                      <span className="text-gray-600 dark:text-gray-300"> 天</span>
                    </div>
                    {/* <div className={`w-20 text-sm font-medium ${
                      backlog.status === 'Done'
                        ? 'text-green-600 dark:text-green-400'
                        : backlog.status === 'In Progress'
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}>
                      {backlog.status}
                    </div> */}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
        </CardContent>
      </Card>
    );
  }