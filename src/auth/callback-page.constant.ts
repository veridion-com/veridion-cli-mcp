const page = (title: string, body: string): string =>
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif;background:#f6f7f9;color:#14161a}@media (prefers-color-scheme:dark){body{background:#14161a;color:#e8eaed}}main{max-width:28rem;padding:2rem;text-align:center}h1{font-size:1.25rem;margin:0 0 .5rem}p{margin:0;opacity:.75;line-height:1.5}</style></head><body><main><h1>${title}</h1><p>${body}</p></main></body></html>`;

export const SIGNED_IN_PAGE = page('Signed in to Veridion', 'You can close this tab and go back to your AI assistant.');

export const SIGN_IN_FAILED_PAGE = page(
    'Sign-in was not completed',
    'Close this tab and ask your AI assistant again to start a new sign-in.',
);

export const CONTENT_TYPE_HTML = 'text/html; charset=utf-8';
