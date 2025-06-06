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
          {teamMembers.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between rounded-lg bg-card hover:bg-accent/10 transition-colors"
            >
              <div className="flex items-center gap-2">
                {/* <Avatar className="h-8 w-8">
                  <AvatarImage src={`https://avatar.vercel.sh/${member.email}`} />
                  <AvatarFallback>{member.name[0]}</AvatarFallback>
                </Avatar> */}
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
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}