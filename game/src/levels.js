// Level definitions: every difference is a named variant the scene painter
// can switch on for the right-hand panel, with a fair click target.
export const PANEL_W = 600;
export const PANEL_H = 560;

const D = (id, x, y, r, label) => ({ id, x, y, r, label });

export const LEVELS = [
  {
    name: 'Level 1 · Lantern Harbor at Dusk',
    tagline: 'Seven changes hide in the harbor market. Click either picture!',
    seconds: 180,
    diffs: [
      D('moon', 508, 62, 34, 'The moon changed its face'),
      D('beam', 84, 128, 40, 'The lighthouse beam went dark'),
      D('cat', 300, 176, 30, 'The roof cat slipped away'),
      D('sign', 196, 300, 38, 'The noodle sign flipped'),
      D('sail', 468, 438, 44, 'The big sail lost its stripes'),
      D('lantern', 356, 250, 32, 'One lantern turned teal'),
      D('balloons', 96, 348, 36, 'A balloon escaped the bunch'),
    ],
  },
  {
    name: 'Level 2 · Market Rush Hour',
    tagline: 'Nine subtler changes. The crowd will not wait for you.',
    seconds: 210,
    diffs: [
      D('moon', 508, 62, 34, 'The moon changed its face'),
      D('beam', 84, 128, 40, 'The lighthouse beam went dark'),
      D('cat', 300, 176, 30, 'The roof cat slipped away'),
      D('sign', 196, 300, 38, 'The noodle sign flipped'),
      D('sail', 468, 438, 42, 'The big sail lost its stripe'),
      D('lantern', 356, 250, 30, 'One lantern turned teal'),
      D('balloons', 96, 348, 34, 'A balloon escaped the bunch'),
      D('clock', 540, 210, 30, 'The tower clock jumped an hour'),
      D('umbrella', 500, 330, 34, 'The parasol changed colour'),
    ],
  },
  {
    name: 'Level 3 · The Harbor Master\'s Test',
    tagline: 'Ten changes, some barely a whisper. Masters only.',
    seconds: 240,
    diffs: [
      D('moon', 508, 62, 34, 'The moon changed its face'),
      D('beam', 84, 128, 40, 'The lighthouse beam went dark'),
      D('cat', 300, 176, 30, 'The roof cat slipped away'),
      D('sign', 196, 300, 38, 'The noodle sign flipped'),
      D('sail', 468, 438, 42, 'The big sail lost its stripe'),
      D('lantern', 356, 250, 30, 'One lantern turned teal'),
      D('balloons', 96, 348, 34, 'A balloon escaped the bunch'),
      D('clock', 540, 210, 30, 'The tower clock jumped an hour'),
      D('umbrella', 500, 330, 34, 'The parasol changed colour'),
      D('window', 150, 222, 28, 'One window went dark'),
    ],
  },
];
