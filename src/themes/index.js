import daisy from './daisy/index.js';

function picture(label, colors) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = colors ? 512 : 144;
  const context = canvas.getContext('2d');
  if (colors) {
    const gradient = context.createLinearGradient(0, 0, 512, 512);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(1, colors[1]);
    context.fillStyle = gradient;
    context.fillRect(0, 0, 512, 512);
    context.fillStyle = '#ffffff20';
    for (let y = 16; y < 512; y += 32) context.fillRect(0, y, 512, 2);
    context.globalAlpha = .2;
  }
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = colors ? 'bold 130px system-ui' : 'bold 92px system-ui';
  context.fillStyle = '#fff';
  context.fillText(label, canvas.width / 2, canvas.height / 2, canvas.width - 8);
  return canvas.toDataURL();
}

export const skins = {
  daisy: { name: 'Daisy Pop', icon: '🐶', power: 'Zoomies' },
  band: { name: 'Marching Band Director Pop', icon: '🥁', power: 'Finale',
    backdrop: ['#762860', '#21153d'], motif: '♫',
    items: [['student', '🙄'], ['parent', '😤'], ['drum', '🥁'], ['trumpet', '🎺'], ['sheet', '🎼'], ['whistle', '📣']],
    lines: ['From the top. Again.', 'Someone missed rehearsal.', 'Please read the band email.'] },
  ra: { name: 'Ohio State RA Pop', icon: '🌰', power: 'Room Check',
    backdrop: ['#a62838', '#340e19'], motif: 'O',
    items: [['freshman', '🙃'], ['door', '🚪'], ['buckeye', '🌰'], ['pizza', '🍕'], ['football', '🏈'], ['crossed-m', '❌M']],
    lines: ['Quiet hours started an hour ago.', 'Who propped the door open?', 'That M had to go.'] }
};

export function makeTheme(id) {
  const skin = skins[id];
  if (id === 'daisy') return daisy;
  const mascot = picture(skin.icon);
  return {
    ...skin,
    background: picture(skin.motif, skin.backdrop),
    mascot, peek: mascot, resting: mascot,
    items: skin.items.map(([id, icon]) => ({
      id, asset: picture(icon), weight: 10, radius: 30, color: 0xffda8c, sound: 'pop'
    })),
    special: { name: skin.power.toUpperCase() + '!', every: 50, sound: 'clink' }
  };
}
