import * as Application from "expo-application";

export function formatAppVersion(
  version: string | null | undefined,
  build: string | null | undefined,
): string {
  const cleanVersion = version?.trim() ?? "";
  const cleanBuild = build?.trim() ?? "";

  if (cleanVersion && cleanBuild) {
    return `${cleanVersion} (${cleanBuild})`;
  }

  return cleanVersion || cleanBuild || "—";
}

export function getAppVersionLabel(): string {
  return formatAppVersion(
    Application.nativeApplicationVersion,
    Application.nativeBuildVersion,
  );
}
