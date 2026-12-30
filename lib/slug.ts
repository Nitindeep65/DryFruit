/** The part of an address that stands for a name: "Kashmiri Walnuts (W1)" becomes "kashmiri-walnuts-w1". Empty when the name has no Latin letters or digits. */
export const slugOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
