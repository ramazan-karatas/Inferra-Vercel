export const serverAgentNftAbi = [
  {
    type: "function",
    stateMutability: "view",
    name: "ownerOf",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ name: "", type: "address" }]
  },
  {
    type: "function",
    stateMutability: "view",
    name: "getAgentInfo",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [
      { name: "creator", type: "address" },
      { name: "metadataURI", type: "string" },
      { name: "agentKey", type: "string" },
      { name: "version", type: "string" },
      { name: "maintainer", type: "address" },
      { name: "usageCount", type: "uint256" },
      { name: "successCount", type: "uint256" },
      { name: "failureCount", type: "uint256" },
      { name: "isActive", type: "bool" }
    ]
  },
  {
    type: "function",
    stateMutability: "view",
    name: "nextTokenId",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }]
  }
] as const;

export const serverMarketplaceAbi = [
  {
    type: "function",
    stateMutability: "view",
    name: "listings",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [
      { name: "seller", type: "address" },
      { name: "price", type: "uint256" },
      { name: "active", type: "bool" }
    ]
  },
  {
    type: "function",
    stateMutability: "view",
    name: "usagePrices",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ name: "", type: "uint256" }]
  },
  {
    type: "function",
    stateMutability: "view",
    name: "isListingValid",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ name: "", type: "bool" }]
  },
  {
    type: "function",
    stateMutability: "view",
    name: "hasValidEntitlement",
    inputs: [
      { name: "entitlementId", type: "uint256" },
      { name: "buyer", type: "address" },
      { name: "tokenId", type: "uint256" }
    ],
    outputs: [{ name: "", type: "bool" }]
  },
  {
    type: "function",
    stateMutability: "nonpayable",
    name: "finalizeUsage",
    inputs: [
      { name: "entitlementId", type: "uint256" },
      { name: "success", type: "bool" }
    ],
    outputs: []
  }
] as const;
