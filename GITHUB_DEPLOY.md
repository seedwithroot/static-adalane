# GitHub Deployment Guide

## Initial Setup

### 1. Create GitHub Repository
```bash
# On your local machine, create a new repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/adalane.com.git
git branch -M master
git push -u origin master
```

### 2. Server Setup (One-time)
SSH into your droplet and run these commands:

```bash
# Install dependencies
apt update
apt install -y nginx git docker.io rsync nodejs npm

# Enable Docker
systemctl start docker
systemctl enable docker

# Create webroot
mkdir -p /var/www/adalane
chown -R www-data:www-data /var/www/adalane

# Deploy nginx config (if not already done)
# Copy nginx/adalane.conf to /etc/nginx/sites-available/adalane.conf
# ln -s /etc/nginx/sites-available/adalane.conf /etc/nginx/sites-enabled/
# nginx -t && systemctl reload nginx

# Setup SSL (if not already done)
apt install -y certbot python3-certbot-nginx
certbot --nginx -d adalane.com -d www.adalane.com
```

## Deployment Process

### Option 1: Server-Side Pull (Recommended)

1. **First time:** Upload `deploy-server.sh` to your droplet:
```bash
# From your local machine:
scp deploy-server.sh root@137.184.116.148:/root/
ssh root@137.184.116.148 "chmod +x /root/deploy-server.sh"
```

2. **Update the script** on server with your GitHub username:
```bash
ssh root@137.184.116.148
nano /root/deploy-server.sh
# Change: REPO_URL="https://github.com/YOUR_USERNAME/adalane.com.git"
```

3. **Deploy** (run this every time you want to update):
```bash
ssh root@137.184.116.148
/root/deploy-server.sh
```

### Option 2: Manual Push via Terminal

Upload built files directly:
```bash
# From your local machine:
cd D:\astro\adalane.com
npm run build adalane
npm run markdown adalane

# Upload to server
scp -r sites/adalane/dist/* root@137.184.116.148:/var/www/adalane/
scp nginx/adalane.conf root@137.184.116.148:/etc/nginx/sites-available/

# SSH in and apply
ssh root@137.184.116.148
chown -R www-data:www-data /var/www/adalane
ln -sf /etc/nginx/sites-available/adalane.conf /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
```

## Quick Deployment (After Setup)

```bash
# Local: Commit and push changes
git add .
git commit -m "Update site"
git push origin master

# Server: Pull and deploy
ssh root@137.184.116.148 "/root/deploy-server.sh"
```

## Troubleshooting

### Can't connect to server
```bash
ssh -v root@137.184.116.148
# Check firewall, SSH settings, key permissions
```

### Docker permission denied
```bash
sudo usermod -aG docker $USER
# Log out and back in
```

### Nginx errors
```bash
nginx -t  # Test configuration
systemctl status nginx
tail -f /var/log/nginx/error.log
```

### Site not updating
```bash
# Clear browser cache or test with:
curl -I https://www.adalane.com
# Check last modified time in headers
```
