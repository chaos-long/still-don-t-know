import { silentCallCheckpoint } from './silent-call-data.js';
import { tragedyChapters, tragedyId } from './bi-kich-data.js';

export const call917Game = { id: 'call-917', title: 'Cuộc gọi lúc 9 giờ 17', key: 'game:call-917' };
export const silentCallGame = { id: 'cuoc-goi-im-lang', title: 'Cuộc gọi trong im lặng', key: 'game:cuoc-goi-im-lang' };
export const tragedyGame = { id: tragedyId, title: 'Một cuộc gọi, một bi kịch', key: 'game:' + tragedyId };
const tragedyCheckpoints = new Set(tragedyChapters.map(chapter => chapter.id));

// The progress API also accepts checkpoints from retired exercises.
export const games = [
  tragedyGame,
  silentCallGame,
  call917Game,
  { id: 'delivery-call', title: 'Cuộc gọi lúc 18:42', key: 'game:delivery-call' },
  { id: 'backstage', title: 'Thẻ hậu trường', key: 'game:backstage' },
  { id: 'exercise', title: 'Công An Giả', key: 'exercise:cong-an-gia' },
  { id: 'level2', title: 'Tao đây, Minh đây', key: 'exercise:level2' },
  { id: 'level3', title: 'Góc khuất khung hình', key: 'exercise:level3' },
  { id: 'story', title: 'Trước giờ tổng duyệt', key: 'story:truoc-gio-tong-duyet' },
  { id: 'losemoneylosein4', title: 'Tiền mất tật mang', key: 'story:published-draft-b5aed65c60917fa14cfe59fc' },
];
export const gameById = new Map(games.map(game => [game.id, game]));

const token = value => typeof value === 'string' && /^[a-z0-9][a-z0-9:_-]{0,79}$/i.test(value);
const object = value => value && typeof value === 'object' && !Array.isArray(value);
const integer = (value, max = 1000) => Number.isInteger(value) && value >= 0 && value <= max;
const tokens = (value, limit = 100) => Array.isArray(value) ? value.filter(token).slice(0, limit) : [];
const picks = (value, allowed) => allowed.includes(value) ? value : null;
const flags = (state, names) => Object.fromEntries(names.split(' ').map(name => [name, state[name] === true]));
const numbers = value => object(value) ? Object.fromEntries(Object.entries(value)
  .filter(([key, number]) => token(key) && integer(number, 1_000_000)).slice(0, 25)) : {};

const screens = {
  level2: 'lock chat group contacts call chat-call vy wallet confirm history support after-transfer decline result',
  level3: 'lock chat-scammer chat-khanh profile frame-inspector contacts call-khanh call-lan scammer-call wallet confirm history evidence report blocked result',
  'call-917': 'intro brief call bank transfer authority form sent reflect confirm result debrief advice',
  'delivery-call': 'call pressure request verify receipt safe dismissed loss',
  backstage: 'call request reflect confirm result',
};
const endings = { [tragedyId]: ['debrief'], 'call-917': ['advice'], 'cuoc-goi-im-lang': ['debrief'], 'delivery-call': ['safe', 'dismissed', 'loss'], backstage: ['result'] };

// Older story saves stored the displayed text for a predefined choice. Its signature
// lets the player restore that choice from the scenario without uploading the text.
export function choiceSignature(text) {
  let hash = 2166136261;
  for (const character of text) hash = Math.imul(hash ^ character.codePointAt(0), 16777619);
  return hash >>> 0;
}

