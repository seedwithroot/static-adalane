# Deploying to Digital Ocean Droplet with nginx

## Complete Droplet Deployment Workflow

This setup deploys your Astro site with both HTML and Markdown versions, using nginx for content negotiation based on the `Accept` header.

## Architecture

```
User Request
  ↓
DO DNS → Droplet IP
  ↓
nginx (checks Accept header)
  ↓
Accept: text/markdown → serves page.md
Accept: text/html → serves page.html
  ↓
Logged to /var/log/nginx/adalane-access.log
```

## Prerequisites

1. **Digital Ocean Droplet** ($6/month minimum)
   - Ubuntu 22.04 or 24.04 LTS recommended
   - 1GB RAM, 25GB SSD is sufficient for static sites
   - SSH key configured

2. **On your Droplet** (one-time setup):
   ```bash
   # Install nginx
   sudo apt update
   sudo apt install nginx -y
   
   # Install certbot for SSL
   sudo apt install certbot python3-certbot-nginx -y
   
   # Create webroot directory
   sudo mkdir -p /var/www
   sudo chown www-data:www-data /var/www
   ```

3. **On your local machine**:
   - SSH key with access to droplet
   - rsync installed (comes with Git Bash on Windows)

## Step 1: Configure Environment Variables

Copy `.env.example` to `.env` and fill in:

```env
# Your Droplet's IP address
DROPLET_HOST=123.45.67.89

# SSH user (usually 'root' or your user)
DROPLET_USER=root

# Path to your SSH private key
DROPLET_SSH_KEY=C:\Users\YourName\.ssh\id_rsa
```

## Step 2: Update nginx Configuration

The nginx config is in [`nginx/adalane.conf`](nginx/adalane.conf). Update the `server_name`:

```nginx
server_name www.adalane.com adalane.com;
```

## Step 3: Build Your Site

Build the Astro site in Docker:

```powershell
npm run build adalane
```

This creates the `dist/` folder with your static HTML files.

## Step 4: Generate Markdown Versions

Convert HTML pages to Markdown for AI agents:

```powershell
npm run markdown adalane
```

This creates `.md` files alongside `.html` files in `dist/`:
```
dist/
├── index.html
├── index.md         ← Generated
├── agents/
│   ├── index.html
│   └── index.md     ← Generated
├── seo/
│   ├── index.html
│   └── index.md     ← Generated
└── ...
```

## Step 5: Deploy to Droplet

Deploy everything to your droplet:

```powershell
npm run deploy:droplet adalane
```

This script will:
1. ✅ Create `/var/www/adalane` directory on droplet
2. ✅ Sync all files from `dist/` to droplet (rsync with delete)
3. ✅ Copy nginx config to `/etc/nginx/sites-available/adalane`
4. ✅ Create symlink in `/etc/nginx/sites-enabled/`
5. ✅ Test nginx configuration (`nginx -t`)
6. ✅ Reload nginx to apply changes
7. ✅ Set proper permissions (www-data:www-data, 755)

## Step 6: Configure DNS

Point your domain to the droplet:

1. Go to Digital Ocean DNS dashboard
2. Add an A record:
   ```
   Type: A
   Host: @
   Value: [Your Droplet IP]
   TTL: 3600
   ```
3. Add a CNAME for www:
   ```
   Type: CNAME
   Host: www
   Value: @
   TTL: 3600
   ```

Or at your domain registrar (Namecheap, GoDaddy, etc.), add the same records.

## Step 7: Set Up SSL with Certbot

SSH into your droplet:

```bash
ssh -i C:\Users\YourName\.ssh\id_rsa root@123.45.67.89
```

Run certbot:

```bash
sudo certbot --nginx -d adalane.com -d www.adalane.com
```

Follow the prompts:
- Enter your email
- Agree to terms
- Choose to redirect HTTP → HTTPS (recommended)

Certbot will:
- Request Let's Encrypt certificate
- Auto-renew certificate before expiry
- Modify nginx config to enable HTTPS

## Step 8: Enable HTTPS Redirect (Optional)

After certbot runs, uncomment these lines in `nginx/adalane.conf`:

```nginx
# Uncomment after certbot runs:
return 301 https://$server_name$request_uri;
```

Then redeploy:

```powershell
npm run deploy:droplet adalane
```

## Deployment Workflow (After Initial Setup)

Once everything is configured, deploying updates is simple:

```powershell
# 1. Build site
npm run build adalane

# 2. Generate markdown versions
npm run markdown adalane

# 3. Deploy to droplet
npm run deploy:droplet adalane
```

Changes are live immediately after deployment (30-60 seconds).

## Testing Content Negotiation

Test HTML version:
```bash
curl https://www.adalane.com/agents
```

Test Markdown version:
```bash
curl -H "Accept: text/markdown" https://www.adalane.com/agents
```

You should see different content formats.

## Viewing Access Logs

SSH into your droplet and view logs:

```bash
# Real-time monitoring
sudo tail -f /var/log/nginx/adalane-access.log

# Search for markdown requests
sudo grep "text/markdown" /var/log/nginx/adalane-access.log

# Count HTML vs Markdown requests
sudo grep "text/html" /var/log/nginx/adalane-access.log | wc -l
sudo grep "text/markdown" /var/log/nginx/adalane-access.log | wc -l
```

**Log format includes:**
- IP address
- Timestamp
- Request path
- Status code
- Accept header (shows HTML vs Markdown)
- User agent
- Response time

