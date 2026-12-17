(() => {
  const LABELS = {
    it: { start: "Inizio", move: "Movimento", play: "Riproduci", pause: "Pausa", repeat: "Ripeti", restart: "Ricomincia", missing: "Dimostrazione animata non ancora disponibile." },
    en: { start: "Start", move: "Movement", play: "Play", pause: "Pause", repeat: "Repeat", restart: "Restart", missing: "Animated demonstration not available yet." },
    es: { start: "Inicio", move: "Movimiento", play: "Reproducir", pause: "Pausa", repeat: "Repetir", restart: "Reiniciar", missing: "La demostración animada aún no está disponible." },
    fr: { start: "Départ", move: "Mouvement", play: "Lire", pause: "Pause", repeat: "Répéter", restart: "Recommencer", missing: "Démonstration animée pas encore disponible." },
    de: { start: "Start", move: "Bewegung", play: "Abspielen", pause: "Pause", repeat: "Wiederholen", restart: "Neustart", missing: "Animierte Demonstration noch nicht verfügbar." }
  };

  const STANDING = {
    head: [124, 40], shoulder: [124, 63], elbow: [104, 78], hand: [102, 98],
    hip: [124, 104], knee: [118, 135], foot: [116, 164]
  };

  const MOVES = {
    "incline-push-up": ["push", "Incline push-up"],
    "push-up": ["push", "Push-up"],
    "dumbbell-floor-press": ["floor-press", "Dumbbell floor press"],
    "bench-press": ["bench-press", "Bench press"],
    "band-chest-press": ["band-press", "Band chest press"],
    "pike-push-up": ["pike", "Pike push-up"],
    "shoulder-press": ["press", "Dumbbell shoulder press"],
    "lateral-raise": ["raise", "Dumbbell lateral raise"],
    "pull-up": ["pull-up", "Pull-up"],
    "dumbbell-row": ["row", "Dumbbell row"],
    "band-row": ["band-row", "Band row"],
    "lat-pulldown": ["pulldown", "Lat pulldown"],
    "bird-dog": ["bird-dog", "Bird dog"],
    "bicep-curl": ["curl", "Dumbbell curl"],
    "band-face-pull": ["face-pull", "Band face pull"],
    "squat": ["squat", "Bodyweight squat"],
    "goblet-squat": ["goblet-squat", "Goblet squat"],
    "leg-press": ["leg-press", "Leg press"],
    "reverse-lunge": ["lunge", "Reverse lunge"],
    "glute-bridge": ["bridge", "Glute bridge"],
    "romanian-deadlift": ["hinge", "Dumbbell Romanian deadlift"],
    "calf-raise": ["calf-raise", "Calf raise"],
    "dead-bug": ["dead-bug", "Dead bug"],
    "plank": ["plank", "Plank"],
    "side-plank": ["side-plank", "Side plank"],
    "wall-sit": ["wall-sit", "Wall sit"],
    "band-leg-curl": ["leg-curl", "Band leg curl"],
    "leg-extension": ["leg-extension", "Leg extension"],
    "cat-cow": ["cat-cow", "Cat-cow"],
    "worlds-greatest-stretch": ["world-stretch", "World's greatest stretch"],
    "hip-switch": ["hip-switch", "90/90 hip switch"],
    "thoracic-rotation": ["thoracic-rotation", "Thoracic rotation"],
    "wall-slide": ["wall-slide", "Shoulder wall slide"]
  };

  function getPoses(mode) {
    const poses = {
      push: [
        { head: [264, 63], shoulder: [221, 74], elbow: [202, 91], hand: [187, 101], hip: [148, 83], knee: [93, 93], foot: [47, 101] },
        { head: [260, 81], shoulder: [218, 91], elbow: [203, 116], hand: [188, 120], hip: [147, 100], knee: [93, 105], foot: [47, 107] }
      ],
      squat: [STANDING, { head: [137, 51], shoulder: [137, 74], elbow: [116, 86], hand: [113, 104], hip: [143, 111], knee: [166, 139], foot: [142, 164] }],
      "goblet-squat": [STANDING, { head: [137, 51], shoulder: [137, 74], elbow: [120, 83], hand: [137, 93], hip: [143, 111], knee: [166, 139], foot: [142, 164] }],
      "pull-up": [
        { head: [154, 52], shoulder: [154, 74], elbow: [136, 49], hand: [132, 32], hip: [154, 112], knee: [168, 139], foot: [165, 163] },
        { head: [154, 53], shoulder: [154, 76], elbow: [137, 70], hand: [132, 42], hip: [154, 102], knee: [166, 130], foot: [164, 154] }
      ],
      plank: [
        { head: [264, 66], shoulder: [224, 77], elbow: [208, 93], hand: [188, 99], hip: [150, 84], knee: [92, 94], foot: [48, 101] },
        { head: [264, 66], shoulder: [224, 77], elbow: [208, 93], hand: [188, 99], hip: [150, 84], knee: [92, 94], foot: [48, 101] }
      ],
      curl: [
        STANDING,
        { ...STANDING, elbow: [105, 78], hand: [118, 59] }
      ],
      "floor-press": [
        { head: [53, 123], shoulder: [84, 121], elbow: [107, 138], hand: [131, 142], hip: [151, 129], knee: [193, 110], foot: [226, 128] },
        { head: [53, 123], shoulder: [84, 121], elbow: [106, 105], hand: [129, 91], hip: [151, 129], knee: [193, 110], foot: [226, 128] }
      ],
      "bench-press": [
        { head: [52, 126], shoulder: [82, 123], elbow: [110, 142], hand: [140, 143], hip: [151, 129], knee: [190, 108], foot: [224, 128] },
        { head: [52, 126], shoulder: [82, 123], elbow: [111, 101], hand: [141, 82], hip: [151, 129], knee: [190, 108], foot: [224, 128] }
      ],
      "band-press": [
        { ...STANDING, elbow: [105, 80], hand: [92, 94] },
        { ...STANDING, elbow: [82, 78], hand: [48, 72] }
      ],
      pike: [
        { head: [226, 111], shoulder: [202, 92], elbow: [190, 106], hand: [174, 123], hip: [151, 57], knee: [99, 83], foot: [66, 104] },
        { head: [218, 134], shoulder: [198, 111], elbow: [186, 128], hand: [174, 137], hip: [151, 57], knee: [99, 83], foot: [66, 104] }
      ],
      press: [
        { ...STANDING, elbow: [105, 78], hand: [102, 98] },
        { ...STANDING, elbow: [103, 55], hand: [104, 31] }
      ],
      raise: [
        { ...STANDING, elbow: [104, 78], hand: [102, 98] },
        { ...STANDING, elbow: [90, 58], hand: [73, 51] }
      ],
      "pull-up-row": [
        { ...STANDING, hip: [124, 104], elbow: [105, 78], hand: [90, 73] },
        { ...STANDING, hip: [124, 104], elbow: [112, 80], hand: [124, 86] }
      ],
      row: [
        { ...STANDING, shoulder: [130, 67], hip: [130, 105], elbow: [105, 81], hand: [91, 87] },
        { ...STANDING, shoulder: [130, 67], hip: [130, 105], elbow: [119, 87], hand: [132, 94] }
      ],
      "band-row": [
        { ...STANDING, elbow: [105, 78], hand: [88, 85] },
        { ...STANDING, elbow: [116, 78], hand: [133, 87] }
      ],
      "face-pull": [
        { ...STANDING, elbow: [105, 78], hand: [88, 85] },
        { ...STANDING, elbow: [104, 61], hand: [123, 55] }
      ],
      "pulldown": [
        { ...STANDING, elbow: [103, 54], hand: [101, 34] },
        { ...STANDING, elbow: [106, 73], hand: [121, 84] }
      ],
      "bird-dog": [
        { head: [245, 76], shoulder: [211, 85], elbow: [207, 104], hand: [195, 115], hip: [140, 93], knee: [111, 114], foot: [96, 126] },
        { head: [245, 76], shoulder: [211, 85], elbow: [233, 74], hand: [258, 69], hip: [140, 93], knee: [111, 114], foot: [66, 89] }
      ],
      bridge: [
        { head: [54, 118], shoulder: [81, 119], elbow: [81, 143], hand: [82, 158], hip: [128, 139], knee: [176, 113], foot: [217, 130] },
        { head: [54, 118], shoulder: [81, 119], elbow: [81, 143], hand: [82, 158], hip: [137, 93], knee: [176, 113], foot: [217, 130] }
      ],
      "calf-raise": [
        STANDING,
        { ...STANDING, foot: [116, 154], knee: [118, 130], hip: [124, 99], shoulder: [124, 58], head: [124, 35] }
      ],
      "dead-bug": [
        { head: [49, 117], shoulder: [77, 117], elbow: [91, 101], hand: [104, 91], hip: [130, 123], knee: [158, 109], foot: [177, 91] },
        { head: [49, 117], shoulder: [77, 117], elbow: [94, 135], hand: [107, 150], hip: [130, 123], knee: [173, 131], foot: [198, 151] }
      ],
      "side-plank": [
        { head: [248, 75], shoulder: [215, 83], elbow: [200, 105], hand: [184, 114], hip: [144, 99], knee: [97, 112], foot: [59, 122] },
        { head: [248, 75], shoulder: [215, 83], elbow: [200, 105], hand: [184, 114], hip: [144, 99], knee: [97, 112], foot: [59, 122] }
      ],
      "wall-sit": [
        { head: [132, 46], shoulder: [132, 67], elbow: [111, 80], hand: [107, 98], hip: [132, 103], knee: [161, 130], foot: [140, 164] },
        { head: [132, 70], shoulder: [132, 90], elbow: [112, 101], hand: [107, 117], hip: [132, 124], knee: [165, 133], foot: [140, 164] }
      ],
      "leg-curl": [
        { head: [50, 121], shoulder: [83, 121], elbow: [83, 143], hand: [82, 158], hip: [131, 130], knee: [180, 129], foot: [222, 130] },
        { head: [50, 121], shoulder: [83, 121], elbow: [83, 143], hand: [82, 158], hip: [131, 130], knee: [180, 129], foot: [180, 103] }
      ],
      "leg-extension": [
        { head: [77, 55], shoulder: [103, 77], elbow: [91, 99], hand: [90, 114], hip: [131, 106], knee: [164, 128], foot: [177, 150] },
        { head: [77, 55], shoulder: [103, 77], elbow: [91, 99], hand: [90, 114], hip: [131, 106], knee: [164, 126], foot: [205, 126] }
      ],
      "leg-press": [
        { head: [63, 117], shoulder: [92, 119], elbow: [91, 143], hand: [89, 160], hip: [130, 130], knee: [166, 112], foot: [198, 104] },
        { head: [63, 117], shoulder: [92, 119], elbow: [91, 143], hand: [89, 160], hip: [130, 130], knee: [178, 104], foot: [224, 83] }
      ],
      lunge: [
        STANDING,
        { head: [124, 44], shoulder: [124, 67], elbow: [103, 80], hand: [101, 99], hip: [124, 104], knee: [158, 135], foot: [169, 164] }
      ],
      hinge: [
        STANDING,
        { head: [177, 73], shoulder: [155, 88], elbow: [139, 103], hand: [127, 123], hip: [124, 104], knee: [125, 137], foot: [121, 164] }
      ],
      "cat-cow": [
        { head: [240, 88], shoulder: [211, 88], elbow: [205, 109], hand: [195, 120], hip: [137, 90], knee: [100, 112], foot: [82, 127] },
        { head: [240, 79], shoulder: [211, 90], elbow: [205, 109], hand: [195, 120], hip: [137, 94], knee: [100, 112], foot: [82, 127] }
      ],
      "hip-switch": [
        { head: [124, 52], shoulder: [124, 73], elbow: [108, 91], hand: [93, 113], hip: [124, 116], knee: [158, 133], foot: [184, 145] },
        { head: [124, 52], shoulder: [124, 73], elbow: [108, 91], hand: [93, 113], hip: [124, 116], knee: [88, 137], foot: [64, 148] }
      ],
      "world-stretch": [
        { head: [124, 40], shoulder: [124, 63], elbow: [104, 78], hand: [102, 98], hip: [124, 104], knee: [118, 135], foot: [116, 164] },
        { head: [151, 44], shoulder: [138, 64], elbow: [136, 43], hand: [141, 23], hip: [124, 105], knee: [158, 137], foot: [169, 164] }
      ],
      "thoracic-rotation": [
        { head: [238, 80], shoulder: [211, 86], elbow: [202, 105], hand: [194, 118], hip: [143, 94], knee: [106, 112], foot: [86, 126] },
        { head: [241, 67], shoulder: [211, 85], elbow: [225, 59], hand: [245, 42], hip: [143, 94], knee: [106, 112], foot: [86, 126] }
      ],
      "wall-slide": [
        { ...STANDING, elbow: [104, 77], hand: [102, 99] },
        { ...STANDING, elbow: [105, 47], hand: [107, 25] }
      ]
    };
    return poses[mode] || [STANDING, STANDING];
  }

  function drawPose(pose, className) {
    const points = {
      ...pose,
      oppositeElbow: [pose.elbow[0] + 8, pose.elbow[1] + 6],
      oppositeHand: [pose.hand[0] + 8, pose.hand[1] + 7],
      oppositeKnee: [pose.knee[0] + 9, pose.knee[1] + 6],
      oppositeFoot: [pose.foot[0] + 9, pose.foot[1] + 5]
    };
    const line = (from, to, cls = "") => {
      const attrs = `data-from="${from}" data-to="${to}" x1="${points[from][0]}" y1="${points[from][1]}" x2="${points[to][0]}" y2="${points[to][1]}"`;
      return `<line class="demo-limb ${cls}" ${attrs}/><line class="demo-muscle ${cls}" ${attrs}/>`;
    };
    return `<g class="demo-pose ${className}">
      <ellipse class="demo-body-shadow" cx="${points.hip[0]}" cy="${points.hip[1]}" rx="17" ry="10"/>
      <circle class="demo-head" data-pose-point="head" cx="${points.head[0]}" cy="${points.head[1]}" r="11"/>
      ${line("head", "shoulder", "demo-neck")}
      ${line("shoulder", "hip", "demo-torso")}
      ${line("shoulder", "elbow", "demo-arm")}${line("elbow", "hand", "demo-forearm")}
      ${line("shoulder", "oppositeElbow", "demo-arm demo-far-limb")}${line("oppositeElbow", "oppositeHand", "demo-forearm demo-far-limb")}
      ${line("hip", "knee", "demo-thigh")}${line("knee", "foot", "demo-calf")}
      ${line("hip", "oppositeKnee", "demo-thigh demo-far-limb")}${line("oppositeKnee", "oppositeFoot", "demo-calf demo-far-limb")}
      <circle class="demo-joint" data-pose-point="hip" cx="${points.hip[0]}" cy="${points.hip[1]}" r="5"/>
    </g>`;
  }

  function render(exercise, language = "it") {
    const labels = LABELS[language] || LABELS.it;
    const move = MOVES[exercise.demoId];
    if (!move) {
      return `<div class="exercise-demo demo-missing" role="status">${labels.missing}</div>`;
    }
    const [mode, exactName] = move;
    const [start, finish] = getPoses(mode);
    const equipment = exercise.equipment || [];
    const bar = mode === "pull-up"
      ? '<line class="demo-equipment" x1="120" y1="27" x2="188" y2="27"/>'
      : ["bench-press", "floor-press", "pulldown"].includes(mode)
        ? '<line class="demo-equipment" x1="91" y1="76" x2="183" y2="76"/><line class="demo-equipment" x1="98" y1="73" x2="98" y2="82"/><line class="demo-equipment" x1="176" y1="73" x2="176" y2="82"/>'
        : "";
    const bench = ["bench-press", "floor-press"].includes(mode)
      ? '<path class="demo-bench" d="M75 132 H177 M88 132 V151 M166 132 V151"/>'
      : "";
    const band = ["band-press", "band-row", "face-pull", "leg-curl"].includes(mode)
      ? '<path class="demo-band" d="M270 65 Q230 83 185 82"/>'
      : "";
    const wall = mode === "wall-slide" ? '<line class="demo-bench" x1="152" y1="18" x2="152" y2="166"/>' : "";
    const weights = equipment.includes("Dumbbells")
      ? '<g class="demo-weight" data-demo-weight><circle cx="0" cy="0" r="7"/><path d="M-12 0 H12 M-8 -7 V7 M8 -7 V7"/></g>'
      : "";
    const supports = mode === "push" || mode === "plank" || mode === "side-plank" ? '<line class="demo-floor" x1="36" y1="116" x2="281" y2="116"/>' : '<line class="demo-floor" x1="34" y1="166" x2="286" y2="166"/>';
    return `<section class="exercise-demo" data-exercise-demo data-exercise-name="${escapeAttr(exactName)}" data-pose-start="${escapeAttr(JSON.stringify(start))}" data-pose-end="${escapeAttr(JSON.stringify(finish))}">
      <svg class="exercise-demo-svg" viewBox="0 0 320 180" role="img" aria-label="${escapeAttr(`${exactName}: ${labels.start} to ${labels.move}`)}">
        ${supports}${bench}${bar}${band}${wall}${weights}
        <path class="demo-arrow" d="M35 42 C55 25 76 25 94 42 M90 36 L96 44 L86 44"/>
        ${drawPose(start, "pose-start")}
        <text class="demo-stage stage-start" x="30" y="24">${labels.start}</text>
        <text class="demo-stage stage-move" x="230" y="24">${labels.move}</text>
      </svg>
      <div class="demo-controls" aria-label="${escapeAttr(exactName)} demonstration controls">
        <button type="button" class="demo-play" aria-pressed="false">${labels.play}</button>
        <button type="button" class="demo-pause" aria-pressed="false">${labels.pause}</button>
        <label><input class="demo-repeat" type="checkbox"> ${labels.repeat}</label>
        <button type="button" class="demo-restart">${labels.restart}</button>
      </div>
    </section>`;
  }

  function escapeAttr(value) {
    return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  }

  function setup(root = document) {
    const reducedMotion = typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.querySelectorAll("[data-exercise-demo]").forEach(demo => {
      if (demo.dataset.controlsReady) return;
      demo.dataset.controlsReady = "true";
      const play = demo.querySelector(".demo-play");
      const pause = demo.querySelector(".demo-pause");
      const repeat = demo.querySelector(".demo-repeat");
      const restart = demo.querySelector(".demo-restart");
      const skeleton = demo.querySelector(".demo-pose");
      const startPose = JSON.parse(demo.dataset.poseStart);
      const endPose = JSON.parse(demo.dataset.poseEnd);
      const updatePose = progress => {
        const points = {
          ...Object.fromEntries(Object.keys(startPose).map(key => [
            key,
            [
              startPose[key][0] + (endPose[key][0] - startPose[key][0]) * progress,
              startPose[key][1] + (endPose[key][1] - startPose[key][1]) * progress
            ]
          ])),
          oppositeElbow: null,
          oppositeHand: null,
          oppositeKnee: null,
          oppositeFoot: null
        };
        points.oppositeElbow = [points.elbow[0] + 8, points.elbow[1] + 6];
        points.oppositeHand = [points.hand[0] + 8, points.hand[1] + 7];
        points.oppositeKnee = [points.knee[0] + 9, points.knee[1] + 6];
        points.oppositeFoot = [points.foot[0] + 9, points.foot[1] + 5];
        skeleton.querySelectorAll("[data-from][data-to]").forEach(line => {
          const from = points[line.dataset.from];
          const to = points[line.dataset.to];
          line.setAttribute("x1", from[0]);
          line.setAttribute("y1", from[1]);
          line.setAttribute("x2", to[0]);
          line.setAttribute("y2", to[1]);
        });
        skeleton.querySelectorAll("[data-pose-point]").forEach(point => {
          const [x, y] = points[point.dataset.posePoint];
          point.setAttribute("cx", x);
          point.setAttribute("cy", y);
        });
        const weight = demo.querySelector("[data-demo-weight]");
        if (weight) weight.setAttribute("transform", `translate(${points.hand[0]} ${points.hand[1]})`);
      };
      const duration = 2400;
      let frameId;
      let startedAt = 0;
      let elapsedBeforePause = 0;
      const finish = () => {
        cancelAnimationFrame(frameId);
        demo.classList.remove("is-playing", "is-paused");
        demo.classList.add("is-finished");
        updatePose(1);
        play.setAttribute("aria-pressed", "false");
        pause.setAttribute("aria-pressed", "false");
      };
      const ease = value => value < 0.5
        ? 4 * value * value * value
        : 1 - Math.pow(-2 * value + 2, 3) / 2;
      const tick = timestamp => {
        const elapsed = elapsedBeforePause + timestamp - startedAt;
        if (repeat.checked) {
          const phase = (elapsed % duration) / duration;
          updatePose(ease(phase < 0.5 ? phase * 2 : 2 - phase * 2));
        } else {
          const progress = Math.min(1, elapsed / duration);
          updatePose(ease(progress));
          if (progress === 1) {
            finish();
            return;
          }
        }
        frameId = requestAnimationFrame(tick);
      };
      const start = () => {
        demo.classList.remove("is-playing", "is-paused", "is-finished");
        elapsedBeforePause = 0;
        updatePose(0);
        if (reducedMotion) {
          demo.classList.add("is-finished");
          updatePose(1);
          play.setAttribute("aria-pressed", "false");
          pause.setAttribute("aria-pressed", "false");
          return;
        }
        demo.classList.add("is-playing");
        startedAt = performance.now();
        frameId = requestAnimationFrame(tick);
        play.setAttribute("aria-pressed", "true");
        pause.setAttribute("aria-pressed", "false");
      };
      const resume = () => {
        elapsedBeforePause += performance.now() - startedAt;
        demo.classList.remove("is-paused");
        demo.classList.add("is-playing");
        startedAt = performance.now();
        frameId = requestAnimationFrame(tick);
        play.setAttribute("aria-pressed", "true");
        pause.setAttribute("aria-pressed", "false");
      };
      play.addEventListener("click", () => {
        if (demo.classList.contains("is-paused")) resume();
        else start();
      });
      pause.addEventListener("click", () => {
        if (!demo.classList.contains("is-playing")) return;
        elapsedBeforePause += performance.now() - startedAt;
        cancelAnimationFrame(frameId);
        demo.classList.remove("is-playing");
        demo.classList.add("is-paused");
        pause.setAttribute("aria-pressed", "true");
        play.setAttribute("aria-pressed", "false");
      });
      restart.addEventListener("click", start);
      repeat.addEventListener("change", () => {
        demo.dataset.loop = String(repeat.checked);
      });
      updatePose(0);
      demo.dataset.loop = String(repeat.checked);
    });

    if ("IntersectionObserver" in window && !reducedMotion) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const demo = entry.target;
            if (!demo.classList.contains("is-playing") && !demo.classList.contains("is-finished")) {
              demo.querySelector(".demo-play")?.click();
            }
            observer.unobserve(demo);
          }
        }
      }, { threshold: 0.45 });
      root.querySelectorAll("[data-exercise-demo]:not(.demo-autoplay-checked)").forEach(demo => {
        demo.classList.add("demo-autoplay-checked");
        observer.observe(demo);
      });
    }
  }

  window.FitTrackDemos = { render, setup };
})();
