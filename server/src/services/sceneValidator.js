import { readFileSync } from "node:fs";
import Ajv from "ajv";

const schema = JSON.parse(
  readFileSync(
    new URL("../data/schemas/scene.schema.json", import.meta.url),
    "utf8"
  )
);

// Compile the schema once when the module is loaded.
const ajv = new Ajv({
  allErrors: true,
  strict: true,
});

const validateStructure = ajv.compile(schema);

/**
 * Represents an invalid story scene or conversation definition.
 */
export class SceneValidationError extends Error {
  /**
   * @param {string[]} problems - Identified validation problems.
   */
  constructor(problems) {
    super(`Invalid story scene:\n${problems.join("\n")}`);

    this.name = "SceneValidationError";
    this.problems = problems;
  }
}

/**
 * Finds every node reachable from the scene's starting node.
 *
 * @param {string} startNodeId - Starting dialogue node.
 * @param {Map<string, object>} nodes - Nodes indexed by identifier.
 * @returns {Set<string>} Reachable node identifiers.
 */
function findReachableNodes(startNodeId, nodes) {
  const visited = new Set();
  const pending = [startNodeId];

  while (pending.length > 0) {
    const nodeId = pending.pop();

    if (visited.has(nodeId) || !nodes.has(nodeId)) {
      continue;
    }

    visited.add(nodeId);

    const node = nodes.get(nodeId);

    for (const transition of node.transitions) {
        if (transition.next.type === "node") {
            pending.push(transition.next.id);
        }
    }
  }

  return visited;
}

/**
 * Finds nodes that have at least one possible route to a scene exit.
 *
 * @param {Map<string, object>} nodes - Nodes indexed by identifier.
 * @returns {Set<string>} Nodes with a structural route to an exit.
 */
function findNodesWithExitPaths(nodes) {
  const canExit = new Set();

  // Nodes with direct exit transitions provide the initial paths.
  for (const node of nodes.values()) {
    if (
      node.transitions.some(
        (transition) => transition.next.type === "exit"
      )
    ) {
      canExit.add(node.id);
    }
  }

  // Propagate exit reachability backwards through node transitions.
  let changed = true;

  while (changed) {
    changed = false;

    for (const node of nodes.values()) {
      if (canExit.has(node.id)) {
        continue;
      }

      const connectsToExit = node.transitions.some(
        (transition) =>
          transition.next.type === "node" &&
          canExit.has(transition.next.id)
      );

      if (connectsToExit) {
        canExit.add(node.id);
        changed = true;
      }
    }
  }

  return canExit;
}

/**
 * Validates a story scene's structure and dialogue connections.
 *
 * @param {object} scene - Scene definition to validate.
 * @returns {object} Validated scene definition.
 * @throws {SceneValidationError} When the scene is invalid.
 */
export function validateScene(scene) {
  // Reject invalid structures before inspecting their relationships.
  if (!validateStructure(scene)) {
    const problems = (validateStructure.errors ?? []).map(
      (error) =>
        `${error.instancePath || "/"}: ${error.message}`
    );

    throw new SceneValidationError(problems);
  }

  const problems = [];
  const nodes = new Map();
  const exits = new Set(scene.exits);

  // Dialogue node identifiers must be unique within the scene.
  for (const node of scene.nodes) {
    if (nodes.has(node.id)) {
      problems.push(`Duplicate node ID: ${node.id}`);
    }

    nodes.set(node.id, node);
  }

  if (!nodes.has(scene.startNodeId)) {
    problems.push(
      `Start node does not exist: ${scene.startNodeId}`
    );
  }

  // Check transition identifiers, priorities and destinations.
  for (const node of scene.nodes) {
    const transitionIds = new Set();
    const priorities = new Set();

    for (const transition of node.transitions) {
        // Player-triggered transitions must describe a recognisable input.
        if (
            !Object.hasOwn(transition.when, "intent") &&
            !Object.hasOwn(transition.when, "topic")
        ) {
            problems.push(
            `Transition ${transition.id} in ${node.id} must specify an intent or topic`
             );
        }
        if (transitionIds.has(transition.id)) {
            problems.push(
                `Duplicate transition ID in ${node.id}: ${transition.id}`
            );
        }

      transitionIds.add(transition.id);

        if (priorities.has(transition.priority)) {
            problems.push(
                `Duplicate transition priority in ${node.id}: ${transition.priority}`
            );
        }

      priorities.add(transition.priority);

      if (
        transition.next.type === "node" &&
        !nodes.has(transition.next.id)
      ) {
        problems.push(
          `Unknown destination node in ${node.id}: ${transition.next.id}`
        );
      }

      if (
        transition.next.type === "exit" &&
        !exits.has(transition.next.id)
      ) {
        problems.push(
          `Unknown scene exit in ${node.id}: ${transition.next.id}`
        );
      }
    }
  }

  // Graph checks only run after all references have been verified.
  if (problems.length > 0) {
    throw new SceneValidationError(problems);
  }

  const reachable = findReachableNodes(
    scene.startNodeId,
    nodes
  );

  const canExit = findNodesWithExitPaths(nodes);

  for (const node of scene.nodes) {
    if (!reachable.has(node.id)) {
      problems.push(
        `Unreachable dialogue node: ${node.id}`
      );
    }

    if (!canExit.has(node.id)) {
      problems.push(
        `No route to a scene exit from: ${node.id}`
      );
    }
  }

  if (problems.length > 0) {
    throw new SceneValidationError(problems);
  }

  return scene;
}

