# Sláinte — North Star & Product Strategy

## North Star

**To become the staple app people use to understand the products they buy, with a personal AI assistant that becomes more useful with every scan.**

Irish-first, with the ambition to make informed product choices part of everyday life.

## The product loop

```mermaid
flowchart TD
    A["Scan — Understand what you're buying"] --> B["Learn — Build a picture of product choices"]
    B --> C["Personalise — Identify patterns and preferences"]
    C --> D["Assist — Offer personalised AI guidance"]
    D --> E["Repeat — Return on the next shopping trip"]
    E --> A
    classDef green fill:#204D36,color:#fff,stroke:#204D36
    classDef pale fill:#E7F2E8,color:#204D36,stroke:#83B594
    class A,D green
    class B,C,E pale
```

The AI assistant is in development. Continued scanning creates the opportunity to deliver increasingly relevant insights, rather than treating each scan as an isolated interaction.

## Product evolution

| Stage | User question | Product value |
| --- | --- | --- |
| Scanner | Is this product any good? | Transparent product scoring |
| Better Swaps | What could I buy instead? | Relevant alternatives |
| Scan History | What products am I choosing? | A record of product discovery |
| Deeper Insights | What patterns exist in my choices? | Useful trends and observations |
| AI Assistant (in development) | What should I consider changing? | Personalised, contextual guidance |

```mermaid
flowchart TD
    A["Product discovery"] --> B["Scan, search or photograph a label"]
    B --> C["Deterministic Sláinte Score"]
    C --> D["Product breakdown and Better Swaps"]
    D --> E["Scan history and deeper insights"]
    E --> F["Personal AI assistant — in development"]
    classDef green fill:#204D36,color:#fff,stroke:#204D36
    classDef pale fill:#E7F2E8,color:#204D36,stroke:#83B594
    class C,F green
    class A,B,D,E pale
```

## North Star metric

**Weekly returning scanners:** unique users who successfully scan products on at least two separate days within a seven-day period.

This is the proposed primary habit metric. The existing North Star metric, scans that return a score each week, remains a supporting measure of delivered product value.

| Supporting metric | What it tells us |
| --- | --- |
| Successful scored scans per week | How often the core product delivers value |
| Scans per active user | Depth of engagement |
| 7-day and 30-day retention | Whether people return |
| Better Swaps engagement | Whether users explore alternatives |
| AI assistant engagement | Whether personalised assistance is useful, once available |
| Free-to-Plus conversion | Whether users find enough ongoing value to pay |

No targets or current metric values are assumed here.

## Strategic direction

```mermaid
flowchart TD
    A["Acquisition"] --> B["Retention"] --> C["Differentiation"]
    A --- D["Scanner"]
    B --- E["Insights and intelligence"]
    C --- F["Personal AI assistant"]
    classDef green fill:#204D36,color:#fff,stroke:#204D36
    classDef pale fill:#E7F2E8,color:#204D36,stroke:#83B594
    class A,B,C green
    class D,E,F pale
```

**The scanner is the acquisition mechanism. The intelligence is the retention mechanism. The personalised assistant is the long-term differentiator.**

## Product principles

- Make scanning reliable, fast and useful during everyday shopping.
- Keep scoring transparent, deterministic and independent of commercial relationships or AI-generated guidance.
- Build on verified product data and relevant alternatives.
- Personalise using user-provided preferences, goals and scan history, with appropriate privacy controls.
- Distinguish products scanned from products purchased or consumed. Do not infer consumption or medical needs from scans alone.
- Keep AI assistance grounded in the underlying product data and its limitations.
- Prioritise improvements that strengthen repeat usage and the scan-to-assistance loop.

## Decision filter

When considering a new feature or improvement, ask:

1. Does it make it easier for people to understand a product?
2. Does it provide a reason to return?
3. Does it make future insights or assistance more useful?
4. Does it preserve accuracy, transparency and user trust?

Downloads, sign-ups and catalogue size support growth, but habitual, valuable use is the long-term objective.

## Related documentation

- [Original North Star](./north-star.md)
- [Repository README](../../README.md)
- [Roadmap](../../roadmap.md)
