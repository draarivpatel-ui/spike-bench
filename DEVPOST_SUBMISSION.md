# Spike Bench - Devpost Submission

## Elevator pitch

Spike Bench turns one offline browser page into a computational neuroscience laboratory, letting judges run Hodgkin-Huxley clamp experiments, train a plastic STDP microcircuit, and verify every exported result with SHA-256. It is a zero-dependency workbench that makes real neuron dynamics interactive, reproducible, and inspectable.

## Links

- Live demo: <https://aariv.xyz/spike-bench/>
- Repository: <https://github.com/draarivpatel-ui/spike-bench>

## 30-second judge demo script

- **0:00-0:02** Open the live demo and click the one-click **Run 30s Judge Demo** button in the proof section above the tabs. The problem statement and polite live proof card are visible before any scrolling.
- **0:02-0:05** Watch the **Clamp** tab run the healthy Hodgkin-Huxley step. The membrane trace, spike markers, and proof card report the real computed spike count, rate, peak, and half width.
- **0:05-0:10** The demo applies the TTX block comparison. The trace and stats change because the same engine now computes zero spikes with sodium conductance blocked.
- **0:10-0:17** The **STDP Sandbox** opens with a deterministic synchronized-burst microcircuit. Weight trajectories, the timing-correlation plot, raster, postsynaptic spike count, LTP/LTD counts, and mean weight delta all come from the seeded engine run.
- **0:17-0:24** The **F-I and Phase** tab runs the current sweep and Izhikevich regular-spiking portrait. Read the computed rheobase, maximum firing rate, spike count, and limit-cycle outcome in the live proof card.
- **0:24-0:30** The **Export and Tests** tab builds a verified session bundle in memory and checks its SHA-256 checksum. Finish on the computed PASS or REVIEW verdict, then optionally inspect export buttons, bookmarking, or the self-test battery.

## Inspiration

Neuroscience teaching tools often choose between accuracy and immediacy. Spike Bench was inspired by the bench instruments used in electrophysiology: a model should respond like a real preparation, but it should also be portable enough to open in a browser during a demo, lecture, or hackathon judging session.

## What it does

- Simulates Hodgkin-Huxley current clamp and voltage clamp protocols with RK4 integration.
- Includes leaky integrate-and-fire and Izhikevich neuron models, firing-rate sweeps, rheobase estimation, phase portraits, nullclines, and equilibria.
- Runs a deterministic multisynapse STDP microcircuit with burst or Poisson drive, per-pair weight updates, raster plots, and seeded reproducibility.
- Exports session JSON and CSV data with SHA-256 verification, plus bookmark links that restore the workbench state.
- Runs entirely offline in one static page with no runtime network dependency.

## How we built it

The numerical engine lives in `src/neuro.js` and is shared unchanged by Node and the browser. The interface is plain HTML, CSS, and canvas JavaScript split across focused panels for clamping, STDP, f-I/phase analysis, exports, and tests. A pure JavaScript SHA-256 implementation canonicalizes verified documents, while the `node:test` suite exercises numerical behavior, serialization, accessibility contracts, and static asset integrity.

## Challenges

- Keeping RK4 integration stable and fast enough for interactive browser use.
- Making STDP weight updates deterministic while still showing biologically meaningful timing structure.
- Presenting dense scientific output in a way that remains keyboard-accessible and readable.
- Building verified exports and URL state without a backend, build system, compression library, or external service.

## Accomplishments

- A complete offline scientific workbench rather than a static visualization.
- A documented suite of 329 Node tests plus a 17-check in-page self-test battery.
- Deterministic seeded experiments and digest-stamped exports that judges can independently verify.
- Accessibility-oriented tab semantics, labeled controls, canvas descriptions, and local-only assets.

## What we learned

Small numerical choices matter: integration step size, spike detection thresholds, and canonical serialization all affect whether two independent runs agree. We also learned that scientific software benefits from the same product discipline as a web app: explicit state, reproducible fixtures, accessibility contracts, and regression tests.

## What's next

- Add more cell types, synapse models, and noise-controlled stimulation protocols.
- Expand side-by-side experiment comparison and classroom worksheet export.
- Add interactive parameter sensitivity guides for rheobase, refractory period, and STDP windows.
- Publish richer example bookmarks for common teaching demonstrations.

## Assistance disclosure

A machine-learning coding assistant helped draft this submission narrative and metadata polish. The author reviewed the repository, checked the claims against the real interface, and remains responsible for the final submission.

## Local verification

Exact test command verified in `package.json`:

```sh
npm test
```

The script runs `node --test test/*.test.js`. No dependency installation or build step is required.
