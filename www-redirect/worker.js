// Sends every www.polleywealth.com request to the same path on polleywealth.com.
// Kept as its own tiny Worker so the main site stays assets-only.
export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = 'https:';
    url.hostname = 'polleywealth.com';
    url.port = '';
    return Response.redirect(url.toString(), 301);
  },
};