/**
 * Creates a structured message from shorthand story dialogue.
 *
 * Full message objects remain supported for sourced historical quotations.
 *
 * @param {string|object} value - Authored dialogue.
 * @returns {object} Structured dialogue message.
 */
function expandMessage(value) {
  if (typeof value !== "string") {
    return value;
  }

  return {
    speaker: "che",
    text: value,
    type: "fictional_reconstruction",
    sourceIds: [],
  };
}

/**
 * Expands reusable scene rules into the validated runtime format.
 *
 * The dialogue manager receives only fully resolved transitions and
 * does not need to understand the scene authoring shorthand.
 *
 * @param {object} source - Authored scene definition.
 * @returns {object} Expanded runtime scene.
 */
function expandAuthoredScene(source) {
  if (
    !source ||
    typeof source !== "object" ||
    !Object.hasOwn(source, "transitionTemplates")
  ) {
    return source;
  }

  const {
    defaults,
    transitionTemplates,
    nodes,
    ...sceneProperties
  } = source;

  if (
    !defaults ||
    !Array.isArray(defaults.transitions) ||
    !Array.isArray(nodes) ||
    !transitionTemplates ||
    typeof transitionTemplates !== "object" ||
    Array.isArray(transitionTemplates)
  ) {
    throw new SceneValidationError([
      "Invalid scene authoring structure",
    ]);
  }

  const unknownDefaults = Object.keys(defaults).filter(
    (key) => !["transitions", "fallback"].includes(key)
  );

  if (unknownDefaults.length > 0) {
    throw new SceneValidationError([
      `Unknown scene defaults: ${unknownDefaults.join(", ")}`,
    ]);
  }

  /**
   * Resolves a shared rule reference or copies a node-specific rule.
   *
   * @param {string|object} entry - Reference or complete transition.
   * @param {string} nodeId - Node using the transition.
   * @returns {object} Fully expanded transition.
   */
  function expandTransition(entry, nodeId) {
    let transition;

    if (typeof entry === "string") {
      if (!Object.hasOwn(transitionTemplates, entry)) {
        throw new SceneValidationError([
          `Unknown transition "${entry}" in node "${nodeId}"`,
        ]);
      }

      transition = {
        ...structuredClone(transitionTemplates[entry]),
        id: entry,
      };
    } else {
      transition = structuredClone(entry);
    }

    if (typeof transition.exitMessage === "string") {
      transition.exitMessage = expandMessage(
        transition.exitMessage
      );
    }

    return transition;
  }

  return {
    ...sceneProperties,

    nodes: nodes.map((node) => {
      if (
        !node ||
        typeof node !== "object" ||
        !Array.isArray(node.transitions)
      ) {
        throw new SceneValidationError([
          "Each authored node must have a transitions array",
        ]);
      }

      const {
        omitDefaults = [],
        ...nodeProperties
      } = node;

      if (
        !Array.isArray(omitDefaults) ||
        omitDefaults.some(
          (id) => !defaults.transitions.includes(id)
        )
      ) {
        throw new SceneValidationError([
          `Invalid omitted transition in node "${node.id}"`,
        ]);
      }

      const inheritedTransitions =
        defaults.transitions.filter(
          (id) => !omitDefaults.includes(id)
        );

      return {
        ...nodeProperties,

        message: expandMessage(node.message),

        fallback: {
          ...defaults.fallback,
          ...node.fallback,
        },

        transitions: [
          ...inheritedTransitions,
          ...node.transitions,
        ].map((entry) =>
          expandTransition(entry, node.id)
        ),
      };
    }),
  };
}

/**
 * Loads a story scene, expands reusable authoring rules and validates
 * the resulting runtime definition before it can be used by the game.
 *
 * @param {URL|string} filePath - Location of the JSON scene file.
 * @returns {object} Validated runtime scene.
 */
export function loadScene(filePath) {
  const contents = readFileSync(filePath, "utf8");

  let source;

  try {
    source = JSON.parse(contents);
  } catch (error) {
    throw new SceneValidationError([
      `Unable to parse scene JSON: ${error.message}`,
    ]);
  }

  const expandedScene = expandAuthoredScene(source);

  return validateScene(expandedScene);
}