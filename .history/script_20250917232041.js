document.addEventListener("DOMContentLoaded", () => {
  // --- Main Setup & Event Listeners ---
  const solveBtn = document.getElementById("solve-btn");
  const autoSolveCheck = document.getElementById("auto-solve-check");
  const inputs = [
    document.getElementById("variables"),
    document.getElementById("type"),
    document.getElementById("minterms"),
  ];

  // Initialize with default values
  // Make sure to call this *after* all functions are defined (moved to bottom)
  // generateKMap();

  if (solveBtn) {
    solveBtn.addEventListener("click", generateKMap);
  }

  // Auto-solve logic (optional, assuming you add an auto-solve checkbox)
  // inputs.forEach((input) => {
  //   if (input) {
  //     input.addEventListener("input", () => {
  //       // if (autoSolveCheck && autoSolveCheck.checked) {
  //       //   debouncedSolve();
  //       // }
  //     });
  //   }
  // });
  
  // let debounceTimer;
  // const debouncedSolve = () => {
  //   clearTimeout(debounceTimer);
  //   debounceTimer = setTimeout(generateKMap, 300);
  // };


  // --- Core Solver Logic ---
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
    findGroups(); // This will call generateExpressions, which calls generateCircuit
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
    } else if (currentVariables === 5) {
        const grayCode = [0, 1, 3, 2];
        let cellCounter = 0;
         for (let a = 0; a <= 1; a++) { // A=0 plane, then A=1 plane
             for (let i = 0; i < 4; i++) { // BC rows
                for (let j = 0; j < 4; j++) { // DE cols
                    const index = (a << 4) | (grayCode[i] << 2) | grayCode[j];
                    if (index === targetIndex) {
                        return cells[cellCounter];
                    }
                    cellCounter++;
                }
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
    
    if (ones.length === 0) {
        groups = [];
        return;
    }
    
    // This is a placeholder for a real Quine-McCluskey or K-Map grouping algorithm
    // The simple logic provided is incorrect for real simplification.
    // For now, we will use a naive "singles" group just to make expressions work.
    
    // --- THIS IS A SIMPLIFIED PLACEHOLDER ---
    // A full grouping algorithm is much more complex.
    // Let's just group singles for now to demonstrate functionality.
    const used = new Set();

    // Just add all ones as single groups if no complex algorithm is present
    ones.forEach(one => {
        if (!used.has(one)) {
             groups.push({ indices: [one], size: 1 });
             used.add(one);
        }
    });
    
    // NOTE: This will NOT produce a simplified expression. 
    // It will produce the canonical SOP. 
    // The logic in findGroupOfSize and getAdjacentIndices is not a complete solver.
    // We will rely on generateSOPTerm to handle these single-index groups correctly.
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

    // Generate SOP from groups (Canonical since grouping logic is placeholder)
    groups.forEach((group) => {
      const term = generateSOPTerm(group.indices, currentVariables);
      if (term) sopTerms.push(term);
    });

    // Generate POS from zeros (Canonical)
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
    const posExp =
      posTerms.length > 0 ? posTerms.map((t) => `(${t})`).join("") : "1"; // POS terms are multiplied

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
    
    // If it's a single index (our placeholder logic), generate the full minterm
    if (indices.length === 1) {
        const index = indices[0];
        let term = "";
        for (let i = variables - 1; i >= 0; i--) {
            const bit = (index >> i) & 1;
            const varName = String.fromCharCode(65 + (variables - 1 - i));
            term += bit ? varName : varName + "'";
        }
        return term;
    }

    // --- Start of actual grouping logic (for when findGroups is implemented correctly) ---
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
    // --- End of actual grouping logic ---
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
                        .map((i) =>
                          i.toString(2).padStart(currentVariables, "0")
                        )
                        .join(", ")}</p>
                      ${generateMiniKMap(index, group.indices)}
                  </div>`;
    });

    if (groups.length === 0 && currentValues.includes(1)) {
        html =
         '<div class="group-explanation"><h4>No valid groups created</h4><p>The simplified grouping algorithm is a placeholder. Displaying canonical form.</p></div>';
    } else if (groups.length === 0) {
       html =
         '<div class="group-explanation"><h4>Function is 0</h4><p>No 1s selected.</p></div>';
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

  // ========================================= = = = = =
  // Circuit Generator Code
  // ========================================= = = = = =

  function generateCircuit(expression) {
    const paperEl = document.getElementById("paper");
    if (!paperEl) return;

    paperEl.innerHTML = ""; // reset

    const graph = new joint.dia.Graph();
    const paper = new joint.dia.Paper({
      el: paperEl,
      model: graph,
      width: "100%",
      height: 500,
      gridSize: 10,
      drawGrid: { name: "fixedDot", args: { color: "#ddd", scale: 2 } },
      background: { color: "#fafafa" },
      async: true,
      sorting: joint.dia.Paper.sorting.APPROX,
      interactive: { linkMove: false, elementMove: true }, // ✅ allow moving gates
    });

    // ==============================================
    // 🔹 Zoom & Pan
    // ==============================================
    let scale = 1;
    function setScale(s) {
      scale = Math.max(0.4, Math.min(2.5, s));
      paper.scale(scale);
    }

    // zoom with mouse wheel
    paper.el.addEventListener("wheel", function (evt) {
      evt.preventDefault();
      const delta = evt.deltaY < 0 ? 0.1 : -0.1;
      setScale(scale + delta);
    });

    // pan only when dragging blank area
    let panStart = null;
    paper.on("blank:pointerdown", (evt, x, y) => {
      panStart = { x, y, tx: paper.translate().tx, ty: paper.translate().ty };
    });

    // ----------------------------------------------------
    // 🔴 START: UPDATED PANNING LOGIC
    // ----------------------------------------------------
    paper.on("blank:pointermove", (evt, x, y) => {
        if (!panStart) return;

        const dx = x - panStart.x;
        const dy = y - panStart.y;

        const newTx = panStart.tx + dx;
        const newTy = panStart.ty + dy;

        // === FIX: Constrain panning to viewport ===
        const padding = 100; // Allow 100px of padding around the edges
        const viewportWidth = paper.el.clientWidth;
        const viewportHeight = paper.el.clientHeight;
        
        const contentBBox = paper.getContentBBox();
        if (contentBBox.width === 0) { // No content, don't clamp
             paper.translate(newTx, newTy);
             return;
        }

        // Calculate scaled content dimensions
        const scaledContentX = contentBBox.x * scale;
        const scaledContentY = contentBBox.y * scale;
        const scaledContentWidth = contentBBox.width * scale;
        const scaledContentHeight = contentBBox.height * scale;

        // Calculate the translation limits
        // Max Tx (cannot pan further RIGHT than this):
        // We stop when the content's left edge is at the viewport's left edge + padding.
        // (scaledContentX + newTx) <= padding  =>  newTx <= padding - scaledContentX
        const maxTx = padding - scaledContentX;

        // Min Tx (cannot pan further LEFT than this):
        // We stop when the content's right edge is at the viewport's right edge - padding.
        // scaledContentX + scaledContentWidth + newTx >= viewportWidth - padding
        // So: newTx >= viewportWidth - padding - scaledContentX - scaledContentWidth
        const minTx = viewportWidth - padding - scaledContentX - scaledContentWidth;

        // Max Ty (cannot pan further DOWN)
        const maxTy = padding - scaledContentY;

        // Min Ty (cannot pan further UP)
        const minTy = viewportHeight - padding - scaledContentY - scaledContentHeight;
        
        let finalTx = newTx;
        let finalTy = newTy;

        // Apply clamping logic.
        // This math handles both cases (content wider/taller than viewport, and content smaller)
        // by forcing the translation to be between the calculated min/max boundaries.
        finalTx = Math.max(minTx, Math.min(newTx, maxTx));
        finalTy = Math.max(minTy, Math.min(newTy, maxTy));
        
        paper.translate(finalTx, finalTy);
        // === END FIX ===
    });
    // ----------------------------------------------------
    // 🔴 END: UPDATED PANNING LOGIC
    // ----------------------------------------------------


    paper.on("blank:pointerup", () => (panStart = null));

    // reset helper (for external button)
    window.resetView = function () {
      paper.translate(0, 0);
      setScale(1);
    };

    // ==============================================
    // 🔹 Build circuit from expression
    // ==============================================
    if (!expression || expression.trim() === "0" || expression.trim() === "1") {
      graph.addCell(
        new joint.shapes.standard.Rectangle({
          position: { x: 100, y: 200 },
          size: { width: 120, height: 40 },
          attrs: { label: { text: "Constant " + expression, fill: "#000" } },
        })
      );
      return;
    }

    const terms = expression.split("+").map((t) => t.trim());
    const inputNodes = {};

    function createInput(varName) {
      if (inputNodes[varName]) return inputNodes[varName];
      const input = new joint.shapes.standard.Circle();
      input.resize(40, 40);
      input.attr("label/text", varName);
      input.addTo(graph);
      inputNodes[varName] = input;
      return input;
    }

    function createNotGate() {
      const notGate = new joint.shapes.standard.Rectangle();
      notGate.resize(55, 40);
      notGate.attr({
        body: { fill: "#fff3cd", stroke: "#333" },
        label: { text: "NOT", fill: "#333" },
      });
      notGate.addTo(graph);
      return notGate;
    }

    function createAndGate() {
      const andGate = new joint.shapes.standard.Rectangle();
      andGate.resize(70, 40);
      andGate.attr({
        body: { fill: "#e3f2fd", stroke: "#333" },
        label: { text: "AND", fill: "#333" },
      });
      andGate.addTo(graph);
      return andGate;
    }

    function createOrGate() {
      const orGate = new joint.shapes.standard.Rectangle();
      orGate.resize(70, 40);
      orGate.attr({
        body: { fill: "#ffe0b2", stroke: "#333" },
        label: { text: "OR", fill: "#333" },
      });
      orGate.addTo(graph);
      return orGate;
    }

    function connect(source, target) {
      const link = new joint.shapes.standard.Link({
        attrs: { line: { stroke: "#444", strokeWidth: 2 } },
      });
      link.source(source);
      link.target(target);
      link.addTo(graph);
    }

    const andGates = [];

    terms.forEach((term) => {
      // Handle single-literal terms like "A" or "A'"
      if (/^[A-Z]'?$/.test(term)) {
         const varName = term.replace("'", "");
         const isNeg = term.includes("'");
         const inputNode = createInput(varName);
         let source = inputNode;
         
         if (isNeg) {
            const notGate = createNotGate();
            connect(inputNode, notGate);
            source = notGate;
         }
         // Add the source (Input or NOT gate) directly to the list for the final OR gate
         andGates.push(source);
         return; // Skip AND gate creation for this term
      }
      
      // Handle product terms like "AB'"
      const factors = term.match(/([A-Z]\'?)/g) || [];
      if (factors.length === 0) return; // Skip empty/invalid term

      const andGate = createAndGate();
      andGates.push(andGate);

      factors.forEach((f) => {
        const varName = f.replace("'", "");
        const isNeg = f.includes("'");

        const inputNode = createInput(varName);
        let source = inputNode;

        if (isNeg) {
          const notGate = createNotGate();
          connect(inputNode, notGate);
          source = notGate;
        }

        connect(source, andGate);
      });
    });

    // If there's only one term (one AND gate or one literal), bypass the OR gate
    let finalLogicalElement;
    if (andGates.length === 1) {
        finalLogicalElement = andGates[0];
    } else if (andGates.length > 1) {
        const orGate = createOrGate();
        andGates.forEach((gate) => connect(gate, orGate));
        finalLogicalElement = orGate;
    } else {
        // No valid terms found (expression was likely just "0" or handled above)
        return;
    }


    const out = new joint.shapes.standard.Rectangle();
    out.resize(40, 30);
    out.attr("label/text", "F");
    out.addTo(graph);
    connect(finalLogicalElement, out);

    // ==============================================
    // 🔹 Auto-layout once (using dagre)
    // ==============================================
    if (joint.layout && joint.layout.DirectedGraph) {
      joint.layout.DirectedGraph.layout(graph, {
        setLinkVertices: true,
        rankDir: "LR",
        marginX: 40,
        marginY: 40,
        rankSep: 100,
        nodeSep: 60,
        edgeSep: 30,
      });
    }
  }

  // Initial load
  generateKMap();
});