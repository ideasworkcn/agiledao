import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import moment from "moment";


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
    return (
      <Card className="col-span-full lg:col-span-4 bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-300 h-full">
        <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-white gdark:bg-gray-700">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
            <CardTitle className="text-xl font-bold  text-gray-800 dark:text-gray-100">{sprint.name}：{sprint.goal}</CardTitle>
            <div className="text-base sm:text-base font-medium text-gray-900 dark:text-gray-400">
              <time dateTime={sprint.start_date}>{moment(sprint.start_date).format('YYYY-MM-DD')}</time>
              {' '}-{' '}
              <time dateTime={sprint.end_date}>{moment(sprint.end_date).format('YYYY-MM-DD')}</time>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:gap-6 p-4 sm:p-6">
  
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="bg-blue-100 dark:bg-blue-900 p-3 sm:p-4 rounded-lg shadow-inner text-center">
              <div className="text-3xl sm:text-3xl font-bold text-blue-600 dark:text-blue-300">
                {daysLeft <= 0 ? "0" : daysLeft}
              </div>
              <div className="text-base text-blue-500 dark:text-blue-200 mt-1">
                {daysLeft <= 0 ? "Ended" : "Days Left"}
              </div>
            </div>
            <div className="bg-green-100 dark:bg-green-900 p-3 sm:p-4 rounded-lg shadow-inner text-center">
              <div className="text-3xl sm:text-3xl font-bold text-green-600 dark:text-green-300">
                {completionPercentage}%
              </div>
              <div className="text-base text-green-500 dark:text-green-200 mt-1">
                Completion Progress
              </div>
            </div>
          </div>
   
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="bg-gray-50 dark:bg-gray-700 p-4 sm:p-6 rounded-lg shadow-inner">
              <div className="text-lg sm:text-xl font-bold text-gray-800 dark:text-gray-200 mb-2 sm:mb-3">Daily Standup</div>
              <div className="text-sm sm:text-base text-gray-600 dark:text-gray-300">{sprint.daily_standup}</div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 p-4 sm:p-6 rounded-lg shadow-inner">
              <div className="text-lg sm:text-xl font-bold text-gray-800 dark:text-gray-200 mb-2 sm:mb-3">Sprint Review</div>
              <div className="text-sm sm:text-base text-gray-600 dark:text-gray-300">{sprint.sprint_review}</div>
            </div>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700 p-4 sm:p-6 rounded-lg shadow-inner">
            <div className="text-lg sm:text-xl font-bold text-gray-800 dark:text-gray-200 mb-2 sm:mb-3">Sprint Backlog（Estimated Days）</div>
            <ul className="list-disc pl-4 sm:pl-6 text-gray-600 dark:text-gray-300 space-y-1 sm:space-y-2">
              {Array.isArray(backlogList) && backlogList.map((backlog: Backlog) => (
                <li key={backlog.id} className="text-base sm:text-lg">
                  {backlog.name} <span className="font-medium">({backlog.estimate || 0})</span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    );
  }