const Model = (() => {
  function forest(text) {
    if (!/^[A-Z]{2,24}$/.test(text)) return [];
    const letters = [...new Set(text)].sort();
    if (letters.length < 2 || letters.length > 6) return [];
    return letters.map((key) => ({
      key,
      weight: [...text].filter((c) => c === key).length,
    }));
  }
  function join(roots, a, b) {
    if (a === b || !roots[a] || !roots[b]) return roots;
    const left = roots[a],
      right = roots[b];
    return [
      ...roots.filter((_, i) => i !== a && i !== b),
      {
        key: left.key + right.key,
        weight: left.weight + right.weight,
        left,
        right,
      },
    ];
  }
  function light(roots) {
    return roots
      .map((n, i) => i)
      .sort(
        (a, b) =>
          roots[a].weight - roots[b].weight ||
          roots[a].key.localeCompare(roots[b].key),
      )
      .slice(0, 2);
  }
  function codes(root, prefix = "", out = {}) {
    if (!root.left) {
      out[root.key] = prefix;
      return out;
    }
    codes(root.left, prefix + "0", out);
    codes(root.right, prefix + "1", out);
    return out;
  }
  function stream(root, msg) {
    const dict = codes(root);
    return [...msg].map((c) => dict[c]).join("");
  }
  function travel(root, bits) {
    let node = root,
      decoded = "";
    const frames = [{ key: root.key, decoded }];
    for (const b of bits) {
      node = b === "0" ? node.left : node.right;
      if (!node.left) decoded += node.key;
      frames.push({ key: node.key, decoded });
      if (!node.left) node = root;
    }
    return frames;
  }
  return { forest, join, light, codes, stream, travel };
})();
if (typeof module !== "undefined") module.exports = Model;
