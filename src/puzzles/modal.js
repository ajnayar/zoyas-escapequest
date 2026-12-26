/**
 * Interactive Tactile Puzzle Modal Controller.
 * Renders all 9 puzzle types inside the native <dialog id="dialog-puzzle">
 * with progressive hints, crisp sound feedback, and bespoke jigsaw paintings.
 */

import { sound } from '../audio/sound.js';

export class PuzzleModalController {
  constructor() {
    this.dialog = document.getElementById('dialog-puzzle');
    this.badgeEl = document.getElementById('puzzle-badge');
    this.titleEl = document.getElementById('puzzle-title');
    this.promptEl = document.getElementById('puzzle-prompt');
    this.hintBtn = document.getElementById('puzzle-hint-btn');
    this.hintBox = document.getElementById('puzzle-hint-box');
    this.stageEl = document.getElementById('puzzle-stage');
    this.feedbackEl = document.getElementById('puzzle-feedback');
    this.closeBtn = document.getElementById('puzzle-close-btn');

    this.currentPuzzle = null;
    this.hintStep = 0;
    this.onSolved = null;
    this.onClosed = null;

    this.closeBtn.addEventListener('click', () => this.close(false));
    this.dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      this.close(false);
    });
    this.hintBtn.addEventListener('click', () => this.revealNextHint());
  }

  open(puzzle, onSolved, onClosed, gameState = null) {
    this.currentPuzzle = puzzle;
    this.gameState = gameState;
    this.hintStep = 0;
    this.onSolved = onSolved;
    this.onClosed = onClosed;

    this.badgeEl.textContent = puzzle.badge || 'Puzzle';
    this.titleEl.textContent = puzzle.title || 'Mystery Lock';
    this.promptEl.textContent = puzzle.prompt || '';
    this.hintBox.hidden = true;
    this.hintBox.textContent = '';
    this.hintBtn.disabled = !puzzle.hints || puzzle.hints.length === 0;
    this.hintBtn.textContent = '💡 Hint';
    this.setFeedback('');
    this.stageEl.innerHTML = '';

    this.renderPuzzleBody(puzzle);

    if (!this.dialog.open) {
      this.dialog.showModal();
    }
  }

  close(solved = false) {
    if (this.dialog.open) {
      this.dialog.close();
    }
    const cbSolved = this.onSolved;
    const cbClosed = this.onClosed;
    const hintsUsed = this.hintStep;
    this.currentPuzzle = null;
    this.onSolved = null;
    this.onClosed = null;

    if (solved && cbSolved) {
      cbSolved(hintsUsed);
    } else if (!solved && cbClosed) {
      cbClosed();
    }
  }

  revealNextHint() {
    if (!this.currentPuzzle?.hints?.length) return;
    const total = this.currentPuzzle.hints.length;
    this.hintStep = Math.min(this.hintStep + 1, total);
    this.hintBox.hidden = false;
    this.hintBox.innerHTML = this.currentPuzzle.hints
      .slice(0, this.hintStep)
      .map((text, i) => {
        const label = i === 0 ? 'Clue 1' : i === total - 1 && total >= 3 ? `Help Line ${i + 1}` : `Clue ${i + 1}`;
        const div = document.createElement('div');
        div.textContent = `💡 ${label}: ${text}`;
        return div.outerHTML;
      })
      .join('');
    sound.playTalk(540 + this.hintStep * 45);
    if (this.hintStep >= total) {
      this.hintBtn.textContent = `💡 All ${total} Clues Shown`;
      this.hintBtn.disabled = true;
    } else {
      this.hintBtn.textContent = `💡 Next Clue (${this.hintStep}/${total})`;
    }
  }

  setFeedback(text, kind = '') {
    this.feedbackEl.textContent = text;
    this.feedbackEl.className = 'puzzle-feedback' + (kind ? ` is-${kind}` : '');
  }

  triggerWin(message = 'Brilliant deduction! Mechanism unlocked!') {
    this.setFeedback(`✨ ${message}`, 'success');
    sound.playSolved();
    window.setTimeout(() => this.close(true), 680);
  }

  triggerWrong(message = 'Not quite — double-check your logic and try again!') {
    this.setFeedback(message, 'error');
    sound.playError();
  }

  renderPuzzleBody(puzzle) {
    switch (puzzle.type) {
      case 'balanceScale':
        this.renderBalanceScale(puzzle);
        break;
      case 'cipher':
        this.renderCipher(puzzle);
        break;
      case 'sequence':
        this.renderSequence(puzzle);
        break;
      case 'deductionLock':
        this.renderDeductionLock(puzzle);
        break;
      case 'magicSquare':
        this.renderMagicSquare(puzzle);
        break;
      case 'switchboard':
        this.renderSwitchboard(puzzle);
        break;
      case 'clock':
        this.renderClock(puzzle);
        break;
      case 'riddle':
        this.renderRiddle(puzzle);
        break;
      case 'jigsaw':
        this.renderJigsaw(puzzle);
        break;
      case 'targetMath':
        this.renderTargetMath(puzzle);
        break;
      case 'orderLogic':
        this.renderOrderLogic(puzzle);
        break;
      case 'latinGrid':
        this.renderLatinGrid(puzzle);
        break;
      case 'plateAlign':
        this.renderPlateAlign(puzzle);
        break;
      case 'visualPattern':
        this.renderVisualPattern(puzzle);
        break;
      case 'crossClueLock':
        this.renderCrossClueLock(puzzle);
        break;
    }
  }

  /* ---- 1. Balance Scale ---- */
  renderBalanceScale(puzzle) {
    const eqWrap = document.createElement('div');
    eqWrap.className = 'scale-equations';
    for (const eq of puzzle.equations) {
      const card = document.createElement('div');
      card.className = 'scale-card';
      card.innerHTML = `<span class="scale-pan">${eq.left}</span><span class="scale-beam">⚖️ =</span><span class="scale-pan">${eq.right}</span>`;
      eqWrap.appendChild(card);
    }
    this.stageEl.appendChild(eqWrap);

    const q = document.createElement('strong');
    q.textContent = puzzle.question;
    this.stageEl.appendChild(q);

    this.appendAnswerForm('Enter number...', (val) => {
      if (val.trim() === puzzle.answer) {
        this.triggerWin('The scale balances perfectly!');
      } else {
        this.triggerWrong('The scale tips! Check each item value one scale at a time.');
      }
    }, 'numeric');
  }

  /* ---- 2. Cipher ---- */
  renderCipher(puzzle) {
    const banner = document.createElement('div');
    banner.className = 'cipher-banner';
    banner.textContent = puzzle.encoded;
    this.stageEl.appendChild(banner);

    if (puzzle.keyPairs?.length) {
      const strip = document.createElement('div');
      strip.className = 'cipher-key-strip';
      for (const pair of puzzle.keyPairs) {
        const pill = document.createElement('span');
        pill.className = 'cipher-key-pill';
        pill.textContent = pair;
        strip.appendChild(pill);
      }
      this.stageEl.appendChild(strip);
    }

    this.appendAnswerForm('Type decoded word...', (val) => {
      const clean = val.trim().toUpperCase().replace(/[^A-Z]/g, '');
      if (clean === puzzle.answer) {
        this.triggerWin(`Decoded "${puzzle.answer}"!`);
      } else {
        this.triggerWrong('Those runes didn\'t click — check each shifted letter carefully!');
      }
    });
  }

  /* ---- 3. Number Sequence & Math Tricks ---- */
  renderSequence(puzzle) {
    const row = document.createElement('div');
    row.className = 'sequence-row';
    for (const n of puzzle.sequence) {
      const tile = document.createElement('div');
      tile.className = 'seq-tile';
      tile.textContent = String(n);
      row.appendChild(tile);
    }
    const blank = document.createElement('div');
    blank.className = 'seq-tile seq-tile--blank';
    blank.textContent = '?';
    row.appendChild(blank);
    this.stageEl.appendChild(row);

    this.appendAnswerForm('Next number...', (val) => {
      if (val.trim() === puzzle.answer) {
        this.triggerWin(`Pattern cracked: ${puzzle.answer}!`);
      } else {
        this.triggerWrong('Check the jump or rule between consecutive tiles!');
      }
    }, 'numeric');
  }

  /* ---- 4. Logic Deduction Padlock ---- */
  renderDeductionLock(puzzle) {
    const cluesWrap = document.createElement('div');
    cluesWrap.className = 'deduction-clues';
    for (const clue of puzzle.clues) {
      const row = document.createElement('div');
      row.className = 'deduction-row';
      const digitsHtml = clue.digits.map((d) => `<span class="deduction-digit">${d}</span>`).join('');
      row.innerHTML = `<div class="deduction-digits">${digitsHtml}</div><span class="deduction-hint-text">${clue.text}</span>`;
      cluesWrap.appendChild(row);
    }
    this.stageEl.appendChild(cluesWrap);

    const dials = [0, 0, 0];
    const dialWrap = document.createElement('div');
    dialWrap.className = 'dial-lock';

    dials.forEach((_, idx) => {
      const col = document.createElement('div');
      col.className = 'dial-col';
      const up = document.createElement('button');
      up.type = 'button';
      up.className = 'dial-arrow';
      up.textContent = '▲';
      up.setAttribute('aria-label', `Increase digit ${idx + 1}`);

      const valEl = document.createElement('div');
      valEl.className = 'dial-val';
      valEl.textContent = '0';

      const down = document.createElement('button');
      down.type = 'button';
      down.className = 'dial-arrow';
      down.textContent = '▼';
      down.setAttribute('aria-label', `Decrease digit ${idx + 1}`);

      up.addEventListener('click', () => {
        dials[idx] = (dials[idx] + 1) % 10;
        valEl.textContent = String(dials[idx]);
        sound.playTick();
      });
      down.addEventListener('click', () => {
        dials[idx] = (dials[idx] + 9) % 10;
        valEl.textContent = String(dials[idx]);
        sound.playTick();
      });

      col.append(up, valEl, down);
      dialWrap.appendChild(col);
    });
    this.stageEl.appendChild(dialWrap);

    const unlockBtn = document.createElement('button');
    unlockBtn.type = 'button';
    unlockBtn.className = 'btn btn--primary';
    unlockBtn.textContent = '🔓 Try Padlock Code';
    unlockBtn.addEventListener('click', () => {
      if (dials.join('') === puzzle.answer) {
        this.triggerWin(`Click! Code ${puzzle.answer} opened the padlock!`);
      } else {
        this.triggerWrong('The shackle holds tight. Test your code against every clue row!');
      }
    });
    this.stageEl.appendChild(unlockBtn);
  }

  /* ---- 5. Magic Square ---- */
  renderMagicSquare(puzzle) {
    const blankSet = new Set(puzzle.blanks);
    const gridEl = document.createElement('div');
    gridEl.className = 'magic-grid';
    const inputs = [];

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const cell = document.createElement('div');
        cell.className = 'magic-cell';
        if (blankSet.has(`${r},${c}`)) {
          const inp = document.createElement('input');
          inp.type = 'number';
          inp.inputMode = 'numeric';
          inp.setAttribute('aria-label', `Row ${r + 1} Column ${c + 1}`);
          inp.placeholder = '?';
          cell.appendChild(inp);
          inputs.push({ r, c, inp });
        } else {
          cell.textContent = String(puzzle.solution[r][c]);
        }
        gridEl.appendChild(cell);
      }
    }
    this.stageEl.appendChild(gridEl);

    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'btn btn--primary';
    checkBtn.textContent = `Check Magic Sum (${puzzle.magicSum})`;
    checkBtn.addEventListener('click', () => {
      // Build full 3x3 board from inputs
      const board = puzzle.solution.map((row) => [...row]);
      for (const item of inputs) {
        const num = Number(item.inp.value);
        if (!Number.isFinite(num) || item.inp.value.trim() === '') {
          this.triggerWrong('Fill in every blank square first!');
          return;
        }
        board[item.r][item.c] = num;
      }

      const target = puzzle.magicSum;
      const sumsOk =
        board.every((row) => row[0] + row[1] + row[2] === target) &&
        [0, 1, 2].every((c) => board[0][c] + board[1][c] + board[2][c] === target) &&
        board[0][0] + board[1][1] + board[2][2] === target &&
        board[0][2] + board[1][1] + board[2][0] === target;

      if (sumsOk) {
        this.triggerWin(`Every line sums to ${target}!`);
      } else {
        this.triggerWrong(`At least one row, column, or diagonal doesn't equal ${target} yet!`);
      }
    });
    this.stageEl.appendChild(checkBtn);
  }

  /* ---- 6. Linked ON/OFF Switchboard ---- */
  renderSwitchboard(puzzle) {
    const lamps = [...puzzle.initialLamps];
    const swState = Array(puzzle.count).fill(false);

    const lampRow = document.createElement('div');
    lampRow.className = 'switchboard-lamps';
    const lampEls = lamps.map((on, i) => {
      const el = document.createElement('div');
      el.className = 'lamp-node' + (on ? ' is-on' : '');
      el.innerHTML = `<span>💡</span><span>${i + 1}</span>`;
      lampRow.appendChild(el);
      return el;
    });
    this.stageEl.appendChild(lampRow);

    const swRow = document.createElement('div');
    swRow.className = 'switch-row';

    for (let s = 0; s < puzzle.count; s++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'switch-lever';
      const wireNote = puzzle.showWiringLabels
        ? `<small>Lamps ${puzzle.wiring[s].map((i) => i + 1).join('&')}</small>`
        : `<small>Circuit ${puzzle.labels[s]}</small>`;
      btn.innerHTML = `<span>Switch ${puzzle.labels[s]}</span>${wireNote}<span class="switch-pill">OFF</span>`;

      btn.addEventListener('click', () => {
        swState[s] = !swState[s];
        btn.classList.toggle('is-on', swState[s]);
        btn.querySelector('.switch-pill').textContent = swState[s] ? 'ON' : 'OFF';
        sound.playSwitch(swState[s]);

        for (const lampIdx of puzzle.wiring[s]) {
          lamps[lampIdx] = !lamps[lampIdx];
          lampEls[lampIdx].classList.toggle('is-on', lamps[lampIdx]);
        }

        if (lamps.every(Boolean)) {
          this.triggerWin('All circuits powered! Full golden glow!');
        }
      });
      swRow.appendChild(btn);
    }
    this.stageEl.appendChild(swRow);

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn btn--soft btn--sm';
    resetBtn.textContent = '↺ Reset Switches';
    resetBtn.addEventListener('click', () => {
      for (let i = 0; i < puzzle.count; i++) {
        lamps[i] = puzzle.initialLamps[i];
        lampEls[i].classList.toggle('is-on', lamps[i]);
        swState[i] = false;
      }
      swRow.querySelectorAll('.switch-lever').forEach((b) => {
        b.classList.remove('is-on');
        b.querySelector('.switch-pill').textContent = 'OFF';
      });
      sound.playSwitch(false);
    });
    this.stageEl.appendChild(resetBtn);
  }

  /* ---- 7. Interactive Analog Clock ---- */
  renderClock(puzzle) {
    let hour = 12;
    let minute = 0;

    const wrap = document.createElement('div');
    wrap.className = 'clock-widget';

    const svgWrap = document.createElement('div');
    const readout = document.createElement('div');
    readout.className = 'clock-readout';

    const drawClock = () => {
      const mAngle = (minute / 60) * 360;
      const hAngle = ((hour % 12) + minute / 60) * 30;
      const nums = Array.from({ length: 12 }, (_, idx) => {
        const n = idx + 1;
        const rad = ((n * 30 - 90) * Math.PI) / 180;
        const x = 100 + Math.cos(rad) * 72;
        const y = 100 + Math.sin(rad) * 72 + 5;
        return `<text x="${x}" y="${y}" text-anchor="middle" font-size="14" font-weight="800" fill="#2c2419">${n}</text>`;
      }).join('');

      svgWrap.innerHTML = `
        <svg class="clock-face-svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <circle cx="100" cy="100" r="94" fill="#c79538" stroke="#614312" stroke-width="4"/>
          <circle cx="100" cy="100" r="85" fill="#fffaf0"/>
          ${nums}
          <g transform="rotate(${hAngle} 100 100)">
            <line x1="100" y1="100" x2="100" y2="54" stroke="#23201b" stroke-width="6" stroke-linecap="round"/>
          </g>
          <g transform="rotate(${mAngle} 100 100)">
            <line x1="100" y1="100" x2="100" y2="34" stroke="#245542" stroke-width="4" stroke-linecap="round"/>
          </g>
          <circle cx="100" cy="100" r="6" fill="#c78d1c" stroke="#23201b" stroke-width="2"/>
        </svg>
      `;
      readout.textContent = `${hour}:${String(minute).padStart(2, '0')}`;
    };

    const controls = document.createElement('div');
    controls.className = 'clock-controls';

    const makeGroup = (label, onMinus, onPlus) => {
      const g = document.createElement('div');
      g.className = 'clock-control-group';
      const minus = document.createElement('button');
      minus.type = 'button';
      minus.className = 'btn btn--soft btn--sm';
      minus.textContent = '−';
      const lbl = document.createElement('span');
      lbl.textContent = label;
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.className = 'btn btn--soft btn--sm';
      plus.textContent = '+';

      minus.addEventListener('click', () => { onMinus(); sound.playTick(); drawClock(); });
      plus.addEventListener('click', () => { onPlus(); sound.playTick(); drawClock(); });
      g.append(minus, lbl, plus);
      return g;
    };

    controls.append(
      makeGroup('Hour', () => { hour = hour === 1 ? 12 : hour - 1; }, () => { hour = hour === 12 ? 1 : hour + 1; }),
      makeGroup('5 Min', () => { minute = (minute + 55) % 60; }, () => { minute = (minute + 5) % 60; })
    );

    const setBtn = document.createElement('button');
    setBtn.type = 'button';
    setBtn.className = 'btn btn--primary';
    setBtn.textContent = '⏰ Chime This Time';
    setBtn.addEventListener('click', () => {
      if (hour === puzzle.targetHour && minute === puzzle.targetMinute) {
        this.triggerWin(`Dong! The clock chimes ${hour}:${String(minute).padStart(2, '0')}!`);
      } else {
        this.triggerWrong('The pendulum ticks awkwardly — double-check the hour and minute hands!');
      }
    });

    drawClock();
    wrap.append(svgWrap, readout, controls, setBtn);
    this.stageEl.appendChild(wrap);
  }

  /* ---- 8. Story Riddle ---- */
  renderRiddle(puzzle) {
    if (puzzle.choices) {
      const grid = document.createElement('div');
      grid.className = 'choice-grid';
      for (const ch of puzzle.choices) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.textContent = ch;
        btn.addEventListener('click', () => {
          if (puzzle.answers.includes(ch.toLowerCase())) {
            this.triggerWin(`Yes! The answer is "${ch}"!`);
          } else {
            this.triggerWrong(`Not "${ch}" — re-read the riddle clues!`);
          }
        });
        grid.appendChild(btn);
      }
      this.stageEl.appendChild(grid);
    } else {
      this.appendAnswerForm('Type your riddle answer...', (val) => {
        const clean = val.trim().toLowerCase().replace(/^(a |an |the )/, '').replace(/[^a-z0-9 ]/g, '');
        if (puzzle.answers.some((ans) => clean === ans || clean.includes(ans))) {
          this.triggerWin(`Clever! "${val.trim()}" is spot on!`);
        } else {
          this.triggerWrong('Not quite! Think laterally or click Hint for a nudge.');
        }
      });
    }
  }

  /* ---- 9. Illustrated Picture Jigsaw Reordering ---- */
  renderJigsaw(puzzle) {
    const n = puzzle.gridSize;
    const sizePx = 300;
    const sourceCanvas = createJigsawPainting(puzzle.artTheme, puzzle.artVariant || 0, sizePx);

    const order = [...puzzle.initialOrder];
    let selectedIdx = null;

    const grid = document.createElement('div');
    grid.className = 'jigsaw-grid';
    grid.style.gridTemplateColumns = `repeat(${n}, ${Math.floor(sizePx / n)}px)`;

    const renderTiles = () => {
      grid.innerHTML = '';
      const tilePx = Math.floor(sizePx / n);
      order.forEach((pieceId, slotIdx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jigsaw-tile';
        btn.style.width = `${tilePx}px`;
        btn.style.height = `${tilePx}px`;
        if (selectedIdx === slotIdx) btn.classList.add('is-selected');
        if (pieceId === slotIdx) btn.classList.add('is-correct');
        btn.setAttribute('aria-label', `Tile ${slotIdx + 1}`);

        const c = document.createElement('canvas');
        c.width = tilePx;
        c.height = tilePx;
        const cctx = c.getContext('2d');
        const srcRow = Math.floor(pieceId / n);
        const srcCol = pieceId % n;
        cctx.drawImage(
          sourceCanvas,
          srcCol * (sizePx / n),
          srcRow * (sizePx / n),
          sizePx / n,
          sizePx / n,
          0,
          0,
          tilePx,
          tilePx
        );
        btn.appendChild(c);

        btn.addEventListener('click', () => {
          if (selectedIdx === null) {
            selectedIdx = slotIdx;
            sound.playTick();
            renderTiles();
          } else if (selectedIdx === slotIdx) {
            selectedIdx = null;
            renderTiles();
          } else {
            [order[selectedIdx], order[slotIdx]] = [order[slotIdx], order[selectedIdx]];
            selectedIdx = null;
            sound.playSwitch(true);
            renderTiles();
            if (order.every((v, idx) => v === idx)) {
              this.triggerWin('Picture completely restored!');
            }
          }
        });
        grid.appendChild(btn);
      });
    };

    renderTiles();
    this.stageEl.appendChild(grid);
  }

  /* ---- 10. Target Number Math Trick ---- */
  renderTargetMath(puzzle) {
    const slots = [null, null, null];
    let activeSlot = 0;

    const exprBar = document.createElement('div');
    exprBar.className = 'math-expr-bar';

    const cardRow = document.createElement('div');
    cardRow.className = 'math-card-row';

    const evalSlots = () => {
      if (slots.some((s) => s === null)) return null;
      const [a, b, c] = slots.map((idx) => puzzle.cards[idx]);
      if (puzzle.mode === 'sum3') return a + b + c;
      if (puzzle.mode === 'exprAddSub') return a + b - c;
      if (puzzle.mode === 'exprMulAdd') return a * b + c;
      if (puzzle.mode === 'exprMulSub') return a * b - c;
      return null;
    };

    const op1 = puzzle.mode === 'exprMulAdd' || puzzle.mode === 'exprMulSub' ? '×' : '+';
    const op2 = puzzle.mode === 'sum3' ? '+' : puzzle.mode === 'exprMulAdd' ? '+' : '−';

    const render = () => {
      const val = evalSlots();
      const sVal = (i) => (slots[i] === null ? '?' : String(puzzle.cards[slots[i]]));

      exprBar.innerHTML = '';
      if (puzzle.mode === 'exprMulAdd' || puzzle.mode === 'exprMulSub') {
        exprBar.append(document.createTextNode('('));
      }

      [0, 1, 2].forEach((slotIdx) => {
        if (slotIdx === 1) exprBar.append(document.createTextNode(` ${op1} `));
        if (slotIdx === 2) {
          if (puzzle.mode === 'exprMulAdd' || puzzle.mode === 'exprMulSub') {
            exprBar.append(document.createTextNode(')'));
          }
          exprBar.append(document.createTextNode(` ${op2} `));
        }

        const slotBtn = document.createElement('button');
        slotBtn.type = 'button';
        slotBtn.className = 'math-slot' + (activeSlot === slotIdx ? ' is-active' : '') + (slots[slotIdx] !== null ? ' is-filled' : '');
        slotBtn.textContent = sVal(slotIdx);
        slotBtn.addEventListener('click', () => {
          if (slots[slotIdx] !== null && activeSlot === slotIdx) {
            slots[slotIdx] = null;
            sound.playTick();
          } else {
            activeSlot = slotIdx;
          }
          render();
        });
        exprBar.appendChild(slotBtn);
      });

      const eqSpan = document.createElement('span');
      eqSpan.className = 'math-eq-target';
      eqSpan.textContent = val === null ? ` = ${puzzle.target}` : ` = ${val} (Goal: ${puzzle.target})`;
      exprBar.appendChild(eqSpan);

      cardRow.innerHTML = '';
      puzzle.cards.forEach((num, idx) => {
        const used = slots.includes(idx);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'math-token-btn' + (used ? ' is-used' : '');
        btn.textContent = String(num);
        btn.disabled = used;
        btn.addEventListener('click', () => {
          slots[activeSlot] = idx;
          sound.playTick();
          const nextEmpty = slots.findIndex((s) => s === null);
          if (nextEmpty !== -1) activeSlot = nextEmpty;
          render();
          const result = evalSlots();
          if (result !== null) {
            if (result === puzzle.target) {
              this.triggerWin(`Exact hit! ${result} = ${puzzle.target}!`);
            } else {
              this.setFeedback(`That equals ${result} — tap a slot to clear or swap a card to hit ${puzzle.target}!`, 'error');
              sound.playError();
            }
          }
        });
        cardRow.appendChild(btn);
      });
    };

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'btn btn--soft btn--sm';
    clearBtn.textContent = '↺ Clear Slots';
    clearBtn.addEventListener('click', () => {
      slots[0] = slots[1] = slots[2] = null;
      activeSlot = 0;
      this.setFeedback('');
      render();
    });

    render();
    this.stageEl.append(exprBar, cardRow, clearBtn);
  }

  /* ---- 11. Logic Lineup Ordering ---- */
  renderOrderLogic(puzzle) {
    const clueList = document.createElement('div');
    clueList.className = 'deduction-clues';
    for (const text of puzzle.clues) {
      const row = document.createElement('div');
      row.className = 'deduction-row';
      row.innerHTML = `<span class="deduction-hint-text">• ${text}</span>`;
      clueList.appendChild(row);
    }

    const order = [...puzzle.initialOrder];
    let selectedSlot = null;

    const slotsWrap = document.createElement('div');
    slotsWrap.className = 'order-slots-row';

    const renderSlots = () => {
      slotsWrap.innerHTML = '';
      order.forEach((itemIdx, slotIdx) => {
        const it = puzzle.items[itemIdx];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'order-slot-card' + (selectedSlot === slotIdx ? ' is-selected' : '');
        btn.innerHTML = `
          <span class="order-slot-num">Slot ${slotIdx + 1}</span>
          <span class="order-slot-icon">${it.icon}</span>
          <span class="order-slot-name">${it.name}</span>
        `;
        btn.addEventListener('click', () => {
          if (selectedSlot === null) {
            selectedSlot = slotIdx;
            sound.playTick();
            renderSlots();
          } else if (selectedSlot === slotIdx) {
            selectedSlot = null;
            renderSlots();
          } else {
            [order[selectedSlot], order[slotIdx]] = [order[slotIdx], order[selectedSlot]];
            selectedSlot = null;
            sound.playSwitch(true);
            renderSlots();
          }
        });
        slotsWrap.appendChild(btn);
      });
    };

    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'btn btn--primary';
    checkBtn.textContent = 'Check Lineup Order';
    checkBtn.addEventListener('click', () => {
      if (order.every((v, idx) => v === puzzle.targetOrder[idx])) {
        this.triggerWin('Every single clue matches! Order locked in!');
      } else {
        this.triggerWrong('One of the clues doesn\'t match this order yet — tap two cards to swap!');
      }
    });

    renderSlots();
    this.stageEl.append(clueList, slotsWrap, checkBtn);
  }

  /* ---- 12. Latin-Square Logic Grid ---- */
  renderLatinGrid(puzzle) {
    const n = puzzle.size;
    const givenSet = new Set(puzzle.givenKeys);
    const board = Array.from({ length: n }, (_, r) =>
      Array.from({ length: n }, (_, c) => (givenSet.has(`${r},${c}`) ? puzzle.solution[r][c] : -1))
    );

    const gridEl = document.createElement('div');
    gridEl.className = 'latin-grid';
    gridEl.style.gridTemplateColumns = `repeat(${n}, 62px)`;

    const renderBoard = () => {
      gridEl.innerHTML = '';
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const isGiven = givenSet.has(`${r},${c}`);
          const val = board[r][c];
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'latin-cell' + (isGiven ? ' is-given' : '');
          btn.disabled = isGiven;
          btn.textContent = val === -1 ? '·' : puzzle.symbols[val];
          btn.setAttribute('aria-label', `Row ${r + 1} Col ${c + 1}`);
          btn.addEventListener('click', () => {
            board[r][c] = (board[r][c] + 1) % n;
            sound.playTick();
            renderBoard();
          });
          gridEl.appendChild(btn);
        }
      }
    };

    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'btn btn--primary';
    checkBtn.textContent = 'Check Logic Grid';
    checkBtn.addEventListener('click', () => {
      for (let r = 0; r < n; r++) {
        const rowSet = new Set(board[r]);
        if (rowSet.has(-1) || rowSet.size !== n) {
          this.triggerWrong('Every row must have all symbols with no repeats!');
          return;
        }
      }
      for (let c = 0; c < n; c++) {
        const colSet = new Set(board.map((row) => row[c]));
        if (colSet.size !== n) {
          this.triggerWrong('Every column must have all symbols with no repeats!');
          return;
        }
      }
      this.triggerWin('Pure logic perfection — zero repeats!');
    });

    renderBoard();
    this.stageEl.append(gridEl, checkBtn);
  }

  /* ---- 13. First-Person Interactive Block-to-Plate Alignment Board ---- */
  renderPlateAlign(puzzle) {
    const { room, blocks } = puzzle;
    let selectedIdx = 0;

    const gridEl = document.createElement('div');
    gridEl.className = 'plate-align-grid';

    const renderBoard = () => {
      gridEl.innerHTML = '';
      for (let r = 1; r <= 7; r++) {
        for (let c = 1; c <= 12; c++) {
          const isWall = room.layout[r][c] === '#';
          const plate = (room.plates || []).find((p) => p.col === c && p.row === r);
          const blkIdx = blocks.findIndex((b) => b.col === c && b.row === r);

          const cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'plate-cell';
          if (isWall) {
            cell.classList.add('is-wall');
            cell.disabled = true;
          } else if (blkIdx !== -1) {
            cell.classList.add('is-block');
            if (blkIdx === selectedIdx) cell.classList.add('is-selected');
            if (plate) cell.classList.add('is-matched');
            cell.textContent = blocks[blkIdx].icon || '📦';
            cell.addEventListener('click', () => {
              selectedIdx = blkIdx;
              sound.playTick();
              renderBoard();
            });
          } else if (plate) {
            cell.classList.add('is-plate');
            cell.textContent = plate.icon || '⭐';
            cell.disabled = true;
          } else {
            cell.disabled = true;
          }
          gridEl.appendChild(cell);
        }
      }
    };

    const trySlide = (dc, dr) => {
      const b = blocks[selectedIdx];
      if (!b) return;
      const nc = b.col + dc;
      const nr = b.row + dr;
      if (nr < 1 || nr > 7 || nc < 1 || nc > 12) return;
      if (room.layout[nr][nc] === '#') return;
      if (blocks.some((other, idx) => idx !== selectedIdx && other.col === nc && other.row === nr)) return;
      if ((room.npcs || []).some((n) => n.col === nc && n.row === nr)) return;
      if ((room.objects || []).some((o) => !o.itemId && o.col === nc && o.row === nr)) return;

      b.col = nc;
      b.row = nr;
      sound.playPush();
      renderBoard();
      if (puzzle.onMove) puzzle.onMove();

      const allPressed = (room.plates || []).every((p) => blocks.some((blk) => blk.col === p.col && blk.row === p.row));
      if (allPressed) {
        this.triggerWin(room.platesRewardToast || 'All plates locked in!');
      }
    };

    const ctrlRow = document.createElement('div');
    ctrlRow.className = 'plate-ctrl-row';
    [
      ['◀ Left', -1, 0],
      ['▲ Up', 0, -1],
      ['▼ Down', 0, 1],
      ['▶ Right', 1, 0]
    ].forEach(([lbl, dc, dr]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn--soft btn--sm';
      btn.textContent = lbl;
      btn.addEventListener('click', () => trySlide(dc, dr));
      ctrlRow.appendChild(btn);
    });

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn btn--ghost btn--sm';
    resetBtn.textContent = '↺ Reset Positions';
    resetBtn.addEventListener('click', () => {
      (room.blocks || []).forEach((orig, idx) => {
        if (blocks[idx]) {
          blocks[idx].col = orig.col;
          blocks[idx].row = orig.row;
        }
      });
      if (puzzle.onMove) puzzle.onMove();
      sound.playPush();
      renderBoard();
    });

    renderBoard();
    this.stageEl.append(gridEl, ctrlRow, resetBtn);
  }

  /* ---- 13. Visual Shape & Symbol Pattern ---- */
  renderVisualPattern(puzzle) {
    if (puzzle.layout === 'matrix' && Array.isArray(puzzle.matrix)) {
      const mat = document.createElement('div');
      mat.className = 'pattern-matrix';
      for (const row of puzzle.matrix) {
        for (const cellVal of row) {
          const cell = document.createElement('div');
          cell.className = 'pattern-cell' + (cellVal === '?' ? ' is-missing' : '');
          cell.textContent = cellVal;
          mat.appendChild(cell);
        }
      }
      this.stageEl.appendChild(mat);
    } else {
      const strip = document.createElement('div');
      strip.className = 'pattern-sequence';
      for (const item of puzzle.sequence || []) {
        const tile = document.createElement('div');
        tile.className = 'pattern-cell';
        tile.textContent = item;
        strip.appendChild(tile);
      }
      const missing = document.createElement('div');
      missing.className = 'pattern-cell is-missing';
      missing.textContent = '?';
      strip.appendChild(missing);
      this.stageEl.appendChild(strip);
    }

    const grid = document.createElement('div');
    grid.className = 'choice-grid';
    for (const ch of puzzle.choices || []) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn choice-btn--pattern';
      btn.textContent = ch;
      btn.addEventListener('click', () => {
        if (ch === puzzle.answer) {
          btn.classList.add('is-correct');
          this.triggerWin('Pattern solved! You spotted the exact visual rule.');
        } else {
          btn.classList.add('is-wrong');
          this.triggerWrong('Not quite! Check how each tile shifts from one step to the next.');
        }
      });
      grid.appendChild(btn);
    }
    this.stageEl.appendChild(grid);
  }

  /* ---- 14. Cross-Room Clue Combination Lock ---- */
  renderCrossClueLock(puzzle) {
    const list = document.createElement('div');
    list.className = 'cross-clue-list';
    const parts = puzzle.parts || [];
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const found = Boolean(this.gameState && this.gameState.flags && this.gameState.flags.has(part.flag));
      const row = document.createElement('div');
      row.className = 'cross-clue-row' + (found ? ' is-found' : ' is-missing');
      const badge = document.createElement('span');
      badge.className = 'cross-clue-badge';
      badge.textContent = found ? `✅ Clue ${i + 1}` : `🔒 Clue ${i + 1}`;

      const info = document.createElement('div');
      info.className = 'cross-clue-info';
      const title = document.createElement('strong');
      title.textContent = `${part.roomName} — ${part.label}`;
      const detail = document.createElement('small');
      detail.textContent = found
        ? `Discovered code piece: ${part.value}`
        : `Travel back & forth to ${part.roomName} to inspect the ${part.label}.`;
      info.append(title, detail);

      const valPill = document.createElement('span');
      valPill.className = 'cross-clue-val';
      valPill.textContent = found ? part.value : '?';

      row.append(badge, info, valPill);
      list.appendChild(row);
    }
    this.stageEl.appendChild(list);

    const normalize = (str) => String(str || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const expected = normalize(puzzle.answer);
    this.appendAnswerForm(`Combine the ${parts.length} clues (e.g. ${parts.map((p) => (this.gameState?.flags?.has(p.flag) ? p.value : '?')).join(puzzle.separator || '')})...`, (val) => {
      if (normalize(val) === expected) {
        this.triggerWin('All room clues aligned! The master lock clicks open!');
      } else {
        this.triggerWrong('That combined code does not match yet — check your Clues Journal or revisit earlier/later rooms!');
      }
    });
  }

  appendAnswerForm(placeholder, onSubmit, inputMode = 'text') {
    const form = document.createElement('form');
    form.className = 'answer-row';
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.inputMode = inputMode;
    inp.placeholder = placeholder;
    inp.autocomplete = 'off';
    inp.required = true;

    const btn = document.createElement('button');
    btn.type = 'submit';
    btn.className = 'btn btn--primary';
    btn.textContent = 'Unlock';

    form.append(inp, btn);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      onSubmit(inp.value);
    });
    this.stageEl.appendChild(form);
    window.setTimeout(() => inp.focus(), 60);
  }
}

