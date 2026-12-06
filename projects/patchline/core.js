const Patchline = (() => {
  const desks = Object.freeze(
    [
      { name: "Desk A / J01", panel: "PP-01" },
      { name: "Desk B / J02", panel: "PP-02" },
      { name: "Desk C / J03", panel: "PP-03" },
    ].map(Object.freeze),
  );
  const ports = [
    "SW-01",
    "SW-02",
    "SW-03",
    "SW-04",
    "SW-05",
    "SW-06",
    "SW-07",
    "SW-08",
  ];
  const classroom = () => ({
    "PP-01": "SW-02",
    "PP-02": "SW-07",
    "PP-03": "SW-05",
  });
  function trace(leads, desk) {
    return [desk.name, desk.panel, leads[desk.panel] || "Open connection"];
  }
  function connect(leads, panel, port) {
    if (!desks.some((d) => d.panel === panel) || !ports.includes(port))
      throw Error("Unknown endpoint.");
    const occupied = Object.keys(leads).find(
      (key) => leads[key] === port && key !== panel,
    );
    if (occupied)
      throw Error(
        port + " is occupied by " + occupied + ". Choose a free port.",
      );
    return { ...leads, [panel]: port };
  }
  function disconnect(leads, panel) {
    return { ...leads, [panel]: null };
  }
  return { desks, ports, classroom, trace, connect, disconnect };
})();
if (typeof module !== "undefined") module.exports = Patchline;