**Example log entry:**
```
123.45.67.89 - - [13/Feb/2026:10:30:00 +0000] "GET /agents HTTP/1.1" 200 12345 "-" "Mozilla/5.0..." Accept:"text/markdown" Time:0.012
```

## Log Analysis

Download logs for analysis:

```powershell
# Download today's log
scp -i C:\Users\YourName\.ssh\id_rsa root@123.45.67.89:/var/log/nginx/adalane-access.log ./logs/

# Download rotated logs (older)
scp -i C:\Users\YourName\.ssh\id_rsa root@123.45.67.89:/var/log/nginx/adalane-access.log.1.gz ./logs/
```

Parse with PowerShell:
```powershell
# Count requests by content type
Get-Content logs/adalane-access.log | Select-String 'Accept:"text/markdown"' | Measure-Object

# Top 10 most requested pages
Get-Content logs/adalane-access.log | ForEach-Object { ($_ -split '"')[1] } | Group-Object | Sort-Object Count -Descending | Select-Object -First 10
```

## Adding New Sites

To add another site (e.g., "clientsite"):

1. Create the site:
   ```powershell
   npm run new clientsite
   ```

2. Create nginx config:
   ```powershell
   # Copy adalane.conf as template
   Copy-Item nginx/adalane.conf nginx/clientsite.conf
   # Edit server_name to match new domain
   ```

3. Update `sites.config.json`:
   ```json
   {
     "sites": {
       "adalane": { ... },
       "clientsite": {
         "name": "clientsite",
         "domain": "clientsite.com",
         "created": "..."
       }
     }
   }
   ```

4. Build and deploy:
   ```powershell
   npm run build clientsite
   npm run markdown clientsite
   npm run deploy:droplet clientsite
   ```

5. Run certbot for new domain:
   ```bash
   ssh root@droplet
   sudo certbot --nginx -d clientsite.com -d www.clientsite.com
   ```

Each site gets its own:
- `/var/www/clientsite/` directory
- `/etc/nginx/sites-available/clientsite` config
- `/var/log/nginx/clientsite-access.log` log file

## nginx Configuration Details

The nginx config in [`nginx/adalane.conf`](nginx/adalane.conf) handles:

1. **Content Negotiation**: Checks `Accept` header
   - `Accept: text/markdown` → serves `.md` file
   - `Accept: text/html` → serves `.html` file

2. **Logging**: Detailed format with Accept header
   ```nginx
   log_format detailed '$remote_addr ... Accept:"$http_accept" ...';
   ```

3. **Caching**: Static assets cached for 1 year
   ```nginx
   location ~* \.(css|js|jpg|png|...) { expires 1y; }
   ```

4. **Compression**: gzip for HTML, CSS, JS, Markdown
   ```nginx
   gzip_types text/plain text/markdown application/javascript;
   ```

5. **Security Headers**: X-Frame-Options, XSS protection, etc.

## Troubleshooting

### "Permission denied" during rsync
- Check SSH key: `ssh -i "C:\Path\To\Key" root@droplet`
- Verify key in droplet: `cat ~/.ssh/authorized_keys`

### "nginx: configuration file test failed"
- Check syntax: `ssh root@droplet "nginx -t"`
- View error: `ssh root@droplet "cat /var/log/nginx/error.log"`

### Site shows nginx default page
- Check symlink: `ssh root@droplet "ls -la /etc/nginx/sites-enabled/"`
- Reload nginx: `ssh root@droplet "systemctl reload nginx"`

### 404 for markdown requests
- Verify .md files exist: `ssh root@droplet "ls /var/www/adalane/"`
- Check nginx logs: `ssh root@droplet "tail /var/log/nginx/adalane-error.log"`

### Certbot fails
- Check DNS propagation: `nslookup adalane.com`
- Ensure port 80 open: `ssh root@droplet "ufw allow 80/tcp"`
- View certbot logs: `ssh root@droplet "cat /var/log/letsencrypt/letsencrypt.log"`

## Costs

**Digital Ocean Droplet:**
- $6/month: 1GB RAM, 25GB SSD, 1TB transfer
- Can host unlimited sites on one droplet
- SSL certificates free (Let's Encrypt)

**For multiple sites on one droplet: $6/month total**

## Backup Strategy

Backup your logs and sites:

```bash
# On droplet, create backup script
cat > /root/backup-sites.sh << 'EOF'
#!/bin/bash
tar -czf /root/backup-$(date +%Y%m%d).tar.gz \
  /var/www/ \
  /etc/nginx/sites-available/ \
  /var/log/nginx/*.log
EOF

chmod +x /root/backup-sites.sh

# Add to cron (daily at 2am)
echo "0 2 * * * /root/backup-sites.sh" | crontab -
```

Download backups:
```powershell
scp -i C:\Path\To\Key root@droplet:/root/backup-*.tar.gz ./backups/
```

## Next Steps

1. ✅ Deploy your first site
2. Monitor logs to see HTML vs Markdown usage
3. Set up monitoring (optional):
   - Uptime monitoring: UptimeRobot (free)
   - Log analysis: grep/awk or ship to external service
4. Configure log rotation (nginx does this automatically via logrotate)
5. Set up automated backups

---

**Support Resources:**
- nginx docs: https://nginx.org/en/docs/
- Let's Encrypt: https://letsencrypt.org/docs/
- rsync manual: https://linux.die.net/man/1/rsync
