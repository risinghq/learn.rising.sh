import { Fragment, isValidElement } from "react";

function escape(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function toHtml(node) {
  if (node === null || node === undefined) return "";
  if (typeof node === "boolean") return "";
  if (typeof node === "number") return String(node);
  if (typeof node === "string") return escape(node);
  if (Array.isArray(node)) return node.map(toHtml).join("");
  if (!isValidElement(node))
    throw new Error("Objects are not valid as a child");

  const { type, props } = node;
  if (typeof type === "function") return toHtml(type(props));

  const inside = toHtml(props.children);
  if (type === Fragment) return inside;

  const attribute = props.className ? ` class="${props.className}"` : "";
  return `<${type}${attribute}>${inside}</${type}>`;
}
