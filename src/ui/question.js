import { $, set } from './dom.js';
import { clock } from '../domain/time.js';
import { build, natalTopic } from '../domain/prompt.js';
import { god } from '../domain/ganji.js';
import { commandSummary } from '../domain/month-command.js';
export function question({ birth, now, analysis, cycles, structure, profile, options, date, command }) {
  const extra = [];
  const natalOnly = $('topic').value === natalTopic;
  $('natalNotice').hidden = !natalOnly;
  for (const id of ['include', 'withLuck', 'withStructure']) $(id).closest('label').hidden = natalOnly;
  $('question').placeholder = natalOnly
    ? '예) 어떤 상황에서 두 십성의 역할이 충돌할 수 있나요?'
    : '예) 이 날의 일진과 내 일간은 어떻게 연결되나요?';
  if (!profile.time && options.length > 1)
    extra.push('출생 시각에 따라 원국이 달라지는 날입니다. 선택한 구간에 한해 설명해 주세요.');
  if (birth.nearBoundary || (!natalOnly && now.nearBoundary))
    extra.push('기둥이 바뀌는 경계 부근입니다. 계산 오차로 결과가 달라질 수 있습니다.');
  $('withLuck').disabled = !cycles.length;
  if (!natalOnly && $('withLuck').checked)
    for (const c of cycles)
      extra.push(c.direction + ' 가정 · 비교 시점 대운 ' + (c.current?.pillar || '시작 전'));
  if (natalOnly || $('withStructure').checked) {
    extra.push(
      commandSummary(command, !profile.time) +
        ' · 월률분야 ' +
        command.phases.map((p) => p.weight).join('·') +
        ' 비율을 절입 간격에 적용한 참고값입니다.',
    );
    if (command.nearBoundary) extra.push('사령 경계 부근입니다. 사령을 확정하지 마세요.');
    for (const [name, v] of [
      ['신강약', structure.strength],
      ['격국', structure.pattern],
      ['용신', structure.useful],
    ])
      extra.push(name + ' · ' + v.label + ' / ' + v.reason);
    extra.push('원국 관계 · ' + (structure.relations.join(', ') || '해당 없음'));
    if (natalOnly) {
      const pillars = analysis.pillars;
      extra.push(
        '지지 십성(정기 기준) · ' +
          pillars
            .map(
              (p, i) => '연월일시'[i] + '지 ' + p.branch + ' ' + god(pillars[2].stem, p.hidden.at(-1)),
            )
            .join(', '),
      );
      extra.push('통근 · ' + (structure.roots.join(', ') || '확인한 범위에 없음'));
      extra.push('투간(일간 제외) · ' + (structure.exposed.join(', ') || '확인한 범위에 없음'));
    }
  }
  $('topic').options[0].textContent = date === clock().slice(0, 10) ? '오늘의 흐름' : '비교일의 흐름';
  const raw = build({
    birth,
    now,
    analysis,
    extra,
    topic: $('topic').value,
    question: $('question').value,
    detail: $('depth').value,
    includeTime: $('include').checked,
    solar: profile.solar,
  });
  if ($('preview').defaultValue !== raw) {
    $('preview').defaultValue = raw;
    $('preview').value = raw;
  }
  updateSize();
  set('copied', '');
}
function updateSize() {
  const text = $('preview').value;
  set('size', text.length + '자');
  $('copy').disabled = $('download').disabled = !text.trim();
  set('copied', '');
}
export function bindQuestion(get) {
  $('preview').oninput = updateSize;
  $('resetPrompt').onclick = () => {
    $('preview').value = $('preview').defaultValue;
    updateSize();
  };
  $('question').oninput = () => question(get());
  for (const id of ['topic', 'include', 'depth', 'withLuck', 'withStructure'])
    $(id).onchange = () => question(get());
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('preview').value);
      set('copied', '질문을 복사했습니다.');
    } catch {
      $('preview').focus();
      $('preview').select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch {}
      set('copied', ok ? '질문을 복사했습니다.' : '선택된 내용을 Ctrl+C 또는 복사 메뉴로 복사하세요.');
    }
  };
  $('download').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(
      new Blob([String.fromCharCode(0xfeff), $('preview').value], { type: 'text/plain;charset=utf-8' }),
    );
    a.download = 'sajumap-question.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
}
