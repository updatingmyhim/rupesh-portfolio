// The equations behind the dots in the footer slope, easiest first.
// Rows further up the slope use later entries. [field, name, TeX, what it says]
const r = String.raw;
export const equations = [
  // Foothills
  ['Computer architecture', 'Amdahl’s law', r`S(n)=\frac{1}{(1-p)+\dfrac{p}{n}}`, 'The serial part of a program caps its speedup, however many cores you add.'],
  ['Computer architecture', 'Iron law of performance', r`T=N_{\text{instr}}\times \text{CPI}\times\frac{1}{f}`, 'Run time is instructions, times cycles per instruction, times the length of a cycle.'],
  ['Quantitative aptitude', 'Bayes’ theorem', r`P(H\mid E)=\frac{P(E\mid H)\,P(H)}{\sum_i P(E\mid H_i)\,P(H_i)}`, 'How much new evidence should change your mind.'],
  ['Chemistry', 'Arrhenius equation', r`k=A\,e^{-E_a/RT}`, 'Reactions speed up exponentially with temperature.'],
  ['Concurrency', 'Little’s law', r`L=\lambda W`, 'Requests in flight equal arrival rate times time in the system.'],
  ['Mathematics', 'Euler’s identity', r`e^{i\pi}+1=0`, 'Five constants in one line.'],
  ['Computer architecture', 'Average memory access time', r`\text{AMAT}=t_{L1}+m_{L1}\bigl(t_{L2}+m_{L2}\,(t_{L3}+m_{L3}\,t_{\text{DRAM}})\bigr)`, 'What a cache miss costs at each level.'],
  ['Physics', 'Cherenkov angle', r`\cos\theta_c=\frac{1}{n\beta}`, 'The cone of blue light IceCube looks for in Antarctic ice.'],
  ['Algorithms', 'Master theorem', r`T(n)=a\,T\!\left(\tfrac{n}{b}\right)+\Theta(n^{\log_b a})\;\Rightarrow\;T(n)=\Theta(n^{\log_b a}\log n)`, 'The balanced case of divide and conquer.'],
  ['Chemistry', 'Nernst equation', r`E=E^{\circ}-\frac{RT}{zF}\ln Q`, 'The voltage of a cell away from standard conditions.'],
  ['Computer architecture', 'Gustafson’s law', r`S(n)=n-(1-p)(n-1)`, 'If the problem grows with the machine, more cores keep paying off.'],
  ['Quantitative aptitude', 'Derangements', r`D_n=n!\sum_{k=0}^{n}\frac{(-1)^k}{k!}\approx\frac{n!}{e}`, 'Ways to return n hats so that nobody gets their own.'],
  ['Computer architecture', 'Dynamic power', r`P=\alpha\,C\,V_{dd}^{2}\,f`, 'Why chips went multi-core instead of faster.'],
  ['Information theory', 'Shannon entropy', r`H(X)=-\sum_{x}p(x)\log_2 p(x)`, 'The fewest bits per symbol a message needs.'],
  ['Real-time systems', 'Rate-monotonic bound', r`\sum_{i=1}^{n}\frac{C_i}{T_i}\le n\left(2^{1/n}-1\right)`, 'Stay under this load and no periodic task misses its deadline.'],
  ['Topology', 'Euler characteristic', r`\chi=V-E+F=2-2g`, 'Count corners, edges and faces to find the holes.'],
  ['Chemistry', 'Gibbs free energy', r`\Delta G^\circ=\Delta H^\circ-T\Delta S^\circ=-RT\ln K`, 'Whether a reaction runs by itself, and how far.'],
  ['Computer architecture', 'Roofline model', r`P=\min\left(\pi,\;\beta\cdot I\right)`, 'A kernel is limited by compute or by memory bandwidth.'],

  // Slopes
  ['Concurrency', 'Universal scalability law', r`C(N)=\frac{N}{1+\alpha(N-1)+\beta N(N-1)}`, 'Contention flattens scaling. Keeping cores coherent bends it back down.'],
  ['Physics', 'Schrödinger equation', r`i\hbar\frac{\partial}{\partial t}\Psi=\left[-\frac{\hbar^2}{2m}\nabla^2+V\right]\Psi`, 'How a quantum state moves through time.'],
  ['Computer architecture', 'Pipeline speedup', r`S=\frac{k}{1+f_b\,m_b\,p_b}`, 'A k-stage pipeline, after paying for mispredicted branches.'],
  ['Information theory', 'Shannon–Hartley theorem', r`C=B\log_2\!\left(1+\frac{S}{N}\right)`, 'The top speed of a noisy channel.'],
  ['Concurrency', 'Brent’s theorem', r`T_p\le\frac{T_1-T_\infty}{p}+T_\infty`, 'Greedy scheduling is within a factor of two of perfect.'],
  ['Mathematics', 'Cauchy’s integral formula', r`f^{(n)}(a)=\frac{n!}{2\pi i}\oint_\gamma\frac{f(z)}{(z-a)^{n+1}}\,dz`, 'The edge of a region decides everything inside it.'],
  ['Chemistry', 'Eyring equation', r`k=\frac{\kappa k_B T}{h}\,e^{\Delta S^{\ddagger}/R}\,e^{-\Delta H^{\ddagger}/RT}`, 'Reaction rate from the transition state.'],
  ['Concurrency', 'Work stealing', r`\mathbb{E}[T_P]\le\frac{T_1}{P}+O(T_\infty)`, 'Idle threads that steal work finish close to the best possible time.'],
  ['Physics', 'Maxwell’s equations', r`dF=0,\qquad d{\star}F=\mu_0\,{\star}J`, 'All of electromagnetism, in differential forms.'],
  ['Queueing', 'Pollaczek–Khinchine formula', r`W_q=\frac{\lambda\,\mathbb{E}[S^2]}{2(1-\rho)}`, 'Variable jobs hurt your queue even when the average is fine.'],
  ['Cryptography', 'Elliptic-curve addition', r`\lambda=\frac{y_Q-y_P}{x_Q-x_P},\quad x_R=\lambda^2-x_P-x_Q`, 'The step behind secp256k1 signatures.'],
  ['Quantitative finance', 'Black–Scholes equation', r`\frac{\partial V}{\partial t}+\tfrac12\sigma^2S^2\frac{\partial^2V}{\partial S^2}+rS\frac{\partial V}{\partial S}-rV=0`, 'The price of an option when the risk is hedged away.'],
  ['Machine learning', 'Attention', r`\operatorname{Attn}(Q,K,V)=\operatorname{softmax}\!\left(\frac{QK^{\top}}{\sqrt{d_k}}\right)V`, 'The layer that large language models are made of.'],
  ['Chemistry', 'Langmuir isotherm', r`\theta=\frac{K P}{1+K P}`, 'How gas fills a surface. Used for metal–organic frameworks, the 2025 Chemistry Nobel.'],
  ['Physics', 'Hopfield energy', r`E=-\frac12\sum_{i\ne j}w_{ij}s_is_j+\sum_i\theta_i s_i`, 'Memory as a valley in a landscape. From the 2024 Physics Nobel.'],
  ['Quantitative finance', 'Kelly criterion', r`f^{*}=\frac{bp-q}{b}`, 'The fraction to bet for the fastest long-run growth.'],
  ['Concurrency', 'Lamport’s happened-before', r`a\to b\;\Rightarrow\;C(a)<C(b)`, 'Ordering events on machines that share no clock.'],
  ['Distributed systems', 'Byzantine quorum', r`n\ge 3f+1,\qquad |Q|=2f+1`, 'How many nodes you need when f of them may lie.'],

  // High ridges
  ['Physics', 'Dirac equation', r`\left(i\gamma^\mu\partial_\mu-m\right)\psi=0`, 'Quantum mechanics meets relativity, and antimatter falls out.'],
  ['Physics', 'Einstein field equations', r`R_{\mu\nu}-\tfrac12Rg_{\mu\nu}+\Lambda g_{\mu\nu}=\frac{8\pi G}{c^4}T_{\mu\nu}`, 'Matter bends spacetime. Spacetime steers matter.'],
  ['Physics', 'Navier–Stokes equations', r`\rho\left(\partial_t\mathbf u+\mathbf u\cdot\nabla\mathbf u\right)=-\nabla p+\mu\nabla^2\mathbf u+\mathbf f,\quad\nabla\cdot\mathbf u=0`, 'Every fluid. Smooth solutions in 3D are a Millennium problem.'],
  ['Topology', 'Gauss–Bonnet theorem', r`\int_M K\,dA+\int_{\partial M}k_g\,ds=2\pi\chi(M)`, 'Add up the curvature and you get the topology.'],
  ['Mathematics', 'Stokes’ theorem', r`\int_{\Omega}d\omega=\int_{\partial\Omega}\omega`, 'Four vector calculus theorems in one.'],
  ['Quantitative finance', 'Itô’s lemma', r`df=\left(\partial_tf+\mu\,\partial_xf+\tfrac12\sigma^2\partial_{xx}f\right)dt+\sigma\,\partial_xf\,dW_t`, 'The chain rule for random paths.'],
  ['Chemistry', 'Kohn–Sham equations', r`\left[-\tfrac12\nabla^2+v_{\text{ext}}+v_H[n]+v_{xc}[n]\right]\phi_i=\varepsilon_i\phi_i`, 'Many electrons solved one at a time, in atomic units.'],
  ['Physics', 'Feynman path integral', r`\langle x_b|e^{-iHT/\hbar}|x_a\rangle=\int\mathcal D[x]\,e^{iS[x]/\hbar}`, 'A particle takes every path. The phases decide what you see.'],
  ['Chemistry', 'Marcus theory', r`k_{ET}=\frac{2\pi}{\hbar}|H_{AB}|^2\frac{1}{\sqrt{4\pi\lambda k_BT}}\,e^{-(\lambda+\Delta G^\circ)^2/4\lambda k_BT}`, 'How fast an electron hops between molecules.'],
  ['Computational complexity', 'Hong–Kung I/O bound', r`Q=\Omega\!\left(\frac{n^3}{\sqrt{M}}\right)`, 'The least memory traffic classical matrix multiplication can get away with.'],
  ['Physics', 'Fermi’s golden rule', r`\Gamma_{i\to f}=\frac{2\pi}{\hbar}\left|\langle f|H'|i\rangle\right|^2\rho(E_f)`, 'How often a quantum system jumps.'],
  ['Control theory', 'Hamilton–Jacobi–Bellman', r`-\partial_tV=\min_u\left\{\ell(x,u)+\nabla V\cdot f(x,u)\right\}`, 'Optimal control, from drones to trading.'],
  ['Machine learning', 'Score-based reverse diffusion', r`dx=\left[f(x,t)-g(t)^2\nabla_x\log p_t(x)\right]dt+g(t)\,d\bar W_t`, 'Run noise backwards to get an image.'],
  ['Cryptography', 'Module-LWE', r`\mathbf t=\mathbf A\mathbf s+\mathbf e\pmod q`, 'The lattice problem behind post-quantum ML-DSA and ML-KEM.'],
  ['Algorithms', 'Quantum Fourier transform', r`|j\rangle\mapsto\frac{1}{\sqrt N}\sum_{k=0}^{N-1}e^{2\pi ijk/N}\,|k\rangle`, 'The step in Shor’s algorithm that breaks RSA.'],
  ['Physics', 'Glashow resonance', r`E_{\bar\nu_e}=\frac{m_W^2}{2m_e}\approx 6.3\ \text{PeV}`, 'An antineutrino at this energy makes a W boson in ice. IceCube reported one in 2021.'],
  ['Physics', 'Neutrino oscillation', r`P_{\alpha\to\beta}=\sin^2(2\theta)\,\sin^2\!\left(\frac{\Delta m^2c^3L}{4\hbar E}\right)`, 'Neutrinos change type as they fly, so they have mass. Two-flavour form.'],
  ['Physics', 'Bekenstein–Hawking entropy', r`S=\frac{k_Bc^3A}{4G\hbar}`, 'A black hole stores information on its surface.'],

  // Summits
  ['Physics, Nobel 2026', 'IceCube neutrino flux', r`\Phi_\nu(E)=\Phi_0\left(\frac{E}{100\ \text{TeV}}\right)^{-\gamma}`, 'The power law fitted to neutrinos from deep space. IceCube’s discovery won the 2026 Physics Nobel.'],
  ['Chemistry, Nobel 2026', 'Kagan’s ML₂ model', r`ee_{\text{prod}}=ee_0\,ee_{\text{aux}}\,\frac{1+\beta}{1+g\beta}`, 'A slightly one-handed catalyst can give a very one-handed product. Kagan shared the 2026 Chemistry Nobel.'],
  ['Physics, Nobel 2025', 'Macroscopic quantum tunnelling', r`\Gamma\approx a_q\frac{\omega_p}{2\pi}\exp\!\left[-7.2\,\frac{\Delta U}{\hbar\omega_p}\left(1+\frac{0.87}{Q}\right)\right]`, 'A whole circuit tunnels at once. The 2025 Physics Nobel, and the basis of superconducting qubits.'],
  ['Topology', 'Atiyah–Singer index theorem', r`\operatorname{ind}D=\int_M\hat A(TM)\wedge\operatorname{ch}(E)`, 'Count solutions of the twisted Dirac equation using only shape.'],
  ['Number theory', 'Riemann functional equation', r`\zeta(s)=2^s\pi^{s-1}\sin\!\left(\frac{\pi s}{2}\right)\Gamma(1-s)\,\zeta(1-s)`, 'The mirror behind the Riemann hypothesis, still unsolved.'],
  ['Number theory', 'Birch and Swinnerton-Dyer', r`\operatorname{ord}_{s=1}L(E,s)=\operatorname{rank}E(\mathbb Q)`, 'A Millennium problem: count rational points with an L-function.'],
  ['Geometry', 'Ricci flow', r`\partial_t g_{ij}=-2R_{ij}`, 'Heat for shapes. Perelman used it to prove the Poincaré conjecture.'],
  ['Physics', 'Yang–Mills equations', r`D_\mu F^{\mu\nu}=J^\nu,\quad F_{\mu\nu}=\partial_\mu A_\nu-\partial_\nu A_\mu+[A_\mu,A_\nu]`, 'The strong and weak forces. Its mass gap is a Millennium problem.'],
  ['Topology', 'Chern–Simons action', r`S=\frac{k}{4\pi}\int_M\operatorname{tr}\!\left(A\wedge dA+\tfrac23A\wedge A\wedge A\right)`, 'A field theory that computes knot invariants.'],
  ['Topology', 'TKNN invariant', r`\sigma_{xy}=\frac{e^2}{h}\,\frac{1}{2\pi}\int_{BZ}\Omega(\mathbf k)\,d^2k=\frac{e^2}{h}\,C`, 'Conductance locked to an integer by topology. From the 2016 Physics Nobel.'],
  ['Geometry', 'Hirzebruch–Riemann–Roch', r`\chi(X,E)=\int_X\operatorname{ch}(E)\,\operatorname{td}(X)`, 'Algebra on one side, topology on the other.'],
  ['Number theory', 'Modularity theorem', r`L(E,s)=L(f,s),\quad f\in S_2(\Gamma_0(N))`, 'Every rational elliptic curve is a modular form. It gave us Fermat’s Last Theorem.'],
  ['Quantum information', 'Ryu–Takayanagi formula', r`S_A=\frac{\operatorname{Area}(\gamma_A)}{4G_N}`, 'Entanglement in one world is geometry in another.'],
  ['Physics', 'Standard Model Lagrangian', r`\mathcal L=-\tfrac14F_{\mu\nu}F^{\mu\nu}+i\bar\psi\gamma^\mu D_\mu\psi+\left(y_{ij}\bar\psi_i\psi_j\phi+\text{h.c.}\right)+|D_\mu\phi|^2-V(\phi)`, 'Almost everything we know about particles, in one line.'],
  ['Computational complexity', 'Interactive proofs', r`\mathsf{IP}=\mathsf{PSPACE},\qquad\mathsf{MIP}^{*}=\mathsf{RE}`, 'With entangled provers, you can check answers to undecidable problems.'],
  ['Geometry', 'Kakeya sets in 3D', r`\dim_H K=\dim_M K=3\quad\text{for every Kakeya set }K\subset\mathbb R^3`, 'Point a needle in every direction and you fill all three dimensions. Proof posted in 2025 by Wang and Zahl.'],
  ['Mathematics', 'Selberg trace formula', r`\sum_n h(r_n)=\frac{\operatorname{Area}}{4\pi}\!\int_{-\infty}^{\infty}\!r\,h(r)\tanh(\pi r)\,dr+\sum_{\{T\}}\frac{\ln N(T_0)}{N(T)^{1/2}-N(T)^{-1/2}}\,g(\ln N(T))`, 'The notes a curved surface can play, from the loops on it.'],
  ['Quantum gravity', 'Wheeler–DeWitt equation', r`\hat{\mathcal H}\,\Psi[h_{ij},\phi]=0`, 'A wave function for the whole universe, with no time in it.'],
];

const codes = Object.fromEntries(
  '.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --..'
    .split(' ')
    .map((code, i) => [String.fromCharCode(65 + i), code]),
);
'----- .---- ..--- ...-- ....- ..... -.... --... ---.. ----.'.split(' ').forEach((code, i) => (codes[i] = code));
// Letters are split by a space, words by a slash.
export const morse = (text) =>
  text
    .replace('₂', '2')
    .normalize('NFD')
    .replace(/[\u0300-\u036f’]/g, '')
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .filter(Boolean)
    .map((word) => [...word].map((c) => codes[c]).join(' '))
    .join(' / ');
