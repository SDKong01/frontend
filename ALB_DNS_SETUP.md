# ALB DNS Setup Instructions for Core Account

## Overview

The ALB is created in the **aiqos account** (`964936527922`), but DNS records need to be added in the **core account** where the Route53 hosted zones are managed.

## Current ALB Status

✅ **ALB Created**: `aiqos-api-alb`
- **ALB DNS Name**: `aiqos-api-alb-1990532647.us-east-2.elb.amazonaws.com`
- **Region**: `us-east-2`
- **Status**: Active
- **Backend Target**: Healthy (`10.20.3.47:8000`)

⚠️ **Issues to Fix**:
1. Certificate validation pending (needs DNS CNAME)
2. HTTPS listener not configured (needs validated certificate)
3. Domain DNS record not pointing to ALB

---

## Step 1: Add Certificate Validation CNAME Record

**In the core account Route53**, add this CNAME record to validate the SSL certificate:

### Record Details:
- **Type**: CNAME
- **Name**: `_5e1a393d331e03984f588cd94479d52f.api.aiqos.kainam.app`
- **Value**: `_7d7682acb19cabaf224d1296c2e144ae.jkddzztszm.acm-validations.aws.`
- **TTL**: 300 (or default)

### AWS CLI Command (if you have access to core account):
```bash
# Replace HOSTED_ZONE_ID with the Route53 hosted zone ID for kainam.app
aws route53 change-resource-record-sets \
  --hosted-zone-id Z1234567890ABC \
  --change-batch '{
    "Changes": [{
      "Action": "UPSERT",
      "ResourceRecordSet": {
        "Name": "_5e1a393d331e03984f588cd94479d52f.api.aiqos.kainam.app",
        "Type": "CNAME",
        "TTL": 300,
        "ResourceRecords": [{
          "Value": "_7d7682acb19cabaf224d1296c2e144ae.jkddzztszm.acm-validations.aws."
        }]
      }
    }]
  }' \
  --profile core-account
```

### After adding the record:
- Wait 5-30 minutes for ACM to validate
- Check status: `aws acm describe-certificate --certificate-arn arn:aws:acm:us-east-2:964936527922:certificate/79ed2c22-6853-41e4-83b0-6c155e7f5707 --region us-east-2 --profile aiqos-account`
- Status should change from `PENDING_VALIDATION` to `ISSUED`

---

## Step 2: Add ALB DNS Record

**In the core account Route53**, add an A record (ALIAS) to point `api.aiqos.kainam.app` to the ALB:

