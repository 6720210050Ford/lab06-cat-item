const scene = document.querySelector('a-scene');
const message = document.querySelector('#team-message');

const heroes = [
  {
    key: 'nature',
    label: 'Nature Hero',
    target: document.querySelector('#nature-target'),
    model: document.querySelector('#nature-model'),
    status: document.querySelector('#nature-status'),
    basePosition: '0 -0.59 0.18',
    auraColor: '#67d39b',
    sparkColors: ['#ffda63', '#63d8b8', '#f28c45']
  },
  {
    key: 'painter',
    label: 'Little Artist',
    target: document.querySelector('#painter-target'),
    model: document.querySelector('#painter-model'),
    status: document.querySelector('#painter-status'),
    basePosition: '0 -0.59 0.18',
    auraColor: '#ff70c5',
    sparkColors: ['#ff70c5', '#ffd166', '#69d8ff']
  },
  {
    key: 'police',
    label: 'City Hero',
    target: document.querySelector('#police-target'),
    model: document.querySelector('#police-model'),
    status: document.querySelector('#police-status'),
    basePosition: '0 -0.59 0.18',
    auraColor: '#59baff',
    sparkColors: ['#59baff', '#ffd166', '#ff5964']
  }
];

const state = { nature: false, painter: false, police: false };
let currentMode = '';

function createEffects(hero) {
  const aura = document.createElement('a-ring');
  aura.id = `${hero.key}-duo-aura`;
  aura.setAttribute('visible', false);
  aura.setAttribute('position', '0 0 0.06');
  aura.setAttribute('radius-inner', '0.43');
  aura.setAttribute('radius-outer', '0.48');
  aura.setAttribute('material', `shader: flat; color: ${hero.auraColor}; opacity: 1; transparent: true; side: double`);
  aura.setAttribute('animation__pulse', {
    property: 'scale', from: '0.88 0.88 0.88', to: '1.12 1.12 1.12',
    dur: 720, dir: 'alternate', loop: true, easing: 'easeInOutSine'
  });
  hero.target.appendChild(aura);
  hero.aura = aura;

  const rainbowAura = document.createElement('a-entity');
  rainbowAura.id = `${hero.key}-rainbow-aura`;
  rainbowAura.setAttribute('visible', false);
  const rainbowColors = ['#ff4d6d', '#ff8c42', '#ffd166', '#72d572', '#38c8c8', '#4d79ff', '#a66cff'];
  for (let index = 0; index < 14; index += 1) {
    const angle = (index / 14) * Math.PI * 2;
    const bead = document.createElement('a-sphere');
    bead.setAttribute('radius', '0.035');
    bead.setAttribute('position', `${Math.cos(angle) * 0.46} ${Math.sin(angle) * 0.46} 0.07`);
    bead.setAttribute('material', `shader: flat; color: ${rainbowColors[index % rainbowColors.length]}`);
    rainbowAura.appendChild(bead);
  }
  hero.target.appendChild(rainbowAura);
  hero.rainbowAura = rainbowAura;

  const natureLeaves = document.createElement('a-entity');
  natureLeaves.id = `${hero.key}-nature-leaves`;
  natureLeaves.setAttribute('visible', false);
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2;
    const leaf = document.createElement('a-sphere');
    leaf.setAttribute('radius', '0.07');
    leaf.setAttribute('position', `${Math.cos(angle) * 0.53} ${Math.sin(angle) * 0.53} 0.08`);
    leaf.setAttribute('scale', '1 0.45 0.2');
    leaf.setAttribute('rotation', `0 0 ${angle * 57.2958}`);
    leaf.setAttribute('material', `shader: flat; color: ${index % 2 ? '#65c96f' : '#a6e66e'}`);
    natureLeaves.appendChild(leaf);
  }
  natureLeaves.setAttribute('animation__orbit', {
    property: 'rotation', from: '0 0 0', to: '0 0 360',
    dur: 7000, loop: true, easing: 'linear'
  });
  hero.target.appendChild(natureLeaves);
  hero.natureLeaves = natureLeaves;

  const siren = document.createElement('a-entity');
  siren.id = `${hero.key}-police-siren`;
  siren.setAttribute('visible', false);
  [
    { x: -0.13, color: '#367dff', delay: 0 },
    { x: 0.13, color: '#ff3b4e', delay: 180 }
  ].forEach(({ x, color, delay }) => {
    const light = document.createElement('a-sphere');
    light.setAttribute('radius', '0.075');
    light.setAttribute('position', `${x} 1.02 0.08`);
    light.setAttribute('material', `shader: flat; color: ${color}; emissive: ${color}; opacity: 0.25`);
    light.setAttribute('animation__flash', {
      property: 'material.opacity', from: 0.2, to: 1,
      dur: 360, delay, dir: 'alternate', loop: true, easing: 'linear'
    });
    siren.appendChild(light);
  });
  hero.target.appendChild(siren);
  hero.siren = siren;

  const fireworks = document.createElement('a-entity');
  fireworks.id = `${hero.key}-trio-fireworks`;
  fireworks.setAttribute('visible', false);
  const endpoints = [
    [-0.42, 0.82], [-0.28, 1.02], [0, 0.91],
    [0.28, 1.02], [0.42, 0.82], [0, 1.1]
  ];

  endpoints.forEach(([x, y], index) => {
    const spark = document.createElement('a-sphere');
    const color = hero.sparkColors[index % hero.sparkColors.length];
    spark.setAttribute('radius', '0.04');
    spark.setAttribute('position', '0 0.62 0.08');
    spark.setAttribute('material', `shader: flat; color: ${color}`);
    spark.setAttribute('animation__burst', {
      property: 'position',
      from: '0 0.62 0.08',
      to: `${x} ${y} 0.08`,
      dur: 850,
      delay: index * 110,
      dir: 'alternate',
      loop: true,
      easing: 'easeOutCubic'
    });
    spark.setAttribute('animation__twinkle', {
      property: 'scale',
      from: '0.08 0.08 0.08',
      to: '1 1 1',
      dur: 650,
      delay: index * 110,
      dir: 'alternate',
      loop: true,
      easing: 'easeInOutSine'
    });
    fireworks.appendChild(spark);
  });

  hero.target.appendChild(fireworks);
  hero.fireworks = fireworks;
}

