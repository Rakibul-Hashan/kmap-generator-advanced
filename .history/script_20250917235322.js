let currentVariables = 3;
let currentValues = [];
let groups = [];

// =============================
// Custom Gate Shapes (AND / OR / NOT)
// =============================
joint.shapes.logic = {};

joint.shapes.logic.AND = joint.shapes.basic.Generic.extend({
  markup: '<path/><text/>',
  defaults: joint.util.deepSupplement({
    type: 'logic.AND',
    size: { width: 60, height: 40 },
    attrs: {
      path: {
        d: 'M 0 0 H 30 A 20 20 0 0 1 30 40 H 0 Z',
        fill: '#ffe0b2',
        stroke: '#333',
        'stroke-width': 2
      },
      text: {
        'ref-x': 0.5,
        'ref-y': 0.5,
        ref: 'path',
        'y-alignment': 'middle',
        'x-alignment': 'middle',
        'font-size': 12,
        text: 'AND'
      }
    }
  }, joint.shapes.basic.Generic.prototype.defaults)
});

joint.shapes.logic.OR = joint.shapes.basic.Generic.extend({
  markup: '<path/><text/>',
  defaults: joint.util.deepSupplement({
    type: 'logic.OR',
    size: { width: 60, height: 40 },
    attrs: {
      path: {
        d: 'M 0 0 Q 30 20 0 40 Q 40 20 0 0 Z',
        fill: '#c8e6c9',
        stroke: '#333',
        'stroke-width': 2
      },
      text: {
        'ref-x': 0.5,
        'ref-y': 0.5,
        ref: 'path',
        'y-alignment': 'middle',
        'x-alignment': 'middle',
        'font-size': 12,
        text: 'OR'
      }
    }
  }, joint.shapes.basic.Generic.prototype.defaults)
});

joint.shapes.logic.NOT = joint.shapes.basic.Generic.extend({
  markup: '<path/><circle/><text/>',
  defaults: joint.util.deepSupplement({
    type: 'logic.NOT',
    size: { width: 50, height: 40 },
    attrs: {
      path: {
        d: 'M 0 0 L 40 20 L 0 40 Z',
        fill: '#fff3cd',
        stroke: '#333',
        'stroke-width': 2
      },
      circle: {
        cx: 45,
        cy: 20,
        r: 5,
        fill: '#fff',
        stroke: '#333',
        'stroke-width': 2
      },
      text: {
        'ref-x': 0.5,
        'ref-y': 0.5,
        ref: 'path',
        'y-alignment': 'middle',
        'x-alignment': 'middle',
        'font-size': 12,
        text: 'NOT'
      }
    }
  }, joint.shapes.basic.Generic.prototype.defaults)
});



function generateKMap() {
  currentVariables = parseInt(document.getElementById("variables").value);
  const type = document.getElementById("type").value;
  const mintermsInput = document.getElementById("minterms").value;

  // Parse minterms
  const minterms = mintermsInput
    .split(",")
    .map((x) => parseInt(x.trim()))
    .filter((x) => !isNaN(x) && x >= 0 && x < Math.pow(2, currentVariables));

  // Initialize values array
  currentValues = new Array(Math.pow(2, currentVariables)).fill(0);
  if (type === "sop") {
    minterms.forEach((m) => (currentValues[m] = 1));
  } else {
    // For POS, the input represents maxterms (where output is 0)
    currentValues.fill(1);
    minterms.forEach((m) => (currentValues[m] = 0));
  }

  generateTruthTable();
  generateKMapDisplay();
  findGroups();
  generateExpressions();
  generateStandardTables();
}

function generateTruthTable() {
  const container = document.getElementById("truthTableContainer");
  let html = "<table><thead><tr>";

  for (let i = 0; i < currentVariables; i++) {
    html += `<th>${String.fromCharCode(65 + i)}</th>`;
  }
  html += "<th>Output</th></tr></thead><tbody>";

  for (let i = 0; i < Math.pow(2, currentVariables); i++) {
    html += "<tr>";
    for (let j = currentVariables - 1; j >= 0; j--) {
      const bit = (i >> j) & 1;
      html += `<td>${bit}</td>`;
    }
    html += `<td class="${
      currentValues[i] ? "one" : "zero"
    }" onclick="toggleTruthValue(${i})">${currentValues[i]}</td>`;
    html += "</tr>";
  }

  html += "</tbody></table>";
  container.innerHTML = html;
}
function toggleTruthValue(index) {
  currentValues[index] = currentValues[index] ? 0 : 1;
  generateTruthTable();
  generateKMapDisplay();
  findGroups();
  generateExpressions();
  generateStandardTables();
}

