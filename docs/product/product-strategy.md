# Sláinte — North Star & Product Strategy

## North Star

**To become the staple app people use to understand the products they buy, with a personal AI assistant that becomes more useful with every scan.**

Irish-first, with the ambition to make informed product choices part of everyday life.

## The product loop

```mermaid
flowchart TD
    A["Scan or search — Understand a product"] --> B["Learn — Score, breakdown and better alternatives"]
    B --> C["Personalise — History, patterns and preferences"]
    C --> D["Assist — Contextual AI guidance (planned)"]
    D --> E["Repeat — Return on the next shopping trip"]
    E --> A
    classDef green fill:#204D36,color:#fff,stroke:#204D36
    classDef pale fill:#E7F2E8,color:#204D36,stroke:#83B594
    class A,D green
    class B,C,E pale
```

**The scanner is the acquisition mechanism. Product intelligence is the retention mechanism. The personalised assistant is the long-term differentiator.**

This is the intended product loop, not a claim that every stage is delivered. Users can discover products through scanning, search or photo label capture. The deterministic score and its evidence remain the foundation for insights and guidance. See [current feature status](current-features.md) and [delivery roadmap](../../roadmap.md).

## Success measures

The original Lovable [North Star](../../.lovable/north-star/north-star.md) defines scans that return a score each week. Retain this measure until the owner explicitly agrees a change.

**Proposed primary habit metric:** weekly returning scanners — unique users who successfully scan products on at least two separate days within a seven-day period. Define identity, successful scan, timezone and reporting window consistently before adopting it.

| Supporting measure | What it tells us |
| --- | --- |
| Successful scored scans per week | Core product value delivered |
| Scans per active user | Depth of engagement |
| 7-day and 30-day retention | Whether users return |
| Better Swaps engagement | Whether users explore alternatives |
| AI assistant engagement | Whether personalised assistance is useful, once available |
| Free-to-Plus conversion | Whether users find enough ongoing value to pay |

Metric targets and instrumentation are not assumed. Catalogue scale is a delivery milestone, not a substitute for habitual use. See [analytics](../marketing/analytics.md).

## Product principles

- Make scanning reliable, fast and useful during everyday shopping.
- Keep scoring transparent, deterministic and independent of commercial relationships or AI-generated guidance.
- Build on verified product data and relevant alternatives.
- Personalise using user-provided preferences, goals and scan history, with appropriate privacy controls.
- Distinguish products scanned from products purchased or consumed. Do not infer consumption or medical needs from scans alone.
- Keep AI assistance grounded in underlying product data and its limitations.
- Prioritise improvements that strengthen repeat usage and the scan-to-assistance loop.

## Decision filter

1. Does it make it easier for people to understand a product?
2. Does it provide a reason to return?
3. Does it make future insights or assistance more useful?
4. Does it preserve accuracy, transparency and user trust?

Downloads, sign-ups and catalogue size support growth, but habitual, valuable use is the long-term objective.

## Related documentation

- [Original Lovable North Star](../../.lovable/north-star/north-star.md)
- [Repository README](../../README.md)
- [Delivery roadmap](../../roadmap.md)
