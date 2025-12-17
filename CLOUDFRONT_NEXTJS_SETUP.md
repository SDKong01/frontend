# CloudFront + Next.js Static Export Setup

## Problem: 403 Forbidden on Routes Without File Extensions

### Issue Description

When deploying a Next.js static export to S3/CloudFront, routes like `/auth/callback` return **403 Forbidden** errors, even though the files exist in S3 as `auth/callback.html`.

### Root Cause

1. **Next.js static export** creates files with `.html` extensions (e.g., `auth/callback.html`)
2. **URLs in the app** don't include extensions (e.g., `/auth/callback`)
3. **CloudFront/S3** looks for the exact path `/auth/callback` (without extension)
4. **S3 returns 403** because the file doesn't exist at that exact path
5. **CloudFront** doesn't automatically rewrite URLs to add `.html` extension

### Solution: CloudFront Function for URL Rewriting

We created a CloudFront Function that automatically rewrites URLs to add `.html` extensions when needed.

#### Step 1: Create the CloudFront Function

**File:** `cloudfront-function-rewrite.js`

```javascript
// CloudFront Function to rewrite URLs for Next.js static export
// This handles routes like /auth/callback -> /auth/callback.html
function handler(event) {
    var request = event.request;
    var uri = request.uri;
    
    // If the URI doesn't have an extension and doesn't end with /
    if (!uri.includes('.') && !uri.endsWith('/')) {
        // Check if it's not the root path
        if (uri !== '/') {
            // Try adding .html extension
            request.uri = uri + '.html';
        }
    }
    
    // If URI ends with /, try index.html
    if (uri.endsWith('/')) {
        request.uri = uri + 'index.html';
    }
    
    return request;
}
```

#### Step 2: Create and Publish the Function

```bash
# Create the function
aws cloudfront create-function \
  --name rewrite-nextjs-urls \
  --function-code fileb://cloudfront-function-rewrite.js \
  --function-config Comment="Rewrite URLs for Next.js static export",Runtime="cloudfront-js-1.0" \
  --profile aiqos-account

# Get the ETag from the response, then publish
aws cloudfront publish-function \
  --name rewrite-nextjs-urls \
  --if-match <ETAG_FROM_CREATE> \
  --profile aiqos-account
```

#### Step 3: Attach Function to CloudFront Distribution

```bash
# Get current distribution config
aws cloudfront get-distribution-config \
  --id YOUR_DISTRIBUTION_ID \
  --profile aiqos-account \
  --output json > cf-config.json

# Update DefaultCacheBehavior to include FunctionAssociations
# Set FunctionAssociations.Quantity = 1
# Set FunctionAssociations.Items = [{
#   "EventType": "viewer-request",
#   "FunctionARN": "arn:aws:cloudfront::ACCOUNT_ID:function/rewrite-nextjs-urls"
# }]

# Update the distribution
ETAG=$(jq -r '.ETag' cf-config.json)
aws cloudfront update-distribution \
  --id YOUR_DISTRIBUTION_ID \
  --if-match "$ETAG" \
  --distribution-config file://cf-config-updated.json \
  --profile aiqos-account
```

### How It Works

1. **User requests:** `https://aiqos.kainam.app/auth/callback`
2. **CloudFront Function intercepts** the viewer-request
3. **Function rewrites** the URI to `/auth/callback.html`
4. **CloudFront fetches** `auth/callback.html` from S3
5. **Page loads successfully** ✅

### Alternative Solutions (Not Used)

1. **Custom Error Pages**: Configure CloudFront to handle 403 → 404 → try with .html
   - More complex and less efficient
   - Requires multiple error page configurations

2. **Lambda@Edge**: More powerful but overkill for this use case
   - Higher cost
   - More complex to maintain

3. **Next.js Rewrites**: Not available in static export mode
   - Requires server-side rendering

### Verification

After deployment, test these URLs:
- ✅ `/auth/callback` → Should load `auth/callback.html`
- ✅ `/auth/login` → Should load `auth/login.html`
- ✅ `/kimball/dashboard` → Should load `kimball/dashboard.html`
- ✅ `/` → Should load `index.html`

### Important Notes

1. **Deployment Time**: CloudFront distribution updates take 5-15 minutes
2. **Cache Invalidation**: After deployment, invalidate cache if needed:
   ```bash
   ./deploy.sh --invalidate-cf DISTRIBUTION_ID
   ```
3. **Function Limits**: CloudFront Functions have size and complexity limits
   - Max 10KB function code
   - Runtime: cloudfront-js-1.0
   - Execution time: < 1ms

### Files Created

- `cloudfront-function-rewrite.js` - The CloudFront Function code
- This documentation file

### Related Issues

- **403 Forbidden** on routes without extensions
- **404 Not Found** on nested routes
- **Static export** routes not working with CloudFront

### References

- [CloudFront Functions](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cloudfront-functions.html)
- [Next.js Static Export](https://nextjs.org/docs/app/building-your-application/deploying/static-exports)
- [S3 + CloudFront Static Hosting](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html)

