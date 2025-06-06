
"use client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Sprint } from "@/types/Model";

interface SprintInfoProps {
    sprint: Sprint;
    deleteSprintById: (id: string) => void;
    setSprint: (sprint: Sprint) => void;
    saveSprint: () => void;
}

function SprintInfo({
    sprint,
    deleteSprintById,
    setSprint,
    saveSprint,
}: SprintInfoProps) {
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setSprint({ ...sprint, [name]: value });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
                <div className="text-2xl font-semibold flex w-full sm:w-xl items-center">
                    <Input
                        name="name"
                        className="outline-none border-none focus:outline-none px-0 text-gray-900 text-2xl font-semibold w-full min-w-fit"
                        type="text"
                        onChange={handleInputChange}
                        placeholder="Sprint Name"
                        value={sprint.name || ""}
                    />
                </div>
                <div className="flex flex-row items-center gap-3 w-full sm:w-auto">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            if (window.confirm("确定要删除这个阶段Sprint 吗？删除后无法恢复")) {
                                deleteSprintById(sprint.id);
                            }
                        }}
                        className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors w-full sm:w-auto"
                    >
                        删除
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={saveSprint}
                        className="rounded-full bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 transition-colors w-full sm:w-auto"
                    >
                        保存
                    </Button>
                   
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label htmlFor="goal" className="text-sm font-medium text-gray-700">
                        Sprint 目标
                    </label>
                    <Input
                        name="goal"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
                        type="text"
                        onChange={handleInputChange}
                        placeholder="Sprint 目标"
                        value={sprint.goal || ""}
                    />
                </div>
                <div className="space-y-2">
                    <label htmlFor="goal" className="text-sm font-medium text-gray-700">
                        Sprint 状态
                    </label>
                    <Select
                        name="status"
                        value={sprint.status }
                        onValueChange={(value) => 
                            setSprint({ ...sprint, status: value })
                        }
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="选择状态" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="规划中">规划中</SelectItem>
                            <SelectItem value="进行中">进行中</SelectItem>
                            <SelectItem value="已结束">已结束</SelectItem>
                        </SelectContent>
                    </Select>

                </div>

            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                    { label: "开始时间", key: "start_date", type: "date" },
                    { label: "结束时间", key: "end_date", type: "date" },
                    {
                        label: "每日站会",
                        key: "daily_standup",
                        placeholder: "输入每日站会时间地点",
                    },
                    {
                        label: "评审会议",
                        key: "sprint_review",
                        placeholder: "输入评审时间地点",
                    },
                ].map(({ label, key, type, placeholder }) => (
                    <div key={key} className="space-y-2">
                        <label htmlFor={key} className="text-sm font-medium text-gray-700">
                            {label}
                        </label>
                        <Input
                            id={key}
                            name={key}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
                            type={type || "text"}
                            placeholder={placeholder}
                            value={String(sprint[key as keyof Sprint] || "")}
                            onChange={handleInputChange}
                        />
                    </div>
                ))}
            </div>
            <div className="space-y-2">
                <label htmlFor="review_summary" className="text-sm font-medium text-gray-700">
                    阶段评审总结
                </label>
                <Textarea
                    id="review_summary"
                    name="review_summary"
                    className="min-h-[100px] resize-y"
                    placeholder="输入阶段评审总结"
                    value={String(sprint.review_summary || "")}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                        setSprint({ ...sprint, [e.target.name]: e.target.value });
                    }}
                />
            </div>
        </div>
    );
}
export default SprintInfo;