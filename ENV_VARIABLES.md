# Environment Variables in Next.js

## How Next.js Loads Environment Variables

Next.js **automatically** loads environment variables from `.env` files in the project root. No additional configuration is needed.

### Loading Order (Priority: Later files override earlier)

1. `.env` - Base environment variables (can be committed to git)
2. `.env.local` - **Highest priority** - Local overrides (gitignored)
3. `.env.development` / `.env.production` - Environment-specific (based on `NODE_ENV`)
4. `.env.development.local` / `.env.production.local` - Environment-specific local overrides

**Current setup:**
- ✅ `.env.local` exists (gitignored - your local config)
- ❌ `.env` is gitignored (line 38 in `.gitignore`)
- 📄 `example.env` exists (template file)

---

## Where Environment Variables Are Accessed

### 1. **Main Configuration File** (`src/lib/env.ts`)
   - **Centralized** environment variable access
   - Provides type-safe access with defaults
   - Validates required variables
   - Exports `env` object for use throughout the app

   ```typescript
   import { env } from '@/lib/env';
   const apiUrl = env.KIMBALL_API_URL;
   ```

### 2. **Direct Access** (`process.env`)
   - Used directly in some components
   - Mainly for `NEXT_PUBLIC_*` variables (client-side accessible)
   - Examples:
     - `src/contexts/auth/config.ts` - Keycloak configuration
     - `src/utilities/apis.ts` - API URLs
     - Various feature components

---

## Environment Variable Naming Convention

### Client-Side Variables (Available in Browser)
- **Prefix:** `NEXT_PUBLIC_*`
- **Example:** `NEXT_PUBLIC_KIMBALL_API_URL`
- **Usage:** Can be accessed in React components, browser console, etc.
- **Security:** ⚠️ These are exposed in the browser bundle - **never put secrets here!**

### Server-Side Only Variables
- **No prefix** (or custom prefix)
- **Example:** `API_SERVER_SECRET`, `SESSION_SECRET`
- **Usage:** Only available in server-side code (API routes, server components)
- **Security:** ✅ Safe for secrets

---

## Key Environment Variables Used

### API Configuration
```bash
# Development (local)
NEXT_PUBLIC_KIMBALL_API_URL=http://localhost:8000

# Production (with ALB/CloudFront)
NEXT_PUBLIC_KIMBALL_API_URL=https://api.aiqos.kainam.app

NEXT_PUBLIC_API_BASE_PATH=/api/v1
NEXT_PUBLIC_API_KEY=your-api-key
```

### Keycloak Authentication
```bash
NEXT_PUBLIC_KEYCLOAK_URL=https://auth-dev.kainam.app
NEXT_PUBLIC_KEYCLOAK_REALM=aiqos
NEXT_PUBLIC_KEYCLOAK_CLIENT_ID=your-client-id
NEXT_PUBLIC_APP_URL=https://aiqos.kainam.app
```

### Monza/OLAP Configuration
```bash
NEXT_PUBLIC_MONZA_API_URL=http://localhost
NEXT_PUBLIC_MONZA_DEFAULT_OLAP_URL=http://localhost
NEXT_PUBLIC_MONZA_CONNECTION_MODE=proxy
```

### ClickHouse Configuration
```bash
NEXT_PUBLIC_CLICKHOUSE_USERNAME=default
NEXT_PUBLIC_CLICKHOUSE_PASSWORD=
NEXT_PUBLIC_CLICKHOUSE_HOST=3.150.3.160
NEXT_PUBLIC_CLICKHOUSE_PORT=8123
```

### Feature Flags
```bash
NEXT_PUBLIC_AUTH_BYPASS=false
NEXT_PUBLIC_ENABLE_DEBUG=true
NEXT_PUBLIC_USE_DATASET_MOCKS=false
```

---

## Files That Access Environment Variables

### Centralized Access
- **`src/lib/env.ts`** - Main env configuration (recommended)

### Direct Access (process.env)
- `src/contexts/auth/config.ts` - Keycloak OIDC config
- `src/contexts/auth/useAuth.ts` - Auth bypass flag
- `src/utilities/apis.ts` - API service URLs
- `src/services/monza/dynamicXmlaService.ts` - Monza connection
- `src/features/monza/cube-designer/components/RealDatabaseCubeBuilder.tsx` - ClickHouse config
- Various feature components for defaults and feature flags

---

## Static Export Considerations

⚠️ **Important for Static Export (`output: "export"`):**

When building a static export:
- Environment variables are **baked into the build** at build time
- Only `NEXT_PUBLIC_*` variables are included
- Server-side variables are **not available** in static builds
- You must set environment variables **before** running `npm run build`

**For deployment (with ALB/CloudFront):**
```bash
# Set env vars before building
# ⚠️ IMPORTANT: Use your actual ALB domain (not localhost!)
export NEXT_PUBLIC_KIMBALL_API_URL=https://api.aiqos.kainam.app
export NEXT_PUBLIC_KEYCLOAK_URL=https://auth-dev.kainam.app
export NEXT_PUBLIC_APP_URL=https://aiqos.kainam.app
# ... etc

# Then build
npm run build
```

**⚠️ CloudFront + ALB Requirements:**
- **Cannot use `localhost`** - CloudFront needs a publicly accessible domain
- **Use your ALB DNS name** - e.g., `https://api.aiqos.kainam.app` (from your ACM certificate)
- **Must be HTTPS** - ALB should be configured with SSL/TLS certificate
- **Set before build** - Environment variables are baked into static export at build time

---

## Debugging Environment Variables

### Check Loaded Variables
1. **Debug Page:** Visit `/api/api-debug` to see loaded env vars
2. **Browser Console:** `console.log(process.env.NEXT_PUBLIC_*)` (only `NEXT_PUBLIC_*` vars)
3. **Server Logs:** Check build output for env validation warnings

### Common Issues
- ❌ Variable not prefixed with `NEXT_PUBLIC_` → Not available in browser
- ❌ Variable set after build → Not included in static export
- ❌ `.env.local` not in project root → Not loaded
- ❌ Typo in variable name → Falls back to default or undefined

---

## Example: Your Current Setup

**File:** `.env.local` (gitignored, highest priority)
```bash
# Keycloak
NEXT_PUBLIC_KEYCLOAK_URL=https://auth-dev.kainam.app
NEXT_PUBLIC_KEYCLOAK_REALM=aiqos
NEXT_PUBLIC_KEYCLOAK_CLIENT_ID=your-client-id

# API
NEXT_PUBLIC_KIMBALL_API_URL=http://localhost:8000
NEXT_PUBLIC_API_BASE_PATH=/api/v1

# App
NEXT_PUBLIC_APP_URL=https://aiqos.kainam.app
```

**Access in code:**
```typescript
// Recommended: Use centralized env
import { env } from '@/lib/env';
const apiUrl = env.KIMBALL_API_URL;

// Or direct access (for NEXT_PUBLIC_* only)
const keycloakUrl = process.env.NEXT_PUBLIC_KEYCLOAK_URL;
```

---

## Summary

✅ **Next.js automatically loads `.env` files** - no config needed  
✅ **`.env.local` is your main file** - gitignored, highest priority  
✅ **Use `src/lib/env.ts`** for centralized, type-safe access  
✅ **`NEXT_PUBLIC_*` prefix** for client-side variables  
✅ **Set env vars before build** for static exports  


