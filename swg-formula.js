/* Shared formula renderer for STUDY WITH GIAHUNG (index.html + admin.html) */
(function (global) {
  function swgEscHtml(s) {
      return String(s || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function swgRenderFormulaHtml(raw) {
      if (!raw) return "";
      let s = String(raw).trim();

      // 1. Protect explicit blank tokens [[BLANK:idx]]
      const blanks = [];
      s = s.replace(/\[\[BLANK:(\d+)\]\]/g, (_, idx) => {
        blanks.push(idx);
        return `@@SWGBLANK${blanks.length - 1}@@`;
      });

      // 2. Replace Greek, arrows, logic & math symbols (longest tokens first)
      s = s
        .replace(/<=>/g, "⇔")
        .replace(/=>/g, "⇒")
        .replace(/<->/g, "↔")
        .replace(/->/g, "→")
        .replace(/<=/g, "≤")
        .replace(/>=/g, "≥")
        .replace(/!=/g, "≠")
        .replace(/~=/g, "≈")
        .replace(/\+\-/g, "±")
        .replace(/\\approx\b|\bapprox\b/g, "≈")
        .replace(/\\equiv\b|\bequiv\b/g, "≡")
        .replace(/\\infty\b|\binfty\b/g, "∞")
        .replace(/\\sum\b|\bsum\b/g, "∑")
        .replace(/\\int\b/g, "∫")
        .replace(/\\perp\b/g, "⊥")
        .replace(/\\angle\b/g, "∠")
        .replace(/\\in\b/g, "∈")
        .replace(/\\subset\b/g, "⊂")
        .replace(/\\cup\b/g, "∪")
        .replace(/\\cap\b/g, "∩")
        .replace(/\\deg\b/g, "°")
        .replace(/\\Delta\b|\bDelta(?=_|\b)/g, "Δ")
        .replace(/\\Sigma\b|\bSigma\b/g, "Σ")
        .replace(/\\Omega\b|\bOmega\b/g, "Ω")
        .replace(/\\pi\b|\bpi\b/gi, "π")
        .replace(/\\alpha\b|\balpha\b/gi, "α")
        .replace(/\\beta\b|\bbeta\b/gi, "β")
        .replace(/\\gamma\b|\bgamma\b/gi, "γ")
        .replace(/\\delta\b|\bdelta\b/g, "δ")
        .replace(/\\theta\b|\btheta\b/gi, "θ")
        .replace(/\\phi\b|\bphi\b/gi, "φ")
        .replace(/\\sigma\b|\bsigma\b/g, "σ")
        .replace(/\\lambda\b|\blambda\b/gi, "λ")
        .replace(/\\omega\b|\bomega\b/g, "ω")
        .replace(/\\mu\b|\bmu\b/g, "μ")
        .replace(/\\rho\b|\brho\b/g, "ρ")
        .replace(/\\tau\b|\btau\b/g, "τ")
        .replace(/\\eta\b|\beta\b/g, "η")
        .replace(/\\varepsilon\b|\\epsilon\b|\bepsilon\b/g, "ε")
        .replace(/\\times\b/g, "×")
        .replace(/\\cdot\b/g, "·")
        .replace(/\s*\*\s*/g, " × ");

      // 3. Escape HTML safely
      s = swgEscHtml(s);

      // 4. Helper to stash generated HTML tags as safe placeholders so fractions/subscripts never corrupt tags
      const stash = [];
      const put = (html) => {
        const id = stash.length;
        stash.push(html);
        return `@@SWGSTASH${id}@@`;
      };

      // 7. Superscripts & Subscripts FIRST (before fractions so N_A, Q_1, x^2 work inside fractions!)
      //    H_2O -> H<sub>2</sub>O (digits stop at uppercase letter), N_A -> N<sub>A</sub>, x_{n+1} -> x<sub>n+1</sub>
      s = s.replace(/\^\{([^{}]+)\}/g, (_, e) => put(`<sup>${e}</sup>`));
      s = s.replace(/\^([A-Za-z0-9+\-πΔ]+)/g, (_, e) => put(`<sup>${e}</sup>`));
      s = s.replace(/_\{([^{}]+)\}/g, (_, b) => put(`<sub>${b}</sub>`));
      s = s.replace(/_(\d+|[A-Za-z][A-Za-z0-9]*)/g, (_, b) => put(`<sub>${b}</sub>`));

      // 5. Convert \frac{num}{den} (up to 3 passes for nested fractions)
      for (let pass = 0; pass < 3; pass++) {
        s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, (_, num, den) =>
          put(`<span class="swg-frac"><span class="swg-num">${num.trim()}</span><span class="swg-den">${den.trim()}</span></span>`)
        );
      }

      // 6. Roots: \sqrt{x}, sqrt(x), √(x), cbrt(x)
      s = s.replace(/(?:\\sqrt|sqrt)\{([^{}]+)\}/gi, (_, inner) =>
        put(`<span class="swg-sqrt-wrap"><span class="swg-sqrt-rad">√</span><span class="swg-sqrt-body">${inner.trim()}</span></span>`)
      );
      s = s.replace(/(?:sqrt|√)\(([^()]+)\)/gi, (_, inner) =>
        put(`<span class="swg-sqrt-wrap"><span class="swg-sqrt-rad">√</span><span class="swg-sqrt-body">${inner.trim()}</span></span>`)
      );
      s = s.replace(/cbrt\(([^()]+)\)/gi, (_, inner) =>
        put(`<span class="swg-sqrt-wrap"><span class="swg-sqrt-rad">∛</span><span class="swg-sqrt-body">${inner.trim()}</span></span>`)
      );

      // 8. Stacked Fractions (supports spaces around "/" AND parenthesized expressions!)
      //    (a + b) / (c + d)
      s = s.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g, (_, num, den) =>
        put(`<span class="swg-frac"><span class="swg-num">${num.trim()}</span><span class="swg-den">${den.trim()}</span></span>`)
      );
      //    (Q + Q1) / N  or  (Q + Q1 )/ N
      s = s.replace(/\(([^()]+)\)\s*\/\s*([^\s=+\-×·(),.;]+)/g, (_, num, den) =>
        put(`<span class="swg-frac"><span class="swg-num">${num.trim()}</span><span class="swg-den">${den.trim()}</span></span>`)
      );
      //    a / (b + c)
      s = s.replace(/([^\s=+\-×·(),.;]+)\s*\/\s*\(([^()]+)\)/g, (_, num, den) =>
        put(`<span class="swg-frac"><span class="swg-num">${num.trim()}</span><span class="swg-den">${den.trim()}</span></span>`)
      );
      //    Simple token / token (including stashed subscripts/superscripts like N_A / 2 or x^2 / y)
      s = s.replace(/(^|[\s=+\-×·(])([^\s=+\-×·(),.;\/]+)\s*\/\s*([^\s=+\-×·(),.;\/]+)(?=$|[\s=+\-×·),.;])/g,
        (_, lead, num, den) => `${lead}${put(`<span class="swg-frac"><span class="swg-num">${num.trim()}</span><span class="swg-den">${den.trim()}</span></span>`)}`
      );

      // 9. Unstash nested HTML (reverse order so inner sub/sup inside fractions expand cleanly)
      for (let i = stash.length - 1; i >= 0; i--) {
        s = s.replace(new RegExp(`@@SWGSTASH${i}@@`, "g"), stash[i]);
      }

      // 10. Restore explicit blank slots
      s = s.replace(/@@SWGBLANK(\d+)@@/g, (_, bi) => {
        const idx = blanks[Number(bi)] || bi;
        return `<span class="swg-blank-slot" data-fblank="${idx}" tabindex="0" role="button" aria-label="Ô trống ${Number(idx)+1}">?</span>`;
      });

      return `<span class="swg-formula">${s}</span>`;
    }

  function _swgConvertLatexExpr(expr) {
    let s = String(expr || "");
    const stash = [];
    const put = (html) => {
      const id = stash.length;
      stash.push(html);
      return `@@SWGFRT${id}@@`;
    };

    // Unwrap text/chemical wrappers (repeat for simple nesting)
    for (let p = 0; p < 3; p++) {
      s = s.replace(/\\(?:text|mathrm|mathbf|mathit|operatorname|ce|textbf|textit)\{([^{}]*)\}/g, "$1");
    }

    // Remove common LaTeX sizing/spacing commands
    s = s
      .replace(/\\left\b|\\right\b/g, "")
      .replace(/\\[,;:!]/g, " ")
      .replace(/\\quad\b|\\qquad\b/g, "  ");

    // Handle degree superscripts ^\circ, ^{\circ}
    s = s.replace(/\^\s*\{\s*\\circ\s*\}|\^\s*\\circ\b/g, "°");

    // Symbols, arrows, logic, operators, Greek letters (longest first)
    const symMap = [
      ["\\rightleftharpoons", "⇌"],
      ["\\Longleftrightarrow", "⇔"],
      ["\\Leftrightarrow", "⇔"],
      ["\\longrightarrow", "→"],
      ["\\longleftarrow", "←"],
      ["\\Longrightarrow", "⇒"],
      ["\\Longleftarrow", "⇐"],
      ["\\leftrightarrow", "↔"],
      ["\\rightarrow", "→"],
      ["\\leftarrow", "←"],
      ["\\Rightarrow", "⇒"],
      ["\\Leftarrow", "⇐"],
      ["\\uparrow", "↑"],
      ["\\downarrow", "↓"],
      ["\\therefore", "∴"],
      ["\\because", "∵"],
      ["\\varepsilon", "ε"],
      ["\\varphi", "φ"],
      ["\\triangle", "△"],
      ["\\parallel", "∥"],
      ["\\approx", "≈"],
      ["\\equiv", "≡"],
      ["\\infty", "∞"],
      ["\\degree", "°"],
      ["\\notin", "∉"],
      ["\\subset", "⊂"],
      ["\\subseteq", "⊆"],
      ["\\supset", "⊃"],
      ["\\supseteq", "⊇"],
      ["\\forall", "∀"],
      ["\\exists", "∃"],
      ["\\cdots", "…"],
      ["\\ldots", "…"],
      ["\\dots", "…"],
      ["\\times", "×"],
      ["\\cdot", "·"],
      ["\\div", "÷"],
      ["\\neq", "≠"],
      ["\\leq", "≤"],
      ["\\geq", "≥"],
      ["\\perp", "⊥"],
      ["\\angle", "∠"],
      ["\\Delta", "Δ"],
      ["\\Sigma", "Σ"],
      ["\\Omega", "Ω"],
      ["\\Theta", "Θ"],
      ["\\Lambda", "Λ"],
      ["\\Gamma", "Γ"],
      ["\\alpha", "α"],
      ["\\beta", "β"],
      ["\\gamma", "γ"],
      ["\\delta", "δ"],
      ["\\theta", "θ"],
      ["\\lambda", "λ"],
      ["\\sigma", "σ"],
      ["\\omega", "ω"],
      ["\\zeta", "ζ"],
      ["\\epsilon", "ε"],
      ["\\circ", "°"],
      ["\\deg", "°"],
      ["\\sum", "∑"],
      ["\\int", "∫"],
      ["\\cup", "∪"],
      ["\\cap", "∩"],
      ["\\phi", "φ"],
      ["\\Phi", "Φ"],
      ["\\Psi", "Ψ"],
      ["\\psi", "ψ"],
      ["\\chi", "χ"],
      ["\\rho", "ρ"],
      ["\\tau", "τ"],
      ["\\eta", "η"],
      ["\\mu", "μ"],
      ["\\nu", "ν"],
      ["\\xi", "ξ"],
      ["\\pi", "π"],
      ["\\Pi", "Π"],
      ["\\pm", "±"],
      ["\\mp", "∓"],
      ["\\ne", "≠"],
      ["\\le", "≤"],
      ["\\ge", "≥"],
      ["\\in", "∈"],
      ["\\to", "→"]
    ];
    for (const [k, v] of symMap) {
      s = s.split(k).join(v);
    }

    // ASCII arrows & comparisons (safe outside HTML tags)
    s = s
      .replace(/&lt;=&gt;/g, "⇔")
      .replace(/&lt;-&gt;/g, "↔")
      .replace(/=&gt;/g, "⇒")
      .replace(/-&gt;/g, "→")
      .replace(/&lt;=/g, "≤")
      .replace(/&gt;=/g, "≥")
      .replace(/!=/g, "≠")
      .replace(/~=/g, "≈")
      .replace(/\+-/g, "±");

    // Plain Greek & math words WITHOUT backslash (Unicode-safe boundaries so Vietnamese words stay intact)
    const plainGreek = [
      ["varepsilon", "ε"],
      ["varphi", "φ"],
      ["epsilon", "ε"],
      ["lambda", "λ"],
      ["Lambda", "Λ"],
      ["alpha", "α"],
      ["gamma", "γ"],
      ["delta", "δ"],
      ["Delta", "Δ"],
      ["theta", "θ"],
      ["Theta", "Θ"],
      ["sigma", "σ"],
      ["Sigma", "Σ"],
      ["omega", "ω"],
      ["Omega", "Ω"],
      ["beta", "β"],
      ["zeta", "ζ"],
      ["rho", "ρ"],
      ["tau", "τ"],
      ["Phi", "Φ"],
      ["Psi", "Ψ"],
      ["psi", "ψ"],
      ["approx", "≈"],
      ["infty", "∞"]
    ];
    for (const [word, sym] of plainGreek) {
      const re = new RegExp(`(?<!\\p{L})${word}(?!\\p{L})`, "gu");
      s = s.replace(re, sym);
    }
    // Plain "pi" (including 2pi, 3pi, pi/2) without breaking words like "pin", "pisa", "copy"
    s = s.replace(/(?<!\p{L})pi(?!\p{L})/gu, "π");
    // Avoid colliding with common Vietnamese words ("phi kim", "mu bàn tay", "xi măng"):
    // only convert phi/mu/nu/eta when clearly used in math (with =, _, ^, or inside trig/parens)
    s = s.replace(/(?<!\p{L})(phi|mu|nu|eta)(?=\s*[_^=+\-*/)]|\d)/gu, (_, w) => {
      return ({ phi: "φ", mu: "μ", nu: "ν", eta: "η" })[w] || w;
    });
    s = s.replace(/(\b(?:sin|cos|tan|cot)\s*\(\s*)phi(\s*\))/gi, "$1φ$2");
    // Also convert "2pi", "3pi" etc. where digit precedes "pi"
    s = s.replace(/(\d)\s*pi(?!\p{L})/gu, "$1π");


    // Superscripts & Subscripts FIRST (so x^2 inside \sqrt{x^2+1} or \frac{x^2}{y_1} renders cleanly!)
    s = s.replace(/\^\{([^{}]+)\}/g, (_, e) => put(`<sup>${e}</sup>`));
    s = s.replace(/_\{([^{}]+)\}/g, (_, b) => put(`<sub>${b}</sub>`));
    s = s.replace(/([\p{L}0-9)\]}@])\^(\d+[+\-]?|[+\-]|[A-Za-z])/gu, (_, pre, e) => `${pre}${put(`<sup>${e}</sup>`)}`);
    s = s.replace(/([\p{L}0-9)\]}@])_(\d+)(?![a-z])/gu, (_, pre, b) => `${pre}${put(`<sub>${b}</sub>`)}`);
    s = s.replace(/([\p{L}0-9)\]}@])_([A-Za-z])(?![A-Za-z])/gu, (_, pre, b) => `${pre}${put(`<sub>${b}</sub>`)}`);

    // Roots: \sqrt[n]{x} and \sqrt{x}
    for (let p = 0; p < 3; p++) {
      s = s.replace(/\\sqrt\[([^\[\]]+)\]\{([^{}]+)\}/g, (_, n, inner) =>
        put(`<span class="swg-sqrt-wrap"><sup class="swg-sqrt-deg" style="font-size:0.7em;">${n.trim()}</sup><span class="swg-sqrt-rad">√</span><span class="swg-sqrt-body">${inner.trim()}</span></span>`)
      );
      s = s.replace(/\\sqrt\{([^{}]+)\}/g, (_, inner) =>
        put(`<span class="swg-sqrt-wrap"><span class="swg-sqrt-rad">√</span><span class="swg-sqrt-body">${inner.trim()}</span></span>`)
      );
    }

    // Fractions: \frac, \dfrac, \tfrac (3 passes for nested fractions)
    for (let p = 0; p < 3; p++) {
      s = s.replace(/\\[dt]?frac\{([^{}]+)\}\{([^{}]+)\}/g, (_, num, den) =>
        put(`<span class="swg-frac"><span class="swg-num">${num.trim()}</span><span class="swg-den">${den.trim()}</span></span>`)
      );
    }


    // Auto-detect plain chemical formulas without LaTeX/underscores:
    // e.g. (C17H33COO)3C3H5 -> (C<sub>17</sub>H<sub>33</sub>COO)<sub>3</sub>C<sub>3</sub>H<sub>5</sub>
    //      H2SO4 -> H<sub>2</sub>SO<sub>4</sub>, Ca(OH)2 -> Ca(OH)<sub>2</sub>, O2 -> O<sub>2</sub>
    const _chemElemRe = /^(?:(?:[A-Z][a-z]?\d*)|\((?:[A-Z][a-z]?\d*)+\)\d*)+$/;
    const _diatomicSet = new Set(["O2", "O3", "H2", "N2", "F2", "Cl2", "Br2", "I2", "P4", "S8"]);
    const _validElems = new Set([
      "H","He","Li","Be","B","C","N","O","F","Ne","Na","Mg","Al","Si","P","S","Cl","Ar",
      "K","Ca","Sc","Ti","V","Cr","Mn","Fe","Co","Ni","Cu","Zn","Ga","Ge","As","Se","Br","Kr",
      "Rb","Sr","Y","Zr","Nb","Mo","Tc","Ru","Rh","Pd","Ag","Cd","In","Sn","Sb","Te","I","Xe",
      "Cs","Ba","La","Ce","Pt","Au","Hg","Tl","Pb","Bi","Po","At","Rn","Fr","Ra","Ac","Th","U"
    ]);
    function _isValidChemToken(tok) {
      if (!tok || !/\d/.test(tok)) return false;
      if (_diatomicSet.has(tok)) return true;
      if (!_chemElemRe.test(tok)) return false;
      // Extract all element symbols and verify they're real periodic table elements
      const elems = tok.match(/[A-Z][a-z]?/g) || [];
      if (elems.length < 2) return false;
      // Avoid matching common code/class tokens with digits before letters like "12A1" (already rejected by regex)
      // Also avoid single uppercase + digit + single uppercase? e.g. "C1H"? real chem is fine;
      // Reject if every element is missing from table
      for (const el of elems) {
        if (!_validElems.has(el)) return false;
      }
      return true;
    }
    s = s.replace(/(?<![\p{L}@>])(\d*)((?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*)+)(?![\p{L}\d@<])/gu, (full, coef, formula) => {
      if (!_isValidChemToken(formula)) return full;
      return coef + put(formula.replace(/([A-Za-z\)])(\d+)/g, "$1<sub>$2</sub>"));
    });

    // Unstash nested tags in reverse order
    for (let i = stash.length - 1; i >= 0; i--) {
      s = s.replace(new RegExp(`@@SWGFRT${i}@@`, "g"), stash[i]);
    }
    return s;
  }

  function swgFormatRichText(raw) {
    if (raw === null || raw === undefined) return "";
    const str = String(raw);
    if (!str) return "";
    // Fast path: skip only if no LaTeX, no math delimiters, no ASCII arrows/cmp, and no Greek keywords
    if (!/[\\$^_<>!=~+\-]|[A-Z][a-z]?\d|\)\d|alpha|beta|gamma|delta|epsilon|lambda|theta|sigma|omega|zeta|rho|tau|phi|psi|mu|nu|eta|approx|infty|pi/i.test(str)) {
      return swgEscHtml(str);
    }
    let s = swgEscHtml(str);

    // Protect explicit math delimiters first: $$...$$, \[...\], \(...\), $...$
    const blocks = [];
    const stashBlock = (inner) => {
      const id = blocks.length;
      blocks.push(`<span class="swg-formula">${_swgConvertLatexExpr(inner)}</span>`);
      return `@@SWGMATH${id}@@`;
    };
    s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => stashBlock(m));
    s = s.replace(/\\\[([\s\S]+?)\\\]/g, (_, m) => stashBlock(m));
    s = s.replace(/\\\(([\s\S]+?)\\\)/g, (_, m) => stashBlock(m));
    s = s.replace(/\$([^$\n]+?)\$/g, (_, m) => stashBlock(m));

    // Also render bare LaTeX & chem formulas outside $...$ (e.g. \text{HCOOC}_2\text{H}_5)
    s = _swgConvertLatexExpr(s);

    // Restore explicit math blocks
    for (let i = blocks.length - 1; i >= 0; i--) {
      s = s.replace(new RegExp(`@@SWGMATH${i}@@`, "g"), blocks[i]);
    }
    return s;
  }

  global.swgEscHtml = swgEscHtml;
  global.swgRenderFormulaHtml = swgRenderFormulaHtml;
  global.swgFormatRichText = swgFormatRichText;
})(typeof window !== "undefined" ? window : globalThis);
