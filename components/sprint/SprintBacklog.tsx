"use client";
import { useToast } from "@/hooks/use-toast"
import ChooseBacklog from "./ChooseBacklog";
import { UserStory, Sprint } from "@/types/Model";
import { useState, useEffect } from "react";



interface SprintBacklogProps {
  sprint: Sprint;
  setBacklogList: (list: UserStory[]) => void;
  backlogList: UserStory[];
  getProductBacklogList: (productId: string) => Promise<UserStory[]>;
}

function SprintBacklog({
  sprint,
  setBacklogList,
  backlogList,
  getProductBacklogList
}: SprintBacklogProps) {
  const { toast } = useToast();
  const [sprintBacklogList, setSprintBacklogList] = useState<UserStory[]>([]);

  const getSprintBacklogList = async (sprintId: string): Promise<UserStory[]> => {
    try {
      const response = await fetch(`/api/sprint/userstory?sprint_id=${sprintId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch sprint backlog');
      }
      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error('Invalid data format received from server');
      }
      const sortedData = [...data].sort((a, b) => b.importance - a.importance);
      setSprintBacklogList(sortedData);
      return sortedData;
    } catch (error) {
      console.error('Error fetching sprint backlog:', error);
      toast({
        title: "获取 Sprint Backlog 失败",
        description: error instanceof Error ? error.message : "未知错误",
        variant: "destructive"
      });
      setSprintBacklogList([]);
      return [];
    }
  };

  useEffect(() => {
    if (sprint?.id) {
      getSprintBacklogList(sprint.id).catch(error => {
        console.error('Error in useEffect when fetching sprint backlog:', error);
        toast({
          title: "获取 Sprint Backlog 失败",
          description: error instanceof Error ? error.message : "未知错误",
          variant: "destructive"
        });
      });
    }
  }, [sprint?.id]);

  const addBacklogToSprint = async (sprintId: string, backlogId: string) => {
    try {
      const response = await fetch('/api/sprint/userstory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sprint_id: sprintId,
          user_story_id: backlogId
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add backlog to sprint');
      }

      // Refresh both sprint backlog and product backlog lists
      const [sprintBacklog, productBacklog] = await Promise.all([
        getSprintBacklogList(sprintId),
        getProductBacklogList(sprint.product_id)
      ]);

      setSprintBacklogList(sprintBacklog);
      setBacklogList(productBacklog);

      toast({ title: "添加成功", variant: "default" });
    } catch (error) {
      console.error('Error adding backlog to sprint:', error);
      toast({
        title: "添加失败",
        description: error instanceof Error ? error.message : "未知错误",
        variant: "destructive"
      });
    }
  };

  const deleteBacklogFromSprint = async (sprintId: string, backlogId: string) => {
    try {
      const deleteResponse = await fetch(`/api/sprint/userstory`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sprint_id: sprintId,
          user_story_id: backlogId
        }),
      });

      if (!deleteResponse.ok) {
        throw new Error('Failed to remove backlog from sprint');
      }

      setSprintBacklogList(prev => prev.filter(row => row.id !== backlogId));

      const fetchResponse = await fetch(`/api/userstory/product?product_id=${sprint.product_id}`);
      const res: UserStory[] = await fetchResponse.json();
      res.sort((a, b) => b.importance - a.importance);
      setBacklogList(res);
      toast({ title: "移除成功", variant: "default" });
    } catch (error) {
      console.error('Error removing backlog:', error);
      toast({ 
        title: "移除失败",
        description: error instanceof Error ? error.message : "未知错误",
        variant: "destructive" 
      });
    }
  };

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">待办｜Backlog</h3>
        <ChooseBacklog
          sprint={sprint}
          backlogList={backlogList}
          addBacklogToSprint={addBacklogToSprint}
        />
      </div>
      <div className="border rounded-md">
        <table className="w-full caption-bottom text-sm">
          <thead>
            <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
              <th className="h-8 px-4 text-left align-middle font-medium text-muted-foreground">编号</th>
              <th className="h-8 px-4 text-left align-middle font-medium text-muted-foreground">用户故事</th>
              <th className="h-8 px-4 text-left align-middle font-medium text-muted-foreground hidden xl:table-cell">人天</th>
              <th className="h-8 px-4 text-left align-middle font-medium text-muted-foreground hidden xl:table-cell">如何演示</th>
              {/* <th className="h-8 px-4 text-left align-middle font-medium text-muted-foreground">负责人</th> */}
              <th className="h-8 px-4 text-left align-middle font-medium text-muted-foreground">状态</th>
              <th className="h-8 px-4 text-left align-middle font-medium text-muted-foreground">操作</th>
            </tr>
          </thead>
          <tbody>
            {sprintBacklogList.map((row) => (
              <tr key={row.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                <td className="p-2 align-middle text-sm">
                  <div className="w-8 pl-2">{row.number}</div>
                </td>
                <td className="p-2 align-middle text-sm">
                  {row.name}
                </td>
                <td className="p-2 align-middle text-sm hidden xl:table-cell">
                  {row.estimate}
                </td>
                <td className="p-2 align-middle text-sm hidden xl:table-cell relative group">
                  <div className="truncate max-w-[300px]">
                    {row.howtodemo}
                  </div>
                  {row.howtodemo && row.howtodemo.length > 0 && (
                    <div className="invisible group-hover:visible absolute z-10 bg-white border rounded-md shadow-lg p-2 min-w-[200px] max-w-[400px] whitespace-pre-wrap left-0 mt-1">
                      {row.howtodemo}
                    </div>
                  )}
                </td>
                {/* <td className="p-2 align-middle text-sm">
                  {row.fzr}
                </td> */}
                <td className="p-2 align-middle">
                  <span className={`inline-block min-w-[80px] text-center px-2 py-1 text-xs font-medium rounded-full ${
                    row.status === "Done" ? "bg-green-100 text-green-800" :
                    row.status === "In Progress" ? "bg-yellow-100 text-yellow-800" :
                    row.status === "To Do" ? "bg-blue-100 text-blue-800" : ""
                  }`}>
                    {row.status}
                  </span>
                </td>
                <td className="p-2 align-middle">
                  <button
                    onClick={() => deleteBacklogFromSprint(sprint.id, row.id)}
                    className="text-sm font-medium text-destructive hover:text-destructive/90"
                  >
                    移除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SprintBacklog;