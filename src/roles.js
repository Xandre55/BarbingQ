// Where each kind of account lands after logging in.
// A lookup object replaces an if / else if chain; `??` is the fallback when the role isn't listed.
export const homeFor = (role) => ({ barber: "/barber", admin: "/admin" })[role] ?? "/dashboard";