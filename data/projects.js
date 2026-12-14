// Concise Projects & Benchmarks Catalog — LAMDA Group, Nanjing University
window.LAB_PROJECTS = [
  {
    id: 'research-starter-kit',
    title: 'Research Starter Kit',
    media: { type: 'image', src: 'software-logo/research-starter-kit.jpg' },
    description: 'Research Starter Kit is an open-source hands-on guide for newcomers to AI research, covering literature search and deep reading, idea generation, paper writing, rebuttal strategies, AI-assisted workflows, and conference presentation.',
    links: [
      { label: 'GitHub', href: 'https://github.com/LAMDA-NeSy/Research-Starter-Kit' }
    ]
  },
  {
    id: 'harnessvln',
    title: 'HarnessVLN',
    media: { type: 'video', src: 'paper-logo/harnessvln.mp4?v=54819ca1', poster: 'paper-logo/harnessvln-poster.jpg' },
    description: 'HarnessVLN unifies training-free embodied vision-language navigation through a structured agent harness combining spatial memory, verifiable action constraints, and foundation-model perception.',
    links: [
      { label: 'Website', href: 'https://agibot-harnessvln.netlify.app/' },
      { label: 'Code', href: 'https://github.com/AgibotGeneral/harnessvln/tree/main' },
      { label: 'Paper', href: 'https://arxiv.org/abs/2609.15195v2' }
    ]
  },
  {
    id: 'chinatravel',
    title: 'ChinaTravel',
    media: { type: 'image', src: 'paper-logo/chinatravel.jpg' },
    description: 'ChinaTravel is an open-ended real-world travel planning benchmark spanning 10 Chinese cities (6.5K+ intercity transport options, 12K+ POIs, and 1,154 human queries) with a Python-like DSL for compositional constraint verification.',
    links: [
      { label: 'Website', href: 'https://www.lamda.nju.edu.cn/shaojj/ChinaTravel/index.html' },
      { label: 'Code', href: 'https://github.com/LAMDA-NeSy/ChinaTravel' },
      { label: 'Data', href: 'https://huggingface.co/datasets/LAMDA-NeSy/ChinaTravel' },
      { label: 'Leaderboard', href: 'https://huggingface.co/spaces/LAMDA-NeSy/ChinaTravel' },
      { label: 'Paper', href: 'https://openreview.net/forum?id=0YRVlxY9BH' }
    ]
  },
  {
    id: 'dualworldbench',
    title: 'DualWorldBench',
    media: { type: 'image', src: 'paper-logo/dualworld.jpg' },
    description: 'DualWorldBench evaluates delivery planning across both symbolic and grounded worlds, exposing failure modes where abstract symbolic plans meet physical-world constraints.',
    links: [
      { label: 'Website', href: 'https://lamda-nesy.github.io/DualWorldBench/' },
      { label: 'Code', href: 'https://github.com/LAMDA-NeSy/DualWorldBench' },
      { label: 'Paper', href: 'https://arxiv.org/pdf/2607.17534' }
    ]
  },
  {
    id: 'vt-bench',
    title: 'VT-Bench',
    media: { type: 'image', src: 'paper-logo/vt-bench.jpg' },
    description: 'VT-Bench is the first unified benchmark standardizing visual-tabular discriminative prediction and generative reasoning tasks across diverse multimodal domains.',
    links: [
      { label: 'Code', href: 'https://github.com/LAMDA-NeSy/VT-Bench' },
      { label: 'Paper', href: 'https://arxiv.org/pdf/2605.08146' }
    ]
  },
  {
    id: 'formalml',
    title: 'FormalML',
    media: { type: 'image', src: 'paper-logo/formal.jpg' },
    description: 'FormalML is a Lean 4 benchmark for formal subgoal completion in machine learning theory, evaluating premise retrieval and missing proof steps inside human-written proof sketches.',
    links: [
      { label: 'Code', href: 'https://github.com/njuyxw/FormalML' },
      { label: 'Data', href: 'https://huggingface.co/datasets/zzhisthebest/FormalML' },
      { label: 'Paper', href: 'https://www.arxiv.org/abs/2510.02335' }
    ]
  },
  {
    id: 'nesy-route',
    title: 'NeSy-Route',
    media: { type: 'image', src: 'paper-logo/nesy-route.jpg' },
    description: 'NeSy-Route is a neuro-symbolic benchmark for constrained route planning directly from visual remote-sensing inputs and symbolic spatial constraints.',
    links: [
      { label: 'Website', href: 'https://lamda-nesy.github.io/NeSy-Route/' },
      { label: 'Code', href: 'https://github.com/LAMDA-NeSy/NeSy-Route' },
      { label: 'Paper', href: 'https://arxiv.org/pdf/2607.18566' }
    ]
  },
  {
    id: 'tabfsbench',
    title: 'TabFSBench',
    media: { type: 'image', src: 'software-logo/tabfs.png' },
    description: 'TabFSBench evaluates tabular learning models and LLMs under open-environment feature shifts across diverse datasets and model families.',
    links: [
      { label: 'Website', href: 'https://clementcheng0217.github.io/Tab-index/' },
      { label: 'Leaderboard', href: 'https://clementcheng0217.github.io/Tab-index/board/' },
      { label: 'Code', href: 'https://github.com/LAMDASZ-ML/TabFSBench' },
      { label: 'Paper', href: 'https://openreview.net/forum?id=ab8yOxtKWj&noteId=p0M9jFsBXL' }
    ]
  },
  {
    id: 'pianist-transformer',
    title: 'Pianist Transformer',
    media: { type: 'image', src: 'software-logo/pianist.jpg' },
    description: 'Pianist Transformer transforms symbolic piano scores into natural, expressive, editable human-like MIDI performances via scalable self-supervised pre-training.',
    links: [
      { label: 'Website', href: 'https://yhj137.github.io/pianist-transformer-demo/' },
      { label: 'Code', href: 'https://github.com/yhj137/PianistTransformer' },
      { label: 'Paper', href: 'https://arxiv.org/abs/2606.10309' }
    ]
  },
  {
    id: 'lamda-ssl',
    title: 'LAMDA-SSL',
    media: { type: 'image', src: 'software-logo/lamda-ssl.png' },
    description: 'LAMDA-SSL is an open-source semi-supervised learning toolkit containing 30+ statistical and deep SSL algorithms for research and practical experimentation.',
    links: [
      { label: 'Tutorial', href: 'https://ygzwqzd.github.io/LAMDA-SSL/#/' },
      { label: 'Code', href: 'https://github.com/YGZWQZD/LAMDA-SSL' },
      { label: 'Paper', href: 'https://www.sciengine.com/SCIS/doi/10.1007/s11432-022-3804-0' }
    ]
  },
  {
    id: 'lawgpt',
    title: 'LaWGPT',
    media: { type: 'image', src: 'software-logo/lawgpt.jpeg' },
    description: 'LaWGPT is an open-source series of Chinese legal knowledge-enhanced LLMs built with expanded legal vocabulary, domain pre-training, and knowledge-guided instruction tuning.',
    links: [
      { label: 'Website', href: 'https://lamda-nesy.github.io/Knowledge-Guide-Data-Generation/' },
      { label: 'Code', href: 'https://github.com/pengxiao-song/LaWGPT' },
      { label: 'Paper', href: 'https://arxiv.org/pdf/2502.06572' }
    ]
  }
];
