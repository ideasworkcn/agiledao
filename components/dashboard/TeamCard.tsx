import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Product } from '@/types/Model';
import { useEffect } from 'react';

type TeamMember = {
  id: string;
  name: string;
  email: string;
  role?: string;
  taskCount: number;
  totalActualHours: number;
  totalPay: number;
};

interface TeamCardProps {
  product?: Product;
}

export default function TeamCard({ product }: TeamCardProps) {
  // 请求接口获取团队成员数据
  const [teamMembers, setTeamMembers] = React.useState<TeamMember[]>([]);
  
  useEffect(() => {
    if (!product?.id) return;
    
    fetch(`/api/team?product_id=${product.id}`)
      .then((res) => res.json())
      .then((data) => setTeamMembers(data))
      .catch((error) => {
        console.error('获取团队成员失败:', error);
        setTeamMembers([]);
      });
  }, [product?.id]);

  if (!product) {
    return null;
  }

  return (
    <Card className=" bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-300 h-full">
      <CardHeader>
        <CardTitle className=''>团队成员</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          {teamMembers?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <span className="text-sm text-muted-foreground">
                暂无参与成员
              </span>
              <span className="text-xs text-muted-foreground mt-1">
                需要在任务中添加负责人
              </span>
            </div>
          ) : (
            teamMembers?.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between rounded-lg bg-card hover:bg-accent/10 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold">
                      {member.name}
                    </span>
                    {member.role && (
                      <span className="text-xs text-muted-foreground">
                        {member.role}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-medium">{member.taskCount}</span>
                    <span className="text-xs text-muted-foreground">任务数</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-medium">{member.totalActualHours}</span>
                    <span className="text-xs text-muted-foreground">工时(h)</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-medium">{member.totalPay}</span>
                    <span className="text-xs text-muted-foreground">成本(元)</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}