export const SIGN_IN_PROMPT_MESSAGE = (url: string): string =>
    `Sign in to Veridion in your browser to continue. If no browser window opened, go to:\n${url}`;
export const SIGNED_IN_MESSAGE = 'Signed in to Veridion.';

export const SIGN_IN_TIMED_OUT_MESSAGE = 'Veridion sign-in timed out. Ask again to open a new sign-in page.';
export const SIGN_IN_NOT_COMPLETED_MESSAGE =
    'Veridion sign-in was not completed. Ask again to open a new sign-in page.';
export const SIGN_IN_SUPERSEDED_MESSAGE = 'A new Veridion sign-in was started.';
export const SIGN_IN_CANCELLED_MESSAGE = 'Veridion sign-in was cancelled.';
export const NO_AUTHORIZATION_URL_MESSAGE = 'Veridion did not return a sign-in page.';
export const NO_CODE_VERIFIER_MESSAGE = 'No sign-in is in progress.';
