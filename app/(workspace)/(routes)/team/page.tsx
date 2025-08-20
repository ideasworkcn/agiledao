'use client'
/**
 * @license 敏捷之道软件
 * 商业用途必须获得书面授权
 * 侵权举报: ideaswork@qq.com
 * 法律依据:《计算机软件保护条例》第二十四条
 */
import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useEffect } from 'react';
import { User } from '@/types/Model'
import { useToast } from "@/hooks/use-toast"



export default function ScrumTeamManagement() {
  const [members, setMembers] = useState<User[]>([ ])
  const {toast} = useToast();



  // 提取fetchUsers函数，以便在重置密码后重新获取数据
  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/user');
      if (!response.ok) {
        toast({
          variant: "destructive",
          title: "错误",
          description: (await response.json()).message,
        });
        return;
      }
      const data = await response.json();
      setMembers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);


  

  const [editingMember, setEditingMember] = useState<User | null>(null)
  const [resetingMember, setResetingMember] = useState<User | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);


  const updateMember = async () => {
    if (editingMember) {
      try {
        const response = await fetch('/api/user', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(editingMember),
        });

        if (!response.ok) {
          toast({
            variant: "destructive",
            title: "错误",
            description: (await response.json()).message,
          });
          return;
        }

        const updatedMember = await response.json();
        setMembers(members.map(m => m.id === updatedMember.id ? updatedMember : m));
        setEditingMember(null);
        toast({
          title: "成功",
          description: "用户已成功更新",
        });

        // Close the dialog after successful update
        setShowModal(false);
      } catch (error) {
        console.error('Error updating user:', error);
        toast({
          variant: "destructive",
          title: "错误",
          description: "更新用户时出错",
        });
      }
    }
  }



  const [selectedRole, setSelectedRole] = useState('all')
  const filteredMembers = Array.isArray(members) ? members.filter(member => {
    const matchesSearchTerm = (member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.position?.toLowerCase().includes(searchTerm.toLowerCase())) ?? false

    const matchesRole = selectedRole === 'all' || member.role === selectedRole

    return matchesSearchTerm && matchesRole
  }) : [];

  const InviteMember = () => {
    const workspaceUrl = window.location.origin + '/workspace';
    const inviteMessage = `请访问以下链接注册并加入团队: ${workspaceUrl}`;
    navigator.clipboard.writeText(inviteMessage).then(() => {

      toast({
        title: "成功",
        description: "邀请链接已复制到剪贴板",
      });
    }).catch(err => {
      console.error('无法复制邀请链接', err);
    });
  }


  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8">团队管理</h1>
      <Card>
        <CardHeader>
          <CardTitle>团队成员</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
          <div className="flex space-x-4">
            <Input
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mb-4"
            />
            <Select
              value={selectedRole}
              onValueChange={(value) => setSelectedRole(value)}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="Scrum Master">Scrum Master</SelectItem>
                <SelectItem value="Product Owner">Product Owner</SelectItem>
                <SelectItem value="Developer">Developer</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={InviteMember}>邀请成员</Button>
          </div>
          
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>姓名</TableHead>
                  <TableHead>账号</TableHead>
                  <TableHead>角色</TableHead>
                  <TableHead>岗位</TableHead>
                  <TableHead>时薪</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMembers.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>{member.name}</TableCell>
                    <TableCell>{member.email}</TableCell>
                    <TableCell>{member.role}</TableCell>
                    <TableCell>{member.position}</TableCell>
                    <TableCell>{member.hourly_rate}</TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Dialog open={showModal} onOpenChange={setShowModal}>
                          <DialogTrigger asChild>
                            <Button variant="outline" onClick={() => { setEditingMember(member); setShowModal(true); }}>编辑</Button>
                          </DialogTrigger>
                          <DialogContent className="bg-white ">
                            <DialogHeader>
                              <DialogTitle>编辑人员信息</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                              <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="name" className="text-right">
                                  姓名
                                </Label>
                                <Input
                                  id="name"
                                  value={editingMember?.name||''}
                                  onChange={(e) => setEditingMember({ ...editingMember!, name: e.target.value })}
                                  className="col-span-3"
                                />
                              </div>
                              <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="email" className="text-right">
                                  邮箱
                                </Label>
                                <Input
                                  id="email"
                                  value={editingMember?.email||''}
                                  onChange={(e) => setEditingMember({ ...editingMember!, email: e.target.value })}
                                  className="col-span-3"
                                />
                              </div>
                              <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="position" className="text-right">
                                  部门岗位
                                </Label>
                                <Input
                                  id="position"
                                  value={editingMember?.position||''}
                                  onChange={(e) => setEditingMember({ ...editingMember!, position: e.target.value })}
                                  className="col-span-3"
                                />
                              </div>
                              <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="role" className="text-right">
                                  项目角色
                                </Label>
                                <Select
                                  value={editingMember?.role||''}
                                  onValueChange={(value) => setEditingMember({ ...editingMember!, role: value as "Team Member" | "Scrum Master" | "Product Owner" })}
                                >
                                  <SelectTrigger className=" col-span-3">
                                    <SelectValue placeholder="Select role" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="Team Member">Team Member</SelectItem>
                                    <SelectItem value="Scrum Master">Scrum Master</SelectItem>
                                    <SelectItem value="Product Owner">Product Owner</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="hourly_rate" className="text-right">
                                  时薪
                                </Label>
                                <Input
                                  id="hourly_rate"
                                  type="number"
                                  value={editingMember?.hourly_rate || ''}
                                  onChange={(e) => setEditingMember({ ...editingMember!, hourly_rate: parseInt(e.target.value) })}
                                  className="col-span-3"
                                  placeholder="请输入时薪"
                                />
                              </div>
                              {/* <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="status" className="text-right">
                                  账号状态
                                </Label>
                                <Select
                                  value={editingMember?.status || ''}
                                  onValueChange={(value) => setEditingMember({ ...editingMember!, status: value as "Active" | "Inactive" })}
                                >
                                  <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Select status" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="Active">正常</SelectItem>
                                    <SelectItem value="Inactive">停用</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div> */}
                            </div>
                            <Button onClick={updateMember}>保存</Button>
                          </DialogContent>
                        </Dialog>
                        <Dialog open={showResetModal} onOpenChange={(open) => { setShowResetModal(open); if (!open) setResetingMember(null); }}>
                          <DialogTrigger asChild>
                            <Button variant="link" onClick={() => { setResetingMember(member); setShowResetModal(true); }}>重置密码</Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>重置密码</DialogTitle>
                            </DialogHeader>
                            <div className="py-4">
                              <p>确定要重置该用户的密码吗？重置后的默认密码为123456。</p>
                            </div>
                            <div className="flex justify-end space-x-2">
                              <Button variant="outline" onClick={() => { setShowResetModal(false); setResetingMember(null); }}>
                                取消
                              </Button>
                              <Button onClick={async () => {
                                try {
                                  const response = await fetch('/api/user/resetpass', {
                                    method: 'POST',
                                    headers: {
                                      'Content-Type': 'application/json',
                                    },
                                    body: JSON.stringify({ email: resetingMember?.email }),
                                  });

                                  if (!response.ok) {
                                    toast({
                                      variant: "destructive",
                                      title: "错误",
                                      description: (await response.json()).message,
                                    });
                                    return;
                                  }

                                  toast({
                                    title: "成功",
                                    description: "密码重置成功",
                                  });
                                  setShowResetModal(false);
                                  setResetingMember(null);
                                  // 重新获取用户列表以刷新数据
                                  await fetchUsers();
                                } catch (error) {
                                  console.error('Error resetting password:', error);
                                  toast({
                                    variant: "destructive",
                                    title: "错误", 
                                    description: "重置密码时出错",
                                  });
                                }
                              }}>
                                确认重置
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
