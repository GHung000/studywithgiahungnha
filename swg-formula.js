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
  global.swgEscHtml = swgEscHtml;
  global.swgRenderFormulaHtml = swgRenderFormulaHtml;
})(typeof window !== "undefined" ? window : globalThis);
