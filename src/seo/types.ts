export interface SeoDescription {
  title: string;
  meta_description: string;
  h1: string;
  description: string;
  bullets: string[];
}

export interface FlowisePredictionPayload {
  question: string;
  streaming: boolean;
  overrideConfig: {
    vars: {
      product_name: string;
      category: string;
      keywords: string;
    };
  };
}
