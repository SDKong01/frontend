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

