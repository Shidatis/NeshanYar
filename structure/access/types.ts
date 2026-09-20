export type AccessScalar = string | number | boolean;

export type AccessAttributeValue =
  | AccessScalar
  | readonly AccessScalar[];

export type AccessMatcher =
  | string
  | { any: readonly string[] }
  | { all: readonly string[] };

export type AttributeMatcher =
  | AccessScalar
  | { any: readonly AccessScalar[] }
  | { all: readonly AccessScalar[] };

export type AccessSubject = {
  permissions: readonly string[];
  roles: readonly string[];
  attributes: Record<string, AccessAttributeValue | undefined>;
};

/**
 * Sibling fields are AND.
 * `anyOf` / `allOf` nest additional rules.
 *
 * Examples:
 * `{ permission: "AdminUsers" }`
 * `{ roles: { any: ["admin", "writer"] } }`
 * `{ attributes: { accountType: "skilled" } }`
 * `{ anyOf: [{ permission: "AdminUsers" }, { roles: "admin" }] }`
 */
export type AccessRule = {
  permission?: AccessMatcher;
  roles?: AccessMatcher;
  attributes?: Record<string, AttributeMatcher>;
  anyOf?: readonly AccessRule[];
  allOf?: readonly AccessRule[];
};
