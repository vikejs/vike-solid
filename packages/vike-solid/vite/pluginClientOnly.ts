export { pluginClientOnly };

import MagicString from "magic-string";
import { isReferenceIdentifier, ScopeTracker, type ScopeTrackerImport, walk } from "oxc-walker";
import { type ESTree, parseSync, type Plugin } from "vite";

const clientOnlyModule = "vike-solid/ClientOnly";

/**
 * On the server, removes the children of <ClientOnly> and the imports only they use, so that they're never loaded there.
 *
 * https://vike.dev/ClientOnly
 */
function pluginClientOnly(): Plugin {
  return {
    name: "vike-solid:pluginClientOnly",
    enforce: "pre",
    transform: {
      // Before Solid's compiler, whatever the plugin order: this matches JSX, as compiled output isn't a public contract
      order: "pre",
      filter: {
        id: { include: /\.[mc]?[jt]sx(\?.*)?$/, exclude: /\/node_modules\// },
        code: { include: clientOnlyModule },
      },
      handler(code, id) {
        if (this.environment.config.consumer !== "server") return null;
        return removeClientOnlyChildren(code, id);
      },
    },
  };
}

type Range = { start: number; end: number };
type Specifier = ESTree.ImportDeclarationSpecifier;

function removeClientOnlyChildren(code: string, id: string) {
  // The parser picks TSX or JSX from the extension, which a query string would hide
  const { program, errors } = parseSync(id.split("?")[0]!, code);
  // Left to Solid's plugin, which reports syntax errors
  if (errors.length > 0) return null;

  // A first pass collects every declaration, so that a use before a hoisted declaration still resolves to it
  const scopeTracker = new ScopeTracker({ preserveExitedScopes: true });
  walk(program, { scopeTracker });
  scopeTracker.freeze();

  const removed: Range[] = [];
  const uses: { specifier: Specifier; start: number }[] = [];
  const getImport = (name: string): ScopeTrackerImport | null => {
    const declaration = scopeTracker.getDeclaration(name);
    return declaration?.type === "Import" ? declaration : null;
  };
  walk(program, {
    scopeTracker,
    enter(node, parent) {
      if (node.type === "JSXElement") {
        if (isClientOnlyTag(node.openingElement.name, getImport)) removed.push(...getChildrenRanges(node));
        return;
      }
      // Erased, so they don't keep X's import: `typeof X` in a type, `export type { X }` and `export { type X }`
      if (node.type === "TSTypeQuery") return this.skip();
      if ((node.type === "ExportNamedDeclaration" || node.type === "ExportSpecifier") && node.exportKind === "type") {
        return this.skip();
      }
      if (node.type !== "Identifier" && node.type !== "JSXIdentifier") return;
      // isReferenceIdentifier() also counts the names that `import X` and `import * as X` declare
      if (parent?.type === "ImportDefaultSpecifier" || parent?.type === "ImportNamespaceSpecifier") return;
      if (!isReferenceIdentifier(node, parent)) return;
      const declaration = getImport(node.name);
      if (declaration) uses.push({ specifier: declaration.node, start: node.start });
    },
  });
  if (removed.length === 0) return null;

  // A nested <ClientOnly> is removed with its parent's children
  const ranges = removed.filter((range) => !removed.some((other) => other !== range && contains(other, range)));
  const isRemoved = (position: number) => ranges.some((range) => range.start <= position && position < range.end);

  const s = new MagicString(code);
  for (const range of ranges) s.remove(range.start, range.end);

  // Removed only if all its uses are, so an unused import is kept
  const removedImports = new Set(uses.map((use) => use.specifier));
  for (const use of uses) if (!isRemoved(use.start)) removedImports.delete(use.specifier);

  for (const declaration of program.body) {
    if (
      declaration.type !== "ImportDeclaration" ||
      declaration.importKind === "type" ||
      declaration.attributes.length > 0
    )
      continue;
    const kept = declaration.specifiers.filter((specifier) => !removedImports.has(specifier));
    if (kept.length === declaration.specifiers.length) continue;
    if (kept.length === 0) {
      s.remove(declaration.start, declaration.end);
      continue;
    }
    s.overwrite(declaration.start, declaration.end, printImport(code, declaration, kept));
  }

  return { code: s.toString(), map: s.generateMap({ source: id, hires: true }) };
}

function getChildrenRanges(element: ESTree.JSXElement): Range[] {
  const ranges: Range[] = element.openingElement.attributes.filter(
    (attribute) =>
      attribute.type === "JSXAttribute" &&
      attribute.name.type === "JSXIdentifier" &&
      attribute.name.name === "children",
  );
  if (element.closingElement && element.children.length > 0) {
    ranges.push({ start: element.openingElement.end, end: element.closingElement.start });
  }
  return ranges;
}

function isClientOnlyTag(tag: ESTree.JSXElementName, getImport: (name: string) => ScopeTrackerImport | null) {
  if (tag.type === "JSXIdentifier") {
    const declaration = getImport(tag.name);
    return (
      declaration?.importNode.source.value === clientOnlyModule &&
      declaration.node.type === "ImportSpecifier" &&
      getName(declaration.node.imported) === "ClientOnly"
    );
  }
  // <V.ClientOnly> with `import * as V from "vike-solid/ClientOnly"`
  if (tag.type === "JSXMemberExpression" && tag.object.type === "JSXIdentifier" && tag.property.name === "ClientOnly") {
    const declaration = getImport(tag.object.name);
    return (
      declaration?.importNode.source.value === clientOnlyModule && declaration.node.type === "ImportNamespaceSpecifier"
    );
  }
  return false;
}

function printImport(code: string, declaration: ESTree.ImportDeclaration, kept: Specifier[]) {
  const text = (node: Range) => code.slice(node.start, node.end);
  // With verbatimModuleSyntax, `import { type A } from "./a"` compiles to `import "./a"`, which would still load the module
  const typesOnly = kept.every((specifier) => specifier.type === "ImportSpecifier" && specifier.importKind === "type");
  const named = kept.filter((specifier) => specifier.type === "ImportSpecifier");
  const parts = kept.filter((specifier) => specifier.type !== "ImportSpecifier").map(text);
  if (named.length > 0) {
    const names = named.map((specifier) => (typesOnly ? text(specifier).replace(/^type\s+/, "") : text(specifier)));
    parts.push(`{ ${names.join(", ")} }`);
  }
  return `import ${typesOnly ? "type " : ""}${parts.join(", ")} from ${text(declaration.source)};`;
}

function getName(node: ESTree.ImportSpecifier["imported"]) {
  return node.type === "Identifier" ? node.name : node.value;
}

function contains(outer: Range, inner: Range) {
  return outer.start <= inner.start && inner.end <= outer.end;
}
