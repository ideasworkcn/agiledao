#!/bin/bash
cd /Users/william/ideaswork/repo/agiledao 
pnpm install
pnpm run build
rsync -avz --delete --exclude='node_modules' --exclude='.next/cache'  --exclude='components' --exclude='.git' /Users/william/ideaswork/repo/agiledao/ ubuntu@129.226.159.129:/home/ubuntu/agiledao
ssh ubuntu@129.226.159.129 << EOF
  cd /home/ubuntu/agiledao
  sudo su
  # 检查是否安装了 Node.js
  if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
  fi

  # 检查是否安装了 npm
  if ! command -v npm &> /dev/null; then
    sudo apt-get install -y npm
  fi

  # 检查是否安装了 pnpm
  if ! command -v pnpm &> /dev/null; then
    npm install -g pnpm
  fi

  # 检查是否安装了 pm2，如果没有则全局安装
  if ! command -v pm2 &> /dev/null; then
    pnpm install -g pm2
  fi

  # 停止并删除现有服务
  pm2 stop scrum || true      # 停止服务（如果存在）
  pm2 delete scrum || true    # 删除服务（如果存在）

  # 更新依赖并构建项目
  pnpm install                # 安装依赖

  # 使用 PM2 启动服务（后台运行）
  pm2 start 'pnpm run start' --name scrum

  # 保存 PM2 进程列表，确保重启后自动恢复
  pm2 save

  # 4. 等待服务启动（根据项目启动速度调整，通常 3-10 秒）
  sleep 5

  echo "测试接口响应："
  curl -k -s -w "\nHTTP 状态码: %{http_code}\n" https://scrum.ideaswork.cn/api/product

EOF