### Record Details:
- **Type**: A (ALIAS to Application Load Balancer)
- **Name**: `api.aiqos.kainam.app`
- **Alias Target**: 
  - **Type**: Application Load Balancer
  - **Region**: `us-east-2`
  - **Load Balancer**: `aiqos-api-alb-1990532647.us-east-2.elb.amazonaws.com`
  - **Hosted Zone ID**: `Z3AADJGX6KTTL2` (ALB's hosted zone ID)
- **Evaluate Target Health**: Yes (recommended)

### AWS CLI Command (if you have access to core account):
```bash
# Replace HOSTED_ZONE_ID with the Route53 hosted zone ID for kainam.app
aws route53 change-resource-record-sets \
  --hosted-zone-id Z1234567890ABC \
  --change-batch '{
    "Changes": [{
      "Action": "UPSERT",
      "ResourceRecordSet": {
        "Name": "api.aiqos.kainam.app",
        "Type": "A",
        "AliasTarget": {
          "DNSName": "aiqos-api-alb-1990532647.us-east-2.elb.amazonaws.com",
          "EvaluateTargetHealth": true,
          "HostedZoneId": "Z3AADJGX6KTTL2"
        }
      }
    }]
  }' \
  --profile core-account
```

### Alternative: CNAME Record (if ALIAS not available):
If your Route53 setup doesn't support ALIAS at the apex, you can use a CNAME:
- **Type**: CNAME
- **Name**: `api.aiqos.kainam.app`
- **Value**: `aiqos-api-alb-1990532647.us-east-2.elb.amazonaws.com`
- **TTL**: 300

---

## Step 3: Add HTTPS Listener to ALB (After Certificate Validation)

Once the certificate status is `ISSUED`, add an HTTPS listener to the ALB:

### Certificate ARN:
```
arn:aws:acm:us-east-2:964936527922:certificate/79ed2c22-6853-41e4-83b0-6c155e7f5707
```

### AWS CLI Command:
```bash
aws elbv2 create-listener \
  --load-balancer-arn arn:aws:elasticloadbalancing:us-east-2:964936527922:loadbalancer/app/aiqos-api-alb/fb42b6f73602c50a \
  --protocol HTTPS \
  --port 443 \
  --certificates CertificateArn=arn:aws:acm:us-east-2:964936527922:certificate/79ed2c22-6853-41e4-83b0-6c155e7f5707 \
  --default-actions Type=forward,TargetGroupArn=arn:aws:elasticloadbalancing:us-east-2:964936527922:targetgroup/aiqos-kimball-tg/e2b4765ef1dd5b58 \
  --profile aiqos-account \
  --region us-east-2
```

### Optional: Redirect HTTP to HTTPS
After creating the HTTPS listener, you can update the HTTP listener to redirect to HTTPS:
```bash
aws elbv2 modify-listener \
  --listener-arn arn:aws:elasticloadbalancing:us-east-2:964936527922:listener/app/aiqos-api-alb/fb42b6f73602c50a/40f488e01098050e \
  --default-actions Type=redirect,RedirectConfig='{Protocol=HTTPS,Port=443,StatusCode=HTTP_301}' \
  --profile aiqos-account \
  --region us-east-2
```

---

## Summary Checklist

- [ ] Add certificate validation CNAME record in core account Route53
- [ ] Wait for certificate validation (5-30 minutes)
- [ ] Verify certificate status is `ISSUED`
- [ ] Add A record (ALIAS) for `api.aiqos.kainam.app` pointing to ALB
- [ ] Add HTTPS listener (port 443) to ALB with validated certificate
- [ ] (Optional) Update HTTP listener to redirect to HTTPS
- [ ] Test: `curl https://api.aiqos.kainam.app/health`
- [ ] Update frontend env: `NEXT_PUBLIC_KIMBALL_API_URL=https://api.aiqos.kainam.app`

---

## Current Configuration

### ALB Details:
- **Name**: `aiqos-api-alb`
- **ARN**: `arn:aws:elasticloadbalancing:us-east-2:964936527922:loadbalancer/app/aiqos-api-alb/fb42b6f73602c50a`
- **DNS Name**: `aiqos-api-alb-1990532647.us-east-2.elb.amazonaws.com`
- **Hosted Zone ID**: `Z3AADJGX6KTTL2`
- **Region**: `us-east-2`
- **VPC**: `vpc-0244b355d639ec0f3`

### Target Group:
- **Name**: `aiqos-kimball-tg`
- **ARN**: `arn:aws:elasticloadbalancing:us-east-2:964936527922:targetgroup/aiqos-kimball-tg/e2b4765ef1dd5b58`
- **Port**: 8000
- **Health Check**: `/health`
- **Target**: `10.20.3.47:8000` (Healthy ✅)

### Certificate:
- **ARN**: `arn:aws:acm:us-east-2:964936527922:certificate/79ed2c22-6853-41e4-83b0-6c155e7f5707`
- **Domain**: `api.aiqos.kainam.app`
- **Status**: `PENDING_VALIDATION` (waiting for DNS CNAME)

---

## Testing

After setup is complete:

1. **Test DNS resolution**:
   ```bash
   dig api.aiqos.kainam.app
   # Should resolve to ALB IP addresses
   ```

2. **Test HTTPS endpoint**:
   ```bash
   curl https://api.aiqos.kainam.app/health
   # Should return healthy response
   ```

3. **Test from frontend**:
   - Update `.env.local` with `NEXT_PUBLIC_KIMBALL_API_URL=https://api.aiqos.kainam.app`
   - Rebuild and test API calls

---

## Notes

- The certificate validation CNAME record can be removed after validation is complete (optional)
- The ALB DNS name will not change, so the A record is permanent
- If you need to update the certificate, you'll need to add a new validation CNAME
- The HTTP listener (port 80) can be kept for redirects or removed if you only want HTTPS

