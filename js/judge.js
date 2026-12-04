'use strict';
/*
 * Guided 30 second judge demo. Every number in the proof card is measured
 * from the same engine and session objects already exposed by the workbench;
 * the script only orchestrates the real panels and reports what they computed.
 */
(function () {
  const SB = window.SB;
  if (!SB || !SB.N) return;
  const N = SB.N;
  const $ = (id) => document.getElementById(id);

  const dom = {
    button: $('judge-demo'),
    status: $('judge-status'),
    hh: $('judge-hh'),
    stdp: $('judge-stdp'),
    fi: $('judge-fi'),
    digest: $('judge-digest'),
    verdict: $('judge-verdict'),
  };
  if (!dom.button || !dom.status || !dom.hh || !dom.stdp || !dom.fi || !dom.digest || !dom.verdict) return;

  let timers = [];
  let countdown = null;
  let results = {};

  function fmt(v, digits) {
    return Number.isFinite(v) ? v.toFixed(digits) : '-';
  }

  function signed(v, digits) {
    if (!Number.isFinite(v)) return '-';
    return (v >= 0 ? '+' : '') + v.toFixed(digits);
  }

  function text(key, value) {
    dom[key].textContent = value;
  }

  function control(id) {
    const el = $(id);
    if (!el) throw new Error('missing control ' + id);
    return el;
  }

  function setValue(id, value) {
    control(id).value = value;
  }

  function click(id) {
    control(id).click();
  }

  function setTab(name) {
    if (typeof SB.setTab !== 'function') throw new Error('tab controller unavailable');
    SB.setTab(name);
  }

  function clearTimers() {
    timers.forEach((timer) => window.clearTimeout(timer));
    timers = [];
    if (countdown) {
      window.clearInterval(countdown);
      countdown = null;
    }
  }

  function schedule(ms, fn) {
    timers.push(window.setTimeout(fn, ms));
  }

  function resetButton() {
    dom.button.disabled = false;
    dom.button.textContent = 'Run 30s Judge Demo';
  }

  function fail(err) {
    clearTimers();
    text('status', 'Demo stopped');
    text('verdict', 'REVIEW: ' + (err && err.message ? err.message : 'engine error'));
    resetButton();
  }

  function safe(fn) {
    return () => {
      try { fn(); } catch (err) { fail(err); }
    };
  }

  function requireTraceStats(label) {
    const tr = SB.last.trace;
    if (!tr || !tr.stats) throw new Error(label + ' returned no spike statistics');
    return tr.stats;
  }

  function stageHealthy() {
    setTab('clamp');
    if (typeof SB.applyPreset !== 'function') throw new Error('clamp preset controller unavailable');
    SB.applyPreset('spike');
    const stats = requireTraceStats('healthy current clamp');
    results.healthy = stats;
    results.healthyTrace = SB.last.trace;
    text('status', '0 s: healthy Hodgkin-Huxley step');
    text('hh', stats.count + ' spikes, ' + fmt(stats.meanRateHz, 1) +
      ' Hz, peak ' + fmt(stats.meanPeak, 1) + ' mV');
    text('stdp', 'Waiting for plasticity run');
    text('fi', 'Waiting for sweep and portrait');
    text('digest', 'Waiting for verified export');
    text('verdict', 'Measuring, no verdict yet');
  }

  function stageTtx() {
    setTab('clamp');
    SB.applyPreset('ttx');
    const blocked = requireTraceStats('TTX current clamp');
    const healthy = results.healthy || {};
    results.ttx = blocked;
    text('status', '5 s: sodium channel block comparison');
    text('hh', 'healthy ' + (healthy.count === undefined ? '-' : healthy.count) +
      ' spikes vs TTX ' + blocked.count + '; half width ' +
      fmt(healthy.meanHalfWidth, 2) + ' ms');
  }

  function stageStdp() {
    setTab('stdp');
    setValue('s-drive', 'burst');
    setValue('s-post', 'lif');
    setValue('s-npre', '16');
    setValue('s-rate', '20');
    setValue('s-dur', '1200');
    setValue('s-aplus', '0.01');
    setValue('s-aminus', '0.0105');
    setValue('s-tauplus', '20');
    setValue('s-tauminus', '20');
    setValue('s-seed', '20261121');
    click('s-run');
    const exp = SB.last.stdp;
    if (!exp || !exp.stats) throw new Error('STDP experiment returned no stats');
    const stats = exp.stats;
    results.stdp = stats;
    text('status', '10 s: deterministic STDP microcircuit');
    text('stdp', stats.postSpikeCount + ' post spikes, ' + stats.ltpEvents +
      ' LTP/' + stats.ltdEvents + ' LTD, mean w ' + signed(stats.deltaMeanWeight, 4));
  }

  function stageFi() {
    setTab('fi');
    setValue('f-maxI', '20');
    setValue('f-stepI', '2');
    setValue('f-stimdur', '400');
    click('fi-sweep');
    setValue('p-model', 'izh');
    setValue('p-type', 'RS');
    setValue('p-current', '10');
    setValue('p-dur', '200');
    click('p-run');
    const sweep = SB.last.sweep;
    const portrait = SB.last.portrait;
    if (!sweep) throw new Error('f-I sweep returned no result');
    if (!portrait) throw new Error('phase portrait returned no result');
    results.sweep = sweep;
    results.portrait = portrait;
    text('status', '17 s: f-I sweep and phase portrait');
    text('fi', 'rheobase ' + fmt(sweep.rheobase, 2) + ', max ' +
      fmt(sweep.maxRate, 1) + ' Hz, portrait ' + portrait.spikeCount +
      ' spikes ' + (portrait.isLimitCycle ? 'limit cycle' : 'rest'));
  }

  function stageDigest() {
    setTab('lab');
    if (!results.healthyTrace || !SB.last.stdp || !SB.last.sweep) {
      throw new Error('demo session is incomplete');
    }
    const exp = SB.last.stdp;
    const sections = {
      label: 'spike-bench-judge-demo',
      meta: { demo: '30s-guided', tab: SB.tab },
      trace: results.healthyTrace,
      raster: exp.preSpikes.map((s) => ({ t: s.t, neuron: s.neuron, type: 'pre' }))
        .concat(exp.postSpikes.map((t) => ({ t, neuron: exp.params.nPre, type: 'post' }))),
      weights: {
        initial: exp.weights.initial,
        final: exp.weights.final,
        stats: exp.stats,
      },
      pairs: exp.pairs,
      fiCurve: SB.last.sweep,
    };
    const report = N.exportSpikeReport(sections);
    const verification = N.verifyDocument(report.json);
    results.digestOk = verification.ok;
    results.digest = report.payloadChecksum;
    results.digestBytes = report.bytes;
    text('status', '24 s: verified session export');
    text('digest', (verification.ok ? 'verified ' : 'mismatch ') +
      report.payloadChecksum.slice(0, 16) + ', ' + report.bytes + ' B');
  }

  function finish() {
    const healthy = results.healthy || {};
    const ttx = results.ttx || {};
    const stdp = results.stdp || {};
    const sweep = results.sweep || {};
    const portrait = results.portrait || {};
    const checks = [
      healthy.count >= 2,
      ttx.count === 0,
      stdp.ltpEvents > stdp.ltdEvents && stdp.deltaMeanWeight > 0,
      sweep.monotonic === true && sweep.rheobase > 0 && sweep.maxRate > 0,
      portrait.isLimitCycle === true && portrait.spikeCount > 0,
      results.digestOk === true,
    ];
    const pass = checks.reduce((total, ok) => total + (ok ? 1 : 0), 0);
    text('status', '30 s: proof complete');
    text('verdict', (pass === checks.length ? 'PASS' : 'REVIEW') +
      ' ' + pass + '/' + checks.length + ' computed checks');
    clearTimers();
    resetButton();
  }

  function runDemo() {
    if (dom.button.disabled) return;
    clearTimers();
    results = {};
    dom.button.disabled = true;
    dom.button.textContent = 'Demo running, 30s left';
    text('status', 'Starting real engine demo');
    text('hh', 'Measuring');
    text('stdp', 'Measuring');
    text('fi', 'Measuring');
    text('digest', 'Measuring');
    text('verdict', 'Measuring, no verdict yet');
    const started = Date.now();
    countdown = window.setInterval(() => {
      const left = Math.max(0, 30 - Math.floor((Date.now() - started) / 1000));
      if (left > 0) dom.button.textContent = 'Demo running, ' + left + 's left';
    }, 1000);
    try {
      stageHealthy();
    } catch (err) {
      fail(err);
      return;
    }
    schedule(5000, safe(stageTtx));
    schedule(10000, safe(stageStdp));
    schedule(17000, safe(stageFi));
    schedule(24000, safe(stageDigest));
    schedule(30000, safe(finish));
  }

  dom.button.addEventListener('click', runDemo);
}());
