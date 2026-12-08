// Cloudflare Web Analytics beacon injector.
// Adds the Web Analytics JS snippet to every HTML response so visits to
// fortwo-official-wedsite.pages.dev are measured.
// Non-HTML responses (e.g. the /instagram JSON) pass through untouched.

const BEACON = `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "d7d765a5a6cc486ea7d7845200f6adef"}'></script>`;

class BeaconInjector {
  element(element) {
    element.append(BEACON, { html: true });
  }
}

export async function onRequest(context) {
  const response = await context.next();
  try {
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("text/html")) {
      return response;
    }
    return new HTMLRewriter().on("body", new BeaconInjector()).transform(response);
  } catch (e) {
    return response;
  }
}
