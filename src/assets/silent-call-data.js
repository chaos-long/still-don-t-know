export const silentCallArtwork = {
  school: 'silence-school.webp',
  caller: 'silence-caller.webp',
  hotel: 'silence-hotel.webp',
};

export const silentCallScore = 'silence-score.mp3';
export const silentCallLoss = { student: 10_000_000, parent: 450_000_000 };

export const silentCallHomeMessage = 'Con còn ở trường không? Về tới đầu ngõ nhắn mẹ nhé.';

export const silentCallNotifications = [
  { from: 'Khôi', initial: 'K', text: 'Cậu đi đâu rồi? Tớ vẫn đứng chờ ở cổng.' },
  { from: 'Cô Lan', initial: 'L', text: 'Em về đến nhà chưa? Khi nào rảnh nhắn lại cho cô nhé.' },
  { from: 'Mẹ', initial: 'M', text: 'Mẹ vừa gọi cho con. Bao giờ con về ăn cơm?' },
];

export const silentCallThoughts = [
  'Mình chuyển hết rồi mà. Sao vẫn chưa được về?',
  'Mẹ mà thấy tấm ảnh này… Mẹ sẽ tưởng mình gặp chuyện thật.',
  'Nếu mình gửi đi, liệu họ có để mình yên không?',
];

export const silentCallDistressMessage = 'Mẹ ơi, con đang gặp chuyện. Họ đòi 450 triệu. Con sợ quá.';
export const silentCallMumReplies = [
  { text: 'Con đang ở đâu? Nhắn lại cho mẹ đi.', time: '17:27' },
  { text: 'Cuộc gọi nhỡ từ Mẹ', time: '17:28', missed: true },
  { text: 'Mẹ sẽ lo khoản tiền. Chỉ cần con nhắn lại cho mẹ một tiếng thôi.', time: '17:31' },
];

export const silentCallScenes = [
  { id: 'intro', kind: 'intro', action: 'Bắt đầu câu chuyện' },
  { id: 'school', kind: 'school', music: .58, action: 'Xem điện thoại' },
  { id: 'incoming', kind: 'ring', music: .52, action: 'Nghe máy' },
  {
    id: 'student-1', kind: 'call', music: .65, action: 'Trả lời',
    line: 'A lô, chú bên công an. Chú gọi vì tên cháu xuất hiện trong hồ sơ một vụ án đang điều tra.',
  },
  {
    id: 'student-4', kind: 'reply', music: .65, action: 'Nghe tiếp',
    line: 'Dạ? Chắc nhầm rồi chú. Cháu vừa mới tan học thôi.',
  },
  {
    id: 'student-2', kind: 'call', music: .65, action: 'Trả lời',
    line: 'Chú hiểu cháu đang lo. Nhưng nếu cháu nói mình không liên quan, cháu phải chứng minh được điều đó.',
  },
  {
    id: 'student-asks-mum', kind: 'reply', music: .65, action: 'Nghe câu trả lời',
    line: 'Cháu gọi cho mẹ được không ạ? Mẹ đang đợi cháu về.',
  },
  {
    id: 'student-3', kind: 'call', music: .68, action: 'Một lúc sau',
    line: 'Chuyện này cứ để chú trao đổi riêng với cháu đã. Mẹ cháu chưa biết gì, đúng không?',
  },
  { id: 'hotel', kind: 'hotel', music: .76, action: 'Nghe tiếp cuộc gọi' },
  {
    id: 'hotel-payment', kind: 'call', music: .76, action: 'Mở số dư',
    line: 'Chú gọi khoản này là tiền xác minh. Xong việc, cháu sẽ nhận lại.',
    context: 'Ông ấy giục mình chuyển mười triệu ngay. Mình sợ nếu chậm thì sẽ gặp rắc rối.',
  },
  { id: 'student-transfer', kind: 'bank', music: .78, amount: silentCallLoss.student, holdMs: 3000 },
  { id: 'student-paid', kind: 'bank', music: .78, amount: silentCallLoss.student, paid: true, action: 'Quay lại cuộc gọi' },
  {
    id: 'student-wants-home', kind: 'reply', music: .7, action: 'Nghe câu trả lời',
    line: 'Cháu gửi hết rồi. Giờ cháu về nhà được chưa ạ?',
  },
  {
    id: 'payment-call', kind: 'call', music: .82, action: 'Trả lời',
    line: 'Cháu khoan cất máy. Vẫn còn một việc nữa. Chú cần một tấm ảnh gửi về cho mẹ cháu.',
  },
  {
    id: 'student-questions-photo', kind: 'reply', music: .8, action: 'Nghe câu trả lời',
    line: 'Ảnh gì ạ? Mẹ cháu gọi từ nãy giờ rồi. Cháu không muốn mẹ lo thêm.',
  },
  {
    id: 'photo-pressure', kind: 'call', music: .82, action: 'Đặt điện thoại xuống',
    line: 'Chú biết cháu muốn về. Việc này chưa kết thúc đâu.',
    context: 'Ông ấy muốn mình gửi một tấm ảnh dàn dựng. Mẹ sẽ tưởng mình bị bắt cóc và gửi tiền.',
  },
  { id: 'student-thoughts', kind: 'thoughts', music: .31, action: 'Tiếp tục' },
  { id: 'photo', kind: 'photo', music: .7, action: 'Mở tin nhắn của mẹ' },
  { id: 'student-chat', kind: 'chat', music: .78, action: 'Gửi tin và ảnh' },
  { id: 'parent-chat', kind: 'chat', sent: true, revealReplies: true, music: .84, action: 'Xem giao dịch của mẹ' },
  { id: 'parent-transfer', kind: 'chat', sent: true, music: .85, amount: silentCallLoss.parent, holdMs: 4000 },
  { id: 'parent-paid', kind: 'chat', sent: true, amount: silentCallLoss.parent, paid: true, action: 'Về nhà' },
  { id: 'safe', kind: 'reunion', action: 'Xem lại hai khoản tiền' },
  { id: 'aftermath', kind: 'loss', action: 'Nhìn lại cuộc gọi' },
  { id: 'debrief', kind: 'debrief' },
];

const sceneIds = new Set(silentCallScenes.map(scene => scene.id));
const oldScenes = new Map([
  ['thought-1', 'student-4'],
  ['thought-2', 'hotel'],
  ['student-5', 'hotel'],
  ['transition', 'parent-chat'],
  ['parent-incoming', 'parent-chat'],
  ['parent-1', 'parent-chat'],
  ['parent-2', 'parent-chat'],
  ['parent-thought', 'parent-chat'],
  ['parent-3', 'parent-chat'],
  ['transfer', 'parent-transfer'],
]);

export function silentCallCheckpoint(scene) {
  return sceneIds.has(scene) ? scene : oldScenes.get(scene) ?? null;
}

export const silentCallVoice = scene => 'silence-' + scene.id + '.mp3';

export const silentCallMedia = [
  ...Object.values(silentCallArtwork),
  silentCallScore,
  ...silentCallScenes.filter(scene => scene.kind === 'call').map(silentCallVoice),
];
