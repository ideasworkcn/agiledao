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

    const inputBaseClass = "bg-transparent border-0 p-0 h-7 focus-visible:ring-1 focus-visible:ring-offset-0";
    const selectBaseClass = "bg-transparent border-0 p-0 h-7 focus-visible:ring-1 focus-visible:ring-offset-0 shadow-none";

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
                <Input
                    name="name"
                    className={`text-2xl font-semibold ${inputBaseClass}`}
                    type="text"
                    onChange={handleInputChange}
                    placeholder="Sprint 名称"
                    value={sprint.name || ""}
                />
                <div className="flex items-center gap-1">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            if (window.confirm("确定要删除这个阶段Sprint 吗？删除后无法恢复")) {
                                deleteSprintById(sprint.id);
                            }
                        }}
                    >
                        删除
                    </Button>
                    <Button
                        variant="default"
                        size="sm"
                        onClick={saveSprint}
                    >
                        保存
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <Input
                    name="goal"
                    className={inputBaseClass}
                    onChange={handleInputChange}
                    placeholder="Sprint 目标"
                    value={sprint.goal || ""}
                />
                <Select
                    value={sprint.status}
                    onValueChange={(value) => setSprint({ ...sprint, status: value })}
                >
                    <SelectTrigger className={selectBaseClass}>
                        <SelectValue placeholder="Sprint 状态" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="规划中">规划中</SelectItem>
                        <SelectItem value="进行中">进行中</SelectItem>
                        <SelectItem value="已结束">已结束</SelectItem>
                    </SelectContent>
                </Select>

                <Input
                    name="start_date"
                    className={inputBaseClass}
                    type="date"
                    placeholder="开始时间"
                    value={String(sprint.start_date || "")}
                    onChange={handleInputChange}
                />
                <Input
                    name="end_date"
                    className={inputBaseClass}
                    type="date"
                    placeholder="结束时间"
                    value={String(sprint.end_date || "")}
                    onChange={handleInputChange}
                />
                <Input
                    name="daily_standup"
                    className={inputBaseClass}
                    placeholder="每日站会时间地点"
                    value={String(sprint.daily_standup || "")}
                    onChange={handleInputChange}
                />
                <Input
                    name="sprint_review"
                    className={inputBaseClass}
                    placeholder="评审会议时间地点"
                    value={String(sprint.sprint_review || "")}
                    onChange={handleInputChange}
                />
            </div>

            <Textarea
                name="review_summary"
                className="min-h-[60px] bg-transparent border-0 focus-visible:ring-1 focus-visible:ring-offset-0 p-0"
                placeholder="阶段评审总结"
                value={String(sprint.review_summary || "")}
                onChange={(e) => setSprint({ ...sprint, review_summary: e.target.value })}
            />
        </div>
    );
}

export default SprintInfo;