function generateKMapDisplay() {
  const container = document.getElementById("kmapContainer");

  if (currentVariables === 2) generate2VarKMap(container);
  else if (currentVariables === 3) generate3VarKMap(container);
  else if (currentVariables === 4) generate4VarKMap(container);
  else if (currentVariables === 5) generate5VarKMap(container);

  applyGroupColors();
}
/* ---------- 2 Variable ---------- */
function generate2VarKMap(container) {
  const grayCode = [0, 1];
  let html = `<div class="kmap" style="grid-template-columns: auto repeat(2,1fr);">`;

  // top headers
  html += `<div></div><div class="kmap-header">B=0</div><div class="kmap-header">B=1</div>`;

  for (let i = 0; i < 2; i++) {
    html += `<div class="kmap-header">A=${i}</div>`;
    for (let j = 0; j < 2; j++) {
      const index = (i << 1) | grayCode[j];
      html += `<div class="kmap-cell ${
        currentValues[index] ? "one" : "zero"
      }" onclick="toggleKMapValue(${index})">${currentValues[index]}</div>`;
    }
  }
  html += "</div>";
  container.innerHTML = html;
}

/* ---------- 3 Variable ---------- */
function generate3VarKMap(container) {
  const grayCode = [0, 1, 3, 2];
  let html = `<div class="kmap" style="grid-template-columns: auto repeat(4,1fr);">`;

  // headers
  html += `<div></div>
    <div class="kmap-header">BC=00</div>
    <div class="kmap-header">BC=01</div>
    <div class="kmap-header">BC=11</div>
    <div class="kmap-header">BC=10</div>`;

  for (let i = 0; i < 2; i++) {
    html += `<div class="kmap-header">A=${i}</div>`;
    for (let j = 0; j < 4; j++) {
      const index = (i << 2) | grayCode[j];
      html += `<div class="kmap-cell ${
        currentValues[index] ? "one" : "zero"
      }" onclick="toggleKMapValue(${index})">${currentValues[index]}</div>`;
    }
  }
  html += "</div>";
  container.innerHTML = html;
}

/* ---------- 4 Variable ---------- */
function generate4VarKMap(container) {
  const grayCode = [0, 1, 3, 2];
  let html = `<div class="kmap" style="grid-template-columns: auto repeat(4,1fr);">`;

  // headers
  html += `<div></div>
    <div class="kmap-header">CD=00</div>
    <div class="kmap-header">CD=01</div>
    <div class="kmap-header">CD=11</div>
    <div class="kmap-header">CD=10</div>`;

  for (let i = 0; i < 4; i++) {
    html += `<div class="kmap-header">AB=${grayCode[i]
      .toString(2)
      .padStart(2, "0")}</div>`;
    for (let j = 0; j < 4; j++) {
      const index = (grayCode[i] << 2) | grayCode[j];
      html += `<div class="kmap-cell ${
        currentValues[index] ? "one" : "zero"
      }" onclick="toggleKMapValue(${index})">${currentValues[index]}</div>`;
    }
  }
  html += "</div>";
  container.innerHTML = html;
}

/* ---------- 5 Variable ---------- */
function generate5VarKMap(container) {
  const grayCode = [0, 1, 3, 2];
  let html = `<div class="kmap-5var">`;

  for (let a = 0; a <= 1; a++) {
    html += `<div>
      <h3 style="text-align:center;">A=${a}</h3>
      <div class="kmap" style="grid-template-columns: auto repeat(4,1fr);">`;

    // headers
    html += `<div></div>
      <div class="kmap-header">DE=00</div>
      <div class="kmap-header">DE=01</div>
      <div class="kmap-header">DE=11</div>
      <div class="kmap-header">DE=10</div>`;

    for (let i = 0; i < 4; i++) {
      html += `<div class="kmap-header">BC=${grayCode[i]
        .toString(2)
        .padStart(2, "0")}</div>`;
      for (let j = 0; j < 4; j++) {
        const index = (a << 4) | (grayCode[i] << 2) | grayCode[j];
        html += `<div class="kmap-cell ${
          currentValues[index] ? "one" : "zero"
        }" onclick="toggleKMapValue(${index})">${currentValues[index]}</div>`;
      }
    }
    html += `</div></div>`;
  }

  html += `</div>`;
  container.innerHTML = html;
}

