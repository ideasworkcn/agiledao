import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Product } from '@/types/Model';

type TeamMember = {
  id: string;
  name: string;
  avatar?: string;
  role?: string;
};

interface TeamCardProps {
    product: Product;
}

export default function TeamCard({ product }: TeamCardProps) {
  // TODO: 根据productId查询任务表和用户表获取团队成员数据
  const teamMembers: TeamMember[] = [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>团队成员</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex flex-wrap gap-4">
          {teamMembers.map((member) => (
            <div key={member.id} className="flex items-center gap-2">
              <Avatar>
                <AvatarImage src={member.avatar} />
                <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">{member.name}</p>
                {member.role && (
                  <p className="text-xs text-muted-foreground">{member.role}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}