# Spike Bench - Devpost Submission

## Elevator pitch

Spike Bench turns one offline browser page into a computational neuroscience laboratory, letting judges run Hodgkin-Huxley clamp experiments, train a plastic STDP microcircuit, and verify every exported result with SHA-256. It is a zero-dependency workbench that makes real neuron dynamics interactive, reproducible, and inspectable.

## Links

- Live demo: <https://aariv.xyz/spike-bench/>
- Repository: <https://github.com/draarivpatel-ui/spike-bench>

## 60-second judge demo script

- **0:00-0:08** Open the live demo. Point out the four real tabs across the top: **Clamp**, **STDP Sandbox**, **F-I and Phase**, and **Export and Tests**.
- **0:08-0:20** In **Clamp**, click the **Single Spike** preset. The preset applies and runs immediately: the membrane trace shows a full action potential, the stimulus trace shows the current step, and the stat row updates **Spikes**, **Rate, Hz**, **Peak, mV**, **Half width, ms**, and **AHP, mV**.
- **0:20-0:30** Click **TTX Block**, then **TEA Block**, to show how the same protocol changes when sodium or potassium conductances are reduced. Mention that **Voltage Clamp** switches the readout to the clamp currents and exposes the iNa and iK legend.
- **0:30-0:40** Open **STDP Sandbox**. Keep **Synchronized bursts**, 16 synapses, and the visible seed, then press **Run STDP**. Point to the weight trajectories, the delta t versus delta w correlation plot, the presynaptic raster, and the LTP/LTD event counters.
- **0:40-0:50** Open **F-I and Phase** and press **Run Sweep**. The page reports **Rheobase**, **First spiking I**, and **Max rate, Hz** beside the f-I curve. Then press **Run Portrait** with the default Izhikevich regular-spiking model to show the trajectory, nullclines, and equilibria.
- **0:50-1:00** Open **Export and Tests** and press **Run Self-Tests**. Close on the in-page pass list, the **Bookmark Link** button, and the export buttons for **Session JSON + SHA-256** and CSV data: the demo is not just visual, it is reproducible and verifiable.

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