/**
 * Generates bespoke, colorful, clearly directional 300x300 paintings
 * (3 distinct variants per world) so replays stay fresh and corners stay readable.
 */
function createJigsawPainting(theme, variant = 0, size = 300) {
  const v = ((Number(variant) || 0) % 3 + 3) % 3;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  // Outer ornamental corner frame (helpful visual cue for corners/edges)
  const drawFrame = (bg1, bg2, border) => {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, bg1);
    grad.addColorStop(1, bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = border;
    ctx.lineWidth = 10;
    ctx.strokeRect(7, 7, size - 14, size - 14);
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, size - 36, size - 36);
  };

  if (theme === 'wizard') {
    if (v === 0) {
      drawFrame('#261d3a', '#5c2c38', '#eab338');
      ctx.fillStyle = '#fae084';
      ctx.beginPath(); ctx.arc(62, 62, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2f213d';
      ctx.beginPath(); ctx.arc(72, 56, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9e2a2b';
      ctx.beginPath();
      ctx.moveTo(150, 74); ctx.lineTo(222, 100); ctx.lineTo(208, 198); ctx.lineTo(150, 244); ctx.lineTo(92, 198); ctx.lineTo(78, 100);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 6; ctx.stroke();
      ctx.fillStyle = '#2a6f4e'; ctx.fillRect(150, 100, 56, 62);
      ctx.fillStyle = '#2c5482'; ctx.fillRect(94, 162, 56, 46);
      ctx.font = '68px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🦉', 150, 154);
      ctx.font = '32px sans-serif';
      ctx.fillText('✨', 238, 62); ctx.fillText('🪄', 62, 240); ctx.fillText('🔑', 238, 240);
    } else if (v === 1) {
      drawFrame('#102542', '#2b193d', '#8ecae6');
      ctx.fillStyle = '#1b3b6f';
      ctx.beginPath(); ctx.arc(150, 150, 96, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f4d35e'; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,235,160,0.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(150, 54); ctx.lineTo(150, 246); ctx.moveTo(54, 150); ctx.lineTo(246, 150); ctx.stroke();
      ctx.font = '56px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🔮', 150, 150);
      ctx.font = '34px sans-serif';
      ctx.fillText('🌙', 64, 62); ctx.fillText('☄️', 236, 64); ctx.fillText('⭐', 64, 238); ctx.fillText('🪐', 236, 238);
    } else {
      drawFrame('#23162b', '#4d2822', '#e09f3e');
      ctx.fillStyle = '#6f1d1b'; ctx.fillRect(60, 165, 180, 75);
      ctx.fillStyle = '#4a4e69'; ctx.fillRect(72, 110, 156, 60);
      ctx.fillStyle = '#38b000';
      ctx.beginPath(); ctx.arc(150, 134, 42, 0, Math.PI * 2); ctx.fill();
      ctx.font = '54px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🧪', 150, 136);
      ctx.font = '32px sans-serif';
      ctx.fillText('🔥', 64, 240); ctx.fillText('🕯️', 236, 240); ctx.fillText('📜', 66, 64); ctx.fillText('⚡', 234, 64);
    }
  } else if (theme === 'smuggler') {
    if (v === 0) {
      drawFrame('#236477', '#1a4959', '#e5c176');
      ctx.fillStyle = '#e8d29d';
      ctx.beginPath(); ctx.ellipse(152, 162, 92, 74, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5f9452';
      ctx.beginPath(); ctx.ellipse(142, 152, 66, 48, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8c2d23'; ctx.lineWidth = 5; ctx.setLineDash([8, 7]);
      ctx.beginPath(); ctx.moveTo(80, 210); ctx.quadraticCurveTo(130, 180, 185, 130); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#c43227'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(174, 114); ctx.lineTo(204, 144); ctx.moveTo(204, 114); ctx.lineTo(174, 144); ctx.stroke();
      ctx.font = '44px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('⛵', 64, 72); ctx.fillText('🏰', 124, 138); ctx.fillText('🧭', 236, 236); ctx.fillText('🐕', 72, 234);
    } else if (v === 1) {
      drawFrame('#173f5f', '#20639b', '#f6d55c');
      ctx.fillStyle = '#3caea3'; ctx.fillRect(22, 186, size - 44, 92);
      ctx.fillStyle = '#f4a261'; ctx.fillRect(118, 92, 64, 118);
      ctx.fillStyle = '#e76f51';
      ctx.beginPath(); ctx.moveTo(110, 92); ctx.lineTo(150, 52); ctx.lineTo(190, 92); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255, 241, 145, 0.45)';
      ctx.beginPath(); ctx.moveTo(150, 74); ctx.lineTo(268, 42); ctx.lineTo(268, 126); ctx.closePath(); ctx.fill();
      ctx.font = '38px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🔦', 66, 70); ctx.fillText('🌊', 74, 240); ctx.fillText('⚓', 234, 238); ctx.fillText('🦀', 150, 248);
    } else {
      drawFrame('#3c2415', '#6b4226', '#d4a373');
      ctx.fillStyle = '#7f4f24'; ctx.fillRect(58, 116, 184, 116);
      ctx.fillStyle = '#9c6644';
      ctx.beginPath(); ctx.ellipse(150, 116, 92, 38, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#f4d35e'; ctx.fillRect(58, 134, 184, 14); ctx.fillRect(138, 116, 24, 48);
      ctx.font = '46px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('💎', 150, 90);
      ctx.font = '34px sans-serif';
      ctx.fillText('🗺️', 64, 64); ctx.fillText('🪙', 236, 64); ctx.fillText('🗝️', 64, 250); ctx.fillText('🧺', 236, 250);
    }
  } else if (theme === 'school') {
    if (v === 0) {
      drawFrame('#fdf3d7', '#e9d8a6', '#245542');
      ctx.fillStyle = '#8ecae6'; ctx.fillRect(20, 20, size - 40, 120);
      ctx.fillStyle = '#6ba368'; ctx.fillRect(20, 200, size - 40, 80);
      ctx.fillStyle = '#b84a39'; ctx.fillRect(72, 112, 156, 98);
      ctx.fillStyle = '#2f4538';
      ctx.beginPath(); ctx.moveTo(58, 116); ctx.lineTo(150, 52); ctx.lineTo(242, 116); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff9e6'; ctx.beginPath(); ctx.arc(150, 92, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5c3420'; ctx.fillRect(132, 158, 36, 52);
      ctx.fillStyle = '#ffe58f'; ctx.fillRect(88, 134, 28, 30); ctx.fillRect(184, 134, 28, 30);
      ctx.font = '34px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('☀️', 64, 58); ctx.fillText('🔔', 238, 60); ctx.fillText('📚', 74, 242); ctx.fillText('🔬', 228, 242);
    } else if (v === 1) {
      drawFrame('#f4ede2', '#d7c7ad', '#1d4e3f');
      ctx.fillStyle = '#1b4332'; ctx.fillRect(46, 52, 208, 132);
      ctx.strokeStyle = '#996231'; ctx.lineWidth = 8; ctx.strokeRect(46, 52, 208, 132);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('A + B = ★', 150, 102);
      ctx.fillStyle = '#ffd166'; ctx.fillText('CLUB KEY', 150, 144);
      ctx.font = '34px sans-serif';
      ctx.fillText('✏️', 68, 238); ctx.fillText('📐', 150, 238); ctx.fillText('🎒', 232, 238);
    } else {
      drawFrame('#e0fbfc', '#98c1d9', '#3d5a80');
      ctx.fillStyle = '#293241'; ctx.fillRect(62, 182, 176, 56);
      ctx.fillStyle = '#ee6c4d'; ctx.beginPath(); ctx.arc(106, 128, 32, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#06d6a0'; ctx.beginPath(); ctx.arc(196, 132, 30, 0, Math.PI * 2); ctx.fill();
      ctx.font = '44px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🧬', 150, 84);
      ctx.font = '32px sans-serif';
      ctx.fillText('🔬', 66, 66); ctx.fillText('⚗️', 234, 66); ctx.fillText('🏆', 150, 210);
    }
  } else {
    if (v === 0) {
      drawFrame('#fae6c0', '#d8e8b8', '#c76444');
      ctx.fillStyle = '#fff7e0'; ctx.beginPath(); ctx.arc(150, 154, 102, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e5a952'; ctx.beginPath(); ctx.arc(108, 162, 38, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c4812d'; ctx.beginPath(); ctx.ellipse(74, 164, 12, 24, 0.2, 0, Math.PI * 2); ctx.ellipse(142, 164, 12, 24, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#231812'; ctx.beginPath(); ctx.arc(96, 156, 4.5, 0, Math.PI * 2); ctx.arc(120, 156, 4.5, 0, Math.PI * 2); ctx.arc(108, 170, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d9534f'; ctx.beginPath(); ctx.arc(126, 128, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f7f2e8'; ctx.beginPath(); ctx.arc(194, 162, 38, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7c4f2d'; ctx.beginPath(); ctx.arc(180, 154, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6e4527'; ctx.beginPath(); ctx.ellipse(160, 164, 12, 24, 0.2, 0, Math.PI * 2); ctx.ellipse(228, 164, 12, 24, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#231812'; ctx.beginPath(); ctx.arc(182, 156, 4.5, 0, Math.PI * 2); ctx.arc(206, 156, 4.5, 0, Math.PI * 2); ctx.arc(194, 170, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#297978'; ctx.fillRect(172, 198, 44, 10);
      ctx.font = '42px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('👑', 150, 74);
      ctx.font = '28px sans-serif';
      ctx.fillText('🐾', 60, 62); ctx.fillText('🦴', 240, 62); ctx.fillText('🌻', 62, 244); ctx.fillText('🌻', 238, 244);
    } else if (v === 1) {
      drawFrame('#d8f3dc', '#95d5b2', '#40916c');
      ctx.fillStyle = '#74c69d'; ctx.fillRect(20, 170, size - 40, 110);
      ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(230, 72, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9e2a2b';
      ctx.beginPath(); ctx.arc(150, 156, 56, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.fillRect(94, 156, 112, 22);
      ctx.font = '44px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('⛲', 150, 148);
      ctx.font = '32px sans-serif';
      ctx.fillText('🌷', 68, 232); ctx.fillText('🦋', 68, 72); ctx.fillText('🌻', 232, 232); ctx.fillText('🐦', 150, 66);
    } else {
      drawFrame('#fff1e6', '#fde2e4', '#e07a5f');
      ctx.fillStyle = '#f2cc8f'; ctx.beginPath(); ctx.ellipse(150, 188, 92, 46, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e07a5f'; ctx.fillRect(96, 134, 108, 52);
      ctx.font = '56px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🧺', 150, 144);
      ctx.font = '34px sans-serif';
      ctx.fillText('🍪', 66, 72); ctx.fillText('🦴', 234, 72); ctx.fillText('🐶', 72, 238); ctx.fillText('🐾', 230, 238);
    }
  }
  return c;
}