function storyCheckpoint(state) {
  if (state.version !== 1 || !integer(state.sectionIndex) || !integer(state.eventIndex) ||
      !token(state.activeChat) || !object(state.history) ||
      !['playing', 'waiting', 'choice', 'ready', 'switch', 'finished'].includes(state.phase)) return null;
  const history = Object.fromEntries(Object.entries(state.history).filter(([key, list]) => token(key) && Array.isArray(list))
    .slice(0, 16).map(([key, list]) => [key, list.filter(item => token(item?.id)).slice(0, 150).map(item => {
      const entry = { id: item.id };
      if (token(item.option)) entry.option = item.option;
      else if (integer(item.signature, 0xffffffff)) entry.signature = item.signature;
      else if (item.type === 'message' && typeof item.text === 'string' && item.text.length <= 1024) {
        entry.signature = choiceSignature(item.text);
      }
      return entry;
    })]));
  if (!Object.hasOwn(history, state.activeChat)) return null;
  return {
    version: 1, revision: token(state.revision) ? state.revision : null,
    sectionIndex: state.sectionIndex, eventIndex: state.eventIndex, phase: state.phase,
    activeChat: state.activeChat, view: state.view === 'list' ? 'list' : 'chat',
    unlocked: tokens(state.unlocked, 16), history, read: numbers(state.read), scroll: numbers(state.scroll),
    completed: tokens(state.completed), ending: token(state.ending) ? state.ending : null,
    visit: integer(state.visit) ? state.visit : 0,
  };
}

export function normalizeProgress(gameId, state) {
  if (gameId === 'exercise') return picks(state, ['active', 'completed']);
  if (!gameById.has(gameId) || !object(state)) return null;
  if (gameId === tragedyId) return tragedyCheckpoints.has(state.scene) ? { scene: state.scene } : null;
  if (gameId === silentCallGame.id) {
    const scene = silentCallCheckpoint(state.scene);
    return scene ? { scene } : null;
  }
  if (gameId === 'story' || gameId === 'losemoneylosein4') return storyCheckpoint(state);
  if (endings[gameId]) {
    if (!screens[gameId].split(' ').includes(state.scene)) return null;
    return gameId === 'delivery-call' ? { scene: state.scene } :
      { scene: state.scene, ...flags(state, 'answered verified shared') };
  }
  if (!screens[gameId].split(' ').includes(state.screen) || !['active', 'completed'].includes(state.status)) return null;
  const common = {
    status: state.status, screen: state.screen, hint: integer(state.hint, 2) ? state.hint : 0,
    delivered: tokens(state.delivered, 120),
  };
  if (gameId === 'level2') {
    const result = picks(state.result, ['minh', 'vy', 'decline', 'transfer']);
    if (state.status === 'completed' && !result) return null;
    const chatEvents = tokens(state.chatEvents).filter(item => ['song', 'quote', 'transfer', 'decline'].includes(item));
    if (!Array.isArray(state.chatEvents) || !Array.isArray(state.delivered)) {
      common.delivered = state.screen === 'lock' ? [] : ['minh-request', 'minh-wallet'];
      if (state.askedSong) { chatEvents.push('song'); common.delivered.push('song-question', 'song-answer'); }
      if (state.askedQuote) { chatEvents.push('quote'); common.delivered.push('quote-question', 'quote-answer'); }
      if (state.transferred) { chatEvents.push('transfer'); common.delivered.push('transfer-vy', 'transfer-minh'); }
    }
    return {
      ...common, result, receiver: picks(state.receiver, ['self', 'friend']), chatEvents,
      ...flags(state, 'transferred blocked viewedReceipt askedQuote viewedQuote askedSong viewedHistory verifiedMinh talkedVy groupWarned teacherWarned warnedAfterTransfer vyAfterTransfer teacherAfterTransfer supportSent'),
    };
  }
  const result = picks(state.result, ['paid', 'safe']);
  if (state.status === 'completed' && !result) return null;
  return {
    ...common, result, chatEvents: tokens(state.chatEvents), balance: state.has_paid_scammer ? 0 : 1500000,
    ...flags(state, 'has_inspected_frame has_checked_old_story has_locked_privacy privacy_friend_locked privacy_story_locked has_saved_evidence has_reported_scammer has_talked_to_khanh has_called_support has_paid_scammer is_blocked asked_discount delayed_scammer'),
  };
}

export function progressStatus(gameId, state) {
  if (!state) return null;
  if (gameId === 'exercise') return state;
  if (endings[gameId]) return endings[gameId].includes(state.scene) ? 'completed' : 'active';
  return state.status || (state.ending ? 'completed' : 'active');
}
