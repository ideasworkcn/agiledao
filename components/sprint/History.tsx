"use client";

import React from "react";
import { Sprint } from "@/types/Model"; 
import { Button } from "@/components/ui/button";

interface HistoryProps {
  sprintList: Sprint[];
  getSprintById: (id: string) => void;
  productId: string;
  createSprint: (productId: string) => void;
}

function History({ sprintList, getSprintById, productId, createSprint }: HistoryProps) {
  const [isLoading, setIsLoading] = React.useState(false);
  return (
    <aside className="w-full md:w-64 lg:w-72 shrink-0 border-r bg-white rounded-lg">
      <div className="flex h-full flex-col p-4">
        <h3 className="mb-4 text-lg md:text-xl font-semibold text-gray-900">项目阶段计划</h3>
        <div className="space-y-3">
          <Button
            onClick={() => createSprint(productId)}
            className="w-full"
            variant="default"
          >
            添加阶段 Sprint
          </Button>
          {Array.isArray(sprintList) && sprintList.length > 0 ? (
            sprintList.map((sprint: Sprint) => (
              <div
                key={sprint.id}
                onClick={() => getSprintById(sprint.id)}
                className="rounded-lg border border-gray-200 bg-white p-3 md:p-4 shadow-md hover:shadow-lg active:bg-gray-50 cursor-pointer transition-all duration-300"
              >
                <h4 className="text-sm md:text-base font-semibold text-gray-900 mb-2 flex flex-wrap items-center">
                  <span className="mr-2">{sprint.name}</span>
                  <span
                    className={`text-xs font-medium px-2 py-1 rounded-full mt-1 md:mt-0 ${
                      sprint.status === '规划中'
                        ? 'text-yellow-600 bg-yellow-100'
                        : sprint.status === '进行中'
                        ? 'text-blue-600 bg-blue-100'
                        : sprint.status === '已结束'
                        ? 'text-green-600 bg-green-100'
                        : 'text-gray-600 bg-gray-100'
                    }`}
                  >
                    {sprint.status || '进行中'}
                  </span>
                </h4>
                <div className="flex items-center justify-between">
                  <p className="text-xs md:text-sm text-gray-600">
                    {sprint.start_date} - {sprint.end_date}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="mt-4">
              <p className="text-sm text-gray-500">No sprints available</p>
              <Button
                onClick={() => {
                  // TODO: 调用AI接口生成Sprint计划
                setIsLoading(true);
                fetch(`/api/ai/sprint`, {
                  method: 'POST',
                  body: JSON.stringify({ productId }),
                })
                  .then(res => res.json())
                  .then(data => {
                    console.log('AI生成Sprint计划成功:', data);
                    window.location.reload();
                  })
                  .catch(err => {
                    console.error('AI生成Sprint计划失败:', err);
                  })
                  .finally(() => setIsLoading(false));
                  console.log('AI规划Sprint for product:', productId);
                }}
                className="w-full flex items-center justify-center gap-2 mt-24"
                variant="outline"
              >
                
                {isLoading ? (
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite] mr-2" />
                ) : null}
                AI智能规划Sprint
              </Button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

export default History;
