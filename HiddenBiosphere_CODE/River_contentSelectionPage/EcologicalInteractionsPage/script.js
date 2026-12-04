
/*기본 요소*/
const diagram = document.querySelector(".ecology-diagram");
const arrowSvg = document.querySelector("#ecology-arrows");
const arrowPaths = document.querySelector("#ecology-arrow-paths");
const arrowLabels = document.querySelector("#ecology-arrow-labels");
const cards = document.querySelectorAll(".ecology-card");

const modal = document.querySelector("#ecology-modal");
const modalPanel = document.querySelector(".modal-panel");
const modalOverlay = document.querySelector(".modal-overlay");
const modalClose = document.querySelector(".modal-close");
const modalTitle = document.querySelector("#modal-title");
const modalDescription = document.querySelector("#modal-description");

/*생태 관계 데이터*/
const relationships = [
  {
    from: "river",
    to: "producer",
    type: "environment",
    label: "生息条件"
  },
  {
    from: "river",
    to: "consumer",
    type: "environment",
    label: "生息条件"
  },
  {
    from: "river",
    to: "decomposer",
    type: "environment",
    label: "生息条件"
  },
  {
    from: "producer",
    to: "consumer",
    type: "energy",
    label: "食物"
  },
  {
    from: "producer",
    to: "decomposer",
    type: "organic",
    label: "有機物"
  },
  {
    from: "consumer",
    to: "decomposer",
    type: "organic",
    label: "有機物"
  },
  {
    from: "decomposer",
    to: "producer",
    type: "nutrients",
    label: "栄養塩類"
  }
];

/*팝업 설명 데이터*/
const ecologyData = {
  river: {
    title: "河川環境",
    description:
      "河川では、水の流れや水深、日光の届き方、川底の石・砂・礫などの条件が場所によって異なる。\n\n" +
      "こうした環境の違いによって、生物が利用できる生息場所や生活条件が形成される。\n\n" +
      "また、水中の溶存酸素や栄養塩類なども、生物の活動や生育に関わっている。"
  },

  producer: {
    title: "生産者",
    description:
      "生産者とは、光合成などによって無機物から有機物をつくる生物である。\n\n" +
      "河川では、石の表面に付着する藻類が重要な一次生産者であり、場所によっては水生植物なども一次生産を担っている。\n\n" +
      "これらがつくり出した有機物は、さまざまな消費者の餌となり、河川の食物網を支える一つの基盤となっている。"
  },

  consumer: {
    title: "消費者",
    description:
      "消費者とは、ほかの生物や有機物を食物として取り込み、エネルギーと栄養を得る生物である。\n\n" +
      "生産者を食べる一次消費者や、ほかの消費者を捕食する二次消費者・高次消費者などが存在する。また、落ち葉などの有機物を利用する生物もいる。\n\n" +
      "河川では、こうした多様な食物関係を通じてエネルギーが移動し、複雑な食物網が形成されている。"
  },

  decomposer: {
    title: "分解者",
    description:
      "分解者とは、生物の死骸や排出物、川の周囲から流入する落ち葉などの有機物を分解する生物である。\n\n" +
      "河川では、細菌や菌類などの微生物が有機物の分解に関わっている。その過程で有機物に含まれる窒素やリンなどが無機態の栄養塩類として放出されることがある。\n\n" +
      "これらの栄養塩類は、付着藻類や水生植物などに再び吸収・利用され、物質の循環につながっている。"
  }
};

/*원본 SVG 그래픽 경계*/
const svgBounds = {
  width: 1435.80603,
  height: 652.21553,
  x: 79.71093,
  y: 46.5266,
  boxWidth: 1153.45306,
  boxHeight: 450.12802
};

/*좌표 객체*/
function pt(x, y) {
  return { x, y };
}

