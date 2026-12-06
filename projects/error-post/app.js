(() => {
  const {
    by,
    stage,
    rect,
    path,
    line,
    circle,
    label,
    mid,
    show,
    buttons,
    clickMap,
    animate,
    stop,
    save,
    coords,
  } = Bench;

  let mail, sent;
  function printable(n) {
    return n >= 32 && n <= 126
      ? String.fromCharCode(n)
      : "U+" + n.toString(16).padStart(4, "0").toUpperCase();
  }
  function draw() {
    let s =
      rect(0, 0, 760, 450, "#173e50") + rect(15, 16, 730, 418, "#f0e2bd", 12);
    for (let k = 0; k < 16; k++)
      s += path(
        "M" + (32 + k * 45) + " 28l13 0-5 7h-13z",
        k % 2 ? "#9f4f41" : "#4d7681",
      );
    s +=
      label(36, 71, "Pennant post", 27, "#234756") +
      label(
        719,
        69,
        "COASTAL SIGNAL OFFICE",
        11,
        "#586565",
        'text-anchor="end" letter-spacing="2"',
      );
    for (let r = 0; r < 2; r++) {
      const y = 104 + r * 126,
        check = Model.syndrome(mail[r]);
      s +=
        rect(32, y - 17, 696, 116, r ? "#dcdfc9" : "#e7d9bb", 9) +
        path(
          "M49 " + y + " Q325 " + (y + 19) + " 522 " + y,
          "none",
          "#796d51",
          2,
        );
      mail[r].forEach((bit, i) => {
        const x = 57 + i * 66,
          top = y + 3 + 8 * Math.sin((i * Math.PI) / 6);
        s +=
          '<g data-act="flip" data-n="' +
          (r * 7 + i) +
          '">' +
          rect(x - 5, top - 5, 59, 91, "transparent") +
          line(x + 1, top, x + 1, top + 58, "#534f46", 2.5);
        if (bit) {
          s +=
            path(
              "M" + (x + 2) + " " + top + "l49 5-9 22 5 19-45-5z",
              "#b74638",
              "#814236",
              1.3,
            ) +
            path(
              "M" + (x + 6) + " " + (top + 2) + "l14 1 22 39-12-1z",
              "#f5d894",
            );
        } else {
          s +=
            path(
              "M" + (x + 2) + " " + top + "l49 5-24 13 19 19-44-4z",
              "#38687a",
              "#294d5c",
              1.3,
            ) +
            path(
              "M" + (x + 3) + " " + (top + 16) + "l29 2-5 3 6 6-30-3z",
              "#e0e7ce",
            );
        }
        s +=
          label(x + 18, y + 83, i + 1 + " · " + bit, 12, "#4d5250", mid) +
          "</g>";
      });
      s +=
        line(535, y - 3, 535, y + 81, "#afab97", 1) +
        label(551, y + 12, "Check weights", 14, "#334d52");
      for (let i = 0; i < 3; i++) {
        const weight = 2 ** i;
        s +=
          circle(
            567 + i * 42,
            y + 39,
            13,
            check & weight ? "#ba5140" : "#bbc4ad",
          ) +
          label(
            567 + i * 42,
            y + 44,
            weight,
            14,
            check & weight ? "#fff0c8" : "#41554f",
            mid,
          );
      }
      s += label(
        552,
        y + 75,
        check ? "Repair flag " + check : "Checks clear",
        14,
        "#4a554f",
      );
    }
    s +=
      rect(32, 348, 696, 64, "#244a59", 9) +
      label(48, 372, "RECEIVER", 11, "#aac6bf", 'letter-spacing="2"') +
      label(
        48,
        396,
        "Sent  " +
          printable(sent) +
          "     /     Read  " +
          printable(Model.decode(mail)),
        20,
        "#ffe2ac",
      ) +
      label(
        713,
        385,
        "Postcard  ·  Hamming (7,4)",
        14,
        "#d1d6be",
        'text-anchor="end"',
      );
    show(
      s,
      "Upper syndrome " +
        Model.syndrome(mail[0]) +
        " · Lower syndrome " +
        Model.syndrome(mail[1]) +
        " · One-bit correction per row",
    );
  }
  function dispatch() {
    const val = by("letter").value.codePointAt(0);
    if (!(val >= 32 && val <= 126)) {
      Studio.status("Enter one printable ASCII character, from space to ~.");
      return false;
    }
    sent = val;
    mail = Model.packet(val);
    draw();
    Studio.status("Two protected pennant rows are flying.");
    return true;
  }
  function flip(r, i) {
    mail[r][i] ^= 1;
    by("row").value = r;
    by("position").value = i + 1;
    draw();
    Studio.status(
      "Flag " +
        (i + 1) +
        " flipped on the " +
        (r ? "lower" : "upper") +
        " line.",
    );
  }
  function reset() {
    by("letter").value = "K";
    by("row").value = "0";
    by("position").value = "1";
    dispatch();
  }
  buttons({
    dispatch,
    flip: () => flip(+by("row").value, +by("position").value - 1),
    repair: () => {
      const checks = mail.map(Model.syndrome);
      mail = mail.map(Model.fix);
      draw();
      Studio.status(
        checks.some(Boolean)
          ? "Corrected the flags indicated by the check weights."
          : "Both rows already pass every check.",
      );
    },
    gust: () => {
      if (!dispatch()) return;
      flip(0, 4);
      flip(1, 2);
      Studio.status("A gust flipped one pennant in each row.");
    },
    reset,
    save: () => save("error-post"),
  });
  by("letter").onkeydown = (e) => {
    if (e.key === "Enter") dispatch();
  };
  clickMap((a, n) => {
    if (a === "flip") flip(Math.floor(n / 7), n % 7);
  });
  reset();
})();