function toggleKMapValue(index) {
  currentValues[index] = currentValues[index] ? 0 : 1;
  generateTruthTable();
  generateKMapDisplay();
  findGroups();
  generateExpressions();
  generateStandardTables();
}

function toggleKMapValue(index) {
  currentValues[index] = currentValues[index] ? 0 : 1;
  generateTruthTable();
  generateKMapDisplay();
  findGroups();
  generateExpressions();
  generateStandardTables();
}
/* ---------- Mini maps for explanations ---------- */
function generateMiniKMap(groupIndex, highlightIndices) {
  let html = "";
  const grayCode = [0, 1, 3, 2];

  if (currentVariables === 2) {
    html +=
      '<div class="group-visualization" style="grid-template-columns: repeat(2,1fr);">';
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const index = (i << 1) | j;
        const isHighlight = highlightIndices.includes(index);
        const colorClass = isHighlight ? `group-${(groupIndex % 8) + 1}` : "";
        html += `<div class="mini-cell ${
          isHighlight ? "highlight" : ""
        } ${colorClass}">
                  ${currentValues[index]}</div>`;
      }
    }
  } else if (currentVariables === 3) {
    html +=
      '<div class="group-visualization" style="grid-template-columns: repeat(4,1fr);">';
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 4; j++) {
        const index = (i << 2) | grayCode[j];
        const isHighlight = highlightIndices.includes(index);
        const colorClass = isHighlight ? `group-${(groupIndex % 8) + 1}` : "";
        html += `<div class="mini-cell ${
          isHighlight ? "highlight" : ""
        } ${colorClass}">
                  ${currentValues[index]}</div>`;
      }
    }
  } else if (currentVariables === 4) {
    html +=
      '<div class="group-visualization" style="grid-template-columns: repeat(4,1fr);">';
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const index = (grayCode[i] << 2) | grayCode[j];
        const isHighlight = highlightIndices.includes(index);
        const colorClass = isHighlight ? `group-${(groupIndex % 8) + 1}` : "";
        html += `<div class="mini-cell ${
          isHighlight ? "highlight" : ""
        } ${colorClass}">
                  ${currentValues[index]}</div>`;
      }
    }
  }
  html += "</div>";
  return html;
}
// ✅ New function here
function applyGroupColors() {
  // Remove existing group classes
  document.querySelectorAll(".kmap-cell").forEach((cell) => {
    for (let i = 1; i <= 8; i++) {
      cell.classList.remove(`group-${i}`);
    }
  });

  // Apply new group colors
  groups.forEach((group, index) => {
    const colorClass = `group-${(index % 8) + 1}`;
    group.indices.forEach((idx) => {
      const cell = findCellByIndex(idx);
      if (cell) {
        cell.classList.add(colorClass);
      }
    });
  });
}

function findCellByIndex(targetIndex) {
  const cells = document.querySelectorAll(".kmap-cell");
  let cellIndex = 0;

  if (currentVariables === 2) {
    const grayCode2 = [0, 1];
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const index = (i << 1) | grayCode2[j];
        if (index === targetIndex) {
          return cells[cellIndex];
        }
        cellIndex++;
      }
    }
  } else if (currentVariables === 3) {
    const grayCode = [0, 1, 3, 2];
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 4; j++) {
        const index = (i << 2) | grayCode[j];
        if (index === targetIndex) {
          return cells[cellIndex];
        }
        cellIndex++;
      }
    }
  } else if (currentVariables === 4) {
    const grayCode = [0, 1, 3, 2];
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const index = (grayCode[i] << 2) | grayCode[j];
        if (index === targetIndex) {
          return cells[cellIndex];
        }
        cellIndex++;
      }
    }
  }
  return null;
}

