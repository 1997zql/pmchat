#!/bin/bash
# PMChat 自动部署脚本
# 从GitHub拉取代码并自动部署

set -e

# 配置
REPO="https://github.com/1997zql/pmchat.git"
DEPLOY_DIR="/var/www/pmchat"
DOMAIN="pmchat.cn"
EMAIL="admin@pmchat.cn"

echo "🚀 PMChat 部署脚本开始..."
echo "========================================"

# 1. 安装必要软件
echo "📦 安装必要软件..."
apt update && apt install -y git nginx certbot python3-certbot-nginx

# 2. 创建部署目录
echo "📁 创建部署目录..."
mkdir -p $DEPLOY_DIR
cd $DEPLOY_DIR

# 3. 克隆或更新代码
echo "📥 从GitHub拉取代码..."
if [ -d ".git" ]; then
    echo "代码已存在，执行更新..."
    git pull origin main --force
else
    git clone $REPO .
fi

# 4. 设置权限
echo "🔒 设置文件权限..."
chown -R www-data:www-data $DEPLOY_DIR
chmod -R 755 $DEPLOY_DIR

# 5. 配置Nginx
echo "🌐 配置Nginx..."
cat > /etc/nginx/sites-available/pmchat << 'EOF'
server {
    listen 80;
    server_name pmchat.cn www.pmchat.cn;
    root /var/www/pmchat;
    index index.html;
    
    # Gzip压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # 静态资源缓存
    location ~* \.(css|js|jpg|png|gif|ico|svg|woff|woff2)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
EOF

# 6. 启用站点
echo "✅ 启用Nginx站点..."
ln -sf /etc/nginx/sites-available/pmchat /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

# 7. 申请SSL证书
echo "🔐 申请SSL证书..."
certbot --nginx -d $DOMAIN -d www.$DOMAIN \
    --noninteractive --agree-tos --email $EMAIL

# 8. 设置自动续期
echo "⏰ 配置SSL自动续期..."
systemctl enable certbot.timer
systemctl start certbot.timer

# 9. 配置防火墙
echo "🛡️ 配置防火墙..."
ufw allow 'Nginx Full' 2>/dev/null || true

# 10. 完成
echo ""
echo "========================================"
echo "✅ 部署完成！"
echo "========================================"
echo "📍 网站地址: https://$DOMAIN"
echo "📁 代码目录: $DEPLOY_DIR"
echo ""
echo "常用命令:"
echo "  更新代码: cd $DEPLOY_DIR && git pull"
echo "  重启Nginx: systemctl restart nginx"
echo "  查看日志: journalctl -u nginx -f"
echo "========================================"
