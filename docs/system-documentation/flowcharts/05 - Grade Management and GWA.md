# Grade Management and GWA

## Description

Stores assessments grouped into weighted components and calculates percentage, QCU grade point and semester GWA.

## Flowchart

```mermaid
flowchart TD
 A([Open grades]) --> B[Read active semester subjects and grades]
 B --> C[Edit components and assessment scores]
 C --> D[Save local grade record]
 D --> E[CloudSync grades, components, assessments]
 B --> F[Validate score and total items]
 F --> G{Valid scored assessments?}
 G -->|No| H[No subject percentage/point] --> K
 G -->|Yes| I[Aggregate earned/possible per component; apply weights]
 I --> J[Normalize scored weights; map percent to 1.00–5.00 point]
 J --> K[Unit-weight scored subject points]
 K --> L{Total scored units > 0?}
 L -->|Yes| M[Display semester GWA] --> Z([Ready])
 L -->|No| N[Display unavailable/empty GWA] --> Z
```
