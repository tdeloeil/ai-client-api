import { create_client } from "./src/api.ts";

if (import.meta.main) {
  console.log("Starting...");
  create_client({ base_url: "http://localhost:8080/" }).clauses.rse(
    new File([], "test"),
  ).match(
    console.log,
    console.error,
  );
  create_client({ base_url: "http://localhost:8080/" }).extract_schema({
    type: "object",
    properties: {
      type: {
        type: "string",
      },
      total_baseline: {
        type: "number",
      },
    },
  }).match(
    console.log,
    console.error,
  );
}
