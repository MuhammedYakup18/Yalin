// Original landscape built from layered vector paths, rendered locally.
function scene() {
  let seed = 43;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let ridges = "",
    pines = "",
    waves = "",
    stars = "";
  for (let i = 0; i < 70; i++)
    stars +=
      '<circle cx="' +
      rand() * 800 +
      '" cy="' +
      rand() * 120 +
      '" r="' +
      (rand() * 1.1 + 0.25) +
      '" fill="#fff" opacity=".6"/>';
  for (let [level, scale, color] of [
    [115, 40, "#9bbfb2"],
    [143, 45, "#6c9e96"],
    [170, 34, "#407d77"],
    [182, 35, "#215956"],
  ]) {
    let phase = rand() * 6;
    let path = "M-2 230";
    for (let i = 0; i <= 802; i += 3) {
      let height =
        level +
        scale * Math.sin(i / 110 + phase) * 0.55 +
        12 * Math.sin(i / 40 + phase) +
        5 * Math.sin(i / 12 + phase) +
        rand() * 4 -
        30 * Math.cos(i / 128);
      path += " L" + i + " " + Math.round(height);
    }
    ridges += '<path fill="' + color + '" d="' + path + 'V230H-2Z"/>';
  }
  for (let i = 0; i < 115; i++) {
    let w = rand() * 72 + 2,
      x = rand() * 800,
      y = 204 + rand() * 60;
    waves +=
      '<path stroke="' +
      (i % 2 ? "#f6eccd" : "#366963") +
      '" opacity=".47" stroke-width="' +
      (0.4 + rand() * 1.2) +
      '" d="M' +
      x +
      " " +
      y +
      "h" +
      w +
      '"/>';
  }
  for (let i = 0; i < 110; i++) {
    let x = i % 2 === 0 ? rand() * 228 : 800 - rand() * 218,
      h = 8 + rand() * 105 * (1 - Math.min(x, 800 - x) / 240),
      y = 219 + (1 - Math.min(x, 800 - x) / 235) * 37;
    pines +=
      '<path transform="translate(' +
      Math.round(x) +
      "," +
      Math.round(y) +
      ") scale(" +
      h / 100 +
      ')" fill="#113f40" d="M0-100l-10 34 5-2-12 26 8-2-13 30 18-3V2H4V-16l19 3L9-46l8 4L5-69l6 4Z"/>';
  }
  return (
    '<svg class="scene" viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#85b5b4"/><stop offset=".63" stop-color="#f9e2bc"/></linearGradient><linearGradient id="lake" x2="0" y2="1"><stop stop-color="#b8d6bc"/><stop offset="1" stop-color="#5e9c90"/></linearGradient></defs><path fill="url(#sky)" d="M0 0h800v260H0z"/>' +
    stars +
    '<circle cx="475" cy="94" r="57" fill="#ffdf9d"/><circle cx="475" cy="94" r="66" stroke="#fff4db" fill="none" opacity=".5"/><path stroke="#fff7d8" opacity=".72" fill="none" d="M268 66q37-16 79 0h70m-363 29h150m339-39h41q26-10 65 0h38"/>' +
    ridges +
    '<path fill="url(#lake)" d="M0 203H800V260H0z"/>' +
    waves +
    '<path fill="#113f40" d="M0 211Q105 207 265 259H0M800 208Q703 212 552 260H800Z"/>' +
    pines +
    '<path d="M294 74q10-1 14 6 3-8 13-9m-49-8q7 0 10 4 3-6 10-6m27-11q6 0 10 5 4-7 11-7" stroke="#194746" stroke-width="2" fill="none"/></svg>'
  );
}
const icons = {
  home: "M3 4h14v16H5a2 2 0 0 1-2-2z M17 8h4v10a2 2 0 0 1-2 2h-2M7 8h6m-6 4h6m-6 4h3",
  compass: "M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M16.5 7.5 14 14l-6.5 2.5L10 10Z",
  people:
    "M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12.5 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4a3.5 3.5 0 0 1 0 7m1 4q5 0 5 6",
  bookmark: "M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5-7 5z",
  rss: "M4 4a16 16 0 0 1 16 16M4 11a9 9 0 0 1 9 9M6.5 19a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0",
  settings:
    "M3 7h4m4 0h10M3 17h10m4 0h4M11.5 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M17.5 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6",
  add: "M12 4v16M4 12h16",
  close: "m6 6 12 12M6 18 18 6",
  right: "m9 6 6 6-6 6",
  left: "m15 6-6 6 6 6",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  out: "M6 18 18 6M7 6h11v11",
  check: "m4 12 5 5L20 6",
  shield: "M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM8 12l3 3 5-6",
  more: "M5 11v2m7-2v2m7-2v2",
  info: "M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M12 11v6m0-10v.3",
  trend: "m3 17 6-6 4 4 8-10M14 5h7v7",
  clock: "M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M12 6v6l4 2",
};
function icon(k, filled = false) {
  return (
    '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="' +
    (filled ? "currentColor" : "none") +
    '" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    icons[k] +
    '"/></svg>'
  );
}
const brand =
  '<div class="logo"><svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#175c4f"/><path d="M9 12q10 0 12 13Q10 24 9 12M31 8Q20 10 21 22 33 19 31 8" fill="#f5f3db"/><path d="M21 20q1 8-5 12" stroke="#f5f3db" stroke-width="2.6" fill="none"/></svg>Yalın</div>';
