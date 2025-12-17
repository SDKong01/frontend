# ALB Setup Information - Complete Details

## ✅ All Required Information

### 1. Public Subnet ID 2 (Created)

**Subnet ID:** `subnet-04bdbac3814df316d`

**Details:**
- **CIDR Block:** `10.20.4.0/24`
- **Availability Zone:** `us-east-2b`
- **VPC:** `vpc-0244b355d639ec0f3` (KAINAM CLICKHOUSE VPC)
- **Route Table:** Associated with public route table `rtb-0f33fa01ad09764e8`
- **Auto-assign Public IP:** ✅ Enabled
- **Status:** Available

**Public Subnets Summary:**
- **Subnet 1:** `subnet-0f02c2ff99bfa4ae9` (10.20.1.0/24) - us-east-2a ✅
- **Subnet 2:** `subnet-04bdbac3814df316d` (10.20.4.0/24) - us-east-2b ✅ **NEW**

---

### 2. Backend Port

**Port:** `8000`

**Evidence:**
- Default port in codebase: `8000`
- Security group `sg-0f3b84d2c20aca45f` allows port `8000` (TCP from all)
- Code references: `http://localhost:8000`, `http://3.135.214.254:8000`
- Environment variable: `NEXT_PUBLIC_KIMBALL_API_URL` defaults to port 8000

**Kimball Backend Instance:**
- **Instance ID:** `i-051fd4a637a7fe4cd`
- **Private IP:** `10.20.3.47`
- **Security Group:** `sg-0f3b84d2c20aca45f`
- **Listening Port:** `8000`

---

### 3. ACM Certificate ARN

**Certificate ARN:** `arn:aws:acm:us-east-2:964936527922:certificate/79ed2c22-6853-41e4-83b0-6c155e7f5707`

**Details:**
- **Domain:** `api.aiqos.kainam.app`
- **Status:** `PENDING_VALIDATION`
- **Region:** `us-east-2` ✅ (Required for ALB)
- **Validation Method:** DNS

**⚠️ Action Required - DNS Validation:**

**Note:** DNS records must be added in the **core account** Route53 (hosted zones are managed there).

Add this CNAME record in the core account Route53 for `api.aiqos.kainam.app`:

```
Name:  _5e1a393d331e03984f588cd94479d52f.api.aiqos.kainam.app
Type:  CNAME
Value: _7d7682acb19cabaf224d1296c2e144ae.jkddzztszm.acm-validations.aws.
TTL:   300 (or default)
```

**After adding the DNS record:**
- Wait 5-30 minutes for validation
- Check status: `aws acm describe-certificate --certificate-arn arn:aws:acm:us-east-2:964936527922:certificate/79ed2c22-6853-41e4-83b0-6c155e7f5707 --region us-east-2 --profile aiqos-account`
- Status will change to `ISSUED` when validated

**See `ALB_DNS_SETUP.md` for complete DNS setup instructions.**

---

## Summary for AWS CLI Commands

```bash
# Public Subnet IDs (for ALB)
PUBLIC_SUBNET_1="subnet-0f02c2ff99bfa4ae9"  # us-east-2a
PUBLIC_SUBNET_2="subnet-04bdbac3814df316d"  # us-east-2b (NEW)

# Backend Port
BACKEND_PORT="8000"

# ACM Certificate ARN
CERT_ARN="arn:aws:acm:us-east-2:964936527922:certificate/79ed2c22-6853-41e4-83b0-6c155e7f5707"

# Backend Target (Kimball server)
BACKEND_PRIVATE_IP="10.20.3.47"
BACKEND_INSTANCE_ID="i-051fd4a637a7fe4cd"
BACKEND_SECURITY_GROUP="sg-0f3b84d2c20aca45f"
```

---

## Next Steps

1. **Validate ACM Certificate:**
   - Add the DNS CNAME record shown above
   - Wait for certificate status to become `ISSUED`

2. **Create Target Group:**
   ```bash
   aws elbv2 create-target-group \
     --name kimball-backend-tg \
     --protocol HTTP \
     --port 8000 \
     --vpc-id vpc-0244b355d639ec0f3 \
     --target-type ip \
     --health-check-path /health \
     --profile aiqos-account \
     --region us-east-2
   ```

3. **Register Target:**
   ```bash
   aws elbv2 register-targets \
     --target-group-arn <TARGET_GROUP_ARN> \
     --targets Id=10.20.3.47 \
     --profile aiqos-account \
     --region us-east-2
   ```

4. **Create ALB:**
   - Use the two public subnets
   - Use the ACM certificate ARN (after validation)
   - Configure listener on port 443 (HTTPS)

---

## Network Architecture

```
┌─────────────────────────────────────────────────────────┐
│         KAINAM CLICKHOUSE VPC (10.20.0.0/16)            │
│                                                          │
│  ┌──────────────────┐      ┌──────────────────┐      │
│  │ Public Subnet 1  │      │ Public Subnet 2   │      │
│  │ 10.20.1.0/24     │      │ 10.20.4.0/24      │      │
│  │ us-east-2a       │      │ us-east-2b        │      │
│  │                  │      │                  │      │
│  │ NAT Gateway      │      │ [ALB Here]       │      │
│  │                  │      │                  │      │
│  └──────────────────┘      └──────────────────┘      │
│                                                          │
│  ┌──────────────────┐      ┌──────────────────┐      │
│  │ Private Subnet 1 │      │ Private Subnet 2 │      │
│  │ 10.20.2.0/24     │      │ 10.20.3.0/24     │      │
│  │ us-east-2a       │      │ us-east-2b       │      │
│  │                  │      │                  │      │
│  │                  │      │ kimball-backend  │      │
│  │                  │      │ 10.20.3.47:8000 │      │
│  └──────────────────┘      └──────────────────┘      │
└─────────────────────────────────────────────────────────┘
```

---

## Files Created/Updated

- ✅ Public Subnet 2 created: `subnet-04bdbac3814df316d`
- ✅ ACM Certificate requested: `arn:aws:acm:us-east-2:964936527922:certificate/79ed2c22-6853-41e4-83b0-6c155e7f5707`
- ✅ ALB created: `aiqos-api-alb` (DNS: `aiqos-api-alb-1990532647.us-east-2.elb.amazonaws.com`)
- ✅ Target group created: `aiqos-kimball-tg` (target healthy: `10.20.3.47:8000`)
- ⚠️ Certificate validation pending (DNS CNAME needs to be added in core account)
- ⚠️ HTTPS listener not yet configured (waiting for certificate validation)
- 📄 See `ALB_DNS_SETUP.md` for DNS setup instructions


