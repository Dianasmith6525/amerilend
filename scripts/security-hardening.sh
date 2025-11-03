#!/bin/bash
# Security Hardening Script for AmeriLend Production Server

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR:${NC} $1"
    exit 1
}

warn() {
    echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] WARNING:${NC} $1"
}

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    error "This script must be run as root (use sudo)"
fi

log "Starting AmeriLend security hardening..."

# 1. Update system packages
log "Updating system packages..."
apt update && apt upgrade -y

# 2. Configure firewall
log "Configuring UFW firewall..."
ufw --force reset
ufw default deny incoming
ufw default allow outgoing

# SSH (change from default port 22 to 2222)
ufw allow 2222/tcp
log "SSH access allowed on port 2222"

# HTTP and HTTPS
ufw allow 80/tcp
ufw allow 443/tcp
log "HTTP/HTTPS access allowed"

# Database (only local)
ufw allow from 127.0.0.1 to any port 5432
ufw allow from 172.20.0.0/16 to any port 5432
log "Database access restricted to local/docker network"

# Redis (only local)
ufw allow from 127.0.0.1 to any port 6379
ufw allow from 172.20.0.0/16 to any port 6379
log "Redis access restricted to local/docker network"

# Enable firewall
ufw --force enable
log "UFW firewall enabled"

# 3. Change SSH port and harden SSH
log "Hardening SSH configuration..."
cp /etc/ssh/sshd_config /etc/ssh/sshd_config.backup

cat > /etc/ssh/sshd_config << 'EOF'
Port 2222
Protocol 2
HostKey /etc/ssh/ssh_host_rsa_key
HostKey /etc/ssh/ssh_host_ecdsa_key
HostKey /etc/ssh/ssh_host_ed25519_key

# Authentication
LoginGraceTime 60
PermitRootLogin no
StrictModes yes
MaxAuthTries 3
MaxSessions 4
PubkeyAuthentication yes
AuthorizedKeysFile .ssh/authorized_keys
PasswordAuthentication no
PermitEmptyPasswords no
ChallengeResponseAuthentication no
UsePAM yes

# Security settings
X11Forwarding no
PrintMotd no
PrintLastLog yes
TCPKeepAlive yes
Compression delayed
ClientAliveInterval 300
ClientAliveCountMax 2
AllowTcpForwarding no
AllowStreamLocalForwarding no
GatewayPorts no
PermitTunnel no

# Restrict users
AllowUsers amerilend
DenyUsers root

# Logging
SyslogFacility AUTH
LogLevel INFO
EOF

# Test SSH configuration
sshd -t || error "SSH configuration test failed"
systemctl restart sshd
log "SSH hardened and restarted"

# 4. Install and configure Fail2ban
log "Installing and configuring Fail2ban..."
apt install -y fail2ban

cat > /etc/fail2ban/jail.local << 'EOF'
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5
backend = systemd
destemail = admin@amerilend.com
sendername = Fail2Ban
mta = sendmail

[sshd]
enabled = true
port = 2222
filter = sshd
logpath = /var/log/auth.log
maxretry = 3
bantime = 7200

[nginx-http-auth]
enabled = true
filter = nginx-http-auth
logpath = /var/log/nginx/error.log
maxretry = 3

[nginx-noscript]
enabled = true
filter = nginx-noscript
logpath = /var/log/nginx/access.log
maxretry = 6

[nginx-badbots]
enabled = true
filter = nginx-badbots
logpath = /var/log/nginx/access.log
maxretry = 2

[nginx-noproxy]
enabled = true
filter = nginx-noproxy
logpath = /var/log/nginx/access.log
maxretry = 2
EOF

# Create custom filter for AmeriLend authentication
cat > /etc/fail2ban/filter.d/amerilend-auth.conf << 'EOF'
[Definition]
failregex = ^.*Authentication failed for user .* from <HOST>.*$
            ^.*Failed login attempt from <HOST>.*$
            ^.*Suspicious activity detected from <HOST>.*$
ignoreregex =
EOF

# Add AmeriLend authentication jail
cat >> /etc/fail2ban/jail.local << 'EOF'

[amerilend-auth]
enabled = true
filter = amerilend-auth
logpath = /var/log/amerilend/auth.log
port = 443
maxretry = 3
bantime = 7200
findtime = 300
EOF