/*화면상 그래픽 영역*/
function getCardRect(id) {
  const card = document.querySelector(
    `[data-ecology="${id}"]`
  );

  if (!card || !diagram) return null;

  const image = card.querySelector("img");
  if (!image) return null;

  const imageRect = image.getBoundingClientRect();
  const diagramRect = diagram.getBoundingClientRect();

  if (!imageRect.width || !imageRect.height) return null;

  const scaleX = imageRect.width / svgBounds.width;
  const scaleY = imageRect.height / svgBounds.height;

  const left =
    imageRect.left - diagramRect.left +
    svgBounds.x * scaleX;

  const top =
    imageRect.top - diagramRect.top +
    svgBounds.y * scaleY;

  const right = left + svgBounds.boxWidth * scaleX;
  const bottom = top + svgBounds.boxHeight * scaleY;

  return {
    left,
    top,
    right,
    bottom,
    width: right - left,
    height: bottom - top,
    centerX: (left + right) / 2,
    centerY: (top + bottom) / 2
  };
}

/*모든 박스 위치*/
function getAllRects() {
  const result = {};

  cards.forEach(card => {
    const id = card.dataset.ecology;
    result[id] = getCardRect(id);
  });

  return result;
}

/*연결 방향 계산*/
function getDirectRoute(from, to) {
  const dx = to.centerX - from.centerX;
  const dy = to.centerY - from.centerY;

  const horizontalGap =
    Math.abs(dx) - (from.width + to.width) / 2;

  const verticalGap =
    Math.abs(dy) - (from.height + to.height) / 2;

  const gap = 7;

  if (horizontalGap >= verticalGap) {
    const rightward = dx >= 0;

    return [
      pt(
        rightward ? from.right + gap : from.left - gap,
        from.centerY
      ),
      pt(
        rightward ? to.left - gap : to.right + gap,
        to.centerY
      )
    ];
  }

  const downward = dy >= 0;

  return [
    pt(
      from.centerX,
      downward ? from.bottom + gap : from.top - gap
    ),
    pt(
      to.centerX,
      downward ? to.top - gap : to.bottom + gap
    )
  ];
}

/*SVG 경로 생성*/
function createPath(points, type) {
  if (!points || points.length < 2) return;

  const path = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "path"
  );

  const d = points.map((p, index) => {
    return `${index === 0 ? "M" : "L"} ${p.x} ${p.y}`;
  }).join(" ");

  path.setAttribute("d", d);
  path.setAttribute("class", `ecology-path ${type}`);

  arrowPaths.appendChild(path);
}

/*라벨 생성*/
function createLabel(text, type, x, y, vertical = false) {
  const label = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "text"
  );

  label.textContent = text;
  label.setAttribute("class", `ecology-label ${type}`);
  label.setAttribute("x", x);
  label.setAttribute("y", y);

  if (vertical) {
    label.setAttribute(
      "transform",
      `rotate(-90 ${x} ${y})`
    );
  }

  arrowLabels.appendChild(label);
}

/*직접 연결 라벨 위치*/
function getDirectLabelPosition(points) {
  const start = points[0];
  const end = points[points.length - 1];

  return pt(
    (start.x + end.x) / 2,
    (start.y + end.y) / 2
  );
}

