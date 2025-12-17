# Deployment Guide for AIQOS Frontend

This guide explains how to deploy the static frontend to S3 and CloudFront.

## Prerequisites

1. **AWS CLI installed and configured**
   ```bash
   aws --version
   ```

2. **AWS Profile configured**
   - Profile name: `aiqos-account`
   - Account ID: `964936527922`
   - Region: `us-east-2`
   
   Verify your profile:
   ```bash
   aws configure list --profile aiqos-account
   ```

3. **S3 Bucket exists**
   - Bucket name: `aiqos-frontend`
   - Region: `us-east-2`
   - Public access: Blocked (as required)

## Quick Deployment

### Option 1: Using npm script
```bash
npm run deploy
```

### Option 2: Using the script directly
```bash
./deploy.sh
```

### Option 3: Deploy and invalidate CloudFront
```bash
./deploy.sh --invalidate-cf DISTRIBUTION_ID
```

Replace `DISTRIBUTION_ID` with your actual CloudFront distribution ID.

## What the deployment script does

1. **Builds the static site** - Runs `npm run build` which creates the `./out` directory
2. **Syncs to S3** - Uploads all files from `./out` to `s3://aiqos-frontend`
   - Static assets (JS, CSS, images) get long cache headers
   - HTML files get short cache headers for faster updates
3. **Configures S3** - Sets up website configuration
4. **Invalidates CloudFront** (optional) - Clears CloudFront cache if distribution ID is provided

## Setting up CloudFront

### Step 1: Create Origin Access Control (OAC)

```bash
aws cloudfront create-origin-access-control \
  --origin-access-control-config '{
    "Name": "aiqos-frontend-oac",
    "OriginAccessControlOriginType": "s3",
    "SigningBehavior": "always",
    "SigningProtocol": "sigv4"
  }' \
  --profile aiqos-account \
  --region us-east-2
```

Save the `Id` from the response (you'll need it for the next steps).

### Step 2: Update bucket policy

1. Get your CloudFront distribution ID (after creating the distribution)
2. Update `bucket-policy-aiqos.json` with:
   - Your CloudFront distribution ID (replace `YOUR_DISTRIBUTION_ID`)
3. Apply the bucket policy:

```bash
aws s3api put-bucket-policy \
  --bucket aiqos-frontend \
  --policy file://bucket-policy-aiqos.json \
  --profile aiqos-account \
  --region us-east-2
```

### Step 3: Create CloudFront distribution

1. Update `cf-config-aiqos.json` with:
   - Your OAC ID (replace `YOUR_OAC_ID` from Step 1)
2. Create the distribution:

```bash
aws cloudfront create-distribution \
  --distribution-config file://cf-config-aiqos.json \
  --profile aiqos-account
```

Save the distribution ID from the response.

### Step 4: Update bucket policy with distribution ID

After creating the distribution, update `bucket-policy-aiqos.json` with the actual distribution ID and reapply:

```bash
aws s3api put-bucket-policy \
  --bucket aiqos-frontend \
  --policy file://bucket-policy-aiqos.json \
  --profile aiqos-account \
  --region us-east-2
```

## Deployment Workflow

1. **Make your changes** to the codebase
2. **Test locally**: `npm run dev`
3. **Build**: `npm run build` (or it runs automatically during deploy)
4. **Deploy**: `npm run deploy`
5. **Invalidate CloudFront** (if needed): `./deploy.sh --invalidate-cf YOUR_DISTRIBUTION_ID`

## CloudFront Function for Next.js Routes

**Important:** Next.js static export creates files with `.html` extensions, but URLs don't include them. A CloudFront Function is required to rewrite URLs.

### The Problem

- Next.js creates: `auth/callback.html`
- App requests: `/auth/callback` (no extension)
- S3 returns: **403 Forbidden** (file not found at exact path)

### The Solution

A CloudFront Function automatically rewrites URLs to add `.html` extensions. This is already set up for this project.

**Function Name:** `rewrite-nextjs-urls`  
**Function File:** `cloudfront-function-rewrite.js`

See `CLOUDFRONT_NEXTJS_SETUP.md` for detailed documentation.

## Troubleshooting

### 403 Forbidden on Routes (e.g., /auth/callback)

**Symptom:** Routes return 403 even though files exist in S3.

**Cause:** Next.js creates files with `.html` extensions, but URLs don't include them. CloudFront needs to rewrite the URL.

**Solution:** Ensure the CloudFront Function `rewrite-nextjs-urls` is attached to your distribution:
1. Check function exists: `aws cloudfront list-functions --profile aiqos-account`
2. Verify it's attached: Check distribution config for `FunctionAssociations`
3. See `CLOUDFRONT_NEXTJS_SETUP.md` for setup instructions

### Build directory not found
- Ensure `next.config.js` or `next.config.ts` has `output: "export"`
- Run `npm run build` manually to check for build errors

### AWS profile not found
- Verify profile exists: `aws configure list-profiles`
- Check credentials: `aws sts get-caller-identity --profile aiqos-account`

### Permission denied
- Ensure the AWS profile has permissions for:
  - `s3:PutObject`
  - `s3:DeleteObject`
  - `s3:ListBucket`
  - `s3:GetBucketLocation`
  - `cloudfront:CreateInvalidation` (if using CloudFront invalidation)
  - `cloudfront:CreateFunction` (for URL rewriting function)
  - `cloudfront:UpdateDistribution` (to attach function)

### S3 sync errors
- Verify bucket exists: `aws s3 ls s3://aiqos-frontend --profile aiqos-account --region us-east-2`
- Check bucket region matches: `us-east-2`

## Configuration Files

- `deploy.sh` - Main deployment script
- `bucket-policy-aiqos.json` - S3 bucket policy for CloudFront access
- `cf-config-aiqos.json` - CloudFront distribution configuration
- `cloudfront-function-rewrite.js` - CloudFront Function for URL rewriting (Next.js routes)
- `next.config.js` / `next.config.ts` - Next.js static export configuration
- `CLOUDFRONT_NEXTJS_SETUP.md` - Detailed documentation on CloudFront + Next.js setup

## Notes

- The build outputs to `./out` directory (Next.js static export default)
- Static assets are cached for 1 year
- HTML files are not cached (for faster content updates)
- CloudFront invalidation takes 5-15 minutes to complete
- Always test the build locally before deploying

