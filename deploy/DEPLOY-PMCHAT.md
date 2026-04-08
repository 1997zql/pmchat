# PM社区（pmchat.cn）部署指南

## 域名确认
- **域名**: pmchat.cn ✅ 已购买
- **定位**: 产品经理垂直社区 - "PM茶水间"

---

## 部署步骤

### 第一步：上传文件到服务器

```bash
# 在本地执行（需要先把 tar 包传到服务器）
scp pmchat-cn-v1.0.tar.gz root@你的服务器IP:/tmp/
```

### 第二步：SSH登录服务器

```bash
ssh root@你的服务器IP
```

### 第三步：解压并部署

```bash
cd /tmp
tar -xzvf pmchat-cn-v1.0.tar.gz
mkdir -p /var/www/pmchat-cn
cp -r pmchat-cn/* /var/www/pmchat-cn/
chown -R www-data:www-data /var/www/pmchat-cn
chmod -R 755 /var/www/pmchat-cn
```

### 第四步：配置Nginx

```bash
# 创建 Nginx 配置
cat > /etc/nginx/sites-available/pmchat-cn << 'EOF'
server {
    listen 80;
    server_name pmchat.cn www.pmchat.cn;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name pmchat.cn www.pmchat.cn;

    ssl_certificate /etc/letsencrypt/live/pmchat.cn/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/pmchat.cn/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    root /var/www/pmchat-cn;
    index index.html;

    gzip on;
    gzip_types text/plain text/css application/json application/javascript;

    location / {
        try_files $uri $uri/ /index.html;
        expires 1h;
    }

    location ~* \.(css|js|jpg|png|gif|ico|svg|woff)$ {
        expires 30d;
    }
}
EOF

# 启用站点
ln -s /etc/nginx/sites-available/pmchat-cn /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default  # 删除默认站点
nginx -t
systemctl reload nginx
```

### 第五步：申请SSL证书

```bash
apt install certbot python3-certbot-nginx -y
certbot --nginx -d pmchat.cn -d www.pmchat.cn
```

### 第六步：初始化内容（冷启动）

部署完成后，访问：
```
https://pmchat.cn/deploy/init-content/init.html
```

点击「一键初始化内容」，即可生成：
- 10个模拟用户
- 10篇高质量PM文章
- 7条热门问答
- 40条闲聊消息

---

## 验证部署

```bash
# 访问测试
curl -I https://pmchat.cn

# 查看日志
tail -f /var/log/nginx/pmchat-cn.access.log
tail -f /var/log/nginx/pmchat-cn.error.log
```

---

## 维护命令

| 操作 | 命令 |
|------|------|
| 重启Nginx | `systemctl restart nginx` |
| 更新证书 | `certbot renew` |
| 查看证书 | `certbot certificates` |
| 查看日志 | `tail -f /var/log/nginx/pmchat-cn.access.log` |

---

## 下一步运营建议

### 1. 完善内容（已解决冷启动）
- ✅ AIGC生成初始内容
- ⏳ 持续引入真实用户内容

### 2. 种子用户获取
- 在PM群、知乎、小红书宣传
- 邀请朋友和同事加入
- 找KOL帮忙推荐

### 3. 持续迭代
- 根据用户反馈优化功能
- 增加付费功能（内推、课程等）

---

## 技术支持

如有问题，检查：
1. SSL证书：`sudo certbot certificates`
2. Nginx状态：`sudo systemctl status nginx`
3. 防火墙：`sudo ufw status`
4. DNS解析：`ping pmchat.cn`
