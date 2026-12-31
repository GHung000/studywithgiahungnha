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

  const _SWG_PLAIN_GREEK_RES = [
    ["varepsilon", "ε"], ["varphi", "φ"], ["epsilon", "ε"], ["lambda", "λ"], ["Lambda", "Λ"],
    ["alpha", "α"], ["gamma", "γ"], ["delta", "δ"], ["Delta", "Δ"], ["theta", "θ"], ["Theta", "Θ"],
    ["sigma", "σ"], ["Sigma", "Σ"], ["omega", "ω"], ["Omega", "Ω"], ["beta", "β"], ["zeta", "ζ"],
    ["rho", "ρ"], ["tau", "τ"], ["Phi", "Φ"], ["Psi", "Ψ"], ["psi", "ψ"], ["approx", "≈"], ["infty", "∞"]
  ].map(([w, sym]) => [new RegExp(`(?<!\\p{L})${w}(?!\\p{L})`, "gu"), sym]);
  const _SWG_FMT_CACHE = new Map();
  const _SWG_FMT_CACHE_MAX = 300;

  function _swgConvertLatexExpr(expr, inMathMode = false) {
    let s = String(expr || "");
    const stash = [];
    const put = (html) => {
      const id = stash.length;
      stash.push(html);
      return `@@SWGFRT${id}@@`;
    };

    // 0. Normalize double-escaped LaTeX backslashes from JSON imports (e.g. \\frac -> \frac)
    s = s.replace(/\\\\(?=[A-Za-z{}_^])/g, "\\");

    // 0b. Piecewise / systems of equations (BEFORE \\ spacing replacement!)
    s = s.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (_, body) => {
      const rows = body.split(/\\\\/).map((r) => r.replace(/&amp;|&/g, " ").trim()).filter(Boolean);
      return put(`<span style="display:inline-flex; align-items:center; vertical-align:middle; gap:3px;"><span style="font-size:1.5em; line-height:1;">{</span><span style="display:inline-flex; flex-direction:column; text-align:left; font-size:0.92em; line-height:1.25;">${rows.map((r) => `<span>${r}</span>`).join("")}</span></span>`);
    });

    // 1. Escaped literal braces/percent
    s = s.replace(/\\%/g, "%").replace(/\\&amp;/g, "&amp;");

    // 2. Strip sizing & spacing commands
    s = s
      .replace(/\\(?:left|right|big|Big|bigg|Bigg|bigl|bigr|Bigl|Bigr|displaystyle|textstyle|scriptstyle|limits|nolimits)\b/g, "")
      .replace(/\\(?:quad|qquad)\b/g, "  ")
      .replace(/\\[,;:! ]/g, " ");

    // 3. Blackboard bold sets (\mathbb{R}, \mathbb{N}, ...)
    const bbMap = { R: "ℝ", N: "ℕ", Z: "ℤ", Q: "ℚ", C: "ℂ", P: "ℙ", E: "𝔼" };
    s = s.replace(/\\mathbb\{([RNZQCPE])\}/g, (_, ch) => bbMap[ch] || ch);

    // 4. Accents & vectors: \vec, \overrightarrow, \overline, \bar, \widehat, \hat, \dot, \ddot
    s = s.replace(/\\(?:overrightarrow|vec)\{([^{}]+)\}/g, (_, inner) =>
      put(`<span style="position:relative; display:inline-block; padding-top:0.15em;">${inner.trim()}<span style="position:absolute; left:50%; top:-0.42em; transform:translateX(-50%); font-size:0.68em; line-height:1;">→</span></span>`)
    );
    s = s.replace(/\\vec\s*([A-Za-z])/g, (_, ch) =>
      put(`<span style="position:relative; display:inline-block; padding-top:0.15em;">${ch}<span style="position:absolute; left:50%; top:-0.42em; transform:translateX(-50%); font-size:0.68em; line-height:1;">→</span></span>`)
    );
    s = s.replace(/\\(?:overline|bar)\{([^{}]+)\}/g, (_, inner) =>
      put(`<span style="text-decoration:overline;">${inner.trim()}</span>`)
    );
    s = s.replace(/\\bar\s*([A-Za-z])/g, (_, ch) =>
      put(`<span style="text-decoration:overline;">${ch}</span>`)
    );
    s = s.replace(/\\(?:widehat|hat)\{([^{}]+)\}/g, (_, inner) =>
      put(`<span style="position:relative; display:inline-block; padding-top:0.15em;">${inner.trim()}<span style="position:absolute; left:50%; top:-0.46em; transform:translateX(-50%); font-size:0.75em; line-height:1;">ˆ</span></span>`)
    );
    s = s.replace(/\\ddot\{([^{}]+)\}/g, (_, inner) => `${inner.trim()}\u0308`);
    s = s.replace(/\\dot\{([^{}]+)\}/g, (_, inner) => `${inner.trim()}\u0307`);

    // 5. Unwrap text/font/chemical wrappers (nested up to 4 passes)
    for (let p = 0; p < 4; p++) {
      s = s.replace(/\\(?:text|mathrm|mathbf|mathit|mathsf|mathtt|mathcal|operatorname|ce|textbf|textit|textrm|underline|boxed)\{([^{}]*)\}/g, "$1");
    }

    // 6. Standard math function names (remove backslash cleanly)
    s = s.replace(/\\(arcsin|arccos|arctan|sinh|cosh|tanh|sin|cos|tan|cot|sec|csc|log|ln|lg|exp|lim|sup|inf|max|min|det|dim|ker|gcd|lcm|mod|bmod|deg|arg)(?![A-Za-z])/g, "$1");

    // 7. Handle degree superscripts ^\circ, ^{\circ}
    s = s.replace(/\^\s*\{\s*\\circ\s*\}|\^\s*\\circ\b/g, "°");
    s = s.replace(/\\not\s*\\in\b/g, "∉").replace(/\\not\s*=/g, "≠");

    // 8. Comprehensive LaTeX symbols, arrows, operators & Greek letters (longest first!)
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
      ["\\implies", "⇒"],
      ["\\nparallel", "∦"],
      ["\\varepsilon", "ε"],
      ["\\varnothing", "∅"],
      ["\\therefore", "∴"],
      ["\\because", "∵"],
      ["\\triangle", "△"],
      ["\\parallel", "∥"],
      ["\\emptyset", "∅"],
      ["\\setminus", "∖"],
      ["\\subseteq", "⊆"],
      ["\\supseteq", "⊇"],
      ["\\uparrow", "↑"],
      ["\\downarrow", "↓"],
      ["\\nearrow", "↗"],
      ["\\searrow", "↘"],
      ["\\nexists", "∄"],
      ["\\partial", "∂"],
      ["\\approx", "≈"],
      ["\\propto", "∝"],
      ["\\bullet", "·"],
      ["\\degree", "°"],
      ["\\mapsto", "↦"],
      ["\\varphi", "φ"],
      ["\\square", "□"],
      ["\\forall", "∀"],
      ["\\exists", "∃"],
      ["\\iiint", "∭"],
      ["\\iint", "∬"],
      ["\\oint", "∮"],
      ["\\equiv", "≡"],
      ["\\infty", "∞"],
      ["\\simeq", "≃"],
      ["\\notin", "∉"],
      ["\\nabla", "∇"],
      ["\\hbar", "ℏ"],
      ["\\oplus", "⊕"],
      ["\\otimes", "⊗"],
      ["\\prime", "′"],
      ["\\cdotp", "·"],
      ["\\cdots", "…"],
      ["\\ldots", "…"],
      ["\\vdots", "⋮"],
      ["\\ddots", "⋱"],
      ["\\times", "×"],
      ["\\cdot", "·"],
      ["\\cong", "≅"],
      ["\\perp", "⊥"],
      ["\\angle", "∠"],
      ["\\star", "⋆"],
      ["\\prod", "∏"],
      ["\\dots", "…"],
      ["\\div", "÷"],
      ["\\neq", "≠"],
      ["\\leq", "≤"],
      ["\\geq", "≥"],
      ["\\iff", "⇔"],
      ["\\sim", "∼"],
      ["\\ell", "ℓ"],
      ["\\int", "∫"],
      ["\\sum", "∑"],
      ["\\cup", "∪"],
      ["\\cap", "∩"],
      ["\\ast", "∗"],
      ["\\subset", "⊂"],
      ["\\supset", "⊃"],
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
      ["\\ll", "≪"],
      ["\\gg", "≫"],
      ["\\in", "∈"],
      ["\\to", "→"]
    ];
    for (const [k, v] of symMap) {
      s = s.split(k).join(v);
    }

    // 9. ASCII arrows & comparisons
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

    // 10. Plain Greek & math words WITHOUT backslash (Unicode-safe boundaries so Vietnamese prose stays intact)
    for (let i = 0; i < _SWG_PLAIN_GREEK_RES.length; i++) {
      s = s.replace(_SWG_PLAIN_GREEK_RES[i][0], _SWG_PLAIN_GREEK_RES[i][1]);
    }
    s = s.replace(/(?<!\p{L})pi(?!\p{L})/gu, "π");
    s = s.replace(/(\d)\s*pi(?!\p{L})/gu, "$1π");
    s = s.replace(/(?<!\p{L})(phi|mu|nu|eta)(?=\s*[_^=+\-*/)]|\d)/gu, (_, w) => ({ phi: "φ", mu: "μ", nu: "ν", eta: "η" })[w] || w);
    s = s.replace(/(\b(?:sin|cos|tan|cot)\s*\(\s*)phi(\s*\))/gi, "$1φ$2");

    // 11. Superscripts & Subscripts FIRST (supports Greek/Unicode letters, braced expressions, ions, negative exponents)
    s = s.replace(/\^\{([^{}]+)\}/g, (_, e) => put(`<sup>${e}</sup>`));
    s = s.replace(/_\{([^{}]+)\}/g, (_, b) => put(`<sub>${b}</sub>`));
    s = s.replace(/([\p{L}0-9)\]}@])\^(\d+[+\-]?|[+\-]|[A-Za-z])/gu, (_, pre, e) => `${pre}${put(`<sup>${e}</sup>`)}`);
    s = s.replace(/([\p{L}0-9)\]}@])_(\d+)(?![a-z])/gu, (_, pre, b) => `${pre}${put(`<sub>${b}</sub>`)}`);
    s = s.replace(/([\p{L}0-9)\]}@])_([A-Za-z])(?![A-Za-z])/gu, (_, pre, b) => `${pre}${put(`<sub>${b}</sub>`)}`);

    // 11b. Reaction arrows with conditions: \xrightarrow{t°}, \overset{xt}{\rightarrow}
    s = s.replace(/\\xrightarrow\[([^\[\]]*)\]\{([^{}]*)\}/g, (_, bot, top) =>
      put(`<span style="display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; line-height:1; margin:0 2px;"><span style="font-size:0.65em;">${top.trim()}</span><span>→</span>${bot.trim() ? `<span style="font-size:0.65em;">${bot.trim()}</span>` : ""}</span>`)
    );
    s = s.replace(/\\xrightarrow\{([^{}]*)\}/g, (_, top) =>
      put(`<span style="display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; line-height:1; margin:0 2px;"><span style="font-size:0.65em;">${top.trim()}</span><span>→</span></span>`)
    );
    s = s.replace(/\\overset\{([^{}]*)\}\{([^{}]*)\}/g, (_, top, base) =>
      put(`<span style="display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; line-height:1; margin:0 1px;"><span style="font-size:0.65em;">${top.trim()}</span><span>${base.trim()}</span></span>`)
    );
    s = s.replace(/\\binom\{([^{}]*)\}\{([^{}]*)\}/g, (_, n, k) =>
      put(`<span style="display:inline-flex; align-items:center; vertical-align:middle;">(<span style="display:inline-flex; flex-direction:column; align-items:center; font-size:0.8em; line-height:1.05; margin:0 1px;"><span>${n.trim()}</span><span>${k.trim()}</span></span>)</span>`)
    );

    // 11c. Plain sqrt(...) and cbrt(...) outside LaTeX backslash
    s = s.replace(/(?<![\p{L}\\])sqrt\(([^()]+)\)/giu, (_, inner) =>
      put(`<span class="swg-sqrt-wrap"><span class="swg-sqrt-rad">√</span><span class="swg-sqrt-body">${inner.trim()}</span></span>`)
    );
    s = s.replace(/(?<![\p{L}\\])cbrt\(([^()]+)\)/giu, (_, inner) =>
      put(`<span class="swg-sqrt-wrap"><sup class="swg-sqrt-deg" style="font-size:0.7em;">3</sup><span class="swg-sqrt-rad">√</span><span class="swg-sqrt-body">${inner.trim()}</span></span>`)
    );

    // 12. Roots: \sqrt[n]{x} and \sqrt{x} (nested up to 4 passes)
    for (let p = 0; p < 4; p++) {
      s = s.replace(/\\sqrt\[([^\[\]]+)\]\{([^{}]+)\}/g, (_, n, inner) =>
        put(`<span class="swg-sqrt-wrap"><sup class="swg-sqrt-deg" style="font-size:0.7em;">${n.trim()}</sup><span class="swg-sqrt-rad">√</span><span class="swg-sqrt-body">${inner.trim()}</span></span>`)
      );
      s = s.replace(/\\sqrt\{([^{}]+)\}/g, (_, inner) =>
        put(`<span class="swg-sqrt-wrap"><span class="swg-sqrt-rad">√</span><span class="swg-sqrt-body">${inner.trim()}</span></span>`)
      );
    }

    // 13. Fractions: \frac, \dfrac, \tfrac, \cfrac (nested up to 4 passes)
    for (let p = 0; p < 4; p++) {
      s = s.replace(/\\[dtc]?frac\{([^{}]+)\}\{([^{}]+)\}/g, (_, num, den) =>
        put(`<span class="swg-frac"><span class="swg-num">${num.trim()}</span><span class="swg-den">${den.trim()}</span></span>`)
      );
    }

    // 14. Inside explicit $...$ math mode ONLY: convert plain slashes a/b into stacked fractions!
    if (inMathMode) {
      s = s.replace(/(^|[\s=+\-×·(])([^\s=+\-×·(),.;\/]+)\s*\/\s*([^\s=+\-×·(),.;\/]+)(?=$|[\s=+\-×·),.;])/g,
        (_, lead, num, den) => `${lead}${put(`<span class="swg-frac"><span class="swg-num">${num.trim()}</span><span class="swg-den">${den.trim()}</span></span>`)}`
      );
    }

    // 15. Clean up any stray curly braces left from unwrapped LaTeX groups inside math mode
    if (inMathMode) {
      s = s.replace(/\\([{}])/g, "$1");
    }

    // 16. Auto-detect plain chemical formulas without LaTeX/underscores:
    //     (C17H33COO)3C3H5 -> (C<sub>17</sub>H<sub>33</sub>COO)<sub>3</sub>C<sub>3</sub>H<sub>5</sub>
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
      const elems = tok.match(/[A-Z][a-z]?/g) || [];
      if (elems.length < 2) return false;
      for (const el of elems) {
        if (!_validElems.has(el)) return false;
      }
      return true;
    }
    s = s.replace(/(?<![\p{L}@>])(\d*)((?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*)+)(?![\p{L}\d@<])/gu, (full, coef, formula) => {
      if (!_isValidChemToken(formula)) return full;
      return coef + put(formula.replace(/([A-Za-z\)])(\d+)/g, "$1<sub>$2</sub>"));
    });


    // 16b. Plain physics proportional symbol (~ between spaces) & variable subscripts (p1V1 = p3V3, T1, V2, m1v1, ...)
    s = s.replace(/(\s)~(\s)/g, "$1∝$2");
    // Physics variable pairs/singles with trailing digit (e.g. p1V1 -> p<sub>1</sub>V<sub>1</sub>, p3V3 -> p<sub>3</sub>V<sub>3</sub>)
    s = s.replace(/(?<![\p{L}\d@>])((?:[pVTvmRUIFsaEnldhkQWfPcxyzqrSBNMg]\d){1,5})(?![\p{L}\d@<])/gu, (tok) => {
      // Avoid touching unit/code combos like "5G", "3D", "A4" (already require letter-first + physics letters)
      if (/^(?:[A-Z]\d)$/.test(tok) && /^(?:A[1-5]|B[1-5]|C[1-5]|D[1-5]|M\d|Q\d|N\d)$/.test(tok)) return tok;
      return put(tok.replace(/([pVTvmRUIFsaEnldhkQWfPcxyzqrSBNMg])(\d)/g, "$1<sub>$2</sub>"));
    });


    // 16c. Safe plain-text fractions outside $...$ (e.g. 1/p, 1/V, 1/2, s/t, k/m, l/g, V1/T1, p1/T1)
    //      Strictly ignores Vietnamese prose & units: Đúng/Sai, km/h, m/s, g/mol, A/B, C/D, ...
    const _skipSlashDen = /^(?:s|h|ph|phút|giờ|ngày|tháng|năm|mol|l|L|mL|ml|g|kg|mg|cm|mm|dm|km|Sai|sai|B|C|D|b|c|d|chặng|câu|điểm|thẻ|bài)$/i;
    const _skipSlashNum = /^(?:km|m|cm|mm|dm|g|kg|mg|J|kJ|cal|kcal|N|kN|Pa|kPa|W|kW|V|mV|A|mA|C|Đúng|đúng|A|B|C|a|b|c|Câu|câu|Chặng|chặng|Tệ|Tốt|Tạm)$/i;
    s = s.replace(/(^|[\s=+\-×·∝(])(\d+(?:[.,]\d+)?|[pVTvmRUIFsaEnldhkQWfPcxyzqrSBNMg](?:\d|@@SWGFRT\d+@@)?)\s*\/\s*(\d+(?:[.,]\d+)?|[pVTvmRUIFsaEnldhkQWfPcxyzqrSBNMg](?:\d|@@SWGFRT\d+@@)?)(?=$|[\s=+\-×·∝),.;!?])/g,
      (full, lead, num, den) => {
        if (_skipSlashNum.test(num) && _skipSlashDen.test(den)) return full;
        if (/^(?:Đúng|đúng|km|cm|mm|mg|kg|mol|kJ|kN|kPa|kW|mV|mA|mL)$/i.test(num)) return full;
        if (/^(?:Sai|sai|mol|km|cm|mm|mg|kg|mL|phút|giờ|ngày|tháng|năm)$/i.test(den)) return full;
        if (num === "m" && den === "s") return full;
        if (num === "1" && /^(?:2|3|4|5|6|7|8|9|10|p|V|T|f|t|x|y|n|m|R|C|L|a)$/.test(den)) {
          return `${lead}${put(`<span class="swg-frac"><span class="swg-num">${num}</span><span class="swg-den">${den}</span></span>`)}`;
        }
        if (/^\d+$/.test(num) && /^\d+$/.test(den)) {
          // Avoid converting dates like 12/2026 or question counters like 5/20 unless small textbook fraction
          if (Number(num) <= 99 && Number(den) <= 99 && Number(den) > 0 && !(Number(num) >= 1 && Number(den) === 20)) {
            return `${lead}${put(`<span class="swg-frac"><span class="swg-num">${num}</span><span class="swg-den">${den}</span></span>`)}`;
          }
          return full;
        }
        // Variable/variable fraction like V1/T1, p1/T1, s/t, k/m, l/g, m/M, U/R
        if (/(?:[pVTvmRUIFsaEnldhkQWfPcxyzqrSBNMg](?:\d|@@SWGFRT\d+@@))/.test(num + den) || /^(?:s\/t|k\/m|l\/g|m\/M|m\/V|n\/V|F\/S|U\/R|U\/I|P\/I|Q\/t|W\/t|A\/t|1\/p|1\/V)$/.test(`${num}/${den}`)) {
          return `${lead}${put(`<span class="swg-frac"><span class="swg-num">${num}</span><span class="swg-den">${den}</span></span>`)}`;
        }
        return full;
      }
    );

    // 17. Unstash nested HTML tags cleanly (single-pass while nested placeholders exist)
    if (stash.length > 0) {
      for (let pass = 0; pass < 4 && s.indexOf("@@SWGFRT") !== -1; pass++) {
        s = s.replace(/@@SWGFRT(\d+)@@/g, (_, idx) => stash[Number(idx)] || "");
      }
    }
    return s;
  }


  function _swgInsertListLineBreaks(s) {
    // Only split when the question contains >= 2 distinct list markers like (a), (b) or (1), (2)
    // Require whitespace/colon before and whitespace after so f(a) + f(b) or (1)+(2) are untouched.
    const markerRe = /(?:^|[\s:;,.!?])(\((?:[a-hA-H]|[1-9]|10)\))\s+(?=[\p{L}\d"(])/gu;
    const found = [];
    let m;
    while ((m = markerRe.exec(s)) !== null) {
      found.push(m[1]);
    }
    if (new Set(found).size < 2) return s;

    // Insert <br> right before each marker (e.g. "(a) ", "(b) ", "(1) ", "(2) ")
    s = s.replace(/([^\n>])\s+(?=\((?:[a-hA-H]|[1-9]|10)\)\s+[\p{L}\d"(])/gu, "$1<br>");

    // Also put common Vietnamese summary/question endings on a fresh line after a period
    s = s.replace(
      /([.?!])\s+(?=(?:Số\s+(?:phát\s+biểu|nhận\s+định|phản\s+ứng|thí\s+nghiệm|chất|cặp|trường\s+hợp|mệnh\s+đề|kết\s+luận|ý)|Các\s+(?:phát\s+biểu|nhận\s+định|chất|mệnh\s+đề)|Phát\s+biểu\s+(?:đúng|sai)|Nhận\s+định\s+(?:đúng|sai)|Thứ\s+tự\s+đúng|Có\s+bao\s+nhiêu|Trong\s+các\s+(?:phát\s+biểu|nhận\s+định)|Hãy\s+cho\s+biết))/giu,
      "$1<br>"
    );
    return s;
  }

  function swgFormatRichText(raw) {
    if (raw === null || raw === undefined) return "";
    const str = String(raw);
    if (!str) return "";
    const _hasKatex = (typeof global !== "undefined" && global.katex && typeof global.katex.renderToString === "function") ? "1:" : "0:";
    const _cacheKey = str.length <= 800 ? (_hasKatex + str) : null;
    if (_cacheKey && _SWG_FMT_CACHE.has(_cacheKey)) {
      return _SWG_FMT_CACHE.get(_cacheKey);
    }
    if (!/[\\$^_<>!=~+\-]|[A-Za-z]\d|\)\d|\((?:[a-hA-H]|[1-9]|10)\)\s|sqrt\(|cbrt\(|alpha|beta|gamma|delta|epsilon|lambda|theta|sigma|omega|zeta|rho|tau|phi|psi|mu|nu|eta|approx|infty|pi/i.test(str)) {
      return swgEscHtml(str);
    }
    let s = swgEscHtml(str);

    // Protect explicit math delimiters first: $$...$$, \[...\], \(...\), $...$
    const blocks = [];
    const stashBlock = (inner, isDisplay = false) => {
      const id = blocks.length;
      // Decode minimal HTML entities back for KaTeX raw input
      if (typeof global !== "undefined" && global.katex && typeof global.katex.renderToString === "function") {
        try {
          const rawTex = String(inner || "")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/&quot;/g, '"')
            .replace(/&amp;/g, "&");
          const rendered = global.katex.renderToString(rawTex, {
            displayMode: !!isDisplay,
            throwOnError: false,
            strict: false,
            trust: false
          });
          blocks.push(rendered);
          return `@@SWGMATH${id}@@`;
        } catch (e) {}
      }
      blocks.push(`<span class="swg-formula">${_swgConvertLatexExpr(inner, true)}</span>`);
      return `@@SWGMATH${id}@@`;
    };
    s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => stashBlock(m, true));
    s = s.replace(/\\\[([\s\S]+?)\\\]/g, (_, m) => stashBlock(m, true));
    s = s.replace(/\\\(([\s\S]+?)\\\)/g, (_, m) => stashBlock(m));
    s = s.replace(/\$([^$\n]+?)\$/g, (_, m) => stashBlock(m));

    // Also render bare LaTeX, plain Greek, ASCII arrows & plain chemical formulas outside $...$
    s = _swgConvertLatexExpr(s, false);

    // Auto-break lines for numbered/lettered statements (1), (2) or (a), (b)
    s = _swgInsertListLineBreaks(s);

    // Restore explicit math blocks (single-pass)
    if (blocks.length > 0) {
      s = s.replace(/@@SWGMATH(\d+)@@/g, (_, idx) => blocks[Number(idx)] || "");
    }
    if (_cacheKey) {
      if (_SWG_FMT_CACHE.size >= _SWG_FMT_CACHE_MAX) {
        const firstKey = _SWG_FMT_CACHE.keys().next().value;
        _SWG_FMT_CACHE.delete(firstKey);
      }
      _SWG_FMT_CACHE.set(_cacheKey, s);
    }
    return s;
  }

  global.swgEscHtml = swgEscHtml;
  global.swgRenderFormulaHtml = swgRenderFormulaHtml;
  global.swgFormatRichText = swgFormatRichText;
})(typeof window !== "undefined" ? window : globalThis);
