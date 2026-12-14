// 홈 화면: 캐릭터를 움직여 돌아다니며 사람들의 질문에 답하는 도트 게임.
// 한 칸은 16픽셀, 게임기 화면은 288×192픽셀을 세 배로 키운 것이다. AUTO를 누르면 FOLK의 순서대로 찾아가 답한다.
const Village = (() => {
  const TILE = 16, VW = 288, VH = 192, COLS = 46, ROWS = 33, INK = '#23282E', STEP = 140;
  // 교수들 앞에서 하는 특강에서 쓴다. 교수나 연구실을 꼬집는 농담은 넣지 않는다.
  // 첫 사람(교수)은 홈이 열리면 먼저 말을 건다. talk는 이야기만 하는 사람, quiz는 [질문, [정답, 오답, 오답], 정답 자리, 맞혔을 때의 말].
  // tired(대학원생)는 말을 걸면 울고, busy(연구교수)는 늘 허둥댄다. at은 서 있는 칸.
  // 용어의 정의는 워크북의 각 장과 ‘지식 베이스/개념’(재현가능성과 반복가능성, 말뭉치 기반·주도·명세 주도, 핵심어, 연어, 모니터 말뭉치)을 따른다.
  const FOLK = [
    {who: '교수', at: [6, 9], hair: '#4A3426', top: '#226192', glasses: '#fff', woman: true, talk: ['반갑습니다! Claude Code와 말뭉치언어학의 세계에 잘 오셨습니다.', '마을 사람들과 이야기하면 AI Agent의 필수 용어부터 과학철학의 개념까지 만날 수 있습니다.', '방향키로 걷고, Ctrl로 대화하세요. 천천히 둘러보셔도 좋습니다.']},
    {who: '학부연구생', at: [16, 8], hair: '#4A3426', top: '#79B4DC', joke: '도서관 자리를 맡으러 왔다가 연구실에 들어왔어요!', quiz: [
      ['새로운 텍스트를 계속 더해 가는 말뭉치는 무엇인가요?', ['모니터 말뭉치', '표본 말뭉치', '병렬 말뭉치'], 2, '모니터 말뭉치는 끝없이 자라는군요! 언어의 변화도 볼 수 있겠어요!'],
      ['말뭉치의 증거에서 기술의 범주를 도출하는 방법은 무엇인가요?', ['말뭉치 주도', '말뭉치 기반', '명세 주도'], 1, '기존 이론을 검증하면 말뭉치 기반, 증거에서 범주를 도출하면 말뭉치 주도군요!']]},
    {who: '친구', at: [7, 17], hair: '#B5563A', top: '#E0703F', joke: '내 파일 이름 볼래? ‘진짜최종_7.hwp’야. 어제는 6이었어.', quiz: [
      ['Git은 무엇을 저장하는 도구야?', ['파일의 변경 이력', '남은 사용량', '로그인 정보'], 1, '파일의 변경 이력이구나! 잘 가, 진짜최종_7.'],
      ['그 시점의 상태를 저장한 기록은 뭐라고 해?', ['커밋', '노드', '세션'], 2, '커밋이구나! 이제 파일 이름에 숫자를 안 붙여도 되겠어.']]},
    {who: '심사위원 2', at: [7, 26], hair: '#8A5A2B', top: '#C4572B', glasses: INK, joke: '휴가 중이지만 심사는 합니다. 말뭉치언어학 용어를 확인하겠습니다.', quiz: [
      ['다른 말뭉치와 비교했을 때 빈도가 현저히 높거나 낮은 단어는 무엇입니까?', ['핵심어', '신어', '연어'], 1, '핵심어가 맞습니다. 비교한 말뭉치가 무엇인지도 함께 적어 주세요.'],
      ['우연보다 높은 빈도로 함께 나타나는 낱말의 쌍은 무엇입니까?', ['연어', '어절', '표제어'], 0, '연어가 맞습니다. 바닷가라서 드리는 말씀이 아닙니다. 수정 없이 게재합니다!']]},
    {who: '연구교수', at: [18, 22], hair: '#6B7078', top: '#C4572B', busy: true, talk: ['세미나 참석 부탁드려요! 오늘 2시예요! 앗, 벌써 1시 59분이에요!', '주제는 ‘명세 주도 말뭉치언어학’이에요! LLM이 판정할 기준을 글로 명시하는 방법이에요!', '명세를 고치면 몇 번째 판인지도 꼭 기록하세요! 그래야 결과를 되짚어 볼 수 있어요!', '저는 다음 회의에 가야 해요! 세미나 꼭 오세요!']},
    {who: '석사과정', at: [29, 8], hair: '#4A3426', top: '#226192', tired: true, joke: '제, 제가 또 실수했나요…? 죄송합니다…. 바로 다시 하겠습니다….', quiz: [
      ['필요할 때 적용하는 지침을 무엇이라고 하나요?', ['Skill', 'Hook', 'MCP'], 1, 'Skill은 필요할 때 적용되고, Hook은 무조건 적용되는군요!'],
      ['외부 도구를 연결하는 것은 무엇인가요?', ['MCP', 'effort', '세션'], 0, 'MCP로 외부 도구를 연결하는군요! 실수한 게 아니라서 다행이에요…!']]},
    {who: '박사수료', at: [40, 8], hair: '#B5563A', top: '#5FA272', tired: true, joke: '조, 졸업은 언제 하냐고요…? 그건 묻지 않기로 했잖아요…. 논문 파일을 8개월 만에 열었어요….', quiz: [
      ['이전 대화를 이어서 하려면 무엇을 입력하나요?', ['/resume', '/model', '/login'], 2, '/resume으로 이전 대화를 재개하는군요! 이제 정말 거의 다 썼어요…!'],
      ['지시를 취소하고 이전 시점으로 돌아가려면 무엇을 입력하나요?', ['/rewind', '/effort', '/context'], 0, '/rewind로 이전 시점을 복원하는군요! 8개월 전으로도 갈 수 있나요…?']]},
    {who: '박사후연구원', at: [33, 16], hair: '#23282E', top: '#5B6B79', joke: '플러그인을 하나만 더 설치하려고 했는데, 벌써 열한 개예요.', quiz: [
      ['이전 작업을 검색하는 플러그인은 무엇인가요?', ['claude-mem', 'Caveman', 'Canva'], 0, 'claude-mem은 이전 작업을 찾고, Caveman은 답변을 간결하게 하는군요!'],
      ['한글 문서를 다루는 플러그인은 무엇인가요?', ['HWPX', 'Figma', 'Graphify'], 2, 'HWPX로 한글 문서를 작성하는군요! 이것까지만 설치할게요. 정말로요.']]},
    {who: '방문학자', at: [29, 24], hair: '#E0A94B', top: '#2F7FB5', joke: '같은 분석을 세 번 했는데 세 번 다 결과가 같았어요. 오늘은 잠이 잘 오겠네요.', quiz: [
      ['같은 자료, 도구, 방법으로 같은 결과를 얻는 것은 무엇인가요?', ['반복 가능성', '재현 가능성', '반증 가능성'], 1, '제가 확인한 것은 반복 가능성이군요!'],
      ['다른 자료나 도구로도 결과가 도출되는 것은 무엇인가요?', ['재현 가능성', '반복 가능성', '반증 가능성'], 2, '그것이 재현 가능성이군요! 내일은 다른 말뭉치로 해 보겠습니다.']]},
    {who: '명예교수', at: [34, 30], hair: '#E9EDF0', top: '#226192', hat: '#F3C04B', talk: ['“모든 백조는 희다.” 흰 백조를 아무리 많이 보아도 증명할 수 없지만, 검은 백조 한 마리면 반증된다네.', '틀렸음이 드러날 길을 열어 두는 것, 그것이 포퍼가 말한 반증 가능성이지.', '“단어는 함께 쓰이는 말을 보면 안다.” 언어학자 퍼스가 1957년에 남긴 말도 기억해 두게.', '먼 길 오느라 고생했네. 좋은 연구는 잘 쉬는 데서 시작된다네.']}];
  const NO = '수정 후 재심입니다. 다시 생각해 주세요.', ALL = '졸업을 축하합니다!';
  const DIR = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]}, BACK = {up: 'down', down: 'up', left: 'right', right: 'left'};
  const KEY = {ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right'};
  const WALK = ['grass', 'road', 'flower', 'sand', 'wood', 'tall'], solved = new Set();   // 새로 고치면 처음부터 다시 한다
  let game = null, home = {x: 5, y: 9, face: 'right'}, met = false, greeted = false;

  const rand = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
  const tint = (hex, k) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');

  function build() {   // 땅과 건물을 한 번만 그린다
    const ground = Array.from({length: ROWS}, (_, y) => Array(COLS).fill(y > 27 ? 'water' : y > 24 ? 'sand' : 'grass')), lay = (x, y, w, h, kind) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) ground[j][i] = kind; };
    lay(22, 0, 3, 28, 'water'); lay(3, 9, 40, 2, 'road'); lay(3, 19, 40, 2, 'road'); lay(3, 9, 2, 12, 'road'); lay(41, 9, 2, 12, 'road'); lay(12, 21, 2, 4, 'road'); lay(33, 21, 2, 4, 'road');
    for (const y of [9, 19]) lay(22, y, 3, 2, 'wood'); lay(33, 27, 2, 4, 'wood');
    lay(9, 13, 5, 3, 'flower'); lay(35, 3, 3, 4, 'tall'); lay(40, 3, 3, 5, 'tall'); lay(15, 14, 4, 3, 'tall'); lay(26, 22, 5, 2, 'tall');
    const homes = [{x: 6, y: 4, w: 5, roof: '#226192'}, {x: 14, y: 3, w: 5, roof: '#E0703F'}, {x: 27, y: 3, w: 7, roof: '#2F4A63', hall: true}];
    for (const b of homes) { const d = b.x + (b.w >> 1); lay(b.x, b.y, b.w, 4, 'wall'); for (let y = b.y + 4; y < 9; y++) ground[y][d] = 'road'; }
    lay(28, 13, 4, 3, 'wall'); ground[16][35] = 'wall';   // 천막과 모닥불
    for (const [x, y] of [[37, 13], [38, 12], [40, 13], [37, 15], [40, 16]]) ground[y][x] = 'rock';
    lay(17, 25, 2, 2, 'wall');   // 파라솔
    const near = (x, y, n, ok) => { for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (ok(ground[y + j]?.[x + i], x + i, y + j)) return true; return false; };
    const folk = (x, y) => FOLK.some((f) => Math.abs(f.at[0] - x) < 3 && Math.abs(f.at[1] - y) < 3);
    for (let y = 0; y < 25; y++) for (let x = 0; x < COLS; x++) if (ground[y][x] === 'grass' && (x < 2 || y < 2 || x >= COLS - 2 || !folk(x, y) && !near(x, y, 1, (k) => ['road', 'wall', 'wood', 'rock'].includes(k)) && rand(x, y) > (x > 34 && y < 9 ? .62 : .84))) ground[y][x] = 'tree';
    const cv = document.createElement('canvas'); cv.width = COLS * TILE; cv.height = ROWS * TILE; const g = cv.getContext('2d'), R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const X = x * TILE, Y = y * TILE, k = ground[y][x], r = rand(x + 9, y + 5), is = (a, b, ...n) => { const v = ground[y + b]?.[x + a]; return v === undefined || n.includes(v); }, rim = (c, ...n) => { if (!is(0, -1, ...n)) R(c, X, Y, 16, 1); if (!is(0, 1, ...n)) R(c, X, Y + 15, 16, 1); if (!is(-1, 0, ...n)) R(c, X, Y, 1, 16); if (!is(1, 0, ...n)) R(c, X + 15, Y, 1, 16); };
      if (y > 24) { R('#F3E3B8', X, Y, 16, 16); if (r > .55) R('#DFCB98', X + (r * 97 % 12 | 0), Y + (r * 53 % 12 | 0), 2, 1); }
      else { R('#A8D08D', X, Y, 16, 16); if (r > .6) { const a = X + 3 + (r * 37 % 9 | 0), b = Y + 3 + (r * 71 % 9 | 0); R('#8FBF75', a, b, 1, 3); R('#8FBF75', a + 2, b + 1, 1, 2); R('#8FBF75', a - 2, b + 1, 1, 2); } }
      if (k === 'road') { R('#EBDCB4', X, Y, 16, 16); if (r > .5) R('#DCC998', X + (r * 11 | 0), Y + (r * 53 % 12 | 0), 2, 1); rim('#CDB98A', 'road', 'wood', 'sand'); }
      if (k === 'water') { R('#79B4DC', X, Y, 16, 16); rim('#4F7FA3', 'water', 'wood'); if (!is(0, -1, 'water', 'wood')) R('#D8EEFA', X, Y, 16, 2); }
      if (k === 'wood') { R('#B98552', X, Y, 16, 16); for (let i = 0; i < 16; i += 4) y > 26 ? R('#93643A', X, Y + i, 16, 1) : R('#93643A', X + i, Y, 1, 16); if (!is(0, -1, 'wood') && y < 26) R('#6E4A2C', X, Y, 16, 2); if (!is(0, 1, 'wood')) R('#6E4A2C', X, Y + 14, 16, 2); if (y > 26) { if (!is(-1, 0, 'wood')) R('#6E4A2C', X, Y, 2, 16); if (!is(1, 0, 'wood')) R('#6E4A2C', X + 14, Y, 2, 16); } }
      if (k === 'flower') for (const [a, b, c] of [[3, 3, '#E0703F'], [10, 6, '#fff'], [5, 11, '#F3C04B']]) { R('#5E9B55', X + a, Y + b + 2, 1, 3); R(c, X + a - 1, Y + b, 3, 1); R(c, X + a, Y + b - 1, 1, 3); R('#8A5A2B', X + a, Y + b, 1, 1); }
      if (k === 'tall') for (const [a, b] of [[0, 0], [8, 0], [0, 8], [8, 8]]) { R('#6FAE6A', X + a, Y + b + 3, 8, 5); R('#4C8C55', X + a + 1, Y + b + 1, 1, 6); R('#4C8C55', X + a + 4, Y + b, 1, 7); R('#4C8C55', X + a + 6, Y + b + 2, 1, 5); }
    }
    for (const b of homes) {
      const X = b.x * TILE, Y = b.y * TILE, w = b.w * TILE, dx = X + (b.w >> 1) * TILE, dy = Y + 48, dark = tint(b.roof, .78), light = tint(b.roof, 1.18);
      R('rgb(35 40 46 / .18)', X + 2, Y + 62, w, 4); R(INK, X + 2, Y + 24, w - 4, 40); R(b.hall ? '#E9EDF0' : '#FBF2DC', X + 3, Y + 25, w - 6, 38); R(b.hall ? '#CBD3D9' : '#E7D7B3', X + 3, Y + 57, w - 6, 6);
      if (!b.hall) { R(INK, X + w - 22, Y - 8, 10, 14); R('#B5563A', X + w - 21, Y - 7, 8, 12); }
      R(INK, X + 3, Y + 1, w - 6, 1); R(INK, X + 1, Y + 2, w - 2, 28); R(INK, X, Y + 8, w, 22); R(b.roof, X + 2, Y + 2, w - 4, 7); R(b.roof, X + 1, Y + 8, w - 2, 21); R(light, X + 3, Y + 3, w - 6, 2);
      for (let j = 10; j < 29; j += 6) { R(dark, X + 1, Y + j, w - 2, 1); for (let i = j % 12 ? 6 : 12; i < w - 2; i += 12) R(dark, X + i, Y + j, 1, Math.min(6, 29 - j)); }
      for (let i = 8; i < w - 16; i += 16) { const a = X + i; if (Math.abs(a - 2 - dx) < 16) continue; R(INK, a, Y + 37, 12, 13); R('#9CCBE8', a + 1, Y + 38, 10, 11); R('#D8EEFA', a + 2, Y + 39, 3, 4); R(INK, a + 6, Y + 38, 1, 11); }
      R(INK, dx, dy - 5, 16, 21); R(b.hall ? '#7FA6C4' : '#9A6236', dx + 1, dy - 4, 14, 20); R(b.hall ? '#A9C7DC' : '#B77B49', dx + 3, dy - 2, 10, 8); R('#F3C04B', dx + 11, dy + 8, 2, 2);
      if (b.hall) { R(INK, dx - 2, Y + 8, 20, 18); R('#fff', dx - 1, Y + 9, 18, 16); R('#226192', dx + 2, Y + 12, 4, 11); R('#E0703F', dx + 7, Y + 11, 4, 12); R('#F3C04B', dx + 12, Y + 14, 3, 9); }
    }
    { const X = 28 * 16, Y = 13 * 16; R('rgb(35 40 46 / .18)', X + 2, Y + 45, 62, 4); for (let j = 0; j < 46; j++) { const h = 3 + j * 29 / 46 | 0; R(INK, X + 32 - h, Y + j, h * 2, 1); R(j % 12 < 6 ? '#E0703F' : '#F6C9B3', X + 33 - h, Y + j, h * 2 - 2, 1); if (j > 18) { const d = (j - 18) / 3 | 0; R(INK, X + 32 - d, Y + j, d * 2, 1); } } R(INK, X + 3, Y + 45, 58, 1); }
    { const X = 17 * 16, Y = 25 * 16; R('rgb(35 40 46 / .18)', X + 4, Y + 28, 26, 4); R('#8A5A2B', X + 15, Y + 8, 2, 22); for (let j = 0; j < 14; j++) { const h = Math.round(Math.sqrt(1 - (1 - j / 14) ** 2) * 18); R(INK, X + 16 - h - 1, Y - 4 + j, h * 2 + 2, 1); for (let i = -h; i < h; i++) R(Math.floor((i + 18) / 6) % 2 ? '#fff' : '#E0703F', X + 16 + i, Y - 4 + j, 1, 1); } R(INK, X - 2, Y + 10, 36, 1); }
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const X = x * TILE, Y = y * TILE;
      if (ground[y][x] === 'rock') { R('rgb(35 40 46 / .18)', X + 1, Y + 13, 15, 3); R(INK, X + 2, Y - 4, 12, 18); R(INK, X + 1, Y - 1, 14, 15); R('#A9B4BD', X + 3, Y - 3, 10, 16); R('#A9B4BD', X + 2, Y, 12, 13); R('#CBD3D9', X + 3, Y - 2, 5, 4); R('#8793A0', X + 8, Y + 4, 5, 1); R('#8793A0', X + 3, Y + 9, 7, 1); R('#8793A0', X + 2, Y + 11, 12, 2); }
      if (ground[y][x] !== 'tree') continue;
      R('rgb(35 40 46 / .16)', X + 2, Y + 13, 12, 3); R('#6E4A2C', X + 6, Y + 10, 4, 5);
      R('#2E5F45', X + 3, Y - 6, 10, 18); R('#2E5F45', X + 1, Y - 3, 14, 13); R('#3F7F5A', X + 4, Y - 5, 8, 15); R('#3F7F5A', X + 2, Y - 2, 12, 10); R('#5FA272', X + 4, Y - 3, 5, 3); R('#5FA272', X + 3, Y + 1, 3, 2); R('#2E5F45', X + 9, Y + 4, 3, 2);
    }
    return {cv, ground};
  }

  function clawd(g, x, y, face, leg, blink, lift) {   // 11×8칸 캐릭터. x, y는 발밑 가운데
    const P = (c, i, j, w, h) => { g.fillStyle = c; g.fillRect(x - 11 + i * 2, y - 16 - lift + j * 2, w * 2, h * 2); }, C = '#D97757';
    g.fillStyle = 'rgb(35 40 46 / .25)'; g.fillRect(x - 8, y - 1, 16, 2);
    P(C, 1, 0, 9, 6); P(C, 0, 2, 11, 2);
    [1, 3, 7, 9].forEach((i, n) => P(C, i, 6, 1, leg && n % 2 === leg - 1 ? 1 : 2));
    if (face === 'up') { P('#C4663F', 2, 4, 7, 1); return; }
    const s = {left: -1, right: 1}[face] ?? 0; for (const i of [2, 8]) { const j = Math.min(9, Math.max(1, i + s)); if (blink) { g.fillStyle = INK; g.fillRect(x - 11 + j * 2, y - 11 - lift, 2, 1); } else P(INK, j, 2, 1, 1); }
  }
  function person(g, f, x, y, face, blink, lift, done, sob, active) {   // 16×22픽셀 사람
    const P = (c, i, j, w, h) => { g.fillStyle = c; g.fillRect(x - 8 + i, y - 22 - lift + j, w, h); }, skin = '#F6D3B0', side = face === 'left' ? -1 : face === 'right' ? 1 : 0, back = face === 'up';
    g.fillStyle = 'rgb(35 40 46 / .25)'; g.fillRect(x - 6, y - 1, 12, 2);
    if (f.woman) { P(INK, 0, 5, 16, 11); P(f.hair, 1, 5, 14, 10); }
    P(INK, 2, 0, 12, 13); P(INK, 1, 2, 14, 9); P(f.hair, 3, 1, 10, 11); P(f.hair, 2, 3, 12, 7);
    if (!back) { P(skin, 4 + side, 5, 8, 7); P(f.hair, 4 + side, 4, 8, 2); if (f.woman) { P(f.hair, 3, 5, 1, 7); P(f.hair, 12, 5, 1, 7); } for (const i of [5, 9]) P(INK, i + side, blink ? 9 : 7, 2, blink ? 1 : 3); if (f.tired) for (const i of [5, 9]) P('#B98FA0', i + side, 10, 2, 1); if (f.glasses) { P(INK, 4 + side, 6, 9, 1); for (const i of [4, 9]) { P(INK, i + side, 6, 4, 4); P(f.glasses, i + 1 + side, 7, 2, 2); } if (f.glasses !== INK) for (const i of [5, 9]) P(INK, i + side + (i > 5 ? 1 : 0), 8, 1, 1); } }
    if (f.hat) { P(INK, 0, 3, 16, 3); P(f.hat, 1, 4, 14, 1); P(f.hat, 3, 0, 10, 4); }
    P(INK, 2, 12, 12, 8); P(f.top, 3, 12, 10, 7); if (f.woman && !back) P('#fff', 6 + side, 12, 4, 2); P(skin, 2, 16, 1, 2); P(skin, 13, 16, 1, 2); P(INK, 4, 19, 8, 3); P('#4A5560', 5, 19, 2, 2); P('#4A5560', 9, 19, 2, 2);
    if (sob !== null && !back) { for (const i of [4, 10]) { P('#4FA3DC', i + side, 9, 2, 4); P('#4FA3DC', i + side, 13 + sob % 7, 2, 2); } P(INK, 7 + side, 11, 2, 1); P('#4FA3DC', -1 - sob % 4, 8 + sob % 6, 2, 2); P('#4FA3DC', 15 + sob % 4, 8 + sob % 6, 2, 2); }
    if (f.busy) { const k = performance.now() / 120 | 0; P('#4FA3DC', -2 - k % 3, 2 + k % 4, 2, 3); P('#4FA3DC', 16 + k % 3, 1 + (k + 2) % 4, 2, 3); P('#fff', 13, 13, 6, 7); P('#8A949D', 14, 14, 4, 1); P('#8A949D', 14, 16, 4, 1); }
    if (f.who === '명예교수') { P('#6E4A2C', 14, 8, 1, 10); P('#6E4A2C', 15, 5, 1, 4); P('#6E4A2C', 16, 3, 5, 1); P('#fff', 21, 3, 1, 22); P('#E0703F', 20, 25, 3, 3); }
    if (active) return;
    const c = done ? '#1E7F4F' : INK; P(c, 3, -15, 10, 11); P(c, 2, -14, 12, 9); P(c, 7, -4, 2, 2); P(done ? '#1E7F4F' : '#fff', 3, -14, 10, 9); P(done ? '#1E7F4F' : '#fff', 7, -5, 2, 2);
    if (done) for (const [i, j] of [[4, -10], [5, -9], [6, -8], [7, -9], [8, -10], [9, -11], [10, -12]]) P('#fff', i, j, 2, 2);
    else for (const [i, j, w, h] of f.talk ? [[7, -13, 2, 5], [7, -7, 2, 1]] : [[5, -13, 5, 1], [9, -12, 2, 2], [7, -10, 3, 1], [7, -9, 2, 1], [7, -7, 2, 1]]) P('#C4572B', i, j, w, h);
  }

  function open(title) {
    const box = document.createElement('div'); box.className = 'village'; const world = build(), count = () => `${solved.size} / ${FOLK.length}`;
    box.innerHTML = `<div class="lcd"><canvas width="${VW}" height="${VH}" role="img" aria-label="${title}"></canvas><div class="score" aria-label="만난 사람"><svg viewBox="0 0 14 14"><path d="M5 1h4v3h4v4h-2v5H8v-2H6v2H3V8H1V4h4z"/></svg><b>${count()}</b></div><h3>${title.replace('인문학도를 위한 Claude Code Workbook', '인문학도를 위한\nClaude Code\nWorkbook')}</h3><div class="talk" role="dialog" aria-live="polite" hidden></div></div>`
      + `<div class="pad" role="group" aria-label="방향키">${[['up', '위', '1/2'], ['left', '왼쪽', '2/1'], ['down', '아래', '3/2'], ['right', '오른쪽', '2/3']].map(([d, n, p]) => `<button data-dir="${d}" aria-label="${n}" style="grid-area:${p}"><svg viewBox="0 0 10 10" style="rotate:${{up: 0, right: 90, down: 180, left: 270}[d]}deg"><path d="M4 2h2v1h1v1h1v1h1v2H1V5h1V4h1V3h1z"/></svg></button>`).join('')}<i></i></div>`
      + `<button class="key" aria-label="컨트롤 대화·점프">CTRL</button><button class="alt" aria-label="알트 빠르게 달리기">ALT</button><button class="auto" aria-pressed="false"><i></i>AUTO</button><div class="brand">${title}</div><div class="holes"></div>`;
    const g = box.querySelector('canvas').getContext('2d'), talk = box.querySelector('.talk'), head = box.querySelector('h3'); head.hidden = met;   // 제목은 처음 움직일 때까지만
    const me = {...home, from: null, t: 0, route: [], aim: null, leg: 1, jump: 0}, held = [], folk = FOLK.map((f, i) => ({...f, i, face: 'down', jump: 0})); let last = performance.now(), line = null, cam = {x: 0, y: 0}, party = 0, auto = false, keyDash = false, btnDash = false;
    const isDash = () => keyDash || btnDash;
    const who = (x, y) => folk.find((f) => f.at[0] === x && f.at[1] === y), solid = (x, y) => !WALK.includes(world.ground[y]?.[x]) || !!who(x, y);
    function say(f, text, then, opts, put) {
      held.length = 0; light(); me.route = []; me.aim = null; met = true; if (!party) head.classList.add('gone'); line = {f, text, then, opts, put, pick: 0, at: performance.now()}; talk.hidden = false;
      talk.innerHTML = `<strong>${f.who}</strong><p><span></span><span class="rest"></span></p>${opts ? `<div class="picks">${opts.map((o) => `<button>${o}</button>`).join('')}</div>` : '<i></i>'}`;
      talk.querySelectorAll('button').forEach((b, i) => { b.onclick = (e) => { e.stopPropagation(); setAuto(false); if (!line.done) return next(); line.pick = i; next(); }; b.onpointermove = (e) => { if (!auto && (e.movementX || e.movementY)) choose(i); }; }); type(performance.now()); choose(0);
    }
    const ask = (f, n) => { const [q, a, put, ok] = f.quiz[n], o = a.slice(1), last = n === f.quiz.length - 1; o.splice(put, 0, a[0]); say(f, q, (k) => { if (o[k] !== a[0]) return say(f, NO, () => ask(f, n)); if (last) mark(f); say(f, ok, () => last ? done() : ask(f, n + 1)); }, o, put); };
    const mark = (f) => { if (!solved.has(f.i)) f.jump = 1; solved.add(f.i); box.querySelector('.score b').textContent = count(); }, tell = (f, all, n) => { if (n === all.length - 1) mark(f); say(f, all[n], () => n < all.length - 1 ? tell(f, all, n + 1) : done()); };
    const done = () => { shut(); if (solved.size === FOLK.length && !party) { party = performance.now(); head.textContent = ALL; head.hidden = false; setAuto(false); head.classList.remove('gone'); } };
    const shut = () => { line = null; talk.hidden = true; }, meet = (f) => { f.face = BACK[me.face]; greeted = true; f.talk || solved.has(f.i) ? tell(f, f.talk ?? f.quiz.map((q) => q[3]), 0) : say(f, f.joke, () => ask(f, 0)); };
    function type(now) { const k = still ? 999 : Math.floor((now - line.at) / (line.f.busy ? 11 : 22)), [a, b] = talk.querySelectorAll('span'); a.textContent = line.text.slice(0, k); b.textContent = line.text.slice(k); line.done = k >= line.text.length; if (line.done) line.since ??= now; talk.classList.toggle('done', line.done); }
    const choose = (i) => { if (!line?.opts) return; line.pick = (i + line.opts.length) % line.opts.length; talk.querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k === line.pick)); };
    const next = () => { if (!line) return false; if (line.done) line.then(line.pick); else { line.at = -1e6; type(performance.now()); } return true; };
    function step(dir) {
      const [dx, dy] = DIR[dir], x = me.x + dx, y = me.y + dy, f = who(x, y); me.face = dir;
      if (f) return meet(f); if (solid(x, y)) { me.route = []; return; }
      me.from = [me.x, me.y]; me.x = x; me.y = y; me.t = 0; me.leg = 3 - me.leg; met = true; if (!party) head.classList.add('gone');
    }
    function route(tx, ty) {   // 누른 곳까지 가장 짧은 길. 사람을 누르면 그 앞까지 가서 말을 건다
      const key = (x, y) => x + y * COLS, seen = new Map([[key(me.x, me.y), null]]), q = [[me.x, me.y]];
      for (const [x, y] of q) {
        if (x === tx && y === ty) { const out = []; for (let k = key(x, y); seen.get(k); k = seen.get(k)[0]) out.unshift(seen.get(k)[1]); return out; }
        for (const [d, [a, b]] of Object.entries(DIR)) { const X = x + a, Y = y + b, k = key(X, Y); if (seen.has(k) || solid(X, Y) && !(X === tx && Y === ty && who(X, Y))) continue; seen.set(k, [key(x, y), d]); q.push([X, Y]); }
      }
      return [];
    }
    const setAuto = (on) => { auto = on; box.querySelector('.auto').setAttribute('aria-pressed', on); if (!on) me.route = []; };
    function drive(now) {   // AUTO: 아직 답하지 않은 사람을 차례로 찾아가 정답을 고른다
      if (line) {
        if (!line.done || now - line.since < (line.opts ? 1000 : 700 + line.text.length * 25)) return;
        const aim = line.put; if (line.opts && line.pick !== aim) { choose(line.pick + Math.sign(aim - line.pick)); line.since = now - 450; } else next();
      } else if (!me.from && !me.route.length) { const f = folk.find((f) => !solved.has(f.i)); me.route = f ? route(...f.at) : []; if (!me.route.length) setAuto(false); }
    }
    function frame(now) {
      if (!box.isConnected) { if (game?.box === box) game = null; return; }
      const dt = Math.min(60, now - last); last = now;
      if (line) type(now); if (auto) drive(now);
      if (me.from) { me.t += dt / (isDash() ? STEP / 2.8 : STEP); if (me.t >= 1) { me.from = null; home = {x: me.x, y: me.y, face: me.face}; } }
      if (!me.from && !line) { const d = held.at(-1) ?? me.route.shift(); if (d) step(d); }
      const t = me.from ? me.t : 1, [fx, fy] = me.from ?? [me.x, me.y], px = Math.round((fx + (me.x - fx) * t) * TILE) + 8, py = Math.round((fy + (me.y - fy) * t) * TILE) + 14;
      cam = {x: Math.max(0, Math.min(COLS * TILE - VW, px - VW / 2)), y: Math.max(0, Math.min(ROWS * TILE - VH, py - VH / 2 + (line ? 30 : -8)))}; talk.classList.toggle('high', py - cam.y > 108);
      g.drawImage(world.cv, -cam.x, -cam.y);
      const beat = still ? 0 : now, hopping = (o) => { o.jump = Math.max(0, o.jump - dt / 380); return Math.round(Math.sin(o.jump * Math.PI) * 12); };
      for (let y = Math.max(0, cam.y / 16 | 0); y < Math.min(ROWS, (cam.y + VH) / 16 + 1); y++) for (let x = cam.x / 16 | 0; x < Math.min(COLS, (cam.x + VW) / 16 + 1); x++) if (world.ground[y][x] === 'water' && rand(x, y) > .55) { const s = (beat / 450 + x * 3 + y * 5 | 0) % 8; g.fillStyle = '#B9DDF2'; g.fillRect(x * 16 + s - cam.x + 2, y * 16 + 6 + (x + y) % 3 * 2 - cam.y, 5, 1); }
      { const X = 35 * 16 - cam.x, Y = 16 * 16 - cam.y, s = beat / 160 % 3 | 0, F = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(X + a, Y + b, w, h); }; F('#6E4A2C', 1, 12, 14, 3); F('#4A3426', 3, 10, 10, 3); F('#E0703F', 4, 2 + s, 8, 10 - s); F('#F3C04B', 6, 5 + s, 4, 7 - s); F('#E0703F', 6 + s, -s, 2, 4); }
      const all = [...folk.map((f) => ({y: f.at[1] * 16 + 14, draw: () => { if (party && !f.jump) f.jump = 1; const bob = Math.floor(beat / 520 + f.i * .37) % 2, cry = f.tired && line?.f === f && !solved.has(f.i); person(g, f, f.at[0] * 16 + 8 - cam.x, f.at[1] * 16 + 14 - cam.y, line?.f === f ? f.face : f.busy && !still ? ['left', 'down', 'right', 'down'][(beat / 350 | 0) % 4] : 'down', (beat + f.i * 700) % 3700 < 130, hopping(f) || (cry || f.busy ? (beat / 110 | 0) % 2 : bob), solved.has(f.i), cry ? beat / 90 | 0 : null, line?.f === f); }})),
        {y: py, draw: () => { const run = isDash() && !!me.from, [dx, dy] = DIR[me.face], lift = hopping(me) || (run ? Math.round(Math.sin(me.t * Math.PI) * 4) : 0), leg = run ? (me.t * 4 | 0) % 2 + 1 : me.from && me.t < .6 ? me.leg : 0; if (run) { g.save(); g.globalAlpha = .35; clawd(g, px - cam.x - dx * 6, py - cam.y - dy * 5, me.face, 3 - leg, false, lift); g.restore(); const bx = px - cam.x - dx * 14, by = py - cam.y - dy * 12 - 5; g.fillStyle = '#fff'; for (const [ox, oy, w, h] of dx ? [[-2, -6, 8, 2], [-5, -1, 10, 2], [0, 4, 7, 2]] : [[-7, -2, 2, 8], [0, -5, 2, 9], [6, 0, 2, 7]]) g.fillRect(bx + ox, by + oy, w, h); g.fillStyle = 'rgb(255 255 255 / .9)'; const p = (me.t * 6 | 0) % 2; g.fillRect(px - cam.x - dx * (11 + p * 3) - 2, py - cam.y - dy * (9 + p * 2) - 4, 5, 4); g.fillRect(px - cam.x - dx * (17 - p * 2) - 1, py - cam.y - dy * (14 - p * 2) - 2, 4, 3); } clawd(g, px - cam.x + (run ? dx * 2 : 0), py - cam.y, me.face, leg, beat % 3400 < 130, lift || (!me.from && beat % 1000 < 500 && !still ? 1 : 0)); if (world.ground[me.y][me.x] === 'tall' && !lift) { g.fillStyle = '#4C8C55'; for (let i = -9; i < 9; i += 3) g.fillRect(px + i - cam.x, py - 5 - cam.y + (i & 1), 1, 6); g.fillStyle = '#6FAE6A'; g.fillRect(px - 10 - cam.x, py - 2 - cam.y, 20, 3); } }}];
      for (const o of all.sort((a, b) => a.y - b.y)) o.draw();
      if (party && now - party < 6000 && !still) for (let i = 0; i < 70; i++) { g.fillStyle = ['#E0703F', '#226192', '#F3C04B', '#fff'][i % 4]; g.fillRect(rand(i, 1) * VW + Math.sin(now / 300 + i) * 6 | 0, ((now - party) / (9 + rand(i, 2) * 9) + rand(i, 3) * VH) % (VH + 20) - 10 | 0, 3, 3); }
      if (party && now - party > 4000) head.classList.add('gone');
      requestAnimationFrame(frame);
    }
    talk.onclick = () => { setAuto(false); if (!line?.done || !line.opts) next(); };
    const light = () => { box.querySelectorAll('[data-dir]').forEach((b) => b.classList.toggle('down', held.includes(b.dataset.dir))); box.querySelector('.alt').classList.toggle('down', isDash()); };
    const sprint = (on) => { keyDash = on; light(); };
    const press = (d) => { if (!greeted) return; setAuto(false); if (line) { if (line.done && line.opts) choose(line.pick + (d === 'up' || d === 'left' ? -1 : 1)); return; } me.route = []; if (!held.includes(d)) held.push(d); light(); if (!me.from) step(d); }, lift = (d) => { const i = held.indexOf(d); if (i >= 0) held.splice(i, 1); light(); };
    for (const b of box.querySelectorAll('[data-dir]')) { b.onpointerdown = (e) => { e.preventDefault(); press(b.dataset.dir); b.setPointerCapture(e.pointerId); }; b.onpointerup = b.onpointercancel = () => lift(b.dataset.dir); }
    const act = () => { setAuto(false); if (next()) return; const [dx, dy] = DIR[me.face], f = !me.from && who(me.x + dx, me.y + dy); if (f) meet(f); else me.jump ||= 1; };
    box.querySelector('.key').onclick = act;
    box.querySelector('.alt').onclick = () => { btnDash = !btnDash; light(); };
    box.querySelector('.auto').onclick = () => { if (!auto && solved.size === FOLK.length) { solved.clear(); party = 0; head.classList.add('gone'); box.querySelector('.score b').textContent = count(); } setAuto(!auto); };
    game = {box, press, lift, act, sprint, talking: () => !!line, stop: () => { held.length = 0; keyDash = false; light(); }, look: () => ({cam, x: me.x, y: me.y, route, solved: solved.size, auto})}; requestAnimationFrame(frame);
    if (!greeted) setTimeout(() => { if (box.isConnected && !greeted) meet(folk[0]); }, 1300);   // 교수가 먼저 축하한다
    return box;
  }
  const isAlt = (e) => e.key === 'Alt' || e.code === 'AltLeft' || e.code === 'AltRight';
  addEventListener('keydown', (e) => {
    if (!game?.box.isConnected || e.metaKey || e.target.isContentEditable || e.target.closest?.('#grip,input,textarea')) return;
    if (e.key === 'Control' || e.code === 'ControlLeft' || e.code === 'ControlRight') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) game.act(); return; }
    if (isAlt(e)) { e.preventDefault(); e.stopImmediatePropagation(); game.sprint(true); return; }
    if (e.ctrlKey) return;
    const d = KEY[e.code]; if (d) { e.preventDefault(); e.stopImmediatePropagation(); game.sprint(e.altKey); if (!e.repeat) game.press(d); return; }
    if (e.altKey) return;
    if ([' ', 'Enter'].includes(e.key) && (game.talking() || e.key === ' ' && !e.target.closest('a,button'))) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) game.act(); }
  }, true);
  addEventListener('keyup', (e) => { if (isAlt(e)) game?.sprint(false); if (KEY[e.code]) game?.lift(KEY[e.code]); }, true); addEventListener('blur', () => game?.stop());
  return {open, folk: FOLK, look: () => game?.look()};
})();
