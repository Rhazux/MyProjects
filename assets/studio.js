const Studio = {
  el: (id) => document.getElementById(id),
  status: (message) => {
    document.getElementById("status").textContent = message;
  },
  showScene(element) {
    const box = element.getBoundingClientRect();
    const visible = Math.max(
      0,
      Math.min(box.bottom, innerHeight) - Math.max(box.top, 0),
    );
    if (visible < Math.min(box.height, innerHeight) * 0.75) {
      element.scrollIntoView({ block: "center", behavior: "instant" });
    }
  },
  svg(tag, attributes, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attributes))
      node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    return node;
  },
  download(name, data, type) {
    const blob = data instanceof Blob ? data : new Blob([data], { type });
    const url = URL.createObjectURL(blob),
      link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 20000);
  },
  png(canvas, name) {
    canvas.toBlob((blob) => {
      if (blob) Studio.download(name, blob);
      else Studio.status("The browser could not create the PNG.");
    }, "image/png");
  },
};
