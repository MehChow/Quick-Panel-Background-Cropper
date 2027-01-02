export type ExportPhase = "capturing" | "saving";

export interface ExportProgress {
  completed: number;
  phase: ExportPhase;
  total: number;
}

export type ExportFailureKind =
  | "capture"
  | "permissionDenied"
  | "galleryWrite"
  | "galleryPartialWrite";

export interface ExportFailure {
  kind: ExportFailureKind;
  savedCount: number;
  totalCount: number;
}

export class ExportStageError extends Error {
  readonly cause?: unknown;
  readonly kind: ExportFailureKind;
  readonly savedCount: number;
  readonly totalCount: number;

  constructor(
    kind: ExportFailureKind,
    message: string,
    counts: { savedCount: number; totalCount: number },
    cause?: unknown,
  ) {
    super(message);
    this.name = "ExportStageError";
    this.kind = kind;
    this.savedCount = counts.savedCount;
    this.totalCount = counts.totalCount;
    this.cause = cause;
  }
}

export function isExportStageError(error: unknown): error is ExportStageError {
  return (
    error instanceof ExportStageError
    || (typeof error === "object"
      && error !== null
      && "name" in error
      && (error as { name?: unknown }).name === "ExportStageError"
      && "kind" in error
      && "savedCount" in error
      && "totalCount" in error)
  );
}
