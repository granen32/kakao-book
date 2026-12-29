import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { join } from 'node:path';

// 실제 .env.local은 변경하지 않고 자식 서버의 환경만 재정의합니다.
const port = 3103;
async function verify(key, expectedStatus, expectedMessage) {
  const server = spawn(process.execPath, [join('node_modules', 'next', 'dist', 'bin', 'next'), 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
    env: { ...process.env, KAKAO_REST_API_KEY: key },
    stdio: 'ignore',
    windowsHide: true,
  });
  try {
    const deadline = Date.now() + 15000;
    let ready = false;
    while (Date.now() < deadline) {
      if (server.exitCode !== null) throw new Error('격리 QA 서버 실행 실패');
      try {
        ready = (await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(500) })).ok;
      } catch { /* 서버 시작 대기 */ }
      if (ready) break;
      await delay(100);
    }
    assert.ok(ready, '격리 QA 서버 시작 시간 초과');
    const response = await fetch(`http://127.0.0.1:${port}/api/books?query=${encodeURIComponent('한강')}`, { signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, expectedStatus);
    const body = await response.json();
    assert.match(body.message, expectedMessage);
    assert.equal(body.documents, undefined);
    console.log(`PASS: ${expectedStatus} ${expectedMessage.source}`);
  } finally {
    if (server.exitCode === null) {
      const exited = once(server, 'exit');
      server.kill();
      await exited;
    }
  }
}

await verify('', 503, /API 키가 설정되지/);
await verify('qa-invalid-rest-key', 502, /API 인증에 실패/);
