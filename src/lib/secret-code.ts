/**
 * The table's secret code. It opens Play and the DM pages on a device, so a random visitor can't
 * change a sheet by accident. It is a speed bump, not security: it lives in the site's code, and
 * the live store has no sign-in. Norbert chose this trust model.
 */
export const SECRET_CODE = 'fajanet'

/** Whether what someone typed is the secret code, ignoring case and spaces around it. */
export const isSecretCode = (typed: string) => typed.trim().toLowerCase() === SECRET_CODE