function getMode(count) {
  if (count === 3) return 'trio';
  if (count === 2) return 'duo';
  return 'solo';
}

function render() {
  const seenCount = heroes.filter((hero) => state[hero.key]).length;
  const mode = getMode(seenCount);

  heroes.forEach((hero) => {
    const seen = state[hero.key];
    hero.status.textContent = seen ? 'พบแล้ว' : 'ยังไม่พบ';
    hero.aura.setAttribute('visible', seen && hero.key !== 'painter');
    hero.aura.setAttribute('material', 'color', hero.key === 'police' ? '#58aaff' : hero.auraColor);
    hero.rainbowAura.setAttribute('visible', seen && hero.key === 'painter');
    hero.natureLeaves.setAttribute('visible', seen && hero.key === 'nature');
    hero.siren.setAttribute('visible', seen && hero.key === 'police');
    hero.fireworks.setAttribute('visible', mode === 'trio' && seen);
    if (seen && hero.key === 'police') {
      hero.aura.setAttribute('animation__blink', {
        property: 'material.opacity', from: 0.25, to: 1,
        dur: 360, dir: 'alternate', loop: true, easing: 'easeInOutSine'
      });
    } else {
      hero.aura.removeAttribute('animation__blink');
    }

    if (seen && hero.key === 'painter') {
      hero.rainbowAura.setAttribute('animation__spin', {
        property: 'rotation', from: '0 0 0', to: '0 0 360',
        dur: 2800, loop: true, easing: 'linear'
      });
    } else {
      hero.rainbowAura.removeAttribute('animation__spin');
    }
  });

  if (mode !== currentMode) {
    currentMode = mode;
    heroes.forEach((hero) => {
      hero.model.removeAttribute('animation__team');
      if (!state[hero.key] || mode === 'solo') {
        hero.model.setAttribute('position', hero.basePosition);
        return;
      }

      const bounce = mode === 'trio' ? 0.18 : 0.08;
      hero.model.setAttribute('animation__team', {
        property: 'position',
        from: hero.basePosition,
        to: `0 ${parseFloat(hero.basePosition.split(' ')[1]) + bounce} 0.03`,
        dur: mode === 'trio' ? 520 : 820,
        dir: 'alternate',
        loop: true,
        easing: 'easeInOutSine'
      });
    });
  }

  if (seenCount === 3) {
    message.textContent = 'ตรวจพบการ์ดครบ 3 ใบ · พลุฉลองรอบโมเดลแต่ละตัว';
  } else if (seenCount === 2) {
    const activeLabels = heroes.filter((hero) => state[hero.key]).map((hero) => hero.label);
    message.textContent = `${activeLabels.join(' + ')} · เอฟเฟกต์ของแต่ละตัวทำงานแยกกัน`;
  } else if (seenCount === 1) {
    const hero = heroes.find((entry) => state[entry.key]);
    const effects = {
      nature: 'วงใบไม้สีเขียวหมุน',
      painter: 'วงแหวนสีรุ้งหมุน',
      police: 'วงแหวนไซเรนสีน้ำเงิน-แดงกระพริบ'
    };
    message.textContent = `พบ ${hero.label} แล้ว · ${effects[hero.key]}`;
  } else {
    message.textContent = 'แต่ละการ์ดแสดงโมเดลและเอฟเฟกต์ของตัวเอง';
  }
}

heroes.forEach((hero) => {
  createEffects(hero);
  hero.target.addEventListener('targetFound', () => {
    state[hero.key] = true;
    render();
  });
  hero.target.addEventListener('targetLost', () => {
    state[hero.key] = false;
    render();
  });
});

scene.addEventListener('arReady', render);
scene.addEventListener('arError', () => {
  message.textContent = 'เปิด AR ไม่ได้ · ตรวจสิทธิ์กล้องและไฟล์ villager-trio.mind';
});
if (!window.isSecureContext) {
  message.textContent = 'เปิดผ่านลิงก์ HTTPS เพื่อใช้กล้อง';
}
