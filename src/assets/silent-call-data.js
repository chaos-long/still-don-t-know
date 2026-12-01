export const silentCallArtwork = {
  school: 'silence-school.webp',
  caller: 'silence-caller.webp',
  hotel: 'silence-hotel.webp',
};

export const silentCallScore = 'silence-score.mp3';
export const silentCallLoss = { student: 10_000_000, parent: 450_000_000 };

export const silentCallScenes = [
  { id: 'intro', kind: 'intro', action: 'Bắt đầu câu chuyện' },
  { id: 'school', kind: 'school', music: .58, action: 'Xem điện thoại' },
  { id: 'incoming', kind: 'ring', music: .52, action: 'Nghe máy' },
  {
    id: 'student-1', kind: 'call', music: .65, action: 'Nghe tiếp',
    line: 'A lô, cháu nghe rõ không? Chú bên công an. Có một hồ sơ đang ghi tên cháu.',
  },
  {
    id: 'student-2', kind: 'call', music: .65, action: 'Trả lời',
    line: 'Cháu cứ bình tĩnh. Chú đang xem lại chuyện này. Đừng để người nhà lo vội.',
  },
  {
    id: 'student-4', kind: 'reply', music: .65, action: 'Nghe tiếp',
    line: 'Dạ… cháu có làm gì đâu. Cháu gọi cho mẹ được không?',
  },
  {
    id: 'student-3', kind: 'call', music: .68, action: 'Tiếp tục',
    line: 'Chuyện này chưa xong đâu cháu. Chú vẫn đang chờ.',
  },
  { id: 'hotel', kind: 'hotel', music: .8, action: 'Mở số dư' },
  { id: 'student-transfer', kind: 'bank', music: .78, amount: silentCallLoss.student, holdMs: 3000 },
  { id: 'student-paid', kind: 'bank', music: .78, amount: silentCallLoss.student, paid: true, action: 'Quay lại cuộc gọi' },
  {
    id: 'payment-call', kind: 'call', music: .82, action: 'Tiếp tục',
    line: 'Chú nhận được rồi. Nhưng như vậy chưa đủ đâu.',
  },
  { id: 'photo', kind: 'photo', music: .77, action: 'Chụp ảnh mô phỏng' },
  { id: 'student-chat', kind: 'chat', music: .78, action: 'Gửi tin và ảnh' },
  { id: 'parent-chat', kind: 'chat', role: 'parent', music: .84, action: 'Mở số dư' },
  { id: 'parent-transfer', kind: 'bank', role: 'parent', music: .85, amount: silentCallLoss.parent, holdMs: 4000 },
  { id: 'parent-paid', kind: 'bank', role: 'parent', amount: silentCallLoss.parent, paid: true, action: 'Sau đó' },
  { id: 'safe', kind: 'reunion', role: 'parent', action: 'Xem số tiền đã mất' },
  { id: 'aftermath', kind: 'loss', role: 'parent', action: 'Điều gì vừa xảy ra?' },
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