systemctl enable fail2ban
systemctl start fail2ban
log "Fail2ban installed and configured"

# 5. Configure automatic security updates
log "Configuring automatic security updates..."
apt install -y unattended-upgrades

cat > /etc/apt/apt.conf.d/50unattended-upgrades << 'EOF'
Unattended-Upgrade::Allowed-Origins {
    "${distro_id}:${distro_codename}-security";
    "${distro_id}ESMApps:${distro_codename}-apps-security";
    "${distro_id}ESM:${distro_codename}-infra-security";
};

Unattended-Upgrade::Package-Blacklist {
};

Unattended-Upgrade::DevRelease "false";
Unattended-Upgrade::Remove-Unused-Dependencies "true";
Unattended-Upgrade::Remove-New-Unused-Dependencies "true";
Unattended-Upgrade::Automatic-Reboot "false";
Unattended-Upgrade::Mail "admin@amerilend.com";
EOF

cat > /etc/apt/apt.conf.d/20auto-upgrades << 'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::AutocleanInterval "7";
EOF

log "Automatic security updates configured"

# 6. Harden kernel parameters
log "Hardening kernel parameters..."
cat > /etc/sysctl.d/99-amerilend-security.conf << 'EOF'
# Network security
net.ipv4.ip_forward = 0
net.ipv4.conf.all.send_redirects = 0
net.ipv4.conf.default.send_redirects = 0
net.ipv4.conf.all.accept_redirects = 0
net.ipv4.conf.default.accept_redirects = 0
net.ipv4.conf.all.accept_source_route = 0
net.ipv4.conf.default.accept_source_route = 0
net.ipv4.conf.all.log_martians = 1
net.ipv4.conf.default.log_martians = 1
net.ipv4.icmp_echo_ignore_broadcasts = 1
net.ipv4.icmp_ignore_bogus_error_responses = 1
net.ipv4.conf.all.rp_filter = 1
net.ipv4.conf.default.rp_filter = 1
net.ipv4.tcp_syncookies = 1

# IPv6 security (if not using IPv6)
net.ipv6.conf.all.disable_ipv6 = 1
net.ipv6.conf.default.disable_ipv6 = 1

# Memory protection
kernel.dmesg_restrict = 1
kernel.kptr_restrict = 2
kernel.yama.ptrace_scope = 1

# File system security
fs.protected_hardlinks = 1
fs.protected_symlinks = 1
fs.suid_dumpable = 0
EOF

sysctl -p /etc/sysctl.d/99-amerilend-security.conf
log "Kernel parameters hardened"

# 7. Configure log monitoring
log "Setting up log monitoring..."
apt install -y logwatch

cat > /etc/logwatch/conf/logwatch.conf << 'EOF'
LogDir = /var/log
TmpDir = /var/cache/logwatch
MailTo = admin@amerilend.com
MailFrom = logwatch@amerilend.com
Print = No
Detail = Med
Range = yesterday
Service = All
mailer = "/usr/sbin/sendmail -t"
EOF

# Add to cron
echo "0 2 * * * /usr/sbin/logwatch --output mail" | crontab -

log "Log monitoring configured"

# 8. Setup intrusion detection
log "Installing AIDE (Advanced Intrusion Detection Environment)..."
apt install -y aide

# Initialize AIDE database
aideinit
mv /var/lib/aide/aide.db.new /var/lib/aide/aide.db

# Schedule daily checks
echo "0 3 * * * /usr/bin/aide --check" | crontab -

log "AIDE intrusion detection configured"

# 9. Secure shared memory
log "Securing shared memory..."
echo "tmpfs /run/shm tmpfs defaults,noexec,nosuid 0 0" >> /etc/fstab

# 10. Configure process accounting
log "Setting up process accounting..."
apt install -y acct
systemctl enable acct
systemctl start acct

# 11. Setup file integrity monitoring
log "Installing file integrity monitoring..."
apt install -y inotify-tools

# Create monitoring script
cat > /usr/local/bin/file-monitor.sh << 'EOF'
#!/bin/bash
# File integrity monitoring for critical AmeriLend files

WATCH_DIRS="/opt/amerilend /etc/nginx /etc/ssl"
LOG_FILE="/var/log/amerilend/file-monitor.log"

