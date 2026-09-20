import type {
  AccessAttributeValue,
  AccessMatcher,
  AccessRule,
  AccessScalar,
  AccessSubject,
  AttributeMatcher,
} from "./types";

function toStringList(value: AccessAttributeValue): string[] {
  return (Array.isArray(value) ? value : [value]).map(String);
}

function matchList(
  have: readonly string[],
  matcher: AccessMatcher,
): boolean {
  if (typeof matcher === "string") return have.includes(matcher);
  if ("any" in matcher) return matcher.any.some((key) => have.includes(key));
  if ("all" in matcher) return matcher.all.every((key) => have.includes(key));
  return false;
}

function matchAttribute(
  have: AccessAttributeValue | undefined,
  matcher: AttributeMatcher,
): boolean {
  if (have === undefined) return false;

  const haveList = toStringList(have);

  if (typeof matcher !== "object") {
    return haveList.includes(String(matcher));
  }

  if ("any" in matcher) {
    return matcher.any.some((value: AccessScalar) =>
      haveList.includes(String(value)),
    );
  }

  if ("all" in matcher) {
    return matcher.all.every((value: AccessScalar) =>
      haveList.includes(String(value)),
    );
  }

  return false;
}

function hasConstraints(rule: AccessRule): boolean {
  return (
    rule.permission != null ||
    rule.roles != null ||
    rule.attributes != null ||
    (rule.anyOf != null && rule.anyOf.length > 0) ||
    (rule.allOf != null && rule.allOf.length > 0)
  );
}

/** Missing / empty rule is public. Missing subject denies a constrained rule. */
export function evaluateAccess(
  subject: AccessSubject | null | undefined,
  rule?: AccessRule | null,
): boolean {
  if (rule == null || !hasConstraints(rule)) return true;
  if (!subject) return false;

  const checks: boolean[] = [];

  if (rule.permission != null) {
    checks.push(matchList(subject.permissions, rule.permission));
  }

  if (rule.roles != null) {
    checks.push(matchList(subject.roles, rule.roles));
  }

  if (rule.attributes != null) {
    checks.push(
      Object.entries(rule.attributes).every(([key, matcher]) =>
        matchAttribute(subject.attributes[key], matcher),
      ),
    );
  }

  if (rule.anyOf != null) {
    checks.push(rule.anyOf.some((nested) => evaluateAccess(subject, nested)));
  }

  if (rule.allOf != null) {
    checks.push(
      rule.allOf.every((nested) => evaluateAccess(subject, nested)),
    );
  }

  return checks.every(Boolean);
}
