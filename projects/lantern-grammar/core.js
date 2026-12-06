const Model = (function () {
  const signal = (s) => s.replaceAll(".", "●").replaceAll("-", "━");
  const stations = ["Pier", "Reef", "Cove"];
  function code(watch, n, kind) {
    const base = ".".repeat(n);
    if (watch === 0) return base;
    if (watch === 1) return (kind ? "-" : "") + base;
    if (watch === 2) return (kind ? "-" : ".").repeat(n) + (kind ? "." : "-");
    return base + "-" + (kind ? base : ".");
  }
  function message(watch, n, kind) {
    switch (watch) {
      case 0:
        return stations[n - 1];
      case 1:
        return stations[n - 1] + (kind ? " · urgent" : " · routine");
      case 2:
        return stations[n - 1] + (kind ? " · fog" : " · clear");
      default:
        return stations[n - 1] + (kind ? " · round trip" : " · one way");
    }
  }
  const watches = [
    {
      name: "Call signs",
      samples: [
        [1, 0],
        [2, 0],
      ],
      target: [3, 0],
    },
    {
      name: "Priority traffic",
      samples: [
        [1, 0],
        [1, 1],
        [2, 1],
        [3, 0],
      ],
      target: [3, 1],
    },
    {
      name: "Weather report",
      samples: [
        [1, 0],
        [2, 0],
        [1, 1],
        [2, 1],
      ],
      target: [3, 1],
    },
    {
      name: "Return passage",
      samples: [
        [1, 0],
        [2, 0],
        [2, 1],
        [3, 0],
      ],
      target: [3, 1],
    },
  ];
  return { code, message, signal, watches };
})();
if (typeof module !== "undefined") module.exports = Model;
