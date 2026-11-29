export type LoginPersona = {
  persona: string;
  username: string;
  password: string;
  expected: 'success' | 'locked' | 'invalid';
  slow?: boolean;
};

export type CheckoutPersona = {
  persona: string;
  username: string;
  password: string;
  slow?: boolean;
  knownIssue?: string;
};