icons.refresh = "M20 10a8 8 0 0 0-14-4L3 9m0-6v6h6m-5 5a8 8 0 0 0 14 4l3-3m0 6v-6h-6";
icons.spark = "M10 3q0 9-8 10 8 1 8 9 1-8 9-9-8-1-9-10m8 0v6m-3-3h6";
function cover(a) {
  const mode = a.tags.includes("Uzay") ? "space" : a.cat;
  const palette = {
    space: ["#0f213e", "#457dd3", "#ffb382", "#e9d3ad"],
    sci: ["#003f40", "#238c82", "#ffe197", "#a8e8bc"],
    ai: ["#302569", "#8256dc", "#ffbcb7", "#c7bcff"],
    tech: ["#084769", "#0084a7", "#a4fbe1", "#8dd2fb"],
    eco: ["#973b36", "#e76e47", "#fff0a9", "#ffc18b"],
  }[mode];
  const [dark, base, light, pale] = palette;
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const shape =
    mode === "space"
      ? '<circle cx="177" cy="74" r="60" fill="' +
        light +
        '"/><circle cx="194" cy="63" r="55" fill="' +
        base +
        '" opacity=".56"/><g transform="rotate(-20 174 72)">' +
        repeat(
          6,
          (i) =>
            '<ellipse cx="174" cy="72" rx="' +
            (105 + i * 5) +
            '" ry="' +
            (15 + i * 2) +
            '" fill="none" stroke="' +
            pale +
            '" stroke-width="1.3"/>',
        ) +
        '</g><circle cx="55" cy="41" r="11" fill="' +
        pale +
        '"/>'
      : mode === "ai"
        ? '<g transform="translate(156 72) rotate(-25)">' +
          repeat(
            40,
            (i) =>
              '<ellipse cx="' +
              (i - 19) * 2.3 +
              '" cy="0" rx="65" ry="33" transform="rotate(' +
              i * 4 +
              ')" fill="none" stroke="' +
              (i < 19 ? pale : light) +
              '" stroke-width="1.45"/>',
          ) +
          '</g><circle cx="56" cy="37" r="8" fill="' +
          light +
          '"/><circle cx="254" cy="95" r="12" fill="' +
          pale +
          '"/>'
        : mode === "sci"
          ? '<g transform="translate(150 74) rotate(-25)">' +
            repeat(23, (i) => {
              const x = 10 * i - 110,
                y = Math.sin(i * 0.32) * 37;
              return (
                '<path d="M' +
                x +
                " " +
                y +
                "v" +
                -2 * y +
                '" stroke="' +
                pale +
                '" stroke-width="1.5"/><circle cx="' +
                x +
                '" cy="' +
                y +
                '" r="5" fill="' +
                light +
                '"/><circle cx="' +
                x +
                '" cy="' +
                -y +
                '" r="5" fill="' +
                pale +
                '"/>'
              );
            }) +
            "</g>"
          : mode === "tech"
            ? '<g transform="translate(150 84) scale(1 .52) rotate(45)">' +
              repeat(
                4,
                (i) =>
                  '<rect x="' +
                  (-40 - i * 26) +
                  '" y="' +
                  (-40 - i * 26) +
                  '" width="134" height="134" rx="14" stroke="' +
                  pale +
                  '" stroke-width="2.4" fill="' +
                  (i % 2 ? dark : base) +
                  '"/>',
              ) +
              '<rect x="-91" y="-91" width="80" height="80" fill="' +
              light +
              '" rx="10"/>' +
              repeat(
                7,
                (i) => '<path stroke="' + base + '" stroke-width="2" d="M-83 ' + (i * 9 - 78) + 'h63"/>',
              ) +
              "</g>"
            : '<circle cx="202" cy="49" r="39" fill="' +
              light +
              '"/>' +
              repeat(
                8,
                (i) =>
                  '<path fill="' +
                  (i % 2 ? dark : pale) +
                  '" d="M' +
                  (37 + i * 30) +
                  " 170v-" +
                  (41 + i * 12) +
                  'l25 -12V170Z"/>',
              ) +
              '<path d="M24 113 97 73l33 8 73-47 46 5 34-32" stroke="white" fill="none" stroke-width="3"/>';
  return (
    '<svg class="cover" aria-hidden="true" viewBox="0 0 300 145" preserveAspectRatio="xMidYMid slice"><rect width="300" height="145" fill="' +
    dark +
    '"/><circle cx="224" cy="4" r="163" fill="' +
    base +
    '" opacity=".55"/><circle cx="85" cy="163" r="128" fill="' +
    base +
    '" opacity=".38"/>' +
    repeat(
      47,
      (i) =>
        '<circle cx="' +
        ((i * 83) % 300) +
        '" cy="' +
        ((i * i * 29) % 145) +
        '" r="' +
        (i % 4 === 0 ? 1.4 : 0.7) +
        '" fill="#fff" opacity=".5"/>',
    ) +
    shape +
    "</svg>"
  );
}
