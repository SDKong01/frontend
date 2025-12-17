# Debugging 403 Error After Keycloak Login

## Quick Diagnosis Steps

### Step 1: Check Browser Network Tab

1. Open DevTools (F12) → **Network** tab
2. **Clear** the network log
3. Try logging in again
4. Look for requests with **Status: 403**
5. **Click on the 403 request** to see details:
   - **Request URL**: What endpoint is failing?
   - **Request Method**: GET, POST, OPTIONS?
   - **Request Headers**: Check Authorization header
   - **Response Headers**: Look for CORS headers

### Step 2: Identify the Failing Request

**If the 403 is on:**
- `*/protocol/openid-connect/token` (POST) → **Token exchange issue**
- `*/protocol/openid-connect/userinfo` (GET) → **User info endpoint issue**
- Your API endpoint → **API authentication issue**

### Step 3: Common Issues & Solutions

#### Issue A: Token Exchange 403 (POST to /token endpoint)

**Symptoms:**
- 403 on POST to `auth-dev.kainam.app/realms/aiqos/protocol/openid-connect/token`
- Error in console about token exchange

**Solutions:**
1. **Check Client Authentication Type:**
   - Keycloak Admin → Clients → Your Client → Settings
   - **Access Type** should be `public` (for frontend apps)
   - OR if using `confidential`, ensure client secret is configured

2. **Check Client Protocol:**
   - Settings → **Protocol**: Should be `openid-connect`

3. **Verify Redirect URI matches exactly:**
   - Must be: `https://aiqos.kainam.app/auth/callback` (exact match)

#### Issue B: CORS Preflight 403 (OPTIONS request)

**Symptoms:**
- 403 on OPTIONS request (preflight)
- Console shows CORS error

**Solutions:**
1. **Keycloak Web Origins:**
   - Clients → Your Client → Settings
   - **Web Origins**: `https://aiqos.kainam.app` (must include protocol)
   - **Valid Redirect URIs**: `https://aiqos.kainam.app/*`

2. **Keycloak Realm CORS Settings:**
   - Realm Settings → Security Defenses → CORS
   - Ensure CORS is enabled for the realm

#### Issue C: User Info Endpoint 403

**Symptoms:**
- 403 on GET to `/userinfo` endpoint
- Token exists but user info fails

**Solutions:**
1. **Check Token Scope:**
   - Ensure `openid profile email` scopes are requested
   - Check if `loadUserInfo: false` in config (this disables userinfo call)

2. **Client Settings:**
   - Ensure client has permission to access user info

### Step 4: Check Your Configuration

Verify `.env.local`:
```bash
NEXT_PUBLIC_KEYCLOAK_URL=https://auth-dev.kainam.app
NEXT_PUBLIC_KEYCLOAK_REALM=aiqos
NEXT_PUBLIC_KEYCLOAK_CLIENT_ID=aiqos-frontend
```

### Step 5: Test Token Manually

After login, check browser console for:
```javascript
// In browser console after login:
localStorage.getItem('oidc.user:https://auth-dev.kainam.app/realms/aiqos:aiqos-frontend')
// Or check sessionStorage for token
```

### Most Common Issue: Client Access Type

For a **public frontend app**, the client should be:
- **Access Type**: `public` (not `confidential`)
- **Standard Flow Enabled**: ✅
- **Direct Access Grants Enabled**: Usually ❌ (not needed for frontend)
- **Implicit Flow Enabled**: Usually ❌ (use Authorization Code flow)

If you're using `confidential` client type, you need a client secret, which shouldn't be in frontend code.

