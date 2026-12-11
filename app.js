const scene = document.querySelector('a-scene');
const message = document.querySelector('#team-message');

const heroes = [
  {
    key: 'nature',
    label: 'Nature Hero',
    target: document.querySelector('#nature-target'),
    status: document.querySelector('#nature-status'),
    modelSrc: '#nature-glb',
    x: -0.36,
    idleDuration: 2200,
    auraColor: '#67d39b',
    sparkColors: ['#ffda63', '#63d8b8', '#f28c45']
  },
  {
    key: 'painter',
    label: 'Little Artist',
    target: document.querySelector('#painter-target'),
    status: document.querySelector('#painter-status'),
    modelSrc: '#painter-glb',
    x: 0,
    idleDuration: 1900,
    auraColor: '#ff70c5',
    sparkColors: ['#ff70c5', '#ffd166', '#69d8ff']
  },
  {
    key: 'police',
    label: 'City Hero',
    target: document.querySelector('#police-target'),
    status: document.querySelector('#police-status'),
    modelSrc: '#police-glb',
    x: 0.36,
    idleDuration: 2100,
    auraColor: '#59baff',
    sparkColors: ['#59baff', '#ffd166', '#ff5964']
  }
];

const state = { nature: false, painter: false, police: false };
let trioDisplay;
let trioVisuals;

