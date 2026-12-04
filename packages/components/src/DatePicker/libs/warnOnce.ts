// 앱이 Node 타입을 설치하지 않아도 타입 검사가 되도록 필요한 모양만 선언한다.
declare const process: { env: { NODE_ENV?: string } };

const warnedKeys = new Set<string>();

/** 개발 모드에서 `key`마다 한 번만 `console.warn`한다. */
export function warnOnce(key: string, message: string): void {
  if (!isDevelopment() || warnedKeys.has(key)) return;

  warnedKeys.add(key);
  console.warn(message);
}

function isDevelopment(): boolean {
  // 번들러는 process.env.NODE_ENV를 값으로 바꾼다. 번들러 없이 process가 없는 환경에서는 배포로 보고 조용히 둔다.
  try {
    return process.env.NODE_ENV !== "production";
  } catch {
    return false;
  }
}
