// Synthetic data helpers for demo/preview purposes
export function patientIdFor(requirementId: string) {
  const tail = requirementId.replace(/\D+/g, "").slice(-3) || "000";
  return `P-${tail.padStart(3, "0")}`;
}

export function exampleSteps(kind: "Positive" | "Negative" | "Boundary") {
  switch (kind) {
    case "Positive":
      return ["Open app", "Enter valid data", "Verify success state"];
    case "Negative":
      return ["Open app", "Enter invalid data", "Expect validation error"];
    case "Boundary":
      return ["Open app", "Enter boundary values", "Verify limits are enforced"];
  }
}