/*가로 배치용 연결*/
function getWideRoute(relation, rects) {
  const from = rects[relation.from];
  const to = rects[relation.to];

  if (!from || !to) return null;

  const gap = 8;

  /*하천 연결*/
  if (relation.from === "river") {
    const targets = [
      rects.producer,
      rects.consumer,
      rects.decomposer
    ].sort((a, b) => a.centerX - b.centerX);

    const index = targets.indexOf(to);
    const offset = (index - 1) * Math.min(45, from.width * 0.18);
    const downward = to.centerY >= from.centerY;

    const points = [
      pt(
        from.centerX + offset,
        downward ? from.bottom + gap : from.top - gap
      ),
      pt(
        to.centerX,
        downward ? to.top - gap : to.bottom + gap
      )
    ];

    return {
      points,
      label: getDirectLabelPosition(points)
    };
  }

  /*생산자에서 분해자*/
  if (
    relation.from === "producer" &&
    relation.to === "decomposer"
  ) {
    const bottom = Math.max(
      rects.producer.bottom,
      rects.consumer.bottom,
      rects.decomposer.bottom
    );

    const laneY = bottom + 43;

    const points = [
      pt(from.centerX + from.width * 0.18, from.bottom + gap),
      pt(from.centerX + from.width * 0.18, laneY),
      pt(to.centerX - to.width * 0.18, laneY),
      pt(to.centerX - to.width * 0.18, to.bottom + gap)
    ];

    return {
      points,
      label: pt(
        (points[1].x + points[2].x) / 2,
        laneY - 11
      )
    };
  }

  /*분해자에서 생산자*/
  if (
    relation.from === "decomposer" &&
    relation.to === "producer"
  ) {
    const bottom = Math.max(
      rects.producer.bottom,
      rects.consumer.bottom,
      rects.decomposer.bottom
    );

    const laneY = bottom + 101;

    const points = [
      pt(from.centerX + from.width * 0.18, from.bottom + gap),
      pt(from.centerX + from.width * 0.18, laneY),
      pt(to.centerX - to.width * 0.18, laneY),
      pt(to.centerX - to.width * 0.18, to.bottom + gap)
    ];

    return {
      points,
      label: pt(
        (points[1].x + points[2].x) / 2,
        laneY - 11
      )
    };
  }

  /*나머지 직접 연결*/
  const points = getDirectRoute(from, to);

  return {
    points,
    label: getDirectLabelPosition(points)
  };
}

/*세로 배치용 측면 통로*/
function makeSideRoute(from, to, laneX, side, fromShift, toShift) {
  const gap = 7;

  const fromX = side === "left"
    ? from.left - gap
    : from.right + gap;

  const toX = side === "left"
    ? to.left - gap
    : to.right + gap;

  const startY = from.centerY + fromShift;
  const endY = to.centerY + toShift;

  return [
    pt(fromX, startY),
    pt(laneX, startY),
    pt(laneX, endY),
    pt(toX, endY)
  ];
}

/*세로 배치용 연결*/
function getNarrowRoute(relation, rects) {
  const from = rects[relation.from];
  const to = rects[relation.to];

  if (!from || !to) return null;

  const all = Object.values(rects).filter(Boolean);
  const minLeft = Math.min(...all.map(r => r.left));
  const maxRight = Math.max(...all.map(r => r.right));
  const width = diagram.clientWidth;

  const outerLeft = Math.max(8, minLeft - 46);
  const innerLeft = Math.max(31, minLeft - 17);
  const outerRight = Math.min(width - 8, maxRight + 46);
  const innerRight = Math.min(width - 31, maxRight + 17);

  /*하천에서 소비자: 왼쪽 바깥 통로*/
  if (
    relation.from === "river" &&
    relation.to === "consumer"
  ) {
    return {
      points: makeSideRoute(
        from, to, outerLeft, "left", -14, -14
      ),
      label: pt(
        outerLeft,
        (rects.river.bottom + rects.producer.top) / 2
      ),
      vertical: true
    };
  }

  /*하천에서 분해자: 오른쪽 바깥 통로*/
  if (
    relation.from === "river" &&
    relation.to === "decomposer"
  ) {
    return {
      points: makeSideRoute(
        from, to, outerRight, "right", -14, -14
      ),
      label: pt(
        outerRight,
        (rects.river.bottom + rects.producer.top) / 2
      ),
      vertical: true
    };
  }

  /*생산자에서 분해자: 왼쪽 안쪽 통로*/
  if (
    relation.from === "producer" &&
    relation.to === "decomposer"
  ) {
    return {
      points: makeSideRoute(
        from, to, innerLeft, "left", 14, 14
      ),
      label: pt(
        innerLeft,
        (rects.consumer.bottom + rects.decomposer.top) / 2
      ),
      vertical: true
    };
  }

  /*분해자에서 생산자: 오른쪽 안쪽 통로*/
  if (
    relation.from === "decomposer" &&
    relation.to === "producer"
  ) {
    return {
      points: makeSideRoute(
        from, to, innerRight, "right", 14, 14
      ),
      label: pt(
        innerRight,
        (rects.producer.bottom + rects.consumer.top) / 2
      ),
      vertical: true
    };
  }

  /*나머지 중앙 연결*/
  const points = getDirectRoute(from, to);

  return {
    points,
    label: getDirectLabelPosition(points),
    vertical: false
  };
}

