/**
 * Walking is in the build (owner's decision, 31 Dec): the Account row shows for whoever the server
 * says may walk (`walkMapOpenFor`). Setting this to true hides it again, and then the location
 * code must also leave the build (`expo.autolinking.exclude` in package.json) with the location
 * wording in app.json, or Apple sees a location request nothing uses.
 */
export const PUBLIC_CORE_RELEASE = false;
