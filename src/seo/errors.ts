export class FlowiseConfigurationError extends Error {
  constructor(message = 'Flowise chatflow is not configured') {
    super(message);
  }
}

export class FlowiseTimeoutError extends Error {
  constructor(message = 'Flowise request timed out') {
    super(message);
  }
}

export class FlowiseRequestError extends Error {
  constructor(message = 'Flowise request failed') {
    super(message);
  }
}

export class EmptyFlowiseResponseError extends Error {
  constructor(message = 'LLM returned an empty response') {
    super(message);
  }
}

export class InvalidFlowiseJsonError extends Error {
  constructor(message = 'LLM returned invalid JSON') {
    super(message);
  }
}
