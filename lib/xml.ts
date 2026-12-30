const SIGNS: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

/** Text for an XML file. Signs that XML does not allow at all are left out. */
export const xml = (text: string) => text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/[&<>"']/g, (sign) => SIGNS[sign]);

/** One line of a feed: <name>text</name>, or nothing without a text. */
export const line = (name: string, text: string | number | null | undefined) => (text === null || text === undefined || text === "" ? "" : `<${name}>${xml(String(text))}</${name}>`);

export const xmlAnswer = (body: string, type = "application/xml") => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}`, { headers: { "Content-Type": `${type}; charset=utf-8` } });
