// Step tracker state management
// Steps: start → input → process → result

type StepState = "pending" | "active" | "processing" | "complete";

const stepIds = ["start", "input", "process", "result"] as const;
type StepId = (typeof stepIds)[number];

const nodeMap: Record<string, HTMLElement | null> = {};
const labelMap: Record<string, HTMLElement | null> = {};
const connectorMap: Record<string, HTMLElement | null> = {};

export function initSteps(): void {
  // Nodes
  for (const id of stepIds) {
    nodeMap[id] = document.querySelector<HTMLElement>(`.step-node[data-step="${id}"]`);
  }
  // Labels (process + result have explicit IDs)
  labelMap["process"] = document.getElementById("labelProcess");
  labelMap["result"] = document.getElementById("labelResult");
  // Connectors
  connectorMap["inputProcess"]   = document.getElementById("connectorInputProcess");
  connectorMap["processResult"]  = document.getElementById("connectorProcessResult");
}

export function setStepState(step: StepId, state: StepState): void {
  const node = nodeMap[step];
  if (!node) return;

  // Remove all state classes
  node.classList.remove(
    "step-node--pending",
    "step-node--active",
    "step-node--processing",
    "step-node--complete"
  );
  node.classList.add(`step-node--${state}`);

  // Update label
  const label = labelMap[step];
  if (label) {
    label.classList.remove(
      "step-tracker__label--active",
      "step-tracker__label--complete",
      "step-tracker__label--processing"
    );
    if (state === "active")      label.classList.add("step-tracker__label--active");
    if (state === "processing")  label.classList.add("step-tracker__label--processing");
    if (state === "complete")    label.classList.add("step-tracker__label--complete");
  }
}

export function setConnectorComplete(from: StepId, to: StepId): void {
  const key = `${from}${capitalize(to)}`;
  const connector = connectorMap[key];
  if (connector) {
    connector.classList.add("step-tracker__connector--complete");
  }
}

export function resetSteps(): void {
  setStepState("start",   "complete");
  setStepState("input",   "active");
  setStepState("process", "pending");
  setStepState("result",  "pending");

  for (const el of Object.values(connectorMap)) {
    el?.classList.remove("step-tracker__connector--complete");
  }
}

// Progress to analysis state
export function advanceToProcessing(): void {
  setStepState("input",   "complete");
  setStepState("process", "processing");
  setConnectorComplete("input", "process");
}

// Progress to result state
export function advanceToResult(): void {
  setStepState("process", "complete");
  setStepState("result",  "complete");
  setConnectorComplete("process", "result");
}

// Error state
export function setErrorState(): void {
  setStepState("process", "pending");
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
