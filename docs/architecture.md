# Decision protocol

```mermaid
sequenceDiagram
  participant M as Mira / coordinator
  participant B as Bora / fleet
  participant L as Lina / navigator
  participant E as Efe / analyst
  participant V as Vera / auditor
  M->>B: Dispatch shipment with constraints
  B->>L: Eligible ship IDs
  L->>E: Feasible lane sequences and ship IDs
  E->>V: Best feasible quote
  alt First disruption
    V->>M: Veto and updated order
    M->>B: Replan once
  else Valid plan
    V->>M: Validated quote
    M-->>V: Final approval
  end
```

## Execution and audit

Five actor functions share a read-only mission and configuration per run. Each message has a sender, receiver and typed data. A FIFO dispatcher executes the receiving function. Fleet or pricing can return directly to the coordinator with a refusal. The audit recalculates route continuity, equipment, shipment limits and totals using the same pricing function. A veto can change a lane, ship, delay or fee. No approvals bypass validation. A bounded replay prevents indefinite negotiation.

The UI plays the trace after synchronous calculation. A condition edit starts a new run. Exports include the full run even while paused. The comparison worker has no UI state and evaluates default manifests separately from custom runs.

## Cost model

The graph has 9 vertices and 17 undirected weighted edges. For each pair of required stops we enumerate simple paths with depth-first search. For a mandated intermediate port we join both legs. A vertex may reappear on a different leg. This exhaustive strategy grows exponentially and is intended for this small network only.

The wave multiplier is 1 + 0.04 × wave level × lane exposure. Effective distance is nautical miles times that multiplier. Time is five minutes plus ceil(kg / 140), dock delay, one minute per edge and 60 × effective miles / knots. Price is vessel fee plus extra fee, edge tolls and effective distance times vessel rate. Time and cost round up once per quote. Emissions use the vessel factor per effective mile, rounded to one decimal.

Feasible quotes sort by selected metric, then price, time, emissions and ship ID. For an infeasible set, a suggested quote minimizes the sum of relative time and budget overruns. There is no guarantee of approval on a new run because an incident can change after the first proposal.

## Evaluation

Manifest rows specify both names, ports, weight and handling requirements. A deterministic fixture rule assigns limits, priority, wave level and disruption. The evaluation keeps the same manifest while changing the priority. Comparisons are paired on the intersection of approvals. They measure the whole decision policy, including proposal-dependent incidents. They do not isolate causal effects of the priority alone.