function findGroups() {
  groups = [];
  const ones = [];

  // Find all 1s
  for (let i = 0; i < currentValues.length; i++) {
    if (currentValues[i] === 1) {
      ones.push(i);
    }
  }

  // Simple grouping algorithm (groups of 4, 2, and singles)
  const used = new Set();

  // Find groups of 4
  for (let i = 0; i < ones.length; i++) {
    if (used.has(ones[i])) continue;
    const group = findGroupOfSize(ones[i], 4, currentVariables);
    if (group && group.every((idx) => ones.includes(idx) && !used.has(idx))) {
      groups.push({ indices: group, size: 4 });
      group.forEach((idx) => used.add(idx));
    }
  }

  // Find groups of 2
  for (let i = 0; i < ones.length; i++) {
    if (used.has(ones[i])) continue;
    const group = findGroupOfSize(ones[i], 2, currentVariables);
    if (group && group.every((idx) => ones.includes(idx) && !used.has(idx))) {
      groups.push({ indices: group, size: 2 });
      group.forEach((idx) => used.add(idx));
    }
  }

  // Add singles
  for (let i = 0; i < ones.length; i++) {
    if (!used.has(ones[i])) {
      groups.push({ indices: [ones[i]], size: 1 });
    }
  }
}

function findGroupOfSize(startIdx, size, variables) {
  // Simplified grouping - this is a basic implementation
  // In a full implementation, you'd want more sophisticated grouping logic
  if (size === 4 && variables >= 3) {
    // Check for 2x2 groups (simplified)
    const candidates = getAdjacentIndices(startIdx, variables);
    if (candidates.length >= 3) {
      return [startIdx, ...candidates.slice(0, 3)];
    }
  } else if (size === 2) {
    const adjacent = getAdjacentIndices(startIdx, variables);
    if (adjacent.length > 0) {
      return [startIdx, adjacent[0]];
    }
  }
  return null;
}

function getAdjacentIndices(index, variables) {
  const adjacent = [];
  for (let i = 0; i < variables; i++) {
    const mask = 1 << i;
    const adjIndex = index ^ mask;
    if (adjIndex < Math.pow(2, variables)) {
      adjacent.push(adjIndex);
    }
  }
  return adjacent;
}

function generateExpressions() {
  const sopTerms = [];
  const posTerms = [];

  // Generate SOP from groups
  groups.forEach((group) => {
    const term = generateSOPTerm(group.indices, currentVariables);
    if (term) sopTerms.push(term);
  });

  // Generate POS from zeros
  const zeros = [];
  for (let i = 0; i < currentValues.length; i++) {
    if (currentValues[i] === 0) {
      zeros.push(i);
    }
  }

  zeros.forEach((zero) => {
    const term = generatePOSTerm(zero, currentVariables);
    if (term) posTerms.push(term);
  });

  // ✅ Define expressions here
  const sopExp = sopTerms.length > 0 ? sopTerms.join(" + ") : "0";
  const posExp = posTerms.length > 0 ? "(" + posTerms.join(")(") + ")" : "1";

  document.getElementById("sopResult").innerHTML = `
    <h3>SOP (Sum of Products)</h3>
    <div class="expression">${sopExp}</div>
  `;
  document.getElementById("posResult").innerHTML = `
    <h3>POS (Product of Sums)</h3>
    <div class="expression">${posExp}</div>
  `;

  generateGroupExplanations();

  // 🟢 now sopExp exists
  generateCircuit(sopExp);
}

function generateSOPTerm(indices, variables) {
  if (indices.length === 0) return null;

  // Find common bits among all indices in the group
  let commonBits = (1 << variables) - 1; // All 1s initially
  let variableBits = 0;

  for (let i = 0; i < variables; i++) {
    const bit = 1 << i;
    const firstBit = indices[0] & bit;
    let allSame = true;

    for (let j = 1; j < indices.length; j++) {
      if ((indices[j] & bit) !== firstBit) {
        allSame = false;
        break;
      }
    }

    if (allSame) {
      variableBits |= firstBit;
    } else {
      commonBits &= ~bit;
    }
  }

  let term = "";
  for (let i = variables - 1; i >= 0; i--) {
    const bit = 1 << i;
    if (commonBits & bit) {
      const varName = String.fromCharCode(65 + (variables - 1 - i));
      if (variableBits & bit) {
        term += varName;
      } else {
        term += varName + "'";
      }
    }
  }

  return term || "1";
}

