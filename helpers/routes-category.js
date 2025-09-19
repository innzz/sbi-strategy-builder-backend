export const categoryConstants = {
  CONTRACT: "contract",
  UIERROR: "uierror",
  OTHER: "other",
  PAYLOAD: "payload",
};

export const routesCategory = {
  "/strategy/backend/v1/contract/intial": categoryConstants.CONTRACT,
  "/strategy/backend/v1/contract": categoryConstants.CONTRACT,
  "/strategy/backend/v1/log/create-api-payload-log": categoryConstants.PAYLOAD,
  "/strategy/backend/v1/log/ui-errors": categoryConstants.UIERROR,
};
