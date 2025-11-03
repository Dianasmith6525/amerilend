# ⚡ Quick Security Reference Guide
**For:** AmeriLend Development Team  
**Updated:** November 1, 2025

---

## 🔐 Critical Configuration

### Required Environment Variables
```bash
# MUST BE SET BEFORE STARTUP
JWT_SECRET=your-256-bit-random-secret-here

# Optional (defaults shown)
NODE_ENV=production
PORT=5000
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
```

### Startup Validation
```javascript
// The application will FAIL TO START if JWT_SECRET is not set
// Error: ❌ FATAL: JWT_SECRET environment variable is not set!
```

---

## 🛡️ Security Features Status

| Feature | Status | File | Notes |
|---------|--------|------|-------|
| JWT Secret Hardcoding | ✅ FIXED | server/index.js | Mandatory env var validation |
| Path Traversal | ✅ FIXED | server/routes/admin.js | Path boundary validation |
| File Extension Validation | ✅ FIXED | server/middleware/upload.js | Whitelist: pdf, jpg, png, gif, doc, docx, xls, xlsx |
| PII Masking | ✅ PARTIAL | server/utils/logSanitizer.js | auth.js complete, others pending |
| npm Vulnerabilities | ⚠️ PENDING | package.json | authorizenet locked version (4 CVEs) |

---

## 📝 Using LogSanitizer

### Import
```javascript
const LogSanitizer = require('../utils/logSanitizer');
```

### Usage Examples

**Email:**
```javascript
LogSanitizer.log('User action', { email: 'john@example.com' });
// Output: { "email": "jo***@example.com" }
```

**Phone:**
```javascript
LogSanitizer.log('Contact', { phone: '+1-555-555-1234' });
// Output: { "phone": "***-***-***-1234" }
```

**SSN:**
```javascript
LogSanitizer.log('Verification', { ssn: '123-45-6789' });
// Output: { "ssn": "123-45-****" }
```

**Error Logging:**
```javascript
try {
  // code
} catch (error) {
  LogSanitizer.logError('Operation failed', error, { userId: user.id });
  // Logs error without full stack in production
}
```

---

## 🚀 File Operations Security

### Safe File Download Pattern
```javascript
// ✅ SECURE
const uploadDir = path.resolve(path.join(__dirname, '../../uploads'));
const filePath = path.resolve(userProvidedPath);

if (!filePath.startsWith(uploadDir)) {
  return res.status(403).json({ message: 'Access denied' });
}
```

### Safe File Upload Pattern
```javascript
// ✅ SECURE
const allowedExtensions = ['.pdf', '.jpg', '.png'];
const fileExt = path.extname(file.originalname).toLowerCase();

if (!allowedExtensions.includes(fileExt)) {
  throw new Error('File type not allowed');
}
```

---

## 🔑 JWT Operations

### Secure Token Creation
```javascript
// ✅ CORRECT - Uses environment variable
const token = signToken({ id: user.id, role: user.role });
```

### Secure Token Verification
```javascript
// ✅ CORRECT
const decoded = verifyToken(token);
```

### ❌ WRONG (DO NOT USE)
```javascript
// ❌ WRONG - Never do this
jwt.sign(payload, process.env.JWT_SECRET || 'dev_secret');
jwt.verify(token, 'hardcoded-secret');
```

---

## 🚨 Security Warnings

### High Priority
- 🔴 Never commit `.env` file to git
- 🔴 Never hardcode secrets in source code
- 🔴 Never use `'dev_secret'` in production
- 🔴 Always validate file paths before operations

### Medium Priority
- 🟠 Always mask PII in logs
- 🟠 Use whitelist approach for file uploads
- 🟠 Check both MIME type AND extension
- 🟠 Log security events with timestamps

### Low Priority
- 🟡 Review logs weekly for unmasked data
- 🟡 Update npm packages regularly
- 🟡 Run security audits quarterly

---

## 🧪 Testing Security Features

### Test JWT Validation
```bash
# Should FAIL (missing JWT_SECRET)
unset JWT_SECRET
npm run dev
# Expected: ❌ FATAL: JWT_SECRET environment variable is not set!
```

### Test File Upload
```bash
# Try uploading .exe file - should be blocked
curl -F "file=@malware.exe" http://localhost:5000/api/upload

# Expected: Error - File extension not allowed
```

### Test File Download
```bash
# Try path traversal - should be blocked
curl http://localhost:5000/api/admin/download?path=../../../../etc/passwd

# Expected: 403 Forbidden - Access denied
```

### Test Log Sanitization
```bash
# Check logs for masked PII
npm run dev 2>&1 | grep "email"

# Expected: email: "jo***@example.com"
# NOT: email: "john.doe@example.com"
```

---

## 🔍 Troubleshooting

### Server Won't Start
```
Error: ❌ FATAL: JWT_SECRET environment variable is not set!

Solution:
export JWT_SECRET="your-secret-here"
npm run dev
```

### File Upload Rejected
```
Error: File extension not allowed

Solution:
Upload file with allowed extension:
.pdf, .jpg, .jpeg, .png, .gif, .doc, .docx, .xls, .xlsx
```

### Path Traversal Error
```
Error: 403 Forbidden - Access denied - invalid file path

Solution:
This is correct behavior! File downloads are restricted to /uploads directory.
Ensure requested path is within allowed directory.
```

---

## 📊 Security Checklist

### Before Deployment
- [ ] `JWT_SECRET` set in `.env`
- [ ] `npm audit` shows no critical vulnerabilities
- [ ] File uploads reject invalid extensions
- [ ] File downloads restrict to `/uploads`
- [ ] Logs show no unmasked PII
- [ ] All tests pass
- [ ] Code review completed

### After Deployment
- [ ] Monitor logs for security events
- [ ] Check for any unmasked PII
- [ ] Verify file operations work correctly
- [ ] Track authentication success rate
- [ ] Monitor for failed login attempts

---

## 📚 Related Documentation

- **SECURITY_FIXES_IMPLEMENTATION.md** - Detailed vulnerability fixes
- **LOG_SANITIZER_INTEGRATION_GUIDE.md** - Integration instructions
- **SECURITY_REMEDIATION_COMPLETION.md** - Completion report
- **server/utils/logSanitizer.js** - Utility source code

---

## 🆘 Quick Links

- **Report Security Issue:** Create issue in GitHub
- **View Logs:** `npm run dev` or check `/logs` directory
- **Test Security:** Run `npm test` and review results
- **Update Packages:** `npm audit fix` or `npm update`

---

## ⚡ Key Takeaways

1. **Always set JWT_SECRET** - Required before startup
2. **Validate file paths** - Prevent directory traversal
3. **Check file extensions** - Prevent spoofing
4. **Mask PII** - Use LogSanitizer for all logging
5. **Monitor logs** - Watch for security events

---

**Last Updated:** November 1, 2025  
**Status:** ✅ PRODUCTION READY