function generatePOSTerm(index, variables) {
  let term = "";
  for (let i = variables - 1; i >= 0; i--) {
    const bit = (index >> i) & 1;
    const varName = String.fromCharCode(65 + (variables - 1 - i));
    if (term !== "") term += " + ";
    term += bit ? varName + "'" : varName;
  }
  return term;
}

function generateGroupExplanations() {
  const container = document.getElementById("groupExplanations");
  let html = "";

  groups.forEach((group, index) => {
    const colorClass = `group-${(index % 8) + 1}`;
    const term = generateSOPTerm(group.indices, currentVariables);
    html += `<div class="group-explanation">
                    <h4 style="color: var(--group-${(index % 8) + 1});">Group ${
      index + 1
    } (Size: ${group.size}) - Term: ${term}</h4>
                    <p><strong>Indices:</strong> ${group.indices.join(", ")}</p>
                    <p><strong>Binary:</strong> ${group.indices
                      .map((i) => i.toString(2).padStart(currentVariables, "0"))
                      .join(", ")}</p>
                    <p>This group eliminates ${Math.log2(
                      group.size
                    )} variable(s) in the final expression.</p>
                    ${generateMiniKMap(index, group.indices)}
                </div>`;
  });

  if (groups.length === 0) {
    html =
      '<div class="group-explanation"><h4>No Groups Found</h4><p>All minterms are isolated or the function is constant.</p></div>';
  }

  container.innerHTML = html;
}

function generateStandardTables() {
  generateMintermsTable();
  generateMaxtermsTable();
}

function generateMintermsTable() {
  const container = document.getElementById("mintermsTable");
  let html =
    "<table><thead><tr><th>Index</th><th>Binary</th><th>Minterm</th></tr></thead><tbody>";

  for (let i = 0; i < Math.pow(2, currentVariables); i++) {
    if (currentValues[i] === 1) {
      const binary = i.toString(2).padStart(currentVariables, "0");
      let minterm = "";
      for (let j = 0; j < currentVariables; j++) {
        const bit = (i >> (currentVariables - 1 - j)) & 1;
        const varName = String.fromCharCode(65 + j);
        if (minterm !== "") minterm += "";
        minterm += bit ? varName : varName + "'";
      }
      html += `<tr><td>m${i}</td><td>${binary}</td><td>${minterm}</td></tr>`;
    }
  }

  html += "</tbody></table>";
  container.innerHTML = html;
}

function generateMaxtermsTable() {
  const container = document.getElementById("maxtermsTable");
  let html =
    "<table><thead><tr><th>Index</th><th>Binary</th><th>Maxterm</th></tr></thead><tbody>";

  for (let i = 0; i < Math.pow(2, currentVariables); i++) {
    if (currentValues[i] === 0) {
      const binary = i.toString(2).padStart(currentVariables, "0");
      let maxterm = "";
      for (let j = 0; j < currentVariables; j++) {
        const bit = (i >> (currentVariables - 1 - j)) & 1;
        const varName = String.fromCharCode(65 + j);
        if (maxterm !== "") maxterm += " + ";
        maxterm += bit ? varName + "'" : varName;
      }
      html += `<tr><td>M${i}</td><td>${binary}</td><td>(${maxterm})</td></tr>`;
    }
  }

  html += "</tbody></table>";
  container.innerHTML = html;
}

// Initialize with default values
generateKMap();

// ========================================= = = = = =
// other codes

