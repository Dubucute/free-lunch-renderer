// 9. YOUR FILM — "BAKIT NAGSIMULA ANG SIMBANG GABI" (Cartoon Kit v14 Upgrade)
    //    Uses: applyMood(), shinyMat(), roughMat(), outlinePBR(), makeGlowSprite(),
    //          makeLightBeam(), setCineCam() — ZERO floating dust, ZERO Math.random()
    //    Audio: simbang_gabi_puck_v5.wav (94.12s, "Pope Sixtus the Fifth")
    // =========================================================================
    function makeLook(name, base, changes) { Parts.LOOKS[name] = { ...Parts.LOOKS[base], ...changes }; }

    makeLook('taongBayan', 'youngman', {
      skin: '#d9a47c', hair: '#1e1612', hairStyle: 'part',
      hat: null, outfit: 'barong', main: '#f4ebd8', second: '#2c3449',
      bigArms: false, scale: 0.96,
    });
    makeLook('farmer', 'man', {
      skin: '#b87d56', hair: '#1c1512', hairStyle: 'short',
      hat: 'boater', outfit: 'shirt', main: '#c85a3a', second: '#4c3e35',
      bigArms: false, scale: 0.95,
    });
    makeLook('tindera', 'woman', {
      skin: '#d19870', hair: '#1e1612', hairStyle: 'bun',
      hat: null, outfit: 'dress', main: '#2f8a7c', second: '#f3d9a4',
      bigArms: false, scale: 0.93,
    });

    const DURATION = 94.12;

    const CAPTIONS = [
      { start: 0.00, end: 1.26, text: "Alam mo bang minsan nang", speaker: 'taongBayan', words: [0.00, 0.33, 0.49, 0.69, 1.06] },
      { start: 1.26, end: 2.96, text: "ipinatigil ang Simbang Gabi", speaker: 'taongBayan', words: [1.26, 2.07, 2.25, 2.64] },
      { start: 2.96, end: 3.80, text: "sa Pilipinas?", speaker: 'taongBayan', words: [2.96, 3.13] },
      { start: 4.76, end: 6.06, text: "At naisip mo na ba", speaker: 'taongBayan', words: [4.76, 4.95, 5.50, 5.69, 5.87] },
      { start: 6.30, end: 7.58, text: "kung bakit \"gabi\" ang tawag dito", speaker: 'taongBayan', words: [6.30, 6.45, 6.70, 6.95, 7.08, 7.33] },
      { start: 7.58, end: 9.40, text: "kahit madaling-araw ito idinadaraos?", speaker: 'taongBayan', words: [7.58, 7.83, 8.46, 8.69] },
      { start: 10.18, end: 11.50, text: "Nag-ugat ito sa siyam na", speaker: 'taongBayan', words: [10.18, 10.63, 10.90, 11.05, 11.36] },
      { start: 11.50, end: 12.66, text: "Misas de Aguinaldo", speaker: 'taongBayan', words: [11.50, 11.81, 11.95] },
      { start: 13.06, end: 14.44, text: "na dinala ng mga Espanyol", speaker: 'taongBayan', words: [13.06, 13.21, 13.66, 13.78, 13.95] },
      { start: 14.44, end: 15.04, text: "sa Mexico.", speaker: 'taongBayan', words: [14.44, 14.59] },
      { start: 15.80, end: 17.02, text: "Noong 1587,", speaker: 'taongBayan', words: [15.80, 16.21] },
      { start: 17.46, end: 19.16, text: "pinayagan ni Pope Sixtus V", speaker: 'taongBayan', words: [17.46, 18.10, 18.26, 18.57, 18.92] },
      { start: 19.54, end: 21.14, text: "si Fray Diego de Soria", speaker: 'taongBayan', words: [19.54, 19.72, 19.94, 20.45, 20.63] },
      { start: 21.48, end: 22.83, text: "na idaos ito sa labas", speaker: 'taongBayan', words: [21.48, 21.63, 22.07, 22.36, 22.51] },
      { start: 22.83, end: 24.06, text: "ng kumbento sa Acolman,", speaker: 'taongBayan', words: [22.83, 22.95, 23.44, 23.59] },
      { start: 24.46, end: 25.41, text: "dahil hindi na kasya", speaker: 'taongBayan', words: [24.46, 24.73, 25.01, 25.14] },
      { start: 25.41, end: 26.34, text: "ang mga tao sa loob.", speaker: 'taongBayan', words: [25.41, 25.56, 25.70, 25.95, 26.08] },
      { start: 27.28, end: 28.85, text: "Nang makarating ang kaugaliang ito", speaker: 'taongBayan', words: [27.28, 27.42, 27.92, 28.04, 28.63] },
      { start: 28.85, end: 29.44, text: "sa Pilipinas,", speaker: 'taongBayan', words: [28.85, 28.96] },
      { start: 29.84, end: 31.18, text: "sinimulan itong idaos", speaker: 'taongBayan', words: [29.84, 30.45, 30.76] },
      { start: 31.18, end: 32.54, text: "bago pa sumikat ang araw.", speaker: 'taongBayan', words: [31.18, 31.48, 31.62, 32.08, 32.25] },
      { start: 33.30, end: 34.14, text: "Ayon sa mga tala,", speaker: 'taongBayan', words: [33.30, 33.57, 33.71, 33.87] },
      { start: 34.52, end: 35.92, text: "noong 1669", speaker: 'taongBayan', words: [34.52, 34.99] },
      { start: 36.28, end: 37.90, text: "ay naging maagang Misa na ito", speaker: 'taongBayan', words: [36.28, 36.42, 36.75, 37.20, 37.48, 37.63] },
      { start: 37.90, end: 39.70, text: "upang makadalo ang mga magsasaka", speaker: 'taongBayan', words: [37.90, 38.21, 38.78, 38.94, 39.11] },
      { start: 40.12, end: 41.70, text: "bago sila magtrabaho sa bukid.", speaker: 'taongBayan', words: [40.12, 40.40, 40.68, 41.27, 41.41] },
      { start: 42.62, end: 43.49, text: "Magsimba muna tayo", speaker: 'farmer', words: [42.62, 43.01, 43.25] },
      { start: 43.49, end: 44.24, text: "bago magtrabaho!", speaker: 'farmer', words: [43.49, 43.73] },
      { start: 45.02, end: 45.75, text: "Ngunit noong", speaker: 'taongBayan', words: [45.02, 45.39] },
      { start: 45.75, end: 47.42, text: "Oktubre 12, 1680,", speaker: 'taongBayan', words: [45.75, 46.27, 46.72] },
      { start: 47.98, end: 49.66, text: "ipinatigil ito ni Arsobispo", speaker: 'taongBayan', words: [47.98, 48.68, 48.94, 49.08] },
      { start: 49.66, end: 50.92, text: "Felipe Pardo ng Maynila.", speaker: 'taongBayan', words: [49.66, 50.08, 50.38, 50.48] },
      { start: 51.62, end: 53.11, text: "Sumunod siya sa utos ng Roma", speaker: 'taongBayan', words: [51.62, 52.05, 52.32, 52.46, 52.73, 52.84] },
      { start: 53.11, end: 54.52, text: "laban sa ilang pang-aabuso", speaker: 'taongBayan', words: [53.11, 53.41, 53.54, 53.83] },
      { start: 55.02, end: 56.58, text: "at sa pag-awit ng mga himno", speaker: 'taongBayan', words: [55.02, 55.19, 55.36, 55.89, 56.03, 56.22] },
      { start: 56.58, end: 58.82, text: "sa katutubong wika sa gitna ng Misa.", speaker: 'taongBayan', words: [56.58, 56.75, 57.47, 57.81, 57.99, 58.35, 58.48] },
      { start: 59.56, end: 60.84, text: "Tumagal ito ng siyam na taon.", speaker: 'taongBayan', words: [59.56, 59.93, 60.15, 60.24, 60.49, 60.60] },
      { start: 61.64, end: 63.73, text: "Nang pumanaw si Arsobispo Pardo", speaker: 'taongBayan', words: [61.64, 61.86, 62.43, 62.61, 63.35] },
      { start: 63.73, end: 65.96, text: "noong Disyembre 31, 1689,", speaker: 'taongBayan', words: [63.73, 64.12, 64.72, 65.21] },
      { start: 66.56, end: 67.94, text: "muling bumalik ang Simbang Gabi.", speaker: 'taongBayan', words: [66.56, 66.84, 67.24, 67.39, 67.68] },
      { start: 68.86, end: 69.38, text: "Kalaunan,", speaker: 'taongBayan', words: [68.86] },
      { start: 69.70, end: 71.92, text: "noong 1953 at 1961,", speaker: 'taongBayan', words: [69.70, 70.11, 70.92, 71.11] },
      { start: 72.46, end: 74.01, text: "muling pinagtibay ng Vatican", speaker: 'taongBayan', words: [72.46, 72.79, 73.43, 73.54] },
      { start: 74.01, end: 75.44, text: "ang espesyal na pahintulot", speaker: 'taongBayan', words: [74.01, 74.17, 74.66, 74.81] },
      { start: 75.44, end: 77.42, text: "na ipagpatuloy ito sa ating bansa.", speaker: 'taongBayan', words: [75.44, 75.59, 76.36, 76.64, 76.79, 77.10] },
      { start: 78.40, end: 79.44, text: "Paglabas ng simbahan,", speaker: 'taongBayan', words: [78.40, 78.86, 78.98] },
      { start: 79.82, end: 81.48, text: "nariyan na ang mainit na bibingka", speaker: 'taongBayan', words: [79.82, 80.23, 80.37, 80.52, 80.92, 81.05] },
      { start: 81.62, end: 82.24, text: "at puto bumbong,", speaker: 'taongBayan', words: [81.62, 81.74, 81.97] },
      { start: 82.78, end: 83.94, text: "pampainit ng sikmura", speaker: 'taongBayan', words: [82.78, 83.38, 83.49] },
      { start: 83.94, end: 85.28, text: "bago magsimula ang araw.", speaker: 'taongBayan', words: [83.94, 84.23, 84.83, 84.99] },
      { start: 86.12, end: 87.35, text: "Siyam na madaling-araw", speaker: 'taongBayan', words: [86.12, 86.43, 86.58] },
      { start: 87.35, end: 88.08, text: "ng paghahanda,", speaker: 'taongBayan', words: [87.35, 87.46] },
      { start: 88.66, end: 89.62, text: "pananampalataya,", speaker: 'taongBayan', words: [88.66] },
      { start: 89.96, end: 91.74, text: "at pag-asa bago ang Pasko.", speaker: 'taongBayan', words: [89.96, 90.15, 90.73, 91.12, 91.33] },
      { start: 92.48, end: 93.86, text: "Maligayang Pasko sa inyong lahat!", speaker: 'taongBayan', words: [92.48, 92.98, 93.23, 93.35, 93.61] },
    ];

    // ---- v14 Built-in 512px Procedural PBR Materials (rough vs. shiny) ----
    // --- High-contrast deterministic PBR CanvasTexture Studio (NO Math.random) ---
    function _rng(seed) {
      let a = seed >>> 0;
      return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    }
    function _mkTex(c, rx = 1, ry = 1, isColor = true) {
      const tx = new THREE.CanvasTexture(c);
      tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
      tx.repeat.set(rx, ry);
      tx.anisotropy = 4;
      if (isColor) tx.colorSpace = THREE.SRGBColorSpace;
      return tx;
    }

    function makeAdobeMaps(baseHex, rx, ry, seed = 12, rows = 8, cols = 5) {
      const S = 512, r = _rng(seed);
      const cd = document.createElement('canvas'); cd.width = cd.height = S; const gd = cd.getContext('2d');
      const cb = document.createElement('canvas'); cb.width = cb.height = S; const gb = cb.getContext('2d');
      gd.fillStyle = '#4e3c2b'; gd.fillRect(0, 0, S, S);
      gb.fillStyle = '#1d1d1d'; gb.fillRect(0, 0, S, S);
      const bh = S / rows, bw = S / cols;
      const base = new THREE.Color(baseHex);
      for (let row = 0; row < rows; row++) {
        const off = (row % 2) * (bw * 0.5);
        for (let col = -1; col <= cols; col++) {
          const x = col * bw + off + 3;
          const y = row * bh + 3;
          const w = bw - 6, h = bh - 6;
          const shade = 0.78 + r() * 0.36;
          const warm = (r() - 0.5) * 0.09;
          const cr = Math.min(255, Math.max(0, Math.round((base.r + warm) * shade * 255)));
          const cg = Math.min(255, Math.max(0, Math.round(base.g * shade * 255)));
          const cbv = Math.min(255, Math.max(0, Math.round((base.b - warm * 0.5) * shade * 255)));
          gd.fillStyle = `rgb(${cr},${cg},${cbv})`;
          gd.fillRect(x, y, w, h);
          gd.fillStyle = 'rgba(255,240,210,0.18)'; gd.fillRect(x, y, w, 4);
          gd.fillStyle = 'rgba(28,16,8,0.24)'; gd.fillRect(x, y + h - 5, w, 5);
          const bval = Math.round(165 + r() * 68);
          gb.fillStyle = `rgb(${bval},${bval},${bval})`; gb.fillRect(x, y, w, h);
          for (let k = 0; k < 30; k++) {
            const px = x + r() * w, py = y + r() * h, pr = 1.2 + r() * 4.0;
            gd.fillStyle = r() > 0.44 ? 'rgba(58,38,22,0.28)' : 'rgba(248,228,192,0.19)';
            gd.beginPath(); gd.arc(px, py, pr, 0, Math.PI * 2); gd.fill();
            gb.fillStyle = r() > 0.5 ? 'rgba(42,42,42,0.48)' : 'rgba(255,255,255,0.24)';
            gb.beginPath(); gb.arc(px, py, pr, 0, Math.PI * 2); gb.fill();
          }
        }
      }
      for (let i = 0; i < 40; i++) {
        const sx = r() * S, sw = 4 + r() * 14, sh = 95 + r() * 270;
        const grad = gd.createLinearGradient(0, 0, 0, sh);
        grad.addColorStop(0, 'rgba(38,30,20,0.30)');
        grad.addColorStop(1, 'rgba(38,30,20,0)');
        gd.fillStyle = grad; gd.fillRect(sx, 0, sw, sh);
      }
      const moss = gd.createLinearGradient(0, S * 0.76, 0, S);
      moss.addColorStop(0, 'rgba(52,64,34,0)');
      moss.addColorStop(1, 'rgba(42,52,25,0.36)');
      gd.fillStyle = moss; gd.fillRect(0, S * 0.76, S, S * 0.24);
      return { map: _mkTex(cd, rx, ry, true), bumpMap: _mkTex(cb, rx, ry, false) };
    }

    function makeTerracottaMaps(rx, ry, seed = 33) {
      const S = 512, r = _rng(seed);
      const cd = document.createElement('canvas'); cd.width = cd.height = S; const gd = cd.getContext('2d');
      const cb = document.createElement('canvas'); cb.width = cb.height = S; const gb = cb.getContext('2d');
      gd.fillStyle = '#5c2315'; gd.fillRect(0, 0, S, S);
      gb.fillStyle = '#181818'; gb.fillRect(0, 0, S, S);
      const rows = 8, cols = 10, rh = S / rows, cw = S / cols;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * cw, y = row * rh, v = r();
          const cr = Math.round(158 + v * 52), cg = Math.round(62 + v * 28), cbv = Math.round(42 + v * 18);
          const grad = gd.createLinearGradient(x, 0, x + cw, 0);
          grad.addColorStop(0, `rgb(${Math.round(cr*0.58)},${Math.round(cg*0.55)},${Math.round(cbv*0.55)})`);
          grad.addColorStop(0.42, `rgb(${Math.min(255,cr+22)},${Math.min(255,cg+16)},${Math.min(255,cbv+10)})`);
          grad.addColorStop(1, `rgb(${Math.round(cr*0.52)},${Math.round(cg*0.5)},${Math.round(cbv*0.5)})`);
          gd.fillStyle = grad; gd.fillRect(x + 1, y + 1, cw - 2, rh - 2);
          gd.fillStyle = 'rgba(25,10,5,0.48)'; gd.fillRect(x, y + rh - 5, cw, 5);
          const bg = gb.createLinearGradient(x, 0, x + cw, 0);
          bg.addColorStop(0, '#303030'); bg.addColorStop(0.5, '#f0f0f0'); bg.addColorStop(1, '#303030');
          gb.fillStyle = bg; gb.fillRect(x, y, cw, rh - 3);
        }
      }
      return { map: _mkTex(cd, rx, ry, true), bumpMap: _mkTex(cb, rx, ry, false) };
    }

    function makeCobbleMaps(rx, ry, seed = 41) {
      const S = 512, r = _rng(seed);
      const cd = document.createElement('canvas'); cd.width = cd.height = S; const gd = cd.getContext('2d');
      const cb = document.createElement('canvas'); cb.width = cb.height = S; const gb = cb.getContext('2d');
      gd.fillStyle = '#383029'; gd.fillRect(0, 0, S, S);
      gb.fillStyle = '#181818'; gb.fillRect(0, 0, S, S);
      const rows = 8, cols = 6, rh = S / rows, cw = S / cols;
      for (let row = 0; row < rows; row++) {
        const off = (row % 2) * (cw * 0.5);
        for (let col = -1; col <= cols; col++) {
          const x = col * cw + off + 3, y = row * rh + 3;
          const w = cw - 6, h = rh - 6;
          const s = 82 + r() * 38;
          gd.fillStyle = `rgb(${Math.round(s*1.06)},${Math.round(s*0.96)},${Math.round(s*0.88)})`;
          gd.beginPath(); gd.roundRect(x, y, w, h, 8); gd.fill();
          gd.fillStyle = 'rgba(255,245,230,0.11)';
          gd.fillRect(x + 4, y + 3, w - 8, 4);
          gd.fillStyle = 'rgba(28,18,12,0.18)';
          gd.fillRect(x + 4, y + h - 6, w - 8, 4);
          for (let k = 0; k < 12; k++) {
            gd.fillStyle = r() > 0.5 ? 'rgba(55,42,32,0.22)' : 'rgba(220,200,175,0.14)';
            gd.beginPath(); gd.arc(x + r() * w, y + r() * h, 1.5 + r() * 3.0, 0, Math.PI * 2); gd.fill();
          }
          const bval = Math.round(165 + r() * 45);
          gb.fillStyle = `rgb(${bval},${bval},${bval})`;
          gb.beginPath(); gb.roundRect(x, y, w, h, 8); gb.fill();
        }
      }
      return { map: _mkTex(cd, rx, ry, true), bumpMap: _mkTex(cb, rx, ry, false) };
    }

    function makeSawaliMaps(rx, ry, seed = 261) {
      const S = 256, r = _rng(seed);
      const cd = document.createElement('canvas'); cd.width = cd.height = S; const gd = cd.getContext('2d');
      const cb = document.createElement('canvas'); cb.width = cb.height = S; const gb = cb.getContext('2d');
      gd.fillStyle = '#6c4926'; gd.fillRect(0, 0, S, S);
      gb.fillStyle = '#303030'; gb.fillRect(0, 0, S, S);
      const step = 16;
      for (let y = 0; y < S; y += step) {
        for (let x = 0; x < S; x += step) {
          const v = ((x / step) + (y / step)) % 2 === 0;
          const s = 0.85 + r() * 0.30;
          gd.fillStyle = v ? `rgb(${Math.round(188*s)},${Math.round(142*s)},${Math.round(80*s)})`
                           : `rgb(${Math.round(154*s)},${Math.round(112*s)},${Math.round(58*s)})`;
          gd.fillRect(x + 1, y + 1, step - 2, step - 2);
          gd.fillStyle = 'rgba(40,22,8,0.32)';
          if (v) gd.fillRect(x, y + step - 2, step, 2); else gd.fillRect(x + step - 2, y, 2, step);
          gb.fillStyle = v ? '#e0e0e0' : '#8c8c8c';
          gb.fillRect(x + 1, y + 1, step - 2, step - 2);
        }
      }
      return { map: _mkTex(cd, rx, ry, true), bumpMap: _mkTex(cb, rx, ry, false) };
    }

    function makeNipaMaps(rx, ry, seed = 263) {
      const S = 512, r = _rng(seed);
      const cd = document.createElement('canvas'); cd.width = cd.height = S; const gd = cd.getContext('2d');
      const cb = document.createElement('canvas'); cb.width = cb.height = S; const gb = cb.getContext('2d');
      gd.fillStyle = '#5c411e'; gd.fillRect(0, 0, S, S);
      gb.fillStyle = '#252525'; gb.fillRect(0, 0, S, S);
      for (let tier = 0; tier < 6; tier++) {
        const ty = tier * (S / 6);
        gd.fillStyle = 'rgba(28,16,6,0.58)'; gd.fillRect(0, ty + S / 6 - 10, S, 10);
        for (let i = 0; i < 165; i++) {
          const sx = r() * S, len = (S / 6) * (0.85 + r() * 0.25), v = r();
          gd.strokeStyle = v > 0.5 ? 'rgba(186,142,72,0.84)' : 'rgba(118,84,36,0.86)';
          gd.lineWidth = 2.0 + r() * 2.2;
          gd.beginPath(); gd.moveTo(sx, ty); gd.lineTo(sx + (r() - 0.5) * 14, ty + len); gd.stroke();
          gb.strokeStyle = v > 0.5 ? '#dcdcdc' : '#707070';
          gb.lineWidth = 2.2;
          gb.beginPath(); gb.moveTo(sx, ty); gb.lineTo(sx + (r() - 0.5) * 10, ty + len); gb.stroke();
        }
      }
      return { map: _mkTex(cd, rx, ry, true), bumpMap: _mkTex(cb, rx, ry, false) };
    }

    function makeSoilMaps(rx, ry, seed = 201) {
      const S = 512, r = _rng(seed);
      const cd = document.createElement('canvas'); cd.width = cd.height = S; const gd = cd.getContext('2d');
      const cb = document.createElement('canvas'); cb.width = cb.height = S; const gb = cb.getContext('2d');
      gd.fillStyle = '#7b5937'; gd.fillRect(0, 0, S, S);
      gb.fillStyle = '#808080'; gb.fillRect(0, 0, S, S);
      const edgeL = gd.createLinearGradient(0, 0, S * 0.22, 0);
      edgeL.addColorStop(0, 'rgba(40,26,14,0.54)'); edgeL.addColorStop(1, 'rgba(40,26,14,0)');
      gd.fillStyle = edgeL; gd.fillRect(0, 0, S * 0.22, S);
      const edgeR = gd.createLinearGradient(S, 0, S * 0.78, 0);
      edgeR.addColorStop(0, 'rgba(40,26,14,0.54)'); edgeR.addColorStop(1, 'rgba(40,26,14,0)');
      gd.fillStyle = edgeR; gd.fillRect(S * 0.78, 0, S * 0.22, S);
      for (let i = 0; i < 680; i++) {
        const x = r() * S, y = r() * S, sz = 1.5 + r() * 6.5, t = r();
        gd.fillStyle = t < 0.45 ? 'rgba(82,56,32,0.48)' : (t < 0.85 ? 'rgba(168,132,90,0.36)' : 'rgba(198,170,126,0.40)');
        gd.beginPath(); gd.ellipse(x, y, sz, sz * 0.65, r() * Math.PI, 0, Math.PI * 2); gd.fill();
        gb.fillStyle = t < 0.5 ? '#464646' : '#cacaca';
        gb.beginPath(); gb.ellipse(x, y, sz, sz * 0.65, 0, 0, Math.PI * 2); gb.fill();
      }
      return { map: _mkTex(cd, rx, ry, true), bumpMap: _mkTex(cb, rx, ry, false) };
    }

    function makeGrassMaps(rx, ry, seed = 67) {
      const S = 512, r = _rng(seed);
      const cd = document.createElement('canvas'); cd.width = cd.height = S; const gd = cd.getContext('2d');
      const cb = document.createElement('canvas'); cb.width = cb.height = S; const gb = cb.getContext('2d');
      gd.fillStyle = '#3b6428'; gd.fillRect(0, 0, S, S);
      gb.fillStyle = '#606060'; gb.fillRect(0, 0, S, S);
      for (let i = 0; i < 1450; i++) {
        const x = r() * S, y = r() * S, h = 6 + r() * 18, v = r();
        gd.strokeStyle = v < 0.35 ? '#2d5120' : (v < 0.72 ? '#548636' : '#85a844');
        gd.lineWidth = 1.6 + r() * 2.0;
        gd.beginPath(); gd.moveTo(x, y); gd.lineTo(x + (r() - 0.5) * 9, y - h); gd.stroke();
        gb.strokeStyle = v > 0.5 ? '#dcdcdc' : '#404040';
        gb.lineWidth = 1.8;
        gb.beginPath(); gb.moveTo(x, y); gb.lineTo(x + (r() - 0.5) * 7, y - h); gb.stroke();
      }
      return { map: _mkTex(cd, rx, ry, true), bumpMap: _mkTex(cb, rx, ry, false) };
    }

    function makePalmBarkMaps(rx, ry, seed = 243) {
      const S = 256, r = _rng(seed);
      const cd = document.createElement('canvas'); cd.width = cd.height = S; const gd = cd.getContext('2d');
      const cb = document.createElement('canvas'); cb.width = cb.height = S; const gb = cb.getContext('2d');
      gd.fillStyle = '#684c35'; gd.fillRect(0, 0, S, S);
      gb.fillStyle = '#808080'; gb.fillRect(0, 0, S, S);
      for (let y = 0; y < S; y += 20) {
        gd.fillStyle = 'rgba(34,22,12,0.55)'; gd.fillRect(0, y, S, 5);
        gd.fillStyle = 'rgba(155,120,86,0.34)'; gd.fillRect(0, y + 5, S, 6);
        gb.fillStyle = '#252525'; gb.fillRect(0, y, S, 5);
        gb.fillStyle = '#dedede'; gb.fillRect(0, y + 5, S, 7);
      }
      for (let i = 0; i < 180; i++) {
        const x = r() * S;
        gd.strokeStyle = 'rgba(40,26,14,0.22)'; gd.lineWidth = 1.5;
        gd.beginPath(); gd.moveTo(x, 0); gd.lineTo(x + (r() - 0.5) * 6, S); gd.stroke();
      }
      return { map: _mkTex(cd, rx, ry, true), bumpMap: _mkTex(cb, rx, ry, false) };
    }

    function makePalmFrondTexture() {
      const W = 512, H = 220;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d');
      g.clearRect(0, 0, W, H);
      const cy = H * 0.5;
      g.strokeStyle = '#5f7d2b'; g.lineWidth = 11; g.lineCap = 'round';
      g.beginPath(); g.moveTo(4, cy); g.quadraticCurveTo(W * 0.55, cy - 10, W - 8, cy + 6); g.stroke();
      const n = 28;
      for (let i = 1; i < n; i++) {
        const u = i / n;
        const bx = 10 + u * (W - 20);
        const by = cy - Math.sin(u * Math.PI) * 6;
        const span = Math.sin(Math.pow(u, 0.68) * Math.PI) * (H * 0.48);
        for (const side of [-1, 1]) {
          g.fillStyle = (i % 2 === 0) ? '#25581e' : '#3a7528';
          g.beginPath();
          g.moveTo(bx - 7, by);
          g.quadraticCurveTo(bx + 16, by + side * span * 0.52, bx + 42, by + side * span);
          g.quadraticCurveTo(bx + 18, by + side * span * 0.66, bx + 11, by);
          g.closePath();
          g.fill();
        }
      }
      const tx = new THREE.CanvasTexture(c);
      tx.colorSpace = THREE.SRGBColorSpace;
      tx.anisotropy = 4;
      return tx;
    }

    const adobeMaps  = makeAdobeMaps('#cfa978', 3, 2, 12, 8, 5);
    const towerMaps  = makeAdobeMaps('#c3996b', 1.4, 3.6, 19, 10, 2);
    const roofMaps   = makeTerracottaMaps(4, 2, 33);
    const cobbleMaps = makeCobbleMaps(5, 4, 41);

    const matAdobe      = new THREE.MeshStandardMaterial({ map: adobeMaps.map, bumpMap: adobeMaps.bumpMap, bumpScale: 0.14, roughness: 0.90, metalness: 0.04 });
    const matTower      = new THREE.MeshStandardMaterial({ map: towerMaps.map, bumpMap: towerMaps.bumpMap, bumpScale: 0.14, roughness: 0.90, metalness: 0.04 });
    const matTrimStone  = roughMat('#e3ceb0', { kind: 'stone', seed: 25, repeat: [2, 1], roughness: 0.84, bumpScale: 0.08 });
    const matRoof       = new THREE.MeshStandardMaterial({ map: roofMaps.map, bumpMap: roofMaps.bumpMap, bumpScale: 0.16, roughness: 0.82, metalness: 0.06 });
    const matCobble     = new THREE.MeshStandardMaterial({ map: cobbleMaps.map, bumpMap: cobbleMaps.bumpMap, bumpScale: 0.12, roughness: 0.92, metalness: 0.05 });
    const matWood       = roughMat('#6f3e22', { kind: 'wood', seed: 55, repeat: [1, 1], roughness: 0.62, bumpScale: 0.05 });
    const matBamboo     = roughMat('#dfb16a', { kind: 'wood', seed: 61, repeat: [1, 1], roughness: 0.72, bumpScale: 0.04 });
    const grassMapsMain = makeGrassMaps(6, 5, 67);
    const matField      = new THREE.MeshStandardMaterial({ map: grassMapsMain.map, bumpMap: grassMapsMain.bumpMap, bumpScale: 0.10, roughness: 0.94, metalness: 0.02 });
    const matTerracotta = roughMat('#be5634', { kind: 'plaster', seed: 73, repeat: [1, 1], roughness: 0.88, bumpScale: 0.05 });
    const matPurpleRice = roughMat('#7c3d7c', { kind: 'fabric', seed: 79, repeat: [1, 1], roughness: 0.72, bumpScale: 0.03 });

    const matShinyBrass = shinyMat('#f2c14e', { kind: 'metal', seed: 83, roughness: 0.16, metalness: 0.88, emissive: '#6e4908', emissiveIntensity: 0.16 });
    const matShinySteel = shinyMat('#dce4ec', { kind: 'metal', seed: 89, roughness: 0.14, metalness: 0.92 });
    const matBananaLeaf = shinyMat('#3e8538', { kind: 'plastic', seed: 95, roughness: 0.26, metalness: 0.06 });
    const matGlass      = shinyMat('#3b6ca8', { kind: 'tile', seed: 101, repeat: [2, 3], roughness: 0.14, metalness: 0.30, emissive: '#2c4c7d', emissiveIntensity: 0.32 });

    function pbrBox(w, h, d, mat, x, y, z, ink = 0.010) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      if (ink) outlinePBR(m, ink); else { m.castShadow = m.receiveShadow = true; }
      return m;
    }
    function pbrCyl(rt, rb, h, seg, mat, x, y, z, ink = 0.008) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
      m.position.set(x, y, z);
      if (ink) outlinePBR(m, ink); else { m.castShadow = m.receiveShadow = true; }
      return m;
    }

    function makeParol3D(x, y, z, sc = 0.58, starCol = '#e64b3c', coreCol = '#ffe066') {
      const root = new THREE.Group();
      root.position.set(x, y, z); root.scale.setScalar(sc);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.90, 8), matWood);
      cord.position.set(0, 0.96, 0); outlinePBR(cord, 0.005); root.add(cord);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.048, 12, 32), matBamboo);
      outlinePBR(ring, 0.012); root.add(ring);
      const backing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.59, 0.59, 0.05, 24),
        shinyMat('#fff3cf', { kind: 'ceramic', seed: 109, roughness: 0.16, metalness: 0.12, emissive: '#ffcf6b', emissiveIntensity: 0.38 })
      );
      backing.rotation.x = Math.PI / 2; root.add(backing);
      const shape = new THREE.Shape();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 0.60 : 0.25, a = -Math.PI / 2 + i * (Math.PI / 5);
        if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      shape.closePath();
      const starGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.055, bevelSize: 0.035, bevelSegments: 3 });
      starGeo.center();
      const starMesh = new THREE.Mesh(starGeo, shinyMat(starCol, { kind: 'plastic', seed: 115, roughness: 0.15, metalness: 0.20, emissive: starCol, emissiveIntensity: 0.30 }));
      outlinePBR(starMesh, 0.014); root.add(starMesh);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 16), matShinyBrass);
      core.scale.set(1, 1, 0.85); core.position.z = 0.095; outlinePBR(core, 0.010); root.add(core);
      const coreBack = core.clone(); coreBack.position.z = -0.095; root.add(coreBack);
      // Soft v14 glow sprite (NO floating dust)
      const glow = makeGlowSprite('#ffd980', 1.65, 0.36); glow.position.z = 0.18; root.add(glow);
      const tasselGroup = new THREE.Group(); tasselGroup.position.set(0, -0.60, 0);
      const matTassel = roughMat(coreCol, { kind: 'fabric', seed: 121, roughness: 0.55, emissive: '#b57b10', emissiveIntensity: 0.18 });
      for (const sx of [-0.25, 0.25]) {
        const str = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 6), matWood);
        str.position.set(sx, -0.13, 0); tasselGroup.add(str);
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.05, 12), matShinyBrass);
        collar.position.set(sx, -0.24, 0); outlinePBR(collar, 0.006); tasselGroup.add(collar);
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.30, 12), matTassel);
        cone.position.set(sx, -0.37, 0); outlinePBR(cone, 0.010); tasselGroup.add(cone);
      }
      root.add(tasselGroup); root.userData.tassels = tasselGroup;
      return root;
    }

    // =========================================================================
    // SET 1: SPANISH-COLONIAL CHURCH — applyMood('rainyNight') + soft glows
    // =========================================================================
    const churchScene = new THREE.Scene();
    applyMood(churchScene, 'rainyNight');

    const plazaMesh = new THREE.Mesh(new THREE.PlaneGeometry(22, 18), matCobble);
    plazaMesh.rotation.x = -Math.PI / 2; plazaMesh.receiveShadow = true; churchScene.add(plazaMesh);
    churchScene.add(pbrBox(4.2, 0.14, 1.35, matTrimStone, 0, 0.07, -1.65, 0.010));
    churchScene.add(pbrBox(3.4, 0.14, 0.95, matTrimStone, 0, 0.21, -1.78, 0.010));

    // Hollow church facade with TRUE doorway opening (no solid wall behind open doors!)
    churchScene.add(pbrBox(2.28, 3.85, 0.42, matAdobe, -2.06, 1.925, -2.11, 0.014)); // left facade
    churchScene.add(pbrBox(2.28, 3.85, 0.42, matAdobe,  2.06, 1.925, -2.11, 0.014)); // right facade
    churchScene.add(pbrBox(1.88, 1.13, 0.42, matAdobe,  0.00, 3.285, -2.11, 0.014)); // header above door
    // Deep exterior nave side walls so angled shots see a real full-depth colonial church
    churchScene.add(pbrBox(0.32, 3.85, 4.70, matAdobe, -3.04, 1.925, -4.55, 0.012));
    churchScene.add(pbrBox(0.32, 3.85, 4.70, matAdobe,  3.04, 1.925, -4.55, 0.012));
    churchScene.add(pbrBox(6.40, 3.85, 0.32, matAdobe,  0.00, 1.925, -6.82, 0.012));

    // Real recessed 3D church interior (nave, pews, altar, crucifix, candles, stained glass, chandeliers)
    const warmInterior = new THREE.Group();
    warmInterior.visible = true;
    churchScene.add(warmInterior);
    const matIntWall = roughMat('#f3e4c8', { kind: 'plaster', seed: 301 });
    const matIntTrim = roughMat('#c89c5a', { kind: 'wood', seed: 302 });
    const matIntFloor = shinyMat('#e0cfb2', { kind: 'tile', seed: 303, roughness: 0.48 });
    const matAisleCarpet = roughMat('#8c2620', { kind: 'fabric', seed: 304 });
    const matPewWood = roughMat('#6b4125', { kind: 'wood', seed: 305 });
    const matCandle = roughMat('#fff6dd', { kind: 'plaster', seed: 306 });
    const matFlame = new THREE.MeshBasicMaterial({ color: '#ffd966' });
    const matAltarCloth = roughMat('#faf4e8', { kind: 'fabric', seed: 307 });

    // Interior floor (flush with top stone step at y = 0.28) & red center aisle runner
    const intFloor = new THREE.Mesh(new THREE.BoxGeometry(5.80, 0.28, 4.65), matIntFloor);
    intFloor.position.set(0, 0.14, -4.45); intFloor.receiveShadow = true; warmInterior.add(intFloor);
    const carpet = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.02, 4.10), matAisleCarpet);
    carpet.position.set(0, 0.29, -4.15); warmInterior.add(carpet);

    // Interior plaster side walls & vaulted warm wooden ceiling
    const intWallL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.45, 4.55), matIntWall);
    intWallL.position.set(-2.82, 2.00, -4.48); warmInterior.add(intWallL);
    const intWallR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.45, 4.55), matIntWall);
    intWallR.position.set( 2.82, 2.00, -4.48); warmInterior.add(intWallR);
    const intBackWall = new THREE.Mesh(new THREE.BoxGeometry(5.80, 3.45, 0.08), matIntWall);
    intBackWall.position.set(0, 2.00, -6.62); warmInterior.add(intBackWall);
    const intCeiling = new THREE.Mesh(new THREE.BoxGeometry(5.80, 0.16, 4.60), matPewWood);
    intCeiling.position.set(0, 3.68, -4.48); warmInterior.add(intCeiling);
    // Warm inner doorway jamb lining so the wall thickness looks finished
    for (const jx of [-0.91, 0.91]) {
      warmInterior.add(pbrBox(0.08, 2.48, 0.44, matTrimStone, jx, 1.50, -2.11, 0.004));
    }

    // Interior arches / pilasters along both nave walls for strong perspective depth
    for (const az of [-3.30, -4.45, -5.60]) {
      for (const sx of [-2.68, 2.68]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.42, 0.24), matIntTrim);
        col.position.set(sx, 1.98, az); warmInterior.add(col);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(5.60, 0.16, 0.20), matPewWood);
      beam.position.set(0, 3.50, az); warmInterior.add(beam);
    }

    // Wooden church pews (left & right of center aisle)
    for (const pz of [-3.05, -3.72, -4.39, -5.06]) {
      for (const sx of [-1.42, 1.42]) {
        const seat = pbrBox(1.52, 0.09, 0.36, matPewWood, sx, 0.66, pz, 0.005);
        warmInterior.add(seat);
        const back = pbrBox(1.52, 0.44, 0.08, matPewWood, sx, 0.92, pz - 0.14, 0.005);
        warmInterior.add(back);
        for (const lx of [-0.62, 0.62]) {
          warmInterior.add(pbrBox(0.10, 0.40, 0.32, matPewWood, sx + lx, 0.46, pz, 0.004));
        }
      }
    }

    // Raised sanctuary dais + colonial altar + tabernacle + crucifix + candles
    warmInterior.add(pbrBox(3.60, 0.18, 1.35, matIntFloor, 0, 0.37, -5.98, 0.006));
    // Gold/wood retablo backdrop behind altar
    warmInterior.add(pbrBox(1.90, 2.65, 0.18, matIntTrim, 0, 1.78, -6.50, 0.008));
    warmInterior.add(pbrBox(1.56, 2.15, 0.08, matPewWood, 0, 1.68, -6.38, 0.005));
    // Altar table with draped white cloth
    warmInterior.add(pbrBox(1.52, 0.62, 0.62, matPewWood, 0, 0.77, -5.90, 0.006));
    warmInterior.add(pbrBox(1.58, 0.16, 0.66, matAltarCloth, 0, 1.06, -5.90, 0.004));
    // Tabernacle + brass crucifix centered on the altar
    warmInterior.add(pbrBox(0.30, 0.32, 0.24, matShinyBrass, 0, 1.30, -5.96, 0.005));
    warmInterior.add(pbrBox(0.08, 0.68, 0.06, matShinyBrass, 0, 1.80, -6.02, 0.004));
    warmInterior.add(pbrBox(0.38, 0.07, 0.06, matShinyBrass, 0, 1.94, -6.02, 0.004));
    // Glowing sanctuary altar candles
    for (const cx of [-0.58, -0.40, 0.40, 0.58]) {
      warmInterior.add(pbrCyl(0.032, 0.032, 0.28, 8, matCandle, cx, 1.28, -5.88, 0.002));
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), matFlame);
      fl.position.set(cx, 1.46, -5.88); warmInterior.add(fl);
      const cg = makeGlowSprite('#ffd66b', 0.55, 0.72);
      cg.position.set(cx, 1.46, -5.84); warmInterior.add(cg);
    }

    // Glowing stained-glass arch window high on the back sanctuary wall
    const sgGlass = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: '#ffcf6b' }));
    sgGlass.position.set(0, 2.95, -6.54); warmInterior.add(sgGlass);
    const sgGlow = makeGlowSprite('#ffdd88', 2.2, 0.48);
    sgGlow.position.set(0, 2.95, -6.46); warmInterior.add(sgGlow);

    // Two warm brass hanging chandeliers along the central aisle
    for (const hz of [-3.30, -4.65]) {
      warmInterior.add(pbrCyl(0.025, 0.025, 0.75, 6, matShinyBrass, 0, 3.28, hz, 0.002));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.032, 8, 18), matShinyBrass);
      ring.rotation.x = Math.PI / 2; ring.position.set(0, 2.86, hz); warmInterior.add(ring);
      const hg = makeGlowSprite('#ffd27a', 1.45, 0.55);
      hg.position.set(0, 2.86, hz); warmInterior.add(hg);
    }

    // Soft interior fill lights so altar & pews stay richly lit when doors open
    const naveLight = new THREE.PointLight('#ffca72', 3.4, 9.5);
    naveLight.position.set(0, 2.60, -4.60); warmInterior.add(naveLight);
    const altarLight = new THREE.PointLight('#ffd88a', 2.8, 7.0);
    altarLight.position.set(0, 2.15, -5.65); warmInterior.add(altarLight);

    const doorBeam = makeLightBeam(2.7, 3.6, '#ffe2a4', 0.24);
    doorBeam.position.set(0, 0.72, -1.05); doorBeam.rotation.x = -0.82; doorBeam.visible = false; churchScene.add(doorBeam);
    const interiorGlow = new THREE.PointLight('#ffbd55', 0, 8);
    interiorGlow.position.set(0, 1.7, -1.1); churchScene.add(interiorGlow);

    for (const px of [-2.85, -1.32, 1.32, 2.85]) churchScene.add(pbrBox(0.36, 3.92, 0.28, matTrimStone, px, 1.96, -1.86, 0.010));
    churchScene.add(pbrBox(6.8, 0.24, 1.52, matTrimStone, 0, 3.94, -2.42, 0.012));
    for (let dx = -2.9; dx <= 2.9; dx += 0.45) churchScene.add(pbrBox(0.16, 0.14, 0.18, matTrimStone, dx, 3.76, -1.82, 0.006));

    // Symmetrical gable pediment + pitched terracotta clay-tile roof
    const gableHalfW = 3.18, gableH = 1.48, gableBaseY = 4.06;
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-gableHalfW, 0); gableShape.lineTo(gableHalfW, 0); gableShape.lineTo(0, gableH); gableShape.closePath();
    const gableMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(gableShape, { depth: 1.22, bevelEnabled: false }), matAdobe);
    gableMesh.position.set(0, gableBaseY, -3.11); outlinePBR(gableMesh, 0.014); churchScene.add(gableMesh);

    const slopeAngle = Math.atan2(gableH, gableHalfW), slopeLen = Math.hypot(gableHalfW, gableH) + 0.34;
    const roofDepth = 1.72, roofThick = 0.20;
    for (const side of [-1, 1]) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, roofThick, roofDepth), matRoof);
      slab.rotation.z = side === -1 ? slopeAngle : -slopeAngle;
      slab.position.set(
        side * (gableHalfW * 0.5) + (side === -1 ? -Math.sin(slopeAngle) : Math.sin(slopeAngle)) * (roofThick * 0.5),
        gableBaseY + (gableH * 0.5) + Math.cos(slopeAngle) * (roofThick * 0.5), -2.46
      );
      outlinePBR(slab, 0.012); churchScene.add(slab);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(slopeLen - 0.14, 0.14, 0.16), matTrimStone);
      trim.rotation.z = side === -1 ? slopeAngle : -slopeAngle;
      trim.position.set(side * (gableHalfW * 0.5), gableBaseY + (gableH * 0.5) - 0.04, -1.82);
      outlinePBR(trim, 0.008); churchScene.add(trim);
    }
    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, roofDepth + 0.08, 12), matRoof);
    ridge.rotation.x = Math.PI / 2; ridge.position.set(0, gableBaseY + gableH + 0.14, -2.46);
    outlinePBR(ridge, 0.010); churchScene.add(ridge);

    const roseFrame = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.075, 10, 24), matTrimStone);
    roseFrame.position.set(0, gableBaseY + 0.62, -1.86); outlinePBR(roseFrame, 0.010); churchScene.add(roseFrame);
    const roseGlass = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), matGlass);
    roseGlass.position.set(0, gableBaseY + 0.62, -1.87); churchScene.add(roseGlass);

    churchScene.add(pbrBox(0.42, 0.20, 0.42, matTrimStone, 0, gableBaseY + gableH + 0.22, -2.38, 0.010));
    churchScene.add(pbrBox(0.15, 0.84, 0.15, matShinyBrass, 0, gableBaseY + gableH + 0.72, -2.38, 0.010));
    churchScene.add(pbrBox(0.54, 0.14, 0.15, matShinyBrass, 0, gableBaseY + gableH + 0.86, -2.38, 0.010));

    churchScene.add(pbrBox(1.55, 5.05, 1.35, matTower, -3.62, 2.525, -2.55, 0.014));
    churchScene.add(pbrBox(1.80, 0.20, 1.56, matTrimStone, -3.62, 5.05, -2.55, 0.012));
    const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.30, 0.92, 4), matRoof);
    towerRoof.rotation.y = Math.PI / 4; towerRoof.position.set(-3.62, 5.61, -2.55);
    outlinePBR(towerRoof, 0.012); churchScene.add(towerRoof);
    const towerFinial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), matShinyBrass);
    towerFinial.position.set(-3.62, 6.12, -2.55); outlinePBR(towerFinial, 0.006); churchScene.add(towerFinial);
    churchScene.add(pbrBox(0.70, 1.05, 0.12, roughMat('#241c29', { kind: 'concrete', seed: 131 }), -3.62, 4.08, -1.86, 0.008));
    churchScene.add(pbrCyl(0.14, 0.28, 0.38, 16, matShinyBrass, -3.62, 3.92, -1.78, 0.009));

    const doorPivotL = new THREE.Group(); doorPivotL.position.set(-0.92, 1.50, -1.88); churchScene.add(doorPivotL);
    const doorPivotR = new THREE.Group(); doorPivotR.position.set( 0.92, 1.50, -1.88); churchScene.add(doorPivotR);
    doorPivotL.add(pbrBox(0.92, 2.48, 0.16, matWood, 0.46, 0, 0, 0.010));
    doorPivotR.add(pbrBox(0.92, 2.48, 0.16, matWood, -0.46, 0, 0, 0.010));
    for (const [piv, off] of [[doorPivotL, 0.46], [doorPivotR, -0.46]]) {
      for (const py of [-0.55, 0.65]) piv.add(pbrBox(0.60, 0.60, 0.06, matWood, off, py, 0.09, 0.006));
      const kn = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 8, 16), matShinyBrass);
      kn.position.set(off > 0 ? 0.72 : -0.72, -0.32, 0.12); outlinePBR(kn, 0.004); piv.add(kn);
    }
    churchScene.add(pbrBox(2.26, 0.30, 0.38, matTrimStone, 0, 2.78, -1.86, 0.012));
    for (const sx of [-1.08, 1.08]) churchScene.add(pbrBox(0.34, 2.66, 0.38, matTrimStone, sx, 1.46, -1.86, 0.012));

    const banSign = makeSign(['IPINATIGIL', '1680 - 1689'], 1.42, 0.56, { bg: '#f5e7c6', fg: '#9c2d22', border: '#241726' });
    banSign.position.set(0, 1.88, -1.72); churchScene.add(banSign);
    const mexicoSign = makeSign(['MEXICO · 1587', 'POPE SIXTUS V'], 1.66, 0.56, { bg: '#f8ebd0', fg: '#2b4a78', border: '#241726' });
    mexicoSign.position.set(0, 3.16, -1.68); mexicoSign.visible = false; churchScene.add(mexicoSign);
    const openSign = makeSign(['SIMBANG GABI', '1689 - NGAYON'], 1.66, 0.56, { bg: '#fff3cf', fg: '#26613b', border: '#241726' });
    openSign.position.set(0, 3.16, -1.68); openSign.visible = false; churchScene.add(openSign);

    const lockGroup = new THREE.Group(); lockGroup.position.set(0, 1.26, -1.70); churchScene.add(lockGroup);
    const lockBody = pbrBox(0.28, 0.28, 0.12, matShinyBrass, 0, 0, 0, 0.010); lockGroup.add(lockBody);
    const lockShackle = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.030, 10, 18, Math.PI), matShinySteel);
    lockShackle.position.set(0, 0.15, 0); outlinePBR(lockShackle, 0.006); lockGroup.add(lockShackle);

    for (const sx of [-2.08, 2.08]) {
      churchScene.add(pbrBox(0.88, 1.44, 0.14, matWood, sx, 2.08, -1.89, 0.010));
      churchScene.add(pbrBox(0.70, 1.24, 0.06, matGlass, sx, 2.08, -1.83, 0));
    }

    const parols = [
      makeParol3D(-1.75, 3.12, -1.12, 0.58, '#e64b3c', '#ffe066'),
      makeParol3D(-0.86, 3.50, -1.02, 0.50, '#3ab5a8', '#ffe066'),
      makeParol3D( 0.86, 3.50, -1.02, 0.50, '#3ab5a8', '#ffe066'),
      makeParol3D( 1.75, 3.12, -1.12, 0.58, '#e64b3c', '#ffe066'),
    ];
    for (const p of parols) churchScene.add(p);

    for (const sx of [-1.52, 1.52]) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), new THREE.MeshBasicMaterial({ color: '#ffe699' }));
      lamp.position.set(sx, 2.48, -1.58); outlinePBR(lamp, 0.006); churchScene.add(lamp);
      const gl = makeGlowSprite('#ffcf75', 1.55, 0.55); gl.position.set(sx, 2.48, -1.48); churchScene.add(gl);
      const pl = new THREE.PointLight('#ffca70', 2.4, 5.2); pl.position.set(sx, 2.48, -1.25); churchScene.add(pl);
    }

    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.58, 24), new THREE.MeshBasicMaterial({ color: '#fff2c2', fog: false }));
    moon.position.set(2.35, 5.75, -5.8); churchScene.add(moon);
    const moonGlow = makeGlowSprite('#ffeab0', 2.8, 0.35); moonGlow.position.set(2.35, 5.75, -5.9); churchScene.add(moonGlow);

    // =========================================================================
    // SET 2: REBUILT DAWN PHILIPPINE RICE FIELD (PALAYAN) — applyMood('golden')
    //        Dirt pilapil path, glistening flooded paddies, swaying rice stalks,
    //        coconut palms, detailed bahay kubo, bamboo fence, distant church!
    // =========================================================================
    const bukidScene = new THREE.Scene();
    applyMood(bukidScene, 'golden');

    // Deterministic seeded helper (ZERO Math.random)
    const bsh = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

    // Realistic Philippine rice-field materials (High-contrast Canvas PBR)
    const soilMaps    = makeSoilMaps(2, 5, 201);
    const bundMaps    = makeGrassMaps(4, 1.5, 207);
    const sawaliMaps  = makeSawaliMaps(2, 1.5, 261);
    const nipaMaps    = makeNipaMaps(2.5, 2.0, 263);
    const barkMaps    = makePalmBarkMaps(1, 3, 243);
    const frondTex    = makePalmFrondTexture();

    const matDirtPath = new THREE.MeshStandardMaterial({ map: soilMaps.map, bumpMap: soilMaps.bumpMap, bumpScale: 0.13, roughness: 0.95, metalness: 0.02 });
    const matBund     = new THREE.MeshStandardMaterial({ map: bundMaps.map, bumpMap: bundMaps.bumpMap, bumpScale: 0.10, roughness: 0.92, metalness: 0.02 });
    const matWater    = shinyMat('#cfa062', { kind: 'tile', seed: 213, repeat: [4, 4], roughness: 0.08, metalness: 0.48, emissive: '#6a481e', emissiveIntensity: 0.24 });
    const matStalk    = roughMat('#5f8f2f', { kind: 'fabric', seed: 219, roughness: 0.80, bumpScale: 0.02 });
    const matGrain    = roughMat('#deb848', { kind: 'fabric', seed: 225, roughness: 0.72, bumpScale: 0.02 });
    const matSawali   = new THREE.MeshStandardMaterial({ map: sawaliMaps.map, bumpMap: sawaliMaps.bumpMap, bumpScale: 0.11, roughness: 0.84, metalness: 0.02 });
    const matThatch   = new THREE.MeshStandardMaterial({ map: nipaMaps.map, bumpMap: nipaMaps.bumpMap, bumpScale: 0.16, roughness: 0.94, metalness: 0.02 });
    const matBark     = new THREE.MeshStandardMaterial({ map: barkMaps.map, bumpMap: barkMaps.bumpMap, bumpScale: 0.12, roughness: 0.90, metalness: 0.02 });
    const matFrondTex = new THREE.MeshStandardMaterial({ map: frondTex, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.72, metalness: 0.04 });

    const fieldGround = new THREE.Mesh(new THREE.PlaneGeometry(32, 26), matField);
    fieldGround.rotation.x = -Math.PI / 2; fieldGround.receiveShadow = true; bukidScene.add(fieldGround);

    for (const [px, pz, pw, pd] of [
      [-3.55, -2.0, 4.4, 3.8], [3.55, -2.0, 4.4, 3.8],
      [-3.95, -6.1, 5.2, 3.8], [3.95, -6.1, 5.2, 3.8],
    ]) {
      const water = new THREE.Mesh(new THREE.PlaneGeometry(pw, pd), matWater);
      water.rotation.x = -Math.PI / 2; water.position.set(px, 0.025, pz);
      water.receiveShadow = true; bukidScene.add(water);
    }

    bukidScene.add(pbrBox(2.45, 0.06, 14.0, matDirtPath, 0.0, 0.03, -2.5, 0));
    for (const bx of [-1.28, 1.28]) bukidScene.add(pbrBox(0.34, 0.17, 14.0, matBund, bx, 0.085, -2.5, 0.005));
    for (const bz of [-4.0, -8.2]) bukidScene.add(pbrBox(15.0, 0.17, 0.34, matBund, 0.0, 0.085, bz, 0.005));

    const stalkGroups = [];
    const rPalay = _rng(309);
    for (const side of [-1, 1]) {
      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 5; col++) {
          const sx = side * (1.68 + col * 0.62) + (rPalay() - 0.5) * 0.14;
          const sz = -0.35 - row * 0.72 + (rPalay() - 0.5) * 0.12;
          if (side === -1 && sx < -2.35 && sz < -2.5 && sz > -5.5) continue;
          const g = new THREE.Group(); g.position.set(sx, 0.03, sz);
          for (let b = 0; b < 4; b++) {
            const ang = (b / 4) * Math.PI * 2 + rPalay() * 0.6;
            const h = 0.44 + rPalay() * 0.16;
            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.018, h, 5), matStalk);
            stem.position.set(Math.cos(ang) * 0.055, h * 0.5, Math.sin(ang) * 0.055);
            stem.rotation.z = Math.cos(ang) * 0.24;
            stem.rotation.x = Math.sin(ang) * 0.20;
            g.add(stem);
            const head = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.18, 5), matGrain);
            head.position.set(Math.cos(ang) * 0.15, h * 0.96, Math.sin(ang) * 0.15);
            head.rotation.z = Math.cos(ang) * 0.65;
            g.add(head);
          }
          bukidScene.add(g); stalkGroups.push(g);
        }
      }
    }

    function makePalm(px, pz, sc = 1.0, lean = 0.18) {
      const grp = new THREE.Group(); grp.position.set(px, 0, pz); grp.scale.setScalar(sc);
      const segs = 8; let cx = 0, cy = 0;
      for (let i = 0; i < segs; i++) {
        const segH = 0.64;
        const rBot = 0.22 - i * 0.015, rTop = 0.20 - i * 0.015;
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH, 10), matBark);
        seg.position.set(cx, cy + segH * 0.5, 0);
        seg.rotation.z = -lean * (0.45 + i * 0.08);
        outlinePBR(seg, 0.007); grp.add(seg);
        cx += Math.sin(lean * (0.45 + i * 0.08)) * segH * 0.86;
        cy += segH * 0.94;
      }
      const matCoco = roughMat('#5c3d22', { kind: 'wood', seed: 251, roughness: 0.78 });
      for (let k = 0; k < 5; k++) {
        const a = k * (Math.PI * 2 / 5) + 0.3;
        const coco = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 10), matCoco);
        coco.position.set(cx + Math.cos(a) * 0.19, cy - 0.14, Math.sin(a) * 0.19);
        outlinePBR(coco, 0.005); grp.add(coco);
      }
      const crown = new THREE.Group(); crown.position.set(cx, cy + 0.06, 0);
      for (let f = 0; f < 11; f++) {
        const yaw = (f / 11) * Math.PI * 2 + (f % 2) * 0.12;
        const tierTilt = (f % 3 === 0) ? 0.18 : (f % 3 === 1 ? -0.14 : -0.44);
        const fg = new THREE.Group(); fg.rotation.y = yaw;
        const planeGeo = new THREE.PlaneGeometry(2.65, 1.15, 6, 1);
        const pos = planeGeo.attributes.position;
        for (let vi = 0; vi < pos.count; vi++) {
          const lx = pos.getX(vi) + 1.325;
          const u = lx / 2.65;
          pos.setX(vi, lx);
          pos.setY(vi, pos.getY(vi) - u * u * 0.88 + Math.sin(u * Math.PI) * 0.28);
        }
        planeGeo.computeVertexNormals();
        const frond = new THREE.Mesh(planeGeo, matFrondTex);
        frond.rotation.x = 0.22;
        frond.rotation.z = tierTilt - 0.12;
        fg.add(frond);
        crown.add(fg);
      }
      grp.add(crown); grp.userData.crown = crown;
      return grp;
    }
    const palmL = makePalm(-3.55, -2.55, 1.04, 0.15); bukidScene.add(palmL);
    const palmR = makePalm( 3.35, -4.65, 1.14, -0.14); bukidScene.add(palmR);
    const palmFar = makePalm(-1.85, -8.85, 0.90, 0.12); bukidScene.add(palmFar);

    const riseSun = new THREE.Mesh(new THREE.SphereGeometry(1.18, 24, 24), new THREE.MeshBasicMaterial({ color: '#ffefc2' }));
    riseSun.position.set(1.3, 2.2, -13.5); bukidScene.add(riseSun);
    const sunGlow = makeGlowSprite('#ffd478', 7.2, 0.62); sunGlow.position.set(1.3, 2.2, -13.7); bukidScene.add(sunGlow);

    const hillMatFar  = new THREE.MeshStandardMaterial({ map: grassMapsMain.map, color: '#6b8048', roughness: 0.96 });
    const hillMatNear = new THREE.MeshStandardMaterial({ map: grassMapsMain.map, bumpMap: grassMapsMain.bumpMap, bumpScale: 0.09, color: '#587834', roughness: 0.94 });
    for (const [hx, hy, hz, hr, hmat] of [
      [-6.5, -0.6, -12.0, 4.4, hillMatFar],
      [ 1.2, -0.5, -11.4, 4.8, hillMatNear],
      [ 7.5, -0.7, -11.8, 4.3, hillMatFar],
      [-2.8, -0.9, -9.8,  3.1, hillMatNear],
      [ 4.8, -0.9, -9.6,  3.0, hillMatNear],
    ]) {
      const h = new THREE.Mesh(new THREE.SphereGeometry(hr, 24, 16), hmat);
      h.scale.set(1.5, 0.50, 0.68); h.position.set(hx, hy, hz); bukidScene.add(h);
    }

    bukidScene.add(pbrBox(1.02, 2.25, 0.92, matTower, 2.95, 1.12, -7.8, 0.008));
    const distRoof = new THREE.Mesh(new THREE.ConeGeometry(0.84, 0.68, 4), matRoof);
    distRoof.rotation.y = Math.PI / 4; distRoof.position.set(2.95, 2.58, -7.8); outlinePBR(distRoof, 0.008); bukidScene.add(distRoof);
    const distCross = pbrBox(0.08, 0.45, 0.08, matShinyBrass, 2.95, 3.02, -7.8, 0.004); bukidScene.add(distCross);

    const kuboX = -3.05, kuboZ = -3.85;
    bukidScene.add(pbrBox(2.20, 1.40, 1.70, matSawali, kuboX, 1.30, kuboZ, 0.010));
    for (const [lx, lz] of [[-0.98,-0.74],[0.98,-0.74],[-0.98,0.74],[0.98,0.74]])
      bukidScene.add(pbrBox(0.15, 2.08, 0.15, matWood, kuboX + lx, 1.04, kuboZ + lz, 0.008));
    bukidScene.add(pbrBox(2.42, 0.14, 1.92, matWood, kuboX, 0.64, kuboZ, 0.008));
    bukidScene.add(pbrBox(0.70, 0.56, 0.08, new THREE.MeshBasicMaterial({ color: '#ffdd82' }), kuboX + 0.36, 1.36, kuboZ + 0.86, 0));
    const kWinGlow = makeGlowSprite('#ffd470', 1.45, 0.48); kWinGlow.position.set(kuboX + 0.36, 1.36, kuboZ + 0.96); bukidScene.add(kWinGlow);
    bukidScene.add(pbrBox(0.82, 0.08, 0.12, matWood, kuboX + 0.36, 1.66, kuboZ + 0.88, 0.005));
    bukidScene.add(pbrBox(0.82, 0.08, 0.12, matWood, kuboX + 0.36, 1.06, kuboZ + 0.88, 0.005));
    const shutter = pbrBox(0.74, 0.54, 0.05, matThatch, kuboX + 0.36, 1.72, kuboZ + 1.12, 0.005);
    shutter.rotation.x = -0.78; bukidScene.add(shutter);
    for (const lx of [-0.55, -0.15]) {
      const rail = pbrBox(0.06, 0.84, 0.06, matBamboo, kuboX + lx, 0.36, kuboZ + 1.06, 0.004);
      rail.rotation.x = -0.35; bukidScene.add(rail);
    }
    for (const ry of [0.16, 0.38, 0.58]) bukidScene.add(pbrBox(0.46, 0.05, 0.06, matBamboo, kuboX - 0.35, ry, kuboZ + 1.16 - ry * 0.35, 0.004));
    const kuboRoof = new THREE.Mesh(new THREE.ConeGeometry(2.15, 1.25, 4), matThatch);
    kuboRoof.rotation.y = Math.PI / 4; kuboRoof.position.set(kuboX, 2.58, kuboZ); outlinePBR(kuboRoof, 0.012); bukidScene.add(kuboRoof);
    const kuboCap = new THREE.Mesh(new THREE.ConeGeometry(1.18, 0.65, 4), matThatch);
    kuboCap.rotation.y = Math.PI / 4; kuboCap.position.set(kuboX, 2.98, kuboZ); outlinePBR(kuboCap, 0.008); bukidScene.add(kuboCap);

    for (const fx of [-1.42, 1.42]) {
      for (const fz of [-1.2, -2.5, -3.8]) bukidScene.add(pbrCyl(0.05, 0.055, 0.82, 8, matBamboo, fx, 0.41, fz, 0.006));
      for (const fy of [0.32, 0.62]) {
        const rail = pbrCyl(0.032, 0.032, 2.85, 8, matBamboo, fx, fy, -2.5, 0.005);
        rail.rotation.x = Math.PI / 2; bukidScene.add(rail);
      }
    }

    const sackMat = roughMat('#bfa06d', { kind: 'fabric', seed: 263, roughness: 0.94, bumpScale: 0.06 });
    const sack1 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), sackMat);
    sack1.scale.set(1.0, 1.15, 0.85); sack1.position.set(-1.55, 0.28, -0.75); outlinePBR(sack1, 0.007); bukidScene.add(sack1);
    const sack2 = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), sackMat);
    sack2.scale.set(1.0, 1.10, 0.85); sack2.position.set(-1.22, 0.22, -0.92); outlinePBR(sack2, 0.006); bukidScene.add(sack2);

    bukidScene.add(pbrBox(0.12, 1.88, 0.12, matWood, 1.82, 0.94, -2.35, 0.008));
    const fieldSign = makeSign(['1669', 'BAGO SUMIKAT'], 1.44, 0.54, { bg: '#f5e7c6', fg: '#3b2b18', border: '#241726' });
    fieldSign.position.set(1.82, 1.98, -2.28); bukidScene.add(fieldSign);

    // =========================================================================
    // SET 3: BIBINGKA & PUTO BUMBONG STALL — applyMood('church')
    // =========================================================================
    const stallScene = new THREE.Scene();
    applyMood(stallScene, 'church');

    const sFloor = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), matCobble);
    sFloor.rotation.x = -Math.PI / 2; sFloor.receiveShadow = true; stallScene.add(sFloor);
    stallScene.add(pbrBox(3.4, 0.95, 1.0, matWood, 0, 0.475, -1.6, 0.012));
    stallScene.add(pbrBox(3.6, 0.10, 1.15, matBamboo, 0, 0.98, -1.6, 0.010));
    for (const px of [-1.55, 1.55]) stallScene.add(pbrCyl(0.08, 0.08, 2.8, 10, matBamboo, px, 1.4, -1.5, 0.008));
    const stallAwning = pbrBox(4.0, 0.18, 1.85, matRoof, 0, 2.82, -1.45, 0.012);
    stallAwning.rotation.x = 0.22; stallScene.add(stallAwning);
    const stallSign = makeSign(['BIBINGKA', 'PUTO BUMBONG'], 1.95, 0.56, { bg: '#fff3cf', fg: '#9c2d22', border: '#241726' });
    stallSign.position.set(0, 2.38, -1.15); stallScene.add(stallSign);

    stallScene.add(pbrCyl(0.36, 0.28, 0.34, 16, matTerracotta, -0.78, 1.20, -1.55, 0.010));
    const ember = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 16), new THREE.MeshBasicMaterial({ color: '#ff7722' }));
    ember.position.set(-0.78, 1.38, -1.55); stallScene.add(ember);
    const emberGlow = makeGlowSprite('#ff9840', 1.4, 0.48); emberGlow.position.set(-0.78, 1.46, -1.48); stallScene.add(emberGlow);
    stallScene.add(pbrCyl(0.30, 0.30, 0.05, 16, matBananaLeaf, -0.78, 1.43, -1.55, 0.006));

    stallScene.add(pbrCyl(0.26, 0.28, 0.38, 16, matShinyBrass, 0.68, 1.22, -1.55, 0.010));
    for (const bx of [0.54, 0.68, 0.82]) stallScene.add(pbrCyl(0.045, 0.045, 0.26, 10, matBamboo, bx, 1.50, -1.55, 0.006));
    for (const rx of [-0.12, 0.05, 0.22]) {
      const roll = pbrCyl(0.055, 0.055, 0.24, 10, matPurpleRice, rx, 1.12, -1.35, 0.005);
      roll.rotation.z = Math.PI / 2; stallScene.add(roll);
    }
    const stallParol = makeParol3D(1.38, 2.25, -1.05, 0.38, '#e64b3c', '#ffe066'); stallScene.add(stallParol);
    const stallParol2 = makeParol3D(-1.38, 2.25, -1.05, 0.38, '#3ab5a8', '#ffe066'); stallScene.add(stallParol2);

    const puffs = [];
    for (let i = 0; i < 6; i++) {
      const pf = new THREE.Mesh(new THREE.SphereGeometry(0.10 + (i % 2) * 0.04, 10, 10), new THREE.MeshBasicMaterial({ color: '#fff8ec', transparent: true, opacity: 0.42 }));
      stallScene.add(pf); puffs.push(pf);
    }

    // ---- Actors ----
    const taoChurch = addActor(churchScene, 'taongBayan', -0.95, 0.05);
    const farmerChurch = addActor(churchScene, 'farmer', 0.95, 0.15);
    const taoBukid = addActor(bukidScene, 'taongBayan', -1.15, 0.20);
    const farmerBukid = addActor(bukidScene, 'farmer', 0.65, 0.05);
    const taoStall = addActor(stallScene, 'taongBayan', -0.95, 0.15);
    const tindera = addActor(stallScene, 'tindera', 0.15, -2.35);

    const fadeEl = document.createElement('div');
    fadeEl.style.cssText = 'position:absolute;inset:0;background:#120d16;opacity:0;pointer-events:none;z-index:20;';
    document.getElementById('stage-wrap').appendChild(fadeEl);

    function renderAt(t) {
      hideCast();
      fadeEl.style.opacity = t > 91.6 ? clamp01((t - 91.6) / 2.5).toFixed(3) : '0';

      for (let i = 0; i < parols.length; i++) {
        parols[i].rotation.z = Math.sin(t * 1.5 + i * 1.0) * 0.055;
        parols[i].rotation.y = Math.sin(t * 1.15 + i * 1.35) * 0.36;
        parols[i].userData.tassels.rotation.z = Math.sin(t * 2.0 + i * 0.9) * 0.09;
      }
      stallParol.rotation.y = Math.sin(t * 1.3) * 0.32;
      stallParol2.rotation.y = Math.sin(t * 1.3 + 1.2) * 0.32;
      palmL.userData.crown.rotation.z = Math.sin(t * 0.9) * 0.04;
      palmR.userData.crown.rotation.z = Math.sin(t * 0.85 + 1.1) * 0.04;
      for (let i = 0; i < stalkGroups.length; i++) stalkGroups[i].rotation.z = Math.sin(t * 1.6 + i * 0.45) * 0.07;

      const activeCap = CAPTIONS.find((c) => t >= c.start && t <= c.end);
      const taoTalking = !!(activeCap && activeCap.speaker === 'taongBayan');
      const farmerTalking = !!(activeCap && activeCap.speaker === 'farmer');

      banSign.visible = false; mexicoSign.visible = false; openSign.visible = false;
      lockGroup.visible = false; warmInterior.visible = false; doorBeam.visible = false;
      interiorGlow.intensity = 0; doorPivotL.rotation.y = 0; doorPivotR.rotation.y = 0;
      lockBody.rotation.z = 0;

      let scene = churchScene;

      if (t < 3.62) {
        // SHOT 1: Dramatic Hook — low wide to tight push-in zoom on locked church door
        banSign.visible = true; lockGroup.visible = true;
        lockBody.rotation.z = (t >= 1.3 && t <= 2.9) ? Math.sin(t * 26) * 0.09 : 0;
        const k = clamp01(t / 3.62);
        setCineCam([-0.22, 1.78, 8.85], [-0.08, 1.56, 6.75], [-0.12, 1.15, -1.55], [-0.05, 1.05, -1.55], k, { fov0: 58, fov1: 47, roll0: -0.8, roll1: -2.0, t, sway: 0.015 });
        taoChurch.root.visible = true; taoChurch.root.position.set(-0.95, 0, 0.05);
        taoChurch.play({ view: 'front', pose: 'stand', action: t < 1.50 ? 'wave' : 'point', expr: t < 1.50 ? 'happy' : 'surprised', t, dir: 1, talking: taoTalking });
      } else if (t < 7.10) {
        // SHOT 2A: Cut to left 3/4 angle — textured adobe wall + thinking host
        banSign.visible = true; lockGroup.visible = true;
        const k = clamp01((t - 3.62) / 3.48);
        setCineCam([-2.15, 1.92, 7.35], [-1.35, 1.85, 6.45], [0.05, 1.25, -1.60], [0.0, 1.22, -1.58], k, { fov0: 53, fov1: 48, roll0: 1.5, roll1: 0.5, t, sway: 0.016 });
        taoChurch.root.visible = true; taoChurch.root.position.set(-0.85, 0, 0.05);
        taoChurch.play({ view: 'front', pose: 'stand', action: 'think', expr: 'confused', t, dir: 1, talking: taoTalking });
      } else if (t < 9.76) {
        // SHOT 2B: Cut to right-low angle tilting up toward rose window & bell tower
        banSign.visible = true; lockGroup.visible = true;
        const k = clamp01((t - 7.10) / 2.66);
        setCineCam([1.65, 1.65, 7.65], [1.05, 1.95, 6.75], [-0.45, 1.35, -1.65], [-0.55, 1.92, -1.70], k, { fov0: 54, fov1: 49, roll0: -1.0, roll1: 0, t, sway: 0.014 });
        taoChurch.root.visible = true; taoChurch.root.position.set(-0.85, 0, 0.05);
        taoChurch.play({ view: 'front', pose: 'stand', action: 'shrug', expr: 'confused', t, dir: 1, talking: taoTalking });
      } else if (t < 15.20) {
        // SHOT 3A: 1587 Mexico Reveal — centered wide push-in
        mexicoSign.visible = true; warmInterior.visible = true; doorBeam.visible = true; interiorGlow.intensity = 1.9;
        doorPivotL.rotation.y = -0.35; doorPivotR.rotation.y = 0.35;
        const k = clamp01((t - 9.76) / 5.44);
        setCineCam([0.0, 2.02, 8.65], [-0.12, 1.88, 7.15], [0.0, 1.30, -1.55], [0.0, 1.38, -1.58], k, { fov0: 57, fov1: 50, t, sway: 0.014 });
        taoChurch.root.visible = true; taoChurch.root.position.set(-1.05, 0, 0.12);
        taoChurch.play({ view: 'front', pose: 'stand', action: 'point', expr: 'happy', t, dir: 1, talking: taoTalking });
      } else if (t < 20.40) {
        // SHOT 3B: Tight push-in zoom highlighting POPE SIXTUS V sign & textured stone
        mexicoSign.visible = true; warmInterior.visible = true; doorBeam.visible = true; interiorGlow.intensity = 2.2;
        doorPivotL.rotation.y = -0.45; doorPivotR.rotation.y = 0.45;
        const k = clamp01((t - 15.20) / 5.20);
        setCineCam([0.55, 2.02, 7.65], [0.18, 1.98, 6.55], [0.0, 1.18, -1.60], [0.0, 1.24, -1.65], k, { fov0: 51, fov1: 45, t, sway: 0.012 });
        taoChurch.root.visible = true; taoChurch.root.position.set(-1.05, 0, 0.12);
        taoChurch.play({ view: 'front', pose: 'stand', action: 'point', expr: 'happy', t, dir: 1, talking: taoTalking });
      } else if (t < 25.44) {
        // SHOT 3C: Right-angle cut across host toward warm doorway
        mexicoSign.visible = true; warmInterior.visible = true; doorBeam.visible = true; interiorGlow.intensity = 2.0;
        doorPivotL.rotation.y = -0.45; doorPivotR.rotation.y = 0.45;
        const k = clamp01((t - 20.40) / 5.04);
        setCineCam([1.85, 1.88, 7.25], [1.05, 1.82, 6.45], [-0.45, 1.15, -1.25], [-0.28, 1.20, -1.40], k, { fov0: 53, fov1: 48, t, sway: 0.015 });
        taoChurch.root.visible = true; taoChurch.root.position.set(-1.05, 0, 0.12);
        taoChurch.play({ view: 'front', pose: 'stand', action: 'wave', expr: 'happy', t, dir: 1, talking: taoTalking });
      } else if (t < 30.80) {
        // SHOT 4A: Bukid Dawn Wide Establishing Crane Descend
        scene = bukidScene;
        const k = clamp01((t - 25.44) / 5.36);
        riseSun.position.y = 1.45 + k * 0.55; sunGlow.position.y = riseSun.position.y;
        setCineCam([-0.45, 2.55, 9.65], [-0.15, 1.98, 8.05], [-0.10, 0.72, -1.30], [0.05, 0.62, -1.25], k, { fov0: 58, fov1: 52, t, sway: 0.014 });
        taoBukid.root.visible = true; taoBukid.root.position.set(-1.15, 0, 0.20);
        taoBukid.play({ view: 'front', pose: 'stand', action: 'point', expr: 'happy', t, dir: 1, talking: taoTalking });
        farmerBukid.root.visible = true;
        const wk = clamp01((t - 25.8) / 8.2);
        farmerBukid.root.position.set(1.85 - wk * 1.15, 0, 0.05);
        farmerBukid.play({ view: 'side', pose: 'walk', action: 'carry', expr: 'neutral', t, dir: -1, talking: false });
      } else if (t < 35.60) {
        // SHOT 4B: Left-side low tracking shot following farmer walking along pilapil
        scene = bukidScene;
        const k = clamp01((t - 30.80) / 4.80);
        riseSun.position.y = 2.00 + k * 0.45; sunGlow.position.y = riseSun.position.y;
        setCineCam([-2.05, 1.75, 7.65], [-1.05, 1.82, 6.75], [0.45, 0.62, -0.85], [0.55, 0.65, -0.95], k, { fov0: 53, fov1: 48, t, sway: 0.015 });
        taoBukid.root.visible = true; taoBukid.root.position.set(-1.15, 0, 0.20);
        taoBukid.play({ view: 'front', pose: 'stand', action: 'shrug', expr: 'happy', t, dir: 1, talking: taoTalking });
        farmerBukid.root.visible = true;
        if (t < 34.0) {
          const wk = clamp01((t - 25.8) / 8.2);
          farmerBukid.root.position.set(1.85 - wk * 1.15, 0, 0.05);
          farmerBukid.play({ view: 'side', pose: 'walk', action: 'carry', expr: 'neutral', t, dir: -1, talking: false });
        } else {
          farmerBukid.root.position.set(0.70, 0, 0.05);
          farmerBukid.play({ view: 'front', pose: 'stand', action: 'think', expr: 'neutral', t, dir: -1, talking: false });
        }
      } else if (t < 40.35) {
        // SHOT 5: Right 3/4 Two-Shot showcasing bahay kubo glow + 1669 BAGO SUMIKAT sign
        scene = bukidScene;
        const k = clamp01((t - 35.60) / 4.75);
        riseSun.position.y = 2.45 + k * 0.40; sunGlow.position.y = riseSun.position.y;
        setCineCam([1.45, 2.02, 8.35], [0.45, 1.92, 7.45], [-0.15, 0.62, -1.25], [0.08, 0.64, -1.25], k, { fov0: 55, fov1: 50, t, sway: 0.014 });
        taoBukid.root.visible = true; taoBukid.root.position.set(-1.15, 0, 0.20);
        taoBukid.play({ view: 'front', pose: 'stand', action: 'shrug', expr: 'happy', t, dir: 1, talking: taoTalking });
        farmerBukid.root.visible = true; farmerBukid.root.position.set(0.70, 0, 0.05);
        farmerBukid.play({ view: 'front', pose: 'stand', action: 'think', expr: 'neutral', t, dir: -1, talking: false });
      } else if (t < 42.98) {
        // SHOT 6: Farmer quoted dialogue — dynamic zoom-in close-up (full body above captions)
        scene = bukidScene;
        const k = clamp01((t - 40.35) / 2.63);
        setCineCam([0.75, 1.65, 6.75], [0.60, 1.56, 5.85], [0.65, 0.36, 0.05], [0.65, 0.40, 0.05], k, { fov0: 49, fov1: 42, t, sway: 0.011 });
        farmerBukid.root.visible = true; farmerBukid.root.position.set(0.65, 0, 0.05);
        farmerBukid.play({ view: 'front', pose: 'stand', action: 'wave', expr: 'happy', t, dir: 1, talking: farmerTalking });
      } else if (t < 48.60) {
        // SHOT 7A: 1680-1689 Ban — Dutch-tilt slam + damped rattle shake
        banSign.visible = true; lockGroup.visible = true;
        lockBody.rotation.z = Math.sin(t * 24) * 0.08;
        const k = clamp01((t - 42.98) / 5.62);
        const shk = (t < 44.0) ? Math.exp(-(t - 42.98) * 3.5) * 0.06 : 0;
        setCineCam([0.15, 1.92, 7.95], [0.0, 1.82, 6.35], [0.0, 1.28, -1.55], [0.0, 1.38, -1.65], k, { fov0: 54, fov1: 46, roll0: -4.0, roll1: -1.5, t, sway: 0.012, shake: shk });
        taoChurch.root.visible = true; taoChurch.root.position.set(-0.98, 0, 0.08);
        taoChurch.play({ view: 'front', pose: 'stand', action: 'point', expr: 'sad', t, dir: 1, talking: taoTalking });
      } else if (t < 54.10) {
        // SHOT 7B: Low right-angle cut looking up past locked door to bell tower
        banSign.visible = true; lockGroup.visible = true;
        lockBody.rotation.z = Math.sin(t * 22) * 0.06;
        const k = clamp01((t - 48.60) / 5.50);
        setCineCam([2.10, 1.55, 7.65], [1.20, 1.72, 6.85], [-0.45, 1.45, -1.65], [-0.35, 1.65, -1.70], k, { fov0: 54, fov1: 49, roll0: 1.5, roll1: 0, t, sway: 0.014 });
        taoChurch.root.visible = true; taoChurch.root.position.set(-0.98, 0, 0.08);
        taoChurch.play({ view: 'front', pose: 'stand', action: 'point', expr: 'sad', t, dir: 1, talking: taoTalking });
      } else if (t < 59.54) {
        // SHOT 7C: Tight push-in on sad host & rattling padlock
        banSign.visible = true; lockGroup.visible = true;
        const k = clamp01((t - 54.10) / 5.44);
        setCineCam([-1.45, 1.82, 6.95], [-0.75, 1.75, 6.15], [-0.35, 1.12, -1.05], [-0.18, 1.15, -1.25], k, { fov0: 49, fov1: 43, roll0: -1.5, roll1: 0, t, sway: 0.012 });
        taoChurch.root.visible = true; taoChurch.root.position.set(-0.98, 0, 0.08);
        taoChurch.play({ view: 'front', pose: 'stand', action: 'point', expr: 'sad', t, dir: 1, talking: taoTalking });
      } else if (t < 65.50) {
        // SHOT 8A: Doors swing open with warm volumetric light beam!
        openSign.visible = true; warmInterior.visible = true; doorBeam.visible = true;
        const k = clamp01((t - 59.54) / 5.96);
        const openAmt = clamp01((t - 59.54) / 1.9);
        doorPivotL.rotation.y = -openAmt * 1.15; doorPivotR.rotation.y = openAmt * 1.15;
        interiorGlow.intensity = openAmt * 4.8;
        setCineCam([0.0, 2.02, 8.65], [0.0, 1.88, 6.95], [0.0, 1.28, -1.55], [0.0, 1.35, -1.55], k, { fov0: 57, fov1: 49, t, sway: 0.015 });
        taoChurch.root.visible = true; taoChurch.root.position.set(-1.05, 0, 0.12);
        taoChurch.play({ view: 'front', pose: 'stand', action: 'cheer', expr: 'happy', t, dir: 1, talking: taoTalking });
        farmerChurch.root.visible = true; farmerChurch.root.position.set(1.05, 0, 0.15);
        farmerChurch.play({ view: 'front', pose: 'stand', action: 'clap', expr: 'happy', t, dir: -1, talking: false });
      } else if (t < 71.20) {
        // SHOT 8B: Cut to left 3/4 celebrating duo inside golden doorway glow
        openSign.visible = true; warmInterior.visible = true; doorBeam.visible = true;
        doorPivotL.rotation.y = -1.15; doorPivotR.rotation.y = 1.15; interiorGlow.intensity = 4.8;
        const k = clamp01((t - 65.50) / 5.70);
        setCineCam([-1.95, 1.90, 7.65], [-1.10, 1.85, 6.85], [0.15, 1.22, -1.40], [0.05, 1.26, -1.45], k, { fov0: 53, fov1: 48, t, sway: 0.014 });
        taoChurch.root.visible = true; taoChurch.root.position.set(-1.05, 0, 0.12);
        taoChurch.play({ view: 'front', pose: 'stand', action: 'cheer', expr: 'happy', t, dir: 1, talking: taoTalking });
        farmerChurch.root.visible = true; farmerChurch.root.position.set(1.05, 0, 0.15);
        farmerChurch.play({ view: 'front', pose: 'stand', action: 'clap', expr: 'happy', t, dir: -1, talking: false });
      } else if (t < 76.32) {
        // SHOT 8C: Pull-back wide reveal of glowing church & parols
        openSign.visible = true; warmInterior.visible = true; doorBeam.visible = true;
        doorPivotL.rotation.y = -1.15; doorPivotR.rotation.y = 1.15; interiorGlow.intensity = 4.8;
        const k = clamp01((t - 71.20) / 5.12);
        setCineCam([0.45, 1.95, 7.45], [0.0, 2.25, 9.10], [0.0, 1.32, -1.55], [0.0, 1.48, -1.65], k, { fov0: 52, fov1: 57, t, sway: 0.014 });
        taoChurch.root.visible = true; taoChurch.root.position.set(-1.05, 0, 0.12);
        taoChurch.play({ view: 'front', pose: 'stand', action: 'cheer', expr: 'happy', t, dir: 1, talking: taoTalking });
        farmerChurch.root.visible = true; farmerChurch.root.position.set(1.05, 0, 0.15);
        farmerChurch.play({ view: 'front', pose: 'stand', action: 'clap', expr: 'happy', t, dir: -1, talking: false });
      } else if (t < 80.60) {
        // SHOT 9A: Bibingka & Puto Bumbong Stall — wide establishing push-in
        scene = stallScene;
        const k = clamp01((t - 76.32) / 4.28);
        for (let i = 0; i < puffs.length; i++) {
          const ph = ((t * 0.75) + i * 0.33) % 1;
          const bx = i < 3 ? -0.78 : 0.68;
          puffs[i].position.set(bx + Math.sin(t * 2 + i) * 0.08, 1.48 + ph * 0.95, -1.55);
          puffs[i].scale.setScalar(0.6 + ph * 0.9);
          puffs[i].material.opacity = (1 - ph) * 0.45;
        }
        setCineCam([-0.35, 2.02, 7.95], [0.0, 1.88, 6.75], [0.0, 1.20, -1.35], [0.0, 1.25, -1.35], k, { fov0: 55, fov1: 50, t, sway: 0.014 });
        taoStall.root.visible = true; taoStall.root.position.set(-1.12, 0, 0.15);
        taoStall.play({ view: 'front', pose: 'stand', action: 'point', expr: 'happy', t, dir: 1, talking: taoTalking });
        tindera.root.visible = true; tindera.root.position.set(0.08, 0, -2.25);
        tindera.play({ view: 'front', pose: 'stand', action: 'wave', expr: 'happy', t, dir: 1, talking: false });
      } else if (t < 84.66) {
        // SHOT 9B: Right close-up zooming onto steaming bibingka & smiling tindera
        scene = stallScene;
        const k = clamp01((t - 80.60) / 4.06);
        for (let i = 0; i < puffs.length; i++) {
          const ph = ((t * 0.75) + i * 0.33) % 1;
          const bx = i < 3 ? -0.78 : 0.68;
          puffs[i].position.set(bx + Math.sin(t * 2 + i) * 0.08, 1.48 + ph * 0.95, -1.55);
          puffs[i].scale.setScalar(0.6 + ph * 0.9);
          puffs[i].material.opacity = (1 - ph) * 0.45;
        }
        setCineCam([1.35, 1.85, 6.75], [0.55, 1.78, 5.75], [-0.15, 1.28, -1.55], [0.0, 1.32, -1.65], k, { fov0: 49, fov1: 43, t, sway: 0.012 });
        taoStall.root.visible = true; taoStall.root.position.set(-1.12, 0, 0.15);
        taoStall.play({ view: 'front', pose: 'stand', action: 'point', expr: 'happy', t, dir: 1, talking: taoTalking });
        tindera.root.visible = true; tindera.root.position.set(0.08, 0, -2.25);
        tindera.play({ view: 'front', pose: 'stand', action: 'wave', expr: 'happy', t, dir: 1, talking: false });
      } else {
        // SHOT 10: Warm Christmas Finale majestic crane pull-back
        openSign.visible = true; warmInterior.visible = true; doorBeam.visible = true;
        doorPivotL.rotation.y = -1.15; doorPivotR.rotation.y = 1.15;
        interiorGlow.intensity = 4.8;
        const k = clamp01((t - 84.66) / 9.46);
        setCineCam([0.0, 1.88, 7.35], [0.0, 2.38, 9.65], [0.0, 1.28, -1.55], [0.0, 1.52, -1.70], k, { fov0: 53, fov1: 59, t, sway: 0.016 });
        taoChurch.root.visible = true; taoChurch.root.position.set(-0.98, 0, 0.12);
        taoChurch.play({ view: 'front', pose: 'stand', action: 'cheer', expr: 'happy', t, dir: 1, talking: taoTalking });
        farmerChurch.root.visible = true; farmerChurch.root.position.set(0.98, 0, 0.15);
        farmerChurch.play({ view: 'front', pose: 'stand', action: 'wave', expr: 'happy', t, dir: -1, talking: false });
      }

      renderer.render(scene, camera);
    }

    window.__renderFrameAt = (s) => {
      if (typeof _playing !== 'undefined') _playing = false;
      if (typeof window.seek === 'function') window.seek(s);
      renderAt(s);
    };
