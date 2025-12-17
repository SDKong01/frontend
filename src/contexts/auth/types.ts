export interface KeycloakRoles {
    roles: string[];
}

export interface KeycloakResourceAccess {
    [key: string]: KeycloakRoles;
}

export interface UserProfile {
    sub: string;
    name?: string;
    preferred_username?: string;
    given_name?: string;
    family_name?: string;
    email?: string;
    email_verified?: boolean;
    picture?: string;
    roles?: string[];
    // Keycloak specific fields
    realm_access?: KeycloakRoles;
    resource_access?: KeycloakResourceAccess;
}

export interface AuthUser {
    access_token: string;
    id_token: string;
    refresh_token?: string;
    token_type: string;
    scope: string;
    profile: UserProfile;
    expires_at?: number;
    expired: boolean;
}