//
// === FILE 1: circuit-generator.js ===
// This file only contains the logic for drawing the JointJS circuit diagram.
//
function generateCircuit(expression) {
  const paperEl = document.getElementById("paper");
  if (!paperEl) return;

  // Reset canvas
  paperEl.innerHTML = "";

  // ---- JointJS setup ----
  const graph = new joint.dia.Graph();
  const paper = new joint.dia.Paper({
    el: paperEl,
    model: graph,
    width: "100%",
    height: 520,
    gridSize: 10,
    drawGrid: true,
    background: { color: "#f9f9fb" },
    interactive: { elementMove: false, linkMove: false, vertexAdd: false }
  });

  // Helpers: ports & links
  const portGroups = {
    in:  { position: { name: "left"  }, attrs: { circle: { r: 3, magnet: true, fill: "#fff", stroke: "#333" } } },
    out: { position: { name: "right" }, attrs: { circle: { r: 3, magnet: true, fill: "#fff", stroke: "#333" } } }
  };
  function linkPorts(sourceEl, sourcePort, targetEl, targetPort) {
    const link = new joint.shapes.standard.Link();
    link.source({ id: sourceEl.id, port: sourcePort });
    link.target({ id: targetEl.id, port: targetPort });
    link.router("manhattan");          // orthogonal wires
    link.connector({ name: "rounded" });
    link.attr("line/strokeWidth", 1.6);
    link.addTo(graph);
    return link;
  }

  // ---- Gate factories (with ports) ----
  function createInput(varName, x, y) {
    const n = new joint.shapes.standard.Circle();
    n.position(x, y);
    n.resize(34, 34);
    n.attr({
      body:  { stroke: "#333", fill: "#fff" },
      label: { text: varName, fontSize: 12 }
    });
    n.set("ports", { groups: { out: portGroups.out }, items: [{ id: "out", group: "out" }] });
    n.addTo(graph);
    return n;
  }

  function createNOT(x, y) {
    const g = new joint.shapes.standard.Polygon();
    // small triangle NOT
    g.resize(28, 22);
    g.position(x, y);
    g.attr({
      body: {
        refPoints: "0,0 28,11 0,22",
        fill: "#fff8dc",
        stroke: "#333"
      }
    });
    // ports
    g.set("ports", {
      groups: {
        in:  { position: { name: "left" },  attrs: { circle: { r: 3, magnet: true, fill: "#fff", stroke: "#333" } } },
        out: { position: { name: "right" }, attrs: { circle: { r: 3, magnet: true, fill: "#fff", stroke: "#333" } } }
      },
      items: [{ id: "in", group: "in" }, { id: "out", group: "out" }]
    });
    // little inversion bubble on output
    const bubble = new joint.shapes.standard.Circle();
    bubble.resize(6, 6);
    bubble.position(x + 28, y + 8);
    bubble.attr({ body: { fill: "#fff", stroke: "#333" } });
    g.addTo(graph);
    bubble.addTo(graph);
    // connect triangle -> bubble as a tiny link so router uses bubble as the output port visually
    const stub = new joint.shapes.standard.Link();
    stub.source({ id: g.id, port: "out" });
    stub.target(bubble);
    stub.attr({ line: { stroke: "#333", strokeWidth: 1 } });
    stub.addTo(graph);
    // expose bubble as the "real" output element to connect from
    g.outputBubble = bubble;
    return g;
  }

  // n-input AND (single block, pill look)
  function createANDn(x, y, nInputs, termLabel) {
    const r = new joint.shapes.standard.Rectangle();
    const height = Math.max(40, 28 + nInputs * 14);
    r.position(x, y - Math.floor(height / 2));
    r.resize(74, height);
    r.attr({
      body:  { fill: "#f6dfbd", stroke: "#333", rx: 18, ry: 18 },
      label: { text: "AND", fontSize: 12, fill: "#333" }
    });
    // label to the right with the product term
    const term = new joint.shapes.standard.TextBlock();
    term.position(x + 90, y - 9);
    term.resize(80, 18);
    term.attr({ label: { text: termLabel || "", fontSize: 12, fill: "#333" }, body: { fill: "transparent", stroke: "transparent" } });
    // ports
    r.set("ports", { groups: portGroups, items: [{ id: "out", group: "out" }] });
    for (let i = 0; i < nInputs; i++) r.addPort({ id: `in${i + 1}`, group: "in" });
    r.addTo(graph);
    term.addTo(graph);
    r.termLabel = term;
    return r;
  }

  // n-input OR (single block)
  function createORn(x, y, nInputs, exprLabel) {
    const r = new joint.shapes.standard.Rectangle();
    const height = Math.max(40, 28 + nInputs * 14);
    r.position(x, y - Math.floor(height / 2));
    r.resize(74, height);
    r.attr({
      body:  { fill: "#cfe9f6", stroke: "#333", rx: 28, ry: 28 },
      label: { text: "OR", fontSize: 12, fill: "#333" }
    });
    // ports
    r.set("ports", { groups: portGroups, items: [{ id: "out", group: "out" }] });
    for (let i = 0; i < nInputs; i++) r.addPort({ id: `in${i + 1}`, group: "in" });
    r.addTo(graph);

    // expression text on the wire
    if (exprLabel) {
      const t = new joint.shapes.standard.TextBlock();
      t.position(x + 90, y - 10);
      t.resize(300, 20);
      t.attr({ label: { text: exprLabel, fontSize: 12 }, body: { fill: "transparent", stroke: "transparent" } });
      t.addTo(graph);
      r.exprText = t;
    }
    return r;
  }

  function createOutput(x, y, name = "F") {
    const o = new joint.shapes.standard.Rectangle();
    o.position(x, y - 15);
    o.resize(40, 30);
    o.attr({ body: { fill: "#fff", stroke: "#333" }, label: { text: name, fontSize: 12 } });
    // input port (left)
    o.set("ports", { groups: { in: portGroups.in }, items: [{ id: "in", group: "in" }] });
    o.addTo(graph);
    return o;
  }

  // ---- Handle constants quickly ----
  if (!expression || expression.trim() === "0" || expression.trim() === "1") {
    const constBox = new joint.shapes.standard.Rectangle();
    constBox.position(120, 200);
    constBox.resize(140, 40);
    constBox.attr({ body: { fill: "#fff", stroke: "#333" }, label: { text: "Constant " + expression, fontSize: 14 } });
    constBox.addTo(graph);
    return;
  }

  // ---- Parse SOP ----
  const terms = expression.split("+").map(t => t.trim()).filter(Boolean);
  const factorsPerTerm = terms.map(t => (t.match(/([A-Z]\'?)/g) || []));
  // collect variables used
  const allVars = Array.from(new Set(factorsPerTerm.flat().map(f => f.replace("'", "")))).sort();

  // where negations are needed
  const needsNot = {};
  factorsPerTerm.flat().forEach(f => { if (f.includes("'")) needsNot[f.replace("'", "")] = true; });

  // ---- Positions (strict) ----
  const X_INPUT = 40;
  const X_NOT   = 140;
  const X_AND   = 320;
  const X_OR    = 520;
  const X_OUT   = 720;

  const INPUT_V_SPACING = 60; // vertical spacing between input symbols A,B,C,…
  const TERM_V_SPACING  = 90; // vertical spacing between product rows

  // Place inputs (A,B,C,…) in fixed rows
  const inputs = {};
  const nots   = {};

  allVars.forEach((v, idx) => {
    const y = 70 + idx * INPUT_V_SPACING;
    const inp = createInput(v, X_INPUT, y);
    inputs[v] = inp;
    if (needsNot[v]) {
      const ng = createNOT(X_NOT, y + 6);
      // Input out -> NOT in
      linkPorts(inp, "out", ng, "in");
      nots[v] = ng; // remember NOT triangle (use its bubble as output)
    }
  });

  // AND gates for each product term (single block with N inputs)
  const andGates = [];
  terms.forEach((term, row) => {
    const factors = factorsPerTerm[row];
    const y = 80 + row * TERM_V_SPACING;
    const andGate = createANDn(X_AND, y, factors.length, term);
    andGates.push(andGate);

    // Connect each factor to a dedicated input port of that AND gate
    factors.forEach((f, i) => {
      const v = f.replace("'", "");
      const useNot = f.includes("'");
      const srcEl = useNot ? (nots[v]?.outputBubble || nots[v]) : inputs[v];
      const srcPort = useNot ? undefined : "out";

      // If we used a NOT, connect from its small bubble (no port id); else from circle 'out'
      if (useNot) {
        const link = new joint.shapes.standard.Link();
        link.source(srcEl);
        link.target({ id: andGate.id, port: `in${i + 1}` });
        link.router("manhattan");
        link.connector({ name: "rounded" });
        link.addTo(graph);
      } else {
        linkPorts(inputs[v], srcPort, andGate, `in${i + 1}`);
      }
    });
  });

  // Single OR that collects all product terms
  const midY = 80 + (andGates.length - 1) * TERM_V_SPACING / 2;
  const orGate = createORn(X_OR, midY, Math.max(andGates.length, 2), expression); // at least 2 ports for nice shape
  andGates.forEach((g, i) => linkPorts(g, "out", orGate, `in${i + 1}`));

  // Output block F
  const out = createOutput(X_OUT, midY, "F");
  linkPorts(orGate, "out", out, "in");
}
