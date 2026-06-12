/* AUTO-GENERATED from pricing.json by tools/build-data.mjs. Do not edit by hand. */
window.PRICING = {
  "as_of": "2026-06-12",
  "currency": "USD",
  "disclaimer": "Pricing data was last verified on 12 June 2026 from public sources. Enterprise contracts are negotiated and vary widely; figures here are representative midpoints, not quotes. This tool is for directional comparison and education, not procurement or financial advice.",
  "closed_seats": {
    "chatgpt_enterprise_seat": {
      "value": 60, "unit": "USD/user/month", "band": [45, 75], "as_of": "2026-06-12",
      "source": "https://openai.com/enterprise",
      "note": "Negotiated band 45-75; ~150-seat minimum; annual commitment."
    },
    "chatgpt_business_seat": {
      "value": 20, "unit": "USD/user/month", "as_of": "2026-06-12",
      "source": "https://openai.com/business",
      "note": "Annual billing; used for sub-150-seat comparisons."
    },
    "claude_enterprise_seat": {
      "value": 20, "unit": "USD/user/month", "as_of": "2026-06-12",
      "source": "https://www.anthropic.com/enterprise",
      "note": "Plus a mandatory consumption commitment; model that committed spend as API cost below. Plan changed April 2026."
    },
    "claude_team_standard_seat": {
      "value": 25, "unit": "USD/user/month", "annual_value": 20, "as_of": "2026-06-12",
      "source": "https://www.anthropic.com/pricing",
      "note": "Monthly 25 / annual 20."
    },
    "claude_team_premium_seat": {
      "value": 125, "unit": "USD/user/month", "annual_value": 100, "as_of": "2026-06-12",
      "source": "https://www.anthropic.com/pricing",
      "note": "Monthly 125 / annual 100."
    }
  },
  "closed_api": {
    "gpt_5_5": {
      "input": 5, "output": 30, "cached_input": 0.50, "unit": "USD/MTok", "as_of": "2026-06-12",
      "source": "https://openai.com/api/pricing",
      "note": "Flagship. Batch/flex -50%.", "tier": "flagship", "vendor": "openai"
    },
    "gpt_5_4": {
      "input": 2.50, "output": 15, "unit": "USD/MTok", "as_of": "2026-06-12",
      "source": "https://openai.com/api/pricing",
      "note": "Mid-tier.", "tier": "mid", "vendor": "openai"
    },
    "claude_opus_4_8": {
      "input": 5, "output": 25, "unit": "USD/MTok", "as_of": "2026-06-12",
      "source": "https://www.anthropic.com/pricing",
      "note": "Flagship. Cache read -90%; batch -50%.", "tier": "flagship", "vendor": "anthropic"
    },
    "claude_sonnet_4_6": {
      "input": 3, "output": 15, "unit": "USD/MTok", "as_of": "2026-06-12",
      "source": "https://www.anthropic.com/pricing",
      "note": "Mid-tier.", "tier": "mid", "vendor": "anthropic"
    },
    "claude_haiku_4_5": {
      "input": 1, "output": 5, "unit": "USD/MTok", "as_of": "2026-06-12",
      "source": "https://www.anthropic.com/pricing",
      "note": "Small/fast tier.", "tier": "small", "vendor": "anthropic"
    }
  },
  "open_managed_api": {
    "deepseek_v3_1_together": {
      "input": 0.60, "output": 1.70, "unit": "USD/MTok", "as_of": "2026-06-12",
      "source": "https://www.together.ai/pricing",
      "note": "DeepSeek V3.1 via Together."
    },
    "deepseek_v4_pro": {
      "input": 2.10, "output": 4.40, "unit": "USD/MTok", "as_of": "2026-06-12",
      "source": "https://www.together.ai/pricing",
      "note": "DeepSeek V4 Pro via managed host."
    },
    "llama_4_maverick": {
      "input": 0.27, "output": 0.85, "unit": "USD/MTok", "as_of": "2026-06-12",
      "source": "https://www.together.ai/pricing",
      "note": "Llama 4 Maverick via managed host."
    },
    "llama_3_3_70b": {
      "input": 0.88, "output": 0.88, "unit": "USD/MTok", "as_of": "2026-06-12",
      "source": "https://www.together.ai/pricing",
      "note": "Llama 3.3 70B. Groq variant: 0.59 / 0.79."
    }
  },
  "open_infra": {
    "h100_hr_neocloud": {
      "value": 2.50, "unit": "USD/GPU/hour", "band": [1.50, 3.00], "as_of": "2026-06-12",
      "source": "https://getdeploying.com/reference/cloud-gpu/nvidia-h100",
      "note": "On-demand neocloud band 1.50-3.00."
    },
    "h100_hr_hyperscaler": {
      "value": 7.00, "unit": "USD/GPU/hour", "band": [6, 12], "as_of": "2026-06-12",
      "source": "https://getdeploying.com/reference/cloud-gpu/nvidia-h100",
      "note": "Hyperscaler on-demand band 6-12."
    },
    "h200_hr": {
      "value": 3.40, "unit": "USD/GPU/hour", "as_of": "2026-06-12",
      "source": "https://getdeploying.com/reference/cloud-gpu/nvidia-h200",
      "note": "Median on-demand."
    },
    "b200_hr": {
      "value": 6.00, "unit": "USD/GPU/hour", "band": [2.12, 10], "as_of": "2026-06-12",
      "source": "https://getdeploying.com/reference/cloud-gpu/nvidia-b200",
      "note": "Band 2.12 spot - 10+ on-demand."
    },
    "h100_node_8x_capex": {
      "value": 280000, "unit": "USD/8xH100 node", "band": [250000, 300000], "as_of": "2026-06-12",
      "source": "https://www.thinkmate.com/systems/servers/gpx",
      "note": "8xH100 SXM node purchase price."
    },
    "amortization_months": {
      "value": 36, "unit": "months", "as_of": "2026-06-12",
      "source": "internal-assumption",
      "note": "Straight-line hardware amortization horizon."
    },
    "colo_power_per_node_month": {
      "value": 2000, "unit": "USD/node/month", "band": [1500, 2500], "as_of": "2026-06-12",
      "source": "internal-assumption",
      "note": "EU colocation + power, ~10 kW/node."
    },
    "reserved_discount": {
      "value": 0.35, "unit": "fraction", "band": [0, 0.50], "as_of": "2026-06-12",
      "source": "internal-assumption",
      "note": "1-3 year commit discount; adjustable 0-50%."
    }
  },
  "people": {
    "platform_ml_engineer": {
      "value": 150000, "unit": "USD/year loaded", "as_of": "2026-06-12",
      "source": "https://www.levels.fyi", "note": "Loaded annual cost. EU often 0.7-0.9x."
    },
    "sre": {
      "value": 150000, "unit": "USD/year loaded", "as_of": "2026-06-12",
      "source": "https://www.levels.fyi", "note": "Loaded annual cost. EU often 0.7-0.9x."
    },
    "security_engineer": {
      "value": 160000, "unit": "USD/year loaded", "as_of": "2026-06-12",
      "source": "https://www.levels.fyi", "note": "Loaded annual cost. EU often 0.7-0.9x."
    },
    "compliance_officer": {
      "value": 130000, "unit": "USD/year loaded", "as_of": "2026-06-12",
      "source": "https://www.levels.fyi", "note": "Loaded annual cost. EU often 0.7-0.9x."
    }
  },
  "sizing": {
    "output_tok_per_sec_per_gpu": {
      "value": 200, "unit": "tokens/sec/GPU", "as_of": "2026-06-12",
      "source": "internal-assumption",
      "note": "70B-class, FP8, vLLM, batched - conservative."
    },
    "target_utilization": {
      "value": 0.40, "unit": "fraction", "as_of": "2026-06-12",
      "source": "internal-assumption",
      "note": "Peak-to-average headroom."
    },
    "ha_replication_factor": {
      "value": 1.0, "unit": "factor", "as_of": "2026-06-12",
      "source": "internal-assumption",
      "note": "Becomes 2.0 when the HA/DR component is enabled."
    },
    "input_output_ratio": {
      "value": 3, "unit": "input:output", "as_of": "2026-06-12",
      "source": "internal-assumption",
      "note": "3 input tokens per output token, typical chat/RAG."
    }
  },
  "presets": {
    "pilot": { "label": "Pilot", "seats": 50, "tokens_m": 500, "note": "50 seats, 0.5B tokens/mo" },
    "department": { "label": "Department", "seats": 250, "tokens_m": 3000, "note": "250 seats, 3B tokens/mo" },
    "enterprise": { "label": "Enterprise", "seats": 1000, "tokens_m": 15000, "note": "1,000 seats, 15B tokens/mo" }
  },
  "staffing_reference": {
    "seats": 250,
    "gpus": 4,
    "tokens_m": 3000,
    "note": "Reference deployment (the Department preset, at default sizing = 4 base GPUs). Each component's staffing fte_ref is the effort at this scale; effort then scales as max(fte_min, fte_ref * (driver/reference)^k). k<1 encodes economies of scale (k=0.5 => 4x load -> 2x team). Driver is read live: 'seats', 'gpus' (base, before HA), 'tokens' (MTok/mo) or 'fixed'."
  },
  "components": {
    "guardrails": {
      "label": "Guardrails & content safety",
      "desc": "Input/output filtering, jailbreak & prompt-injection defense.",
      "staffing": { "role": "platform_ml_engineer", "driver": "tokens", "fte_ref": 0.15, "fte_min": 0.10, "k": 0.5 },
      "tooling_month": 500, "optional": true,
      "risk": "No systematic defense against prompt injection, jailbreaks, or harmful output. Under the EU AI Act and your own AUP, liability for model output sits with you."
    },
    "security": {
      "label": "Security hardening & SecOps",
      "desc": "Endpoint hardening, patching, threat monitoring for the serving path.",
      "staffing": { "role": "security_engineer", "driver": "gpus", "fte_ref": 0.25, "fte_min": 0.15, "k": 0.5 },
      "tooling_month": 0, "optional": true,
      "risk": "Self-hosted weights and inference endpoints become part of your attack surface: model theft, data exfiltration via the inference path, unpatched serving CVEs."
    },
    "observability": {
      "label": "Observability, evals & LLMOps",
      "desc": "Quality drift, latency, cost anomaly detection and evaluation pipelines.",
      "staffing": { "role": "platform_ml_engineer", "driver": "gpus", "fte_ref": 0.20, "fte_min": 0.10, "k": 0.5 },
      "tooling_month": 1000, "optional": true,
      "risk": "No visibility into quality drift, latency regressions, or cost anomalies. You will learn about degradation from your users."
    },
    "rag": {
      "label": "RAG / retrieval infrastructure",
      "desc": "Vector store, ingestion, grounding pipeline.",
      "staffing": { "role": "platform_ml_engineer", "driver": "seats", "fte_ref": 0.15, "fte_min": 0.10, "k": 0.4 },
      "tooling_month": 1500, "optional": true,
      "risk": "Without grounding, hallucination rates on enterprise knowledge tasks rise sharply; closed-vendor equivalents (built-in retrieval) are part of what the seat fee buys."
    },
    "finetuning": {
      "label": "Fine-tuning & model adaptation",
      "desc": "Training data prep, LoRA/full fine-tune runs, eval of adapted models.",
      "staffing": { "role": "platform_ml_engineer", "driver": "fixed", "fte_ref": 0.10, "fte_min": 0.10, "k": 0 },
      "tooling_month": 2000, "optional": true,
      "risk": "You forgo the main economic advantage of open weights; quality gap vs. frontier closed models widens for domain tasks."
    },
    "ha_dr": {
      "label": "High availability & DR",
      "desc": "Multi-replica / multi-region serving and failover.",
      "tooling_month": 0, "optional": true, "infra_multiplier": 2.0,
      "risk": "Single-region, single-replica serving: a node failure or region incident takes the capability to zero. Closed vendors contractually carry 99.9% for you."
    },
    "oncall": {
      "label": "24/7 on-call (SRE)",
      "desc": "Out-of-hours incident response and recovery.",
      "staffing": { "role": "sre", "driver": "gpus", "fte_ref": 0.50, "fte_min": 0.25, "k": 0.5 },
      "tooling_month": 0, "optional": true,
      "risk": "Incidents outside business hours go unattended; mean-time-to-recovery measured in hours, not minutes."
    },
    "compliance": {
      "label": "Compliance & AI governance",
      "desc": "EU AI Act, ISO/IEC 42001, GDPR records, risk classification, logging.",
      "staffing": { "role": "compliance_officer", "driver": "seats", "fte_ref": 0.25, "fte_min": 0.20, "k": 0.35 },
      "tooling_month": 0, "optional": true, "sovereignty": true,
      "risk": "Undocumented AI system: no risk classification, no logging evidence, no conformity trail. Regulatory exposure plus failed enterprise customer audits."
    },
    "redteam": {
      "label": "Red-teaming & periodic evals",
      "desc": "Scheduled adversarial testing of the deployed system.",
      "tooling_month": 1000, "optional": true,
      "risk": "Safety posture unverified; vulnerabilities discovered by users or attackers instead of by you.",
      "note": "$3,000/quarter amortized = $1,000/month."
    },
    "lifecycle": {
      "label": "Model lifecycle & upgrades",
      "desc": "Tracking, evaluating and rolling new open weights into production.",
      "staffing": { "role": "platform_ml_engineer", "driver": "seats", "fte_ref": 0.15, "fte_min": 0.10, "k": 0.2 },
      "tooling_month": 0, "optional": true,
      "risk": "Frozen on today's weights while open ecosystems move quarterly; performance gap compounds and security patches lag."
    }
  },
  "mandatory_components": {
    "serving": {
      "label": "Inference serving & orchestration",
      "desc": "vLLM/TGI serving, autoscaling, request routing. (Cost = open infra.)"
    },
    "gateway": {
      "label": "Model gateway & token accounting",
      "desc": "Routing, rate limits, token metering and budgets.",
      "staffing": { "role": "platform_ml_engineer", "driver": "seats", "fte_ref": 0.10, "fte_min": 0.05, "k": 0.5 }
    },
    "identity": {
      "label": "Identity / SSO integration",
      "desc": "SSO, RBAC, audit identity for the service.",
      "tooling_month": 300
    },
    "monitoring": {
      "label": "Basic monitoring",
      "desc": "Uptime, resource and error monitoring.",
      "tooling_month": 200
    }
  },
  "closed_admin": {
    "admin_overhead_fte": { "platform_ml_engineer": 0.1 }
  }
};