/*화살표와 라벨 갱신*/
function updateArrows() {
  if (!diagram || !arrowSvg || !arrowPaths || !arrowLabels) {
    return;
  }

  const rects = getAllRects();

  if (Object.values(rects).some(rect => !rect)) {
    return;
  }

  const width = diagram.clientWidth;
  const height = diagram.clientHeight;

  if (width <= 0 || height <= 0) return;

  arrowSvg.setAttribute(
    "viewBox",
    `0 0 ${width} ${height}`
  );

  arrowSvg.setAttribute(
    "preserveAspectRatio",
    "none"
  );

  arrowPaths.replaceChildren();
  arrowLabels.replaceChildren();

  const narrow = window.matchMedia(
    "(max-width: 700px)"
  ).matches;

  relationships.forEach(relation => {
    const route = narrow
      ? getNarrowRoute(relation, rects)
      : getWideRoute(relation, rects);

    if (!route) return;

    createPath(route.points, relation.type);

    createLabel(
      relation.label,
      relation.type,
      route.label.x,
      route.label.y,
      Boolean(route.vertical)
    );
  });
}

/*팝업 상태*/
let currentEcology = null;
let previousFocus = null;

/*팝업 열기*/
function openModal(id) {
  const data = ecologyData[id];
  if (!data) return;

  previousFocus = document.activeElement;
  currentEcology = id;

  modalTitle.textContent = data.title;
  modalDescription.textContent = data.description;

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");

  document.body.classList.add("modal-open");
  modalClose.focus();
}

/*팝업 닫기*/
function closeModal() {
  if (!modal.classList.contains("is-open")) return;

  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");

  currentEcology = null;

  if (previousFocus && previousFocus.isConnected) {
    previousFocus.focus({ preventScroll: true });
  }
}

/*박스 터치*/
cards.forEach(card => {
  card.addEventListener("click", () => {
    openModal(card.dataset.ecology);
  });
});

/*팝업 닫기 버튼*/
modalClose.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", closeModal);

/*키보드 조작*/
document.addEventListener("keydown", event => {
  if (!modal.classList.contains("is-open")) return;

  if (event.key === "Escape") {
    event.preventDefault();
    closeModal();
    return;
  }

  if (event.key === "Tab") {
    const focusable = [
      ...modalPanel.querySelectorAll(
        'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
      )
    ].filter(element => element.getClientRects().length > 0);

    if (!focusable.length) {
      event.preventDefault();
      modalPanel.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

/*화살표 갱신 예약*/
let animationFrame = null;

function scheduleArrowUpdate() {
  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
  }

  animationFrame = requestAnimationFrame(() => {
    animationFrame = null;
    updateArrows();
  });
}

/*화면 크기 변경*/
window.addEventListener("resize", scheduleArrowUpdate);
window.addEventListener("orientationchange", scheduleArrowUpdate);
window.addEventListener("load", scheduleArrowUpdate);

/*박스 크기 변경*/
if ("ResizeObserver" in window) {
  const observer = new ResizeObserver(scheduleArrowUpdate);

  observer.observe(diagram);

  cards.forEach(card => {
    observer.observe(card);
  });
}

/*SVG 이미지 로딩*/
cards.forEach(card => {
  const image = card.querySelector("img");

  if (image) {
    image.addEventListener("load", scheduleArrowUpdate);
  }
});

/*초기 실행*/
scheduleArrowUpdate();