inotifywait -m -r -e modify,create,delete,move --format '%T %w%f %e' --timefmt '%Y-%m-%d %H:%M:%S' $WATCH_DIRS >> $LOG_FILE &
EOF

chmod +x /usr/local/bin/file-monitor.sh

# Add to systemd
cat > /etc/systemd/system/file-monitor.service << 'EOF'
[Unit]
Description=AmeriLend File Integrity Monitor
After=network.target

[Service]
Type=forking
ExecStart=/usr/local/bin/file-monitor.sh
Restart=always
User=root

[Install]
WantedBy=multi-user.target
EOF

systemctl enable file-monitor
systemctl start file-monitor

log "File integrity monitoring started"

# 12. Setup security scanning
log "Installing security scanning tools..."
apt install -y rkhunter chkrootkit

# Configure rkhunter
rkhunter --update
rkhunter --propupd

# Schedule scans
cat > /etc/cron.daily/security-scan << 'EOF'
#!/bin/bash
# Daily security scan

# Run rkhunter
/usr/bin/rkhunter --check --skip-keypress --report-warnings-only

# Run chkrootkit
/usr/sbin/chkrootkit

# Check for unusual network connections
netstat -tulpn | grep LISTEN > /tmp/listening_ports.txt
if [ -f /var/lib/amerilend/baseline_ports.txt ]; then
    diff /var/lib/amerilend/baseline_ports.txt /tmp/listening_ports.txt > /dev/null || \
    echo "WARNING: Listening ports have changed" | mail -s "Port Change Alert" admin@amerilend.com
fi

# Update baseline
mkdir -p /var/lib/amerilend
cp /tmp/listening_ports.txt /var/lib/amerilend/baseline_ports.txt
EOF

chmod +x /etc/cron.daily/security-scan

log "Security scanning configured"

# 13. Configure Docker security
log "Hardening Docker configuration..."
mkdir -p /etc/docker

cat > /etc/docker/daemon.json << 'EOF'
{
  "live-restore": true,
  "userland-proxy": false,
  "no-new-privileges": true,
  "seccomp-profile": "/etc/docker/seccomp.json",
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  },
  "storage-driver": "overlay2"
}
EOF

systemctl restart docker

log "Docker security configured"

# 14. Setup network monitoring
log "Installing network monitoring tools..."
apt install -y iftop nethogs iptraf-ng

# 15. Final security checks
log "Running final security checks..."

# Check for world-writable files
find / -xdev -type f -perm -0002 -print 2>/dev/null | head -20

# Check for files with no owner
find / -xdev -nouser -print 2>/dev/null | head -20

# Check for SUID files
find / -xdev -type f -perm -4000 -print 2>/dev/null | head -20

log "Security hardening completed successfully!"

# Summary
echo -e "\n${GREEN}=== AMERILEND SECURITY HARDENING SUMMARY ===${NC}"
echo -e "${GREEN}✅ Firewall configured (UFW)${NC}"
echo -e "${GREEN}✅ SSH hardened (port 2222, key-only auth)${NC}"
echo -e "${GREEN}✅ Fail2ban intrusion prevention${NC}"
echo -e "${GREEN}✅ Automatic security updates${NC}"
echo -e "${GREEN}✅ Kernel parameters hardened${NC}"
echo -e "${GREEN}✅ Log monitoring (Logwatch)${NC}"
echo -e "${GREEN}✅ Intrusion detection (AIDE)${NC}"
echo -e "${GREEN}✅ File integrity monitoring${NC}"
echo -e "${GREEN}✅ Security scanning tools${NC}"
echo -e "${GREEN}✅ Docker security hardened${NC}"
echo -e "${GREEN}✅ Network monitoring tools${NC}"

echo -e "\n${YELLOW}IMPORTANT NEXT STEPS:${NC}"
echo -e "${YELLOW}1. Change SSH port to 2222 in your SSH client${NC}"
echo -e "${YELLOW}2. Setup SSH key authentication${NC}"
echo -e "${YELLOW}3. Configure email settings for alerts${NC}"
echo -e "${YELLOW}4. Test all security measures${NC}"
echo -e "${YELLOW}5. Setup monitoring dashboards${NC}"

echo -e "\n${BLUE}SSH Connection Command:${NC}"
echo -e "${BLUE}ssh -p 2222 amerilend@your-server-ip${NC}"

log "🔒 AmeriLend server security hardening complete!"