function createEffects(hero) {
  const aura = document.createElement('a-ring');
  aura.id = `${hero.key}-duo-aura`;
  aura.setAttribute('visible', false);
  aura.setAttribute('position', '0 0.58 0.06');
  aura.setAttribute('radius-inner', '0.47');
  aura.setAttribute('radius-outer', '0.55');
  aura.setAttribute('material', `shader: flat; color: ${hero.auraColor}; opacity: 1; transparent: true; side: double`);
  aura.setAttribute('animation__pulse', {
    property: 'scale', from: '0.88 0.88 0.88', to: '1.12 1.12 1.12',
    dur: 720, dir: 'alternate', loop: true, easing: 'easeInOutSine'
  });
  hero.model.appendChild(aura);
  hero.aura = aura;

  const rainbowAura = document.createElement('a-entity');
  rainbowAura.id = `${hero.key}-rainbow-aura`;
  rainbowAura.setAttribute('visible', false);
  const rainbowColors = ['#ff4d6d', '#ff8c42', '#ffd166', '#72d572', '#38c8c8', '#4d79ff', '#a66cff'];
  for (let index = 0; index < 14; index += 1) {
    const angle = (index / 14) * Math.PI * 2;
    const bead = document.createElement('a-sphere');
    bead.setAttribute('radius', '0.035');
    bead.setAttribute('position', `${Math.cos(angle) * 0.54} ${0.58 + Math.sin(angle) * 0.54} 0.07`);
    bead.setAttribute('material', `shader: flat; color: ${rainbowColors[index % rainbowColors.length]}`);
    rainbowAura.appendChild(bead);
  }
  hero.model.appendChild(rainbowAura);
  hero.rainbowAura = rainbowAura;

  const fireworks = document.createElement('a-entity');
  fireworks.id = `${hero.key}-trio-fireworks`;
  fireworks.setAttribute('visible', false);
  const endpoints = [
    [-0.42, 1.15], [-0.28, 1.38], [0, 1.24],
    [0.28, 1.38], [0.42, 1.15], [0, 1.48]
  ];

  endpoints.forEach(([x, y], index) => {
    const spark = document.createElement('a-sphere');
    const color = hero.sparkColors[index % hero.sparkColors.length];
    spark.setAttribute('radius', '0.04');
    spark.setAttribute('position', '0 0.95 0.08');
    spark.setAttribute('material', `shader: flat; color: ${color}`);
    spark.setAttribute('animation__burst', {
      property: 'position',
      from: '0 0.95 0.08',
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

  hero.model.appendChild(fireworks);
  hero.fireworks = fireworks;
}

function createTrio() {
  trioDisplay = document.createElement('a-entity');
  trioDisplay.setAttribute('visible', false);
  heroes[0].target.appendChild(trioDisplay);
  trioVisuals = heroes.map((definition) => {
    const model = document.createElement('a-gltf-model');
    const visual = {
      ...definition,
      model,
      basePosition: `${definition.x} -0.24 0.18`
    };
    model.setAttribute('src', visual.modelSrc);
    model.setAttribute('position', visual.basePosition);
    model.setAttribute('scale', '0.38 0.38 0.38');
    model.setAttribute('animation__idle', {
      property: 'rotation',
      from: '0 -4 0',
      to: '0 4 0',
      dur: visual.idleDuration,
      dir: 'alternate',
      loop: true,
      easing: 'easeInOutSine'
    });
    trioDisplay.appendChild(model);
    createEffects(visual);
    return visual;
  });
}

function getMode(count) {
  if (count === 3) return 'trio';
  if (count === 2) return 'duo';
  return 'solo';
}

function getPairEffect(activeHeroes) {
  const pair = activeHeroes.map((hero) => hero.key).sort().join('+');
  if (pair === 'painter+police') {
    return { type: 'police', color: '#58aaff', message: 'Little Artist + City Hero: วงแหวนไซเรนตำรวจ!' };
  }
  if (pair === 'nature+painter') {
    return { type: 'rainbow', message: 'Nature Hero + Little Artist: วงแหวนสีรุ้ง!' };
  }
  return { type: 'nature', color: '#72d572', message: 'Nature Hero + City Hero: โล่พลังธรรมชาติ!' };
}

function render() {
  const seenCount = heroes.filter((hero) => state[hero.key]).length;
  const mode = getMode(seenCount);
  const activeHeroes = heroes.filter((hero) => state[hero.key]);
  const pairEffect = mode === 'duo' ? getPairEffect(activeHeroes) : null;
  const anchor = activeHeroes[0] || null;

  heroes.forEach((hero) => {
    hero.status.textContent = state[hero.key] ? 'พบแล้ว' : 'ยังไม่พบ';
  });

  if (anchor && trioDisplay.parentElement !== anchor.target) {
    anchor.target.appendChild(trioDisplay);
  }
  trioDisplay.setAttribute('visible', Boolean(anchor));

  trioVisuals.forEach((hero) => {
    const isPairMember = mode === 'duo' && activeHeroes.some((active) => active.key === hero.key);
    const rainbowActive = isPairMember && pairEffect.type === 'rainbow';
    hero.aura.setAttribute('visible', isPairMember && !rainbowActive);
    hero.rainbowAura.setAttribute('visible', rainbowActive);
    hero.fireworks.setAttribute('visible', mode === 'trio');
    hero.aura.setAttribute('material', 'color', isPairMember ? pairEffect.color || hero.auraColor : hero.auraColor);
    if (isPairMember && pairEffect.type === 'police') {
      hero.aura.setAttribute('animation__blink', {
        property: 'material.opacity', from: 0.25, to: 1,
        dur: 360, dir: 'alternate', loop: true, easing: 'easeInOutSine'
      });
    } else {
      hero.aura.removeAttribute('animation__blink');
    }

    if (rainbowActive) {
      hero.rainbowAura.setAttribute('animation__spin', {
        property: 'rotation', from: '0 0 0', to: '0 0 360',
        dur: 2800, loop: true, easing: 'linear'
      });
    } else {
      hero.rainbowAura.removeAttribute('animation__spin');
    }

    hero.model.removeAttribute('animation__team');
    if (mode === 'trio' || isPairMember) {
      const bounce = mode === 'trio' ? 0.14 : 0.07;
      const baseY = parseFloat(hero.basePosition.split(' ')[1]);
      hero.model.setAttribute('animation__team', {
        property: 'position',
        from: hero.basePosition,
        to: `${hero.x} ${baseY + bounce} 0.18`,
        dur: mode === 'trio' ? 520 : 820,
        dir: 'alternate',
        loop: true,
        easing: 'easeInOutSine'
      });
    } else {
      hero.model.setAttribute('position', hero.basePosition);
    }
  });

  if (seenCount === 3) {
    message.textContent = 'ทีมครบ 3! พลุฉลองล้อมฮีโร่ทุกคน';
  } else if (seenCount === 2) {
    message.textContent = pairEffect.message;
  } else if (seenCount === 1) {
    const hero = heroes.find((entry) => state[entry.key]);
    message.textContent = `พบ ${hero.label} แล้ว · แสดงฮีโร่ครบ 3 ตัว · สแกนอีกใบเพื่อเปิดคอมโบ`;
  } else {
    message.textContent = 'สแกนการ์ดใบใดก็ได้เพื่อแสดงฮีโร่ครบ 3 ตัว';
  }
}

createTrio();
heroes.forEach((hero) => {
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
