#!/bin/bash

# Deployment script for aiqos-frontend to S3 and CloudFront
# Usage: ./deploy.sh [--invalidate-cf DISTRIBUTION_ID]

set -e  # Exit on error

# Configuration
BUCKET_NAME="columbia-frontend"
REGION="us-east-2"
AWS_PROFILE="sdk+columbia"
BUILD_DIR="./out"

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Starting deployment to S3...${NC}"

# Step 1: Build the static site
echo -e "${YELLOW}📦 Building static site...${NC}"
npm run build

# Check if build directory exists
if [ ! -d "$BUILD_DIR" ]; then
    echo -e "${RED}❌ Error: Build directory '$BUILD_DIR' not found!${NC}"
    echo "Make sure your Next.js config has 'output: export' set."
    exit 1
fi

# Step 2: Sync to S3
echo -e "${YELLOW}☁️  Syncing files to S3 bucket: $BUCKET_NAME...${NC}"
aws s3 sync "$BUILD_DIR" "s3://$BUCKET_NAME" \
    --region "$REGION" \
    --profile "$AWS_PROFILE" \
    --delete \
    --exact-timestamps \
    --cache-control "public, max-age=31536000, immutable" \
    --exclude "*.html" \
    --exclude "*.json"

# Upload HTML files with shorter cache
echo -e "${YELLOW}📄 Uploading HTML files...${NC}"
aws s3 sync "$BUILD_DIR" "s3://$BUCKET_NAME" \
    --region "$REGION" \
    --profile "$AWS_PROFILE" \
    --delete \
    --exact-timestamps \
    --cache-control "public, max-age=0, must-revalidate" \
    --include "*.html" \
    --include "*.json"

# Step 3: Invalidate CloudFront (optional)
if [[ "$1" == "--invalidate-cf" ]] && [[ -n "$2" ]]; then
    DISTRIBUTION_ID="$2"
    echo -e "${YELLOW}🔄 Invalidating CloudFront distribution: $DISTRIBUTION_ID...${NC}"
    aws cloudfront create-invalidation \
        --distribution-id "$DISTRIBUTION_ID" \
        --paths "/*" \
        --region "$REGION" \
        --profile "$AWS_PROFILE"
    echo -e "${GREEN}✅ CloudFront invalidation created. It may take a few minutes to complete.${NC}"
fi

echo -e "${GREEN}✅ Deployment complete!${NC}"
echo -e "${GREEN}Files uploaded to: s3://$BUCKET_NAME${NC}"
if [[ "$1" == "--invalidate-cf" ]] && [[ -n "$2" ]]; then
    echo -e "${YELLOW}Note: CloudFront cache invalidation is in progress.${NC}"
    echo -e "${YELLOW}Your site will be available via CloudFront once invalidation completes.${NC}"
else
    echo -e "${YELLOW}Note: If using CloudFront, run with --invalidate-cf DISTRIBUTION_ID to clear cache.${NC}"
fi

