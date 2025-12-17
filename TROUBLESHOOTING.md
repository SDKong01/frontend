# Troubleshooting 403 Errors

## Issue: 403 Forbidden Error After Login

### Step 1: Identify the Failing Request

1. Open browser DevTools (F12)
2. Go to the **Network** tab
3. Try logging in again
4. Look for requests with status **403**
5. Check the **Request URL** - this will tell you what's failing:
   - If it's a Keycloak URL (e.g., `auth-dev.kainam.app/realms/.../protocol/openid-connect/token`), it's a CORS issue
   - If it's your API endpoint, it's an authentication/authorization issue

### Step 2: Fix Keycloak CORS (if token exchange is failing)

If the 403 is on the Keycloak token endpoint:

1. **Keycloak Admin Console** → Your Realm → **Clients** → Your Client
2. **Settings** tab:
   - **Valid Redirect URIs**: Add `https://aiqos.kainam.app/*`
   - **Web Origins**: Add `https://aiqos.kainam.app` (this is critical for CORS!)
   - **Valid Post Logout Redirect URIs**: Add `https://aiqos.kainam.app`
3. **Save**
4. Try logging in again

### Step 3: Check Browser Console

Look for errors like:
- `CORS policy: No 'Access-Control-Allow-Origin' header`
- `403 Forbidden`
- `Failed to fetch`

### Step 4: Verify Configuration

Ensure your `.env.local` has:
```
NEXT_PUBLIC_KEYCLOAK_URL=https://auth-dev.kainam.app
NEXT_PUBLIC_KEYCLOAK_REALM=aiqos
NEXT_PUBLIC_KEYCLOAK_CLIENT_ID=aiqos-frontend
```

### Common Issues:

1. **Web Origins not set**: Keycloak requires Web Origins to be explicitly set for CORS
2. **Redirect URI mismatch**: The redirect URI must exactly match what's configured
3. **HTTPS vs HTTP**: Ensure all URLs use HTTPS in production

