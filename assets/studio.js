const Studio = {
  el: (id) => document.getElementById(id),
  status: (message) => {
    document.getElementById("status").textContent = message;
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
